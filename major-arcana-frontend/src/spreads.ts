export type SpreadInfo = {
  // The key in backend/functions/src/spreads.ts, saved with journal entries. It
  // is also the page's address unless `path` says otherwise.
  key: string;
  path?: string;
  // The Major Arcana card shown on it when you're choosing a spread, by id.
  card: number;
  title: string;
  // What the category page says about it.
  tile: string;
  description: string;
  // The heading over each card, in the order the backend expects.
  positions: string[];
};

export type Category = {
  // The page's address, and the class that colors it in index.css.
  key: string;
  name: string;
  // What the home page says about it.
  tile: string;
  heading: string;
  intro: string;
  // The Major Arcana card that stands for it, by id.
  card: number;
  spreads: SpreadInfo[];
};

// To add a spread, add it here and in backend/functions/src/spreads.ts.
export const CATEGORIES: Category[] = [
  {
    key: 'career',
    name: 'Career',
    card: 7,
    tile: 'Find direction at work and in your goals.',
    heading: 'Career Tarot Spreads',
    intro: "Looking to advance your career but not sure where to start? Our career tarot reading is here to help! This reading is designed to provide insight into your professional life and help guide you towards success. These cards can uncover hidden opportunities, identify potential obstacles, and offer advice on how to best navigate your career path. Whether you're starting out or looking to make a big change, our career tarot reading can provide the clarity and direction you need to achieve your goals.",
    spreads: [
      {
        key: 'shootingForward',
        card: 17,
        title: 'Shooting Forward',
        tile: 'Looking for the way toward achieving what you want? This tarot spread can help clarify how you might attain your goals.',
        description: "With our career shooting forward tarot reading, you'll be able to gain clarity on the steps you need to take to reach your professional goals and propel your career forward.",
        positions: ['Dream Job', 'How to Get There', 'Qualities You Bring', 'Where to Find Help', 'What Needs Attention'],
      },
      {
        key: 'selfReflection',
        card: 2,
        title: 'Self Reflection',
        tile: 'If you are interested in finding your true self and your strengths, this spread will help you with personal growth and nurturing.',
        description: 'This spread can help you gain insight about how self-talk may be holding you back.',
        positions: [
          'How is my self-talk affecting my ability to be true to myself?',
          'What am I hiding from myself out of shame or fear?',
          'What is a healing aspect/influence that I can access right now to help me overcome this?',
          'What do I need to let go of?',
          'What do I need to embrace and nurture right now?',
        ],
      },
      {
        key: 'completionist',
        card: 21,
        title: 'Completionist Tarot',
        tile: 'This spread can guide you toward a sense of fulfillment, empowerment, and readiness for the goals you have in mind.',
        description: 'Not all of it is necessary. But what if you did it anyway?',
        positions: [
          'An achievement/goal that you view as absolutely necessary',
          'An achievement/goal that you see as not necessary but desirable',
          'An achievement that seems unnecessary but is easily accomplished',
          'An achievement not easily attainable but worth your time',
          'What you get out of putting your all into collecting each achievement',
        ],
      },
      {
        key: 'takeTheLeap',
        card: 0,
        title: 'Take the Leap?',
        tile: 'Thinking about a new job, a new path or a big ask? Look at both sides before you jump.',
        description: 'Name the leap in your question, then see what staying put offers, what jumping offers, and what you may have missed.',
        positions: ['Where You Stand', 'If You Stay', 'If You Leap', "What You're Missing", 'Your Next Step'],
      },
      {
        key: 'moneyVibes',
        card: 4,
        title: 'Money Vibes',
        tile: 'How do you and money get along? Four cards on the habits and feelings behind it.',
        description: "This spread is about your relationship with money, not stock tips. See what you bring to it, what drains it and what helps it grow.",
        positions: ['You and Money', 'What Drains It', 'What Grows It', 'A Good Habit'],
      },
    ],
  },
  {
    key: 'love',
    name: 'Love',
    card: 6,
    tile: 'Explore matters of the heart.',
    heading: 'Love Tarot Spreads',
    intro: "Are you searching for love or looking to improve your current relationship? Our love tarot readings can help you navigate matters of the heart and find the answers you need. With these cards, you can uncover insights into your love life and make informed decisions about your romantic future. Whether you're single and looking for love, or in a committed relationship, our love tarot readings can provide you with the clarity and guidance you need to achieve your relationship goals. Don't let love's uncertainties hold you back - let our love tarot readings help guide you towards a brighter romantic future.",
    spreads: [
      {
        key: 'howTheyFeel',
        path: 'HTF',
        card: 6,
        title: 'How They Feel',
        tile: 'Curious about how someone feels about you romantically? This spread explores how that person feels and where your relationship may lead.',
        description: 'These cards can help to provide you with personalized interpretations of how the other person is feeling and offer guidance on how to navigate the situation.',
        positions: [
          'How They Feel About You',
          'How They Feel About the Relationship',
          'What Are Their Challenges?',
          'Where Is This Relationship Heading?',
        ],
      },
      {
        key: 'willTheyCall',
        card: 18,
        title: 'Will They Call?',
        tile: 'If you are wondering if a certain someone will reach out, or why they might not have called, this spread may offer some clarity.',
        description: "Put the phone down for a minute. These cards look at what's going on at the other end, and what to do while you wait.",
        positions: ["What's on Their Mind", 'What Holds Them Back', 'Will They Reach Out?', 'What to Do Meanwhile'],
      },
      {
        key: 'findingNewLove',
        card: 19,
        title: 'Finding New Love',
        tile: 'If you are looking for new love, this spread explores what might help in your search.',
        description: "See what you're ready for, what's been getting in the way, and where to turn your eyes next.",
        positions: ["What You're Ready For", "What's in the Way", 'What Draws People to You', 'Where to Look', 'What This Love Could Be'],
      },
      {
        key: 'someoneNew',
        card: 1,
        title: 'Just Met Someone New?',
        tile: "This spread will help interpreting the intentions of the person you've just met.",
        description: 'All butterflies and no answers? Get a feel for who they are, what they want and where this could go.',
        positions: ['The Energy They Bring', 'What They Want', "What They Aren't Saying", 'What You Spark Together', 'Where It Could Go'],
      },
      {
        key: 'twoOfUs',
        card: 14,
        title: 'The Two of Us',
        tile: 'For couples, old and new. See what each of you brings and what keeps you close.',
        description: 'Read this one alone or side by side. It looks at each of you, then at what you make together.',
        positions: ['You', 'Your Partner', 'What Bonds You', 'What Pulls You Apart', 'What to Nurture'],
      },
      {
        key: 'mendingHeart',
        card: 17,
        title: 'Mending a Heart',
        tile: 'Getting over someone? A gentle spread for what hurts, what helps and what comes next.',
        description: "Take your time with this one. It looks back kindly at what was, then turns toward what's opening up.",
        positions: ['What This Love Gave You', 'What Still Hurts', 'What to Forgive', 'What Helps You Heal', "What's Opening Up"],
      },
    ],
  },
  {
    key: 'daily',
    name: 'Daily',
    card: 19,
    tile: 'Start the day with a fresh perspective.',
    heading: 'Daily Tarot Spreads',
    intro: "Looking for a daily dose of inspiration and guidance? Our daily tarot readings are here to help! Perfect for anyone looking to gain insights into their daily life, overcome challenges, or make informed decisions, you can access your daily tarot reading anytime, anywhere, and start each day with a fresh perspective. Don't let life's uncertainties hold you back - let our daily tarot readings help guide you towards a brighter future.",
    spreads: [
      {
        key: 'linearDay',
        card: 19,
        title: 'Linear Day',
        tile: 'A simple three card spread that will help guide you through each part of the day.',
        description: "Whether you're looking to stay on top of your to-do list or need guidance on how to navigate challenging situations, our linear day tarot reading can help you stay grounded and focused throughout your day.",
        positions: ['Morning', 'Afternoon', 'Evening'],
      },
      {
        key: 'dreamMessages',
        card: 18,
        title: 'Dream Messages',
        tile: 'Looking for insight on your dreams? This spread will help interpret the message your dream conveys.',
        description: "Whether you're experiencing recurring dreams, vivid nightmares, or simply want to unlock the secrets of your subconscious mind, our dream messages tarot reading can help.",
        positions: ['Past Event', 'Dream Theme', 'Waking Life Block', 'Message', 'Lesson'],
      },
      {
        key: 'trustYourGut',
        card: 8,
        title: 'Trust Your Gut',
        tile: 'If faced with a difficult situation or problem, this spread will help you trust your instincts.',
        description: "This tarot spread is designed to tap into your inner wisdom and guide you towards making choices aligned with your authentic self. Unveiling hidden insights and uncovering subconscious desires, this spread provides clarity on the path ahead. Whether you're facing a major life decision or seeking guidance in daily matters, this spread empowers you to trust your gut feelings and embrace your innate wisdom.",
        positions: [
          'Describe your feelings toward a particular situation',
          'Describe how accurate your perception of the situation is',
          'How you can better understand what is going on',
          'Why you should trust your gut',
          'Something to know moving forward',
        ],
      },
      {
        key: 'needAdvice',
        card: 5,
        title: 'Need Advice?',
        tile: 'A more in depth exploration of advice from your spiritual computer.',
        description: "Tell your spiritual computer what's going on. Six cards look at the whole situation, then get to the advice.",
        positions: ['Heart of the Matter', 'What You Know', "What You Can't See", 'What to Do', 'What to Avoid', 'Where This Leads'],
      },
      {
        key: 'yesNoMaybe',
        card: 11,
        title: 'Yes, No, Maybe',
        tile: 'Got a yes or no question? See the case for each side, and which way it leans.',
        description: 'Ask a question that has a yes or no answer. One card argues for each side, and the last one tips the scale.',
        positions: ['The Case for Yes', 'The Case for No', 'What Tips It'],
      },
    ],
  },
  {
    key: 'classics',
    name: 'Classics',
    card: 10,
    tile: 'Spreads that readers have loved for ages.',
    heading: 'Classic Tarot Spreads',
    intro: 'These are the spreads that readers come back to again and again. Start small with three cards, or pour some tea and lay out all ten of the Celtic Cross.',
    spreads: [
      {
        key: 'pastPresentFuture',
        card: 10,
        title: 'Past, Present, Future',
        tile: 'The one everybody learns first. Three cards, good for nearly any question.',
        description: 'See what led here, where things stand now and where they are heading.',
        positions: ['Past', 'Present', 'Future'],
      },
      {
        key: 'twoPaths',
        card: 7,
        title: 'Two Paths',
        tile: 'Stuck between two choices? Follow each road a little way and compare the views.',
        description: 'Name your two choices in your question. The first path is the one you name first.',
        positions: ['Where You Are', 'The First Path', 'Where It Leads', 'The Second Path', 'Where That Leads'],
      },
      {
        key: 'horseshoe',
        card: 1,
        title: 'The Horseshoe',
        tile: 'Seven cards that arc from the past to the likely outcome, with advice along the way.',
        description: "A lucky seven for when three cards aren't enough and ten are too many.",
        positions: ['The Past', 'The Present', 'Hidden Influences', "What's in the Way", 'People Around You', 'What to Do', 'Likely Outcome'],
      },
      {
        key: 'celticCross',
        card: 21,
        title: 'Celtic Cross',
        tile: 'The big one. Ten cards that look at your question from every side.',
        description: 'The most famous spread of all. Bring a question that really matters to you, and take it slowly.',
        positions: [
          'The Heart of It',
          'What Crosses You',
          'The Root of It',
          'The Recent Past',
          "What You're Reaching For",
          "What's Coming Soon",
          'You',
          'The People Around You',
          'Your Hopes and Fears',
          'The Outcome',
        ],
      },
    ],
  },
  {
    key: 'soul',
    name: 'Soul',
    card: 9,
    tile: 'Check in with your inner world.',
    heading: 'Soul Tarot Spreads',
    intro: "These spreads are all about you. Use them to slow down, check in and get to know the parts of yourself that don't always get a turn to talk.",
    spreads: [
      {
        key: 'mindBodySpirit',
        card: 14,
        title: 'Mind, Body, Spirit',
        tile: 'A quick check on how all of you is doing. Good for a quiet Sunday.',
        description: 'Take a deep breath, then turn over one card for each part of you.',
        positions: ['Mind', 'Body', 'Spirit'],
      },
      {
        key: 'fourElements',
        card: 3,
        title: 'Four Elements',
        tile: 'Fire, water, air and earth. Find out which one is running high and which is running low.',
        description: 'Fire is your drive, water your feelings, air your thoughts and earth your everyday life. See how the four are getting along.',
        positions: ['Fire: Your Drive', 'Water: Your Heart', 'Air: Your Mind', 'Earth: Your Roots'],
      },
      {
        key: 'meetYourShadow',
        card: 15,
        title: 'Meet Your Shadow',
        tile: 'Everybody has a side they keep out of sight. Say hello to yours.',
        description: 'Your shadow is the part of you that you tuck away. It usually has a good reason to be there, and something to give you.',
        positions: ['What You Hide', 'Where It Came From', 'How It Shows Up', 'What It Needs', 'The Gift It Holds'],
      },
      {
        key: 'innerChild',
        card: 19,
        title: 'Inner Child',
        tile: 'What does the kid in you want you to know? Four cards about play and care.',
        description: 'Think of a time when you were small and happy, then let the cards pass on the message.',
        positions: ['Who You Were', 'What They Miss', 'What They Need to Hear', 'How to Play Again'],
      },
    ],
  },
  {
    key: 'cosmic',
    name: 'Cosmic',
    card: 18,
    tile: 'Read by the moon, the zodiac and the year ahead.',
    heading: 'Cosmic Tarot Spreads',
    intro: 'Tarot and the stars go way back. These spreads borrow from the moon, the zodiac and the turning year.',
    spreads: [
      {
        key: 'cosmicMatch',
        card: 14,
        title: 'Cosmic Match',
        tile: 'You and a friend, a crush or your favorite cousin. Put your charts side by side, then pull cards for the pair.',
        // routes/Match/CosmicMatch.tsx compares the two charts first.
        description: 'Put two birth charts side by side, see where you click and where you clash, then pull five cards for the pair of you.',
        positions: ['What You Bring', 'What They Bring', 'Your Spark', 'Your Homework', 'Where This Could Go'],
      },
      {
        key: 'moonlight',
        card: 18,
        title: 'By Moonlight',
        tile: 'Three cards read under whatever moon is out tonight.',
        // routes/Moon/Moonlight.tsx says which moon it is.
        description: 'Let the cards show you what to set down, what is coming into view and what to grow.',
        positions: ['What to let go of', 'What the moonlight shows', 'What to grow'],
      },
      {
        key: 'moonWishes',
        card: 2,
        title: 'Moon Wishes',
        tile: 'Make a wish and see what helps it grow. Best at a new moon, welcome any night.',
        description: 'Put your wish in the question box. The cards follow it from seed to bloom.',
        positions: ['Your Wish', 'What Feeds It', 'What Blocks It', 'The First Step', 'How It Blooms'],
      },
      {
        key: 'sunMoonRising',
        card: 19,
        title: 'Sun, Moon and Rising',
        tile: 'One card for your core, one for your feelings and one for the face you show the world.',
        description: "Astrology's big three, told by the cards. You don't need to know your chart for this one.",
        positions: ['Sun: Who You Are', 'Moon: How You Feel', "Rising: What Others See"],
      },
      {
        key: 'twelveHouses',
        card: 10,
        title: 'The Twelve Houses',
        tile: 'A card for each house of the zodiac wheel. A tour of your whole life in twelve stops.',
        description: 'Each house in astrology rules one part of life. Walk through all twelve and see where the lights are on.',
        positions: [
          '1st House: You',
          '2nd House: Money and Worth',
          '3rd House: Talk and Ideas',
          '4th House: Home and Family',
          '5th House: Fun and Romance',
          '6th House: Work and Health',
          '7th House: Partners',
          '8th House: Change and Trust',
          '9th House: Travel and Beliefs',
          '10th House: Career',
          '11th House: Friends and Hopes',
          '12th House: Dreams and Secrets',
        ],
      },
      {
        key: 'yearAhead',
        card: 20,
        title: 'The Year Ahead',
        tile: 'Twelve cards for the next twelve months. Made for New Year and birthdays.',
        description: 'The first card is for the month ahead of you, and the last one is a year away. Save it to your journal and look back as you go.',
        positions: [
          'First Month', 'Second Month', 'Third Month', 'Fourth Month', 'Fifth Month', 'Sixth Month',
          'Seventh Month', 'Eighth Month', 'Ninth Month', 'Tenth Month', 'Eleventh Month', 'Twelfth Month',
        ],
      },
    ],
  },
  {
    key: 'fun',
    name: 'Fun',
    card: 0,
    tile: 'Friends, pets, road trips and plot twists.',
    heading: 'Just for Fun Tarot Spreads',
    intro: 'Tarot started out as a card game, so go ahead and play. Pull these out at a party, on a long drive or while the cat stares at you.',
    spreads: [
      {
        key: 'mainCharacter',
        card: 16,
        title: 'Main Character',
        tile: 'If your life right now were a movie, what would happen next?',
        description: 'Roll the opening credits. The cards are casting your movie.',
        positions: ['The Hero', 'The Sidekick', 'The Plot Twist', 'The Soundtrack', 'The Ending'],
      },
      {
        key: 'petThoughts',
        card: 8,
        title: "What's My Pet Thinking?",
        tile: 'The cards translate. Your pet makes no promises.',
        description: 'Tell us who your pet is in the question box, then find out what goes on behind those eyes.',
        positions: ['What They Think of You', 'What They Want', 'Their Big Secret'],
      },
      {
        key: 'friendCheck',
        card: 3,
        title: 'Friendship Check',
        tile: 'Read it with your best friend, or about one you miss.',
        description: 'Four cards on what makes the two of you work, and how to keep a good thing going.',
        positions: ['What You Bring', 'What They Bring', 'Your Magic Together', 'What You Both Need'],
      },
      {
        key: 'roadTrip',
        card: 7,
        title: 'Road Trip',
        tile: 'Planning a getaway, or dreaming of one? See what the open road has in store.',
        description: 'Buckle up. These cards cover what to pack, where it gets bumpy and what you bring home.',
        positions: ['What to Pack', 'Who Has the Map', 'The Wrong Turn', 'The Best Stop', 'What You Bring Home'],
      },
    ],
  },
];

export const spreadPath = ({ key, path }: SpreadInfo) => `/${path ?? key}`;

export const ALL_SPREADS = CATEGORIES.flatMap((category) => category.spreads.map((spread) => ({ ...spread, category })));

// Never the spread whose page is at `pathname`, so that picking again always changes it.
export function randomSpread(pathname = ''): SpreadInfo {
  // Cosmic Match needs someone else's birthday, so it isn't one to land on by chance.
  const others = ALL_SPREADS.filter((spread) => spreadPath(spread) !== pathname && spread.key !== 'cosmicMatch');
  return others[Math.floor(Math.random() * others.length)];
}

export const findSpread = (key: string) => ALL_SPREADS.find((spread) => spread.key === key);
