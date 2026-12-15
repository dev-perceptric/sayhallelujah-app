import * as Sharing from 'expo-sharing';
import type { ComponentRef } from 'react';
import type { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

type ImageSize = { width: number; height: number };

/** Turns a view into a PNG file and opens the share sheet, where people can post it or tap Save Image. */
export const shareViewAsImage = async (view: ComponentRef<typeof View>, pixels: ImageSize, title: string): Promise<boolean> => {
  const uri = await captureRef(view, { format: 'png', quality: 1, result: 'tmpfile', ...pixels });
  if (!(await Sharing.isAvailableAsync())) return false;
  await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: title });
  return true;
};
