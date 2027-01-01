import { Image } from 'expo-image';

const CROSS = require('@/assets/images/splash-icon.png');

/** The app icon, for use inside the app. */
export const Mark = ({ size }: { size: number }) => <Image source={CROSS} style={{ width: size, height: size }} contentFit="contain" />;
