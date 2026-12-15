import { useEffect, useState } from 'react';

import { useAccount } from '@/services/account';
import { isModerator } from '@/services/wall';

/** True when the signed-in account is on the server's moderator list. */
export const useIsModerator = (): boolean => {
  const account = useAccount();
  const [moderator, setModerator] = useState(false);

  useEffect(() => {
    if (!account.saved) return undefined;
    let live = true;
    const check = async () => {
      const result = await isModerator();
      if (live) setModerator(result);
    };
    check();
    return () => {
      live = false;
    };
  }, [account.saved, account.email]);

  return account.saved && moderator;
};
