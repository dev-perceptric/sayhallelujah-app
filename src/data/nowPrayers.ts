/* eslint-disable ts-patterns/no-magic-numbers -- content data: scripture references */
import type { PassageRef } from './books';
import type { PhotoKey } from './photos';
import type { Session } from './prayers';

type NowPrayer = { id: string; title: string; theme: string; photo: PhotoKey; passage: PassageRef; help?: true; body: string[] };

/** One-minute prayers for the moment someone needs one. All free, so help is never behind a price. */
const PRAYERS: NowPrayer[] = [
  {
    id: 'now-panic',
    title: 'In a panic',
    theme: 'peace',
    photo: 'blackWomanPray',
    passage: { book: 19, chapter: 56, from: 3 },
    help: true,
    body: [
      "This is a hard moment, and it will pass. Put your feet on the floor, and feel the ground hold you.",
      'Breathe in slowly. Breathe out, longer than you breathed in.',
      "Lord, when I'm afraid, I trust in You. Stay with me for this breath, and the next one.",
      "I'm here, and You're here with me. Amen.",
    ],
  },
  {
    id: 'now-overwhelmed',
    title: "When you're overwhelmed",
    theme: 'peace',
    photo: 'stormSea',
    passage: { book: 19, chapter: 61, from: 1, to: 2 },
    help: true,
    body: [
      "Put everything down for one minute. It will still be there, and you'll be steadier.",
      'God, my heart is overwhelmed. Lead me to the rock that is higher than I am. From down here, all I can see is how much there is.',
      "Show me the one thing that comes next, and let the rest wait its turn. You're bigger than this pile. Carry it with me. Amen.",
    ],
  },
  {
    id: 'now-angry',
    title: "When you're angry",
    theme: 'peace',
    photo: 'waterfall',
    passage: { book: 20, chapter: 15, from: 1 },
    body: [
      'Stop for a moment. Unclench your hands, and breathe out slowly.',
      "Father, I'm angry, and You know why. Hold my tongue for me until I can use it well. Show me what's hurting underneath.",
      'A soft answer can turn this around. Give me one, or give me the sense to wait. Cool my heart, Lord. Amen.',
    ],
  },
  {
    id: 'now-bad-news',
    title: 'After bad news',
    theme: 'comfort',
    photo: 'womanRain',
    passage: { book: 19, chapter: 34, from: 18 },
    help: true,
    body: [
      "You don't have to say anything yet. Sit down if you can, and let yourself breathe.",
      "Lord, I didn't want to hear this. I don't know what to do with it. You're close to the brokenhearted, so be close to me now.",
      'Help me get through the next hour. Send someone to sit with me, and give me the courage to call them. Hold on to me, Lord. Amen.',
    ],
  },
  {
    id: 'now-no-words',
    title: "When you don't have words",
    theme: 'comfort',
    photo: 'jesusPray',
    passage: { book: 45, chapter: 8, from: 26 },
    body: [
      "You don't need words for this one. Sit still, and let yourself be known.",
      "Holy Spirit, the Bible says You pray for us when we don't know what to say. Please pray for me now.",
      'Breathe in. Breathe out. That was a prayer too.',
      'Thank You for understanding me. Amen.',
    ],
  },
  {
    id: 'now-hard-talk',
    title: 'Before a hard talk',
    theme: 'courage',
    photo: 'jesusWell',
    passage: { book: 59, chapter: 1, from: 19 },
    body: [
      'Let your shoulders drop before you go in.',
      "Lord, make me quick to listen and slow to speak. Help me say what's true, and say it kindly. Take the edge out of my voice.",
      "Help me remember that this person matters to You. Whatever happens in there, You're in the room with us. Amen.",
    ],
  },
  {
    id: 'now-tempted',
    title: "When you're tempted",
    theme: 'strength',
    photo: 'danielLions',
    passage: { book: 46, chapter: 10, from: 13 },
    body: [
      "You noticed, and you stopped to pray. That's already a good step.",
      'Lord, this pull is strong. You promised there would be a way out. Show me mine, and help me take it right now.',
      "Help me leave the room, or call someone. I want what You have for me more than I want this. Thank You for staying close. Amen.",
    ],
  },
  {
    id: 'now-ashamed',
    title: 'When you feel ashamed',
    theme: 'forgiveness',
    photo: 'jesusPortrait',
    passage: { book: 45, chapter: 8, from: 1 },
    help: true,
    body: [
      'Lift your head a little. God is looking at you with love.',
      "Father, I'd rather hide right now. Thank You for coming to find me. In Jesus there's no condemnation, so help me stop condemning myself.",
      "Where I've done wrong, forgive me, and help me make it right. Where I've been wronged, remind me it wasn't my fault. I'm still Yours. Amen.",
    ],
  },
  {
    id: 'now-waiting-room',
    title: 'In the hospital waiting room',
    theme: 'healing',
    photo: 'nurse',
    passage: { book: 19, chapter: 46, from: 1 },
    body: [
      "This waiting is hard. God is in this room, and He's with the person you love too.",
      "Lord, You're our refuge and our help in trouble. Be with the one I'm here for. Steady the hands that are caring for them.",
      "Sit with me while the clock moves slowly. Whatever we hear today, we won't hear it alone. Hold us both. Amen.",
    ],
  },
  {
    id: 'now-exam',
    title: 'Before an exam',
    theme: 'courage',
    photo: 'student',
    passage: { book: 55, chapter: 1, from: 7 },
    body: [
      'Breathe in slowly. Breathe out. Let your hands be still.',
      "Father, thank You for bringing me this far. Clear my mind, and help me remember what I've learned. When I get stuck, help me move on and come back.",
      "You've given me a sound mind, so help me use it without fear. This test can't measure how loved I am. Amen.",
    ],
  },
  {
    id: 'now-drive',
    title: 'Before you drive',
    theme: 'protection',
    photo: 'autumn',
    passage: { book: 19, chapter: 121, from: 7, to: 8 },
    body: [
      'Before you start the car, take one slow breath.',
      'Lord, watch over my going out and my coming in. Protect everyone in this car, and everyone we pass on the way.',
      'Help me keep my eyes up and my phone away. If someone cuts in, help me let it go. Bring us there safely. Amen.',
    ],
  },
  {
    id: 'now-meal',
    title: 'Before a meal',
    theme: 'thankfulness',
    photo: 'familyTableTwo',
    passage: { book: 19, chapter: 136, from: 25 },
    body: [
      'Look at the food in front of you, and take a breath before the first bite.',
      'Father, thank You for this meal. Thank You for the rain and the soil it came from, and for every person who helped bring it here.',
      "Bless the people I eat with, and the ones I wish were here. Be close to anyone who's hungry today, and show me how to share. Amen.",
    ],
  },
  {
    id: 'now-church',
    title: 'Before you walk into church',
    theme: 'worship',
    photo: 'churchCountry',
    passage: { book: 19, chapter: 122, from: 1 },
    body: [
      "Pause at the door for a moment. You're welcome here, however your week went.",
      "Lord, I'm glad to come to Your house. If I'm nervous, settle me. If I'm distracted, bring me back. Let me hear one thing I need.",
      'Help me see someone who could use a hello. If I need one, send somebody to me. Meet us here today. Amen.',
    ],
  },
  {
    id: 'now-good-news',
    title: 'When something good happens',
    theme: 'joy',
    photo: 'friendsLaugh',
    passage: { book: 19, chapter: 126, from: 3 },
    body: [
      'Stay with this moment. Let yourself smile.',
      'Lord, something good happened, and I wanted to tell You first, even though You already knew.',
      "Thank You for the people who helped, and for every prayer along the way. Help me remember this on a harder day. You've done great things for us, and I'm glad. Hallelujah. Amen.",
    ],
  },
];

export const NOW_PRAYERS: Session[] = PRAYERS.map((prayer) => ({ ...prayer, kind: 'prayer', subtitle: 'Right now', minutes: 1, premium: false }));
