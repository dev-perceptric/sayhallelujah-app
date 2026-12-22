#!/usr/bin/env node
/**
 * Turns the cover drawings into data the app can show.
 * Reads scripts/covers/scenes.mjs (the shapes) and scripts/covers/palettes.mjs (the colors) and writes:
 *   src/data/covers.json    shapes, moving parts, crops and colors for each cover
 *   assets/images/grain.png the paper texture laid over every cover
 *
 * Run from the repo root:  node scripts/make-covers.mjs
 */
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

import { PAPER } from './covers/palettes.mjs';
import { SCENES } from './covers/scenes.mjs';

const round = (v) => Math.round(v * 10) / 10;

/* ---- Placing shapes: every shape ends up in sheet coordinates, so the app never needs nested transforms. ---- */

const IDENTITY = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
const times = (m, n) => ({
  a: m.a * n.a + m.c * n.b,
  b: m.b * n.a + m.d * n.b,
  c: m.a * n.c + m.c * n.d,
  d: m.b * n.c + m.d * n.d,
  e: m.a * n.e + m.c * n.f + m.e,
  f: m.b * n.e + m.d * n.f + m.f,
});
const put = (m, x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
/** Every transform here is a move, a turn, an even scale or a mirror, so one number describes the size change. */
const sizeOf = (m) => Math.hypot(m.a, m.b);

const matrixFrom = (text = '') =>
  [...text.matchAll(/(\w+)\(([^)]*)\)/g)].reduce((m, [, name, args]) => {
    const [x, y = name === 'scale' ? x : 0] = args.split(/[\s,]+/).map(Number);
    if (name === 'translate') return times(m, { ...IDENTITY, e: x, f: y });
    if (name === 'scale') return times(m, { ...IDENTITY, a: x, d: y });
    if (name === 'rotate') {
      const turn = (x * Math.PI) / 180;
      return times(m, { a: Math.cos(turn), b: Math.sin(turn), c: -Math.sin(turn), d: Math.cos(turn), e: 0, f: 0 });
    }
    throw new Error(`Unknown transform: ${name}`);
  }, IDENTITY);

/* ---- Paths ---- */

const POINTS_PER_CURVE = 24;
const ARGS = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6, A: 7, Z: 0 };

const curvePoint = (points, t) => {
  let row = points;
  while (row.length > 1) row = row.slice(1).map(([x, y], i) => [row[i][0] + (x - row[i][0]) * t, row[i][1] + (y - row[i][1]) * t]);
  return row[0];
};

/** Rewrites a path in sheet coordinates and lists points on its edge, for measuring it. */
const place = (d, m) => {
  const out = [];
  const edge = [];
  let at = [0, 0];
  let start = [0, 0];
  const step = (letter, v) => {
    const pairs = [];
    for (let i = 0; i < v.length; i += 2) pairs.push([v[i], v[i + 1]]);
    const placed = pairs.map(([x, y]) => put(m, x, y));
    out.push(letter + placed.map(([x, y]) => `${round(x)} ${round(y)}`).join(' '));
    const from = put(m, ...at);
    if (pairs.length === 1) edge.push(placed[0]);
    else for (let i = 0; i <= POINTS_PER_CURVE; i++) edge.push(curvePoint([from, ...placed], i / POINTS_PER_CURVE));
    at = pairs.at(-1);
  };
  for (const [, letter, text] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const kind = letter.toUpperCase();
    const relative = letter !== kind;
    const numbers = (text.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? []).map(Number);
    if (kind === 'Z') {
      out.push('Z');
      at = start;
      continue;
    }
    const count = ARGS[kind];
    if (!count || numbers.length % count) throw new Error(`Cannot read "${letter}${text}"`);
    for (let i = 0; i < numbers.length; i += count) {
      const v = numbers.slice(i, i + count);
      const shift = relative ? at : [0, 0];
      if (kind === 'H') step('L', [v[0] + shift[0], at[1]]);
      else if (kind === 'V') step('L', [at[0], v[0] + shift[1]]);
      else if (kind === 'A') {
        const [rx, ry, , large, sweep, x, y] = v;
        if (relative || rx !== ry) throw new Error('Arcs must be absolute and round');
        const r = rx * sizeOf(m);
        const flips = m.a * m.d - m.b * m.c < 0;
        const [px, py] = put(m, x, y);
        out.push(`A${round(r)} ${round(r)} 0 ${large} ${flips ? 1 - sweep : sweep} ${round(px)} ${round(py)}`);
        for (const [cx, cy] of [put(m, ...at), [px, py]]) edge.push([cx - r, cy - r], [cx + r, cy + r]);
        at = [x, y];
      } else {
        step(kind === 'M' && i > 0 ? 'L' : kind, v.map((n, j) => n + shift[j % 2]));
        if (kind === 'M' && i === 0) start = at;
      }
    }
  }
  return { d: out.join(''), edge };
};

const ellipsePath = (cx, cy, rx, ry) => {
  const k = 0.5523;
  return `M${cx - rx} ${cy}C${cx - rx} ${cy - ry * k} ${cx - rx * k} ${cy - ry} ${cx} ${cy - ry}C${cx + rx * k} ${cy - ry} ${cx + rx} ${cy - ry * k} ${cx + rx} ${cy}C${cx + rx} ${cy + ry * k} ${cx + rx * k} ${cy + ry} ${cx} ${cy + ry}C${cx - rx * k} ${cy + ry} ${cx - rx} ${cy + ry * k} ${cx - rx} ${cy}Z`;
};

/* ---- Boxes ---- */

const EDGE = 2;
const boxAround = (points, pad) => {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const [x, y] = [Math.floor(Math.min(...xs) - pad), Math.floor(Math.min(...ys) - pad)];
  return [x, y, Math.ceil(Math.max(...xs) + pad) - x, Math.ceil(Math.max(...ys) + pad) - y];
};
const join = (boxes) => boxAround(boxes.flatMap(([x, y, w, h]) => [[x, y], [x + w, y + h]]), 0);

/* ---- Reading a drawing ---- */

const attributes = (text) => Object.fromEntries([...text.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]));

const readShape = (tag, a, m) => {
  const v = (key) => Number(a[key]);
  const own = times(m, matrixFrom(a.transform));
  if (tag === 'circle' && a.fill && !a.opacity) {
    const [cx, cy] = put(own, v('cx'), v('cy'));
    const r = v('r') * sizeOf(own);
    return { disc: [round(cx), round(cy), round(r)], fill: a.fill, box: boxAround([[cx - r, cy - r], [cx + r, cy + r]], 0) };
  }
  const d = {
    path: () => a.d,
    circle: () => ellipsePath(v('cx'), v('cy'), v('r'), v('r')),
    ellipse: () => ellipsePath(v('cx'), v('cy'), v('rx'), v('ry')),
    rect: () => `M${v('x')} ${v('y')}H${v('x') + v('width')}V${v('y') + v('height')}H${v('x')}Z`,
  }[tag]();
  const placed = place(d, own);
  const width = a.stroke ? round(v('width') * sizeOf(own)) : 0;
  return {
    d: placed.d,
    ...(a.stroke ? { stroke: a.stroke, width } : { fill: a.fill }),
    ...(a.opacity ? { opacity: Number(a.opacity) } : {}),
    box: boxAround(placed.edge, EDGE + width),
  };
};

const discToPath = ({ disc: [x, y, r], fill, box }) => ({ d: place(ellipsePath(x, y, r, r), IDENTITY).d, fill, box });

/** Puts neighboring still shapes on one sheet, so the app draws as few layers as it can. */
const gather = (nodes) => {
  const out = [];
  for (const node of nodes) {
    if (node.nodes) out.push(node);
    else if (out.at(-1)?.shapes) out.at(-1).shapes.push(node);
    else out.push({ shapes: [node] });
  }
  return out.map((node) => {
    if (!node.shapes) return node;
    const shapes = node.shapes.map((shape) => (shape.disc ? discToPath(shape) : shape));
    return { box: join(shapes.map((s) => s.box)), shapes: shapes.map(({ box: _, ...shape }) => shape) };
  });
};

const read = (svg) => {
  const root = { nodes: [], m: IDENTITY };
  const stack = [root];
  for (const [, close, tag, text] of svg.matchAll(/<(\/?)(\w+)([^>]*?)\/?>/g)) {
    const top = stack.at(-1);
    if (close) {
      const { target, group } = stack.pop();
      if (!group) continue;
      const { nodes } = group;
      const discs = nodes.every((node) => node.disc);
      group.box = join(nodes.map((node) => node.box));
      group.nodes = discs ? nodes.map(({ box: _, ...disc }) => disc) : gather(nodes);
      target.push(group);
      continue;
    }
    const a = attributes(text);
    if (tag !== 'g') {
      top.nodes.push(readShape(tag, a, top.m));
      continue;
    }
    const m = times(top.m, matrixFrom(a.transform));
    if (a.move) {
      const [kind, ...numbers] = a.move.split(' ');
      const [x, y, seconds, delay, reach] = numbers.map(Number);
      const [px, py] = put(top.m, x, y);
      const group = { move: kind, pivot: [round(px), round(py)], seconds, delay: round(delay), reach, nodes: [] };
      stack.push({ nodes: group.nodes, m, group, target: top.nodes });
    } else if (a.window) {
      const [x, y, width, height, r] = a.window.split(' ').map(Number);
      const group = { window: [x, y, width, height, r], nodes: [] };
      stack.push({ nodes: group.nodes, m, group, target: top.nodes });
    } else {
      stack.push({ nodes: top.nodes, m });
    }
  }
  if (stack.length !== 1) throw new Error('A group was left open');
  return root.nodes;
};

/* ---- Paper texture ---- */

const GRAIN_SIZE = 256;
const GRAIN_STRENGTH = 26;

/** The same specks every run, so the file only changes when the settings do. */
const random = (seed) => () => {
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
};
const crc = (bytes) => {
  let c = ~0;
  for (const byte of bytes) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
};
const chunk = (name, data) => {
  const body = Buffer.concat([Buffer.from(name, 'latin1'), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc(body), body.length + 4);
  return out;
};
/** Black specks, each almost see-through: laid on top, they darken the paper a tiny bit. */
const grainPng = () => {
  const next = random(118);
  const rows = Buffer.alloc((GRAIN_SIZE * 2 + 1) * GRAIN_SIZE);
  for (let y = 0; y < GRAIN_SIZE; y++) for (let x = 0; x < GRAIN_SIZE; x++) rows[y * (GRAIN_SIZE * 2 + 1) + 2 + x * 2] = Math.floor(next() * GRAIN_STRENGTH);
  const head = Buffer.alloc(13);
  head.writeUInt32BE(GRAIN_SIZE, 0);
  head.writeUInt32BE(GRAIN_SIZE, 4);
  head.set([8, 4, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
};

/* ---- Writing it all out ---- */

/** Evening paper catches a little lamplight, which keeps its dark colors rich. */
const GLOW = 0.32;
const LIGHT = 0.79;
const warm = (hex) => {
  if (hex.length < 7) return hex;
  const channel = (i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    const target = c <= 0.25 ? ((16 * c - 12) * c + 4) * c : Math.sqrt(c);
    const lifted = c + (2 * LIGHT - 1) * (target - c) * GLOW;
    return Math.round(lifted * 255).toString(16).padStart(2, '0');
  };
  return `#${channel(1)}${channel(3)}${channel(5)}${hex.slice(7)}`;
};

const covers = Object.fromEntries(
  Object.entries(SCENES).map(([key, { draw, light, crops }]) => {
    const [sheet, ...rest] = read(draw());
    const [morning, evening] = PAPER[key].map((colors) => ({ gold: '#F2B544', gold2: '#FFDF9A', ...colors }));
    const nodes = gather(rest);
    const used = new Set([...JSON.stringify([sheet, nodes]).matchAll(/"(?:fill|stroke)":"(\w+)"/g)].map(([, name]) => name));
    for (const name of used) if (!morning[name] || !evening[name]) throw new Error(`${key} needs a color for "${name}"`);
    return [key, { base: sheet.fill, light, crops, colors: { light: morning, dark: Object.fromEntries(Object.entries(evening).map(([name, hex]) => [name, warm(hex)])) }, nodes }];
  }),
);

writeFileSync('src/data/covers.json', `${JSON.stringify(covers)}\n`);
writeFileSync('assets/images/grain.png', grainPng());
for (const [key, { nodes }] of Object.entries(covers)) {
  const moving = JSON.stringify(nodes).match(/"move"/g).length;
  console.log(`${key}: ${nodes.length} layers, ${moving} moving parts`);
}
