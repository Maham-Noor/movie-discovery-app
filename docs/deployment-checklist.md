# Deployment checklist

Completed on 24 December 2026 for https://movie-discovery-app-kappa-tawny.vercel.app.

A ticked box was checked. An empty box is not finished, and says why.

## Configuration and secrets

- [x] **Environment:** all seven variables are set in Vercel. `.env.example` lists them without values.
- [x] **Secrets:** the OMDb and Gemini keys exist only on the server. The published files and the whole Git history were searched for both keys, and neither was found.
- [x] **Production build:** `npm run build` passes, and Vercel builds every push to `main`.
- [x] **Routing:** direct links and reloads work on every page. Unknown pages and unknown API addresses give a proper "not found".

## Features

- [x] **OMDb:** search, film pages and collections work on the live site. Repeated requests come from the cache.
- [x] **Gemini:** suggestions work on the live site. It was busy for two of six test questions, and the visitor is then told to try again.
- [ ] **Country block for the AI:** covered by tests, but not tried from a blocked country.
- [x] **Accounts:** registering and signing in were tried on the live site with a real account.
- [x] **Firestore security:** `firestore.rules` is published, and 14 tests check that people reach only their own favourites.
- [x] **Error states:** loading, empty results, lost connection, busy services and crashed pages each have their own message.

## Quality

- [x] **Tests:** 164 unit and component tests, 14 rules tests, 53 browser tests and the account journey pass. Statement coverage is 92.8%.
- [x] **Responsive:** tested at 320 px, phone and desktop sizes, without sideways scrolling.
- [x] **Accessibility audit:** axe finds no violations on any page.
- [ ] **Screen reader:** not tested yet.
- [x] **Lighthouse, desktop:** 98 to 100 for performance.
- [x] **Lighthouse, mobile:** home 96, film page 89 and Ask AI 98, each the middle of five runs. The target is 85.

## Running the site

- [x] **Production verification:** search, film pages, reloading, favourites and AI suggestions were tried on the live site, at desktop and phone sizes.
- [x] **Monitoring:** Sentry accepted a test error sent from the live site.
- [x] **Automatic publishing:** a push to `main` updated the live site.
- [x] **Rollback:** the steps are written down below.
- [ ] **Rollback practice:** nobody has done a real rollback yet.

**Signed off by:** Maham Noor, 24 December 2026. The three open boxes are known and accepted for this release.

## How the app fails safely

| What goes wrong | What the visitor sees |
| --- | --- |
| OMDb is down or its daily limit is reached | A message with a retry button. Films already in the cache still open. |
| One home page row can't load | A message in that row. The rest of the page works. |
| All three AI models are busy | A message to try again. Search and browsing still work. |
| The AI invents a film or ignores a limit | Nothing. That film is removed before the answer is shown. |
| A favourite can't be saved | The heart changes back, with a message. |
| Firebase is down | Films can still be searched and opened, without an account. |
| A poster is missing | The film's title in its place. |
| A page crashes | A message with a reload button. The menu still works, and Sentry gets a report. |

## How to restore the last working version

1. In the Vercel project, choose **Instant Rollback** on the production deployment and confirm.
2. Undo the faulty commit with `git revert <commit>` and push it.
3. When the fix is built, promote that deployment in Vercel. This also turns automatic publishing back on.

The [README](../README.md#if-a-release-breaks-the-site) explains the details.
