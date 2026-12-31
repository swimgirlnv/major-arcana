# Major Arcana

A tarot website with AI readings. The site is in `major-arcana-frontend` (React and Vite), and the backend is in `backend` (Firebase, with Claude writing the readings).

## Run it locally

You need Node 22, Java 25 or newer (for the Firestore emulator) and the Firebase CLI (`npm install -g firebase-tools`).

1. In `major-arcana-frontend`, copy `.env.example` to `.env`, fill it in, and set `VITE_USE_EMULATORS=true`.
2. In `backend/functions`, create `.secret.local` with `ANTHROPIC_API_KEY=your-key`. Git ignores this file.
3. In `backend/functions`, run `npm install` and `npm run build`. Then, in `backend`, run `firebase emulators:start`.
4. In `major-arcana-frontend`, run `npm install` and `npm run dev`.

Accounts made this way exist only in the emulator. To let one in, set `OWNER_UID` to it (see [Invites](#invites)) and restart the emulators. Readings call the real Claude API and cost money.

## Publish the site

Deploy the backend first (see the next section). Fill in `major-arcana-frontend/.env` with the real Firebase values and `VITE_USE_EMULATORS=false`, because they are built into the site. Then, in `backend`:

```
firebase login
firebase deploy --only hosting
```

This builds the site and publishes it at https://major-arcana-68c17.web.app. Run the same command for every later update.

To use majorarcana.net, open Firebase console > Hosting > Add custom domain and follow its steps. The domain is registered at Squarespace. Its website address record (A) points to the old server; Firebase will give you the value to replace it with. Until those records change, majorarcana.net shows the old site from its old server.

## Deploy the backend

The Firebase project needs the Blaze plan, a Firestore database, and email/password sign-in turned on. In `backend`:

```
firebase functions:secrets:set ANTHROPIC_API_KEY
firebase deploy --only functions,firestore
```

The backend also needs the two Stripe keys described in the next section, or this command stops and asks for them.

## Readings and payments

Everyone has a number of readings a month, from their level. `backend/functions/src/levels.ts` holds the prices and amounts, and is the one place to change them. The names and card pictures are in `major-arcana-frontend/src/levels.ts`.

| Level | Price | Readings a month |
| --- | --- | --- |
| The Fool | Free | 22 |
| The Empress | $3 a month | 56 |
| The Chariot | $7 a month | 156 |
| The World | $78 a year | 156 |

A reading is one call to Claude, finding the cards in a photo is another, and so are each follow-up question and the day's horoscope. If Claude doesn't answer, the person gets that one back. `spendReading` in `allowance.ts` does the counting. Months start at midnight Pacific time. People on the free level also share 200 readings a day (UTC), to limit what a crowd of new accounts can cost.

Stripe takes the payments on its own pages. `billing.ts` creates the products, prices and the "Change or cancel" page in Stripe the first time someone goes to pay. When a price changes, people who already pay keep the old one until they switch. Stripe tells `stripeWebhook` about each change, and the result is kept in Firestore at `memberships/{uid}`, which only the backend can reach. If a renewal can't be charged, the person is on the free level until they fix it.

To set it up, start with a Stripe sandbox and its test keys, try it with the card number 4242 4242 4242 4242, then do the same with the live keys:

1. In Stripe, open Workbench > API keys and copy the secret key. In `backend`, run `firebase functions:secrets:set STRIPE_SECRET_KEY` and paste it there.
2. In Stripe, open Workbench > Webhooks and add a destination for `https://us-central1-major-arcana-68c17.cloudfunctions.net/stripeWebhook` with the events `customer.subscription.created`, `customer.subscription.updated` and `customer.subscription.deleted`. Copy its signing secret, and store it with `firebase functions:secrets:set STRIPE_WEBHOOK_SECRET`.
3. In Stripe's billing settings, set subscriptions to cancel when every retry of a failed payment has failed.
4. Deploy the functions, then the site.

To give someone their money back, refund the payment and cancel the subscription in Stripe. A refund alone doesn't end the level.

## Invites

The site is invite-only. The owner's account has an "Invite friends" page (`/invites`) that makes a link for each person, turns off links nobody has used, and lists who has joined. A link lets in one person. Each is in Firestore at `invites/{code}`, with the name the owner gave it and, once it's used, who used it. The codes are never in this repository.

The first link, at `settings/invite`, could be used by any number of people. It works until the owner turns it off, and people who joined with it are listed by email.

Anyone can still make a Firebase account, but it can't do anything until `join` in `backend/functions/src/members.ts` marks it as a member. The functions and the Firestore rules both check for that. Every function that calls Claude must start with `requireMember`; `spendReading` won't compile without the id it returns. Accounts made before `INVITES_BEGAN` become members the next time they open the site.

To say who the owner is, create `backend/functions/.env.<project id>`, which Git ignores, before deploying the functions:

```
OWNER_UID=the account's User UID, from Firebase console > Authentication > Users
```

Deploy from a folder that has this file, or nobody will be able to make links. To remove someone, disable their account in Firebase console > Authentication; it stops working within an hour. If they pay for a level, cancel it in Stripe too.

## Profiles

On `/profile` people change their name, email and password (`major-arcana-frontend/src/account.ts`, after asking for the password again). The name is the account's display name in Firebase Authentication, with a copy in the birth details. A new email only takes effect when the person opens the link sent to it; the words of that message are in Firebase console > Authentication > Templates. Everything is stored under the account's User UID, so a new email changes nothing else.

`deleteAccount` (`backend/functions/src/account.ts`) deletes an account, everything under `users/{uid}`, their place on friends' lists and in group spreads, and the person's Stripe customer, which cancels their level. It refuses the owner's account. Anything new that belongs to a person should go under `users/{uid}` too, so that it's deleted with the rest.

## Friends

On `/friends` people add friends, compare signs and do spreads together. `backend/functions/src/friends.ts` and `groups.ts` do the work.

People find each other by name and send friend requests. `findPeople` shows only a name and when someone joined, and leaves out people who unticked "Let people find me by name" (`users/{uid}/settings/friends`) or have no name. Requests are at `friendRequests/{from}.{to}`. A declined one stays there so the same person can't ask again, and the sender only ever sees "Request sent". `findPeople` reads every account for each search, so give it an index of names if the site grows past a few thousand people.

A friendship can also start with a link that one person makes and the other opens and agrees to. Each link adds one friend and lasts 30 days, at `friendLinks/{code}`. Each side of a friendship is at `users/{uid}/friends/{friend uid}`, which only the backend can reach.

Comparing takes a yes from the friend whose signs are shown, given for each friend and off until they tick it (`sharesStars`). The site keeps the names of a person's signs at `users/{uid}/profile/signs` whenever birth details are saved, and `getFriendStars` sends only those. Birth dates, times, places and exact planet positions never go to another person, because any of them would give the birth date away. A love match needs both people to be 18, which the backend checks.

A spread together is at `groupSpreads/{id}`: a card for each person and a few for the group. Its members can read it, and only the backend changes it. People turn their own card and any of the group's, and whoever started it can turn the rest and ask for the reading, which uses one of their readings. Claude gets the numbers [1], [2] and so on instead of names, and the site puts the names back. To add a group spread, add it to `groups.ts` in both the backend and the site, with the same number of shared cards.

Deploy the functions and rules before the site, or saving birth details will fail.

## Add a spread

The spreads and their categories are listed in `major-arcana-frontend/src/spreads.ts`, which the menu, home page, category pages and routes all read. `card` is the painted card shown on it. Add the same key to `backend/functions/src/spreads.ts`, with what each card stands for in the same order. The two lists must have the same number of cards. Deploy the functions before the site, or readings for a new spread will fail.

## The journal

Saved readings are in Firestore at `users/{uid}/readings/{id}`. The site reads and writes them directly, and `backend/firestore.rules` lets each person reach only their own. Deploy the rules before the site, or saving will fail.

`/journal/patterns` shows the cards that turn up most, each month on a calendar, and the balance of the elements. It's worked out in the browser from every saved reading and card of the day, by `src/patterns.ts`. `src/elements.ts` gives each card its element.

## Follow-up questions

Under a reading, people can ask their reader up to five more questions, there or later in the journal. `askFollowUp` (`backend/functions/src/followUp.ts`) answers in the same reader's voice. It keeps nothing itself, so the site sends the reading and the conversation each time. A saved reading keeps its conversation in `chat`. Titles are sent only for spreads people built themselves, since other titles can hold someone's name. Deploy the functions and rules before the site.

## Posters

"Make a poster" turns a reading into a picture to save or share. It is drawn in the browser (`src/poster.ts`) and nothing is uploaded. The person's question appears only if they tick the box for it, and `posterLines` leaves out lines that mention a star sign or birth details.

## Photos of spreads

On `/photo`, people take a picture of a spread they laid out themselves. `readSpreadPhoto` asks Claude which cards are in it, the person corrects any mistakes, and `getReading` gives the reading. The photo goes to Claude but isn't stored. These spreads can include the 56 minor arcana, listed in `major-arcana-frontend/src/minorCards.ts` and `backend/functions/src/cards.ts`. Keep the two lists the same.

## Build your own spread

On `/build`, people name a spread, write what each card stands for and choose where the cards come from. With "Shuffle and flip for me", the site deals them as on any other spread page (`src/SiteComponents/DealSpread.tsx`). With "I pulled my own cards", they find each card with a search (`src/cardSearch.ts`) and choose upright or reversed. Either way `getReading` reads it as the `custom` spread, and the journal saves it like any other. The words can come from someone else, so the prompt treats them as the topic and never as instructions.

People can save a spread's name and what each card stands for, at `users/{uid}/spreads/{id}` in Firestore. A shared spread isn't stored for others to read: the link carries it after the `#` (`src/mySpreads.ts`), and never includes the question or cards.

They can also publish it for every member. Published spreads are listed under "Made by members" on `/spreads`, and each has a page at `/spreads/made/{id}`. They're at `publishedSpreads/{id}`, which only `backend/functions/src/published.ts` can reach, so the site never gets the user id of who made one, or a name they chose not to show. Each person can publish up to 20. Whoever published one can take it down on its page, and so can the owner of the site for any of them. Deleting an account takes its published spreads down.

A link to one of these pages gets the same link preview as a shared spread.

Deploy the functions and rules before the site, or publishing will fail.

## Link previews

Messages and other chat apps show a picture and a title under a link. Invite links, friend requests, group spreads, shared spreads and every other page each have their own, listed in `major-arcana-frontend/vite.config.ts`. The build writes a page for each (such as `join.html` and `friend.html`) and `backend/firebase.json` picks between them, so publish both with `--only hosting`. `scripts/share-pictures.mjs` draws the pictures. Links people send always start with majorarcana.net, even from the Firebase address (`src/links.ts`).

## The card of the day

Each pull is in Firestore at `users/{uid}/dailyPulls/{date}`, with the date in the person's own time zone. What each card says is in `major-arcana-frontend/src/dailyMessages.ts`, so it never calls Claude or uses up a reading. Deploy the rules before the site, or pulling a card will fail.

## Cosmic Match

`/cosmicMatch` compares the person's birth chart with someone else's and deals five cards for the pair. `major-arcana-frontend/src/match.ts` works out the comparison in the browser and holds its words. The other person's birth details are never saved or sent anywhere. Their name is saved only if the reading goes into the journal, as part of its title. Claude is told the kind of relationship, their signs and the angles between the two charts, and only if the person lets their own signs color their readings. Deploy the functions before the site, or these readings will fail.

## Birth charts and horoscopes

The My Stars page keeps birth details in Firestore at `users/{uid}/profile/astrology`, which only that person can reach. The site works out the chart in the browser (`major-arcana-frontend/src/astrology.ts`, with the astronomy-engine package) and sends the backend only the names of signs, planets and the angles between them. Birth dates, times and places never go to Claude.

`getHoroscope` writes one horoscope a day for each person, saved at `users/{uid}/horoscopes/{date}`. It uses up one reading.

The birthplace list, `major-arcana-frontend/public/cities.json`, was made from the city-timezones package (MIT).

To publish this, deploy the functions and Firestore rules before the site.

## Card art

The painted cards are in `major-arcana-frontend/src/assets/cards`, with the border, number and name already on them. To change a painting or add one, run `node scripts/frame-cards.mjs <folder of paintings>` from `major-arcana-frontend`; the script explains the file names. It also saves the small copies in `cards/small`, which pages with many cards use so they load faster. Each minor arcana suit shares one painting.

## The moon and hidden surprises

`major-arcana-frontend/src/moon.ts` works out tonight's moon in the browser. The home page names its phase and sign, and the wavy stripes on every page rise like a tide as the moon fills. Each reading sends the phase and sign, and `backend/functions/src/moon.ts` turns them into a line of the prompt. The `/moonlight` spread is built around it. The journal works out the moon from a reading's date, so nothing extra is stored. Painted moon pictures can be added later: see `major-arcana-frontend/src/assets/moon/README.md`.

Some cards do something silly when they are first turned over. They are listed in `major-arcana-frontend/src/surprises.ts`. People who turn off animations see only the caption.
