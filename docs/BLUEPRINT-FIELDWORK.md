# Texas fieldwork

## Playing the update

Press **C** at an owned settlement. Choose a surveyed destination. If two or more roads reach it, the itinerary selector compares travel time and the estimated chance of at least one ambush. **Fastest** preserves the usual order. **Lowest risk** appears when the planner finds a distinct road. A longer route may spare cargo but leave the band on foot or short of water. Check the pack forecast before dispatch.

For example, Waco on the Dallas–Austin run is an intermediate stop. A caravan crosses it on the way out and again on the way home. If the two encounters each have a 20% risk and both endpoints are safe, the estimated chance of at least one ambush is 36%. The estimate holds today's hazards constant. Raids, patrols and local events can change those odds on the road.

In **Choose destination** or **Band migration**, use a via option to go through a known cache. Travel never reveals an intermediate unknown tile. The actual order stores the chosen road, so reloading partway through the trip preserves the return path.

Press **V** or tap the camera, then open the weather control at the upper right. Choose **Live** for the campaign weather or preview another sky. Freeze motion to hold a pose while moving the lens. Select a free slot to store the camera and lighting, use its name to recall it, or use the save icon to replace it. The three slots belong to the current nation on this device. A tracked band moves with its bookmark. If it is gone the camera returns to its saved location. Returning to command always restores campaign weather. The override cannot create water, trigger events or cancel a drought.

## Engineering notes

The implementation uses the [Blueprint Bin catalog](https://blueprintbin.com/browse) as design reading. The modules are written for this game's existing graph, local saves and Three.js renderer. There is no runtime dependency on the site, no imported engine or guide source, and no added network service.

- [Region graphs](https://blueprintbin.com/guides/pathfinding--openra-openra.json) informed separation of legal graph edges from the search objective. Texas already fits in a small graph. Two breadth-first trees give simple via options and a maximum-survival search compares surveyed routes with exact integer products. Unknown stops are legal only at the end of a survey. The via menu offers a subset of possible detours.
- [Precipitation](https://blueprintbin.com/guides/weather-effects--el4cteo-blender-skills.json) and [height field collision](https://blueprintbin.com/guides/weather-effects--ektogamat-threejs-conference.json) informed the single instanced pass. The existing Texas elevation texture supplies the landing point, not a new per-frame roof map. Cover is depth tested. Drop rings approximate the ground and do not simulate rooftop drainage.
- [Wet surfaces](https://blueprintbin.com/guides/weather-effects--maxliebscher-konstruktjs.json), [river advection](https://blueprintbin.com/guides/water-surface-effects--samg-coder-smartcore-monsoon.json) and [depth-weighted water](https://blueprintbin.com/guides/water-surface-effects--wave-harmonic-crest.json) informed wet patches, two phase river noise and shallow-water light. The Gulf uses a coastal mask as a depth proxy.
- [Cloud shadows](https://blueprintbin.com/guides/volumetric-clouds--samg-coder-solstice--moving-cloud-shadows.json) and [height fog](https://blueprintbin.com/guides/atmospheric-height-fog--tokisangames-sky3d.json) informed the common wind field and exponential haze in the depth pass. Projected cloud layers keep the view inexpensive without a volume march. A light-space texel grid stabilizes directional shadows.
- [Named camera views](https://blueprintbin.com/guides/named-camera-views--starknightt-ink-flight.json) and [scene capture](https://blueprintbin.com/guides/deterministic-scene-capture--remorses-castle-valley.json) informed bounded orbit records and the independent clock hold. A bookmark restores the camera, lighting and weather, not a snapshot of the world.
- [Adaptive render quality](https://blueprintbin.com/guides/adaptive-render-quality--starknightt-firefly-jar.json) and [bounded frame loops](https://blueprintbin.com/guides/bounded-frame-loop--xikhar-papertrails.json) informed six-frame median windows, separate up/down thresholds and clock reset on visibility changes. Motion scaling keeps stills at native resolution. Battery mode quarters the rain and grit budget. Reduced motion suppresses particles.

## Checks

Run npm run build, npm test, npm run sweep, npm run verify, node scripts/verify-journey.mjs and node scripts/verify-fieldwork.mjs. The latter exercises the actual in-game controls in Chromium, checks the storm shader and clock hold, switches sky and lens, then verifies the campaign hash. The separate script scripts/site-fieldwork.mjs takes an output directory and splits the script for hosted asset limits while leaving the offline edition self-contained.
