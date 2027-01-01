import january from './01.json';
import february from './02.json';
import march from './03.json';
import april from './04.json';
import may from './05.json';
import june from './06.json';
import july from './07.json';
import august from './08.json';
import september from './09.json';
import october from './10.json';
import november from './11.json';
import december from './12.json';

/** One morning reading, adapted in modern English from C. H. Spurgeon's "Morning by Morning" (1865). */
export type Devotional = {
  /** Month and day, such as "02-10". */
  d: string;
  title: string;
  /** Book, chapter, first verse, last verse. The words come from the app's Bible. */
  ref: [book: number, chapter: number, from: number, to: number];
  text: string[];
  ask: string;
};

/** All 366 days in order, leap day included. */
export const DEVOTIONALS = [january, february, march, april, may, june, july, august, september, october, november, december].flat() as unknown as Devotional[];
