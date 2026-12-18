import { Share } from 'react-native';

/** Opens the phone's share sheet with a message. Returns false when sharing isn't available. */
export const shareText = async (message: string): Promise<boolean> => {
  try {
    await Share.share({ message });
    return true;
  } catch {
    return false;
  }
};
