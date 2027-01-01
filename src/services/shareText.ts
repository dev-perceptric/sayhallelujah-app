import { Platform, Share } from 'react-native';

/** Opens the phone's share sheet with a message. Returns false when sharing isn't available. */
export const shareText = async (message: string): Promise<boolean> => {
  try {
    await Share.share({ message });
    return true;
  } catch {
    return false;
  }
};

/** Shares a link by itself, so chat apps show its picture preview. */
export const shareLink = async (url: string): Promise<void> => {
  await Share.share(Platform.OS === 'ios' ? { url } : { message: url });
};
