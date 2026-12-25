import type { PassageRef } from '@/data/books';
import type { PhotoKey } from '@/data/photos';
import { JESUS_PHOTOS, SCENES, VERSE_PHOTOS } from '@/data/scenes';

const FIRST_GOSPEL = 40;
const LAST_GOSPEL = 43;
/** Big enough that no chapter runs past it, so chapter and verse can be compared as one number. */
const VERSES_APART = 1000;

const spot = (chapter: number, verse: number): number => chapter * VERSES_APART + verse;

/**
 * The picture that goes with a passage: a painting of that very story when there is one, a painting of Jesus
 * for the rest of the Gospels, and a calm photo for everything else. The same passage always gets the same picture.
 */
export const versePhoto = ({ book, chapter, from }: PassageRef): PhotoKey => {
  // `from` is 0 for a whole chapter, which counts as its first verse.
  const at = spot(chapter, Math.max(from, 1));
  const scene = SCENES.find((item) => item.book === book && at >= spot(...item.start) && at <= spot(...item.end));
  if (scene) return scene.photo;
  const pool = book >= FIRST_GOSPEL && book <= LAST_GOSPEL ? JESUS_PHOTOS : VERSE_PHOTOS;
  return pool[(chapter + from) % pool.length]!;
};
