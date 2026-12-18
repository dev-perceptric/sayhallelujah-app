import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { Verse } from '@/bible/queries';
import { speakVerse, stopReading } from '@/services/readAloud';
import { useApp } from '@/store/app';

export type ReadAloud = {
  playing: boolean;
  /** True from the first play until stop: the listening bar shows while paused too. */
  active: boolean;
  /** Index of the verse being read, or of the verse to start from. */
  index: number;
  play: (from?: number) => void;
  pause: () => void;
  stop: () => void;
};

/**
 * Reads a chapter aloud one verse at a time, so the screen can mark the verse being read.
 * At the end of a chapter it calls onChapterEnd and keeps reading once the next chapter loads.
 * With no onChapterEnd (the last chapter of the Bible) it stops.
 */
export const useReadAloud = (chapterKey: string, verses: Verse[] | null, onChapterEnd?: () => void): ReadAloud => {
  const rate = useApp((s) => s.readRate);
  const [playing, setPlaying] = useState(false);
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  /** Each start gets a new number, so callbacks from an older start do nothing. */
  const run = useRef(0);
  const carryOn = useRef(false);

  const halt = useCallback(() => {
    run.current += 1;
    stopReading();
  }, []);

  const readFrom = useCallback(
    (first: number, id: number) => {
      const step = (at: number): void => {
        const verse = verses?.[at];
        if (run.current !== id) return;
        if (!verse) {
          setIndex(0);
          if (!onChapterEnd) {
            setPlaying(false);
            setActive(false);
            return;
          }
          carryOn.current = true;
          onChapterEnd();
          return;
        }
        setPlaying(true);
        setIndex(at);
        speakVerse(verse.text, rate, () => step(at + 1));
      };
      step(first);
    },
    [verses, rate, onChapterEnd],
  );

  const play = useCallback(
    (from?: number) => {
      halt();
      const id = run.current;
      setActive(true);
      setPlaying(true);
      readFrom(from ?? index, id);
    },
    [halt, readFrom, index],
  );

  const pause = useCallback(() => {
    halt();
    setPlaying(false);
  }, [halt]);

  const stop = useCallback(() => {
    halt();
    carryOn.current = false;
    setPlaying(false);
    setActive(false);
    setIndex(0);
  }, [halt]);

  // A new chapter starts from the top, and stays in listening mode if the last one ran to its end.
  const [shownKey, setShownKey] = useState(chapterKey);
  if (shownKey !== chapterKey) {
    setShownKey(chapterKey);
    setIndex(0);
    setPlaying(carryOn.current);
  }

  // Once the new chapter's verses load, reading carries on from verse 1.
  useEffect(() => {
    halt();
    if (!carryOn.current || !verses) return;
    carryOn.current = false;
    readFrom(0, run.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when the chapter or its verses change
  }, [chapterKey, verses]);

  // A new speed takes effect from the current verse.
  useEffect(() => {
    if (!playing) return;
    halt();
    readFrom(index, run.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the speed should restart reading
  }, [rate]);

  // Reading stops when the person leaves the Bible tab.
  useFocusEffect(useCallback(() => () => stop(), [stop]));

  return { playing, active, index, play, pause, stop };
};
