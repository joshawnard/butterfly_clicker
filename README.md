# Butterfly Garden Clicker

An incremental game about raising real North American butterflies. Plant host plants, raise caterpillars, release butterflies into your Flower Garden and spend the Nectar they bring in. It starts with backyard regulars like the Common Buckeye and works up, over weeks, to some of the rarest insects on the continent.

**Play it:** https://joshawnard.github.io/butterfly_clicker/

## How to play

1. **Gather** by clicking: gather Nectar, compost fertilizer, fetch water and forage mushrooms. Hand tools (Compost Fork, Yoke and Pails, Forager's Basket, each up to V) make those clicks bigger and add seconds of what your gnomes and wells bring in, so clicking keeps pace with the village.
2. **Unlock a plot** for a species' host plant, buy seeds and **plant** them with fertilizer and water: each new plant costs more of both than the last. Plants also drink water, and rarer plants drink more (each species ×1.15 the one before). Clay Irrigation I–IV and Spring Wells, which draw water with no gnomes and have three upgrades that double them, ease the late-game load.
3. Plants spawn **caterpillars**, which pupate into **chrysalises** (each species' own, based on the real one) and then open into **butterflies**. Every 45 seconds each plot has another chrysalis ready to open, up to three waiting: click one for bonus butterflies (a fifth as many as are hanging) and a few seconds of garden income. In the Wild meadow they hang from the **chrysalis tree**, an oak at the left of the Flower Garden that holds one long bough out over it: each plot's own caterpillar crosses the grass, climbs the trunk, walks out along the bough, pupates and ripens, and its butterfly climbs out when you click. Hold and sweep to open several. The bough grows longer as you open plots. Seven native birds drop in by day and a barred owl by night, and a gray squirrel lives in the hollow; they're only visiting (`src/game/treeLife.ts`). Wasps can't touch chrysalises, and if you're away 10 minutes or more they overwinter, all opening together when you return and setting off a Mass Emergence.
4. **Release** a group of butterflies into the Flower Garden. Each group earns Nectar every second, and each release costs a little more than the last. Every group, even of the commonest species, also adds a small **pollinator bonus** to all garden income. The garden has room for 25 groups to start; groups past its room earn half, so **expand the garden** with the button under it: Meadow Corner, Hedgerow, Wildflower Field and on up to Wild Valley and beyond. Each doubles the room, is always on offer however far you've got, and plants a new strip of ground that makes the garden visibly bigger.
5. Spend Nectar on the next species, more plants, upgrades and buildings.

As the garden grows:

- **Gnome Village**: hire gnomes, house them and give them jobs. They gather water, fertilizer and Nectar, defend against aphids and wasps, and find raw materials.
- **Mushrooms** feed the gnomes. Gather them by clicking or with **Foragers**; every gnome eats 0.2 a second, and each new hire costs Mushrooms too. If the pantry runs dry, gnomes get unhappy at once and, after 30 seconds, start leaving (idle ones first). Baskets and Root Cellars add storage. Grow eight real North American mushroom kinds (Oyster to King Bolete): each boosts Foragers and adds a perk, and appears in the **Mushroom Garden**.
- **The Toadstool Market.** After the village and five species, build a _Trading Post_: a gnome sets up shop under a giant toadstool and trades any resource you've discovered for Nectar. A unit costs half the Nectar you'd earn while your gnomes make one, so buying is a real way out of a shortage. Every 10 minutes the trader posts an **order** (📜) for something you make, paying three minutes of income. Prices drift a little at the same time (🔥 marks the best deal) and react to events: a Rainstorm makes water cheap, a Festival pays more for what you sell. The trader stocks up to half your storage (refilled in 5 minutes), selling pays 40% of the buying price, and the trader's purse holds two minutes of your income (refilled in 10), so selling never replaces your garden. Pick a good from the shelves, then buy or sell it at the counter: type an amount, slide to it or take a share, and see what it comes to before you trade.
- **A garden that fills up.** Every Flower Garden has its own scatter of boulders, with more as it grows, and your butterflies sun themselves on them by day. A few of your upgrades are out among the flowers too, and one changes daily: Puddling Dishes (with butterflies drinking), Amber Lanterns that glow at night, Sun Catchers, Raised Beds, Seedling Pots, a spyglass for Keen Eyes and a well for Deep Wells. Gnomes tend the flowers by day, and fireflies come out at night. Your deity's wonder rises on the horizon as it's built.
- **Deities and wonders.** At 10 species, _Raise a Shrine_ and choose one deity to follow, like a class: Aurelia the Sun Moth (Nectar), Rillwen the Rain Heron (Water), Old Mother Loam (Fertilizer) or Sporrick the Toadstool King (Mushrooms). Each gives a bonus while you follow them, strolls along the Flower Garden's horizon (point at them to see what they do), and brings an event of their own: Aurelia's _Golden Noon_, Rillwen's _Rising Spring_, Loam's _Turning Soil_ or Sporrick's _Midnight Feast_. Assign **Wonder Builders** to raise their wonder: it takes about a day, keeps building offline, and draws its materials from storage as it goes, stalling when they run out. A finished wonder offers a powerful gift. **Devotion** is the endgame: once the wonder stands, make offerings (Nectar, plus a little of your deity's own resource), each dearer than the last, to climb 100 levels from Curious Visitor to Chosen One. Every 10 levels unlocks a strong, rather silly upgrade, like Sporrick's _Spore Karaoke Night_ or Rillwen's _Heron Yoga_, ending with one that doubles garden income. You can renounce a deity for a rising Nectar price, but you lose their bonus, your devotion and the wonder's gift. The finished wonder stays in view.
- **Materials**: every gathering click has a small chance to turn up raw goods (Resin, Worm Castings or Clay), more at a time as your gnomes find more, and gnomes can collect them once you learn how. Each workshop is unlocked by its own craft upgrade (Amber Polishing, Soil Mixing, Pottery) and turns raw goods into Amber, Rich Loam and Terra Cotta Pots. From the Garden band on, species need refined goods as **habitat** before you can unlock them. Upgrades spend both kinds: tools and techniques that speed up gnome work cost raw goods, and garden improvements cost refined ones. So gather faster than your workshops refine, or the raw goods run dry.
- **Garden crafts**: eighteen upgrades from the 8th species on that cost only materials, no Nectar, and three masterworks with twenty levels each, so full stores always have somewhere to go.
- **New Season**: once all twenty plots are open and your deity's wonder stands, you can start the garden again from nothing. You keep your achievements and stats, earn 50% more in the garden for every season, and keep that deity's season reward. Finishing with the same deity again makes their reward grow by half of what it first gave. It's never required. Every wonder you've finished stays on the garden's horizon, deities whose season reward you've earned drop by for a visit (`src/game/deityVisits.ts`), and the Progress and Shrine pages list which wonders and rewards you have.
- **Finding your way around**: on wider screens the top bar shows what you're saving for next, how close it is and how long it'll take, and a picture of what your village has grown into, from an empty glade to an empire. Your Nectar and how fast it's coming in head the left column in the biggest numbers on the page, and stay in view as you scroll, on phones too. The tabs stay in reach as you scroll. The Garden tab counts the plots with a release or a chrysalis ready, and **Release all** releases every ready group at once (in the meadow, a tier at a time, from its sign). Click a band's heading to fold it to a one-line summary. Resource rates show ▲/▼ chips and when each store will be full or empty, and each gnome job says what it does and what one gnome makes.
- **Storage**: each storage building adds a flat amount of room at a fixed price, partly paid in what it stores, so room grows only as fast as your gnomes can fill it. Bigger buildings hold more per unit spent. Use ×10 or Max to build many at once.
- **Species upgrades**: six per species, each doubling its income, unlocked as you release more groups. The last three also need refined goods.
- **Nectar blends**: small +1–2% garden income upgrades, a few with every species from the fifth on, so there's always something to save for between the big ones. _Buy all you can_ clears them in one click. Each is named after a prairie garden plant, with its own pixel sprite.
- **A living garden**: every blend you buy plants its flower along the front of the Flower Garden, and Golden and Aged ones make it glint. Wasps, birds, fairies and rain cross the garden when their events happen, a fairy hovers over any plot she's blessing, and the sky follows the real season (northern hemisphere). All of it is original pixel art in `src/game/*Sprites.ts`, and holds still if your device asks for reduced motion.
- **The golden chrysalis**: once you've released your first group, one hangs on the oak, larger than the rest. It ripens over 20 real hours, all of them counted while you're away, then waits for you. Each gives a random species you've found a golden level, worth +10% income and hatching, and leaves a pinch of gold dust; five pinches level up a species you choose. At level 5 a golden butterfly visits the plot, and at level 10 its sign turns gold. It all carries into new seasons (`src/game/golden.ts`).
- **The Monarch's journey**: the Milkweed plot opens a Journey tab, a map from Canada to Mexico and back. Each leg takes as many waiting Monarchs as releasing a group would, and 2 to 12 real hours, all of them counted while you're away. _Ride the wind_, or _feed along the way_ for twice as long and twice the gifts. Every stop sends a postcard worth +2% garden income for good (twelve in all, and six rare ones worth +3%) and gifts for your stores and plots. It all carries into new seasons. The postcards' facts are real, with a source for each in `src/game/journeyRoute.ts`; the rules are in `src/game/journey.ts`.
- **Day and night**: the garden's day lasts twelve minutes, with a sun and moon crossing the sky, drifting clouds and a coloured sunrise and sunset (`src/game/daynight.ts`). By day, butterflies earn 10% more, and songbirds and wasps are about. At night most of them rest and earn 10% less, but chrysalises hatch 15% faster, plants drink 25% less, foragers find 25% more and fairies come more often. Time away counts as an average of the two.
- **A village that grows**: the Village tab draws your village from above, with huts around a green, workshops and stores filling in around them, and your mushrooms in the woods (`src/game/village.ts`). The first three of each building appear one for one, then more slowly. Buildings are small cube models drawn in one light (`src/game/isoSprites.ts`).
- **Two garden looks**: the Garden tab opens as the **Wild meadow** (`src/meadow.css`), with the Flower Garden running into the plots, where every plot is a bed with one sprite for each plant in it, and each tier of species has its own fenced patch of land with its name along the top. Settings can switch it to a card for each plot instead. Butterflies gather over a bed as its next group fills. Click a bed to bring it up close at the foot of the screen, where you buy and plant.
- **Pixel menus**: framed windows, parchment and wood in the light theme and midnight blue in the dark one (`src/menu.css`). Settings has a choice of fonts, linked from Google Fonts: the device's own (the default), Nunito, Atkinson Hyperlegible, Fredoka or a pixel pair.
- **Village upgrades** come back as II, III and IV later in the game, for steeply more refined goods.
- **Rare sightings**: every few minutes a shimmering butterfly appears somewhere on the screen. Click it in time for a windfall, ×7 income for 77 seconds, or ×777 click power for 13 seconds.
- **Achievements** each add a little garden income. The **Field Guide** collects facts about every species you find.
- **Random events**: rainstorms, leaf falls, mushroom flushes and magpies bring windfalls that grow with your village, and festivals and nectar flows bring Nectar. Songbirds plant seeds, and **fairies** bless a plot with a flock of butterflies, ×3 hatching or ×3 income. Once the village opens, pests hurt. **Aphids** kill about 30% of the plants on two plots, and **wasp raids** kill most caterpillars and eat butterflies you haven't released. Pests come about every half hour. Gardeners (1 per planted plot) and Guardians (1 per 2 planted plots) turn away half of them outright and stop up to 90% of the damage from the rest.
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

The Gather panel has **Dev tools** for testing (dev builds only): free resources, skipping or speeding up time, firing any event on any plot, bringing out rare sightings with a chosen reward, and jumping ahead with plots, plants, butterflies and upgrades.

### Saves

Saves carry a version (`SAVE_VERSION` in `src/game/state.ts`). When the format changes, add a migration step in `src/game/save.ts` and a test in `src/game/save.test.ts`. Version 1 saves (four plots) migrate by host plant: the old cottonwood plot becomes black cherry.

## Deployment

Every push to `master` runs `.github/workflows/deploy.yml`: it lints, tests, builds and publishes `dist` to GitHub Pages. You can also start it by hand from the Actions tab. Builds use the base path `/butterfly_clicker/` (see `vite.config.ts`); `npm run preview` serves the build at the same path.
