/* eslint-disable ts-patterns/no-magic-numbers -- keyframes: distances on the 1600-wide sheet, turns in degrees */
import type { CSSAnimationKeyframes, CSSAnimationProperties } from 'react-native-reanimated';

export type MoveKind = 'sway' | 'bob' | 'breathe' | 'twinkle' | 'slide' | 'step' | 'dawn' | 'flame' | 'ripple' | 'rise' | 'smoke' | 'fly' | 'rain';

type Pose = { x: number; y: number; turn: number; scaleX: number; scaleY: number; opacity: number };
type Stop = Partial<Pose> & { at: number };
type Motion = {
  /** `sway` goes there and back with soft ends. `flow` runs one way and starts again. */
  rhythm: 'sway' | 'flow';
  stops: Stop[];
};

const REST: Pose = { x: 0, y: 0, turn: 0, scaleX: 1, scaleY: 1, opacity: 1 };
const PERCENT = 100;
const MS_PER_SECOND = 1000;

const grow = (scale: number) => ({ scaleX: scale, scaleY: scale });
const between = (from: Omit<Stop, 'at'>, to: Omit<Stop, 'at'>): Motion => ({ rhythm: 'sway', stops: [{ at: 0, ...from }, { at: 1, ...to }] });

/** What each kind of part does. `reach` is how far a swaying part turns or slides. */
const motionFor = (kind: MoveKind, reach: number): Motion => {
  switch (kind) {
    case 'sway':
      return between({ turn: -reach }, { turn: reach });
    case 'bob':
      return between({ y: -3, turn: -reach }, { y: 4, turn: reach });
    case 'breathe':
      return between(grow(0.97), grow(1.04));
    case 'twinkle':
      return between(grow(0.9), grow(1.08));
    case 'slide':
      return between({ x: -reach }, { x: reach });
    case 'step':
      return between({ turn: -0.7 }, { y: -5, turn: 0.7 });
    case 'dawn':
      return between({ y: 12 }, { y: -8 });
    case 'flame':
      return {
        rhythm: 'sway',
        stops: [
          { at: 0, scaleX: 1, scaleY: 0.95, turn: -1.2 },
          { at: 0.4, scaleX: 0.95, scaleY: 1.05, turn: 0.8 },
          { at: 0.7, scaleX: 1.03, scaleY: 0.98 },
          { at: 1, scaleX: 0.97, scaleY: 1.07, turn: 1.2 },
        ],
      };
    case 'ripple':
      return { rhythm: 'flow', stops: [{ at: 0, ...grow(0.3), opacity: 0 }, { at: 0.15, ...grow(0.405), opacity: 0.8 }, { at: 1, opacity: 0 }] };
    case 'rise':
      return { rhythm: 'flow', stops: [{ at: 0, y: 40, opacity: 0 }, { at: 0.25, x: 4.5, y: 2.5, opacity: 0.9 }, { at: 1, x: 18, y: -110, opacity: 0 }] };
    case 'smoke':
      return {
        rhythm: 'flow',
        stops: [
          { at: 0, y: 10, ...grow(0.35), opacity: 0 },
          { at: 0.12, x: 14, y: -14, ...grow(0.51), opacity: 0.95 },
          { at: 1, x: 120, y: -190, ...grow(1.7), opacity: 0 },
        ],
      };
    case 'fly':
      return {
        rhythm: 'flow',
        stops: [
          { at: 0, x: -160, y: 30, opacity: 0 },
          { at: 0.12, x: -110, y: 19 },
          { at: 0.85, x: 197, y: -46 },
          { at: 1, x: 260, y: -60, opacity: 0 },
        ],
      };
    case 'rain':
      return { rhythm: 'flow', stops: [{ at: 0 }, { at: 1, y: 700 }] };
  }
};

type Part = { move: MoveKind; reach: number; seconds: number; delay: number };

/** Animation styles for a moving part. `unit` is how many points one sheet unit takes on screen. */
export const moveStyle = ({ move, reach, seconds, delay }: Part, unit: number, paused: boolean): CSSAnimationProperties => {
  const { rhythm, stops } = motionFor(move, reach);
  const frames: CSSAnimationKeyframes = {};
  for (const { at, ...stop } of stops) {
    const { x, y, turn, scaleX, scaleY, opacity } = { ...REST, ...stop };
    frames[`${at * PERCENT}%`] = {
      opacity,
      transform: [{ translateX: x * unit }, { translateY: y * unit }, { rotate: `${turn}deg` }, { scaleX }, { scaleY }],
    };
  }
  return {
    animationName: frames,
    animationDuration: seconds * MS_PER_SECOND,
    animationDelay: -delay * MS_PER_SECOND,
    animationIterationCount: 'infinite',
    animationDirection: rhythm === 'sway' ? 'alternate' : 'normal',
    animationTimingFunction: rhythm === 'sway' ? 'ease-in-out' : 'linear',
    animationPlayState: paused ? 'paused' : 'running',
  };
};

const mix = (from: number, to: number, t: number) => from + (to - from) * t;

/** Where a part sits when it holds still: the same spot its motion would start from. */
const poseFor = ({ move, reach, seconds, delay }: Part): Pose => {
  const { rhythm, stops } = motionFor(move, reach);
  const turns = delay / seconds;
  const there = rhythm === 'sway' ? turns % 2 : turns % 1;
  const t = there > 1 ? 2 - there : there;
  const after = Math.max(1, stops.findIndex((stop) => stop.at >= t));
  const [a, b] = [stops[after - 1], stops[after]];
  const from = { ...REST, ...a };
  const to = { ...REST, ...b };
  const p = (t - a.at) / (b.at - a.at);
  return {
    x: mix(from.x, to.x, p),
    y: mix(from.y, to.y, p),
    turn: mix(from.turn, to.turn, p),
    scaleX: mix(from.scaleX, to.scaleX, p),
    scaleY: mix(from.scaleY, to.scaleY, p),
    opacity: mix(from.opacity, to.opacity, p),
  };
};

export type Matrix = [number, number, number, number, number, number];

/** The still pose as an SVG matrix around the part's pivot. */
export const stillPlace = (part: Part & { pivot: [number, number] }): { transform: Matrix; opacity: number } => {
  const { x, y, turn, scaleX, scaleY, opacity } = poseFor(part);
  const [px, py] = part.pivot;
  const angle = (turn * Math.PI) / 180;
  const [a, b, c, d] = [Math.cos(angle) * scaleX, Math.sin(angle) * scaleX, -Math.sin(angle) * scaleY, Math.cos(angle) * scaleY];
  return { transform: [a, b, c, d, px + x - a * px - c * py, py + y - b * px - d * py], opacity };
};
