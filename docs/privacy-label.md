# App Store privacy answers

Use these in App Store Connect under **App Privacy**. They match what the app does as of January 2, 2027. Update them if you add analytics, ads or crash reporting.

**Privacy Policy URL:** https://sayhallelujah.app/privacy

## Tracking

**Do you or your third-party partners use data from this app to track users?** No.

- No ad networks, no analytics SDKs, no data brokers.
- The app never asks for App Tracking Transparency, so there is no `NSUserTrackingUsageDescription`.
- The app never reads contacts, photos, location or the microphone.

## Data types collected

"Collected" means it leaves the phone. Everything below is **linked to the user**, used **only for App Functionality**, and **not used for tracking**.

| Category | Type | When | Why |
|---|---|---|---|
| Contact Info | Email Address | Only when someone saves their account with email or Sign in with Apple | Sign-in codes and account recovery |
| Contact Info | Name | If someone types a name on a Prayer Wall post (they can post as Anonymous), or joins a prayer circle | Shown on their post, or to their circle |
| User Content | Other User Content | Prayer Wall posts and answered notes; for saved accounts, private prayers, gratitude journal and Bible notes | The Prayer Wall, and restoring data on a new phone |
| User Content | Other User Content | Prayer circle names, requests and answered notes | Shown to the people in that circle |
| User Content | Other User Content | Messages sent in Ask (only once Ask is in the app) | Writing the answer. Sent through our server to OpenAI, not stored on our server |
| Sensitive Info | Sensitive Info | Messages sent in Ask can mention faith or health (only once Ask is in the app) | Writing the answer |
| Identifiers | User ID | When someone opens the Prayer Wall or a circle, or saves an account | Their account on our server and their subscription |
| Purchases | Purchase History | When someone starts a trial or subscribes | Unlocking SayHallelujah Plus and restoring it |
| Other Data | Other Data Types | For saved accounts: prayer days, minutes prayed, reminder times and app settings | Restoring streaks and settings on a new phone |

## Data types not collected

Answer **No** for everything else, including:

- **Health & Fitness.** The app only writes Mindful Minutes into Apple Health on the phone. It never reads health data and never sends it anywhere.
- **Location, Contacts, Browsing History, Search History, Financial Info** (Apple handles payment), **Diagnostics, Usage Data** (no analytics), **Device ID.** The push address used for Prayer Wall and circle alerts is a per-app token, not a device ID.

## Who else touches the data

| Service | What it gets | Why |
|---|---|---|
| Our own server (Supabase, self-hosted) | Account, posts, circles, synced data, push address | Runs the Prayer Wall, circles and sync |
| Apple | Payment, Sign in with Apple, push delivery | Apple runs these |
| RevenueCat | Subscription status and the account ID | Checks who has SayHallelujah Plus |
| OpenAI | Messages sent in Ask, and a hashed account ID | Writes the answers in Ask |
| Expo push service | Push address and alert text | Delivers Prayer Wall and circle alerts to Apple |
| Amazon SES | Email address and the sign-in code | Sends the 6-digit sign-in code |

## Account deletion

Settings → **Delete account** removes the account, Prayer Wall posts, circle requests, synced data and push addresses from the server, and everything on the phone. For accounts made with Sign in with Apple, it also ends the app's access to the Apple account. This meets App Store guideline 5.1.1(v).
