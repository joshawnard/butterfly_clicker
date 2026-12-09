# Butterfly Garden Clicker

React 19 + TypeScript, built with [Vite](https://vite.dev) and tested with [Vitest](https://vitest.dev).

Requires Node 22.12+ (pinned to Node 24 in `.tool-versions` for asdf).

## Scripts

| Command             | What it does                                                |
| ------------------- | ----------------------------------------------------------- |
| `npm run dev`       | Dev server at http://localhost:3000 (`npm start` works too) |
| `npm test`          | Vitest in watch mode (`npx vitest run` for a single run)    |
| `npm run lint`      | ESLint + Prettier checks                                    |
| `npm run typecheck` | TypeScript type check                                       |
| `npm run build`     | Type check, then production build into `dist/`              |
| `npm run preview`   | Serve the production build locally                          |
