# Butterfly Garden Clicker

An incremental game about raising real North American butterflies. Plant host plants, raise caterpillars, release butterflies into your Flower Garden and spend the Crystalis they bring in. It starts with backyard regulars like the Cabbage White and works up, over weeks, to some of the rarest insects on the continent.

**Play it:** https://joshawnard.github.io/butterfly_clicker/

## How to play

1. **Gather** by clicking: mine Crystalis, compost fertilizer, fetch water and forage mushrooms.
2. **Unlock a plot** for a species' host plant, buy seeds and **plant** them with fertilizer. Plants drink water, and rarer plants drink more (each species ×1.1 the one before). Clay Irrigation I–IV and Spring Wells, which draw water with no gnomes, ease the late-game load.
3. Plants spawn **caterpillars**, which hatch into **butterflies**.
4. **Release** a group of butterflies into the Flower Garden. Each group earns Crystalis every second, and each release costs a little more than the last. Every group, even of the commonest species, also adds a small **pollinator bonus** to all garden income.
5. Spend Crystalis on the next species, more plants, upgrades and buildings.

As the garden grows:

- **Gnome Village**: hire gnomes, house them and give them jobs. They gather water, fertilizer and Crystalis, defend against aphids and wasps, and find raw materials.
- **Mushrooms** feed the gnomes. Gather them by clicking or with **Foragers**; every gnome eats 0.2 a second, and each new hire costs Mushrooms too. If the pantry runs dry, gnomes get unhappy at once and, after 30 seconds, start leaving (idle ones first). Baskets and Root Cellars add storage. Grow eight real North American mushroom kinds (Oyster to King Bolete): each boosts Foragers and adds a perk, and appears in the **Mushroom Garden**.
- **Deities and wonders.** At 10 species, *Raise a Shrine* and choose one deity to follow, like a class: Aurelia the Sun Moth (Crystalis), Rillwen the Rain Heron (Water), Old Mother Loam (Fertilizer) or Sporrick the Toadstool King (Mushrooms). Each gives a blessing while you follow them. Assign **Wonder Builders** to raise their wonder: it takes about a day, keeps building offline, and draws its materials from storage as it goes, stalling when they run out. A finished wonder offers a powerful gift. You can renounce a deity for a rising Crystalis price, but you lose the blessing, the wonder and its gift.
- **Materials**: every mine click has a small chance to turn up a raw good (Geodes, Worm Castings or Clay), and gnomes can collect them once you learn how. Each workshop is unlocked by its own craft upgrade (Gem Cutting, Soil Mixing, Pottery) and turns raw goods into Prisms, Rich Loam and Clay Pots. From the Garden band on, species need these as **habitat** before you can unlock them, and they pay for bigger homes, extra storage and the later upgrades.
- **Storage**: caps grow in small steps while each storage building costs more than the last, so storage stays a choice all game.
- **Species upgrades**: six per species, each doubling its income, unlocked as you release more groups. The last three also need refined goods.
- **Village upgrades** come back as II, III and IV later in the game, for steeply more refined goods.
- **Rare sightings**: every few minutes a shimmering butterfly crosses the garden. Click it in time for a windfall, ×7 income for 77 seconds, or ×777 click power for 13 seconds.
- **Achievements** each add a little garden income. The **Field Guide** collects facts about every species you find.
- **Random events**: rainstorms, festivals and crystal veins help; once the village opens, pests hurt. **Aphids** kill about 30% of the plants on two plots, and **wasp raids** kill most caterpillars and eat butterflies you haven't released. Gardeners (about 1 per planted plot) and Guardians (about 1 per 2 planted plots) stop up to 90% of the damage.
- **Caterpillars** settle about two-thirds full, where spawning meets hatching: spawning bonuses raise output until a plot fills, then hatching and cap bonuses do. Bonuses to a workshop also speed up finding the raw goods it uses, so its supply keeps up.
- **Offline progress**: up to 8 hours while you're away (no events or sightings).

Progress saves to your browser every 10 seconds. Settings has export, import, hard reset, number format and a text-size option.

## Development

React 19 + TypeScript, built with [Vite](https://vite.dev) and tested with [Vitest](https://vitest.dev).

Requires Node 22.12+ (pinned to Node 24 in `.tool-versions` for asdf).

```bash
npm install
```

```bash
npm run dev
```

### Scripts

| Command             | What it does                                                            |
| ------------------- | ----------------------------------------------------------------------- |
| `npm run dev`       | Dev server at http://localhost:3000 (`npm start` works too)             |
| `npm test`          | Vitest in watch mode (`npx vitest run` for a single run)                |
| `npm run coverage`  | Single test run with a coverage report (70% overall, 90% on `src/game`) |
| `npm run lint`      | ESLint + Prettier checks                                                |
| `npm run typecheck` | TypeScript type check                                                   |
| `npm run build`     | Type check, then production build into `dist/`                          |
| `npm run preview`   | Serve the production build locally                                      |

The Gather panel has **Dev tools** for testing: free resources, materials, and skipping 10 minutes or an hour.

### Saves

Saves carry a version (`SAVE_VERSION` in `src/game/state.ts`). When the format changes, add a migration step in `src/game/save.ts` and a test in `src/game/save.test.ts`. Version 1 saves (four plots) migrate by host plant: the old cottonwood plot becomes black cherry.

## Deployment

Every push to `master` runs `.github/workflows/deploy.yml`: it lints, tests, builds and publishes `dist` to GitHub Pages. You can also start it by hand from the Actions tab. Builds use the base path `/butterfly_clicker/` (see `vite.config.ts`); `npm run preview` serves the build at the same path.
