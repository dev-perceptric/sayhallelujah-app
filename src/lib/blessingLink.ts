import type { PassageRef } from '@/data/books';
import type { PhotoKey } from '@/data/photos';

const PAGE = 'https://sayhallelujah.app/b';
const CHECK_MS = 2500;

export type BlessingLink = { occasion: string; photo: PhotoKey; to: string; note: string; from: string; passage: PassageRef; version: string };

/** Text as URL-safe base64, so any name or emoji survives the trip through a chat app. */
const pack = (text: string): string => {
  const bytes = encodeURIComponent(text).replace(/%([0-9A-F]{2})/g, (_, hex: string) => String.fromCharCode(Number(`0x${hex}`)));
  return btoa(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const pageFor = (occasion: string): string => `${PAGE}/${occasion}/`;

/**
 * A link that opens the card in any browser. The names and the note sit after the "#", a part
 * browsers never send to a server. website/b/card.js reads the same fields.
 */
export const blessingLink = ({ occasion, photo, to, note, from, passage, version }: BlessingLink): string =>
  `${pageFor(occasion)}#${pack(JSON.stringify([to, note, from, photo, `${passage.book}.${passage.chapter}.${passage.from}`, version]))}`;

/** Whether the card page answers right now. Nothing about the card is sent. */
export const linkPageWorks = async (occasion: string): Promise<boolean> => {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), CHECK_MS);
  try {
    return (await fetch(pageFor(occasion), { method: 'HEAD', signal: stop.signal })).ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
};
