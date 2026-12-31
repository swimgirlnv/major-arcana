// What people can pay for. This is the one place to change prices and amounts.
// Prices are in cents. Stripe is told about a new price the first time someone
// opens a payment page after the change, and people who already pay keep their
// old price until they switch.
// The site's names and pictures are in major-arcana-frontend/src/levels.ts.

export type PaidLevel = { price: number; interval: "month" | "year"; readings: number };

// Readings are always for a calendar month, on the yearly level too.
export const FREE_READINGS = 22;

export const PAID_LEVELS = {
  empress: { price: 300, interval: "month", readings: 56 },
  chariot: { price: 700, interval: "month", readings: 156 },
  world: { price: 7800, interval: "year", readings: 156 },
} satisfies Record<string, PaidLevel>;

export type PaidKey = keyof typeof PAID_LEVELS;

export const PAID_KEYS = Object.keys(PAID_LEVELS) as PaidKey[];

export const isPaidKey = (key: unknown): key is PaidKey => PAID_KEYS.includes(key as PaidKey);
