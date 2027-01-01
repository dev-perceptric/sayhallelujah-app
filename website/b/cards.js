// Made by scripts/make-blessing-pages.mjs
window.CARDS = {
 "everyday": [
  "thinking",
  "praying",
  "thanks",
  "birthday",
  "well",
  "courage",
  "loss",
  "night"
 ],
 "photos": [
  "lilies",
  "rose",
  "sunflowers",
  "lavender",
  "cherry",
  "meadow",
  "jesusLamb",
  "jesusWalk",
  "noahDove",
  "mountainDawn",
  "crossHill",
  "nightLake"
 ],
 "occasions": {
  "thinking": {
   "label": "Thinking of you",
   "paper": {
    "background": "#FBF5E9",
    "ink": "#3A2F1E",
    "soft": "#6E6149",
    "line": "#D9BE86"
   },
   "photo": "lilies",
   "note": "You were on my mind today. I hope you feel how loved you are.",
   "verses": [
    "50.1.3",
    "4.6.24",
    "20.17.17"
   ]
  },
  "praying": {
   "label": "Praying for you",
   "paper": {
    "background": "#E9F0F3",
    "ink": "#21343D",
    "soft": "#4D646F",
    "line": "#A4BFCA"
   },
   "photo": "noahDove",
   "note": "I'm praying for you today. You don't have to carry this alone.",
   "verses": [
    "60.5.7",
    "40.11.28",
    "4.6.24"
   ]
  },
  "thanks": {
   "label": "Thank you",
   "paper": {
    "background": "#EEF1E0",
    "ink": "#2E3720",
    "soft": "#5A653F",
    "line": "#B4BF8E"
   },
   "photo": "sunflowers",
   "note": "Thank you for everything you do. I see it, and so does God.",
   "verses": [
    "50.1.3",
    "52.5.18",
    "20.17.17"
   ]
  },
  "birthday": {
   "label": "Happy birthday",
   "paper": {
    "background": "#FBEDE6",
    "ink": "#4A2A22",
    "soft": "#7D574B",
    "line": "#E0AE98"
   },
   "photo": "rose",
   "note": "Happy birthday! I'm so glad God made you.",
   "verses": [
    "19.118.24",
    "4.6.24",
    "19.139.14"
   ]
  },
  "well": {
   "label": "Get well soon",
   "paper": {
    "background": "#EEF1E0",
    "ink": "#2E3720",
    "soft": "#5A653F",
    "line": "#B4BF8E"
   },
   "photo": "meadow",
   "note": "Rest well and take it slow. I'm praying for your healing.",
   "verses": [
    "24.17.14",
    "19.73.26",
    "23.40.31"
   ]
  },
  "courage": {
   "label": "Be brave",
   "paper": {
    "background": "#FBF5E9",
    "ink": "#3A2F1E",
    "soft": "#6E6149",
    "line": "#D9BE86"
   },
   "photo": "eagle",
   "note": "I believe in you, and God is going with you.",
   "verses": [
    "50.4.13",
    "6.1.9",
    "55.1.7"
   ]
  },
  "loss": {
   "label": "With sympathy",
   "paper": {
    "background": "#F2ECF5",
    "ink": "#3A2B45",
    "soft": "#675673",
    "line": "#C3AFD0"
   },
   "photo": "lavender",
   "note": "I'm so sorry for your loss. I'm here, and I'm holding you in prayer.",
   "verses": [
    "19.34.18",
    "40.5.4",
    "19.147.3"
   ]
  },
  "night": {
   "label": "Good night",
   "paper": {
    "background": "#1F2738",
    "ink": "#F6EBD3",
    "soft": "#CFC6B4",
    "line": "#8A7A55"
   },
   "photo": "nightLake",
   "note": "Sleep well tonight. God is watching over you.",
   "verses": [
    "19.4.8",
    "40.11.28",
    "4.6.24"
   ]
  },
  "epiphany": {
   "label": "Epiphany",
   "paper": {
    "background": "#1F2738",
    "ink": "#F6EBD3",
    "soft": "#CFC6B4",
    "line": "#8A7A55"
   },
   "photo": "wiseMen",
   "note": "May you find Jesus close by today, wherever the road takes you.",
   "verses": [
    "40.2.10",
    "4.6.24"
   ]
  },
  "ash-wednesday": {
   "label": "Ash Wednesday",
   "paper": {
    "background": "#F2ECF5",
    "ink": "#3A2B45",
    "soft": "#675673",
    "line": "#C3AFD0"
   },
   "photo": "jesusDesert",
   "note": "Praying for you as Lent begins. May these weeks bring you closer to Jesus.",
   "verses": [
    "19.51.10",
    "4.6.24"
   ]
  },
  "palm-sunday": {
   "label": "Palm Sunday",
   "paper": {
    "background": "#EEF1E0",
    "ink": "#2E3720",
    "soft": "#5A653F",
    "line": "#B4BF8E"
   },
   "photo": "oliveTree",
   "note": "Hosanna! Wishing you a joyful Palm Sunday and a peaceful Holy Week.",
   "verses": [
    "43.12.13",
    "4.6.24"
   ]
  },
  "holy-thursday": {
   "label": "Holy Thursday",
   "paper": {
    "background": "#FBF5E9",
    "ink": "#3A2F1E",
    "soft": "#6E6149",
    "line": "#D9BE86"
   },
   "photo": "jesusSupper",
   "note": "So thankful for you today. May you feel how deeply Jesus loves you.",
   "verses": [
    "43.13.34",
    "4.6.24"
   ]
  },
  "good-friday": {
   "label": "Good Friday",
   "paper": {
    "background": "#F2ECF5",
    "ink": "#3A2B45",
    "soft": "#675673",
    "line": "#C3AFD0"
   },
   "photo": "threeCrosses",
   "note": "Remembering today how much He loves you. Praying for you.",
   "verses": [
    "45.5.8",
    "4.6.24"
   ]
  },
  "easter": {
   "label": "Easter",
   "paper": {
    "background": "#FBF5E9",
    "ink": "#3A2F1E",
    "soft": "#6E6149",
    "line": "#D9BE86"
   },
   "photo": "emptyTombTwo",
   "note": "He is risen! Wishing you a morning full of joy and hope.",
   "verses": [
    "40.28.6",
    "4.6.24"
   ]
  },
  "ascension": {
   "label": "Ascension Day",
   "paper": {
    "background": "#E9F0F3",
    "ink": "#21343D",
    "soft": "#4D646F",
    "line": "#A4BFCA"
   },
   "photo": "jesusWalk",
   "note": "He promised to be with us always. May you feel Him near today.",
   "verses": [
    "44.1.9",
    "4.6.24"
   ]
  },
  "pentecost": {
   "label": "Pentecost",
   "paper": {
    "background": "#FBEDE6",
    "ink": "#4A2A22",
    "soft": "#7D574B",
    "line": "#E0AE98"
   },
   "photo": "dove",
   "note": "May the Holy Spirit fill you with courage and peace today.",
   "verses": [
    "44.2.4",
    "4.6.24"
   ]
  },
  "all-saints": {
   "label": "All Saints' Day",
   "paper": {
    "background": "#FBF5E9",
    "ink": "#3A2F1E",
    "soft": "#6E6149",
    "line": "#D9BE86"
   },
   "photo": "churchCandles",
   "note": "Thinking today of the people who showed us Jesus. You're one of them for me.",
   "verses": [
    "40.5.8",
    "4.6.24"
   ]
  },
  "advent": {
   "label": "First Sunday of Advent",
   "paper": {
    "background": "#FBF5E9",
    "ink": "#3A2F1E",
    "soft": "#6E6149",
    "line": "#D9BE86"
   },
   "photo": "oilLamp",
   "note": "Wishing you light and hope as Advent begins.",
   "verses": [
    "23.9.2",
    "4.6.24"
   ]
  },
  "christmas-eve": {
   "label": "Christmas Eve",
   "paper": {
    "background": "#1F2738",
    "ink": "#F6EBD3",
    "soft": "#CFC6B4",
    "line": "#8A7A55"
   },
   "photo": "shepherdsNight",
   "note": "Peace to you and your home on this holy night.",
   "verses": [
    "42.2.14",
    "4.6.24"
   ]
  },
  "christmas": {
   "label": "Christmas Day",
   "paper": {
    "background": "#FBF5E9",
    "ink": "#3A2F1E",
    "soft": "#6E6149",
    "line": "#D9BE86"
   },
   "photo": "nativity",
   "note": "Merry Christmas! May the joy of Jesus fill your home today.",
   "verses": [
    "42.2.11",
    "4.6.24"
   ]
  }
 },
 "verses": {
  "50.1.3": {
   "ref": "Philippians 1:3",
   "KJV": "I thank my God upon every remembrance of you.",
   "WEB": "I thank my God whenever I remember you."
  },
  "4.6.24": {
   "ref": "Numbers 6:24",
   "KJV": "The Lord bless thee, and keep thee.",
   "WEB": "Yahweh bless you, and keep you."
  },
  "20.17.17": {
   "ref": "Proverbs 17:17",
   "KJV": "A friend loveth at all times, and a brother is born for adversity.",
   "WEB": "A friend loves at all times; and a brother is born for adversity."
  },
  "60.5.7": {
   "ref": "1 Peter 5:7",
   "KJV": "Casting all your care upon him; for he careth for you.",
   "WEB": "Casting all your worries on him, because he cares for you."
  },
  "40.11.28": {
   "ref": "Matthew 11:28",
   "KJV": "Come unto me, all ye that labour and are heavy laden, and I will give you rest.",
   "WEB": "Come to me, all you who labor and are heavily burdened, and I will give you rest."
  },
  "52.5.18": {
   "ref": "1 Thessalonians 5:18",
   "KJV": "In every thing give thanks: for this is the will of God in Christ Jesus concerning you.",
   "WEB": "In everything give thanks, for this is the will of God in Christ Jesus toward you."
  },
  "19.118.24": {
   "ref": "Psalm 118:24",
   "KJV": "This is the day which the Lord hath made; we will rejoice and be glad in it.",
   "WEB": "This is the day that Yahweh has made. We will rejoice and be glad in it!"
  },
  "19.139.14": {
   "ref": "Psalm 139:14",
   "KJV": "I will praise thee; for I am fearfully and wonderfully made: marvellous are thy works; and that my soul knoweth right well.",
   "WEB": "I will give thanks to you, for I am fearfully and wonderfully made. Your works are wonderful. My soul knows that very well."
  },
  "24.17.14": {
   "ref": "Jeremiah 17:14",
   "KJV": "Heal me, O Lord, and I shall be healed; save me, and I shall be saved: for thou art my praise.",
   "WEB": "Heal me, O Yahweh, and I will be healed. Save me, and I will be saved; for you are my praise."
  },
  "19.73.26": {
   "ref": "Psalm 73:26",
   "KJV": "My flesh and my heart faileth: but God is the strength of my heart, and my portion for ever.",
   "WEB": "My flesh and my heart fails, but God is the strength of my heart and my portion forever."
  },
  "23.40.31": {
   "ref": "Isaiah 40:31",
   "KJV": "But they that wait upon the Lord shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.",
   "WEB": "But those who wait for Yahweh will renew their strength. They will mount up with wings like eagles. They will run, and not be weary. They will walk, and not faint."
  },
  "50.4.13": {
   "ref": "Philippians 4:13",
   "KJV": "I can do all things through Christ which strengtheneth me.",
   "WEB": "I can do all things through Christ who strengthens me."
  },
  "6.1.9": {
   "ref": "Joshua 1:9",
   "KJV": "Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the Lord thy God is with thee whithersoever thou goest.",
   "WEB": "Haven’t I commanded you? Be strong and courageous. Don’t be afraid. Don’t be dismayed, for Yahweh your God is with you wherever you go."
  },
  "55.1.7": {
   "ref": "2 Timothy 1:7",
   "KJV": "For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.",
   "WEB": "For God didn’t give us a spirit of fear, but of power, love, and self-control."
  },
  "19.34.18": {
   "ref": "Psalm 34:18",
   "KJV": "The Lord is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit.",
   "WEB": "Yahweh is near to those who have a broken heart, and saves those who have a crushed spirit."
  },
  "40.5.4": {
   "ref": "Matthew 5:4",
   "KJV": "Blessed are they that mourn: for they shall be comforted.",
   "WEB": "Blessed are those who mourn, for they shall be comforted."
  },
  "19.147.3": {
   "ref": "Psalm 147:3",
   "KJV": "He healeth the broken in heart, and bindeth up their wounds.",
   "WEB": "He heals the broken in heart, and binds up their wounds."
  },
  "19.4.8": {
   "ref": "Psalm 4:8",
   "KJV": "I will both lay me down in peace, and sleep: for thou, Lord, only makest me dwell in safety.",
   "WEB": "In peace I will both lay myself down and sleep, for you alone, Yahweh, make me live in safety."
  },
  "40.2.10": {
   "ref": "Matthew 2:10",
   "KJV": "When they saw the star, they rejoiced with exceeding great joy.",
   "WEB": "When they saw the star, they rejoiced with exceedingly great joy."
  },
  "19.51.10": {
   "ref": "Psalm 51:10",
   "KJV": "Create in me a clean heart, O God; and renew a right spirit within me.",
   "WEB": "Create in me a clean heart, O God. Renew a right spirit within me."
  },
  "43.12.13": {
   "ref": "John 12:13",
   "KJV": "Took branches of palm trees, and went forth to meet him, and cried, Hosanna: Blessed is the King of Israel that cometh in the name of the Lord.",
   "WEB": "They took the branches of the palm trees and went out to meet him, and cried out, “Hosanna! Blessed is he who comes in the name of the Lord, the King of Israel!”"
  },
  "43.13.34": {
   "ref": "John 13:34",
   "KJV": "A new commandment I give unto you, That ye love one another; as I have loved you, that ye also love one another.",
   "WEB": "A new commandment I give to you, that you love one another. Just as I have loved you, you also love one another."
  },
  "45.5.8": {
   "ref": "Romans 5:8",
   "KJV": "But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us.",
   "WEB": "But God commends his own love toward us, in that while we were yet sinners, Christ died for us."
  },
  "40.28.6": {
   "ref": "Matthew 28:6",
   "KJV": "He is not here: for he is risen, as he said. Come, see the place where the Lord lay.",
   "WEB": "He is not here, for he has risen, just like he said. Come, see the place where the Lord was lying."
  },
  "44.1.9": {
   "ref": "Acts 1:9",
   "KJV": "And when he had spoken these things, while they beheld, he was taken up; and a cloud received him out of their sight.",
   "WEB": "When he had said these things, as they were looking, he was taken up, and a cloud received him out of their sight."
  },
  "44.2.4": {
   "ref": "Acts 2:4",
   "KJV": "And they were all filled with the Holy Ghost, and began to speak with other tongues, as the Spirit gave them utterance.",
   "WEB": "They were all filled with the Holy Spirit and began to speak with other languages, as the Spirit gave them the ability to speak."
  },
  "40.5.8": {
   "ref": "Matthew 5:8",
   "KJV": "Blessed are the pure in heart: for they shall see God.",
   "WEB": "Blessed are the pure in heart, for they shall see God."
  },
  "23.9.2": {
   "ref": "Isaiah 9:2",
   "KJV": "The people that walked in darkness have seen a great light: they that dwell in the land of the shadow of death, upon them hath the light shined.",
   "WEB": "The people who walked in darkness have seen a great light. The light has shined on those who lived in the land of the shadow of death."
  },
  "42.2.14": {
   "ref": "Luke 2:14",
   "KJV": "Glory to God in the highest, and on earth peace, good will toward men.",
   "WEB": "“Glory to God in the highest, on earth peace, good will toward men.”"
  },
  "42.2.11": {
   "ref": "Luke 2:11",
   "KJV": "For unto you is born this day in the city of David a Saviour, which is Christ the Lord.",
   "WEB": "For there is born to you today, in David’s city, a Savior, who is Christ the Lord."
  }
 }
};
