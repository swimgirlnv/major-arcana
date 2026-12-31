export type TarotCardInfo = {
  id: number;
  name: string;
  upright: string;
  reverse: string;
  image: string;
};

// A card as it was dealt.
export type DrawnCard = TarotCardInfo & { reversed: boolean };

export const CARD_BACK = "https://i.imgur.com/MyvuLmb.png";

// A card's id is its position in this list, which must match
// backend/functions/src/cards.ts.
export const CARDS: TarotCardInfo[] = [
  { id: 0, name: "The Fool", upright: "New beginning, innocence, spontaneity", reverse: "Recklessness, fearlessness, risks", image: "https://i.imgur.com/kBNeNZj.jpg" },
  { id: 1, name: "The Magician", upright: "Creation, strength, clarity", reverse: "Dark powers, manipulation, narcissism", image: "https://i.imgur.com/uxKUjWq.jpg" },
  { id: 2, name: "The High Priestess", upright: "Intuition, divine truth, sensitivity", reverse: "Harm, secrets, hidden agenda", image: "https://i.imgur.com/oQw5qID.jpg" },
  { id: 3, name: "The Empress", upright: "Growth, fertility, beauty", reverse: "Selfishness, impatience, overwhelmed", image: "https://i.imgur.com/BZ3AxR8.jpg" },
  { id: 4, name: "The Emperor", upright: "Authority, power, stability", reverse: "Tyranny, chaos, anger", image: "https://i.imgur.com/wgKDISa.jpg" },
  { id: 5, name: "The Hierophant", upright: "Tradition, trust, wisdom", reverse: "Misconception, hypocrisy, blind faith", image: "https://i.imgur.com/MtZuLBR.jpg" },
  { id: 6, name: "The Lovers", upright: "Love, passion, union", reverse: "Suffering, obedience, conflict", image: "https://i.imgur.com/yjoFaht.jpg" },
  { id: 7, name: "The Chariot", upright: "Departure, discipline, courage", reverse: "Carelessness, arrogance, wanderlust", image: "https://i.imgur.com/R4Cia7f.jpg" },
  { id: 8, name: "Strength", upright: "Courage, passion, vitality", reverse: "Struggle, pride, weakness", image: "https://i.imgur.com/9hjbeQs.jpg" },
  { id: 9, name: "The Hermit", upright: "Wisdom, independence, awareness", reverse: "Isolation, resignation, distance", image: "https://i.imgur.com/1xv83oc.jpg" },
  { id: 10, name: "Wheel of Fortune", upright: "Fate, karma, unpredictable", reverse: "Negative phase, bad luck, lack of control", image: "https://i.imgur.com/ZhPLwKb.jpg" },
  { id: 11, name: "Justice", upright: "Judgement, fairness, clarity", reverse: "Unfairness, guilt, punishment", image: "https://i.imgur.com/i7qXyRH.jpg" },
  { id: 12, name: "The Hanged Man", upright: "Deep insight, change, release", reverse: "Standstill, sacrifice, lack of control", image: "https://i.imgur.com/ais6tL0.jpg" },
  { id: 13, name: "Death", upright: "End, letting go, new beginning", reverse: "Stagnation, holding on, grief", image: "https://i.imgur.com/HUeFSOK.jpg" },
  { id: 14, name: "Temperance", upright: "Balance, harmony, patience", reverse: "Lack of balance, extremes, fragile", image: "https://i.imgur.com/jcc7PfI.jpg" },
  { id: 15, name: "The Devil", upright: "Temptation, seduction, materialism", reverse: "Freedom, lack of will, resentment", image: "https://i.imgur.com/m06KaU3.jpg" },
  { id: 16, name: "The Tower", upright: "Disruption, change of life, awakening", reverse: "Collapse, stormy times, restlessness", image: "https://i.imgur.com/lc1SBja.jpg" },
  { id: 17, name: "The Star", upright: "Faith, hope, fortune", reverse: "Insecurity, discouragement, faithlessness", image: "https://i.imgur.com/nk45mdx.jpg" },
  { id: 18, name: "The Moon", upright: "Mysteries, dreams, foreboding", reverse: "Darkness, fears, insecurities", image: "https://i.imgur.com/NVEH8OV.jpg" },
  { id: 19, name: "The Sun", upright: "Pleasure, rebirth, light", reverse: "Negativity, arrogance, carelessness", image: "https://i.imgur.com/ytr3zRb.jpg" },
  { id: 20, name: "Judgment", upright: "Liberation, redemption, awakening", reverse: "Doubt, punishment, destruction", image: "https://i.imgur.com/NmKJCxW.jpg" },
  { id: 21, name: "The World", upright: "Arriving, life, spontaneity", reverse: "Incompletion, emptiness, lack of closure", image: "https://i.imgur.com/gCj43zX.jpg" },
];

// Draws `count` different cards at random. Each is as likely to be reversed as upright.
export function drawCards(count: number): DrawnCard[] {
  const deck = [...CARDS];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.slice(0, count).map((card) => ({ ...card, reversed: Math.random() < 0.5 }));
}
