# iPhone build (EAS + TestFlight)

The project is ready to build. `eas.json` has the profiles, `app.json` has the bundle ID `app.sayhallelujah` and the EAS project ID, and `npx expo-doctor` passes all checks.

The first build must run on your Mac, because Apple asks you to sign in and confirm a code. After that, builds can run from anywhere.

## Before you start

- Join the Apple Developer Program ($99 a year) with the Apple ID you will use.
- Have an Expo account that can see the `sayhallelujah` owner on expo.dev.

## First build

In Terminal, in the project folder:

```bash
git pull
npm install
npx eas-cli login
npm run build:ios
```

`build:ios` runs `eas build --platform ios --profile production --auto-submit`. When it asks:

1. **Log in to your Apple account?** Yes. Sign in and enter the code Apple sends.
2. **Generate a new Apple Distribution Certificate?** Yes.
3. **Generate a new Apple Provisioning Profile?** Yes. Say yes again for the widget target.
4. **Push Notifications key?** Yes.
5. **App Store Connect app:** let it create the SayHallelujah app if it does not exist.

The build takes about 15 to 25 minutes on Expo's servers. It then uploads to App Store Connect. Apple takes about 10 more minutes to process it.

## Install on your iPhone

1. Install **TestFlight** from the App Store.
2. In App Store Connect, open **SayHallelujah → TestFlight**, add yourself under **Internal Testing**.
3. Open TestFlight on your iPhone and tap **Install**.

## What to test first

- Lock screen player and audio with the screen off (guided prayer and a sleep story)
- Share a verse image, then Save Image from the share sheet
- Dark mode: switch the iPhone to dark, then try Settings → Appearance
- Prayer lists: open Money, Right now, Mornings and Evenings from the Library, and play one prayer from each
- Help line: open "In a panic" and tap the 988 card. The phone should ask before it calls
- Drawn covers: scroll the Library, then open each "Pray about" prayer and check that the motion stays smooth
- Home and Lock Screen widgets
- Sign in with Apple, push alerts, Apple Health

## Later builds

Run `npm run build:ios` again. The build number goes up on its own.
Set the RevenueCat key before a production build, because nobody can start Plus without it (see `docs/payments.md`).
