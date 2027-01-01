import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import type { PhotoKey } from '@/data/photos';
import { Photo } from './Photo';

const HALF = 2;
const FOOT = 16;

type Props = { photo: PhotoKey; width: number; height?: number; style?: StyleProp<ViewStyle>; children?: ReactNode };

/** A photo in the shape of a church window. Without a height it fills the room it is given. */
export function Arch({ photo, width, height, style, children }: Props) {
  const top = width / HALF;
  return (
    <Photo name={photo} style={[{ width, height, borderTopLeftRadius: top, borderTopRightRadius: top, borderBottomLeftRadius: width / FOOT, borderBottomRightRadius: width / FOOT }, style]}>
      {children}
    </Photo>
  );
}
