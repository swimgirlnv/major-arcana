import { getFirestore } from "firebase-admin/firestore";
import * as logger from "firebase-functions/logger";
import { defineSecret } from "firebase-functions/params";
import { CallableRequest, HttpsError, onCall, onRequest } from "firebase-functions/v2/https";
import Stripe = require("stripe");
import { isPaidKey, PAID_KEYS, PAID_LEVELS, PaidKey } from "./levels";
import { requireMember } from "./members";
import { Membership, membershipRef, memberships } from "./memberships";

// Stripe takes the payments, on its own pages. Card details never reach us.
export const stripeKey = defineSecret("STRIPE_SECRET_KEY");
const webhookSecret = defineSecret("STRIPE_WEBHOOK_SECRET");

// Where Stripe may send people back to.
const SITES = [
  "https://majorarcana.net",
  "https://www.majorarcana.net",
  "https://major-arcana-68c17.web.app",
];

const connect = () => new Stripe(stripeKey.value(), { maxNetworkRetries: 2 });
const isLive = () => !stripeKey.value().includes("_test_");

function profilePage(request: CallableRequest): string {
  const { origin } = request.rawRequest.headers;
  const isLocal = process.env.FUNCTIONS_EMULATOR === "true" && !!origin;
  return `${isLocal || SITES.includes(origin ?? "") ? origin : SITES[0]}/profile`;
}

type Catalog = { version: string; prices: Record<PaidKey, string>; portal: string };

// Tells Stripe about the levels, once for each version of levels.ts.
async function getCatalog(stripe: Stripe): Promise<Catalog> {
  const version = JSON.stringify({ live: isLive(), PAID_LEVELS });
  const ref = getFirestore().doc("settings/stripe");
  const saved = (await ref.get()).data() as Catalog | undefined;
  if (saved?.version === version) return saved;

  const made = await Promise.all(PAID_KEYS.map(async (key) => {
    const { price, interval } = PAID_LEVELS[key];
    const lookupKey = `${key}_${price}_${interval}`;
    const { data: [found] } = await stripe.prices.list({ lookup_keys: [lookupKey], active: true });
    if (found) return { key, price: found.id, product: found.product as string };

    const name = `The ${key[0].toUpperCase()}${key.slice(1)}`;
    // The same keys make the same things if two people get here at once.
    const product = await stripe.products.create(
      { name: `Major Arcana: ${name}`, metadata: { level: key } },
      { idempotencyKey: `product-${lookupKey}` },
    );
    const created = await stripe.prices.create(
      {
        product: product.id,
        currency: "usd",
        unit_amount: price,
        recurring: { interval },
        lookup_key: lookupKey,
        metadata: { level: key },
      },
      { idempotencyKey: `price-${lookupKey}` },
    );
    return { key, price: created.id, product: product.id };
  }));

  // The page where people change level, cancel or fix their card.
  const portal = await stripe.billingPortal.configurations.create({
    features: {
      customer_update: { enabled: true, allowed_updates: ["email"] },
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      subscription_cancel: { enabled: true, mode: "at_period_end" },
      subscription_update: {
        enabled: true,
        default_allowed_updates: ["price"],
        products: made.map(({ product, price }) => ({ product, prices: [price] })),
        // Moving up is charged right away. Moving down waits until the time
        // they paid for is over.
        proration_behavior: "always_invoice",
        schedule_at_period_end: {
          conditions: [{ type: "decreasing_item_amount" }, { type: "shortening_interval" }],
        },
      },
    },
  });

  const catalog: Catalog = {
    version,
    prices: Object.fromEntries(made.map(({ key, price }) => [key, price])) as Record<PaidKey, string>,
    portal: portal.id,
  };
  await ref.set(catalog);
  return catalog;
}

const UNPAID: Stripe.Subscription.Status[] = ["past_due", "unpaid"];

// Copies what Stripe knows about a customer into their membership. It always
// asks Stripe, because its messages can come late, twice or out of order.
async function syncMembership(stripe: Stripe, uid: string): Promise<Membership | undefined> {
  const ref = membershipRef(uid);
  return getFirestore().runTransaction(async (tx) => {
    const saved = (await tx.get(ref)).data() as Membership | undefined;
    if (!saved || saved.live !== isLive()) return undefined;

    const { data } = await stripe.subscriptions.list({ customer: saved.customer, limit: 100 });
    const paid = data.flatMap((subscription) => {
      const [item] = subscription.items.data;
      const level = item?.price.metadata.level;
      return subscription.status === "active" && isPaidKey(level) ? [{ subscription, item, level }] : [];
    });
    // Nobody should have two, but if so, the bigger one counts.
    const [best] = paid.sort((a, b) => PAID_LEVELS[b.level].readings - PAID_LEVELS[a.level].readings);

    const membership: Membership = {
      customer: saved.customer,
      live: saved.live,
      level: best?.level ?? null,
      renewsAt: best ? best.item.current_period_end * 1000 : null,
      ending: !!best && (best.subscription.cancel_at_period_end || best.subscription.cancel_at !== null),
      unpaid: !best && data.some(({ status }) => UNPAID.includes(status)),
    };
    tx.set(ref, membership);
    return membership;
  });
}

async function openPortal(stripe: Stripe, customer: string, returnUrl: string): Promise<{ url: string }> {
  const { portal } = await getCatalog(stripe);
  const { url } = await stripe.billingPortal.sessions.create({
    customer,
    configuration: portal,
    return_url: returnUrl,
  });
  return { url };
}

// Keeps Stripe's own error messages in the log, away from the person.
async function withStripe<T>(work: (stripe: Stripe) => Promise<T>): Promise<T> {
  try {
    return await work(connect());
  } catch (error) {
    if (error instanceof HttpsError) throw error;
    logger.error("Stripe request failed", error);
    throw new HttpsError("unavailable", "We couldn't reach the payment page. Please try again.");
  }
}

// Deletes the person from Stripe, which also cancels what they pay for. For
// deleting an account, and only from functions with stripeKey in their secrets.
export async function endMembership(uid: string): Promise<void> {
  const ref = membershipRef(uid);
  const membership = (await ref.get()).data() as Membership | undefined;
  if (!membership) return;
  if (membership.live === isLive()) {
    await withStripe(async (stripe) => {
      try {
        await stripe.customers.del(membership.customer);
      } catch (error) {
        // Already gone, from an earlier try.
        if (!(error instanceof Stripe.errors.StripeError && error.code === "resource_missing")) throw error;
      }
    });
  }
  await ref.delete();
}

// Gives the address of Stripe's page for paying for a level. Someone who
// already pays gets the page for changing it, so nobody pays twice.
export const startCheckout = onCall(
  { secrets: [stripeKey], maxInstances: 5 },
  async (request): Promise<{ url: string }> => {
    const uid = requireMember(request);
    const { level } = (request.data ?? {}) as Record<string, unknown>;
    if (!isPaidKey(level)) {
      throw new HttpsError("invalid-argument", "That isn't one of the levels.");
    }
    const returnUrl = profilePage(request);

    return withStripe(async (stripe) => {
      let membership = await syncMembership(stripe, uid);
      if (membership && (membership.level || membership.unpaid)) {
        return openPortal(stripe, membership.customer, returnUrl);
      }
      if (!membership) {
        const live = isLive();
        const customer = await stripe.customers.create(
          { email: request.auth?.token.email, metadata: { uid } },
          { idempotencyKey: `customer-${uid}` },
        );
        membership = { customer: customer.id, live, level: null, renewsAt: null, ending: false, unpaid: false };
        await membershipRef(uid).set(membership);
      }
      const { customer } = membership;

      // A payment page left open in another tab must not work too.
      const { data: open } = await stripe.checkout.sessions.list({ customer, status: "open" });
      await Promise.all(open.map(({ id }) => stripe.checkout.sessions.expire(id)));

      const { prices } = await getCatalog(stripe);
      const session = await stripe.checkout.sessions.create({
        mode: "subscription",
        customer,
        line_items: [{ price: prices[level], quantity: 1 }],
        success_url: `${returnUrl}?paid`,
        cancel_url: returnUrl,
      });
      if (!session.url) throw new Error("Stripe gave no address for the payment page");
      return { url: session.url };
    });
  },
);

// Gives the address of Stripe's page for changing level, cancelling, fixing a
// card and seeing receipts.
export const manageBilling = onCall(
  { secrets: [stripeKey], maxInstances: 5 },
  async (request): Promise<{ url: string }> => {
    const uid = requireMember(request);
    const membership = (await membershipRef(uid).get()).data() as Membership | undefined;
    if (!membership) {
      throw new HttpsError("failed-precondition", "You don't pay for anything yet.");
    }
    return withStripe((stripe) => openPortal(stripe, membership.customer, profilePage(request)));
  },
);

// Stripe calls this when someone pays, changes level, cancels or can't be
// charged. An answer other than 200 makes it try again later.
export const stripeWebhook = onRequest(
  { secrets: [stripeKey, webhookSecret], maxInstances: 5 },
  async (request, response) => {
    const stripe = connect();
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(
        request.rawBody,
        request.headers["stripe-signature"] ?? "",
        webhookSecret.value(),
      );
    } catch (error) {
      logger.warn("Refused a message that isn't from Stripe", error);
      response.status(400).send("Bad signature");
      return;
    }

    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const { customer } = event.data.object;
        const id = typeof customer === "string" ? customer : customer.id;
        const { docs: [found] } = await memberships().where("customer", "==", id).limit(1).get();
        if (found) {
          await syncMembership(stripe, found.id);
        } else {
          logger.error("A subscription for someone we don't know", { customer: id });
        }
      }
    }
    response.send("ok");
  },
);
