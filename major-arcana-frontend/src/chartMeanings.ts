import type { Element, PlanetName } from './astrology';

// The words that explain a birth chart on the My Stars page. Everything here is
// fixed text, so opening an explanation never costs a reading.

export type ChartPoint = PlanetName | 'Rising';

type Meaning = {
  // What this part of a chart stands for.
  about: string;
  // Something to think over.
  question: string;
  // What it means in each sign, in the order of SIGNS in astrology.ts.
  inSign: [
    string, string, string, string, string, string,
    string, string, string, string, string, string,
  ];
};

export const MEANINGS: Record<ChartPoint, Meaning> = {
  Sun: {
    about: "The Sun is your core: what lights you up and what you're growing into. It's the sign people mean when they ask \"what's your sign?\" It spends about a month in each one.",
    question: 'When did you last feel completely like yourself, and what were you doing?',
    inSign: [
      'You come alive when you start things. You would rather try and get it wrong than wait for permission.',
      'You come alive when life is steady and feels good. You build slowly, and what you build lasts.',
      "You come alive when you're curious. You collect ideas, stories and people, and you like having more than one thing going.",
      'You come alive when you look after your people. Home and belonging matter to you more than you let on.',
      "You come alive when you can shine and share it. You're generous, and you like your effort to be noticed.",
      "You come alive when you're useful. You see what could work better, and you quietly fix it.",
      'You come alive alongside other people. You look for what is fair, and you make things more beautiful as you go.',
      'You come alive when things get real. You go deep, you notice what others leave unsaid, and you rarely do anything halfway.',
      'You come alive when there is more to explore. You want the big picture, and you say what you think.',
      "You come alive when you're climbing toward something. You play the long game, and people count on you.",
      "You come alive when you can do it your own way. You think about how things could be, and you don't mind standing out.",
      'You come alive when you can dream and feel. You pick up on moods, and your imagination is a real strength.',
    ],
  },
  Moon: {
    about: 'The Moon is your inner world: how you feel things, and what you need to feel safe. Close friends often know this side of you better than your Sun. It changes sign about every two and a half days.',
    question: 'What helps you most after a bad day, and do the people close to you know that?',
    inSign: [
      'Your feelings arrive fast and pass fast. Moving your body, or simply saying it, settles you.',
      "You need calm, comfort and things you can count on. Good food, soft blankets and no rushing bring you back. Sudden change can throw you, and that's worth telling people.",
      'You work out your feelings by talking or writing about them. When your mind races, name one feeling at a time.',
      'You feel deeply and remember everything. You need a home base, and people who check on you too.',
      'You need warmth and to feel special to someone. When you go quiet, you are often waiting to be noticed.',
      'You settle yourself by putting things in order. Watch for being harder on yourself than you would be on a friend.',
      "You feel best when everyone is getting along. Your own needs count too, even when they're awkward to say.",
      'You feel things all the way down, and you keep a lot of it private. Trust is slow for you, and it means everything.',
      "You need room and something to look forward to. Humor helps you cope, and sometimes it hides that you're hurt.",
      "You keep your feelings under control and carry on. Letting someone help isn't a weakness.",
      'You step back to understand what you feel. Time alone helps, as long as people know you are coming back.',
      "You soak up the feelings in a room. Ask whether a mood is yours before you carry it. Music, water and quiet help.",
    ],
  },
  Rising: {
    about: 'Your rising sign is the one that was coming up over the horizon when you were born. It is your front door: the first impression you make, and how you meet anything new. It changes about every two hours, which is why your birth time matters.',
    question: 'What do people often get wrong about you when you first meet?',
    inSign: [
      "You come across as direct and quick. People see someone who's ready to go.",
      "You come across as calm and steady. People relax around you, and they notice you can't be rushed.",
      'You come across as chatty and bright. You meet new things by asking questions.',
      'You come across as gentle and a little careful. You check that a place feels safe before you settle in.',
      'You come across as warm and hard to miss. People notice when you walk in.',
      'You come across as thoughtful and put together. You watch the details first and join in second.',
      'You come across as friendly and easy to be around. You help people feel welcome, sometimes before you know how you feel yourself.',
      'You come across as intense and hard to read. You size things up quietly, so people may think you are guarded when you are only paying attention.',
      'You come across as open and up for anything. You meet new things as adventures.',
      'You come across as capable and serious. People may see how funny you are only later.',
      "You come across as a bit different, in a good way. You're friendly, and you keep some distance until you're sure.",
      'You come across as soft and dreamy. People tell you things they had not planned to say.',
    ],
  },
  Mercury: {
    about: 'Mercury is how your mind works: how you learn, decide and talk. It never strays far from the Sun, so it is always in the same sign as your Sun or one close by.',
    question: 'Do you think best by talking, writing, or being left alone for a while?',
    inSign: [
      'You think fast and say it straight. Try counting to three before you hit send.',
      'You think things through at your own pace. Once your mind is made up, it stays that way.',
      'Your mind is quick and jumps around. You learn by chatting, and you are funny without trying.',
      'You think with your feelings and remember how things felt. You listen for what someone means.',
      'You tell a story well and speak with heart. People listen when you believe in what you are saying.',
      'You notice details others miss. You are great at sorting out a mess, and you may rehearse things too long.',
      'You see every side of an argument. That makes you fair, and it can make choosing hard.',
      "You dig until you find the real answer. Small talk bores you, and you're hard to fool.",
      'You think in big ideas and speak honestly. The details may need a second look.',
      'You think in plans and steps. You say what is needed and mean what you say.',
      'You come at problems from an angle nobody tried. You like ideas that shake things up.',
      'You think in pictures and hunches. Writing or drawing can say it better than explaining.',
    ],
  },
  Venus: {
    about: "Venus is love, taste and pleasure: what draws you in, and how you show people you care. It's about friends and beauty as much as romance.",
    question: 'How do you show love, and is that also how you like to receive it?',
    inSign: [
      'You love boldly and like a little chase. You would rather know now than wonder.',
      'You love with touch, time and good food. You are loyal, and you take things slowly.',
      'You love through conversation. Someone who makes you laugh and keeps you guessing is halfway there.',
      'You love by taking care of people. You remember the small things, and you hope someone remembers yours.',
      'You love in a big, warm way. You enjoy a grand gesture, both giving one and getting one.',
      "You love by helping. You'll fix the shelf before you say the words, so say the words too.",
      'You love romance, manners and being a team. Notice when you are keeping the peace at your own expense.',
      'You love all the way or not at all. You want honesty and real closeness, and letting someone in is a big deal.',
      'You love with a sense of adventure. You need someone who will explore with you and give you room.',
      'You love by showing up, year after year. You may take your time because you mean it.',
      'You love as a friend first. You need your freedom, and you like people who are truly themselves.',
      'You love with your whole imagination. You give a lot, so check that it is coming back to you.',
    ],
  },
  Mars: {
    about: "Mars is your get-up-and-go: how you chase what you want, and what you do when you're angry.",
    question: 'What do you do when you are angry, and does it get you what you need?',
    inSign: [
      'You go straight for it. You get angry fast and get over it fast, and you do best with a challenge.',
      'You start slowly and then nothing stops you. You put up with a lot before you finally lose your temper.',
      'You run on interest. You argue with words, and you get more done with two projects than with one.',
      'You fight hardest for the people you love. When you are upset, you may go around it instead of saying so.',
      'You put your heart into things and like to do them with style. Being ignored is what sets you off.',
      'You work carefully and get it right. Stress comes out as fussing over small things.',
      'You would rather work it out than fight. You act best with a partner, and you may put off a hard talk too long.',
      'You have quiet, patient willpower. You pick what matters and hold on, so watch for grudges.',
      'You chase what excites you. You start with a burst, and the last few steps are the hard part.',
      'You are disciplined and set on your goal. Rest counts as part of the work.',
      'You push for change, and you push back when told what to do. A cause gets you moving.',
      'You go with the flow and follow inspiration. Making something is a good outlet when you are frustrated.',
    ],
  },
  Jupiter: {
    about: "Jupiter is where life opens up for you: what you believe in, and where good things tend to grow. It spends about a year in each sign, so people your age often share it.",
    question: 'What have you said yes to that turned out bigger than you expected?',
    inSign: [
      'You grow by going first. Your luck shows up when you take the chance.',
      'You grow by being patient and enjoying what you have. Good things build up over time.',
      'You grow by learning and meeting people. One conversation can open a door.',
      'You grow by caring for others and making a home. Kindness comes back to you.',
      'You grow by letting yourself be seen. Create something, share it, and enjoy the applause.',
      'You grow by getting good at something. Small improvements add up to big ones.',
      'You grow through other people. Partnerships and fair deals bring you opportunities.',
      'You grow by facing what others avoid. Being honest about the hard parts makes you stronger.',
      'You grow by exploring. Travel, study and big questions feed you.',
      'You grow by committing. Steady work pays you back more than luck does.',
      'You grow by being original and finding your crowd. Your odd idea may be the good one.',
      'You grow by trusting your intuition and being generous. Quiet time feeds you.',
    ],
  },
  Saturn: {
    about: 'Saturn is where life asks you to work for it. It can feel like a weak spot early on and turn into something you are proud of. It spends about two and a half years in each sign.',
    question: 'What used to be hard for you that you can do now?',
    inSign: [
      'Your lesson is trusting yourself to act. Courage grows each time you go before you feel ready.',
      'Your lesson is feeling secure. You learn what you are worth, apart from what you own.',
      'Your lesson is trusting your voice. You may doubt how smart you sound, and with practice you become someone who explains things well.',
      'Your lesson is letting people take care of you. You learn to build the safe place you needed.',
      'Your lesson is letting yourself be seen. You learn that you can shine without earning it first.',
      'Your lesson is that good enough is often enough. You learn to do careful work without the worry.',
      'Your lesson is balance with other people. You learn to be fair to them and to yourself.',
      'Your lesson is trust. You learn that sharing control can make you stronger.',
      'Your lesson is finding what you believe for yourself. You learn to back a big idea with real steps.',
      'Your lesson is carrying responsibility without letting it become all of you. You learn to set your own measure of success.',
      'Your lesson is belonging while staying yourself. You learn which rules are worth keeping.',
      'Your lesson is giving your feelings some edges. You learn to be kind and still say no.',
    ],
  },
  Uranus: {
    about: "Uranus is where you break the mold. It stays about seven years in each sign, so you share this one with people your age. It says as much about your generation as about you.",
    question: 'Which rule have you never seen the point of?',
    inSign: [
      'Your generation shakes things up by acting first. You want the freedom to begin again.',
      'Your generation rethinks money, comfort and the earth. You want security on your own terms.',
      'Your generation changes how people talk and learn. You want the freedom to change your mind.',
      'Your generation rethinks home and family. You want to choose who your family is.',
      'Your generation changes how people express themselves. You want to create without copying anyone.',
      'Your generation changes work and health. You want better ways to do everyday things.',
      'Your generation rethinks relationships. You want partners to be equals.',
      'Your generation opens up subjects people used to hide. You want the truth, even when it is uncomfortable.',
      'Your generation questions old beliefs. You want to explore without being told the answer.',
      'Your generation takes old structures apart and rebuilds them. You want systems that work.',
      'Your generation grew up with fast new technology and new ways to connect. You want room for everyone to be different.',
      'Your generation changes how people imagine and believe. You want a life with some magic in it.',
    ],
  },
  Neptune: {
    about: 'Neptune is your dreams, ideals and imagination, and the places where things can get foggy. It stays about fourteen years in each sign, so your whole generation shares it.',
    question: 'What do you daydream about most, and what is it telling you that you want?',
    inSign: [
      'Your generation dreams of being brave and starting fresh. The fog comes from acting before you know why.',
      'Your generation dreams of a gentle, beautiful life. The fog comes from hoping that things will fill a gap.',
      'Your generation dreams through words and ideas. The fog comes from too much information.',
      'Your generation dreams of home and belonging. The fog comes from longing for how things used to be.',
      'Your generation dreams of romance and the spotlight. The fog comes from mixing up the role and the person.',
      'Your generation dreams of being of service. The fog comes from chasing a perfect that is not there.',
      'Your generation dreams of peace and true love. The fog comes from ignoring problems to keep things pretty.',
      'Your generation dreams of deep truth and transformation. The fog comes from being pulled in by whatever is most intense.',
      'Your generation dreams of freedom and meaning. The fog comes from believing a promise that is too big.',
      'Your generation dreams of building something solid. The fog comes from treating success as the whole story.',
      'Your generation dreams of a fairer, more connected future. The fog comes from feeling close to everyone online and lonely up close.',
      'Your generation dreams of compassion and wonder. The fog comes from escaping when life gets loud.',
    ],
  },
  Pluto: {
    about: 'Pluto is deep change: what you let go of, and the strength you find afterward. It stays between about 12 and 30 years in each sign, so it marks a whole generation.',
    question: 'What ending made room for something better?',
    inSign: [
      'Your generation transforms by claiming its independence. You find strength in standing alone when you must.',
      'Your generation transforms what people value. You find strength in needing less.',
      'Your generation transforms how ideas spread. You find strength in changing the story you tell.',
      'Your generation transforms family and home. You find strength in healing old patterns.',
      'Your generation transforms what it means to be yourself. You find strength in creating.',
      'Your generation transforms work and health. You find strength in better habits.',
      'Your generation transforms relationships. You find strength in fairness.',
      'Your generation transforms by going where others will not look. You find strength in facing hard truths.',
      'Your generation transforms what people believe. You find strength in asking big questions and moving on when an answer stops fitting.',
      'Your generation transforms power and institutions. You find strength in rebuilding what is broken.',
      'Your generation transforms technology and community. You find strength in people acting together.',
      'Your generation transforms through compassion and imagination. You find strength in letting go.',
    ],
  },
};

// Why tradition pairs each sign with its tarot card, in the order of SIGNS.
export const CARD_REASONS = [
  'The Emperor is your card because both take the lead and make a start.',
  'The Hierophant is your card because both keep hold of what has proved its worth.',
  'The Lovers is your card because both are about two sides, and the choice between them.',
  'The Chariot is your card because both protect something soft inside a strong shell.',
  'Strength is your card because both have a lion at heart, and lead with warmth.',
  'The Hermit is your card because both look closely, and find answers in the quiet.',
  'Justice is your card because both hold the scales and weigh what is fair.',
  "Death is your card because both are about change. It isn't about dying: it's letting one thing end so another can begin.",
  'Temperance is your card because both look for meaning by blending very different things.',
  "The Devil is your card because both know about ambition and want. It isn't a bad sign: it asks what has a hold on you.",
  'The Star is your card because both look ahead with hope for everyone.',
  'The Moon is your card because both live close to dreams, moods and intuition.',
];

export const ELEMENTS: Record<Element, { title: string; about: string; most: string; none: string }> = {
  fire: {
    title: 'Fire',
    about: 'energy and courage',
    most: 'You tend to act first and warm up everyone around you. Leave yourself time to rest.',
    none: 'getting started may take you a push, so borrow some spark from a bold friend',
  },
  earth: {
    title: 'Earth',
    about: 'patience and practical sense',
    most: 'You tend to trust what you can see and touch, and you finish what you start. Leave some room for surprises.',
    none: 'routines may not come naturally, so small habits can help you a lot',
  },
  air: {
    title: 'Air',
    about: 'ideas and conversation',
    most: 'You tend to think and talk your way through life. When your head gets busy, check in with your body and your feelings.',
    none: 'stepping back may be hard in the moment, so talking it over with someone can help',
  },
  water: {
    title: 'Water',
    about: 'feelings and intuition',
    most: 'You tend to feel your way through life and read people well. Protect some quiet time to recharge.',
    none: 'feelings may be harder to name, so give yourself extra time with them',
  },
};
