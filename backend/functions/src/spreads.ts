// Each spread's request to Claude, and what each card position stands for, in
// the order that the site sends the cards.
export type Spread = { request: string; positions: string[] };

export const SPREADS: Record<string, Spread> = {
  linearDay: {
    request: "Do a daily tarot reading.",
    positions: ["the morning", "the afternoon", "the evening"],
  },
  dreamMessages: {
    request: "Do a spiritual dream message tarot reading.",
    positions: [
      "a past event",
      "the dream theme",
      "the waking life block",
      "the message from the dream",
      "the lesson from the dream",
    ],
  },
  trustYourGut: {
    request: "Do a trust your gut tarot reading.",
    positions: [
      "their feelings toward a particular situation",
      "how accurate their perception of the situation is",
      "how they can better understand what is going on",
      "why they should trust their gut",
      "something they should know moving forward",
    ],
  },
  shootingForward: {
    request: "Do a career tarot reading.",
    positions: [
      "their dream job",
      "how they can get there",
      "the qualities they bring",
      "where they can find assistance",
      "what needs attention",
    ],
  },
  selfReflection: {
    request: "Do a self reflection tarot reading.",
    positions: [
      "how self-talk is affecting their ability to be true to themself",
      "what they are hiding from themself out of shame or fear",
      "a healing influence they can access right now to help them overcome this",
      "what they need to let go of",
      "what they need to embrace and nurture right now",
    ],
  },
  completionist: {
    request: "Do a tarot reading for completing achievements and goals.",
    positions: [
      "an achievement or goal that they view as absolutely necessary",
      "an achievement or goal that they see as not necessary but desirable",
      "an achievement that seems unnecessary but is easily accomplished",
      "an achievement that is not easily attainable but worth their time",
      "what they get out of putting their all into collecting each achievement",
    ],
  },
  howTheyFeel: {
    request: "Do a love tarot reading on how someone else feels.",
    positions: [
      "how the other person feels about them",
      "how the other person feels about the relationship",
      "what the other person's challenges are",
      "where the relationship is headed",
    ],
  },
};
