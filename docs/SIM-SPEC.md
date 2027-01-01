# Decidian Management Lab simulation spec (frozen, version 1)

Every simulation is one file in `assets/sims/<id>.js`. The file is the spec. The page is generated from it.

## 1. File header

```js
// @page <id> <folder>/<slug> <Title>
(function () { ... SIMKIT.run({ ... }); })();
```

- `<id>` uses the course prefix: `scm-`, `som-`, `or-`, `bs-`, `me-` and so on.
- `<folder>` is the course hub folder from `assets/js/catalogue.js` (for example `or`, `statistics`, `economics`).
- Register the simulation in `catalogue.js` with `S(...)`. Use `X(...)` to list a simulation from another course without copying it.

## 2. Top-level fields (all required)

| Field | Meaning |
|---|---|
| `id` | same as the `@page` id |
| `course` | course short code shown in the score sheet (`SCM`, `SOM`, `OR`, `BS`, `ME`) |
| `courseKey` | catalogue key (`scm`, `som`, `or`, `bs`, `me`) |
| `module` | home module, `M1` to `M7` (Module 1 is open to guests) |
| `co` | leave `''` on the public site |
| `icon`, `bloom`, `minutes`, `title`, `tagline` | card and header text |
| `concept` | `idea {title, html}`, `formula {kicker, f, note}`, `terms [[term, meaning]]`, `cases [[name, one line]]` (6), `sources` (textbooks named), optional `extra` |
| `quiz` | 3 questions: `{q, o: [4 options], a: index}`; the correct option is listed first, the page shuffles |
| `missions` | exactly 3, in this order: Mission 1 guided (`sort` or `sequence`), Mission 2 applied (`sliders` or `allocate`), Mission 3 analytical (`choice`) |
| `challenge` | timed version of Mission 2 with `setup(r)` that uses the team-code random `r` |
| `reflect` | `title`, 3 `prompts`, 4-row `rubric`, `next` |

## 3. Mechanics

- **sort**: `buckets [{id,label}]`, `items [{t, b, why}]` (12), `pick` (10).
- **sequence**: `steps [{t, why}]` in the correct order (6 to 8).
- **sliders**: `controls` (ranges `{id,label,min,max,step,value,grid?}` or selects `{id,label,options:[[value,label]],value}`), `setup()`, `model(v, ctx)` returning `{metric, kpis, chart, note, valid?}`, `goal` (`max` or `min`), scoring by `floorRatio`/`floor` for max or `sharp` for min, `metricName`, `metricDp`.
- **allocate**: `items [{t, d, cost}]`, `budget`, `unit`, `model(sel, items)` returning `{metric, kpis, note}`.
- **choice**: `start`, `kpis`, 4 `rounds` of 2 options with `fx` and `note`, `score(state)`, `summary(state)`.

## 4. Quality rules (checked before every push)

1. The textbook answer must score highest. Run `node tools/calibrate.js assets/sims/<file> m2` and `... ch 6`. The best plan must match the debrief text.
2. The default control values must not be the best plan. The default should look sensible but be wrong.
3. Real companies and events, India first. Game numbers are simplified, and each page says so.
4. No institution names. No em dashes. Short, simple sentences.
5. `node tools/check_sims.js` passes, then `python3 tools/build_pages.py`, then a browser run with no console errors.

## Step-through diagram (required for every simulation)
Each simulation has an animated diagram at the top of Concept Clarity. Add it to `assets/flows/<prefix>.js`, where the prefix is the start of the simulation id (scm, som, dt, or, bs, me). A diagram is data: nodes on a small grid, links, and 3 to 7 steps (caption, focus, moving tokens, value changes). The engine is `assets/js/flow.js`. Run `node tools/check_flows.js` before release: it must report 0 problems and 0 simulations without a diagram. Keep links between neighbouring boxes, or add `bend` so a link does not cross another box.
