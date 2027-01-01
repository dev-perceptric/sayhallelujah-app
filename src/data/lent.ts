/* eslint-disable ts-patterns/no-magic-numbers -- content data: scripture references */
import type { PhotoKey } from './photos';
import type { PlanDay } from './plans';

const MATTHEW = 40;
const MARK = 41;
const LUKE = 42;
const JOHN = 43;
const PSALMS = 19;

type Passage = [book: number, chapter: number, from: number, to: number];

const entry = (section: string, title: string, [book, chapter, from, to]: Passage, photo: PhotoKey, prayer: string, prompt: string): PlanDay => ({
  title,
  passage: { book, chapter, from, to },
  prompt,
  prayer,
  photo,
  section,
});

/** Sundays are for rest, so they have a name of their own and don't count toward the 40. */
const sunday = (section: string, title: string, passage: Passage, photo: PhotoKey, prayer: string, prompt: string, name = 'Sunday'): PlanDay => ({
  ...entry(section, title, passage, photo, prayer, prompt),
  name,
});

const FOLLOW = 'Come and follow';
const MEET = 'Meet Jesus';
const HEALS = 'He heals';
const TEACHES = 'He teaches';
const LOVES = 'He loves';
const ROAD = 'The road to the cross';
const HOLY_WEEK = 'Holy Week';
const EASTER = 'Easter';

/** 40 Days with Jesus: one entry for every date from Ash Wednesday to Easter Sunday, in order. */
export const LENT_DAYS: PlanDay[] = [
  entry(FOLLOW, 'The secret place', [MATTHEW, 6, 16, 21], 'jesusPray',
    "Jesus, here I am at the start of these forty days. I don't have to impress You, and I don't have to impress anyone else. Meet me in the secret place, where it's just You and me. Show me what my heart has been holding on to. Help me treasure You more, one small day at a time. Amen.",
    'Pick one small thing to set aside until Easter, or one good thing to add. Keep it between you and God.'),
  entry(FOLLOW, 'The Word became flesh', [JOHN, 1, 1, 14], 'jesusPortrait',
    "Jesus, You were there before the first star. And still You came close, with a face, a voice and tired feet. Thank You for living where we live. When God feels far away to me, remind me that You came all the way here. Let Your light reach the corners of my day. Amen.",
    'Light a candle or turn on a lamp today. As you do, say, "Jesus, You are my light."'),
  entry(FOLLOW, 'Jesus is baptized', [MATTHEW, 3, 13, 17], 'jesusWater',
    "Father, You called Jesus Your beloved Son before He had preached or healed anyone. You loved Him first. Help me believe that Your love for me doesn't wait for me to do enough. When I feel like I have to earn it, bring me back to the water and to Your voice. Amen.",
    'When you wash your hands today, take a slow breath and remember that God loves you.'),
  entry(FOLLOW, 'Forty days in the wilderness', [MATTHEW, 4, 1, 11], 'jesusDesert',
    "Jesus, You know what it's like to be hungry, tired and tempted. Thank You that I can be honest with You about the things that pull at me. When I'm worn down, give me Your words to lean on. Walk with me through the dry places, and help me take the next right step. Amen.",
    'Write one line of Scripture on a note, and put it where you usually feel tempted or stressed.'),
  sunday(FOLLOW, 'Rest and praise', [PSALMS, 95, 1, 7], 'galilee',
    "Lord, today I rest. I lay down my lists and the things I didn't finish this week. You made the sea and the hills, and You made me. Thank You for caring for me like a shepherd. Let this day be light, and let me enjoy being Yours. Amen.",
    'Sing or play one song of praise today, as loud or as soft as you like.'),

  entry(MEET, 'Good news for the poor', [LUKE, 4, 16, 21], 'scroll',
    "Jesus, You came with good news for people who were poor, hurting and held down. Thank You that no one is too far down for You to notice. Where I need good news today, speak it to me. And where someone near me needs it, let me carry a little of it to them. Amen.",
    'Send a kind message to someone who is having a hard time.'),
  entry(MEET, 'Follow me', [MARK, 1, 16, 20], 'jesusFishermen',
    "Jesus, You found Simon and Andrew in the middle of a normal day at work. You can find me in mine too. I don't know everything that following You will mean, but I want to say yes. Help me hold my own plans loosely. Show me one step, and I'll take it with You. Amen.",
    'Before you start work or chores today, say, "Jesus, I\'m following You in this."'),
  entry(MEET, 'Water into wine', [JOHN, 2, 1, 11], 'vineyard',
    "Jesus, Your first sign was at a wedding, among friends and food and a family in a tight spot. Thank You for caring about the everyday things. Here is what's running low in me today. I bring it to You as it is. Teach me to listen to You, and to trust what You can do with plain water. Amen.",
    'Tell Jesus about one thing that\'s running low: patience, money, energy or hope.'),
  entry(MEET, 'Nicodemus at night', [JOHN, 3, 1, 17], 'oilLamp',
    "Jesus, Nicodemus came to You in the dark with his questions, and You made time for him. Thank You that I can bring my questions too. You came to save the world because God loves it, and that means me. Make something new in me, even in the parts I think are set for good. Amen.",
    'Ask Jesus one honest question today. You don\'t need an answer right away.'),
  entry(MEET, 'The woman at the well', [JOHN, 4, 5, 15], 'jesusWell',
    "Jesus, You sat down beside someone others avoided, and You asked her for a drink. You know my whole story too, and You don't walk away. I get thirsty for so many things that don't last. Give me Your living water. Help me sit with You long enough to drink. Amen.",
    'Each time you drink water today, thank Jesus for one thing.'),
  entry(MEET, 'Matthew leaves his table', [MATTHEW, 9, 9, 13], 'jesusHand',
    "Jesus, You looked at Matthew and saw more than his job or his reputation. Thank You for eating with people who didn't have it all together. I'm one of them. Help me accept Your mercy, and make me slow to judge someone else. Let there be room at my table, the way there is at Yours. Amen.",
    'Be friendly to someone who often gets left out.'),
  sunday(MEET, 'Rest and praise', [PSALMS, 103, 1, 5], 'meadow',
    "Bless the Lord, my soul. I don't want to forget the good things You've done. You forgive me, You hold me, and You fill my days with more kindness than I notice. Today I stop to notice. Thank You, Lord, for all of it, the big things and the small ones. Amen.",
    'Write down five good things from this week, and thank God for each one.'),

  entry(HEALS, 'Through the roof', [MARK, 2, 1, 12], 'friendsLaugh',
    "Jesus, thank You for friends who carry us when we can't walk on our own. Thank You for the people who have carried me. You saw the man's body, and You saw his heart too. See all of me today. And show me who might need me to pick up a corner of their mat. Amen.",
    'Thank someone who has carried you through a hard time.'),
  entry(HEALS, 'Only say the word', [MATTHEW, 8, 5, 13], 'jesusHeal',
    "Jesus, the officer trusted that Your word was enough, even from far away. I want to trust You like that. I bring You the people I love who are sick or hurting, the ones I can't fix. Be near them where I can't be. Help me rest in Your care, even while I wait. Amen.",
    'Say the name of one person who needs healing, and leave them in Jesus\' hands.'),
  entry(HEALS, 'Peace, be still', [MARK, 4, 35, 41], 'jesusStorm',
    "Jesus, sometimes the waves are loud and it feels like You're asleep. Thank You that You were in the boat the whole time. You hear me when I call out, even when my faith is small and my voice shakes. Speak Your peace over what scares me. Stay close while the wind is still blowing. Amen.",
    'When you feel stressed today, breathe in slowly and say, "Peace, be still."'),
  entry(HEALS, 'She touched His cloak', [MARK, 5, 25, 34], 'jesusShore',
    "Jesus, she had been hurting for twelve years, and she reached for You in a crowd. You stopped. You wanted to see her face and hear her story. I reach for You today with the thing that has hurt for a long time. Thank You that I'm not an interruption to You. Call me Yours too. Amen.",
    'If something has hurt for a long time, tell Jesus the whole story. If you can, tell someone you trust too.'),
  entry(HEALS, 'Little girl, get up', [MARK, 5, 35, 43], 'jesusChildren',
    "Jesus, You walked into a house full of crying and took a little girl by the hand. You told them to give her something to eat. You care about the biggest things and the smallest. For every parent who is afraid tonight, and for every family who is grieving, please be near. Hold us by the hand. Amen.",
    'Pray for a child you know by name, and for the people who take care of them.'),
  entry(HEALS, 'Five loaves, two fish', [JOHN, 6, 5, 14], 'jesusBreadCrowd',
    "Jesus, a boy gave You his lunch, and You fed a crowd. What I have looks small to me. My time, my money and my strength never feel like enough. Here they are anyway. Use them how You like. And thank You for the food on my table and the people I get to share it with. Amen.",
    'Share something small today: a meal, a snack or ten minutes of your time.'),
  sunday(HEALS, 'Rest and praise', [PSALMS, 63, 1, 8], 'desertDusk',
    "God, You are my God. My soul gets thirsty, and You are what I'm thirsty for. Your love is better than life. Thank You for this week's healing, and for the healing I'm still waiting on. Today I rest in the shadow of Your wings. That's enough for one day. Amen.",
    'Take a slow walk or sit outside for a few minutes, without your phone.'),

  entry(TEACHES, 'Blessed are you', [MATTHEW, 5, 1, 12], 'jesusHill',
    "Jesus, You called the sad, the gentle and the hungry blessed. That isn't how the world keeps score. Thank You for seeing worth where others see weakness. Meet me in the line I need most today. Make me merciful. Make me someone who brings peace into a room. Amen.",
    'Choose the one "blessed" line that fits you today, and repeat it at lunch and at bedtime.'),
  entry(TEACHES, 'Teach us to pray', [MATTHEW, 6, 9, 15], 'jesusPrayTwo',
    "Our Father, thank You that I get to call You that. Your will matters more than my plans. Give me what I need for today, and help me trust You for tomorrow. Forgive me, and help me forgive. Lead me away from what harms me. I'm Yours. Amen.",
    'Pray the Lord\'s Prayer slowly, and stop at the line that stands out.'),
  entry(TEACHES, 'Look at the birds', [MATTHEW, 6, 25, 34], 'sparrow',
    "Father, You feed the birds and dress the wildflowers. You know what I need before I ask. I give You the worry I woke up with. I can't carry tomorrow today, and You never asked me to. Help me do what's in front of me, and trust You with the rest. Amen.",
    'Find one bird or flower today. Let it remind you that God sees you.'),
  entry(TEACHES, 'The good Samaritan', [LUKE, 10, 30, 37], 'hospitalHands',
    "Jesus, it's easy to walk past. I get busy, or I tell myself someone else will help. Thank You for the people who stopped for me. Give me eyes to see who's hurting on my road today, and the courage to go over to them, even when they're nothing like me. Amen.",
    'Stop for one person today. Hold a door, lend a hand or ask how they really are.'),
  entry(TEACHES, 'The lost sheep', [LUKE, 15, 1, 7], 'jesusSheep',
    "Jesus, Good Shepherd, You leave the ninety-nine to look for the one. Some days I'm the one who has wandered. Thank You for coming after me, and for carrying me home on Your shoulders. I pray for the people I love who feel lost right now. Please keep looking for them, and let them hear Your voice. Amen.",
    'Pray for one person who feels far from God, and let them know you\'re thinking of them.'),
  entry(TEACHES, 'The son comes home', [LUKE, 15, 11, 24], 'prodigal',
    "Father, the son had his whole speech ready, and You were already running. Thank You that I can come home before I've cleaned myself up. Here is the thing I've been ashamed of. I don't want to hide it from You anymore. Put Your arms around me, and help me believe I'm still Your child. Amen.",
    'Tell God one thing you\'ve been hiding, and then picture Him running to meet you.'),
  sunday(TEACHES, 'Rest and praise', [PSALMS, 34, 1, 8], 'lilies',
    "Lord, I want to taste and see that You are good. Slow me down enough to do it. I've called to You this month, and You have heard me. Thank You for the friends, the food, the quiet and the laughter. Today I'll look for Your goodness, and say thank You when I find it. Amen.",
    'Enjoy one meal slowly today, and thank God before, during and after it.'),

  entry(LOVES, 'Walking on water', [MATTHEW, 14, 25, 33], 'jesusWaterTwo',
    "Jesus, Peter stepped out, and then he saw the wind. I know that feeling. Thank You that when he started to sink, You reached for him right away. Help me keep my eyes on You today. And when I look away and go under, catch my hand. I want to be brave enough to step out of the boat. Amen.",
    'Do one thing today that you\'ve been putting off because you\'re afraid.'),
  entry(LOVES, 'Martha and Mary', [LUKE, 10, 38, 42], 'window',
    "Jesus, I can be a lot like Martha. There's always one more thing to do, and I get upset when nobody helps. Thank You for saying my name gently. Teach me when to put the dishes down and sit with You. You want my company more than my busyness. Here I am. Amen.",
    'Leave one chore undone for ten minutes, and sit with God.'),
  entry(LOVES, 'Let the children come', [MARK, 10, 13, 16], 'familyTable',
    "Jesus, You were never too busy for children. You picked them up and blessed them. Let me come to You like that, with open hands and nothing to prove. Bless the children in my life today. Keep them safe, and help me be patient and kind with them. Help me remember how to wonder. Amen.",
    'Do something playful today. Laugh, draw or call a child you love.'),
  entry(LOVES, 'Zacchaeus in the tree', [LUKE, 19, 1, 10], 'oliveTree',
    "Jesus, Zacchaeus only wanted to catch a glimpse, and You invited Yourself to dinner. You knew his name and everything he had done. Come to my house too. Your kindness makes me want to put things right. Show me where I owe someone an apology or a second chance, and go with me when I do it. Amen.",
    'Is there something you need to make right? Take the first step today, if it\'s safe to.'),
  entry(LOVES, 'Bartimaeus can see', [MARK, 10, 46, 52], 'jesusWalk',
    "Jesus, people told Bartimaeus to be quiet, and he called out even louder. You stopped and asked him, \"What do you want?\" You ask me that too. Here is my honest answer. Have mercy on me. Open my eyes to see what You're doing, and help me follow You down the road. Amen.",
    'Answer Jesus\' question out loud: "What do you want me to do for you?"'),
  entry(LOVES, 'Jesus wept', [JOHN, 11, 32, 44], 'rainWindow',
    "Jesus, You knew what You were about to do for Lazarus, and You still cried with his sisters. Thank You that my tears matter to You. I bring You the people I miss and the losses I still carry. Cry with me, and stay with me. You are the resurrection and the life, and I'm holding on to that. Amen.",
    'Remember someone you miss. Look at a photo, or share a story about them.'),
  sunday(LOVES, 'Rest and praise', [PSALMS, 145, 8, 18], 'sunflowers',
    "Lord, You are gracious and full of compassion. You are slow to anger and great in mercy. You hold up people who are falling, and You are near to everyone who calls. Thank You for being near to me. I have nothing to fix today. I'm glad to be loved by You. Amen.",
    'Tell someone you love why you\'re thankful for them.'),

  entry(ROAD, 'The bread of life', [JOHN, 6, 35, 40], 'breadWine',
    "Jesus, You are the bread of life. I fill up on so many other things, and I'm hungry again an hour later. Thank You for promising that You won't turn away anyone who comes to You. I'm coming. Feed the part of me that nothing else has reached, and keep me close to You. Amen.",
    'When you eat bread or rice today, say, "Jesus, You are enough for me."'),
  entry(ROAD, 'The good shepherd', [JOHN, 10, 11, 16], 'jesusLamb',
    "Jesus, You know Your sheep, and You know me. You didn't run when danger came. You laid down Your life. There are many voices telling me who I should be. Help me learn the sound of Yours. Lead me today, and bring in the ones who haven't found their way to You yet. Amen.",
    'Turn off the noise for five minutes, and ask the Shepherd to speak.'),
  entry(ROAD, 'On the mountain', [MATTHEW, 17, 1, 8], 'mountainDawn',
    "Jesus, for a moment Your friends saw You shine like the sun. Then they were afraid, and You touched them and told them not to fear. Thank You for the bright moments that help me keep going. When I'm back in the valley, help me remember what I saw. Let me lift my eyes and see You. Amen.",
    'Remember a time God felt close. Write it down, so you can read it on a hard day.'),
  entry(ROAD, 'Take up your cross', [LUKE, 9, 23, 25], 'jesusWalkTwo',
    "Jesus, You never pretended that following You would be easy. You said it plainly, and You went first. Help me put down my need to always be right, or first, or comfortable. Give me love that costs me something. I can't do this in one big leap, so help me do it today. Amen.",
    'Do one helpful thing today that costs you a little, and don\'t mention it to anyone.'),
  entry(ROAD, 'The greatest is a servant', [MARK, 10, 42, 45], 'jesusCarpenter',
    "Jesus, You could have asked everyone to serve You, and You came to serve. You worked with Your hands. You gave Your life away. Forgive me for the times I've wanted to be noticed more than I've wanted to help. Show me someone to serve today, and let me be glad to do it. Amen.",
    'Take on a job at home or work that nobody likes to do.'),
  entry(ROAD, "Mary's gift", [JOHN, 12, 1, 8], 'lavender',
    "Jesus, Mary poured out the best thing she had, and the whole house smelled of it. Some people called it a waste. You called it beautiful. I want to love You like that, without counting the cost. Here is my time, my attention and my heart. I'm grateful, and I want You to know it. Amen.",
    'Give Jesus something that feels costly today, such as an hour of your time or a gift to someone in need.'),

  sunday(HOLY_WEEK, 'Hosanna', [MATTHEW, 21, 1, 11], 'path',
    "Hosanna! Jesus, You came into the city on a donkey, humble and gentle, while the people laid their coats on the road. You knew what the week would hold, and You came anyway. I want to welcome You too, on good days and hard ones. Come into my home and my plans. You are my King. Amen.",
    'Find a leaf or a branch, and put it somewhere you\'ll see it all week.', 'Palm Sunday'),
  entry(HOLY_WEEK, 'A house of prayer', [MARK, 11, 15, 17], 'churchLight',
    "Jesus, You wanted God's house to be a place of prayer for everyone. My heart gets crowded too, with noise and worry and things I want to buy. Clear out what doesn't belong. Make room in me again. Let me be a place where people find welcome, and where You feel at home. Amen.",
    'Clear one small space at home, and use it to pray this week.'),
  entry(HOLY_WEEK, 'The greatest command', [MARK, 12, 28, 34], 'bible',
    "Lord, You made it simple. Love God with everything, and love my neighbor as myself. Simple isn't the same as easy. Take my heart, my mind and my strength today. Help me love the person in front of me, and help me be kind to myself as well. Amen.",
    'Before each conversation today, ask, "How can I love this person?"'),
  entry(HOLY_WEEK, 'Thirty pieces of silver', [MATTHEW, 26, 14, 16], 'candle',
    "Jesus, one of Your own friends sold You for a bag of coins. I'd like to think I never would, but I know I've let You down too. Thank You that You still kept a place at the table. If I've been betrayed, hold my hurt. If I've done the hurting, lead me back to You. Amen.",
    'Be honest with God about one time you let Him or someone else down. Then ask for forgiveness.'),
  entry(HOLY_WEEK, 'The last supper and the garden', [MATTHEW, 26, 26, 39], 'jesusSupper',
    "Jesus, You broke the bread and gave it to the friends who would soon run away. Then You went to the garden and told Your Father how heavy Your heart was. Thank You for not hiding it. When I'm facing something I don't want, stay with me. Help me pray Your words: not as I will, but as You will. Amen.",
    'Eat with someone tonight if you can. Before bed, spend a few minutes awake with Jesus.'),
  entry(HOLY_WEEK, 'The cross', [LUKE, 23, 33, 46], 'threeCrosses',
    "Jesus, I don't have many words today. You were hurt, and You forgave. You were dying, and You made room for the man beside You. You did this out of love, for the world and for me. I want to stay here at the cross and not rush ahead. Thank You. I love You. Remember me. Amen.",
    'Be still for three minutes today. If you can, do it at three in the afternoon.'),
  entry(HOLY_WEEK, 'The quiet day', [MATTHEW, 27, 57, 66], 'dusk',
    "Lord, today the stone is in place and nothing seems to be happening. Your friends didn't know how the story would end. I know what it's like to wait without answers. Be with everyone who is in a Saturday right now, between the loss and the hope. Help me wait, and help me trust You in the silence. Amen.",
    'Leave some silence in your day. Skip the music on one drive, walk or chore.'),
  sunday(EASTER, 'He is risen', [JOHN, 20, 11, 18], 'emptyTomb',
    "Hallelujah! Jesus, You are alive! Mary stood there crying, and You said her name. You say mine too. Death didn't win, and it won't have the last word over the people I love. Thank You for these forty days, and for walking every one of them with me. I want to keep walking with You. Hallelujah! Amen.",
    'Tell someone today, "He is risen!" Then celebrate with good food and people you love.', 'Easter'),
];
