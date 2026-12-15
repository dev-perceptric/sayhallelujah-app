import { useEffect, useState } from 'react';

import { BUNDLED_PICKS } from '@/data/picks';
import { pickFromRow, type Pick } from '@/lib/picks';
import { supabase } from './supabase';

const COLUMNS = 'id, kind, topic, title, artist, year, why, art, preview, apple_url, photo';

/** The newest list from the server, kept for the rest of the session once loaded. */
let latest: Pick[] | null = null;

const loadPicks = async (): Promise<Pick[] | null> => {
  const { data, error } = await supabase.from('picks').select(COLUMNS).order('sort');
  if (error || !data?.length) return null;
  const picks = data.map(pickFromRow).filter((pick): pick is Pick => pick !== null);
  return picks.length ? picks : null;
};

/** Watch and Listen picks. Shows the list built into the app right away, then the server's list if it has one. */
export const usePicks = (): Pick[] => {
  const [picks, setPicks] = useState<Pick[]>(latest ?? BUNDLED_PICKS);
  useEffect(() => {
    if (latest) return undefined;
    let live = true;
    const refresh = async () => {
      const fresh = await loadPicks();
      if (!fresh || !live) return;
      latest = fresh;
      setPicks(fresh);
    };
    refresh();
    return () => {
      live = false;
    };
  }, []);
  return picks;
};

export const pickById = (picks: readonly Pick[], id: string): Pick | undefined => picks.find((pick) => pick.id === id) ?? BUNDLED_PICKS.find((pick) => pick.id === id);
