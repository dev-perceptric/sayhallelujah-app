import type { ComponentRef } from 'react';
import type { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

type ImageSize = { width: number; height: number };

const FILE_NAME = 'sayhallelujah-verse.png';

const download = (dataUri: string): void => {
  const link = document.createElement('a');
  link.href = dataUri;
  link.download = FILE_NAME;
  link.click();
};

/** On the web the picture is shared as a file when the browser allows it, and downloaded when it does not. */
export const shareViewAsImage = async (view: ComponentRef<typeof View>, pixels: ImageSize, title: string): Promise<boolean> => {
  const dataUri = await captureRef(view, { format: 'png', quality: 1, result: 'data-uri', ...pixels });
  const blob = await (await fetch(dataUri)).blob();
  const file = new File([blob], FILE_NAME, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title });
    return true;
  }
  download(dataUri);
  return true;
};
