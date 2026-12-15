import { photos, type PhotoKey } from '@/data/photos';

export const PICK_TOPICS = ['Peace', 'Healing', 'Family', 'Work', 'Grief', 'Thankfulness'] as const;
export type PickTopic = (typeof PICK_TOPICS)[number];

/** A hand-picked worship song or faith film. Songs carry Apple's cover art and 30-second preview. */
export type Pick = {
  id: string;
  kind: 'song' | 'film';
  topic: PickTopic;
  title: string;
  artist: string | null;
  year: string | null;
  why: string;
  art: string | null;
  preview: string | null;
  appleUrl: string | null;
  /** Films have no cover art, so they sit on one of the app's own photos. */
  photo: PhotoKey | null;
};

export type PickRow = {
  id: string;
  kind: string;
  topic: string;
  title: string;
  artist: string | null;
  year: string | null;
  why: string;
  art: string | null;
  preview: string | null;
  apple_url: string | null;
  photo: string | null;
};

const isTopic = (value: string): value is PickTopic => PICK_TOPICS.some((topic) => topic === value);
const isPhoto = (value: string | null): value is PhotoKey => value !== null && value in photos;

/** Turns a server row into a pick, or drops it if a field is not one the app knows. */
export const pickFromRow = (row: PickRow): Pick | null => {
  if (!isTopic(row.topic) || (row.kind !== 'song' && row.kind !== 'film')) return null;
  return {
    id: row.id,
    kind: row.kind,
    topic: row.topic,
    title: row.title,
    artist: row.artist,
    year: row.year,
    why: row.why,
    art: row.art,
    preview: row.preview,
    appleUrl: row.apple_url,
    photo: isPhoto(row.photo) ? row.photo : null,
  };
};

const query = (text: string) => encodeURIComponent(text);

export const spotifyUrl = (pick: Pick): string => `https://open.spotify.com/search/${query(`${pick.title} ${pick.artist ?? ''}`.trim())}`;
export const trailerUrl = (pick: Pick): string => `https://www.youtube.com/results?search_query=${query(`${pick.title} ${pick.year ?? ''} official trailer`)}`;
export const whereToWatchUrl = (pick: Pick): string => `https://www.justwatch.com/us/search?q=${query(pick.title)}`;
