# Movie Discovery App

A cinematic movie discovery application with AI-assisted recommendations, built with React and TypeScript.

> **Status: in development.** This README describes only what exists today and grows with each milestone.

## Run it locally

Requires Node.js 22 or newer.

```bash
npm install
npm run dev
```

Film data needs a free [OMDb API key](https://www.omdbapi.com/apikey.aspx). Copy `.env.example` to `.env.local`, paste the key after `OMDB_API_KEY=` and restart the server.

AI suggestions need a free [Gemini API key](https://aistudio.google.com/apikey) after `GEMINI_API_KEY=`. No billing account is needed. Everything else works without it.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run dev:emulator` | Start it on port 5174 with local test accounts |
| `npm run emulator` | Start the local stand-in for Firebase (needs Java 25 or newer) |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Check code quality and accessibility rules |
| `npm test` | Run the tests once |
| `npm run test:coverage` | Run the tests and report coverage |
| `npm run test:rules` | Test the database security rules (needs Java 25 or newer) |

## Film data

The browser never talks to OMDb directly. It calls the functions in `/api`, which add the secret key, check the reply with Zod and return tidy data. Answers are cached for a day, on the server and at the CDN, to protect OMDb's daily request limit.

| Endpoint | Returns |
| --- | --- |
| `GET /api/search?title=alien&page=1` | One page of matching films |
| `GET /api/movie?id=tt0041959` | Everything about one film |
| `GET /api/movies?ids=tt0078748,tt0041959` | Up to 12 films with ratings and genres |

OMDb refuses to list matches for very short titles, so searches such as "Up" fall back to an exact title lookup.

OMDb has no popular or trending lists, so collections are chosen by hand in `src/models/collections.ts` and `src/models/genres.ts`. Rows on the home page load only when they are scrolled near.

## AI suggestions

On the Ask AI page, visitors describe a mood, theme or film and get up to five films, each with a reason. They can refine the answer as often as they like. `POST /api/recommend` does the work:

1. **Ask.** `server/gemini.ts` sends the request to Google Gemini with a JSON schema the answer must follow. The key stays on the server.
2. **Validate.** The answer is checked against the same schema with Zod. If a model is busy, too slow or sends something unusable, the next of three free models is asked.
3. **Verify.** `server/recommend.ts` looks up every film on OMDb. A film is kept only if its title matches, along with its year or director.
4. **Enforce.** Limits such as "under 100 minutes" or "from the 90s" are checked against OMDb's facts, not left to the AI. Films already suggested are removed.

Everything shown about a film comes from OMDb. Only the reason is written by AI, and the page says so.

**Why Gemini and not Claude:** the Claude API has no free plan. Only `server/gemini.ts` knows about Gemini, so another provider can replace it there.

**Privacy and limits of the free plan**

- Google may review what visitors type and use it to improve its products. The page says this beside the text box. Titles of favourites are sent only when a visitor ticks a box, which is off at first.
- Google doesn't allow the free plan for people in the European Economic Area, Switzerland or the United Kingdom, or in sites for under-18s. The endpoint refuses requests from those countries, using the country header Vercel adds.
- The best model allows five requests a minute, shared by all visitors, and Google's free models are sometimes busy. One visitor can ask six times a minute. That count is kept in memory by each running copy of the server, so it is a brake and not a guarantee.
- Each question also uses roughly 9 to 18 of OMDb's 1,000 daily requests, unless the films are already cached.

## Accounts

Visitors can create an account, sign in, reset their password and sign out. They stay signed in after closing the browser. Favourites and the account page need an account. Everything else works without one.

**With your own Firebase project:**

1. Create a project in the [Firebase console](https://console.firebase.google.com).
2. Under Authentication, turn on the Email/Password sign-in method.
3. Under Project settings, add a web app and copy its `apiKey`, `authDomain`, `projectId` and `appId` into the `VITE_FIREBASE_` lines of `.env.local`.
4. Under Databases & Storage, create a Firestore database in production mode.
5. Open its Rules tab, replace everything with the contents of `firestore.rules` and publish.
6. Restart the server.

**Without a Firebase project:** run `npm run emulator` and, in a second terminal, `npm run dev:emulator`. Accounts and favourites made this way exist only on your computer and disappear when the emulator stops. This needs [Java 25 or newer](https://adoptium.net). Password reset links are printed in the emulator's terminal instead of being emailed.

On Windows, the emulator may stop with "Unable to establish loopback connection" in `firestore-debug.log`. Java then needs another folder for its temporary files. Set it before starting the emulator, using a short path that exists:

```powershell
$env:JAVA_TOOL_OPTIONS = '-Djdk.net.unixdomain.tmpdir=C:\some\short\folder'
```

Only `src/services/auth/firebaseAuth.ts` and `src/services/favourites/firestoreFavourites.ts` know about Firebase. They are downloaded separately, after the page.

## Favourites

Each favourite is one Firestore document at `users/{user}/favourites/{film}`. It holds a copy of what a film card shows, so opening the list costs no OMDb lookups. `firestore.rules` lets people reach only their own favourites and refuses anything that isn't shaped like a film. `npm run test:rules` checks those rules in the emulator.

## Design system

Colours, type and motion are defined as tokens in `src/styles/index.css` and `src/utils/motion.ts`. While the development server is running, open `/design` to see every shared component. That page is left out of production builds.
