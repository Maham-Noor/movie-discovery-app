# Movie Discovery App

A cinematic movie discovery application with AI-assisted recommendations, built with React and TypeScript.

**Live site:** https://movie-discovery-app-kappa-tawny.vercel.app

> **Status: in development.** This README describes only what exists today and grows with each milestone.

## Run it locally

Requires Node.js 24, the version the live site uses too.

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
| `npm run test:e2e` | Try the built site in a real browser, on desktop and phone sizes (needs Google Chrome) |
| `npm run test:e2e:accounts` | Do the same for accounts and favourites, on local test accounts (needs Chrome and Java 25 or newer) |
| `npm run lighthouse` | Measure speed, accessibility, best practices and SEO (needs Chrome) |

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

## Testing

| Kind | What it covers | Result on 24 December 2026 |
| --- | --- | --- |
| Unit and component tests | Pages, components, view models and server functions, with made-up answers | 164 pass |
| Security rules | Who may read and write favourites | 14 pass |
| Browser tests | Search to film page, AI suggestions, keyboard only, phone menu, no sideways scrolling at 320 px, accessibility, error reports | 53 pass, 3 skipped because they suit only one screen size |
| Account journey | Register, save a film, share favourites with the AI, sign out, sign in again | 1 passes |

The unit and component tests cover 92.8% of statements, 90.8% of branches, 91.0% of functions and 94.3% of lines. The files that talk to Firebase are replaced by stand-ins there, so only the account journey exercises them.

Browser tests answer `/api` requests themselves, so they use up no OMDb or Gemini requests. They don't prove that those two services work.

These tests also uncovered a bug: tapping a heart right after a page loaded sent signed-in visitors to the sign-in page, and the film wasn't saved. The tap is now remembered until the app knows who is signed in.

## Accessibility

The target is WCAG 2.1 AA. Axe finds no violations on any page, on desktop and phone sizes, including loading states, errors, open menus and AI suggestions. Checks like these find only part of all problems, and nobody has tested the site with a screen reader yet.

Found and fixed along the way:

- **Skipped heading level.** Film titles on the favourites page came straight after the page title, two levels down. The film count between them is now a heading.
- **Answers off screen.** After an AI question, a smooth scroll could still be running when a quick answer arrived, leaving the new heading out of view. The page now jumps there at once.

Axe can't judge text over pictures and gradients, so that contrast was measured from the pixels, with real posters. The lowest was 7.46:1, and 4.5:1 is needed.

## Speed

Lighthouse 13 on the live site, 24 December 2026. Mobile scores are the middle of three runs on a simulated slow phone, with the lowest and highest in brackets. Desktop scores are one run each.

| Page | Performance, mobile | Performance, desktop | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- |
| Home | 88 (83–90) | 98 | 100 | 100 | 100 |
| Film | 84 (80–90) | 97 | 100 | 100 | 100 |
| Ask AI | 96 (93–97) | 100 | 100 | 100 | 100 |

The project's minimum is 85, so the film page is just below it on mobile. The scores also depend on the computer that measures: this laptop was slow and its speed varied between runs.

To see whether the changes below helped, the old and new versions were measured in turns on the laptop, three times each. These are the middle values on mobile:

| Page | Version | Performance | Blocked time | Largest item shown |
| --- | --- | --- | --- | --- |
| Home | Before | 77 | 1,076 ms | 0.8 s |
| Home | After | 82 | 724 ms | 0.8 s |
| Film | Before | 71 | 907 ms | 3.4 s |
| Film | After | 86 | 377 ms | 2.9 s |

What changed:

- The font is requested early, so the browser lays out the text once instead of twice.
- Loading placeholders share one pulse per group. Before, dozens of separate animations ran at once.
- Rows further down the home page are laid out only when they are nearly on screen.
- The Ask AI and favourites pages, and the animation code only favourites needs, are downloaded separately. The main script shrank from 156 kB to 137 kB (compressed).
- A missing `robots.txt` was added, which raised SEO from 91–92 to 100.

To measure another address, run `npm run lighthouse -- https://example.com`.

## Deployment

The site runs on Vercel's free Hobby plan. Every push to `main` builds and publishes it. `vercel.json` holds the hosting settings, and the functions in `/api` run on Vercel's servers.

**To set it up from scratch:**

1. On [vercel.com/new](https://vercel.com/new), sign in with GitHub and import the repository.
2. Under Environment Variables, import `.env.local`. Mark `OMDB_API_KEY` and `GEMINI_API_KEY` as secret.
3. Deploy. Changing a variable later has no effect until you redeploy.

Vercel builds the functions with the options in the main `tsconfig.json` and ignores the files it refers to. Don't remove its `compilerOptions`: without them every function crashes, even though the build succeeds.

**Before pushing to `main`:** run `npm run lint`, `npm test`, `npm run build` and `npm run test:e2e`.

**After each deployment:** open the live site, search for a film, open it, reload that page and ask the AI for ideas.

### If a release breaks the site

1. In the Vercel project, choose **Instant Rollback** on the production deployment and confirm. The free plan can go back only to the version just before.
2. Undo the faulty commit with `git revert <commit>` and push it. This keeps the history intact.
3. After a rollback, Vercel stops publishing new pushes by itself. Once the fix is built, promote that deployment in Vercel to publish it and turn automatic publishing back on.

A rollback doesn't change Firestore data or its rules. Those are published separately, in the Firebase console.

Function logs are in the Vercel project under Logs. The free plan keeps them for one hour.

## Error tracking

When something unexpected breaks for a visitor, a report goes to [Sentry](https://sentry.io), whose free plan covers 5,000 errors a month and sends email alerts. Reported are crashed pages, script errors nothing else catches, failing film and AI requests, and favourites refused by the security rules. Normal situations, such as a wrong password or a busy AI, are not.

- **No cost for normal visits.** `src/services/monitoring/reportError.ts` is tiny. Sentry's own code (21 kB compressed) is downloaded only when there is something to report.
- **Private.** A report holds the error, the page and the browser. It leaves out names, emails and search words, and asks Sentry not to work out the visitor's IP address. The footer tells visitors about it.
- **Limited.** The same problem is sent once per visit, and at most ten in total.
- **What it misses.** Ad blockers may stop reports, and so does a lost connection. For failures on the server, a report names only the endpoint. The cause is in Vercel's logs for one hour.

**To turn it on:** create a free Sentry account and a Browser JavaScript project, and copy its DSN. In Vercel, add it as `VITE_SENTRY_DSN` for Production, then redeploy. Without it, nothing is sent. Leave it empty in `.env.local`, so your own experiments aren't reported.

## Design system

Colours, type and motion are defined as tokens in `src/styles/index.css` and `src/utils/motion.ts`. While the development server is running, open `/design` to see every shared component. That page is left out of production builds.
