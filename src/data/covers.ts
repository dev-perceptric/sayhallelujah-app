import type { Scheme } from '@/theme';
import type { MoveKind } from '@/lib/coverMotion';
import data from './covers.json';

/**
 * Drawn covers for the six "Pray about" topics. The shapes live in scripts/covers and
 * scripts/make-covers.mjs turns them into covers.json, so edit those and run the script again.
 */
export type CoverKey = keyof typeof data;

/** x, y, width and height on the 1600-wide sheet every cover is drawn on. */
export type Box = [x: number, y: number, width: number, height: number];

/** A cut paper shape. `fill` and `stroke` are color names in the cover's palette. */
export type Shape = { d: string; fill?: string; stroke?: string; width?: number; opacity?: number };
export type Disc = { disc: [x: number, y: number, radius: number]; fill: string };
/** Still shapes that share one sheet. */
export type Sheet = { box: Box; shapes: Shape[] };
/** A part that moves around its pivot. */
export type Mover = { move: MoveKind; pivot: [x: number, y: number]; seconds: number; delay: number; reach: number; box: Box; nodes: CoverNode[] };
/** Shows only what falls inside an arched window. */
export type Pane = { window: [x: number, y: number, width: number, height: number, radius: number]; box: Box; nodes: CoverNode[] };
export type CoverNode = Sheet | Disc | Mover | Pane;

export type Crop = 'tile' | 'square' | 'tall';

export type CoverArt = {
  /** Color behind everything, such as the sky. */
  base: string;
  /** The parts that still move in small tiles. */
  light: MoveKind[];
  crops: Record<Crop, Box>;
  colors: Record<Scheme, Record<string, string>>;
  nodes: CoverNode[];
};

export const covers = data as unknown as Record<CoverKey, CoverArt>;
