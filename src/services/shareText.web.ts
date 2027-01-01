/** Shares with the browser's share sheet, or copies the message when there is none. */
export const shareText = async (message: string): Promise<boolean> => {
  try {
    if (navigator.share) {
      await navigator.share({ text: message });
      return true;
    }
    await navigator.clipboard.writeText(message);
    return true;
  } catch {
    return false;
  }
};

/** Shares a link, or copies it when the browser has no share sheet. */
export const shareLink = async (url: string): Promise<void> => {
  if (navigator.share) await navigator.share({ url });
  else await navigator.clipboard.writeText(url);
};
