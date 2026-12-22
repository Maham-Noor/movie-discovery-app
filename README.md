# Movie Discovery App

A cinematic movie discovery application with AI-assisted recommendations, built with React and TypeScript.

> **Status: in development.** This README describes only what exists today and grows with each milestone.

## Run it locally

Requires Node.js 22 or newer.

```bash
npm install
npm run dev
```

No API keys are needed yet. `.env.example` lists the ones later milestones will use.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Check code quality and accessibility rules |
| `npm test` | Run the tests once |
| `npm run test:coverage` | Run the tests and report coverage |

## Design system

Colours, type and motion are defined as tokens in `src/styles/index.css` and `src/utils/motion.ts`. While the development server is running, open `/design` to see every shared component. That page is left out of production builds.
