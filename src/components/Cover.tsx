import { useIsFocused } from 'expo-router';
import { memo, useState, type ReactNode } from 'react';
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { covers, type Box, type CoverKey, type CoverNode, type Crop, type Disc, type Mover, type Pane, type Shape } from '@/data/covers';
import { moveStyle, stillPlace, type MoveKind } from '@/lib/coverMotion';
import { useScheme } from '@/lib/useScheme';
import type { Scheme } from '@/theme';

type Scrim = 'none' | 'tile' | 'player';

/** Shade that keeps white text readable on the art. */
const SCRIMS: Record<Scrim, string | undefined> = {
  none: undefined,
  tile: 'linear-gradient(180deg, rgba(29,26,16,0) 25%, rgba(29,26,16,0.6) 72%, rgba(29,26,16,0.74) 100%)',
  player: 'linear-gradient(180deg, rgba(29,26,16,0.45) 0%, rgba(29,26,16,0) 20%, rgba(29,26,16,0) 30%, rgba(29,26,16,0.7) 46%, rgba(29,26,16,0.88) 100%)',
};

/** `all` moves every part, `light` only the main ones (for small tiles in a list), `still` none. */
type MotionLevel = 'all' | 'light' | 'still';

const HALF = 0.5;
const GRAIN: Record<Scheme, number> = { light: 0.6, dark: 1 };
/** How far outside the crop a part can sit and still drift into view, in sheet units. */
const REACH = 160;

/** Everything the layers need to turn sheet units into points on screen. */
type Stage = { unit: number; seen: Box; colors: Record<string, string>; paused: boolean };
type Point = [x: number, y: number];
type Ink = Shape | Disc | Mover;

const overlap = ([ax, ay, aw, ah]: Box, [bx, by, bw, bh]: Box): Box | null => {
  const [x, y] = [Math.max(ax, bx), Math.max(ay, by)];
  const [width, height] = [Math.min(ax + aw, bx + bw) - x, Math.min(ay + ah, by + bh) - y];
  return width > 0 && height > 0 ? [x, y, width, height] : null;
};
const widen = ([x, y, width, height]: Box, by: number): Box => [x - by, y - by, width + by + by, height + by + by];
const around = ([ax, ay, aw, ah]: Box, [bx, by, bw, bh]: Box): Box => {
  const [x, y] = [Math.min(ax, bx), Math.min(ay, by)];
  return [x, y, Math.max(ax + aw, bx + bw) - x, Math.max(ay + ah, by + bh) - y];
};
const place = ([x, y, width, height]: Box, [ox, oy]: Point, unit: number): ViewStyle => ({
  position: 'absolute',
  left: (x - ox) * unit,
  top: (y - oy) * unit,
  width: width * unit,
  height: height * unit,
});

/** The part of the sheet that fills a view. Tall crops fit the width from the top down; the others fill and stay centered. */
const seenIn = (crop: Crop, [x, y, w, h]: Box, width: number, height: number): { unit: number; seen: Box } => {
  const unit = crop === 'tall' ? width / w : Math.max(width / w, height / h);
  const [across, down] = [width / unit, height / unit];
  return { unit, seen: [x + (w - across) * HALF, crop === 'tall' ? y : y + (h - down) * HALF, across, down] };
};

function Inks({ inks, colors }: { inks: Ink[]; colors: Stage['colors'] }) {
  return inks.map((ink, index) => {
    if ('move' in ink) {
      const { transform, opacity } = stillPlace(ink);
      const inside = ink.nodes.flatMap((node): Ink[] => ('shapes' in node ? node.shapes : 'window' in node ? [] : [node]));
      return opacity > 0 ? <G key={index} transform={transform} opacity={opacity}><Inks inks={inside} colors={colors} /></G> : null;
    }
    if ('disc' in ink) {
      const [cx, cy, r] = ink.disc;
      return <Circle key={index} cx={cx} cy={cy} r={r} fill={colors[ink.fill]} />;
    }
    return (
      <Path
        key={index}
        d={ink.d}
        fill={ink.fill ? colors[ink.fill] : 'none'}
        stroke={ink.stroke ? colors[ink.stroke] : undefined}
        strokeWidth={ink.width}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={ink.opacity}
      />
    );
  });
}

/** Still shapes, drawn once and cut to what the screen shows. */
function Sheet({ box, inks, origin, stage, whole }: { box: Box; inks: Ink[]; origin: Point; stage: Stage; whole: boolean }) {
  const shown = whole ? box : overlap(box, stage.seen);
  if (!shown) return null;
  const [, , width, height] = shown;
  return (
    <Svg style={place(shown, origin, stage.unit)} width={width * stage.unit} height={height * stage.unit} viewBox={shown.join(' ')}>
      <Inks inks={inks} colors={stage.colors} />
    </Svg>
  );
}

type Layer = { box: Box; inks: Ink[] } | Disc | Mover | Pane;

/** Parts that hold still join the sheet around them, so a quiet cover needs only a few layers. */
const layersOf = (nodes: CoverNode[], moving: readonly MoveKind[] | 'all'): Layer[] => {
  const layers: Layer[] = [];
  for (const node of nodes) {
    if ('window' in node || 'disc' in node || ('move' in node && (moving === 'all' || moving.includes(node.move)))) {
      layers.push(node);
      continue;
    }
    const inks: Ink[] = 'shapes' in node ? node.shapes : [node];
    const last = layers.at(-1);
    if (last && 'inks' in last) layers[layers.length - 1] = { box: around(last.box, node.box), inks: [...last.inks, ...inks] };
    else layers.push({ box: node.box, inks });
  }
  return layers;
};

type LayersProps = { nodes: CoverNode[]; moving: readonly MoveKind[] | 'all'; origin: Point; stage: Stage; whole?: boolean };

/**
 * Each moving part is its own small layer, so the phone slides finished pictures around instead of redrawing them.
 * A part hangs from an empty view at its pivot, which makes that point the center of every turn.
 */
function Layers({ nodes, moving, origin, stage, whole = false }: LayersProps) {
  const { unit, seen, colors, paused } = stage;
  return layersOf(nodes, moving).map((layer, index) => {
    if ('inks' in layer) return <Sheet key={index} box={layer.box} inks={layer.inks} origin={origin} stage={stage} whole={whole} />;
    if ('disc' in layer) {
      const [x, y, r] = layer.disc;
      return <View key={index} style={[place([x - r, y - r, r + r, r + r], origin, unit), { borderRadius: r * unit, backgroundColor: colors[layer.fill] }]} />;
    }
    if (!overlap(widen(layer.box, REACH), seen)) return null;
    if ('window' in layer) {
      const [x, y, width, height, radius] = layer.window;
      const arch = { overflow: 'hidden', borderTopLeftRadius: radius * unit, borderTopRightRadius: radius * unit } as const;
      return (
        <View key={index} style={[place([x, y, width, height], origin, unit), arch]}>
          <Layers nodes={layer.nodes} moving={moving} origin={[x, y]} stage={stage} />
        </View>
      );
    }
    const [x, y] = layer.pivot;
    return (
      <Animated.View key={index} style={[place([x, y, 0, 0], origin, unit), moveStyle(layer, unit, paused)]}>
        <Layers nodes={layer.nodes} moving={moving === 'all' ? 'all' : []} origin={layer.pivot} stage={stage} whole />
      </Animated.View>
    );
  });
}

type ArtProps = { name: CoverKey; crop: Crop; scheme: Scheme; motion: MotionLevel; paused: boolean; width: number; height: number };

/** Kept apart from its text, so a busy screen such as the player never makes the drawing start over. */
const Art = memo(function Art({ name, crop, scheme, motion, paused, width, height }: ArtProps) {
  const cover = covers[name];
  const { unit, seen } = seenIn(crop, cover.crops[crop], width, height);
  const moving = { all: 'all', light: cover.light, still: [] } as const;
  return (
    <>
      <Layers nodes={cover.nodes} moving={moving[motion]} origin={[seen[0], seen[1]]} stage={{ unit, seen, colors: cover.colors[scheme], paused }} />
      <Image source={require('@/assets/images/grain.png')} resizeMode="repeat" style={[StyleSheet.absoluteFill, styles.grain, { opacity: GRAIN[scheme] }]} />
    </>
  );
});

type Props = {
  name: CoverKey;
  crop: Crop;
  /** Morning or evening colors. Follows the app's light and dark mode when left out. */
  scheme?: Scheme;
  motion?: MotionLevel;
  scrim?: Scrim;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/** A drawn cover. Its motion rests when the screen is out of sight or the phone asks for less motion. */
export function Cover({ name, crop, scheme, motion = 'still', scrim = 'none', radius = 0, style, children }: Props) {
  const current = useScheme();
  const reduce = useReducedMotion();
  const focused = useIsFocused();
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const cover = covers[name];
  const shown = scheme ?? current;
  const gradient = SCRIMS[scrim];

  return (
    <View
      style={[styles.wrap, { borderRadius: radius, backgroundColor: cover.colors[shown][cover.base] }, style]}
      onLayout={({ nativeEvent: { layout } }) => {
        if (layout.width !== width || layout.height !== height) setSize({ width: layout.width, height: layout.height });
      }}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {width > 0 ? <Art name={name} crop={crop} scheme={shown} motion={reduce ? 'still' : motion} paused={!focused} width={width} height={height} /> : null}
        {gradient ? <View style={[StyleSheet.absoluteFill, { backgroundImage: gradient }]} /> : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden' },
  grain: { width: '100%', height: '100%' },
});
