# SayHallelujah brand guidelines

SayHallelujah is an iPhone app for a short daily moment with God: read one verse, listen to a guided prayer, write one thing you are thankful for, then tap **Say Hallelujah** to finish. These guidelines cover the app, the website at sayhallelujah.app, App Store screenshots and social posts.

The brand should feel like **morning light**: warm, calm, hopeful and full of joy. Think of a sunrise walk with a friend who prays for you. Premium and editorial, with lots of space, thin serif headlines and real, dreamy photos.

## Personality

| We are | We are never |
| --- | --- |
| Warm and welcoming | Preachy or guilt-driven |
| Joyful and hopeful | Loud, salesy or hyped |
| Calm and unhurried | Busy or cluttered |
| Personal, like a friend | Churchy jargon or insider talk |
| Rooted in Scripture | Tied to one church or denomination |

## Voice and words

Write the way a kind friend talks. Plain words, with a mix of short and longer sentences so it flows. Speak to "you". Invite, never push.

- Headlines are short and sentence case: "Build your daily rhythm", "Pray for each other".
- Use "God", "Jesus", "prayer", "praise", "thanks". Skip insider words like "quiet time" or "fellowship" unless a user uses them first.
- Bible quotes come from the **King James Version (KJV)** or the **World English Bible (WEB)** and always name the book, chapter, verse and version: *Psalm 118:24 · KJV*.
- No exclamation marks except in "Hallelujah!" after a user finishes their day.
- No fake urgency, no countdown timers, no "Only today!" offers.
- Never invent reviews, user counts or quotes. Use real ones or leave the space empty.

| Say | Don't say |
| --- | --- |
| "Five minutes with God to start your day." | "Transform your spiritual life NOW!" |
| "You prayed 12 days in a row." | "Don't break your streak or you'll lose it all." |
| "We'll remind you 2 days before your trial ends." | "Cancel anytime*" |
| "Someone prayed for you today." | "Engagement notification" |

## Name and logo

- The name is written **SayHallelujah**: one word, capital S and capital H. In running text, "Say Hallelujah" (two words) is fine for the button and the action.
- **Wordmark:** "SayHallelujah" set in Boska Regular (400), `ink` on light grounds, `on-night` on dark grounds and photos.
- **Brand mark:** the four-point **sparkle** (a star of light) in `sage`. It marks streaks, the Hallelujah moment and the app icon.
- No final logo has been drawn yet. Until it is, use the plain wordmark and the sparkle. Do not stretch, outline, add shadows to, or recolor the wordmark outside `ink`, `on-night` and `sage`.
- **App icon (direction):** the sparkle in `sage` on a `surface-soft` peach field, or a cream sparkle on a golden-hour photo crop.

## Color

The palette comes from a morning meadow: cream sky, peach light, soft green grass and the deep brown-black of early shadows.

| Token | Morning (light) | Evening (dark) | Role |
| --- | --- | --- | --- |
| `surface` | #F8F3EA | #14110B | Page and screen background |
| `surface-soft` | #FFE6C7 | #2A2116 | Peach panels and strips |
| `surface-raised` | #FFFFFF | #1E1911 | Cards |
| `ink` | #1D1A10 | #F6EFE2 | Text |
| `ink-muted` | #675D4E | #B9AC98 | Supporting text |
| `sage` | #8F9C6A | #9DAA76 | Brand accent (meadow green) |
| `sage-text` | #5B6838 | #B5C28C | Small green text and links |
| `halo` | #F2B544 | #F2B544 | Gold highlights on dark |
| `night` | #1D1A10 | #0B0906 | Dark bands |

**How much of each (rough guide for any page or screen):** 60% `surface` cream, 20% photography, 10% `surface-soft` peach, 8% `night`, 2% `sage`. Green is the accent, so it stays small: one Hallelujah button, today's day circle, a sparkle.

Rules:
- Text on a `sage` fill is always `on-sage` (dark). White on sage fails contrast.
- Green text under 24px uses `sage-text`, never `sage`.
- No gradients in the UI. The only soft blends come from the photos themselves and a dark overlay on photos (`night` at 15–40% behind big headlines, up to 70% behind small text) to keep white text readable.
- No orange, blue, purple or neon. The palette stays warm and natural.

## Type

Two families, both free for commercial use and included as font files:

- **Boska Light (300)** for the hero, the big section titles and app screen titles. A sharp, high-contrast serif that feels like a printed devotional. Use Boska Regular (400) for verses and anything under 40px, or any serif text over a photo.
- **Switzer** (300–600) for everything else, including section headings at 48px medium and the big statement line: body, buttons, labels, the app's UI.
- **The iPhone app** has its own white and gold palette (see `src/theme/palette.ts`) and uses one family, **Figtree**: Bold (700) for titles, SemiBold (600) for buttons and row titles, Medium (500) for verses, Regular (400) for body text. Emojis sit next to greetings, steps and buttons.

| Style | Font | Size / line | Use |
| --- | --- | --- | --- |
| `hero` | Boska 300 | 128 / 0.92 | Homepage hero only |
| `display` | Boska 300 | 88 / 0.96 | Section openers |
| `h1` | Boska 300 | 56 / 1.0 | Page titles, app screen titles at 32px |
| `verse` | Boska 400 | 24 / 1.3 | Bible verses, quotes |
| `statement` | Switzer 500 | 80 / 1.32 | The big statement line with inline photo pills |
| `h2` | Switzer 500 | 48 / 1.0 | Section headings: "Daily Prayer", "Stories" |
| `h3` | Switzer 400 | 24 / 32 | Card titles: "Verse", "Prayer" |
| `lead` | Switzer 400 | 20 / 30 | Intro paragraphs |
| `body` | Switzer 400 | 17 / 26 | Body text |
| `body-sm` | Switzer 400 | 15 / 22 | Card text, app body |
| `title` | Switzer 500 | 20 / 26 | App card titles |
| `button` | Switzer 500 | 15 / 20 | Buttons |
| `label` | Switzer 600, +8% tracking | 12 / 16 | Small caps-style labels: VERSE OF THE DAY |
| `caption` | Switzer 400 | 13 / 18 | Verse references, fine print |

Rules:
- Headlines are big and light. Let one headline fill the space and keep everything else small and quiet around it.
- No italics, anywhere. Set every line upright.
- All caps only in `label`. Never set headlines in all caps.
- Keep body lines under 70 characters.

## Photography

Photos carry this brand. The look is **real, warm and dreamy**: the kind of photo a friend takes on a film camera at golden hour.

**Always:**
- Golden hour or early morning light, often backlit, with soft lens flare and haze
- Warm tones: honey, peach, amber, soft green
- Light film grain and soft focus at the edges
- Real people mid-moment: walking, laughing, reading, eyes closed in prayer, arms open in a field
- Nature and quiet places: meadows, beaches, forest paths, a window seat, a kitchen table with coffee and a Bible
- People of many ages and backgrounds

**Never:**
- Posed stock smiles at the camera
- Cold blue light, harsh flash or studio backdrops
- Glossy "AI-looking" skin, extra fingers or warped hands (check every image)
- Words, logos or watermarks inside the photo
- Heavy religious clip art: glowing crosses, doves in rays, stained-glass filters

**Crops:** web cards are 3:4 portrait with `radius-lg` corners. The hero is full-bleed with `radius-xl` bottom corners. App cards use 1:1 or 16:9 with `radius-md`.

**Prompt recipe for image models** (end every prompt with this so all images match):

> 35mm film photo, golden hour, warm backlight, soft haze and lens flare, natural candid moment, honey and peach tones, light film grain, shallow depth of field, no text

Models we use: FLUX.2 [dev] Turbo on fal (about $0.008 a photo) for scenes, and Seedream 4.5 (about $0.04) for the hero and anything with faces or hands. Re-run only the shots that miss. The first set of 27 photos cost about $0.55 and lives in `website/img/`.

**Homepage shot list:**
1. Hero: a woman with arms raised in a golden-hour meadow, seen from behind
2. Verse card: sunlight on calm ocean water
3. Prayer card: a man reading in tall grass
4. Gratitude card: journal and coffee on a wooden table by a window
5. Hallelujah card: light through tall pine trees
6. Today tab: a woman praying by a sunny window
7. Today tab: an open Bible in soft morning light
8. Prayer Wall tab: hands joined in prayer around a table
9. Prayer Wall tab: friends sitting on a hill at sunset
10. Library tab: a walk on a forest path
11. Library tab: a quiet lake at dawn
12. Sleep tab: a candle on a nightstand
13. Download band: friends worshipping outdoors at sunset

## Drawn covers

The ten "Pray about" topics use drawings, so each one is easy to spot at a small size. Photos still lead everywhere else.

| Topic | Scene | Color family |
| --- | --- | --- |
| Peace | A sailboat on still water | Sage and cream |
| Healing | A green shoot growing from a cut stump | Fresh green and bark |
| Family | A house on a hill with one lit window | Peach and clay |
| Work | Someone walking out to a planted field | Clay and gold |
| Grief | A candle in a rainy window | Dusty rose and brown |
| Thankfulness | A basket of wheat, bread and apples | Honey and wheat |
| Money | A jar of coins and a sparrow on a windowsill | Butter and leaf green |
| Relationships | Two cups and two cookies on a small table | Terracotta and sage |
| Purpose | A path to a lighthouse | Apricot and brick |
| Sleep | A glowing tent under a crescent moon | Olive and canvas |

- **Cut paper.** Big smooth shapes with a soft shadow at each edge and light paper grain. Outlines, faces and words stay out of the art, so it reads clearly on a tiny tile.
- **One scene, one light.** Each cover has a single gold sparkle that lights the scene. The limit of two sparkles per screen counts the ones in the interface, so the covers can sit together in a grid.
- **Morning and evening.** Every cover has both sets of colors. The Library follows light and dark mode. The player always uses evening, because its words are white.
- **Slow motion.** Everything moves in the player and only the main part moves in the Library, which keeps scrolling light. Covers hold still when someone asks for reduced motion.

To change a drawing, edit `scripts/covers/scenes.mjs` or `scripts/covers/palettes.mjs`, then run `node scripts/make-covers.mjs`. The script rebuilds the data the app reads.

## Shapes and layout

- **Rounded, never sharp.** Bands use `radius-xl` (40px), photo and plan cards `radius-lg` (28px), app cards `radius-md` (20px), buttons are pills (`radius-pill`).
- **Big bands.** A page is a stack of full-width bands: cream, then a rounded `night` band, then a rounded peach panel. Bands sit 10px in from the screen edge so their rounded corners show.
- **Photos lead.** Each section has one big photo or a set of tall photo cards. Text sits beside or over them, never boxed in a busy frame.
- **Space.** Desktop sections get `space-28` (112px) top and bottom, phones `space-16` (64px). Content is up to 1240px wide with `space-6` (24px) gutters.
- **Shadows:** only `shadow-float`, and only on phone mock-ups or cards that float over a photo.
- **Borders:** 1px `line` on cards that sit on cream. No colored side bars.

## Buttons

- **Primary:** `ink` pill, `surface` text, 48px tall, `button` type. One per view.
- **On photos and night bands:** white pill with `ink` text.
- **Secondary:** outline pill, 1.5px border in the current text color.
- **The Hallelujah button** is the one place `sage` fills a button: full width in the app, 52px tall, `on-sage` text in Boska 24px. On tap it turns `night`, the sparkle bursts and the label reads "Hallelujah!".
- Button text is a verb in sentence case: "Start 7-day free trial", "Download for iPhone", "Say Hallelujah".

## Icons

- Line icons, 24px grid, 1.75px stroke, round ends and corners, `currentColor`.
- Icons sit in a 40px `surface-soft` circle when they label a card.
- The **sparkle** is the only filled shape and the only brand glyph. It never appears more than twice per screen.

## Motion

- Slow and soft: fades and rises of 8–16px over 400–600ms, ease-out.
- The scrolling word strip moves slowly (about 40 seconds per loop).
- The Hallelujah moment gets the one big animation: a sparkle burst and a gentle haptic.
- Turn off all motion when the user asks for reduced motion.

## The app

- **Tabs:** Today, Prayer Wall, Library, Profile. Tab bar on `surface-raised` with a `line` top border; the active tab is `ink`, others `ink-muted`.
- **Screen titles** in Boska 300 at 32px, top left: "Good morning".
- **Today screen order:** greeting and streak chip, the week row, verse card, audio prayer card, gratitude note, Hallelujah button.
- **Streak chip:** `surface-soft` pill with a `sage` sparkle and "12 days" in `label` weight.
- **Week row:** seven 32px circles. Done days `ink` fill, today `sage` fill, future days `surface-raised` with a `line` border.
- **Verse card:** photo background with a `night` overlay, `label` "VERSE OF THE DAY", the verse in `verse` style, reference in `caption`.
- Respect iOS: safe areas, Dynamic Type, VoiceOver labels and 44pt tap targets.

## The website

The homepage runs top to bottom as: full-bleed photo hero ("Say Hallelujah." left, "*Every day.*" right) → peach word strip (PRAY · PRAISE · GIVE THANKS · REST) → "Build your daily rhythm" with four 3:4 photo cards → night band with the Today screen on a phone → peach feature tabs (Today, Prayer Wall, Library, Sleep) → pricing (Free and Premium, with the trial-reminder promise) → night download band → footer with Support, Privacy, Terms and Delete my account.

## Accessibility

- Text meets 4.5:1 contrast in both themes (3:1 for type 24px and larger). Every text token's note says where it passes.
- Never place small text straight on a photo. Use the `night` overlay or a card.
- Focus ring: 3px `focus`, offset 3px, on every link, button and input.

## Still to do

- Draw the final logo and app icon.
- Collect real testimonials and ratings before adding those sections.
