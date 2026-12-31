# Major Arcana

A tarot website with AI readings. The site is in `major-arcana-frontend` (React and Vite), and the backend is in `backend` (Firebase, with Claude writing the readings).

## Run it locally

You need Node 22, Java 25 or newer (for the Firestore emulator) and the Firebase CLI (`npm install -g firebase-tools`).

1. In `major-arcana-frontend`, copy `.env.example` to `.env`, fill it in, and set `VITE_USE_EMULATORS=true`.
2. In `backend/functions`, create `.secret.local` with `ANTHROPIC_API_KEY=your-key`. Git ignores this file.
3. In `backend/functions`, run `npm install` and `npm run build`. Then, in `backend`, run `firebase emulators:start`.
4. In `major-arcana-frontend`, run `npm install` and `npm run dev`.

Accounts made this way exist only in the emulator. Readings call the real Claude API and cost money.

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

`backend/functions/src/claude.ts` limits calls to Claude to 20 a day for each account and 200 a day in total. A reading is one call, and finding the cards in a photo is another.

## The journal

Saved readings are in Firestore at `users/{uid}/readings/{id}`. The site reads and writes them directly, and `backend/firestore.rules` lets each person reach only their own. Deploy the rules before the site, or saving will fail.

## Photos of spreads

On `/photo`, people take a picture of a spread they laid out themselves. `readSpreadPhoto` asks Claude which cards are in it, the person corrects any mistakes, and `getReading` gives the reading. The photo goes to Claude but isn't stored. These spreads can include the 56 minor arcana, listed in `major-arcana-frontend/src/minorCards.ts` and `backend/functions/src/cards.ts`. Keep the two lists the same.

## The card of the day

Each pull is in Firestore at `users/{uid}/dailyPulls/{date}`, with the date in the person's own time zone. What each card says is in `major-arcana-frontend/src/dailyMessages.ts`, so it never calls Claude or uses up a reading. Deploy the rules before the site, or pulling a card will fail.
