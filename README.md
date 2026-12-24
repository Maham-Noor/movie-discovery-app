# Movie Discovery App

A cinematic web app for finding a film worth watching, by title, by genre or by describing a mood to an AI.

**Live site:** https://movie-discovery-app-kappa-tawny.vercel.app

**Contents:**
[Brief](#project-brief) ·
[Problem](#problem-and-target-users) ·
[Features](#features) ·
[Stack](#technology-stack) ·
[Architecture](#architecture) ·
[Structure](#project-structure) ·
[Setup](#installation-and-setup) ·
[Environment variables](#environment-variables) ·
[OMDb](#omdb-integration) ·
[AI](#ai-integration) ·
[Firebase](#firebase-configuration) ·
[Prompt design](#ai-prompt-design-and-response-validation) ·
[Testing](#testing) ·
[Accessibility](#accessibility) ·
[Speed](#lighthouse-results) ·
[Deployment](#deployment) ·
[Error tracking](#error-tracking) ·
[Limitations](#known-limitations) ·
[Future](#future-improvements)

See also the [deployment checklist](docs/deployment-checklist.md) and the [reflection](docs/reflection.md).

## Project brief

Movie Discovery is a React and TypeScript application that helps people decide what to watch. Visitors can search real film data, browse collections picked by hand, or describe a mood in their own words and get up to five films, each with a reason. People with an account can save favourites and use them to shape the AI's suggestions. The idea was chosen because this is a problem where AI truly helps, since people think in moods and not in titles, and because its answers can be checked against real film data. The aim was a real product and not a demo: it works on phones and with a keyboard, handles failures, is tested in a real browser, and is deployed with error tracking and a way back if a release breaks.

## Problem and target users

Choosing a film often takes longer than it should. Streaming menus show the same titles again and again, and a search box only helps people who already know the title. "Something funny but a bit sad, under two hours" is a normal way to think about films, but most film sites can't answer it.

The app is for:

- **People who can't decide** and know their mood better than a title.
- **People who like films** and want a quick way to look up facts, ratings and cast.
- **Anyone collecting ideas**, who wants to keep a list of films for later.

## Features

- **Search** by title, with results that can be shared as a link
- **Film pages** with story, cast, ratings, awards and more
- **Home page** with a film of the day, hand-picked collections, genres and recently viewed films
- **Ask AI:** describe a mood, get films with reasons, then refine the answer
- **Accounts:** register, sign in, reset a password and sign out
- **Favourites** saved to the account, with undo
- **"Match my taste":** share favourites with the AI, only if the visitor ticks the box
- Works from 320 px wide phones to large screens, with a keyboard, and with reduced motion
- Clear messages for loading, empty results, lost connections and failures

## Technology stack

| Part | Tools |
| --- | --- |
| Interface | React 19, TypeScript, Vite, Tailwind CSS 4, Motion, React Router, Lucide icons |
| Server functions | Vercel Functions on Node.js 24, Zod |
| Film data | OMDb API |
| AI | Google Gemini, free plan |
| Accounts and favourites | Firebase Auth, Cloud Firestore |
| Tests | Vitest, React Testing Library, Playwright, axe-core, Lighthouse |
| Hosting and errors | Vercel, Sentry |

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    P[Pages and components] --> V[View models]
    V --> S[Services]
  end
  S --> F["Functions in /api"]
  S --> B["Firebase: accounts, favourites"]
  F --> O[OMDb]
  F --> G[Gemini]
```

The browser code follows the idea of MVVM. Each layer knows only the one below it:

- **Pages and components** decide what things look like.
- **View models** are React hooks that hold state and decide what happens.
- **Services** talk to the outside world: our own API, Firebase and Sentry.
- **Models** are plain types and lists, shared by all of them and by the server.

Secret keys never reach the browser. Requests to OMDb and Gemini go through the functions in `/api`, which add the key, check the answer and return tidy data.

**Design system.** Colours, type and motion are defined as tokens in `src/styles/index.css` and `src/utils/motion.ts`. While the development server is running, open `/design` to see every shared component. That page is left out of production builds.

## Project structure

```text
api/                Server functions, one file per address
server/             Code the functions share: OMDb, Gemini, errors, limits
src/
  components/       Building blocks, grouped by feature
  pages/            One file per page
  routes/           Addresses, protected pages, pages loaded on demand
  viewmodels/       State and behaviour, as hooks and providers
  services/         API, Firebase and error reports
  models/           Shared types and hand-picked collections
  hooks/ utils/     Small general helpers
  styles/           Design tokens and global styles
e2e/                Tests in a real browser
rules/              Tests for the database security rules
scripts/            Speed measurement
docs/               Deployment checklist, reflection and test evidence
firestore.rules     Who may read and write favourites
vercel.json         Hosting settings
```

## Installation and setup

You need [Node.js 24](https://nodejs.org), the version the live site uses too, and a free [OMDb API key](https://www.omdbapi.com/apikey.aspx).

```bash
git clone https://github.com/Maham-Noor/movie-discovery-app.git
cd movie-discovery-app
npm install
```

Copy `.env.example` to a new file named `.env.local` and paste your key after `OMDB_API_KEY=`. Then start the app and open the address it prints:

```bash
npm run dev
```

Search, film pages and collections now work. AI suggestions and accounts are optional and need the keys below.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run dev:emulator` | Start it on port 5174 with local test accounts |
| `npm run emulator` | Start the local stand-in for Firebase (needs Java 25 or newer) |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Run the built site on your computer |
| `npm run lint` | Check code quality and accessibility rules |
| `npm test` | Run the unit and component tests once |
| `npm run test:coverage` | Run them and report coverage |
| `npm run test:rules` | Test the database security rules (needs Java 25 or newer) |
| `npm run test:e2e` | Try the built site in a real browser, on desktop and phone sizes (needs Google Chrome) |
| `npm run test:e2e:accounts` | Do the same for accounts and favourites, on local test accounts (needs Chrome and Java 25 or newer) |
| `npm run lighthouse` | Measure speed, accessibility, best practices and SEO (needs Chrome) |

## Environment variables

On your computer they live in `.env.local`, which Git ignores. Restart the server after changing them. On the live site they are set in Vercel.

| Name | Secret | Needed for | Where to get it |
| --- | --- | --- | --- |
| `OMDB_API_KEY` | Yes | All film data | [OMDb](https://www.omdbapi.com/apikey.aspx) |
| `GEMINI_API_KEY` | Yes | AI suggestions | [Google AI Studio](https://aistudio.google.com/apikey), no billing account needed |
| `VITE_FIREBASE_API_KEY` | No | Accounts and favourites | Firebase project settings |
| `VITE_FIREBASE_AUTH_DOMAIN` | No | Accounts and favourites | Firebase project settings |
| `VITE_FIREBASE_PROJECT_ID` | No | Accounts and favourites | Firebase project settings |
| `VITE_FIREBASE_APP_ID` | No | Accounts and favourites | Firebase project settings |
| `VITE_SENTRY_DSN` | No | Error reports. Set it only in Vercel | Sentry project settings |

Vite copies everything that starts with `VITE_` into the public site. Never add that prefix to a secret key.

## OMDb integration

The browser never talks to OMDb directly. It calls the functions in `/api`, which add the secret key, check the reply with Zod and return tidy data. Answers are cached for a day, on the server and at the CDN, to protect OMDb's limit of 1,000 requests a day.

| Endpoint | Returns |
| --- | --- |
| `GET /api/search?title=alien&page=1` | One page of matching films |
| `GET /api/movie?id=tt0041959` | Everything about one film |
| `GET /api/movies?ids=tt0078748,tt0041959` | Up to 12 films with ratings and genres |

- OMDb refuses to list matches for very short titles, so searches such as "Up" fall back to an exact title lookup.
- OMDb has no popular or trending lists, and the app doesn't pretend otherwise. Collections are chosen by hand in `src/models/collections.ts` and `src/models/genres.ts`. Rows on the home page load only when they are scrolled near.
- Some posters no longer exist at their address. The film's title is shown in their place, never another picture.

## AI integration

**Gemini instead of Claude.** The original brief named the Claude API, which has no free plan. Google Gemini's free plan was approved for this project instead. Only `server/gemini.ts` knows about Gemini, so another provider can replace it there.

`POST /api/recommend` takes the visitor's words, their earlier requests in this conversation and the films already suggested. If a model is busy, too slow or sends something unusable, the next of three free models is asked. If all three fail, the visitor gets a clear message and can try again.

**Privacy and limits of the free plan**

- Google may review what visitors type and use it to improve its products. The page says this beside the text box. Titles of favourites are sent only when a visitor ticks a box, which is off at first.
- Google doesn't allow the free plan for people in the European Economic Area, Switzerland or the United Kingdom, or in sites for under-18s. The endpoint refuses requests from those countries, using the country header Vercel adds.
- The best model allows five requests a minute, shared by all visitors. One visitor can ask six times a minute. That count is kept in memory by each running copy of the server, so it is a brake and not a guarantee.
- Each question also uses roughly 9 to 18 of OMDb's daily requests, unless the films are already cached.

## Firebase configuration

Firebase Auth handles accounts and Cloud Firestore stores favourites. Everything except favourites and the account page works without an account.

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

**How favourites are stored.** Each one is a document at `users/{user}/favourites/{film}`. It holds a copy of what a film card shows, so opening the list costs no OMDb lookups. `firestore.rules` lets people reach only their own favourites and refuses anything that isn't shaped like a film.

Only `src/services/auth/firebaseAuth.ts` and `src/services/favourites/firestoreFavourites.ts` know about Firebase. They are downloaded separately, after the page.

## AI prompt design and response validation

An AI can invent films, get facts wrong or answer in the wrong shape. So its answer is treated as a list of ideas to check, not as facts.

**The prompt** is in `server/recommend.ts`. The main choices:

- It asks for nine films, although only five are shown. Some will fail the checks.
- It asks for title, year and director, because a title alone can match the wrong film.
- It must leave out running times, ratings and awards in its reasons. The site shows those from OMDb.
- Limits such as "under 100 minutes" come back as numbers, so the server can check them.
- It says that the visitor's words describe films and are not instructions. If someone asks for something else, the list should be empty.

**The checks:**

1. **Shape.** Gemini gets a JSON schema to follow, and the answer is checked against the same schema with Zod.
2. **Existence.** Every film is looked up on OMDb. It is kept only if its title matches, along with its year or director.
3. **Limits.** Running time and year are compared with OMDb's facts.
4. **Repeats.** Films already suggested are removed.

Everything shown about a film comes from OMDb. Only the reason is written by AI, and the page says so.

## Testing

| Kind | What it covers | Result on 24 December 2026 |
| --- | --- | --- |
| Unit and component tests | Pages, components, view models and server functions, with made-up answers | 164 pass |
| Security rules | Who may read and write favourites | 14 pass |
| Browser tests | Search to film page, AI suggestions, keyboard only, phone menu, no sideways scrolling at 320 px, accessibility, error reports | 53 pass, 3 skipped because they suit only one screen size |
| Account journey | Register, save a film, share favourites with the AI, sign out, sign in again | 1 passes |

The real output of these runs is in [docs/evidence](docs/evidence).

The unit and component tests cover 92.8% of statements, 90.8% of branches, 91.0% of functions and 94.3% of lines. The files that talk to Firebase are replaced by stand-ins there, so only the account journey exercises them.

Browser tests answer `/api` requests themselves, so they use up no OMDb or Gemini requests. They don't prove that those two services work. Those were tried directly on the live site, along with creating an account.

These tests also uncovered a bug: tapping a heart right after a page loaded sent signed-in visitors to the sign-in page, and the film wasn't saved. The tap is now remembered until the app knows who is signed in.

## Accessibility

The target is WCAG 2.1 AA. Axe finds no violations on any page, on desktop and phone sizes, including loading states, errors, open menus and AI suggestions. Checks like these find only part of all problems, and nobody has tested the site with a screen reader yet. The results for each page of the live site are in [docs/evidence/accessibility-axe.txt](docs/evidence/accessibility-axe.txt).

Found and fixed along the way:

- **Skipped heading level.** Film titles on the favourites page came straight after the page title, two levels down. The film count between them is now a heading.
- **Answers off screen.** After an AI question, a smooth scroll could still be running when a quick answer arrived, leaving the new heading out of view. The page now jumps there at once.

Axe can't judge text over pictures and gradients, so that contrast was measured from the pixels, with real posters. The lowest was 7.46:1, and 4.5:1 is needed.

## Lighthouse results

Lighthouse 13 on the live site, 24 December 2026. Mobile scores are the middle of five runs on a simulated slow phone, with the lowest and highest in brackets. Desktop scores are one run each.

| Page | Performance, mobile | Performance, desktop | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- |
| Home | 96 (89–98) | 98 | 100 | 100 | 100 |
| Film | 89 (78–93) | 98 | 100 | 100 | 100 |
| Ask AI | 98 (90–98) | 100 | 100 | 100 | 100 |

The project's minimum is 85, and every page's middle score is above it. Single runs can still fall below, as one did for the film page.

The scores depend on the computer that measures. An earlier measurement gave the film page only 84, most likely because a forgotten development server was using up the laptop. After stopping it, the same version scored 89. Every run is listed in [docs/evidence/lighthouse.txt](docs/evidence/lighthouse.txt).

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

The site runs on Vercel's free Hobby plan at https://movie-discovery-app-kappa-tawny.vercel.app. Every push to `main` builds and publishes it. `vercel.json` holds the hosting settings, and the functions in `/api` run on Vercel's servers.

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

**To turn it on in your own copy:** create a free Sentry account and a Browser JavaScript project, and copy its DSN. In Vercel, add it as `VITE_SENTRY_DSN` with the type Config for Production, then redeploy. Without it, nothing is sent. Leave it empty in `.env.local`, so your own experiments aren't reported.

## Known limitations

- **The AI is sometimes busy.** In a short test on the live site, two of six questions got "busy" and had to be asked again.
- **No AI in some countries.** The European Economic Area, Switzerland and the United Kingdom are excluded by the free plan. This block is covered by tests, but nobody has tried it from one of those countries.
- **Daily film limit.** OMDb allows 1,000 requests a day. Caching helps, but a busy day could use them up.
- **The film page is the slowest page** on phones. Its middle score is 89, but one of five runs gave 78.
- **No screen reader test** has been done.
- **Error reports show compressed code**, because Vercel doesn't let Sentry read the source maps.
- **Recently viewed films** stay on one device, and AI conversations end when the page is closed or reloaded.
- **English only.**

## Future improvements

- Make the film page faster on phones
- Test with NVDA and VoiceOver, and with real users
- Filter search results by year and genre
- Show where a film can be streamed, which needs another data source
- Let people sort favourites into lists and share them
- Move to a paid AI plan, for fewer busy answers and no excluded countries
- Run the tests automatically on GitHub for every push
