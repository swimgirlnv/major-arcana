import cardBack from './assets/card-back.webp';

// The painted cards, by file name. scripts/frame-cards.mjs makes them.
const PICTURES = import.meta.glob<string>('./assets/cards/*.webp', { eager: true, import: 'default' });
const cardPicture = (file: string) => PICTURES[`./assets/cards/${file}.webp`];

// Smaller copies of every card, by the same names, for places that show a card
// small or many at once.
const SMALL_PICTURES = import.meta.glob<string>('./assets/cards/small/*.webp', { eager: true, import: 'default', query: '?url' });
const smallCardPicture = (file: string) => SMALL_PICTURES[`./assets/cards/small/${file}.webp`];

export type TarotCardInfo = {
  id: number;
  name: string;
  upright: string;
  reverse: string;
  image: string;
  smallImage: string;
};

// A card as it was dealt.
export type DrawnCard = TarotCardInfo & { reversed: boolean };

export const CARD_BACK = cardBack;

export const pictures = (file: string) => ({ image: cardPicture(file), smallImage: smallCardPicture(file) });

// A card's id is its position in this list, which must match
// backend/functions/src/cards.ts.
export const CARDS: TarotCardInfo[] = [
  { id: 0, name: "The Fool", upright: "New beginning, innocence, spontaneity", reverse: "Recklessness, fearlessness, risks", ...pictures("00-the-fool") },
  { id: 1, name: "The Magician", upright: "Creation, strength, clarity", reverse: "Dark powers, manipulation, narcissism", ...pictures("01-the-magician") },
  { id: 2, name: "The High Priestess", upright: "Intuition, divine truth, sensitivity", reverse: "Harm, secrets, hidden agenda", ...pictures("02-the-high-priestess") },
  { id: 3, name: "The Empress", upright: "Growth, fertility, beauty", reverse: "Selfishness, impatience, overwhelmed", ...pictures("03-the-empress") },
  { id: 4, name: "The Emperor", upright: "Authority, power, stability", reverse: "Tyranny, chaos, anger", ...pictures("04-the-emperor") },
  { id: 5, name: "The Hierophant", upright: "Tradition, trust, wisdom", reverse: "Misconception, hypocrisy, blind faith", ...pictures("05-the-hierophant") },
  { id: 6, name: "The Lovers", upright: "Love, passion, union", reverse: "Suffering, obedience, conflict", ...pictures("06-the-lovers") },
  { id: 7, name: "The Chariot", upright: "Departure, discipline, courage", reverse: "Carelessness, arrogance, wanderlust", ...pictures("07-the-chariot") },
  { id: 8, name: "Strength", upright: "Courage, passion, vitality", reverse: "Struggle, pride, weakness", ...pictures("08-strength") },
  { id: 9, name: "The Hermit", upright: "Wisdom, independence, awareness", reverse: "Isolation, resignation, distance", ...pictures("09-the-hermit") },
  { id: 10, name: "Wheel of Fortune", upright: "Fate, karma, unpredictable", reverse: "Negative phase, bad luck, lack of control", ...pictures("10-wheel-of-fortune") },
  { id: 11, name: "Justice", upright: "Judgement, fairness, clarity", reverse: "Unfairness, guilt, punishment", ...pictures("11-justice") },
  { id: 12, name: "The Hanged Man", upright: "Deep insight, change, release", reverse: "Standstill, sacrifice, lack of control", ...pictures("12-the-hanged-man") },
  { id: 13, name: "Death", upright: "End, letting go, new beginning", reverse: "Stagnation, holding on, grief", ...pictures("13-death") },
  { id: 14, name: "Temperance", upright: "Balance, harmony, patience", reverse: "Lack of balance, extremes, fragile", ...pictures("14-temperance") },
  { id: 15, name: "The Devil", upright: "Temptation, seduction, materialism", reverse: "Freedom, lack of will, resentment", ...pictures("15-the-devil") },
  { id: 16, name: "The Tower", upright: "Disruption, change of life, awakening", reverse: "Collapse, stormy times, restlessness", ...pictures("16-the-tower") },
  { id: 17, name: "The Star", upright: "Faith, hope, fortune", reverse: "Insecurity, discouragement, faithlessness", ...pictures("17-the-star") },
  { id: 18, name: "The Moon", upright: "Mysteries, dreams, foreboding", reverse: "Darkness, fears, insecurities", ...pictures("18-the-moon") },
  { id: 19, name: "The Sun", upright: "Pleasure, rebirth, light", reverse: "Negativity, arrogance, carelessness", ...pictures("19-the-sun") },
  { id: 20, name: "Judgment", upright: "Liberation, redemption, awakening", reverse: "Doubt, punishment, destruction", ...pictures("20-judgment") },
  { id: 21, name: "The World", upright: "Arriving, life, spontaneity", reverse: "Incompletion, emptiness, lack of closure", ...pictures("21-the-world") },
];

// The small picture of a Major Arcana card.
export const smallPicture = (id: number) => CARDS[id].smallImage;

// Draws `count` different cards at random. Each is as likely to be reversed as upright.
export function drawCards(count: number): DrawnCard[] {
  const deck = [...CARDS];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.slice(0, count).map((card) => ({ ...card, reversed: Math.random() < 0.5 }));
}
