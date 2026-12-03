# Roadmap

Where the renderer stands and what is left, so nothing noticed in review is lost. Newest work first.

## Now

- **Into the game, epic CelestialLemon/Soil-n-Silo#212**: brush3d replaced the game's pixel3d renderer. The order is in
  the epic: #199 → #200 (the move into the game) → #201 (first light) → #202–#210 and #213 → #211 (the swap), all
  Soil-n-Silo issues.
  1. Soil-n-Silo#199 the API and the split (done 2026-11-14, #67 and #68): `docs/API.md` is the renderer's API for the game, in
     its terms (tiles, buildings, fields), each part marked today or with the task that adds it. `src/index.ts` is the
     one door in: the demo (`src/demo`) imports nothing else, and the typecheck enforces it; `src/shared.ts` (the wind
     simulation and the cloud recipe) loads in Node alone, for the rules' tests. The renderer, wind, painting kit
     (`src/kit`) and models (`src/models`) stand apart from the demo; the demo's frames are unchanged. Open for later
     tasks: the game's zoom at 4 m a tile is 4–24 px/m, under the 16–192 brush3d was tuned at (#201, #210); the wind
     grid's 256 cells (settled in #208: 2 m cells, past the map by about 32 m); moving obstacles and the sub-tick clock in wind
     saves (settled in #208: `setObstacles`, and the rules' one clock, a wind tick a game step).
  2. Soil-n-Silo#200 the move (done 2026-11-14): this folder of the game's repo, with brush3d-renderer's history rewritten
     under `brush3d/` so `git log` and `git blame` follow it. One `package.json` (the tools are `npm run render:*`), checked by
     the game's typecheck (now with `erasableSyntaxOnly`: the constructors' parameter properties became plain fields), lint
     and CI (the wind and water checks in `npm test`, the clouds' in a browser job). The demo is a second page of the game's
     Vite build, served at `/brush3d/` and deployed beside the game in each Pages folder, pull request previews included.
     The demo's frames are byte-identical to brush3d-renderer's. brush3d-renderer is archived; its open issues moved to the
     game (brush3d-renderer#25, brush3d-renderer#56).
  3. Soil-n-Silo#201 first light (done 2026-11-16, Soil-n-Silo#219 and Soil-n-Silo#220): the game drawn by brush3d behind
     a `?renderer=brush3d` flag (gone since the swap, #211), plainly, at 4 m a tile. The renderer gained what the game needed: the view placed from the game's
     camera (`view.place`, `toScreen`, `rayAt`), a camera that sits back far enough for the game's widest zoom (`landTop`,
     from `measureGround`, which was `setHazeGround`), and `remove()` freeing the tiles `add()` cut. The paint holds at 4 px a
     metre. A terrain level stands 1 m high (the developer's pick of 0.5, 1 and 2 m, Soil-n-Silo#220).
  4. Soil-n-Silo#207 the weather from the game (done 2026-11-14, Soil-n-Silo#223 and Soil-n-Silo#224): every weather call
     is driven by the game's state. That covers `setWeather` (with `storm` and `sunUnder`), `setGround` (snow, frost, wet
     and mud, a cell a tile over the whole land), `setWater` (the river, floods, ice and muddy water) and `strike`/`flicker`
     (seeded by game time). The renderer didn't change; the game's side is `src/world/brush/` and `src/game/looks.ts`.
  5. Soil-n-Silo#209 the settings in the game (done 2026-11-15): graphics quality presets for the three machines
     (`QUALITY.high|medium|low`, changed while the game runs with `r.setQuality`; `docs/PERFORMANCE.md`), how much rain and
     snow falls (`fallingShare`) and the lightning flashes (`lightning.setting`, which stays where it is) in the game's
     settings panel. The demo takes `?quality=` too; its frames are unchanged.
  6. Soil-n-Silo#208 one wind and one cloud field (done 2026-11-15, Soil-n-Silo#229 and Soil-n-Silo#231, with
     Soil-n-Silo#198): the game's rules step the gusts alone (`WindRecipe`, `src/wind/recipe.ts`: the wind's eased state,
     sets of gusts and a float32 twin of the engine's free air, bit for bit) a tick a game step, and read them at each
     turbine (a rotor is 14.4 m up, where the wind is the free air alone); the panels read `cloudShade`. The picture's
     worker starts from the rules' gusts and is fed their ticks and goals (`setState`, `setObstacles`, `lead`, `pending`),
     so the grass shows the gusts the turbines feel. `WindSim`'s save is version 3 (with the obstacles). `docs/WIND.md`.
  7. Soil-n-Silo#204 a world that changes in play (done 2026-11-15, Soil-n-Silo#234): no frame spikes when buildings, trees,
     fields or trucks change. The shelter map redraws only the patch round a change (`ShelterMap.changedIn`, and
     `drawParts`, which picks meshes by the patch's footprint), and the hollows do the same. `r.removeTrees` folds a
     cleared tree's triangles away inside its grove and frees its wind spring (`TreeSprings.release`; ids are reused).
     `r.moveTrees` lifts a tree in place when the ground under it moves. Placing a building went from about 90 to 12 ms of
     the game's work, and clearing a tree from 30 to 3 (`docs/PERFORMANCE.md`). The demo's frames are unchanged.
  8. Soil-n-Silo#202 the land from the game's map (done 2026-11-16, Soil-n-Silo#226 and Soil-n-Silo#228): `setLand` and
     `updateLand` (`src/land/`, `docs/LAND.md`) paint the land from each tile's corners, cover and ground kind, on the
     game's own smooth fit (`Surface`, moved here). Cliffs are sharp, with strata; the river's bed sits under its tiles;
     the country past the map is clearly duller (`LAND_LOOK`, the developer's picks). An earthwork refits and repaints only
     the chunks round it, over frames, swapped at once. `landAt` and `landHit` answer from the same fit. Open: falls that
     read as waterfalls (Soil-n-Silo#241; a plain chute for now), the wheel's race, and one fit shared with the game's
     (Soil-n-Silo#210). Grass tufts are the game's (Soil-n-Silo#256): `landColourAt` gives them the ground's colour as
     drawn, `onLandChange` says where an earthwork redrew the land, `landAhead` that `landAt` runs ahead of the land
     drawn (an earthwork fitted, not yet swapped in), and `cull` adds a small mesh culled whole, uncut. So are the
     wildflowers among them (Soil-n-Silo#266): `addFlower` is one of the demo's blooms, with `crisp` edges for the game's
     far-off camera and `FLOWER_REACH` how far it reaches. And the reeds along the water (Soil-n-Silo#267): `addReeds`
     takes `ReedOptions` (the clump's size and colours, and bulrush seed heads), `REED_REACH`, `REED_WIDTH` and
     `REED_HEIGHT` how far a clump reaches; the game places them from `landAt`, so they follow the bed as drawn.
     Since, Soil-n-Silo#269 (done 2026-11-21): the country's dullness fades in by place over the first one to three tiles
     outside the map, its outer edge wandering like a brush's (the developer's pick on Soil-n-Silo#281, "organic", over an
     even fade), rather than tile by tile; and the country beyond's mesh starts from the land's colour where it meets it
     (it was the woods' floor's dark green against autumn's and winter's pale grass: a straight dark seam), fading to its
     own over three of its cells; the land's last cell in from its edge runs
     straight between the colours at those cells' corners, as the country beyond does, so they meet in one colour all
     along. `tools/land.ts` checks both.
     And `r.countryAt(x, z)` says how far a point is into that duller country (Soil-n-Silo#289), so the game's meadow thins
     along the same curve.
  9. Soil-n-Silo#213 the crops and trees (done 2026-11-16, Soil-n-Silo#225 and Soil-n-Silo#227): the game's five crops
     at their four stages as one soft blanket over each bed (`CropPatch`), and its tree species, with the pine a soft
     cone, the willow weeping and the poplar a column (`growSpecies`; oak, birch, apple and the bushes are `Grove.grow`'s).
     Each is marked tree by tree, so `removeTrees` and `moveTrees` work on them. The developer's picks "for now": the
     crops' lay and the pine may be revisited (the candidates are in Soil-n-Silo#227's history). The demo shows them at
     `?scene=plants`; its other frames are unchanged.
     The far woods' crowns (`addCanopy`, now `kit/farWoods.ts`, which loads in Node) in winter (Soil-n-Silo#268, done
     2026-11-22, the developer's pick on #280, `frosted`): bare woods are a fan of thin taupe twig strokes facing mostly up
     (so they take the light and snow as the near trees do) and pines are spruce cones, in place of the dark balls on the
     snow; in the other seasons pines are cones, poplars columns, and the crowns' dark undersides lifted. Each crown stands
     on a trunk, a bare one's with limbs forking up and out into a Y (rooted strokes: `ROOTED_TURN` on a foliage stroke's
     turn grows it out from its point, `renderer/dabs.ts`). The demo doesn't draw them; its frames are unchanged.
  10. Soil-n-Silo#211 the swap (done 2026-11-16): brush3d is the game's only renderer, the default, with no flag or
      fallback; the pixel world, its models and the pixel3d-renderer dependency are gone. The renderer didn't change.
      Left open: the developer's checks on the laptop and the MacBook (Soil-n-Silo#210), and the river's falls
      (Soil-n-Silo#241).
      Since, for Soil-n-Silo#210: the water's bed and reflection drawn only where the water can show (Soil-n-Silo#249,
      done 2026-11-18): the same picture, 1.5–3 ms less GPU and about 300–580 fewer draws a frame on c4 and c8
      (docs/PERFORMANCE.md). And many meshes drawn to a call (Soil-n-Silo#250, done 2026-11-18, `pools.ts`): every mesh
      but the water kept in a few shared buffers and each pass's draws from one buffer sent as one multi-draw; the same
      picture, 1,200–2,400 draws a frame down to 70–95 on c4 and c8, three.js's time cut by half to two thirds, and
      frames drawn back to back 1.5–4 ms shorter, the GPU's work unchanged (docs/PERFORMANCE.md).
      And the sun's shadow held to noon's detail (Soil-n-Silo#251, done 2026-11-19, `Quality.shadowCap`): the shadow
      map drawn into only as much of itself as noon's detail needs, so a low sun costs no more than noon; on c8, golden
      hour and before dawn, 4.6–5.5 ms less GPU at High, about 3 at Medium and Low, noon as before. Medium and Low draw the
      reflection at half size (`reflectionScale`). The test point's push grows with the coarser texels (`shadowSlack`),
      so shadows come up a little short at a low sun (docs/PERFORMANCE.md).
      And curving shores (Soil-n-Silo#258, epic Soil-n-Silo#265, done 2026-11-21, `src/land/shore.ts`): the
      water's beds follow a field of the water's tiles smoothed along their shore, so the river's bends curve and the
      ponds are ovals, a damp band and a shingle along the waterline; pads and falls keep their square edges, and a channel a
      tile wide stays joined to its pond. About 0.3 s more to make a land, an earthwork's update about 1 ms, under 3% more of its triangles, the frame's GPU time unchanged within noise.
      The developer picked the look that wanders a little (`organic`, Soil-n-Silo#283) over a calmer one (docs/LAND.md).
      Since, `r.bedAt` says how deep the bed lies at a point and `BANK_DRY` where the ground is still drawn as dry bank,
      so the game's meadow grows right up to the curving bank (Soil-n-Silo#290).
- **Crags, for the game's rock outcrops** (Soil-n-Silo#257, epic Soil-n-Silo#265, 2026-11-20): the painting kit's
  `addCrag`, a boulder or crag cut by three soft cleavage planes from an icosphere (80 or 180 triangles), stretched and
  tilted, its underside pushed into the slope so it never floats, with strata, a muddy foot and moss on its upward faces.
  The game lays them out per rock tile from its neighbours (the bold look, the developer's pick on Soil-n-Silo#278). The
  demo doesn't use it; its frames are unchanged.
- **Ink lines no longer stripe smooth surfaces** (Soil-n-Silo#252, carried in epic Soil-n-Silo#303, 2026-11-25): walls,
  roofs, decks and tanks seen with the camera more than 128 m back were hatched with fine parallel ink lines. The G-buffer
  keeps each pixel's depth in a half float, which counts in 12.5 cm steps past 128 m, and the ink outlines any step over
  about 6 cm, so a gentle slope's staircase of rounded depths got inked. The depth is now stored less the depth of the
  camera's target (`src/renderer/auxDepth.ts`), where a half float is finest: the land in view at any zoom stays within
  128 m of it, in 6 cm steps or finer (under 1 cm near the middle of the screen), and every reader adds it back. The sky
  still reads as 0 (the aux is cleared to minus the origin), so edges against it are as before. No new target, read or
  pass. The prototype that read the depth buffer instead (`t3/trace-building-render-lines`) cost +0.19 ms in the post
  pass and isn't needed. Frames change only where stripes were.
- **Continuous terrain, organic crops and the craft kit, for the game's v0.2** (Soil-n-Silo#304, #306, #307, #308, epic
  Soil-n-Silo#298, 2026-11-24, awaiting review on the game's PR preview): the game's cozy homestead works in metres, not
  4 m tiles, and these are what it draws with (docs/API.md):
  - `setTerrain` / `updateTerrain` (`src/land/heightfield.ts`, `src/land/terrain.ts`): the game's own heights on a 1 m grid,
    drawn as they are, in 16 m chunks repainted a few a frame after an earthwork; `sampleHeightfield` and `hitHeightfield`
    in `shared.ts` give the game's rules the very height and pick the picture uses, so a thing stands on the ground as drawn.
    A `rill` cover paints a narrow runnel's bed, and `setWater`'s `narrow` keeps a sloping rill's water inside its banks.
  - `OrganicCropField` (`src/kit/organicCrop.ts`): fields painted from a mask of cells, hugging the hills, with ragged edges
    and no seams between chunks; only the chunks near a change are painted again.
  - `setGrid`'s `gridStrength` and `contourStrength`: the contour lines alone, as soft hints on the grass while a channel is dug.
  - The craft kit (`src/kit/craft.ts`): `addPlankBridge` and `addRailFence`, as the farm demo's bridges and fences.
  The demo's `?scene=terrain` shows them all. Frames of the other scenes are unchanged.
- **Weather, epic #3** (planned 2026-10-30): season, weather and hour change the whole picture. The decisions are in #3; in
  short, the game owns the weather's state and logic and the renderer only draws it. The order:
  1. #6 performance: measure the frame and set the weather's budget (done 2026-10-30: the farm 17.5 ms on the laptop,
     leaving the weather about 5);
  2. #7 the handoff from the game (`setWeather`), a scripted weather timeline in the demo, and the overcast look (done
     2026-10-31, #29 and #30: see Weather);
  3. #8 clouds: one cloud recipe the game shares (cloud shadows will cut solar panels' power, CelestialLemon/Soil-n-Silo#198),
     shadows on the land (#34), reflections in the water and panels (#37), golden-hour light under a cloud deck (#49)
     (done 2026-11-03: see Weather);
  4. #9 mist, fog, dust and heat haze (done 2026-10-31, #33 and #35: see Weather);
  5. #10 the shelter map, so rain and snow stop at roofs, and a test shed (done 2026-10-31, #31 and #32: two depth maps
     from above, roofs and crowns (a crown keeps off 60%), drawn only when cover changes, `?shelter` to see it; a
     barn-red shed (the developer's pick of three) modelled by a Blender script, the first model made in Blender; replaced by the solarpunk set, docs/MODELS.md);
  6. #36 wind: gusts and lulls as fronts sweeping the land, one gust field for the grass, trees, water and dust (with
     depth, a rolling head), and for the game to query. It grew out of #9: dust's gusts didn't read (done 2026-11-03,
     #41 to #44: see Wind);
  7. #18 dynamic water: a state the game drives (done 2026-11-03, #45 and #48: see Water);
  8. #11 rain and wet ground (done 2026-11-12: the falling rain #53, wet ground #60: see Weather);
  9. #12 storms and lightning (done 2026-11-11, #55 and #57: see Weather);
  10. #13 seasons (parts 1 and 2, the hour following the game's sun and the season's look for the rest, merged 2026-11-07 as #51 and #52; part 3, the trees' look, in #54);
  11. #14 snow, frost and ice (done 2026-11-13: the lying snow #58, falling snow and the blizzard #61, frost #62, ice on
      the water #63: see Weather);
  12. #19 the water's own look, chosen under every weather (done 2026-11-14: the picks #64, fitted to the weather #65:
      see Water).
- **The models: a solarpunk set** (done 2026-11-14, #66): 28 new buildings and props for the game,
  made from scratch by Blender scripts (`tools/blender/`), replacing the first eleven. `docs/MODELS.md` has the style,
  the scale (one game tile is 4 m), the file's rules and the build. In short:
  - The game's 22 buildings and vehicles on its own footprints, plus a farmhouse and five yard props.
  - Rounded lime-white huts under planted roofs, solar glass, copper and honey timber; each workshop's machine stands big
    in the open beside its hut, because the camera can't see under a roof.
  - A new finish, `moss`: planted surfaces are painted, not inked. Plants on a model are grown by the scene at points
    the model marks, never modelled.
  - Pieces the game will move or light are separate and named as the game expects (`move_spin_*`, `running_*`,
    `charge_<n>`, `smoke_emitter`). The renderer moves and lights them (`Parts`, Soil-n-Silo#205).
  - The farm valley re-laid as a solarpunk farm round them (a homestead, a market corner, a workshop row, turbines on
    the knoll, solar sheets over the wheat, a water wheel on the stream), and a gallery (`?scene=gallery`), a tour (◀ ▶)
    and `?focus=<name>` to look at each.
  - In the game since 2026-11-16 (Soil-n-Silo#203): every building and truck the game places is its model, and the parts
    move as the game says (#205): spinning parts turn, running looks and charge rings show and hide, a working
    building's lamps and sea-glass windows glow at night with pools of light round them, and its chimneys puff smoke
    (`NightLights`, `SMOKE_VERT`; the developer's picks).
- **The demo on GitHub Pages** (#15, shipped 2026-10-30): https://celestiallemon.github.io/brush3d-renderer/main/, and a preview
  of every open pull request from this repo at `.../pr-<number>/`, removed when it closes. Since the move (#200) it is
  deployed beside the game instead, in each build's `brush3d/` folder (`https://celestiallemon.github.io/Soil-n-Silo/dev/brush3d/`,
  and `.../pr-<number>/brush3d/` for a pull request's preview).
- **Wind, issue #2** (2026-10-30, shipped in #5): `renderer.setWind({ speed, direction, gust })`, eased, from calm to a
  hurricane (0, 5, 17, 25, 35 m/s), with a slider and direction in the demo and a `tools/video.ts` move per strength plus
  `wind-ramp`.
  - Trees lean downwind and rock about the lean (big trees slowly, shrubs quickly), stronger in a gust. Each crown moves as
    one piece, never turning or bending (that reorders its dabs), and the trunk and limbs bend up into it. The movement is
    drawn only across the view, which puts it on the same pixels without changing depth, so neighbouring trees never swap
    their overlapping edges; it's lit and casts its shadow in full 3D. Paint is keyed to where things rest, so it rides
    with them.
  - Leaves flutter (across the view only, as before), and from a gale up turn over in waves to show pale undersides.
  - Gusts roll over the grass and through the wheat, which shows them as travelling bands of light; the water chops, with
    whitecaps in a storm. From a gale up leaves fly through the air (the renderer's own, round the camera).
  - `tools/pops.ts` finds patches that change colour all at once between frames 4 ms apart. Breeze and gale: none in either
    scene. Storm and hurricane: none bar the flying leaves, which are moving, not popping. A one-pixel pan is unchanged from
    before (farm 0.290, meadow 0.144).
- **Water, step 1 of issue #1** (2026-10-29, shipped in #4): we don't copy the reference's near-white stream, which read
  as glass. The see-through water of the first pass is back (the bed, stones and depth show, the colour deepens to
  blue-green, a little sky where it's deep), grass and reeds are reflected again, so the banks' green fringe is back in the
  water, and the glints on the ripples' crests are kept but softer (a little over half their old weight, and no longer
  brighter than white), so they sit on the clear water. The reflection stays premultiplied and read through its small blur,
  which by eye doesn't soften the old look and keeps the reflected grass steadier. A one-pixel pan over the meadow's
  stream: 0.15 (0.17 without the blur; it was 0.17 before the reference pass, 0.34 with all that sky); over the farm's
  stream, 0.33 (was 0.51). Next, within the weather epic (#3): water as a state the game drives (depth, flow, turbidity),
  #18, after the shelter map (#10) and before rain (#11); our own look on it, #19, after snow (#14).
- **The farm scene** (`?scene=farm`, the default; first pass 2026-10-29): the *Dear Alice* aerial (0:37) rebuilt with more
  assets and detail. Wheat in banded rows with a solar array, a fenced track, curved orchard rows with crates of apples, a dark
  clump of big trees over a picnic table, a stream with a plank bridge and thickets, a fork in the track by a dry-stone wall,
  and a nursery in rows.
- **Closing the gap with the reference** (second pass 2026-10-29), awaiting review:
  - Trees are painted as masses: big dark strokes inside, the skin in mid-sized ones, small loose ones at the edge. A stroke's
    colour follows where it sits on the crown (lighter and yellower turning up, darker inside), so neighbours differ only a
    little and the crown reads as a few masses of light and shade. Crowns' shade goes deeper and cooler than the ground's.
    Cypresses are one ragged flame of upright strokes, deep green rather than teal.
  - The stream is 60% wider. (Its water went mostly sky, like the reference's, then back to our own see-through water: see
    above.)
  - The solar panels are bigger and tilted 22°, less than the camera looks down, facing along the map's axis: the glass shows
    from every view. It reflects one sky across the array, with drifting light, long glints and the sun's sheen.
  - More props: big apple bins, empty ones stacked, baskets, a wheelbarrow, beehives, round hay bales, barrels by the table.

- **The farm valley** (third pass 2026-11-03), awaiting review: the farm grown from a 68 m square into a 176 m valley, a
  bigger and more varied test scene for renderer features. The *Dear Alice* core stays in the middle, and round it:
  - A farmstead to the right: farmhouse, barn, hen house with its run, well, glasshouse in a paled kitchen garden of raised
    beds, a hay wagon, under old trees.
  - A hedged patchwork above: sunflowers, a ploughed field, barley, a hay meadow being cut with its bales, a back track.
  - A windmill on a knoll up the stream to the left, with outcrops, dry-stone walls and lone pasture trees.
  - Below: the stream opens into a pond (willows, reeds, a jetty and a rowing boat) and leaves by an outflow; lavender
    with cypresses and hives, cabbages, an old orchard of standard fruit trees, a scarecrow.
  - Woods along the edges, more hedges and drifts of wild flowers.
  - The first models (farmhouse, barn, hen house, well, glasshouse, windmill, hay wagon, rowing boat, scarecrow) were made
    in Blender by Sol. They were replaced on 2026-11-14 by the solarpunk set (see The models, above, and docs/MODELS.md),
    and the farmstead, the windmill's knoll and the yard re-laid for it; the layout is `src/demo/scenes/farm.ts`'s header.
  - For the bigger land: the big meshes are cut into 24 m tiles, each drawn only when a pass can see it
    (`src/renderer/tiles.ts`), and the sun's shadow covers only the ground on screen (`shadowFollow`).

### Farm: known gaps

- The reference looks down more steeply than the game's camera (30°), so its frame shows more ground and flatter trees; ours
  can't match its framing, only its paint.
- The reference's big tree clump is darker and larger, one huge canopy; ours is several trees.
- Higher-contrast crowns make the dab edges' pixel-phase shimmer stronger: a one-pixel pan over the farm changes the picture
  by 0.18 (was 0.15), all of it foliage (see Motion and stability).
- Broadleaf crowns still read partly as repeated rounded clusters, and the water's reflections ripple more crisply than
  painted ones would.
- The land stops at a square edge, with the sky beyond; the woods hide some of it, but panned to an edge it shows. No people: those
  are the game's.
- The valley costs more than the old farm: 13.9 ms at 1080p on the RX 570 in the default view (11.9 before), 23 at the widest
  zoom, and 3 to 5 ms of CPU (0.6 before: more draw calls, and 691 trees' springs). Most of the GPU's extra is trees
  throwing shadows. Not tuned yet, by choice (see docs/PERFORMANCE.md, The farm valley).
- Sunflowers read as dots from far off.

## Later

### Water (first pass shipped 2026-10-29; reviewed, these are known weak)

- **The water's own look (#19, done 2026-11-14, #64 and #65):** chosen under every weather, in a test patch of its own
  (`?scene=water`: a pond, a bend, a flooded meadow, a fast run). The developer's picks: **clear** water (the bed
  showing in the shallows with sunlight wobbling over it, a deep teal in the deep), **flow A** (soft ripples and glints,
  the most understated that still shows the flow) and **evening B** (gold glints and the low sky's warmth mirrored
  evenly, a third softer than first shown). Under an overcast sky it mirrors more of the sky, as pale steel. Patterns
  along the current no longer swirl round a bend (fixed turns, blended). Not picked: today's look as it was, painted
  bands, a watercolour wash; painted current lines, drifting flecks; warm streaks on the swells, the low sun's glitter
  path. Costs +0.17 ms at 1080p with the stream across the screen, most of what was spare (`docs/PERFORMANCE.md`).
- **The camera's tilt is fixed** (30°, decided on #19), so the water needn't change with it: how much it mirrors follows
  its depth, its ripples and the sky's cover instead.
- **The stream is brook-sized.** A wider river or a pond would show the reflections off better. (#47's valley has a pond.)
- **Dynamic water (#18, done 2026-11-03, #45 and #48):** the game sends the water as a map (`setWater`: the surface,
  flow and mud per tile, `docs/WATER.md`), eased in over 0.6 s, so a flood creeps over the land and drains. Reflections
  work at any height from one pass, shifted on screen. The developer's picks (2026-11-03): fast water gets "streaks"
  (long light bands along the flow), mud is "brown" (ochre, opaque), and things standing in water get a "foam line"
  with a faint wet band above it; floating things (the boat) get none. Left out: foam on fast water, milky mud, the
  plain wet band. Known: laying out the farm's 250 × 250 map costs 9 to 20 ms per send (a dropped frame; move it to a
  worker if the game sends big maps often), and the demo's boat doesn't float up in a flood (the game's to move).
- **Half-res reflections smear up close.** Soft by design, but edges blur at high zoom. Full size would cost about 2.4 ms
  more at 1080p (#19): not within the budget.
- **Cloud reflections** (#8, #37): the water and the solar glass mirror the clouds overhead, drifting with them. The
  developer's picks (2026-11-01): "lit" (each cloud bright on its sunward side, its thick middle a cooler grey, warm in
  the evening) at "clear" strength. The other looks (plain, painted) and strengths (faint, bold) were left out.
- **Order** (decided 2026-10-30): #1's later steps are now their own issues in the weather epic. The dynamic water, #18, comes
  in the middle, before rain (#11); the water's own look, #19, comes last, so it's chosen under every sky.
- **Grass and reeds are reflected again** (2026-10-29), read through the reflection's small blur. What the water still adds
  to a one-pixel pan over the meadow's stream (0.15 against 0.10 with it hidden) is mostly its half-size passes: the
  reflected grass is about two fifths of it and the bed's pass about as much; the ripples and glints next to nothing. A
  full-size, 4x multisampled reflection with no blur measured steadier still and sharper (0.13 on the meadow; 0.17 against
  0.24 over the farm's stream at `zoom=80`): worth trying once the extra passes are profiled (see Performance). All of these
  are `AB=2 node brush3d/tools/motion.ts` on the RX 570, `scene=meadow&zoom=32&t=3` and `x=0&z=24&zoom=40&t=3` (or `zoom=80`), the
  one-pixel pan's full-frame mean; the shares come from leaving one thing out at a time (grass from the reflection; a
  constant bed), so they overlap rather than add up.

### Weather

Planned 2026-10-30 as epic #3, with its tasks #6 to #14, #18 and #19 (see Now).

- **The handoff and the overcast look (#7, done 2026-10-31 in #29 and #30).** `renderer.setWeather` takes the game's
  weather (cloud, rain, snow, heat, haze); the cover is drawn exactly as given (#8's cloud shadows read it) and the light
  that follows from it eases over about 1.5 s. Presets, URL params, sliders and a scripted timeline (`src/demo/timeline.ts`)
  stand in for the game; the tools take the weather, with `falling=0` to leave out what's in the air. Under cloud the light
  comes from the whole sky (tops lit, sides half, undersides shade), the sun's shadows fade to a soft darkening under
  things, and the tones close up with the colour kept (`src/renderer/overcast.ts`). The developer chose Slate, of three
  candidates, for the shadow it keeps at full cover (depth), with a little colour taken out so a grey day isn't more
  colourful than a sunny morning. Left: a small brightness swing at part cover (dawn and sunset are a little brighter at
  half to three-quarter cover than either end); judge it again with #8's cloud shadows, which change what part cover looks
  like.

- **Clouds (#8, done 2026-11-03 in #34, #37 and #49).** One cloud recipe (`src/renderer/clouds.ts`, `CLOUD_SHAPE`) that
  the game shares for its solar panels, drawn exactly as the game sends its cover and drift. Shadows on the land: shape
  "ab" (cumulus turning into big soft masses as the sky closes), "mid" shade, "mid" drift (0.85 m/s in a breeze); the gaps
  between clouds are a clear day's sun until the sky nearly closes. Reflections in the water and the solar glass: "lit"
  at "clear" strength, warm in the evening (see Water). Golden-hour light under a cloud deck: at dawn and dusk under a
  heavy cover (60% to full) the low sun gets in under the deck and lights the land gold under a grey sky, the look
  "rake" (#49, the developer's pick of glow, rake and blaze): about half the sun's strength, long soft shadows, sunward
  sides and crowns' edges catching the gold, the water still mirroring the grey deck (`src/renderer/golden.ts`). It's a
  rare sight, so the game asks for it now and then (`setWeather`'s `sunUnder`, 0 if left out; `?sunUnder=1` in the
  demo), and it's light only: the cloud field and the panels' power don't change. `tools/video.ts sunset` and `sunrise`
  (QUERY="cloud=1&sunUnder=1") show the sun sinking and rising under the deck.
  Since, Soil-n-Silo#316 (2026-12-03, PR #321, the developer's pick "half step" over "veil" and "dissolve"): under a
  drifting cloud patch, cast tree and building shadows no longer lift their light into the lit band (which banded, slid
  and shrank them at the cloud rim) or leak direct-sun glints/caustics into blocked pixels. Instead they keep their shape
  and soften in painted colour at most halfway (`UNDER_CLOUD_CAP`, 0.5) toward the unshadowed colour, capped so a cast
  shadow under a cloud is never lighter than the same shadow in a sunlit gap (including dusk, snow, frost and ice),
  easing back to the closed-sky look as cover closes. Clear and full-overcast frames stay byte-identical.

- **Mist and fog (#9, part 1, merged in #33).** The haze from `setWeather` lies on the land: thickest low down and thinning
  to its top, so a shallow mist pools along the water and in the hollows and a deep fog veils the land while roofs and
  crowns rise out of it; thin, it breaks into patches keyed to the world that drift with the wind (a gale thins it and
  drags it into streaks). An optional `base` lifts it off the ground (low cloud). Its colour is the game's in noon's
  light, lit by the hour. The game lifts a mist by lowering its amount and top (the demo's timeline has a morning fog
  lifting). Picked by the developer: ink lines fade halfway into fog, so the things the player can use still show,
  and the fog drains the paint's colour but keeps a trace of it.
- **Dust and the heat wave (#9, part 2, merged in #35).** A haze can be dust (`kind: 'dust'`, the developer's call): the wind
  carries it, in clouds and fine streaks blowing along the ground, rather than thinning it, the gusts sweep it in in
  waves, and the light through it turns orange. The heat wave (`heat`) gives a hot yellow light and a warm cream air over
  the land, by day only ('gold', the developer's pick), with a shimmer keyed to the land that grows with the heat (3.5
  pixels at full heat, 'clear'). The dust's gusts ('strong') are a stopgap: they're hard to see in a thick storm, and the
  wind's gusts are to be rebuilt as fronts sweeping the land (#36). The demo's timeline has a dust storm blowing through.
  The haze's patches no longer swing when the wind turns (#36): a new set is laid along the new wind and fades in.

- **Falling rain (#11, part 1, #53).** Painted strokes, not a field of particles (`src/renderer/rain.ts`):
  long, fine, crisp strokes, a fine streaked veil over the distance (in the post pass), crowns of ticks where drops land
  and thin crisp rings on the water, flood water too ('B', the developer's pick of three). How hard it rains sets how
  many strokes, how fast they fall and the veil; the wind and its gusts slant them. Each drop belongs to an 8 m patch of
  the world, so none jumps as the camera moves, and about as many show on screen at any zoom. Drops stop at roofs and
  (some of the time) crowns, traced along their slanted path through the shelter map, which gained a third map, the land
  itself. `settings.fallingShare` is the quality knob (fewer strokes, the same look); `falling=0` leaves it all out.
  Snow (#14) can reuse the patches, the stops and the count. Costs in `docs/PERFORMANCE.md`.

- **Wet ground (#11, part 2, #60; #50, the first try with puddles, was turned down).** The game says how wet and how
  muddy each 1 m cell is, in the two free slots of the ground's map (`setGround`, #14's), and dries the land by lowering
  them. Painted things (the ground, grass, crops, leaves, stones) are lit as if dry, then darkened and made richer
  ('richer', the developer's pick of two), so a wet field's shade is still the hour's teal or violet. What people build
  darkens a little and takes a glaze, the sky mirrored faintly with its clouds drifting over ('glaze', of three). Bare
  earth turns to a dark, rich brown mud ('dark', of two); only the earth, told from the grass by the game's own colours
  before the season turns them. None under a roof, to its edge, and less under a crown. The demo wets the land in rain
  and dries it after, rises first; the stream runs brown after a storm (#18's mud). No puddles (the developer, for now).
  Open: the dry patch under the solar panels reads as a gold zigzag of dry wheat (physically right; the developer may
  soften it). The contract in `docs/GROUND.md`, costs in `docs/PERFORMANCE.md`.

- **Lying snow (#14, part 1, #58).** The game owns the ground's state and
  sends it as a map in the water's format, `renderer.setGround(...)` (#50's plumbing, without its wet look; wet ground
  and mud keep two free slots for #11): the snow and the frost (drawn since #62, below). The renderer lays the snow on
  what faces up, none under a roof (the shelter map) and less under a crown; a thin snow lies in patches along the
  land's own hollows (found once, `HollowMap`), the grass and crops poking through it and buried as it deepens. Its paint
  is the developer's pick of three ('A'): white in the sun, a clear blue shade following the hour's (violet at dusk,
  lavender at night), a pale cool tint under an overcast sky, never grey. A large flat roof face in shade reads as a
  flat, slightly strong blue; tried quieter and brushed versions in #61, and the developer kept it as it is. The contract
  in `docs/GROUND.md`, costs in `docs/PERFORMANCE.md`.

- **Falling snow and the blizzard (#14, #61).** No new contract: `setWeather`'s `snow`, and a blizzard is heavy snow in
  a strong wind (building from about 7 m/s, full by 20). Flakes are soft painted dabs (the developer's pick of three),
  each carried by an 8 m cell of air so panning or zooming moves none; they stop on roofs (none under the porch or the
  panels) and fade as they land, and the game raises the lying snow. A blizzard's whiteout keeps the middle of the
  screen readable (at most about 30% white) and lets the distance go white (up to 85%), in sheets that sweep with the
  gusts; low wisps blow off the lying snow in a gale. Within the rain's budget line (+0.84 ms in a blizzard on the
  RX 570). In `docs/GROUND.md` and `docs/PERFORMANCE.md`. On the MacBook Air the falling snow
  doesn't show above the noise; the laptop when there's time.

- **Frost (#14, #62).** The ground map's `frost` is drawn: a matte rime (the developer's pick of three) the land's
  colours read through, on the ground, grass and crop tips, built tops, branches and crowns, the hollows and tips
  first; none under a roof, and snow covers it. The renderer melts it by the sun each spot has had since dawn
  (`SunMemory`, by the game's clock; forgotten at nightfall), so it lingers in the shadows. +0.60 ms on the RX 570,
  of which 0.29 is the ground map's read it shares with the snow: double its aim, from the spare. To see it alone,
  no snow and the morning. Fallback if it reads too faint at the usual zoom: a version between matte and crisp. About 0.5 ms
  on the MacBook Air; the laptop when there's time.

- **Ice on the water (#14, #63).** The water's map gains `ice` (0 open, about 0.3 along the banks, 1 frozen over); the
  renderer tells freezing from thawing by which way it moves. It freezes from the banks and the slow water inward and
  thaws with dark leads and drifting floes, the bank ice last. The look is the developer's pick of three: milky along
  the banks, dark over the channel, a pale rim at its edge, lying snow dusting it. +0.21 ms with the stream across the
  screen. In `docs/WATER.md` and `docs/PERFORMANCE.md`. Still to read on the MacBook Air:
  `1080p storm, stream thawing` on the meadow; the laptop when there's time.

- **Lightning (#12, #55).** The game says where and when: `renderer.strike({ x, z })` and
  `renderer.flicker()` (distant lightning, the developer's call: the game calls each one, #12). The renderer draws a bolt, a
  flash of the whole picture, and a glow where it landed (`src/renderer/lightning.ts`). The flash is laid over the finished
  picture, the last thing done to a pixel, so it can't lift one by more than its limit whatever the hour or the exposure; no
  pass or shader is added when one starts (no hitch), and a frame with no lightning is byte for byte what it was.
  `lightning.setting` is the player's: `full`, `gentle` (one soft swell) or `off` (the picture doesn't light up; the bolt and
  glow show, dim). Safety is the default, not a setting (Sol's calibration, #12): at most two flashes in any second, 0.6 s
  apart, and two in any ten seconds, on a real-seconds clock a sped-up game can't outrun; a strike held back still shows its
  bolt and glow, and nothing is queued. `tools/flash.ts` measures it on the finished frames, by the published tests (WCAG 2.2
  2.3.1); it isn't a certified test, and the game's own frames would want one before release. `FLASH_LIMIT` is the one line to
  loosen if a heavy storm feels short of flashes.
  The developer's picks (2026-11-10, #55): flash B (the scene lit from the bolt, with sharp shadows under a closed sky), bolt A
  (a thin hot wire), glow C (a slow burn with a scorch, about 7 s). The shadows are the sun's map turned to the bolt, so they
  fall parallel rather than spreading out from it: #56, a known issue. Far lightning A, from the horizon: the edge of the
  screen the storm's beyond lights up, fading across (0.06 at most, 0.03 at Gentle; Sol finds 0.06 sound, and 0.08
  plausible after a test of a flicker over a fading flash). The first set was too faint to tell apart; of the second, cloud
  gaps read as mist, and a stutter of three pulses might grate over a long storm.
- **Storms (#12, #57, done 2026-11-11).** How stormy the sky is is the game's: `setWeather({ storm })`, 0 to 1, apart from
  the cover and the rain (the developer's call: a storm darkens before its rain arrives and lifts before it stops, and a
  long steady rain isn't a storm); left out it's 0 and every frame is as before. The storm look (`src/renderer/storm.ts`)
  is laid over the overcast light: fully under a cloud, the gaps as far as they've turned overcast (the sun in a gap is
  still the sun, so a gale's broken sky has bright patches against dark cloud), the grade as far as the sky is covered.
  The developer's pick of three, B "slate": a heavy blue-slate light, the greens cooled towards teal, deep shade, the
  distance going dark, the water a dark mirror, the corners a little darker; the colour held up, readable at night. (Not
  picked: A "moody", too close to a rainy day to read as a storm; C "dramatic", the night one dark wash.) The gold
  breaking under a storm is the game's `sunUnder`, which under a storm works at any hour of the day, from a light storm
  up: at noon it comes in low (18° at most), gold and a little dim, with the storm's deep shade kept, so it reads as light
  under a dark sky rather than a sunny day. The demo's timeline has a thunderstorm, a gale and a hurricane (storm, wind,
  rain, the gold as each comes and goes, lightning at the spell's rates), with videos by `tools/video.ts` (`thunderstorm`,
  `gale`, `hurricane`). Torn-off bits with the flying leaves were left out for now (the developer's call). The distant rain
  veil (#11) shows in the top part of the screen in any heavy rain; the developer keeps it as it is for now.
- **Seasons (#13, done: parts 1 and 2 on 2026-11-07, #51 and #52; part 3, the trees, in #54).** The developer's scope (2026-11-03): the trees' seasonal look (turning, bare limbs,
  blossom, the bushes and hedges with them, fallen and flying leaves) is a separate thread; this one does the rest. The
  decisions are on #13. Part 1: `renderer.setSeason({ season, character, sunrise, sunset })`, once per level, with the
  game's sunrise and sunset (its table's by default: spring 6–19, summer 5–21, autumn 7–18, winter 8–16), and
  `renderer.setHour(hour)` each frame. The hour's looks follow the game's sun (`src/renderer/season.ts`): its clock is
  mapped onto the looks' own day (sun up 6 to 20), sunrise to sunrise, the middle of the game's day to noon, sunset to
  sunset, the twilights keeping their hours. The sun is lowered to the season's noon height (summer 58°, spring and autumn
  45°, winter 25°, the developer's pick of 18°, 25° and 32°), least near the horizon so dawn and golden hour
  keep their light, and a winter sun's path is shorter. With no season set the frames are main's. Part 2, the season's
  look for everything but the trees (`src/renderer/seasonLook.ts`): the greens of the ground, the grass and
  reeds, and the leaves of flowers and garden plants take the season's colour, turned once per level (a hue shift within
  a green window, so earths, crops and flowers keep theirs; `MeshOptions.seasonal`); the season's light is a base coat on
  the hour's look; the game's character words shift the grass (a dry summer golden, a wet one lusher, a hard winter
  drabber). The developer's picks (2026-11-07): the look near the game's turf with a gentle light (not the bolder painted
  one), winter's grass a dormant straw-olive (not bleached pale, which read as frost). The demo's scenes stand in for the game's crops by
  season (young, ripe, stubble, ploughed; the wildflowers thinning out; the lavender in flower only in summer).
  Part 3, the trees (`src/kit/seasonTrees.ts`): each season builds its own tree models once, at level load, so nothing
  changes frame to frame and there's no hitch (the developer's pick, over recolouring summer's). Spring: blossom on the
  orchards, on a few wild trees and hedges, cream to peach (it stays a dusky rose at golden hour, where pink goes lavender),
  and fresh greens. Autumn: a patchwork, each tree and each of its branches turning at its own pace, green through gold
  to vivid orange and red, with drifts of leaves under the trees; fruit stays only in autumn. Winter: fine bare limbs
  with a few rust leaves clinging to some, bushes and hedges as twig masses; cypresses stay green and about one broadleaf
  in five is an evergreen (holm-oak dark). Flying leaves take the season's colours (`LEAF_STORM`). Summer and no season
  are today's trees, frame for frame. The looks are the developer's picks (2026-11-10); decisions are on #13 and #54.

### Motion and stability

First round done 2026-10-29: `tools/motion.ts` measures crawl (sub-pixel pans, frames lined back up), `tools/video.ts`
records moves to judge by eye. The wheat's crawl went with the painted mass; blades turn to the camera; dab edges and the
panel cells are antialiased; the brush blends between planes instead of switching. Wind moves leaves and grass only across
the view, never nearer or farther, so overlapping dabs no longer swap and swatches no longer pop (trees' lean and sway too,
since #2). Left, most visible first (Sol's ranking):

- **Thin vegetation coverage.** Grass blades and the wheat's fringe are still the largest share of sub-pixel crawl: 4x
  multisampling on long thin edges. Try coverage-aware tapering, or easing tufts into painted masses as the camera pulls back.
- **Foliage edges on odd pixels.** Dab edges change on a one-pixel pan but not on a two-pixel one, and the change goes with
  alpha-to-coverage (likely its dither pattern; turning it off makes sub-pixel crawl worse). Compare sample counts and other coverage schemes at matched edge softness.
- **Thin inked things.** Fence rails, posts, crates and panel silhouettes, and the post pass's thresholded outline. Test in
  turns and zooms before the scenes get busier.
- **Water and reflections in motion.** Measured on the streams (see Water): the half-size passes are most of it. Reflected
  canopy edges and turns and zooms over the water are still to test.
- **Haze and vignette on long pans.** Both follow the camera: haze thickens toward the top of the screen as a real aerial
  camera's would, and that is kept on purpose; report their slow change apart from crawl.
- Measure better: several starting phases and directions, views and hours, local crops and percentiles (a mean hides sparse
  pops), and wind-only videos apart from camera moves.

### Wind (first pass shipped with #2)

- **Gusts (#36, done 2026-11-03):** one gust field for everything, starting from the research in the issue. The groundwork is the living wind the
  game owns (`src/wind`, `docs/WIND.md`): simulated over the world, going round sheds and through hedges, with
  `?windMap` to see it. The renderer draws it (the grass, the trees' crowns, the wheat, the water and the dust each read
  the wind where they are, so a hedge's calm shows in the grass behind it), and the haze's patches hold still when the
  wind turns. Trees have weight: each is a spring that leans into a gust, overshoots and rocks to a stop, each kind its
  own, and crowns bend with their trunks (a cypress like a whip). The gusts come as a seeded sequence, each gust its own
  (strength, length, build-up, the odd sudden slap, one in six a quiet one), swelling and easing over gusty and quiet
  minutes; the look is the developer's pick, "gentler" (#41, 2026-11-02): shallow lulls, slow fronts, rare slaps. Dust is
  lifted by the gusts off bare, dry ground, only in a dust storm (#42), the look "billows" (#43): heavy puffs up to 7 m,
  each gust's front a rolling wall, clearing in 5 s. In a light wind a gust passing over the water leaves a cat's paw,
  a patch of fine glitter, the look "glitter" (#44).
- **Hedge density is the game's choice, when a mechanic needs it** (#36, the developer, 2026-11-01). A dense hedge (drag
  8/s, the default) gives deep calm close behind; a medium one (Hagen's measured windbreaks) is less calm at 1 H but
  calmer over 4–10 H. Nothing in the game is hurt by strong wind yet; decide when something is (crops flattened, things
  blown over), with the numbers in #36.
- **The flying leaves are fast.** In a hurricane they cross several pixels a frame, which may read as confetti; slow them
  if it does. They also ignore the ground and the trees (they fly at a few metres, round the camera).
- **The game's half** isn't drawn yet: snapped branches, fallen trees, a field flattened by a storm. The renderer will take
  them as states (a fallen pose, how flat a field is) when the game has them.
- **Weather (#3)** drives the wind's goal (`src/wind`) along with the dynamic water (#18); the game calls `setWind` and `setWeather` side by side. Rain is #11.

### Looks

- The night is moonlight blue (#7, the developer's pick, 2026-10-31): cooler light and haze and the whole picture nudged
  from yellow-green toward blue. It used to lean green.

### Performance

Targets (decided 2026-10-30, #6): at least 45 fps at 1080p, weather included, on the developer's three machines (the RX 570
PC, a laptop with an Intel Arc 140T, a MacBook Air M4). The laptop is the floor: 22 ms a frame there, about 12 ms on the
RX 570. `docs/PERFORMANCE.md` has the budget.

- Measured 2026-10-30 (#6, `docs/PERFORMANCE.md`): the farm takes 37 ms a frame at 1080p on the RX 570, the meadow 14,
  nearly all of it the GPU painting pixels (the trees above all, then the ground and the grass); on the laptop 47 and 26.
  Cuts that keep the picture reach about 18 ms here; the rest is the developer's choice from side-by-side comparisons.
  Done (#6, part 2): the main view's silhouettes drawn first, and the water's passes only round the water: the farm 23 ms
  here, the meadow 13 (on the laptop 29 and 23, from 50 and 27), the picture unchanged.
  Done (#6, part 3): the ground's brush baked into a 2048² texture at load (the developer's pick; the same to the eye):
  the farm 20 ms here and 27 on the laptop, the meadow 8 here.
  Done (#6, part 4): the painting only reads the silhouettes' depth (the leaves at equal depth), and the reflection has
  silhouettes too: the farm 14 ms here and about 20 on the laptop (from 26.6), the meadow 6 here, byte-for-byte the same
  picture.
  Done (#6, part 5): the grass's and the crops' brush baked by place at load, seven angles a brush scale (a crop's
  growing, harvest and sowing need no new bake): the farm 11.7 ms here, 17.5 on the laptop (from 20.3) and 15.0 on the MacBook (from 19.0), the meadow
  4.9 here.
  Done (#6, part 6): at most 1080p's pixel count drawn, scaled up to a high-DPI screen (the MacBook's), so it costs what
  it does at 1080p (the developer's pick over 1440p's and the screen's own).
  `node brush3d/tools/profile.ts` measures here, `?profile` on any machine.
