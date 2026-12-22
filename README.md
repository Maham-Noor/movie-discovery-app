# Movie Discovery App

A cinematic movie discovery application with AI-assisted recommendations, built with React and TypeScript.

> **Status: in development.** This README describes only what exists today and grows with each milestone.

## Run it locally

Requires Node.js 22 or newer.

```bash
npm install
npm run dev
```

Film data needs a free [OMDb API key](https://www.omdbapi.com/apikey.aspx). Copy `.env.example` to `.env.local`, paste the key after `OMDB_API_KEY=` and restart the server. The other values are for later milestones.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Check code quality and accessibility rules |
| `npm test` | Run the tests once |
| `npm run test:coverage` | Run the tests and report coverage |

## Film data

The browser never talks to OMDb directly. It calls the functions in `/api`, which add the secret key, check the reply with Zod and return tidy data. Answers are cached for a day, on the server and at the CDN, to protect OMDb's daily request limit.

| Endpoint | Returns |
| --- | --- |
| `GET /api/search?title=alien&page=1` | One page of matching films |
| `GET /api/movie?id=tt0041959` | Everything about one film |
| `GET /api/movies?ids=tt0078748,tt0041959` | Up to 12 films with ratings and genres |

OMDb refuses to list matches for very short titles, so searches such as "Up" fall back to an exact title lookup.

OMDb has no popular or trending lists, so collections are chosen by hand in `src/models/collections.ts` and `src/models/genres.ts`. Rows on the home page load only when they are scrolled near.

## Design system

Colours, type and motion are defined as tokens in `src/styles/index.css` and `src/utils/motion.ts`. While the development server is running, open `/design` to see every shared component. That page is left out of production builds.
