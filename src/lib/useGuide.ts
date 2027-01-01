import { useEffect, useState } from 'react';

import { askIsOpen } from '@/services/ask';
import { useAccount } from '@/services/account';

/** Kept between screens, so the button doesn't blink in every time. */
let lastKnown = false;

/** True when the Bible guide is switched on for this person. Checked again when they sign in or out. */
export const useGuideOpen = (): boolean => {
  const { ready, email } = useAccount();
  const [open, setOpen] = useState(lastKnown);

  useEffect(() => {
    if (!ready) return undefined;
    let live = true;
    const check = async () => {
      lastKnown = await askIsOpen();
      if (live) setOpen(lastKnown);
    };
    check();
    return () => {
      live = false;
    };
  }, [ready, email]);

  return open;
};
