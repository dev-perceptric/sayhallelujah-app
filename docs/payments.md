# Payments setup (RevenueCat + App Store)

The app is ready for real subscriptions. Until the key below is set, a development build keeps a pretend trial, so you can still click through the paywall. A real build without the key never gives Plus away: it tells people that plans aren't available yet. So it's important to add the key before you build for the App Store.

You need the Apple Developer Program ($99/year) before you can do steps 1 and 2.

## 1. App Store Connect

1. Open App Store Connect, then **Apps → SayHallelujah → Subscriptions**.
2. Make a subscription group named **SayHallelujah Plus**.
3. Add two subscriptions to the group:

| Product ID | Length | Price | Free trial |
|---|---|---|---|
| `sayhallelujah_plus_yearly` | 1 year | $49.99 | 1 week |
| `sayhallelujah_plus_monthly` | 1 month | $9.99 | 1 week |

4. For each one, add the free trial under **Subscription Prices → Introductory Offers** (Free, 1 week, new subscribers).
5. Fill in a display name, description and review screenshot (the paywall screenshot works).

The trial length must stay 7 days. The app's copy and the "2 days before" note use that number (`TRIAL_DAYS` in `src/lib/trial.ts`).

## 2. RevenueCat

1. Make a free account at revenuecat.com and a project named **SayHallelujah**.
2. Add an **App Store** app with bundle ID `app.sayhallelujah` and upload the App Store Connect API key RevenueCat asks for.
3. **Product catalog → Entitlements**: add one with the identifier **`plus`**. Attach both products to it.
4. **Product catalog → Offerings**: the `default` offering gets two packages, **Annual** → yearly product and **Monthly** → monthly product. Mark it current.
5. **API keys**: copy the public iOS key. It starts with `appl_`.

## 3. Put the key in the app

For local builds, make `.env.local` (see `.env.example`):

```
EXPO_PUBLIC_REVENUECAT_IOS_KEY=appl_your_key_here
```

For EAS builds, add the same name and value in the EAS dashboard under **Environment variables** (visibility: plain text is fine, the key is public).

## 4. Build

RevenueCat needs a development build. Expo Go only runs it in preview mode.

```
npx eas-cli@latest build --profile development --platform ios
```

## What the app does

- The paywall shows App Store prices in the person's currency and the real savings on yearly.
- Buying starts the 7-day trial through Apple's sheet. Closing the sheet changes nothing.
- Two days before the trial ends, at 10:00 AM, the phone shows "Your free trial ends in 2 days". Tapping it opens Settings.
- Settings shows the trial end date and a **Manage or cancel** row that opens Apple's subscription page for this app.
- **Restore purchases** works from the paywall and Settings.
- When someone saves their account, the subscription is tied to it, so it follows them to a new phone.
