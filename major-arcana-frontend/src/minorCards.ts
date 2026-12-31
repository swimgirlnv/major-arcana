import { CARDS, cardPicture, smallPicture, TarotCardInfo } from './cards';

// The Minor Arcana. The site deals only the Major Arcana, so these turn up only
// in people's own spreads. Ids carry on from cards.ts, and must match
// backend/functions/src/cards.ts.
const MINOR_CARDS: Omit<TarotCardInfo, 'image'>[] = [
  { id: 22, name: "Ace of Wands", upright: "Inspiration, spark, new venture", reverse: "Delays, false start, lack of drive" },
  { id: 23, name: "Two of Wands", upright: "Planning, choices, bold vision", reverse: "Fear of change, playing safe, indecision" },
  { id: 24, name: "Three of Wands", upright: "Expansion, foresight, progress", reverse: "Setbacks, delays, short sight" },
  { id: 25, name: "Four of Wands", upright: "Celebration, home, harmony", reverse: "Tension at home, instability, postponed joy" },
  { id: 26, name: "Five of Wands", upright: "Competition, clashing ideas, tension", reverse: "Truce, avoided conflict, common ground" },
  { id: 27, name: "Six of Wands", upright: "Victory, recognition, confidence", reverse: "Self-doubt, fall from favor, pride" },
  { id: 28, name: "Seven of Wands", upright: "Standing your ground, courage, persistence", reverse: "Overwhelm, giving up, defensiveness" },
  { id: 29, name: "Eight of Wands", upright: "Speed, momentum, news", reverse: "Delays, haste, mixed signals" },
  { id: 30, name: "Nine of Wands", upright: "Resilience, boundaries, last stand", reverse: "Exhaustion, stubbornness, paranoia" },
  { id: 31, name: "Ten of Wands", upright: "Burden, duty, hard work", reverse: "Letting go, delegating, burnout" },
  { id: 32, name: "Page of Wands", upright: "Curiosity, adventure, fresh ideas", reverse: "Restlessness, false starts, lack of direction" },
  { id: 33, name: "Knight of Wands", upright: "Passion, daring, action", reverse: "Recklessness, impatience, scattered energy" },
  { id: 34, name: "Queen of Wands", upright: "Confidence, warmth, determination", reverse: "Jealousy, insecurity, demanding" },
  { id: 35, name: "King of Wands", upright: "Leadership, vision, boldness", reverse: "Impulsiveness, arrogance, unrealistic aims" },
  { id: 36, name: "Ace of Cups", upright: "New love, open heart, compassion", reverse: "Blocked feelings, emptiness, self-love needed" },
  { id: 37, name: "Two of Cups", upright: "Partnership, mutual attraction, connection", reverse: "Imbalance, tension, breakup" },
  { id: 38, name: "Three of Cups", upright: "Friendship, community, celebration", reverse: "Overindulgence, gossip, isolation" },
  { id: 39, name: "Four of Cups", upright: "Contemplation, apathy, reevaluation", reverse: "New awareness, acceptance, moving on" },
  { id: 40, name: "Five of Cups", upright: "Loss, regret, grief", reverse: "Acceptance, healing, forgiveness" },
  { id: 41, name: "Six of Cups", upright: "Nostalgia, childhood, kindness", reverse: "Stuck in the past, growing up, letting go" },
  { id: 42, name: "Seven of Cups", upright: "Choices, daydreams, illusion", reverse: "Clarity, focus, facing reality" },
  { id: 43, name: "Eight of Cups", upright: "Walking away, seeking more, leaving behind", reverse: "Fear of change, drifting, staying too long" },
  { id: 44, name: "Nine of Cups", upright: "Contentment, wishes granted, gratitude", reverse: "Dissatisfaction, greed, hollow success" },
  { id: 45, name: "Ten of Cups", upright: "Happiness, family, fulfillment", reverse: "Disconnection, discord, broken ideals" },
  { id: 46, name: "Page of Cups", upright: "Creative spark, surprise, gentle message", reverse: "Moodiness, creative block, immaturity" },
  { id: 47, name: "Knight of Cups", upright: "Romance, charm, following the heart", reverse: "Unrealistic hopes, jealousy, moodiness" },
  { id: 48, name: "Queen of Cups", upright: "Compassion, care, intuition", reverse: "Codependence, insecurity, neglected self" },
  { id: 49, name: "King of Cups", upright: "Emotional balance, diplomacy, calm", reverse: "Manipulation, volatility, coldness" },
  { id: 50, name: "Ace of Swords", upright: "Clarity, breakthrough, truth", reverse: "Confusion, harsh words, clouded judgment" },
  { id: 51, name: "Two of Swords", upright: "Stalemate, hard choice, avoidance", reverse: "Indecision, overload, truth revealed" },
  { id: 52, name: "Three of Swords", upright: "Heartbreak, sorrow, painful truth", reverse: "Recovery, forgiveness, release" },
  { id: 53, name: "Four of Swords", upright: "Rest, recovery, contemplation", reverse: "Restlessness, burnout, stagnation" },
  { id: 54, name: "Five of Swords", upright: "Conflict, winning at a cost, tension", reverse: "Reconciliation, regret, making amends" },
  { id: 55, name: "Six of Swords", upright: "Transition, moving on, calmer waters", reverse: "Unfinished business, resistance, baggage" },
  { id: 56, name: "Seven of Swords", upright: "Strategy, secrecy, deception", reverse: "Coming clean, conscience, being caught" },
  { id: 57, name: "Eight of Swords", upright: "Feeling trapped, self-doubt, restriction", reverse: "Release, new perspective, freedom" },
  { id: 58, name: "Nine of Swords", upright: "Anxiety, worry, sleepless nights", reverse: "Hope, reaching out, easing fears" },
  { id: 59, name: "Ten of Swords", upright: "Painful ending, rock bottom, betrayal", reverse: "Recovery, survival, a new dawn" },
  { id: 60, name: "Page of Swords", upright: "Curiosity, vigilance, new ideas", reverse: "Gossip, haste, all talk" },
  { id: 61, name: "Knight of Swords", upright: "Ambition, drive, quick thinking", reverse: "Impulsiveness, aggression, no direction" },
  { id: 62, name: "Queen of Swords", upright: "Independence, honesty, clear boundaries", reverse: "Coldness, bitterness, harsh judgment" },
  { id: 63, name: "King of Swords", upright: "Intellect, authority, fairness", reverse: "Misuse of power, manipulation, severity" },
  { id: 64, name: "Ace of Pentacles", upright: "Opportunity, prosperity, solid start", reverse: "Missed chance, poor planning, scarcity" },
  { id: 65, name: "Two of Pentacles", upright: "Balance, juggling, adaptability", reverse: "Overcommitted, disorganized, off balance" },
  { id: 66, name: "Three of Pentacles", upright: "Teamwork, skill, learning", reverse: "Disharmony, poor work, lack of recognition" },
  { id: 67, name: "Four of Pentacles", upright: "Security, saving, control", reverse: "Greed, letting go, financial worry" },
  { id: 68, name: "Five of Pentacles", upright: "Hardship, worry, feeling left out", reverse: "Recovery, help arriving, improvement" },
  { id: 69, name: "Six of Pentacles", upright: "Generosity, giving and receiving, sharing", reverse: "Strings attached, debt, one-sided giving" },
  { id: 70, name: "Seven of Pentacles", upright: "Patience, investment, long view", reverse: "Impatience, little reward, wasted effort" },
  { id: 71, name: "Eight of Pentacles", upright: "Diligence, craft, mastery", reverse: "Perfectionism, boredom, shortcuts" },
  { id: 72, name: "Nine of Pentacles", upright: "Independence, luxury, self-sufficiency", reverse: "Overwork, showing off, setbacks" },
  { id: 73, name: "Ten of Pentacles", upright: "Legacy, family, lasting wealth", reverse: "Family disputes, short-term thinking, loss" },
  { id: 74, name: "Page of Pentacles", upright: "Ambition, study, new skill", reverse: "Procrastination, lack of progress, distraction" },
  { id: 75, name: "Knight of Pentacles", upright: "Routine, reliability, hard work", reverse: "Boredom, stagnation, stubbornness" },
  { id: 76, name: "Queen of Pentacles", upright: "Nurturing, practicality, comfort", reverse: "Work-life imbalance, smothering, self-neglect" },
  { id: 77, name: "King of Pentacles", upright: "Abundance, security, steady leadership", reverse: "Materialism, stubbornness, poor choices" },
];

// Every card by its id. Each suit of the Minor Arcana shares one painting.
export const ALL_CARDS: TarotCardInfo[] = [
  ...CARDS,
  ...MINOR_CARDS.map((card) => ({ ...card, image: cardPicture(card.name.toLowerCase().replace(/ /g, '-')) })),
];

// The smallest picture there is of any card. Only the Major Arcana have small copies.
export const anySmallPicture = (id: number) => (id < CARDS.length ? smallPicture(id) : ALL_CARDS[id].image);
