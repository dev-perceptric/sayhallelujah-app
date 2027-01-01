# The Bible guide (Ask)

A chat that answers questions about the Bible and helps people pray. It lives on the `demo/ask` branch and isn't part of the first launch.

## How it works

1. The app sends the last 12 messages to our server function, `server/supabase/functions/ask`.
2. The server checks who is asking and counts the question against today's limit.
3. OpenAI writes an answer: a short reply, up to two Bible references, sometimes a prayer, and sometimes a plan or prayer from the app.
4. The app shows the verses from its own Bible. The AI only picks the reference, so it can't misquote one in a verse card.

Chats stay on the phone. They don't sync, and "Delete account" clears them.

## Changing what it says

Edit the instructions in `guide.ts`, then run every test question again:

```bash
OPENAI_API_KEY=... node scripts/test-guide.mjs answers.json
```

There are over 100 questions in `scripts/guide-questions.json`. The ones about safety are asked five times each, since one good answer could be luck. When a real person gets a bad answer, add their question to that list first, then fix the instructions.

After adding plans or prayers to the app, run `node scripts/make-guide-library.mjs` so the guide can suggest them.

## Before opening it to everyone

- [ ] A pastor has read the test answers.
- [ ] OpenAI has a monthly budget set.
- [ ] You've tried it on a real iPhone: a question, a prayer, the limit, and no signal.
- [ ] The new privacy policy is live, with a new date at the top.
- [ ] The App Store privacy answers match `docs/privacy-label.md`.
- [ ] The App Store age rating questions are answered again, since the app now has an AI chat.
- [ ] The review notes tell Apple where Ask is, and the guide is set to `everyone` before you submit. Apple doesn't allow hidden features.
