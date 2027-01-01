import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { Suspense, useEffect } from 'react';
import { View } from 'react-native';

import { BIBLE_DATABASE, bibleAsset } from '@/bible/queries';
import { usePlusSync } from '@/services/purchases';
import { usePushAlerts } from '@/services/push';
import { useReminders } from '@/services/reminders';
import { useAccountSync } from '@/services/sync';
import { applyAppearance } from '@/services/appearance';
import { WidgetSync } from '@/services/widgets';
import { ExploreMenu } from '@/components/ExploreMenu';
import { Toaster } from '@/components/Toaster';
import { useScheme } from '@/lib/useScheme';
import { useApp } from '@/store/app';
import { colors, fontFiles, stackHeader } from '@/theme';

SplashScreen.preventAutoHideAsync();

const GRATITUDE_SHEET_HEIGHT = 0.75;
const POST_SHEET_HEIGHT = 0.85;
const ACCOUNT_SHEET_HEIGHT = 0.9;
const PICK_SHEET_HEIGHT = 0.9;
const CIRCLE_SHEET_HEIGHT = 0.7;
const FULL_SHEET = 1;

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontFiles);
  const onboarded = useApp((s) => s.onboarded);
  const appearance = useApp((s) => s.appearance);
  const scheme = useScheme();
  useReminders();
  useAccountSync();
  usePushAlerts();
  usePlusSync();

  useEffect(() => applyAppearance(appearance), [appearance]);

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <Suspense fallback={<View style={{ flex: 1, backgroundColor: colors.cream }} />}>
      <SQLiteProvider databaseName={BIBLE_DATABASE} assetSource={{ assetId: bibleAsset }} options={{ useNewConnection: false }} useSuspense>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <WidgetSync />
        <Stack screenOptions={{ ...stackHeader, headerShown: false }}>
          <Stack.Protected guard={!onboarded}>
            <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
          </Stack.Protected>
          <Stack.Protected guard={onboarded}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="player/[id]" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="celebrate" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
            <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
            <Stack.Screen
              name="gratitude"
              options={{ presentation: 'formSheet', headerShown: true, title: 'Gratitude', sheetAllowedDetents: [GRATITUDE_SHEET_HEIGHT, FULL_SHEET], sheetGrabberVisible: true }}
            />
            <Stack.Screen
              name="post"
              options={{ presentation: 'formSheet', headerShown: true, title: 'New request', sheetAllowedDetents: [POST_SHEET_HEIGHT, FULL_SHEET], sheetGrabberVisible: true }}
            />
            <Stack.Screen
              name="account"
              options={{ presentation: 'formSheet', headerShown: true, title: 'Account', sheetAllowedDetents: [ACCOUNT_SHEET_HEIGHT, FULL_SHEET], sheetGrabberVisible: true }}
            />
            <Stack.Screen
              name="verse"
              options={{ presentation: 'formSheet', headerShown: true, title: '', sheetAllowedDetents: 'fitToContents', sheetGrabberVisible: true }}
            />
            <Stack.Screen
              name="voice"
              options={{ presentation: 'formSheet', headerShown: true, title: 'Who reads to you?', sheetAllowedDetents: 'fitToContents', sheetGrabberVisible: true }}
            />
            <Stack.Screen
              name="pick/[id]"
              options={{ presentation: 'formSheet', headerShown: true, title: '', sheetAllowedDetents: [PICK_SHEET_HEIGHT, FULL_SHEET], sheetGrabberVisible: true }}
            />
            <Stack.Screen name="circle/[id]" options={{ headerShown: true, title: '' }} />
            <Stack.Screen
              name="circle/new"
              options={{ presentation: 'formSheet', headerShown: true, title: 'New circle', sheetAllowedDetents: [CIRCLE_SHEET_HEIGHT, FULL_SHEET], sheetGrabberVisible: true }}
            />
            <Stack.Screen
              name="circle/join"
              options={{ presentation: 'formSheet', headerShown: true, title: 'Join a circle', sheetAllowedDetents: [CIRCLE_SHEET_HEIGHT, FULL_SHEET], sheetGrabberVisible: true }}
            />
            <Stack.Screen
              name="circle/post"
              options={{ presentation: 'formSheet', headerShown: true, title: 'Ask your circle', sheetAllowedDetents: [POST_SHEET_HEIGHT, FULL_SHEET], sheetGrabberVisible: true }}
            />
            <Stack.Screen
              name="circle/members"
              options={{ presentation: 'formSheet', headerShown: true, title: 'Members', sheetAllowedDetents: [ACCOUNT_SHEET_HEIGHT, FULL_SHEET], sheetGrabberVisible: true }}
            />
            <Stack.Screen name="share" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="blessing" options={{ presentation: 'modal', headerShown: true, title: 'Send a blessing' }} />
            <Stack.Screen name="holy-day/[day]" options={{ headerShown: true, title: '' }} />
            <Stack.Screen name="recap" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="plan/[id]/index" options={{ headerShown: true, headerTransparent: true, title: '', headerTintColor: colors.white }} />
            <Stack.Screen name="plan/[id]/[day]" options={{ headerShown: true, title: '' }} />
            <Stack.Screen name="calm" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
            <Stack.Screen name="quiz" options={{ headerShown: true, title: 'Bible quiz' }} />
            <Stack.Screen name="plans" options={{ headerShown: true, title: 'Bible plans' }} />
            <Stack.Screen name="watch" options={{ headerShown: true, title: 'Songs and films' }} />
            <Stack.Screen name="holy-days" options={{ headerShown: true, title: 'Holy days' }} />
            <Stack.Screen name="devotional/index" options={{ headerShown: true, title: '' }} />
            <Stack.Screen name="devotional/[day]" options={{ headerShown: true, title: '' }} />
            <Stack.Screen name="prayers/[group]" options={{ headerShown: true, headerTransparent: true, title: '', headerTintColor: colors.white }} />
            <Stack.Screen name="ask" options={{ headerShown: true, title: 'Ask' }} />
            <Stack.Screen name="sleep" options={{ headerShown: true, headerTransparent: true, title: '', headerTintColor: colors.white }} />
          </Stack.Protected>
        </Stack>
        <ExploreMenu />
        <Toaster />
      </SQLiteProvider>
    </Suspense>
  );
}
