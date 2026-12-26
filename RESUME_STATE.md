# Afterworld × OWB Texas

This log records each phase as it happened. The distribution copy retains the implementation commits and phase tags. The two owner-supplied design documents stay in the local development checkout.

Working branch `feature/afterworld-texas-3d` in a private local repository. The supplied attachment was saved unchanged as `Ashfall-Texas-OWB-Handoff.md` and read before implementation. The workspace had no checkout or origin and the GitHub CLI returned HTTP 401. No upload or deployment.

## Gate 0 · verified

- Runner has Node v24.22.3, npm 11.19.1 and Debian Chromium 156.0.8078.79. HTTPS worked. Vendored Three.js r170 (MIT), TopoJSON client, polylabel, tinyqueue, ZzFX, Game-icons glyphs, a 680-point Census-derived state polygon, six Natural Earth rivers and a 512×512 elevation grid.
- Managed system Chromium and Playwright Chromium rejected file navigation with ERR_BLOCKED_BY_ADMINISTRATOR. The project-local Chrome for Testing 141.0.7390.54 ran the standalone prototype over file:// with ANGLE SwiftShader and WebGL2. No machine policy was changed.
- `node scripts/gate0.mjs` passed. A real click changed the raycast highlight. Zero console, GL, shader and network errors. See `artifacts/gate0/report.json` and the inspected 1366×768 PNG. Tag `gate0-3d-verified`.
- Next up is the deterministic simulation and its Node tests.

## Gate 1 · verified

- Implemented the 48-region scenario, five origins, physical gear/stores, migration and convoys, survivor needs, customs, law slots, field research, crisis branches, political and military endings, and command-driven rivals. All run in ten phases without a UI. Non-player war and treaty timing was adjusted after early test campaigns ended before the Dominion could mobilize.
- The command `node --test tests/sim.determinism.test.mjs tests/sim.afterworld.test.mjs` passed all 22 cases. Results are in `artifacts/gate1/results.txt`. The suite checks FNV-1a vectors, stream independence, save replay through a campaign, invariants, frontiers, crisis branches, coalition/tribute, convoy interception, gear conservation, casualties and the end conditions.
- Stores, meters and Pride are in tenths. People and equipment are indivisible. Origin leaders represent their bands unless the supplied handoff names a second figure. Later outcomes are game choices, not claims of new canon.
- Tag `gate1-sim-verified`. Next up is the final WebGL2 renderer and interface.

## Gate 2 · verified

- The offline build contains Three.js, custom terrain, dust and water GLSL, an orbitable tabletop, regional miniatures, convoy and march arcs, the CRT interface, an illustrated archive of 16 wiki-sourced reports, original portraits, SVG glyphs, local fonts, ZzFX and portable saves. The first bundled build at this gate measures 3,741,142 bytes.
- Added finite civilian markets, norm-sensitive gifts, seed-sensitive opening needs and portable save validation. A separate stress pass accepted 12,606 legal daily states and 867 save reloads in 65 campaigns.
- `GATE2_CAPTURE=1 npm test` passed 27 tests. The offline browser suite checked 26 screens across the five origins, starting hashes against Node, all display themes and 12 player panels. The lowest measured text palette contrast was 7.07 to 1. Zero overflow, missing symbols, unexplained disabled buttons, console errors or external requests. All 13 initial shader programs were runnable. Report, captures and suite output are in `artifacts/gate2`.
- Tag `gate2-ui-verified`. Next up is the full-year balance sweep and isolated-file Chromium playthrough.

## Revised P0 · boot verified

The owner supplied a revised handoff after Gate 2. The unchanged attachment is in `OWB-Texas-Afterworld-72h-Handoff.md`. The P0–P7 checks supersede the earlier release gates. Existing work and tags are retained. Local branch `feature/afterworld-texas-3d` remains private.

- Ran `node scripts/gate0.mjs` again in Chrome for Testing 141 over file:// at 1366×768. A real pointer click changed the raycast intersection. The image contained 4,986 sampled colors. No GL errors, warnings, console errors or external requests. See `artifacts/gate0/`.
- Git ignores the actual .work browser, .chrome-for-testing, Playwright caches, dependencies, generated saves and transient test output. No browser binary or installed dependency is tracked.
- The CLI still reports invalid GitHub credentials and there is no origin. No push was attempted. Next up is P1, with the revised map size and expanded origin roster. Tag `p0-boot`.

## P1 · bands and campaign starts verified

- The revised 42-region graph retains every required trade node, ruin, starting position and highway. Five main factions are active together. A chosen additional faction joins as a sixth mobile society. The regional register includes 39 starts, including Eden. See `SOURCES.md` for the difference between home seats, expeditions and alternate scenarios.
- Capped Pride at 100, kept three distinct offers through level III, and added celebrations of mastered Customs for the last spare choices. A local raid doubles the security weight and drought doubles hydration. Leaders have role and glyph data. States use four sfc32 streams, integer tenths, canonical FNV-1a and the owb-3d.save.v1 envelope. This build requires the revised 42-region map in its saves.
- `node --test tests/sim.determinism.test.mjs tests/sim.bands.test.mjs` passed all 13 tests. See `artifacts/phases/p1.txt`. The other 21 simulation tests also passed, including 39 legal campaigns and replay of both opening decisions for all 34 additional starts. Tag `p1-bands`. Next up is P2 exploration and logistics.

### Delivery destination updated after P1

The owner supplied `https://github.com/LuminousInk/Lone-Star---Afterworld` and explicitly approved a public **repository push**. This replaces the original repository privacy requirement. The local origin now points to that URL. Anonymous GitHub metadata reports a public repository and read access succeeded. A dry run of the HTTPS feature-branch push failed authentication, including through the GitHub CLI helper. No site deployment, paid resources or saves are authorized. Continue all phases locally and check write access again for delivery.

## P2 · exploration and logistics verified

- Added the Rio Grande discovery trigger, friendly wanderer contact and a peaceful mutant parley paid with carried water. Visiting trade camps, salvage depots, hazards and wanderers vary by seed while canon landmarks stay in place. Coercion now changes ration and scrap output at a staffed settlement.
- All seven equipment lines, market purchases, four convoy cargo types and combat interception use physical stock. Migration can split the old settlement or evacuate all stores and relinquish the seat when the new site is secure.
- `node --test tests/sim.economy.test.mjs tests/sim.ideas.test.mjs` passed 12 of 12. See `artifacts/phases/p2.txt`. Existing 34 cases also passed. Tag `p2-logistics`. P3 will cover politics, war and the endgame.

## P3 · politics, war and Dominion verified

- Added an independent Texas Economic Union charter decision with two different follow-ups. The six prescribed crisis families now include the schism, Austin, the Hand Gang, CALIX and tribute, the charter and the sealed FEV cache. Austin's first day no longer counts as discovering its own capital.
- All four law slots modify the two social needs. An exhausted supply a band depends upon imposes a 45% combat penalty. The revised Republic rule requires three nodes and 60 average motivation for 30 consecutive days without tribute. Trust affects motivation. The counter-Dominion campaign as Shale confronts Dallas. Rival choices score surveyed targets, roads and Customs and use the same command validator.
- `node --test tests/sim.crises.test.mjs tests/sim.combat.test.mjs` passed 13 of 13, then `node --test tests/sim*.test.mjs` passed 59 of 59. See `artifacts/phases/p3.txt`. Tag `p3-politics`. Next up is P4 rendering.

## P4 · 3D engine verified

- Built jointed field miniatures with equipment-dependent fittings, a portrait light rig and close-range camera tracking. Faction standards move in the wind. Eden's canopy, foliage and terrain respond to the five restoration stages. Settlements, ruins, trucks, arcs and miniatures cast or receive soft shadows on the elevation mesh.
- `node scripts/verify-engine.mjs` passed over file:// in isolated Chrome for Testing. It verified all 42 label anchors, clicked Waco through the unlabeled relief, double-clicked a band to follow it, then picked it in motion. Travel exposed Waco through the full dust transition. A legal convoy order produced a truck and an arc.
- Six rendering states recorded with 0 GL errors, 0 console errors, 0 warnings and 0 external requests. See `artifacts/phases/p4/report.json` and the three PNGs. The green forest here is a renderer fixture, independent of the playable campaign. Tag `p4-3d-engine`. Next up is P5 integration.
- The destination is public. The connected account has admin rights there, but GitHub lists zero connector installations and rejected the write with HTTP 403. The local distribution mirror keeps the original design documents and machine email private while retaining all the implementation commits and phase tags.

## P5 · HUD and single-file bundle verified

- Added a searchable nation register and 50 offline field reports. Seven weighted Needs, both motivation modes, contextual Customs and full gear transfers are reachable from the band inspector. Drag the figure or use its turntable. Follow it on the terrain with F, or use V for a diorama. The alternate harvest flock has its own bird sculpture.
- Connected the extended councils, G.E.C.K. progress, parley, evacuation, supply penalties, correct 60-motivation victory text, explicit disabled reasons and a portable Base64 transfer panel. Autosave and manual slots are retained in memory when a local-file browser refuses storage.
- The standalone HTML weighs 4,062,875 bytes. It embeds scripts, shaders, relief, geometry, fonts, art, sound generation and licenses. The browser recorded no outside requests. All 63 tests passed. The contract includes offline boot, themes, sensors for scroll, overlap and unexplained disabled controls, and a static resource check. See `artifacts/phases/p5`.
- Extra tests found and fixed a radio-log collision with five bands and a compass collision in Austin. All 278 layout fixtures passed. With storage blocked, the session, text and downloaded JSON restored the same hash `1a1e716c0c1ba5bd`. A damaged file left the active campaign untouched.
- With regular UI controls and seed 2077, Eden progressed through all five stages on days 1, 3, 4, 6 and 39. The three expeditions, water tower and research produced Paradise. All checkpoints matched the pure simulator. The last hash was `ffcf803353ba7c74`. The on-map restoration here came from campaign play.
- The extended register test covered 326 browser states across all 39 starts, with matching opening and post-decision hashes, a working turntable and no warnings. The final DOM test was repeated after the five-band CSS fix. Tag `p5-ui-bundle`. Next up is P6 balance calibration.

## P6 · balance and replay verified

- The 50-seed annual test passed all thresholds. The slowest complete year took 109.976 ms, with a mean of 55.368 ms. The highest share was Austin's 16 wins out of 50. The first-ending minima were 12 Customs, 6 Ideas and 6 crises. All 50 ordinary campaigns matched the observed first verdict across a save and reload. The headless observer completed 18,250 daily updates in total.
- Calibrated defenses at mobilization, trade timing, routes to the opposing seat and attribution for last-town losses. All 63 simulation tests passed. The 25-seed original gate, 78 starts covering all playable governments twice and an independent 250-seed check also passed. Four extended starts reached the leadership decision at day 365.
- See `artifacts/sim-sweep-50.json`, `artifacts/sim-sweep-25.json`, `artifacts/sim-sweep-78-all.json` and `artifacts/phases/p6/` for the method, per-campaign data, holdout and tests. Tag `p6-balanced`. P7 will rebuild the final HTML from the tuned source before its clean-directory playthrough.

## P7 · initial verified build

- Built `dist/owb-texas-3d.html` from the tuned simulation. The 4,071,259-byte baseline has SHA-256 `19f3c6880c3d81c4a800f5fa428f5102b827e3c779b23baf3f5eacbea6aa696d`. Fixed the rotated compass bounds, modeled a wheeled water truck and covered freight bed, and added the field log's battle and council records.
- Chrome for Testing opened a clean temporary folder over file:// with no network. The checks covered 56 screen states, 1,805 visible control instances, 24 screenshots including the six required images, a minimum 7.07 to 1 palette ratio and no overflow, console errors, shader errors, warnings or external requests. The separate layout suite passed 284 fixtures. All 67 tests passed.
- The Dallas UI run matched the simulator at 49 checkpoints. The day 9 save restored as `ca0d9ed475b601d2` with an active convoy and a pending three-way Custom. The day 50 Republic ended at `785fca6ccbec0a68`. Six imported checkpoints covered both sides of the ultimatum, both military victories, Austin's defeat and Eden's day 365 victory. In a second, storage-denied profile all recoveries matched `1a1e716c0c1ba5bd`.
- The standalone release checker independently replayed all browser orders and 18,250 annual simulation days and confirmed the verdict and year-end hashes. See [P7 methods](artifacts/phases/p7/README.md), [browser report](artifacts/gate3/report.json), [test output](artifacts/phases/p7/tests.txt) and [balance report](artifacts/sim-sweep-50.json).
- The owner approved delivery to the public repository only. GitHub still reports no connector installation and has rejected HTTPS pushes with HTTP 403. The playable artifact and verification evidence are available locally. No site was deployed.

### P7 · roster and restoration replay

Repeated all 39 starts on the baseline HTML, including the opening decision and persistent policy for every additional government. The 326 browser screens had no overflow, errors, warnings or external requests. All post-decision hashes matched P5. A separate campaign using the Eden register entry, journey controls, construction and research reached Paradise on day 39, with all five stage hashes unchanged. The two reports under `artifacts/phases/p7/` contain the tested HTML digest.

A second pass across the 39 starts used seeds at the high and low ends of the 32-bit range. For each start, a continuous campaign matched a second one restored every morning. The 9,338 successful portable restores included 395 pending councils and 7,203 states with a band traveling. See [the save stress test](artifacts/phases/p7/portable.json).

### Release packaging

- The [tabletop recording](artifacts/phases/p7/flight.json) used the release HTML with a stepped animation clock and no interface overlay. Its 419 captured frames cover the state, Dallas, the Iron Spur miniature, Waco, convoy delivery and restored Eden. All 419 frames decoded, with no blank frames.
- The implementation branch and its phase tags are preserved in a portable Git bundle. A separate release checkout omits the two supplied briefs and replaces the local machine author address. A restore rehearsal compared tracked objects and the source ZIP, installed build dependencies from the local npm cache, replayed the recorded campaigns and rebuilt a byte-identical HTML.
- The initial release remains available as `p7-baseline-verified`. GitHub receipt is separate and requires access to the named repository through the connector.

## P7 · revised tabletop and clean-directory replay

- The current `dist/owb-texas-3d.html` is 4,101,508 bytes, SHA-256 `9dd69628a65703bbbe419348a96cd88a42702ea00dddd7b1e288d8d4df16f3eb`. It includes live truck suspension, highway alignment, landmark and vegetation changes, faction-colored uniforms and shoulder patches, level-marked Custom ribbons and 11 extended headgear designs. The simulation is unchanged from P6.
- The [roster check](artifacts/phases/p7/models/report.json) rendered all 78 starting bands and two day 143 uniforms. Each initial render had a distinct image hash. All 73 tests and 284 layout fixtures passed. The [portable tests](artifacts/phases/p7/portable.json) repeated all 9,338 restores with identical final results.
- The [clean-directory report](artifacts/gate3/report.json) covers the revised file. Chrome for Testing opened only the HTML, offline at 1366 × 768. It checked 56 screens, 1,805 visible control instances, 13 palette pairs, 49 Dallas state checkpoints and six imported endgame positions. It saved 24 PNGs, including all six required pictures. No overflow, errors, warnings, shader failures or external requests. Lowest palette contrast was 7.07 to 1.
- The day 9 convoy and Custom choice restored with the same `ca0d9ed475b601d2` hash through all three paths. The Republic victory was `785fca6ccbec0a68` on day 50. The separate storage-denied browser restored `1a1e716c0c1ba5bd` and rejected a damaged save without changing the active campaign.

### P7 · field tests, examples and repeat benchmark

- The [3D test](artifacts/phases/p7/engine/report.json) checked all 42 label anchors, band picking while moving, the dust transition, six-wheel contact and centerline tracking on the water and supply journeys. All eight frames had runnable programs and no WebGL errors. The [opening replay](artifacts/phases/p7/origins.json) covered 326 screens across all 39 campaigns. A separate [Eden run](artifacts/phases/p7/eden.json) reproduced all 17 orders and five stages, ending in Paradise on day 39 at hash `ffcf803353ba7c74`.
- [Thirteen imports](artifacts/phases/p7/examples.json) covered eight generated saves and both votes in five crises over 30 screens. Each path matched the independent campaign, and each pair of choices produced different outcomes. No save files are tracked. Use `node scripts/examples.mjs` to generate the pack.
- The [repeat sweep](artifacts/phases/p7/annual.json) matched all P6 records except timing and passed every threshold. The mean was 55.633 ms per 365 days and the maximum was 116.239 ms. Two years had exceeded 300 ms in an extra test concurrent with software graphics. Both isolated benchmarks passed. See the [timing notes](artifacts/phases/p7/README.md#annual-timing-and-repeatability).

### P7 · final verification and delivery

- The independent [replay](artifacts/phases/p7/replay.txt) matched the 30 Dallas orders, 49 campaign checkpoints, six late imports and 18,250 simulated days. It compared the HTML with all local image and font sources and the face geometry, verified the main 24 PNG hashes and checked 17 further PNGs and the four roster sheets.
- The updated [camera log](artifacts/phases/p7/flight.json) corresponds to the revised HTML. The silent 1280 × 720 tour has 419 WebGL frames at 24 fps. Every frame decoded, and all 419 thumbnail frames were distinct. This is a stepped recording, independent of hardware frame rates.
- The optional player pack was checked against the distribution HTML. It contains one playable HTML, a quick guide, the eight examples, selected screens, the four roster sheets, a movie, test reports and credits. The base game remains a single self-contained HTML. Publishing copies exclude the owner briefs, machine account details, personal saves and Chromium binaries.
- Final local tags are `p7-release-verified` and `m2-3d-playable-verified`. This verification covers the local build. The separate GitHub transfer requires the Codex connector to have write access to the named repository. No public site is part of the release.

## Frontier expansion · R1 · 126 locations

- Added 84 real Texas places with US Census Bureau reference coordinates, 241 back roads and a field activity type per place. The original 42 locations and 91 links remain. Every old location has an exit onto the new network. Only the first settlement is surveyed.
- Widened the terrain ID and political lookup to support the whole map. Verified each center and label anchor falls on land and selects the correct district. The offline engine passed movement, raycast, dust, convoy alignment and Eden checks. See `artifacts/frontier/network.json`.
- Checksum verification precedes the in-memory upgrade of earlier 42-place campaigns. All eight earlier scenario saves loaded with identical RNG states, including a traveling caravan. All 63 existing simulation checks and two new network checks passed. The first 10-year development sample was for profiling only. Full release gates follow after gameplay and graphics changes.

## Frontier expansion · R2 · terrain and camera

- Increased the playable height grid from 176 to 288 segments and sampled the same triangle surface for the camera, trees and vehicles. Roads wind across the relief. The shore has moving glints and foam. Embedded five WebP textures from four CC0 scans. Added terrain contour shading, sunlit sky, outlying hills, atmospheric perspective and screen-space contact shadows.
- Switched from one level of detail for the entire forest to nearby tiles and cheap distant stands. In the Dallas engine fixture this reduced the initial render from 764,558 to 465,270 triangles. The two close-up figures still trigger the original level-of-detail assertion. These are software-rendered draw counts, not a GPU frame-rate claim.
- Chrome for Testing completed all eight fixture views over file:// with no requests, errors or warnings. See [the renderer report](artifacts/frontier/relief.json). Both cargo trips passed the six-wheel contact and centerline tests. The embedded-byte check found all ten images, five fonts and the head data. Final distribution will be rebuilt after the remaining expansion work.

## Frontier expansion · R4a · five reference models

- Paused the town scenery work to prioritize the five supplied character drawings. All five use posed 3D geometry. Rose has a 22-joint rig, an orthographic reference camera, ink and metal finishes, three fingers on each hand and two animation cycles. The rear surfaces and unseen feet are interpretations. No source image is embedded in the viewer.
- Verified 1,020 samples across five figures, two detail levels and two cycles. All five GLBs passed the Khronos validator without issues and the Blender 4.3 and 5.3 checks. Switching clips and returning to the same frame restored every measured joint position and bound.
- The 1,236,555-byte optional viewer passed 13 clean-directory Chromium captures across desktop, portrait and landscape with zero network requests, warnings, errors or control overflows. [Model guide and evidence](MODELS.md). No change to the released HTML yet.

## Frontier expansion · R4b · assign a model to a band

- Added **3D models** at the title and **Models** in the band inspector. The chosen appearance follows its band through a save and back into the world. Standard equipment models still respond to the physical ledger. Load validation rejects unknown appearances.
- All 78 tests passed. The [isolated campaign run](artifacts/frontier/crew-campaign.json) at 1366 × 768 passed the title, selection, assignment, inspection and follow checks without errors or cropped controls. Reload restored the exact assigned hash. Returning to the standard kit restored the exact starting hash.
- The new source builds via npm run build. The release in dist remains the prior P7 file until the expanded campaign clears the final release tests. Next steps are town detail, the close camera, band operations and full revalidation.

## Frontier expansion · R3 · towns, worksites and camps

- Replaced the common city outline with individual skylines, gates, broken overpasses, shops, market stalls and walkable yards. Eight named ruins retain distinct silhouettes. Distant models are replaced by detailed structures as the camera approaches. Ten rural work sites have separate intact, stripped and restored models. The gameplay orders for these changes follow in R5.
- Two camp positions per location now account for neighboring towns, other camps, heights and the Texas boundary. Closest separation was 0.2092 world units for two 0.097-radius bases. Removed trees from the new pads. Raised the waterline and added supports below the Galveston dock.
- The [place check](artifacts/frontier/locations.json) passed all 252 centers and 372 near and far pairs in an isolated browser. The pairs cover each place, each remote site change and every origin with and without upgrades. Eleven separate development views rendered with no external requests, warnings or shader errors. See the [four detail captures](artifacts/frontier/districts.jpg). The close band camera and final release tests remain ahead.

## Frontier expansion · R4c · ground camera and travel

- Follow now moves from the strategic scale to a ground camera. The tabletop plinth recedes, shoulders and hips shift with each stride, and up to two others from the same band take their places. Close views add grazing light, grass, rock fragments and depth of field. The [five pictured outfits](artifacts/frontier/field-crew.jpg) are available in any campaign through the band inspector.
- The [kinematic test](artifacts/frontier/gait.json) sampled 3,682 poses across 154 human and mutant variants and 194 poses on the two detail levels of the special harvest flock. Tests measure the lowest boot vertices after skinning, check the loop and exercise both feet. The independent five-model checks are in R4a.
- Completed [eight engine checkpoints](artifacts/frontier/ground.json) with 126 verified districts. Contact error stayed below 0.00001 board units for both trips. The [offline campaign](artifacts/frontier/follow.json) assigned Rose, followed her from the map at 1366 × 768 and found two escorts and no plinth. It recovered the same selected state after reloading and matched the original state after removing the model. Both reports had zero errors, warnings and remote requests. Software rendering is slow at this detail level. Further work covers photography, orders, interface and final validation.

## Frontier expansion · R4d · field photography

- Press V to open the camera, F to frame the selected band, H to hide the controls and P to take a picture. The [three lighting settings](artifacts/frontier/lights.jpg) use the same 3D world and camera. Travel, time and inventory remain paused. Outfitted bands now have matching portraits rendered from their models.
- The [isolated local browser run](artifacts/frontier/photography.json) checked all five portraits and nine layouts, including three phone sizes. It saved three 1600 × 900 JPEG images of 250–332 kB. State hashes matched before and after photography, with no errors, warnings, remote requests or overflowing elements. The standalone build test also passed.
- Next up are rural work orders, richer band choices, interface improvements and the expanded campaign release.

## Frontier expansion · R5a · field work and supply lines

- Survey, scavenge and inspect 84 outlying work sites. A [rotatable preview](artifacts/frontier/radio-relay.jpg) shows both permanent choices. Work takes days, ties up a band and draws scrap locally. The band's leader, norms, skills and laws affect its time, trust, Pride and output. Dismantling yields equipment and a finite cache. Restored sites provide shelter and local production. Certain sites also reduce ambushes on nearby roads. Two additional Ideas appear only after completing the corresponding work.
- Freight orders can stock a cache, exchange goods or collect the existing stock and bring it home. The [isolated browser run](artifacts/frontier/field-run.json) used the three relay models, a mid-job crisis, completed repairs, a new research branch and a browser reload. The saved and restored hashes matched. The convoy loaded 2 scrap and 8.1 caps on day 15 and returned to Dallas on day 18. The six captured screens had no errors, remote requests, warnings or layout failures.
- All 76 simulation tests passed, including both outcomes at all 84 sites and mid-order reloads. The [layout run](artifacts/frontier/field-layout.json) checked 438 fixture screens at 1366 × 768. The final distribution is still pending band requests, route planning, mobile controls and release tests.

## Frontier expansion · R5b · the band council

- Open the council with R or from Bands. Two optional requests draw on both norms, the prominent leader, wounds, memories, stores, earlier promises and known sites. Eight types of commitment cover expeditions, freight, restoring machinery, salvage, concessions on laws, recovery, guard duty and equipment. The game tracks each band's actual progress, deadline and last outcome. A broken promise leaves a memory. Coerced bands cannot negotiate.
- All 85 simulation tests passed. Nine cover the new system, including every starting band, lost guard streaks, competing discoveries, a final-day success, missed deadlines, coercion, and return cargo across a portable save.
- The [isolated browser playthrough](artifacts/frontier/council.json) equipped Iron Spur, reloaded after two days of its four-day obligation, kept that promise and broke the other band's promise by coercion. The [council](artifacts/frontier/council.jpg) used the assigned 3D Rose model. The first capture attempt caught a fading panel. The rerun waited for the panel and 3D frame, with matching campaign hashes and zero errors, warnings or remote traffic. [All 594 layout cases](artifacts/frontier/council-layout.json) passed. Route planning, mobile, graphics polish and release checks remain.

## Frontier expansion · R5c · travel forecasts

- Check the route before marching, attacking, migrating or dispatching freight. The forecast consumes fuel per leg, estimates both directions of a convoy, works through known caches in order and warns of the first shortfall or danger to health. A warning names the food or water shortage and the travel day. Unknown ground is treated as dry and empty.
- Six new simulation tests cover every opening band across 39 origins, outbound fuel exhaustion, the return journey, empty stores, departure away from home, fog and save purity. The [browser run](artifacts/frontier/journey.json) planned a 27-day return trip from Dallas to Fort Stockton. With 13 rations and 15 water the [warning](artifacts/frontier/forecast.jpg) predicted danger on travel day 20. Filling the packs from Dallas left an estimated 4.9 rations and 9 water on return. The test only planned this journey. It did not authorize a trade at a closed market.
- [All 606 desktop layouts](artifacts/frontier/road-layout.json) passed at 1366 × 768. The browser recorded zero errors, warnings and outside requests. Model refinements, rival expeditions, touch controls and release checks follow.

## Frontier expansion · R4e · the illustrated Rose model

- Matched the raised knee, jaw clips, pincer joints, rivets, chains, elbow spikes, scuffed paint and split background to the supplied illustration. [This is the Blender render](artifacts/frontier/rose-drawing.jpg). The unseen back, feet and moving parts are interpretations. The game offers the same reference framing, an ink shader, a metal view and a free camera. A link ending in `#rose` opens the viewer directly and leaves campaign saves alone.
- The [touch test](artifacts/frontier/model-print.json) opened a clean copy at 390 × 844, saved the 958 × 1280 JPG and transparent PNG, checked compact controls at 320 × 568 and verified that closing and reloading returned to the title. [All 13 viewer captures](artifacts/frontier/crew-browser.json) passed, including five characters, rotation, a step of the march, phone landscape, portrait and a return to the selected pose.
- Checked 1,020 poses across the five models and both levels of detail. The new 22-joint Rose uses 296,640 triangles up close and 76,272 from a distance. The [metal exports](artifacts/frontier/crew-exports.json) passed Khronos validation and imports in Blender 4.3 and 5.3, including animation switching. An additional [ink GLB](artifacts/frontier/rose-ink.json) carries the orthographic camera, paint, a reverse outline shell and the same two animations. The first orbit test found a camera parented to the rig during import. The saved Blender file now frees the camera. An independent reopen with no GLB or external files rendered frame 0 with zero differing pixels versus the first Blender render.
- [Reproduction and editing guide](MODELS.md). Downloads remain separate from the game. The release file will be committed after the remaining gameplay, touch and verification passes.

## Frontier expansion · R5d · rival expeditions

- Rivals can scavenge for parts, select permanent work, recover known caches by convoy, study their discoveries and make specific promises through normal commands. News of other societies' repairs is limited to places your bands have surveyed. The [offline campaign](artifacts/frontier/crew-campaign.json) separately checked [the new Rose on the ground](artifacts/frontier/rose-dallas.jpg), including reload and removal.
- An initial 15-run timing probe under load exceeded the 300 ms limit. Profiling found a repeated route search for every frontier location. The journey menu and survey planner now share a breadth-first search per decision. The first 36 profiled seeds matched the earlier verdict and year hashes. The independent route test covered 31,752 pairs with open and restricted sight. All 99 simulation tests passed.
- [50 core starts](artifacts/frontier/ai-50.json) covered 18,250 days. All were replayed across a normal portable save. The slowest year took 220.674 ms. At verdict each start had 13 or more Customs, 7 or more Ideas and 5 or more crises. Austin won the largest share, 14 of 50.
- [117 additional starts](artifacts/frontier/all-117.json) covered all 39 origins three times, with 42,705 days and 117 matching replays. Eden won two. Three games per origin cannot establish individual difficulty. A larger diagnostic sample, touch and release checks follow.

## Frontier expansion · R6a · touch and narrow screens

- On smaller displays, use the band and orders drawers beside the clock. A single finger pans or orbits a followed figure. Two fingers zoom, twist and tilt the camera. The overview now fits the full state in portrait mode. The nation picker keeps its keyboard while you search and scrolls to the selected nation's dossier.
- In the [isolated Chromium touch run](artifacts/frontier/touch-campaign.json) at 390 × 844, the player searched for Eden, checked the vault, dragged and pinched, surveyed Brady, saved and reloaded with the same hash, rotated to 844 × 390 and followed the band. See [the map at Junction](artifacts/frontier/eden-phone.jpg) and [Vault Watch at Brady](artifacts/frontier/brady.jpg). All 11 screenshots passed with no errors, warnings or network requests. This is browser emulation. No physical handset frame rate has been measured.
- [The layout matrix](artifacts/frontier/touch-layout.json) exercised 725 fixtures at six sizes from 320 × 568 to 1024 × 768, testing 32,167 visible controls. All 4,350 checks passed with vertical scrolling confined to panels. The initial pass caught overlapping cover controls and clipped battle logs at 320 pixels. Survey planning, performance and the distribution pass remain.

## Frontier expansion · R5e · trading from remote starts

- The [paired diagnostic](artifacts/frontier/market-comparison.json) uses the same 780 starting positions per policy, 20 for each origin. Initially Eden, the Desperados, Blue Rose and Final Feast lost all 20. Crews were revisiting markets with rival charters, buying weapons while short on charter fees and returning home at each fork in a long survey. The simulated player now considers the strength of its home garrison before refusing tribute. Trading crews sell surplus, avoid duplicating missions and pursue known cities one unsurveyed leg at a time. No seed or nation gets a guaranteed win.
- Total player wins moved from 190 to 270. All 39 had at least one victory, including Eden at 7/20 and Blue Rose at 3/20. Choctaw had one win, and Lone Star had 16. This does not establish equal difficulty. The diagnostic samples ran alongside heavy render work, exceeded 300 ms on 2 and 223 observations respectively, and omitted replay checks. They are separate from the benchmarks.
- The timed [core benchmark](artifacts/frontier/market-core.json) covered 18,250 days at 269.508 ms maximum per year, with 16+ Customs, 8+ Ideas and 5+ crises by verdict. The largest share was 28%. [195 fresh starts](artifacts/frontier/market-holdout.json) covered 71,175 days across every origin, 250.855 ms maximum. All 245 save-boundary replays matched. All 105 simulation tests passed. The player-facing planner and final visual checks follow.

## Frontier expansion · R6b · trade from the objectives screen

- Select any of the five markets to plan the next survey, supply a caravan, check research or negotiate a charter. The planning screen respects shroud, wars and rival claims. Each proposal leads to the regular confirmation screen. Orders, fees, cargo, relations and the resulting treasury use the simulation ledger. The band selector permits a second band to act while the first is out.
- [The isolated browser run](artifacts/frontier/trade-planner.json) explored from Dallas, gave Crusher a hearing, sold 25 water from the Dallas stores, began convoy research while the caravan was busy, then [paid 60 caps at Austin](artifacts/frontier/austin.jpg) on day 17. The node appeared as a charter on the return to objectives. The final hash was e3c5ab354c99678e. No rendering errors, warnings or external requests occurred. A previous run backed Mayor Keats, which earned enough reputation to bypass the sale.
- All three planner regression tests, [695 desktop fixtures](artifacts/frontier/trade-layout.json) and [534 small-screen checks](artifacts/frontier/trade-touch.json) passed. The next step measures camera movement separately from fixed views and photographs.

## Frontier expansion · R6c · camera and map rendering

- Terrain and the surrounding relief now skip whole groups of triangles outside the view. The remaining indices keep the original triangle order. Dust height and the sinking horizon are included. Raycasting matched the unmodified geometry on 121 rays. Tests also cover holes, a fully hidden surface, several camera angles and restoring all triangles.
- The same Chrome for Testing SwiftShader orbit at 1366 × 768 changed from a median 2,096.5 ms per frame [before](artifacts/frontier/motion-before.json) to 812.5 ms [after](artifacts/frontier/motion-clipped.json). The adaptive motion buffer ran at 683 × 384 and returned to 1366 × 768. The fixed city view drew 199,232 triangles instead of 436,944. These are short CPU-rendered samples, sensitive to machine load. The software path remains slow, particularly at ground level. No physical GPU performance claim is implied.
- Settings offer Adaptive, Full or Battery saver for the map, independent of photograph export. Updated the manual with routes, pledges, touch and photos. Five new rendering tests, [705 desktop views](artifacts/frontier/motion-layout.json) and [60 small-screen views of the new controls](artifacts/frontier/motion-small.json) passed. Next, apply the chosen illustration finish in the campaign.

## Frontier expansion · R4f · carry the illustration into the campaign

- Ink or Metal now travels with each model in the inspector, the field and the save file. Earlier saves still display the original metal finish. [A ground view](artifacts/frontier/rose-ground.jpg) and [a rotated view](artifacts/frontier/rose-orbit.jpg) show the figure with its escorts, terrain contact and cast shadow. See [model instructions](MODELS.md).
- The [desktop run](artifacts/frontier/crew-campaign.json) assigned Rose, rotated around Iron Spur, reloaded, switched to Metal, restored Art and removed the override. The original, ink and metal hashes each matched on return. A regression test caught the non-boolean pressed state on Metal. The phone [touch and export run](artifacts/frontier/model-print.json) opened the direct link, downloaded both formats, selected Rose for Eden's first band, and verified that Continue leaves an existing save unchanged. All 123 non-browser tests passed.
- The [compatibility run](artifacts/frontier/legacy-saves.json) read the eight previous demonstration positions and continued them for 30 days each. All 240 daily reloads retained their matching state hashes and the map upgrade preserved prior orders and random streams. Gameplay audit and the full release run remain.

## Frontier expansion · R5f · motivation and friendly meetings

- The campaign now reports fighting up to one **surveyed** road away. A nearby attack doubles the weight of Security. Multiple threats share one alert. Friendly bands at the same camp can exchange the convoy and doctrine Ideas. Fleeting traffic, strangers and parties at war do not exchange them. The five new [regressions](tests/sim.pressure.test.mjs) passed alongside 123 related tests.
- Select a Need in the [band inspector](artifacts/frontier/motivation.jpg) to see local conditions, weights, gifts and the fixed-point calculation used to move motivation toward its target. Resentment and daily mutiny chance have separate labels. [Chrome for Testing](artifacts/frontier/motivation.json) loaded the day 21 Austin convoy without a network, checked the seven numbers and the equipment shortcut, spent 10 caps, coerced the band and released it. Every save hash matched the same commands in Node.
- [726 desktop fixtures](artifacts/frontier/motivation-layout.json) and [138 checks on smaller screens](artifacts/frontier/motivation-small.json) passed. The [50-seed probe](artifacts/frontier/pressure-core.json) kept all five winners below 30%. These tests exercise the Texas design. They do not measure equivalence to another game.

## Frontier expansion · R5g · hidden storm vault

- One of three seeded depots covers an unmarked vault. Its location follows the existing world rolls, leaving the eight named landmarks and the DFW dilemma in place. The vault is a procedural encounter for this game. It has no new number, named inhabitants or faction history.
- Any eligible crew can spend four carried drums to make a refuge, or take 14 ammo crates, seven fuel drums and five Med-Stims. The two options affect trust according to the band's norms. A roof protects a resting crew during rad-storms and counts toward a recovery pledge. Rivals make the decision through the same command.
- The [Big Bend run](artifacts/frontier/storm-vault.json) started Shale on seed 2077. Chrome saw no marker until arrival. [The real-time model](artifacts/frontier/storm-vault.jpg) previewed each outcome without changing the map. A fresh import of the same day 3 save produced the other branch. Map, ledger and Node hashes agreed. A second withdrawal was rejected. [756 desktop fixtures](artifacts/frontier/storm-layout.json), [180 small-screen checks](artifacts/frontier/storm-small.json), 132 non-browser tests and the [50-year probe](artifacts/frontier/storm-core.json) passed. Named lore remains separate from procedural events.

## Frontier expansion · R7a · opening conditions and balance

- The audit found that bands were being created with 93 health. New bands now start at 85, with 70 motivation, zero Pride and two distinct norms. Tests cover both starting bands of all 39 origins. The existing save reader keeps the health in a previously played campaign.
- All 134 tests at this stage passed, including a local browser boot and the five main campaign starts. The [main sweep](artifacts/sim-sweep-50.json) and [independent pass](artifacts/phases/p7/annual.json) matched every first ending and full-year hash. The largest winner share was 36% and the slowest 365-day observation took 241.288 ms. Minimum progression was 16 Customs, seven Ideas and four crises. [Full results](artifacts/phases/p6/README.md) include 25 main seeds, 78 extended-roster campaigns and a separate 250-seed set.

## Frontier expansion · R7b · playable moments and independent decision checks

- The title and Load screens now offer 10 paused campaign moments. They rebuild from the initial seed and valid orders. Choose Resume moment to return to the last one. The main autosave and Continue retain a separate game. Manual quick saves remain shared.
- All 136 tests passed on the first candidate. The first [layout run](artifacts/frontier/moments-layout.json) covered 777 desktop screens, and the [smaller layouts](artifacts/frontier/moments-small.json) added 156 checks. The [offline release candidate](artifacts/frontier/moments.json) then played all ten, restored the last moment and resumed the original campaign with matching hashes. A 390 × 844 emulated phone completed Eden and opened the storm vault. Both profiles reported no errors, warnings or requests.
- [The gameplay guide](GAMEPLAY.md) compares the routes in those positions. A [separate simulation audit](artifacts/phases/p7/decisions.json) confirms all 78 starting bands, the connected 126-place map, the costs of both vault paths and both choices in five crisis positions. A setting or an influence cannot establish equivalence to another game.
- The expanded candidate was made available to the owner. Final release checks and an additional graphics pass follow. The earlier map baseline and tags remain intact.

## Frontier expansion · R7c · rehearsal for the larger map

- Fresh release checks will follow two groups on the road to Waco and wait for the actual Pride threshold. The camera counter reports the IDs of moving pieces so the test can identify the intended traveler. The final recording will include a tenth scene with the illustrated Rose.
- Ran syntax checks on all seven changed modules. The first full browser rehearsal stopped on an outdated timing assumption in Dallas. The new timing and late campaign seeds were checked in the simulation. A clean browser replay, regenerated evidence and the single-file release remain pending.
- A proposed visual and rules overhaul was reviewed in an isolated checkout. Its map and input experiments inform the next graphics pass. The private release retains its own promises, vault, equipment and campaign state.

## Wasteland · R8a · field lighting and dry terrain

- The owner withdrew the proposed overhaul. Its code never entered this branch or the playable site. The pre-change build matched the owner's live copy byte for byte at SHA-256 370d85ab5960c65db1476f473df1c39a8b949d2633a015247fc90f397e49effc. The trial map and interface were discarded. This phase starts from the existing 3D campaign.
- Derived a second relief layer from 400 zoom 9 Terrarium tiles and registered a NASA Blue Marble mosaic to the existing topography. At eye level the soil and roads now show cracked clays, exposed aggregate and eroded road paint. Three photographic skies, directional lighting and distance-dependent scattering replace the procedural cloud bands.
- Compared lighting using 4 views and then tested 7 ground views including the Dallas convoy, Eden, Fort Stockton and the full map on local WebGL2. No console, shader or GL errors or network requests. Additional surface, road, ruins and vegetation work precedes the final offline regression and site update.

## Wasteland · R8b · drought-stressed vegetation

- Replaced dense rounded tree stands with crooked trunks, partially burned crowns, broken pines and sparse mesquite. Different angles of the same cuts form the close and distant foliage. Eroded ledges use a scanned rock surface. Brush color, density and size vary with region. Eden's separate vault conditions remain visible.
- Inspected another seven local WebGL2 views on the same seed and lenses as R8a. All seven were error-free, including the six-wheel truck and a ground-level survivor band.

## Wasteland · R8c · glass, paint and moving vehicles

- Three prefiltered sky probes now light the materials. Glass, concrete, tires, painted metal and hardware use different reflection, roughness, pitting and corrosion. The Metal finish shares this lighting with the campaign. The illustrated linework remains available.
- The six-wheel truck has curved body stampings, lathed tread profiles, a guarded winch, split windshields, steps, lights, roof hardware, antenna, water emblem and tank fittings. Exhaust and dust move behind active convoys without changing raycasting or consuming campaign RNG.
- Rendered six lighting and material studies and two successive three-light tests of the moving water truck from Dallas. Both truck runs passed offline, with zero console, shader, network and GL errors. Next are the damaged city fabric, road shoulders and environmental effects.

## Wasteland · R8d · ruined roads and building interiors

- Instanced wrecks, stripped cabs, broken asphalt barriers, direction markers and sagging power lines now follow the existing highway network. Each vehicle keeps a buffer against the paved and dirt roads and avoids marked town centers. The road layer contains 34 wrecks, 37 poles, 14 concrete barriers and 14 markers. No scenery takes orders.
- Rebuilt the office towers with individual bays, gaps, damaged slabs, exposed cores, bent iron and damaged lights. Perimeters have thin wires, patched walls, collapsed concrete and exposed rebar. These changes do not reveal map intelligence.
- All 136 automated tests passed after R8c. Verified five initial road views, two placement studies, five close views of towers in Dallas and Houston and six additional perimeter views in Dallas, Fort Stockton, Austin and San Antonio. No browser, GL or shader errors or network requests. Approach occlusion in the high desert and the coastal water remain under review.

## Wasteland · R8e · Gulf Coast, high desert and download size

- The Gulf now uses a displaced surface, two wave trains, sky reflections, shallow sediment, broken foam and a separate inclined shore with driftwood and stones. Rivers retain animated current. Bank and wave geometry are culled outside the camera view.
- The town arrival camera samples terrain between both band positions and the eye. It lifts the initial approach to clear a ridge at Fort Stockton. Orbit, zoom, the statewide camera and close tracking remain available.
- Removed texture information outside Texas with a 29-texel skirt. Local tests retained 2048-square scans and reduced the game from 10,113,572 to 8,786,101 bytes, before further changes. Looked at both versions of the statewide map. Compared photos at the coast, Fort Stockton, Dallas and Houston. Passed four final camera checks, following five water and six shoreline tests. The earlier full offline build passed title, start, Waco, overview and a 390×844 phone screenshot. Full P7 follows the remaining graphics work.

## Wasteland · R8f · airborne dust and the opening view

- Added a seeded, tiled density map with self-shadowing. Two drifting levels and a fine turbulence field change with the sun angle and weather. Explored territory still clears with the same intelligence field. Tightened the opening view on larger screens. Waco and both starting bands remain visible at 1366 × 768.
- The initial render caught an invalid four-channel texture assignment. Corrected the swizzles and rebuilt. Tested Dallas, the statewide view and a 390 × 844 touch layout on the corrected offline file in Chromium. Zero console, shader and GL errors, warnings or network requests in those views. The full release playthrough is still outstanding.

## Wasteland · R8g · reliable first frame

- Load terrain, metal, trees, skies and prefiltered lighting using a shared Three.js loading manager. Decode vehicle and yard textures before drawing the first shot. The previous frame is retained when switching daylight until the new environment is ready.
- Replaced the obsolete image count in the independent release check with a source manifest and a byte-for-byte search of the offline file. Verified 26 images, five fonts and the packed 3D head geometry in the R8f file.
- Tested seven isolated views from Fort Stockton, the Dallas squad, tanker, Rose, Scout, Oracle and a second formation across three light settings. No browser errors, shader or GL failures, warnings or network requests. An area of rippling light over the tanker's shadow is under review. No campaign data changed.

## Wasteland · R8h · contact shadows, visibility and victory capture

- Compared eight isolated layers of the same convoy. The warped patch below the cab came from the raised fog surface where it crossed the low camera. Fade that surface close to the eye and keep the distant shroud and vehicle dust. Add six contact points to the terrain for animated axles or a three-person squad. A first visual check caught an oversized shadow on the tiny map boots. Corrected the inverse projection and added an assertion for the exact sole radius.
- Passed both new contact tests and four follow-up camera checks on the corrected kernels. No browser, shader or GL errors, warnings or external requests. Rose retains the raised leg and the protected composition from the supplied design.
- The offline Dallas rehearsal reached the Republic verdict on day 50. The end-screen screenshot test appropriately failed after capturing the overlay at zero opacity. Open panels at 92% opacity and require full opacity before recording, including an explicit result and review control check. A fresh full run is under way. No verdict or image thresholds changed.

## Wasteland · R8i · smoke and the aftermath of combat

- Allow individual settlement chimneys, open fires and recent battles to share a wind-driven smoke pass. A region that saw a recorded battle burns for three days, smolders through day six, then keeps its damaged wreck until day fourteen. Rendering uses the public battle log, so loading and saving need no migration.
- Both campaign record tests passed. Examined six city shots with fires, then four close-up shots of Houston at different intervals in Chrome for Testing. Checked all three damage states and the return to the original street.
- The repeat full rehearsal passed the day 50 Republic verdict and image measurement. Other late positions are still being tested. The published build stays on the previously verified version during the revision.

## Wasteland · R8j · ground detail and a compact recording pass

- Batched discarded tires, broken concrete, metal roofing, cans and drums into the roadside scenery. Five close WebGL checks covered Eden, both Dallas bands, the Rose outfit and an active march. All compiled without browser or GL warnings, errors or external fetches.
- scripts/capture-reel.mjs follows the camera and simulation in the offline game. Verified 80/80 frames in a 768 × 432 AVC cut of a Dallas water shipment to Waco. The final simulation hash is 9be26e8ccb31e96a. The capture advances renderer time at a fixed rate and records discrete moves between days.
- R8h clean-file rehearsal reached the late Eden position and found a 7 px overlap between the third-band roster and radio dispatch. Keep the existing viewport gate, add a dedicated regression case and fix the HUD before the final run.

## Command screen · R9a · less chrome in the way of orders

- Reduce the persistent roster to portrait, band name and activity. Open the band for morale, numbers and Needs. Keep threats, discoveries, cache status and urgent events visible. Expand the region line to inspect salvage and lore. Move navigation tools into Map and small-screen campaign tabs into Manage. Leave the camera, Play/Pause, speed and Next day at hand. Preserve keys and make raster lines opt-in for new profiles.
- The campaign briefing has a destination shortcut based on a legal Move preview. It leaves the order to the player. Extended the browser routes to check a no-cost Waco preview, cycle time speeds while paused, expand and close region info, and use the phone menu.
- Passed all 778 desktop fixtures at 1366 × 768 including the late Eden case and 306 touch checks at six dimensions. Verified the opening screen of the rebuilt offline application visually. Full interactive replay and mobile gestures will run after the remaining UI changes.

## Campaign setup · R9b · the current nation and the first road

- Present one starting dilemma at a time on the existing illustrated cover. Six quick crests now include Eden. All 39 nations remain in the searchable register. Consolidate the cover and responsive rules into one stylesheet. Keep the seed, saves, tutorial, model viewer and moments in reach.
- Tested the new cover with the longest legal decimal seed. The old input spacing let Continue overflow 2 px at 320 px. Corrected spacing and reran 40 title states at each of 11 sizes, from 320 × 568 to 1920 × 1080. All 440 measurements passed.
- Extracted firstSurvey and tested it against all 39 openings. Every suggestion is uncharted, reachable and legal, with identical campaign state before and after preview. The existing Move command still owns validation and costs.

## Character animation · R10a · continuous grips and a pose preview

- Use one pair of weighted meshes on a standard survivor at both map and inspection detail. The rifle has its own pivot. Each arm solves independently to the real grip with upper arm, elbow and wrist joints. The insignia moves with the shoulder, the earned ribbons stay on the torso and the neck can turn separately. Unarmed survivors have a different opposing swing. The flock uses hinged hocks, level talons, wing roots, neck and tail in both views.
- Six arm tests checked both grip positions and orientations, swing and the loop seams. All 78 starting figures passed the sole test twice, once per mesh detail. Recorded 3,682 human pose samples plus 194 bird samples. Six field studies and 80 offline portraits rendered without GL, browser or shader errors.
- Added Watch, March, playback and single-frame controls to band inspection. A clean-file playback test paused, stepped, switched, turned and zoomed, then verified reduced motion and an unchanged hash of 98981acb5588d1e8. Passed 778 desktop and 60 focused mobile layouts. The Kit camera cropped the end of a long gun, so widened its framing for the next run.

## Editor models · R10b · animated starting casts

- Export a matched pair of GLBs per selectable country. Keep these optional files outside the standalone game. Checksum the bytes and verify each archive before delivery. The 39 nation packs total 182,245,825 bytes.
- Khronos Validator 2.0.0-dev.3.10 reported zero errors and warnings for all 78 exports. Blender 4.3.2 imported each armature and sampled nine poses apiece for all 156 actions. Every motion loop closed. The flock takes 1.025 seconds per stride, distinct from the 1.2 second biped stride. The longest observed seam error was below 1e-16.
- Added the procedure in scripts/crew/README.md and per-band counts and hashes in artifacts/frontier/nation-exports.json. Browser-specific campaign decorations and dynamic lighting stay in the game. The separate five character designs passed both geometry and animation checks again.

## Character animation · R10c · figures at map distance

- Replace both block figures and stiff passerby pieces with a smaller bone rig using the hero grip solver and stride. Each biped has 16 pivots plus a seventeenth when carrying a weapon. Capture three walkers in a single skinned draw, with distinct local transforms, path headings and stride distance. The flock and five optional designs retain their own silhouettes and rigs.
- Use a low metal plinth with a painted band and a chipped road surface. Return smoothly to the walking scale and bare ground as the camera approaches.
- Passed 14 grip, weight, seam, motion, batching and contact tests. The 77 ordinary distant variants are below 1,800 triangles each. Chrome rendered six field studies and another four plinth checks including Shale, Dallas, the flock, Eden and Rose. No GL, shader, console or network errors in either set.

## Wasteland · R11a · wind and visibility

- Removed the floating fog sheet that cut through trees. Evaluate the shroud at the depth of the scene, using the terrain height grid to project the raised silhouettes along the view ray. Preserve the geographic exploration mask, animated discovery, storm weather and the near camera's clear view.
- Baked a periodic 768 × 768 × 96 volume with upwind absorption and light scattering into a 48 KiB texture. Two moving layers use that texture in the offline WebGL pass. The build never runs a native binary. The asset source includes reproduction instructions.
- Six Chrome field renders passed without requests, console, shader or GL errors. Inspected Dallas at two scales, the world outline, Eden and Stockton, and the rad-storm palette. The entire state remains covered wherever there is no survey.

## Interface · R9c · readable decisions and navigation

- Use shorter dialog headings, restrained emphasis and sentence case. Show one portrait per band. Put the leader, activity and two Core Norms together. Keep the seven weighted Needs visible, with a direct link to the most important shortfall under 65. When Pride reaches 100, write the effect beneath every Custom and put those choices first on narrow phones.
- Retain keyboard focus when switching bands and restore the originating control and scroll position when coming back from a nested detail. Label the back arrow separately from Close. Keep Tab and Shift+Tab in the current dialog.
- Passed 778 desktop screens and 498 targeted small-screen probes. Corrected the resize observer timing in the live test. At 320 px and 390 px the complete name fits and all three Customs are visible without scrolling. A real trip to Medicine and back restored 479 px exactly. Choosing Trail Finders by touch changed 4d689a0054af28e1 to d2a8a6ec5ed2ed55, matching the simulation. No browser, WebGL or network errors. Repeat via scripts/verify-bands.mjs.

## Interface · R9d · first campaign tests

- The old five-campaign assertion correctly flagged a change to the title screen. Test the exact six featured IDs, play through each briefing including Eden, and open the field report through Intel in the compact HUD.
- Both offline and WebGL2 contracts passed in Chrome for Testing from file URLs. The full catalogue still has 39 starts.

## Field camera · R11b · arriving in Waco

- In close view, tracking stays with the selected band as its last leg finishes. Hold the arrival position through the turn and let an escort fade as it crosses the sight line. A strategic view can still recenter on the destination.
- Three approach tests passed. Captured all 95 frames of the 768 × 432 road shot. On departure, arrival and finish the target stayed at (384, 216), GL returned 0, and the arrival and finish hashes matched at 4a786b4bd0b8631a. The whole MP4 decoded successfully.

## Materials · R11c · contact shade on fitted gear

- Build a directional visibility map of each assembled high-resolution figure. Soften indirect light in stitched seams and behind close armour, with local variations in roughness and normal detail under the light.
- Bake the five fixed designs in the art tools. Their combined 1,279,260 vertices use 575,105 embedded bytes. A clean rebuild matched the binary exactly. All five reported baked at runtime, and the maximum sample error was bounded by 8/255. Cache the last twelve fitted field kits and skip distant figures.
- Six tests passed for blocker distance, geometry, compressed runs, invalidation and eviction. Chrome displayed the custom and standard designs without shader errors. The offline Watch, March, frame step, equipment zoom and reduced-motion controls preserved 98981acb5588d1e8. See scripts/crew/README.md for reproduction.

## Interface · R9e · first orders

- Make the first-day route picker the primary action, show fuel and trip duration before an order, and reserve the clock highlight for active orders. Keep keyboard focus on Play as it becomes Pause. A short touchscreen tap on a disabled command now explains the block without issuing an order. Display at most one sign per highway.
- Show a dashed line along the actual roads, using the normal Move validation. Issuing an order replaces the preview. Trim the survey drawer, keep the destination in the visible part of the board, and preserve the player's heading. Prefer both towns, with a closer destination view near the edge of the state.
- The preview and issued route agreed for every origin. All 936 destination projections passed after correcting seven at the map edge. Verified 308 layouts across seven sizes and 778 desktop fixture screens. Using only visible controls, the offline Dallas and Eden journeys paused on day 3 at 4a786b4bd0b8631a and f916b1605d79fe02. The blocked transfer explained the shortage and did not change state. No GL, console, or network errors. Repeat with scripts/verify-first-move.mjs.

## Rendering · R11d · edge quality and roadside grass

- Full uses multisampling up to four samples on buffers of at most 2.1 million native pixels. The choice uses device density and the driver limit so it does not oscillate during movement. Adaptive follows contrast edges if multisampling is unavailable. Battery saver skips both extras.
- Rebuild roadside grass with curled leaves, seed heads and a common root. Flex depends on the distance to the root, and the shadow pass uses the same wind. Blend the lit leaf normals towards the sky for diffuse backlight.
- Passed four resolution tests. Chrome for Testing exercised six views across adaptive, full, battery saver and back to adaptive. It reported 0, 4, 4, 0, 0 and 0 samples. No GL errors, console errors, warnings or network requests. SwiftShader verified the transitions and the pictures. Hardware frame rates remain unmeasured.

## Interface · R9f · votes and equipment

- Open a proposal to compare immediate Trust and Standing by band before enacting a law. The preview and the order share one clamped calculation. On narrow screens, expand one policy at a time. Correct descriptions that could confuse a general effect, such as income from mayors, with a particular band's reaction.
- Replace four quantity buttons on each equipment row with one transfer-size selector and a larger minus/plus pair. The selector resets on opening. Transfer controls name their amount, item and direction for assistive technology.
- Targeted law and simulation tests passed, including every nation and both need limits. Checked the interaction in an offline touch profile. Cancellation preserved 98981acb5588d1e8, the mayor vote reached 4b799d9fb3ec484b and the five-day wait blocked a second vote. Moving five rifles to the band and back passed through ce5773590509d4b6 before restoring the previous hash. The desktop and mobile rehearsal covered 790 screens and 1,204 targeted layouts. Repeat via scripts/verify-vote.mjs.

## Interface · R9g · map, supplies and campaign selection

- Open a nation by name from a single selector. The title has six controls on a fresh file. Keep model selection on the cover, put the seed in Settings and group the catalog filters into one selector on narrow screens.
- Use one map layout on desktop, tablet and phone. Selecting the band or a destination opens just that sheet. The forecasts and weather sit under the four supply totals. Manage groups eight actions, including the log and goals. Keyboard focus returns to the trigger when a menu closes.
- The sparse map names up to four adjacent unsurveyed locations by direction and keeps the first survey suggestion visible. Unnamed points remain interactive. Map → All labels brings back names, rivers and road shields. Incoming travel orders show the cost and time before dispatch.
- Tested the suggested destination across all 39 nations and the local label rule across 126 map regions. Two-day Dallas and Eden trips reached the independently simulated hashes. The panel templates passed 790 desktop checks plus 1,113 screens at each of six touch sizes.
- The isolated map check found 12 visible controls in Dallas, five secondary map points, and no console errors, warnings or external requests. It opened the equipment menu from the keyboard, recovered focus, read the daily inventory change, opened the capital workshop, restored full labels and selected a small pin. The initial and final campaign hashes matched.

## Interface · R9h · Dallas and Fort Stockton

- The paired endings exposed a perspective error. Shale's campaign now makes Rusk's coalition the opposing force from the briefing to the result. The coalition's demand is an indemnity, with its own deadline, dispatches and way to refuse the next payment. The other 38 starts still face Shale and CALIX at Fort Stockton.
- Format the original dispatches when displaying them. The new wording leaves stored events and deterministic campaign hashes intact. Eden's victory features the vault and Shale's victory features his army.
- Four focused tests passed. All 39 opening objectives identify the right capital. Both payment agreements handle payment, default and repudiation. Two full campaigns reproduced the existing military victory hashes `c3e95b0cf509bb9e` and `e7bd39df0222cfbf`.
- The standalone build and the full browser trials are recorded separately below once checked.

## Frontier recheck · P6 and save continuity

- Rebuilding reproduced the candidate SHA-256 `1bf5cd051b9489cbd7b681fd91f033c08843e63a118cdc1d62edce1d4718424c`. All 176 tests passed, with zero skips. The seven interface trials cover 790 desktop layouts, 6,678 smaller layouts, keyboard focus, the first survey by keyboard and touch, a law preview and a transfer of five rifles, three Custom choices, and pausing and stepping a 17-bone figure.
- The final 50 seeded campaigns ran through 18,250 days. The median was 99.767 ms per year, the slowest was 295.256 ms. Each campaign reached at least 16 Customs, seven discoveries and four crises. Lone Star won 18, Austin 11, Alamo eight, Shale seven and the Brotherhood six. All first verdicts, final hashes and other non-timing rows matched P6. The time samples retain earlier slower runs on this shared machine.
- Replayed 39 additional pairs of campaigns with daily restores and extra saves during the turn. The 8,831 restored states included 346 councils and 5,695 in-progress journeys. Checkpoint and final hashes agreed across 8,182 active campaign days.
- Checked each of 78 founding GLBs and five optional field GLBs in the player archives against the Blender export reports. All 83 include a bound skin, vertex weights, no external resources and both Watch and March for 166 clips. The terrain and buildings are static. The game articulates vehicle axles and suspension separately.

## Frontier recheck · P7 clean-directory playthrough

- Tested the 9,884,738-byte offline HTML in a new temporary directory with no companion files. Chrome for Testing 141 and WebGL2 through ANGLE and SwiftShader passed on 67 screens covering 1,070 controls at 1366 × 768. Zero overflows, console errors, shader or GL errors, warnings or external requests. Lowest measured palette contrast was 7.07 to 1.
- The independent Dallas replay matched all 50 checkpoints, including day nine’s save, reload and restore. The Republic won on day 50 at `102a8e583fd82ed4`. A separate profile with storage blocked restored the campaign from both text and JSON. A damaged import left the active state untouched.
- Imported six additional positions through the file input. Checked the ultimatum from both sides, the displayed Dallas objective, Fort Stockton on day 221, Dallas on day 216, Austin's defeat and Eden's year-end victory. Recorded the two military victory captions in the report.
- The SHA-256 of each of the 26 original 1366 × 768 PNGs in `artifacts/gate3` matches its report entry. The six mandated PNGs are included. The game digest remains `1bf5cd051b9489cbd7b681fd91f033c08843e63a118cdc1d62edce1d4718424c`.

## Frontier recheck · P7 restores, distribution and illustrated guide

- The deployment service reported success for the owner-only Site. Its version record matches the source commit whose index file matches the tested distribution byte for byte. The access check confirmed one owner and no other audience. No public site was created.
- From Junction, Eden reached all five restoration states on days 1, 3, 4, 6 and 39. The final hash was `65b7fd9bb89318e6`. The imported day-38 example reached the same final state on the following day.
- Regenerated the eight example saves and reimported each through the browser’s file selector. Ran 13 paths across 32 screens, including both decisions at five councils and the day-173 and day-126 payment agreements.
- Added the illustrated, offline `FIELD-GUIDE.html` to the optional pack. It needs no JavaScript. Its local Play links open the game at the relevant moment. Outcomes stay inside collapsed disclosures until selected.
- The packer checked the distribution, saves, guide, credits, sources and six required PNGs. After extraction, the guide passed at five sizes from 320 to 1366 pixels wide. Followed all ten Play links, confirmed the scenario selected in the game and checked that no turn began automatically.

## Frontier recheck · P7 field models and convoy

- Ran the campaign model test on a clean local copy of the standalone HTML. The copy and original still matched at the end. Rose kept her Ink finish through camera movement and reload. The Metal assignment produced a different hash. Reassigning Ink and then restoring standard equipment reproduced the earlier hashes.
- The renderer fixture passed terrain and moving-band raycasts, shroud reveal, 126 map anchors and the outbound and return journey of the six-wheel convoy. The water tank and supply bed changed with the load.
- The field roster test rendered 78 starting uniforms plus the day 143 Dallas pair. The opening renders had 78 different pixel hashes. The test checked coverage, shaders, insignia, 11 headgear designs and Custom ribbons. Replaced all four roster sheets and the model-selection and ground-camera images.

## Frontier recheck · P7 nation register

- Opened all 39 starts in the packed game. Checked 326 views, including Eden’s two miniatures and an 86,654-triangle model for The Final Feast. All 39 councils reached day 7 and their responses produced the same hashes in the UI and the separate simulation. The 34 non-core starts recorded an opening policy.
- Compared the opening roster, home regions, chosen policies and post-council hashes against fresh campaigns. For Eden, replayed the 17 orders and checked the places seen, restoration progress and save round trip after each of the five discoveries. The restored vault on day 39 still has hash `65b7fd9bb89318e6`.

## Frontier recheck · P7 touch and campaign moments

- Replayed all ten built-in moments, the separate main and moment autosaves, both Big Bend outcomes and the Austin needs under drought, storm and coercion. Opening a moment left the main save unchanged. Thirteen phone screens passed at 390 × 844 and 844 × 390 with no console, renderer or network errors. All testing used emulation.
- The portrait recording followed Eden from the nation list through the order preview, both days of the journey and the ground camera at Brady. The recording and first-order trials agreed on all six campaign checkpoints. The touch trial restored the same final hash from a manual save. Verified 12 taps, 375 encoded frames at 20 fps and 18.75 seconds of H.264 playback.
- A separate comparison caught a difference between the portable campaign examples and two built-in moments. The normal browser convoy left the Waco cache in place. The moment collected it, changing Dallas stock by the Houston assault. Keep the full comparison in place and fix the starting order before final release.

## V5 · Match the Waco relief stop across entry points

- A Waco discrepancy found by the release replay came from an implicit collection of salvage in the built-in convoy. Both the day-nine decision and the later Houston expedition now leave that cache in Waco, matching the player walkthrough and its existing portable files.
- Reproduced the missing order flag with a failing regression. All 13 focused simulation and rendering checks now pass. Audited all ten playable moments. The example builder now compares full decoded states as well as hashes for each of its eight files.

## V5 · Keep the 3D map visible while it moves

- A reproducible WebKit capture showed a complete HUD over a cleared map. The Waco arrival briefly changed the backing width from 1,366 to 792 and back. Holding the surface fixed removed the dropout. The renderer now scales the two offscreen passes, then displays the moving image in the original canvas. The full-size pass still renders directly at rest.
- Use the standard rendering device string where available across the tabletop, portraits, model gallery and work sites. Firefox now avoids the deprecated extension and its default heading style warning. Camera photographs restore both the display and map resolutions.
- All 58 targeted rendering and interface tests passed. In simulated desktop and touch tests on Firefox and WebKit, Dallas and Eden reached identical third-day states. All 16 captures had terrain across the 32 sampled tiles. Neither route resized the map. The new camera and coverage trials will also run on the isolated release before publication.

## V5 · P6 annual comparison

- Two new isolated runs completed 50 seeded campaigns each. The first peaked at 299.145 ms per year and the second at 245.898 ms. Their simulation rows matched all earlier samples, including verdict days and year-end hashes. Historical timing misses remain recorded.
- All five core origins won campaigns. Lone Star led with 18 of 50 wins. Every campaign met the Customs, discovery, crisis and Dominion requirements.

## V5 · P7 first journey on three browser engines

- Passed both visible-control routes on Chrome for Testing 141, Firefox 142 and WebKit 26. A 1,366 × 768 keyboard campaign reached Waco and a 390 × 844 touch campaign reached Brady on day three. Both states matched independent simulation orders in all three engines. Each engine decoded all 27 embedded images and loaded five fonts.
- Each of the 24 captures had visible map data in 32 of 32 tiles. No canvas dimensions changed while the camera moved, and no errors, browser warnings or external requests were recorded. Synthetic tests at both sizes reject a labels-only screen. WebKit used explicit blocking of network URLs so local file loading remained available.
- The reports cover the new 9,885,372-byte HTML. Its SHA-256 is 011f71d5d29db82c38a49f146becd4bf942ce52dcec1ec5eeccb7265bf4e8c91. The full offline campaign and packaging checks are separate.

## V5 · P7 close camera, camps and workers

- The 1,366 × 768 engine trial held the visible surface steady through an orbit, returned to north, approached the band and settled at native size. The standalone game also passed all nine quality and orientation trials including the 4× anti-aliasing setting.
- The older field fixture counted transforms that carried entire meshes. This missed workers walking inside a stationary skinned mesh. The new check compares deformed boot coordinates in world space and verifies articulation at the ankle across two poses. All 84 restored field sites passed in ten categories. The minimum boot displacement was 0.0135 board units and the minimum change in ankle angle was 0.470 radians.
- Checked 252 camp positions for land, grade and spacing and 372 near and distant model pairs. The separate engine fixtures record software-rendering timings. Campaign performance on a physical GPU has not been measured.

## V5 · Simulation, embedded assets and first field order

- All 181 tests passed, including the file-only WebGL2 contract, rendering, touch projection, the band and settlement rules, camera motion and the convoy regression. Two decision audits returned the same records for all ten playable moments.
- The Waco audit now checks every item in local storage on days seven and nine. The water rises from 24 to 34. Food drops from 3.2 to 1.3 because two crews draw rations there. The railhead retains 56 scrap and 34 caps. The guide now explains how to leave the cache for others and when to clear the checkbox.

## V5 · Every starting government survived the save comparison

- Compared day-by-day portable restores against continuous play for all 39 nations, including the unsigned seed boundaries. All final days, outcomes and hashes matched the pre-update record. The 8,831 restores covered 8,182 active days, 346 meetings and 5,695 travel states.
- A workspace restart interrupted the separate browser trial on day 17. Restarted that trial with a fresh temporary directory and the same verified build. No results are carried from the interrupted campaign into the release.

## P7 · Stable WebGL surface and baggage check

- The isolated 9,885,372-byte build with SHA-256 011f71d5d29db82c38a49f146becd4bf942ce52dcec1ec5eeccb7265bf4e8c91 completed the Dallas run, six later scenarios and the separate storage-denied profile using file URLs. The final Dallas state was 102a8e583fd82ed4 on day 50.
- All 50 comparisons, 67 screens and 1,070 controls passed at 1366 × 768. The 26 new images include the six handoff views. No console messages, GL errors, layout overflow or network requests were recorded. The minimum text contrast was 7.07.

## P7 · Individual opening portraits

- Rendered each of the two starting models at all 39 origins and both survivors from the day-143 Texas save. Each new WebP digest identifies the exact pose used for the matching PNG. The 78 opening views remain distinct and all four contact sheets match the earlier captures.

## P7 · Compact panels on the current surface

- The current build passed 790 desktop layout fixtures, 6,678 fixtures at six smaller sizes and the controls for the quiet map, vote, band transfer and motion inspector. The gait test reached a different pose after a single step with the campaign unchanged.

## P7 · Restoration replay and private site refresh

- Replayed the five stages of Eden under seed 2077. The day-39 hash is 65b7fd9bb89318e6. The three renderer captures and actual orders travel with the report.
- The owner-only Site published version 5 from the offline build recorded above. Both the saved commit and the deployment matched the verified archive. Access remained limited to the owner.

## Power armor · Mechanical checks

- Built the T-51 suit from the supplied front three-quarter illustration, completing the unseen legs and backpack as interpretations. Added Patrol, Foundry and Recon as original designs. These are visual assets for the next build.
- Measured all six telescoping actuators, knee and heel alignment, support under each foot and the loop seam for Watch and March on all four armor rigs. Corrected an initial 0.6 cm separation between the heel pin and barrel by increasing their overlap. Each heel retains at least 3.05 cm of engagement on the measured gait.

## V6 • Armor exports and the requested access change

- At the owner’s express request the existing ChatGPT Site now serves version 5 publicly. A fresh Sites read confirmed both the current audience and the policy switched to public. Future builds should use the existing public audience. Do not publish playthrough data or working directories.
- Validated each of the four exported GLBs with the Khronos validator and imported each in Blender 5.3.1. Four rigs with 29 bones each pass Watch and March. The optional download includes four individual studio packs and a smaller GLB-only set. The recorded manifest includes animation, geometry, archive, render and round-trip checks.
- The source reference supplied a three-quarter T-51 view. The unseen surfaces and the Patrol, Foundry and Recon variants are original interpretations. Art alone does not supply equipment.

## V6 • Seven travelers and four armored looks

- Built the three gunslingers, surveyor, masked duelist, sample reader and mace bearer from the supplied images. The characters are adult guest designs. They are independent of the OWB government and origin registry. Hidden sides and accessories are original interpretations.
- The two additional studios export the same articulated models used in the game. All seven passed the near and distant pose, contact and loop probes. The trio also passed validation and Blender reimport. The updated gallery prepares sixteen outfit stamps and 1,360,407 bytes of baked visibility.
- An early stride pushed the Warden’s knee through the robe and a subsequent attempt caught the back hem on the ground. The separate left and right panels now follow the working leg. scripts/crew/clearance.mjs measures 161 Watch and 193 March poses at both detail levels. Sampled lower-body radial clearance above 19 cm exceeded 2 cm, the hem stayed at least 2.47 cm high and the two grip centers remained registered. This is a sampled geometry test, not a cloth simulation.
- All five appearance tests pass with the larger set. All sixteen looks and both finishes round-trip. The live public version and committed offline release remain v5 while the advisor mechanics and fresh integration checks are in progress.

## Public model studio and campaign advisors

- Published the public studio at /studio.html with 16 rigged looks. ChatGPT Sites version 6 kept the version 5 game at the root. Verified the studio file with 26 checks per engine on Chromium, Firefox and WebKit.
- Added 13 optional recruits drawn from supplied designs. Achievements and radio calls open two paths to contracts. Three offices govern service bonuses, trust and instruction. Original guest stories remain separate from nation history.
- All 181 tests passed against the simulation changes, including thirteen advisor cases. The campaign browser build still needs its advisor screens and release checks.

## Traveling crew exports

- Validated the Ash Warden, Geiger Witch, Filter Duelist and Vault Ranger exports with the Khronos validator and Blender 5.3.1. Saved the studio portraits and package hashes. The four GLB files retain 15 or 19 joints per rig and both clips.

## Advisor balance trial

- Replayed 50 matched pairs of 365-day observations across the 39 starts. In each pair the two bots shared a seed, start and strategy. Only one recruited, posted and taught with advisors. The regular stopping games matched all 50 advisor verdict hashes after interleaved save and load.
- In this sample, the advisor bot won 21 times and the baseline won 17. The bot paid 50 retainers, kept 80 promises and repaired 20 breaches. The trial covered all thirteen recruits. Treat the difference as descriptive, not a measured human advantage.

## Playable recruitment and a first week in Eden

- Added Manage → Advisors and N. Inspect the original guest portraits, open their animated models, pay or make a promise, fill three offices, rotate advisors and select a student for a Veteran’s one-time lesson.
- Learn to play or #learn starts Eden in an isolated exercise. The first week uses real movement, needs, appointments, research and a two-way crisis. Keep playing writes a separate Practice slot. #nation-<id> selects a starting nation without starting a campaign.
- Verified both paid and promise routes and both council choices in simulation tests. Chromium completed both guided routes and 31 checks against a regular campaign, preserving existing saves. Tested 126 layouts at 10 sizes from 320 × 568 to 1366 × 768 with no scrolling or spill in Chromium, Firefox and WebKit. Full release tests in progress.
- Two independent 50-seed sweeps matched earlier yearly hashes. All 100 timings were under 300 ms per campaign, with maxima of 287.208 and 254.059 ms.

## Repeated 3D inspections and first-week replay

- The viewer keeps one inspection canvas, clears its GPU resources on close and reuses the context. The Firefox test opened three different travelers, checked that the context survived both reopens, then finished all 21 save and campaign checks and 51 layout checks without a warning.
- The hosted title and model studio now link to the selected figure in the companion catalog. The offline file stays self-contained. A second build path supports testing a release candidate in parallel with its predecessor.
- Added a read-only replay of the two teaching routes and the recruitment campaign. Shared the deterministic 50-pair trial between the independent release check and the evidence writer.

## Field register · Portraits, dioramas and website links

- Built the catalog from 39 fresh games and a separate Dallas day 143 save. The data check replays each first trip, compares the game records with all 80 uniform photographs and checks the 16 studio portraits. The first Chromium tour covered 23 rendered views and 24 layouts.
- Added the public shortcut from the studio or campaign setup to the selected character in the collection. Exiting the linked Eden lesson clears the tutorial route. Each web entry has an embedded star, avoiding an implicit icon request under the offline content policy.
- Created a 1440 × 2412 cast sheet with all 16 Blender photographs, advisor posts, abilities and retainers. Added the catalog builder, the browser inventory trial, the local website handoff test and a read-only verifier. The final cross-browser pass is a separate release step.

## Advisor campaign • player instructions and practice

- Added a first-game walkthrough to GAMEPLAY.md and the field pack. It distinguishes the announced Afterworld design and the original Texas campaign. The optional practice slot keeps a first week in Eden separate from the other three slots.
- ADVISORS.md covers all 13 guests, their introductions, fees, duties, promises, training and service. It distinguishes appointments from the three additional armor appearances. START-HERE.txt describes the first road, first hire and save to use.
- Release files will be packaged after the clean-directory playthrough. The public version remains available throughout the checks.

## Advisor campaign • website paths and save continuity

- Tested the same three staged HTML files in Chromium, Firefox and WebKit through a local web server. Each engine loaded Marshal Calder, switched to the T-51, started and resumed Dallas, chose Eden, inspected Viridian and returned from practice. No unexpected requests, console errors or warnings occurred.
- Replaced an isolated copy of the previous public game with the new file in the same Chromium profile. Its manual save was made on the road. Autosave, manual, separate moment and exported JSON all matched the reference states. The continued campaign appointed Mara without resetting the journey.
- Game digest 796b960c5a495bbd29701e8595fb62fabba411eae320abd3ae1d4b1b790598df. Deployment is a separate step.

## Advisor campaign • standalone campaign and clean-folder run

- Stored the 11,249,070-byte playable HTML and 26 screenshots from a fresh folder, including the six requested 1366 × 768 PNGs. SHA-256 796b960c5a495bbd29701e8595fb62fabba411eae320abd3ae1d4b1b790598df. All 196 tests passed.
- Chromium 141 with SwiftShader completed 1,078 controls on 67 screens without overflow, warnings, errors, unexpected requests or GL errors. Rechecked all image hashes and independently replayed 30 orders, 50 Dallas states and six imported late games. Dallas formed the Republic on day 50. A second profile exercised blocked storage.
- The optional viewer and model register are packaged separately. The advisor trial, annual timing samples and additional device and field checks accompany their respective phases.

## Advisor campaign • public Site version 7

- The owner asked for public access. The existing ChatGPT Site now serves the campaign, 3D register and standalone studio. The provider returned a successful deployment. The version’s source and deployment matched, and both the access policy and active setting were public. The project guidance now distinguishes static distribution from server-side processing.
- Public game https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/ with #learn for practice, /models.html for the full collection and /studio.html for the sixteen field figures. No account data, play history or personal saves were uploaded.
- The archive was limited to the hosting manifest and three HTML files. A local tour tested 23 rendered models and 24 layouts. File hashes are retained in artifacts/phases/p7/register/site.json. Browser-based verification used identical local files.

## Advisor campaign • annual observations and paired campaigns

- Six fixed-seed runs reproduced all 50 annual decisions, results and state hashes, including the market and band statistics. The release pair, runs 2 and 6, peaked at 254.059 and 285.524 ms per simulated year. No winner took more than 18 of the 50 verdicts.
- Retained all 300 individual timings. Nine exceeded 300 ms, including four in run 3, four in run 4 and one in run 5. Peak across the six trials was 733.617 ms. Each observation is elapsed CPU-runner wall time and excludes rendering.
- A separate controller comparison recruited all thirteen characters across 39 starts. That strategy won 21 seeded campaigns, compared with 17 for its paired baseline.

## Advisor campaign • first-week touch recording

- Recorded the lesson with visible touchscreen controls, following the scouting pledge and the records vote. Checked the exact state after each decision, the separate save, the 3D viewer and 24 moving poses. Verified 1,301 video frames at 390 × 844 and 20 frames per second. The separate H.264 clip is 2,541,089 bytes.
- The read-only check compares 20 taps with the independent tutorial route. It also reads the player handbook and confirms each fee, radio date, benefit, first-contact requirement and promise against the simulation.

## Advisor campaign • corresponding results on three engines

- 13 advisor pages, 21 state changes and reload points, 31 practice steps and two council results matched across Chromium 141, Firefox 142 and WebKit 26. Each engine produced 51 advisor screen measurements. All 126 layout samples passed at each of ten sizes, from 320 × 568 to 1366 × 768.
- The Node replay repeated every practice decision and compared all fifty paired campaign years with the saved file. Both the oath and paid outcomes matched. The three shared saves were unaffected by practice. Added in-game recruitment images to the handbook.

## P7 supplement • Rig export and campaign wardrobe

- Compared 95 GLBs with the recorded file hashes and checked animation channels in both Watch and March. The total counts the Ink and Metal exports of Rose separately. Matched 78 captures of the sixteen studio appearances in Chromium, Firefox and WebKit.
- Changed the same Dallas band through every appearance, compared the persisted campaign with an independent simulation after each change, reloaded each of the four suits plus Ash Warden, then restored standard kit and the original state hash. Chromium reported no failed shader programs, warnings or external requests.

## P7 supplement • First patrols, menus and small screens

- The Dallas keyboard route and Eden touch route reached day three with hashes 4a786b4bd0b8631a and f916b1605d79fe02 in Chromium, Firefox and WebKit. Both arrived without canvas resizes. All three engines decoded the 27 images and loaded the five embedded fonts from the offline HTML.
- The 1366 × 768 run tested 790 layouts. Another 1,113 fixtures ran at each of six emulated sizes. The seven title controls, supply forecast, keyboard focus, vote and rifle transfer, band choices and pose controls all passed. Refreshed eight screenshots from these captures.

## P7 · Thirteen Promises in Eden

- Played a continuous campaign from the vault in Junction to day 155. All thirteen travelers agreed to a promise in place of a retainer. The Austin water trade closed the final contract on day 48. After refusing Shale and rotating the three posts, each traveler reached Legend with their lesson still available.
- Exported four positions, reproduced the ZIP twice, checked every file and re-imported all four in Chromium. Verified 34 screens at 1366 × 768 and the same hashes in the browser and the rules engine. Checked teaching the Medics with Rose and the Watch with June.
- Included a route card, a spoiler break and the autosave warning. These are generated game positions. The public build keeps personal campaigns in the browser.

## P7 · Compact phone model controls

- Fixed the bottom edge of Standard kit on a 568 × 320 landscape phone. Put the two actions side by side and tightened spacing for other low screens. The separate studio shares this stylesheet. A direct comparison showed the game and studio differ from the public version only by that CSS, and the model register differs by its linked build checksum.
- Captured the actual panel for each of the sixteen looks in Chromium, Firefox and WebKit. Resized the rendered markup at 57 sizes using the opening menu and longest starting band label. All 5,472 layouts passed. The real touch run also saved two photos, started Eden with Rose, and continued an existing save unchanged.
- Kept the public build active while testing the new files. The candidate game checksum is 1443762517cdc39ff1e743d406fd212b3620d0c11e1d3df0735fb28f14fc52da.

## P7 · Public field register inventory

- Selected every scene offered in the public version 7 register and checked a WebGL frame, program status, draw count and triangle count for each. The automated walkthrough now distinguishes places with a single original scene from characters with no location variant.
- Verified 587 choices across 16 character looks, 80 band entries, 126 places with their available states, and three loads for each of 39 convoy liveries. Replayed all 16 assignments, four powered suit restores, and the change back to standard kit. The three engine tours and 80 band portraits matched the uploaded pages.

## P7 · Offline guide on phones

- Included the four Eden positions and spoiler-separated route in the full player archive. Verified the archive, imported state digests and visible autosave warning. The original eight-save download remains separate.
- Restored the Try a moment shortcut in the compact field guide and linked its new Thirteen Promises section. Tested both section jumps and available targets at 1366, 768, 390, 320 and 844 pixels. The full ten-link and tutorial trial runs against the release package.

## P7 · Compact update in a clean folder

- Rebuilt the standalone game at 11,249,334 bytes. All 196 automated tests passed. Chromium ran from file in a new directory with WebGL2 and SwiftShader. Checked 67 screens and 1,078 controls. Recorded zero overflows, console warnings, exceptions, WebGL errors or external requests.
- Verified all 26 PNG hashes, 30 orders, 50 campaign checkpoints and six imports through day 365. Dallas secured the Republic. Checked both sides of the Dominion war, a defeat, year-end ranking and denied-storage fallback.
- Replayed both the cash and the oath paths in Eden. Chromium, Firefox and WebKit reached the same 21 recruitment states and 31 practice steps. Verified all three local web routes, the upgrade of an earlier journey, slot isolation, all sixteen assignments and restoring standard kit. The compact build remains staged pending annual and studio checks.

## P6 · Annual repeatability of the compact build

- Replayed the same fifty 365-day campaigns four times. All 200 first outcomes and final states matched, as did every simulated statistic. The winners were Lone Star 18, Austin 11, Alamo 8, Shale 7 and the Texan Brotherhood 6. Every year saw at least 16 Customs, seven discoveries and four crises.
- Recorded every timing in the release log. Two samples in run 7 and three in run 8 missed the 300 ms wall-clock target. Both of the next complete sweeps passed every seed. Their slowest years were 270.043 ms and 280.820 ms. Timings are from Node on shared CPU, independently of WebGL.

## Public version 8 · Compact model controls

- Checked 16 models in 78 offline captures and 95 model exports with their animation channels. Each engine also checked 23 scenes and 24 register layouts. Deployed the three static HTML files after comparing the archive bytes and trial records.
- ChatGPT Sites confirmed that version 8 succeeded with public access at https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/. The public project retained its URL and save origin. The game, model register and studio digests match the release. Browser journeys ran on those bytes in isolated files and a local replica of the three paths.

## P7 · Startup, collection and control checks on the published files

- Repeated all 587 model choices on the exact register deployed in version 8. Each item matched the expected character, location state, band or convoy cargo. Replayed every assignment and the return to standard kit in a clean campaign.
- Checked the opening trip by keyboard and touch, map gestures, supplies, model playback, equipment transfers and votes. The phone panel test covered 42,298 control positions. Replaced the field guide images with captures from the final game.

## P7 · Replayed the compact campaign and portable files

- Used the game from public version 8 (1443762517cd). All 8,831 portable restores succeeded. Loaded the eight campaign examples for 13 browser trials and verified 32 screens. Eden reached Paradise on day 39 at 65b7fd9bb89318e6.
- Recorded all 20 taps in the guided opening, matched 50 paired adviser years and independently imported the four Eden saves. The fourth import has all thirteen recruits at Legend rank. After changing posts and teaching a second lesson the day 156 state matched c87d155a148a94f4.

## P7 · Field controls on the compact release

- Replayed the field controls in the version 8 game for photography, journey planning, council promises, field supplies and market negotiations. Verified the camera and model controls against the selected band and convoy.
- Recorded all nine resolution and resize trials. Checked the final state, render dimensions, browser messages and offline resources in each report.

## P7 · Campaign controls and offline field pack

- Restored all ten campaign moments against their independently calculated outcomes in public version 8. Replayed the Austin needs and both Big Bend paths, checked the convoy scene and verified that the main campaign survives leaving a practice moment.
- Checked the field pack against its checksum list. Opened all ten linked positions and the guided first week from the extracted HTML. Checked the companion guide at 1366, 768, 390, 320 and 844 pixels.

## P7 · Field equipment and camera

- Checked the regular, deployed and moving models against the published version 8 file. Followed the band, orbited it in photo mode, reloaded its appearance, swapped the finish and returned it to issued kit.
- Replaced the engine reference frames and retained the motion report. The Iron Spur setup, assigned and metal looks have distinct hashes. Reloading and undoing the assignment restored the expected states.

## P7 · Checked every starting nation on the public game

- Opened all 39 starts across 326 screens and replayed the Eden restoration to day 39. The final hash was 65b7fd9bb89318e6. The campaign file used for this check was the version 8 public game.

## Public build 8 • final replay and camera record

- The clean offline game matched the 30 Dallas orders, 50 Dallas checks, six late campaigns and 18,250 annual day steps. The independent audit also verified all 39 governments, 13 advisor promises, older saves, all 587 gallery choices and the 95 rig records.
- Recorded all ten camera positions and transitions in 491 frames at 24 fps. Decoded the full recording and both smaller H.264 copies. Verified 491 distinct thumbnail hashes per copy. The separate, longer Blender character film is still rendering.
- Rechecked the phone lesson, field guide and portable positions. The playthrough, procedure and reports are under artifacts/phases/p7. The next build updates terminal hardware and field materials.

## P4 and P5 • steel terminal and higher resolution field materials

- Replaced the title controls, supply rail and equipment panel with an original steel console. The plate, keycaps and ten inspection wells use embedded images. All menus operate the existing campaign. There is no tape player.
- Restored the outdoor scans, rendered the stock illustrations with Cycles and added scored paint, oxidation and cloth to the 3D surfaces. The title screen leaves the model map unallocated. The viewer now shares the source pixels and releases its own texture when closed. A four-visit test found one more outstanding texture per visit before the fix and zero at every close afterward.
- Re-rendered 80 band uniforms and photographed the sixteen detailed outfits. Added the portrait index and terminal guide to the field pack. The 3D viewer and equipment triggers have nine specific offline tests. The candidate game, studio and model collection match their separately built copies. P6 and P7 checks follow.

## P7 • room for the pressed map switch

- After 205 tests passed, the first full desktop playthrough found two pixels of vertical scroll during Map switch travel. Reserved that space within the key surround. Kept the travel distance and original control labels.
- Both Dallas and Eden now open Map in the layout check. The first ten checks passed on five desktop, portrait and landscape viewports. Repeat the whole check on 36 sizes and the clean-directory playthrough on the revised bytes.

## P3 / P7 · Issued and presentation armor

- Fitted the supplied T-51 design to the campaign rig and the turntable. Refitted helmets, facepieces, gauntlets, curved chest plates, hoses, shoulder hinges and paint failure for three field variations. Powered soldiers retain the two-hand rifle grip, national seal and honors. Rigid shins and boots have independent weights. A chosen appearance still takes precedence.
- Rebaked static visibility, the selectable portrait strip, and 80 campaign portraits. The command dock follows the actual issued armor. All four suits passed piston and contact checks at both resolutions. The field check passed 156 selections and 3,682 biped contact samples. Twelve focused tests passed, including the capped distant skins and equipment-to-portrait identity. The earlier console build passed 67 Chromium screens. The new offline file still needs a fresh release run.

## Suit and field workshop masters

- Rebuilt the four standalone power suits and the campaign export set after revising the heavy field rig. Updated the portable model checksums and the four workshop renders. These are optional editor files outside the HTML.
- Workshop output includes rigged models, turnable .blend scenes and full-resolution plates for the heavy suits. The 39 nation packs each contain two starting uniforms.

## A first expedition with the player's own bands

- The opening console offers the existing Eden practice and a live guide. In a campaign the six checkpoints read actual scout availability, travel, depleted supplies, band condition, equipment, ideas and objectives. Guide navigation is interface state and never spends resources or issues an order. The first-week panel and HUD remain available afterward.
- Routed field figures around surveyed buildings and kept coastal approaches on land. Updated the close camera and gave map pins keyboard and pointer activation.
- Ten focused guide, camera and route tests pass. The live-guide browser trials on Chromium desktop and Firefox at 390 × 844 walked from the menu to the end and matched the independent simulation at 4a786b4bd0b8631a. Full release tests will run against the final build.

## Portable high-resolution material set

- Generated 1,024 × 1,024 paint, surface and tangent-space normal maps for iron, leather and canvas using the field renderer’s wear algorithm. The editor version keeps the original geometry, joint hierarchy and animations. Characters use embedded textures. The 78 uniforms share an external map library to avoid duplicating it across campaigns.
- The optional material workflow verified 16 self-contained characters and 78 uniforms using the Khronos validator. Both sets passed with zero errors or warnings. Reports, input fingerprints and map checksums are in artifacts/frontier/finish.

## P4 / P5 · Campaign standards

- The 39 nations have individual campaign standards made from the scenario's insignia and colors. The field uses the smaller version. The opening cloth adds a hoist, eyelets, frayed edges and a WebGL2 wind shader. Battery mode uses flat fabric. The cloth's seed does not consume any simulation draws.
- SOURCES.md identifies all 39 wiki file records for comparison. The shared game uses original campaign standards. The offline build contains no copies of the wiki flag files.
- node scripts/opening/colours.mjs compared a second render of every flag, checked all 39 field and all 39 weathered pixel hashes for uniqueness, and reported no external requests or errors. The color sheet and hash list are in artifacts.

## P3 · Editor material libraries

- Packaged the same 16 rigged studio models with shared PBR materials, complementing the standalone GLBs and 78 campaign uniforms. The external-buffer exporter checks every accessor against its original payload and validates the resulting scene and map references.
- The library passed Khronos validation on all 16 characters with zero errors and zero warnings. Reopened the Dallas, Eden, Rose and T-51, 16-character and 78-uniform ZIPs and verified all member hashes. Only the exporter, instructions, validation and archive records are checked in.

## Compare the camera takes at full picture resolution

- Measured two matching Flint poses using Blender 5.3.1 with unchanged scene, animation, lens, origin, light transport and denoising. FFmpeg measured Watch at 35.61 dB and 0.981218 SSIM and March at 37.14 dB and 0.986637 SSIM. The record carries the scene, poses and frame digests.
- Keep twelve samples per pixel on the five core takes and Flint. Use six denoised samples per pixel on the remaining ten characters. This affects the separate video only. Each film still checks every frame, pose coverage, source scene, rig, duration and both video encodes. The core film passed against the original studio record. Additional chapters are still rendering.

## Show both starting bands and simplify the nation dial

- Give every nation a pair of campaign portraits and an original, weathered standard. Render each portrait separately from the campaign rig. The two actual 3D figures can be inspected together, turned, paused, marched or examined one at a time. Redraw the search list only when Browse opens.
- The 39-position control accepts the angled throw of the rim, a drag at its center, a swipe on the art, arrow keys or a wheel. The title now selects the same pair. Link directly with #nations or #nations-eden. Preserve the selected model and keep previews separate from saves and the simulation.
- Chromium exercised all 39 illustrated positions, 59 checks and 14 live figure checks in the design pass. On the narrowest phones, the live viewer previously allowed an internal scroll. The revised compact layouts put the dial in reach without scrolling. Full offline verification of the packed release follows separately.

## Repeat the fifty-seed benchmark and refresh every field portrait

- Recorded three new isolated measurements of the same 50 seeds and 365 days, including ordinary replay, terminal save checks and early-end observation. The non-timing output is identical across all three. Runs 11 and 13 meet the 300 ms budget for every seed. Run 12 took 331.695 ms on seed 2081. The timing ledger retains that miss.
- All 18,250 observed days per sweep ran. The five winners are Lone Star 18, Unity of Austin 11, Alamo 8, Shale 7 and the Texan Brotherhood 6. Each seed saw at least 16 customs, seven discoveries and four crises.
- Rendered all 78 founding uniforms and the two Dallas veteran portraits again with the current viewer. The source fixture digest changed. All individual images and all four contact sheets exactly matched the previous cut, with no browser, network or shader errors.

## Move the live-view control off the helmets on short screens

- The compact icon overran its control in touch Firefox. On a short landscape screen it also covered part of the forward helmet. Give the button a permanent View 3D label and move it to the lower corner of the glass on narrow, wide compositions. The manual explains how the dial, viewer and search work.
- Reassert the label size, placement and separation from the title and close key. Firefox repeated 168 representative views across eight sizes, including all 35 original failures, with zero overflows. Chromium checked another 88 views. Expanded hand contact checks use the actual power-armor geometry builder for every one of the eight heavy starts. All 20 armed and unarmed examples passed.
- The layout and manual changes do not affect game simulations. The new single-file candidate measures 24,810,929 bytes. Rerun the complete release suite before promotion.

## Verify the nation register and extend release checks

- The illustrated starting register links all 39 positions to their campaign preview and to the separate OWB wiki flag records. Reproduced the register from the scenario and verified 39 unique preview targets and 39 unique file records.
- The release audit now measures both live figures, screens, rig types, poses, probe sets and film timing. The Feast requires 11 joints for a bird and the actual human loadout for its companion. The upgrade test starts in the original desktop roster before switching to the dial.
- The single-file build passed 230 tests with no failures or skips. The data audit found 78 founding bands, 126 locations, 332 routes and ten playable decisions. The separate clean-directory browser playthrough is underway.

## Present both founding bands and compare their first patrols

- Verified 39 live WebGL duos in the same canvas, including the two armored Enclave units and the different animation rig on the Feast. The 78 silhouettes passed the individual visibility and color checks. The contact sheet uses these exact viewer frames and the campaign standards.
- Built an independent illustrated starting guide with search, deployment locations, both bands, optional discovery reports and one OWB flag record per nation. Replayed the first 78 expeditions and 37 salvage orders with seed 2077. Assassin City and the Cherokee Nation stop for a council instead. Verified arrival saves and the reported inventory against the simulation.
- All 39 cards, both foldouts and all 159 controls fit at six widths in Chromium, Firefox and WebKit. The 4,534,494-byte companion needs no connection for reading. The four-file loopback test now also checks a direct jump to Austin from the guide and retention of a separate Dallas save. Run it with the complete build before publication.
- In the first full P7 attempt the runner timed out waiting for the visible band drawer to settle on day 21, while several software renderers shared the CPU. The original timeout and checks are unchanged. Rerunning the same isolated file from the start before promoting the new game.

## P7 · Dial controls and paired WebGL models

- Verified the isolated v9 game in Chromium 141, Firefox 142 and WebKit 26. The combined 109 recorded views and 49 rig checks have no browser errors, warnings or remote file requests. Every nation change from a close inspection returned to both models. WebKit includes the short 568 × 320 landscape view.
- Firefox now tests dragging in a mouse context and handheld taps in a second touch context. In that engine enabling touch emulation suppresses the synthetic mouse move events. Chromium and Firefox took wheel input and the touch WebKit test dispatched a DOM wheel event. No changes to the game were needed.
- All 15 Chromium viewport tests passed for 159 states each, covering 27,890 controls. Firefox and WebKit layout runs and the final film remain separate checks.

## P7 · Off-device file and campaign replay

- Tested the isolated 24,810,929-byte game with Chrome for Testing 141, ANGLE and SwiftShader at 1366 × 768. The full run passed 230 tests, 67 views, 1,133 controls, 50 Dallas state comparisons and six imported endgame checkpoints. The 26 PNGs include all six required captures. A replay verified all 30 orders and the hashes of the game and pictures.
- No console warnings, execution or WebGL errors, external requests or layout overflows in this run. Local save, export, import and text recovery preserved the state with and without storage. A malformed file left the active state alone.
- The original parallel run timed out trying to open the band tray during the day 21 rad-storm. The repeat used the same build and timeout. The remaining work includes checking Firefox text layout at 1280 × 720, the model library, guide links and the public site.

## P7 · Optional offline flag press

- Added a self-contained optional press for owner-supplied PNG artwork. It writes a personal copy of Texas with the same wear pass and shader, substitutes the chosen faces in the 768-wide dial and 256-wide settlement textures, and includes no filenames or user markup. The stock game rebuilt to the identical SHA-256.
- Chromium accepted 39 different test designs, skipped an unknown tag and a duplicate, rejected a corrupt single, and checked the preview in six layouts. Keeping the two canvas contexts on the same rasterizer fixed a pixel mismatch after Restore. In a fresh directory the generated game loaded both custom textures and matched the stock Dallas state at 98981acb5588d1e8 after previewing Waco.
- The first custom copy test timed out at 60 seconds while waiting for the Waco control under concurrent rendering. The repeat confirmed the three briefing actions, used the same 125-second limit as the main campaign waits and completed. The optional press is a separate download. It sends no data to a site.

## P7 · Include the full place name in Firefox's title control

- Four long names measured two pixels beyond the clickable area at 1280 × 720 in Firefox. Confirmed in the actual file for the Last Lodge, Chickasaw-Muscogee Coalition, Shreveport Soviet and Last Patrol. Gave the button four more pixels of padding and reclaimed that space from the gap. The divider and title keep their original positions.
- Reran the four starts in Firefox. Each control now has identical client and content heights. The painted descenders sit inside the enlarged target. Rebuilt the game, collection and starting guide together. The new game hash is 1ac99f1922802b20f0d63ab75a3bf8dd6e3154ede9784ecab94dc9a84813f6f0.
- Restarted file checks for the new digest. The default software-browser pointer wait now matches the pilot's 125-second limit after timeouts under parallel rendering. All visibility, layout, state and renderer assertions remain unchanged. The simulation, timing target and annual trials are unchanged.

## P7 · Studio previews for the original five and the three riders

- Recorded the 20-second first chapter and the 12-second riders cut in Cycles. Verified the mesh packages, rig poses, both H.264 sizes and the decoded frames. The three riders use 288 frames at 24 fps with a separate close and walking view for each character.
- The short cut uses the first three subjects from the longer guest sequence. The films are optional downloads. In the game, the dial uses paired portraits and View 3D renders both models interactively.

## P7 · Dial playback, saved outfits and the four launch pages

- Tuned the dial through Dallas, Abilene, the Alamo, Austin, Fort Stockton and Junction. Decoded all 216 screen images, 11 ZzFX cues and 13.5 seconds of the new recording. Opened both models together and compared them in motion before returning to the dial.
- In Chromium, Firefox and WebKit the first patrols guide opened Austin with the Dallas outfit still saved as b0385578d5c7c3f7. Repeated the upgrade from an older edition with separate manual, automatic and moment slots. The three original hashes survived. The old export also imported successfully.
- Repeated the optional PNG press and clean personal copy test for 1ac99f19. All 39 input designs stayed distinct, both texture sizes carried the mark, and the opening Dallas state was 98981acb5588d1e8 after the Waco preview.

## P7 · Start a nation directly from the portable comparison guide

- The website uses the same origin for the campaign and all 40 actions in First patrols. The separate downloadable guide can only point at the web game. Added a starter ZIP and included a local comparison guide in the field pack so the 39 nation links and Eden lesson open the HTML beside the guide.
- Opened the two local files in a temporary folder with spaces in its name. At 390 × 844, confirmed all 40 relative links, searched for Eden, tapped See on dial, verified the flag, position 06 and the untouched campaign state. Checked the new field guide link at five widths from 320 to 1366. The wiki records remain optional external links.
- The new field pack check also compares the portable guide with the original after substitution of the target paths. Checked both local links in the terminal handbook and the personal flag import record. Testing the actual extracted archives follows the clean campaign run.

## P7 · Check every flag texture and both models at each stop

- The WebGL viewer visited all 39 positions on the revised file. Confirmed both silhouettes, gear and joint counts and saved 39 pairs as transparent PNGs. Firefox completed 2,385 opening checks across 15 screen sizes and 27,890 controls with no overflow.
- Added an optional export from the inspection sheet for all 78 textures, clean and worn. All 78 PNG hashes matched their recorded checksums. Reopened the two flag archives and the band archive and compared every file. The clean flags alone use under a megabyte compressed.

## P7 · Check the dial on a phone and at the desktop target

- Chromium checked all positions, opening controls and 14 model views across 59 interactive screens. Verified the 28 captured PNG hashes. Put the phone progression and the Lone Star comparison in the instructions. The project page now opens with the playable Dallas selector.
- The separate GLB audit reread the 95 exported models, checked their embedded skins and joints, and verified the motion channels. Reran both versions of the Eden tutorial in Chromium and matched 31 steps.

## P7 · Fit both outfit modes at 57 window sizes

- WebKit exceeded the original 90-second navigation wait while other software scenes were rendering. Repeated the complete three-engine launch without lowering process priority. WebKit, Firefox and Chromium each opened the real file and passed all 1,824 combinations of outfit, viewer mode and viewport. The 5,472 measurements have no failed layouts.
- The earlier isolated playthrough reached Eden’s year-end state b7be92c1aeb6c483. Its last panel took too long for the animation-frame visibility probe. Retained that failure locally. The renderer and pass criteria are unchanged. Now allow a 180-second cold load, and poll the panel's computed opacity every 150 ms independently of animation frames. The new full run has matched the Dallas result on day 50.

## P7 · Play from the clean file through both endings and the year review

- The 24,811,118-byte single-file build 1ac99f19 passed all 230 tests. Chromium opened it locally with SwiftShader and completed 67 screens, 1,133 control checks and all 50 Dallas replay checkpoints. The least text contrast measured was 7.07 to 1. No overflow, external requests, console errors or warnings, or GL errors were recorded.
- Dallas formed the Republic on day 50 (102a8e583fd82ed4). Replayed six late saves including the CALIX demand and Eden’s last day. The decision audit matched all 30 orders. Stored 26 captures, including the six required PNGs, in artifacts/gate3.
- Extracted the two-file starter and verified both SHA-256 sums, the 40 local entry links and the Eden selection on a phone-sized screen.

## P7 · Check the full selector and both Eden practice paths in three engines

- Chromium, Firefox and WebKit each checked 2,385 opening layouts at 15 sizes. The 83,670 control checks had no reported layout failures. All 109 interactive views passed, including 49 live rig views, wheel and touch navigation, search, cancellation and direct links. The separate full-roster pass counted both figures at each of the 39 stops.
- All three browsers matched 21 advisor states and 31 practice steps, including the day-seven paid hire at 20a72012168284df. Each engine also checked 126 layouts across ten viewports. These are Linux browser tests with emulated viewports.

## P7 · Put all 39 dial stops in one phone preview

- Captured the final file at 390 × 844 with double pixel density and 507 controls. Each tap had an audible cue. Turning the dial from the last position returned to Dallas without starting a game.
- The 3,402,774-byte H.264 reel holds the actual screenshots for 78 seconds. Decoded all frames, matched the 39 chapter starts to their source screenshots and verified the image archive. Worst mean byte error was 4.536 out of 255. The closest other screenshot scored 14.759.

## P7 · Compare the paired dial to the previous public save format

- Checked the previous public tree at 77c0ea83 and confirmed 35 identical simulation and storage modules. The new code read 156 slots, 156 JSON files and 156 text codes. Subsequent states agreed across 39 starts, with all sixteen looks and all ten moments represented. The test emulates browser storage in a Map. The existing version 5 browser test is independent.
- WebKit and Firefox loaded all embedded images and fonts. On the first survey, both returned 4a786b4bd0b8631a for Waco and f916b1605d79fe02 for Brady. No route reset the drawing surface on arrival.

## P7 · Replay First patrols and the complete character studio

- Committed the standalone studio and starting guide next to the single-file game. The atlas replay matched both expeditions, the council outcomes and the salvage checks for all 39 starts. The guide embedded in the starter still points to the neighboring HTML file.
- Reopened the exported files to check the rigs and animation channels in 95 models. The separate studio test captured all 16 selectable figures across 78 screens on Chromium, Firefox and WebKit, including the narrow phone and short landscape layouts.

## P7 · Exercise physical controls and the running clock

- All three engines passed 92 selector actions each, with 140 full screens in total. Measured a further 2,088 terminal layouts and 17,892 controls at 36 sizes. Releasing the inspection screen left no large viewer textures held in four consecutive changes.
- Turned the model, issued and returned five rifles, tried all rates while paused and running and continued the same save (f608ec46487e88c2). The crisis at the end of day six stopped the clock on day seven (6d95097f0e34a510). Documented what each date means.

## P7 · Recheck loadouts and restore Junction from the two-file trial

- Equipped all 16 looks in the game. Reloaded each of the four armor choices and the Ash warden, then switched back to the as-issued Dallas uniform and recovered 98981acb5588d1e8.
- Captured three 1600 × 900 views of the moving patrol with the game's own camera. The independent Eden run reached Paradise at 65b7fd9bb89318e6. Verified its five milestone hashes and 17 commands against the previous release. The report writer originally assumed that an output folder ended in a separator. Verified and collected the four files from the adjacent paths and normalized the output folder for the repeat run.

## P7 · Capture the full phone lesson and recheck each advisor contract

- The 65.05-second portrait recording followed 20 actual touch inputs and 18 checkpoints, from sending the Vault Watch to Brady through Mara’s March cycle. The practice slot stopped at 8fd16cb2c23c782d. Verified every tap and the movie digest.
- Rechecked the handbook, the version 5 browser save upgrade, all three current browser profiles and 50 pairs of campaign years. Labeled the historical browser fixture as version 5 to distinguish it from the source-level version 8 comparison.

## P7 · Replay the contracts, council and route forecast

- The portable Thirteen Promises set reproduced all four files. The in-game run checked thirteen hires, three appointments, two lessons and one saved rotation across 34 screens. The Field Medics' water trade in Austin fulfilled the last promise to Rita on day 48. Archived saves matched both before and after extraction.
- Checked the route forecast with current cargo and with replenished stores. Replayed the council sequence through 34d32f6e0bdbc1f9. The desktop fixture passed all 790 cases and each of the six small screen sizes passed 1,113 cases.

## P7 · Check the model collection and align the four public files

- The production collection opened 23 3D scenes and passed 24 layout checks per engine on Chromium, Firefox and WebKit. Validated each WebGL program and checked the captures of the starting squad, gear, tanker and locations.
- Compared the offline game, studio, model register and guide with all four local web routes. Verified the clean folder report, required PNGs, all three selector and starting-guide runs, browser upgrades and both annual results before staging the Site.

## P7 · Deploy the paired selector on the public ChatGPT Site

- Version 9 of https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/ was active by 13:54:52 UTC on 23 December 2026. Sites confirmed successful deployment with a matching version, source and deployment ID. Both access records were public. The archive contains only the hosting manifest, game, model collection, character studio and starting guide.
- Verified the four HTML digests against the tested local files. All four paths were exercised together on a local web server with the same URL structure. Live status is from the Sites service. Full collection and supplementary replay evidence will follow.

## P7 · Check a downloaded single file against the project

- Added a read-only option for checking a separately downloaded file in Node. The verifier reads the HTML as data. Truncating the game to 1,000,000 bytes or flipping a single byte in the complete file both failed before the replay.
- The ordered checks still run as part of the full release check. The 24,811,118-byte player download matched the 26 PNGs, 30 orders, 50 Dallas checkpoints and 6 late imports. The run replayed all 18,250 days, verified the dial, checked the terminal and compared every first patrol.

## P7 · Ship the personal flag press separately

- Rebuilt the optional flag editor from the released game and compared it byte for byte with the Chromium-tested blank copy. Verified its size and hash in the dial audit. The press opens by double-click and adds local PNGs to a personal game.
- The four web routes, the default artwork and the campaign rules remain unchanged. No personal designs or test submissions are part of the public editor.

## P7 · Reproduce every offline file in a single build

- Bundled the 80 source WebPs for the model register. Matched each one to its figure, day and recorded hash, including both day 143 variants. The verifier compares the compressed bytes again inside the register.
- Added npm run check:build and npm run build:all. Both stage all five HTML outputs in a temporary directory. The read-only build reproduced the four web routes and the separate offline editor byte for byte, including the 39 illustrated patrols from Chrome for Testing.

## P7 · Exercise field work and sign the Austin charter

- Replayed the rural supply sequence through 90009a8445fef855. The market test initially checked the contents of the briefing before the title had finished its two display frames. The recording showed the correct briefing, so the test now waits for it to open before counting the buttons.
- Retained all original trade requirements. Surveyed Waco and Austin, traded 25 water, researched convoys, selected the delegation and signed on day 17. The final game and saved state matched at a3d9b940f44d1f4d.

## P7 · Deliver the dial on the public GitHub branch

- The requested feature branch advanced from 77c0ea83 to 7bb3d251 at 14:12 UTC on 23 December. The independent game check passed in the public export, including replays of the 50 simulation years and all first patrols. The repository kept its existing default branch.
- Retrieved the public deployment receipt from GitHub, then compared the remote Git object ID for each HTML file with the tested export. All five matched. The four public routes still use version 9. The offline flag press is a separate download.

## P7 · Rebuild the five files from a clean source archive

- Extracted the build sources, licenses, media and verified portrait inputs. The temporary folder started with no installed packages, prebuilt files or working directory. Installed pinned packages from the local npm cache, then ran the build with a fresh Chrome for Testing profile.
- All five outputs matched the public export and the working checkout. Saved the SHA-256 manifest and verified the matching standalone downloads again.

## P7 · Compare the opening surveys in all three browsers

- Captured the Dallas keyboard trip to Waco and Eden’s touch trip to Brady in Chrome for Testing. All eight images matched the measured frames. All 32 terrain samples were populated in each and the surface never resized on arrival. The ending hashes matched Firefox and WebKit.
- Refreshed the map, supplies, vote, equipment, small-screen band and model views. Stepping the animation and returning from the gear inspection preserved 98981acb5588d1e8. Exercised JPEG and PNG export and checked both portrait and landscape views.

## P7 · Render all 587 gallery options

- Chose every entry and variation in the running Chromium model collection at 55% raster scale. Verified 16 characters, 80 uniforms, 374 location scenes and 117 convoy combinations. Each drew geometry with linked shaders and zero WebGL errors. The separate full-size tours on all three engines covered 23 scenes and 24 layouts apiece.
- The printed roster still used the four previous suit pictures. Regenerated its last row and verified that the other twelve pictures were unchanged. The data, photographs and 3D collection agree again. Rechecked the four public paths, all 80 band portraits and the 16 outfit changes.

## P7 · Compare everyday saves and repeat the graphics transitions

- Played both a continuous campaign and a campaign restored every morning for each of the 39 origins. Counted 8,831 restorations, 8,182 days, 346 councils and 5,695 travel states. All ending hashes agreed. The only difference in the previous version’s report is the HTML checksum.
- The camera moved and settled on all nine combinations of graphics mode and screen size. The 1366 × 768 automatic setting used 683 × 384 during movement and restored full resolution at rest. Replayed promises, provisioning, field work, the trade charter and both camera assignments.

## P7 · Repeat the Paradise restoration and check moving cameras

- Replayed all 17 Eden orders. Two independent browser profiles produced the same council, screens and five milestone hashes, reaching Paradise on day 39 at 65b7fd9bb89318e6. The repeat run retained all three PNGs. Camera timing slightly changed the captured dust and water.
- Verified the orbit and ground camera on the same campaign build. Examined 372 near and distant settlement models, 252 camp centers and 84 moving workers across ten field site types. The settlement records reproduced exactly.

## P7 · Connect the printed headshots to the actual equipment icons

- Rebuilt the close-up sheet from the current helmets. The 12 guest photographs stayed identical. Recaptured all 16 head views in WebGL and compared the 480-pixel PNGs and 4,096 × 256 texture to their sources. The atlas matched byte for byte.
- Both the portrait generator and the print check now use the same packing function. Repeated the print with the previous helmets and confirmed it stopped before writing a sheet. The latest proof passed the full collection check.

## P7 · Package the verified campaign saves and field guide

- Loaded all eight examples on 32 measured screens, taking both sides of five open decisions. Replayed the ten moments, the opposing choices at Big Bend and the three needs forecasts in Austin. The separate lesson left the main save intact.
- The field pack contains a tested offline game, the illustrated national guide, both updated model sheets, eight example saves and four Eden checkpoints. Reopened the ZIP, checked each file and compared the game to the release. All five guide sizes, ten local moment links and the practice link passed.

## P7 · Offer a small download of the campaign positions

- Added the 74,718-byte ZIP for players who already have the game. It contains only the eight generated positions, the player guide and checksums. Reopened it, compared every entry with the original packaging pass and regenerated all eight positions from the game's scenarios.
- The release verifier matches all eight serialized files with their recorded imports and the shipped archive. Replaced the older moment selector picture with a capture from this build.

## P6 · Match the printed table to the recorded trials

- The public branch advanced to 6bee5bc4 at 15:16 UTC. Checked all five file IDs and the version 9 receipt against the independent export, including the eight-save archive. The release HTML has not changed.
- The comparison table still showed the timings from an earlier build. Recomputed the seed limits, observed days, means, maxima and highest winner shares from all five JSON reports. Both named 50-seed runs passed. The table links to the complete log, including 37 over-budget years in 1,000 measurements. Verified the seed and duration of the one miss in the latest 150 observations.
- The guide now shows how to run local comparisons without overwriting the recorded results. Checked all 320 relative documentation references.

## P7 · Follow Eden from the dial to Brady

- Recorded a new 390 × 844 Chromium touch session using the released game. Measured the additional Browse tap, selected Eden, surveyed Brady and opened the ground camera for a photograph. The 13 touch locations fit and all six recorded states matched. The preview spent nothing and taking the picture preserved f916b1605d79fe02.
- The silent 1,473,002-byte clip decoded as 380 frames at 20 fps. Matched the video digest, checked eight shots visually and corrected the old count in the guide. The recording uses emulated touch and a controlled clock.

## P7 · Use a consistent median in the timing history

- The first ten entries used the lower middle time, while the last three used the average of both middle times. Recomputed the printed table from all 650 observations using the same two-value average. Documented the lower percentile field in the raw reports. Verified every maximum and count of over-budget samples.
- All source measurements, campaign results, failure counts and release files are unchanged.

## P7 · Check the Rose assignment and rendering fixtures

- Selected Rose in the Dallas inspector and placed the Ink model on the map with two escorts. The ground camera turned 1.097 radians. All seven screens fit and the renderer reported linked programs and zero GL errors. Reloading kept ce31d44c653eda44. The Metal variant changed the hash and removing the assignment returned to the original 98981acb5588d1e8.
- Repeated eight renderer fixtures, including all 126 map anchors, shroud reveal, a departing water tanker, a returning supply truck and the two states of the Eden canopy. Refreshed all five PNGs and inspected the selector, band panel and two ground camera positions.

## P7 · Match the ten recorded scenes to the released campaign

- Captured 491 frames from the game with a controlled animation clock and offline WebGL2. Dallas starts at 98981acb5588d1e8, the water reaches Waco on day 6 at 4c00938af5dcc678 and a separate restoration in Eden ends at 65b7fd9bb89318e6. The simulation replay matched the commands and all ten shots. No failed shaders, console warnings, page errors or external asset requests.
- Both MP4s decoded into 491 distinct thumbnails and the full-size copy matched the recording. When inspecting the approach to Dallas I saw the low camera cross a wreck between frames 72 and 84. The original capture here preserves that behavior. A separate sample will use the tilt controls on the same release.

## P7 · Play all 39 openings from the dial and Browse

- Began with Eden and finished with the Final Feast. The fresh Chromium profile searched every name, selected every nation, visited each archive, reached a first council and kept its result. All 39 homes, votes, legacies and state hashes matched a new simulation. Recorded 326 screen checks and nine new PNGs. The minimum tested palette contrast was 7.07 to 1.
- Both Eden figures and the 86,654-triangle flock rendered successfully. Checked all 17 supplemental PNGs against their reports. Verified 95 rig records, 80 field uniforms, 16 studio figures and the ten campaign shots again. The session recorded no errors, warnings or external requests.

## P7 · Document the raised approach to Iron Spur

- Replayed the first 89 frames on the unchanged release. Pressed F and held E for 39 steps of 15 ms, then released E and refocused. The camera passed over the Dallas wreck. The initial state, Dallas approach and sight of the patrol each matched 98981acb5588d1e8. Compared every view from frame 70 through 85 with the first pass.
- The illustrated guide uses the tilt key available on the live build. It also identifies the brief obstruction on the default low path. Camera behavior in the shipped game is unchanged.

## P7 · Reload the Brady trip and turn the screen

- An isolated touch profile selected Eden, opened the map and managed the vault. Dragging from a pin gave no order. Pinching reduced camera distance from 5.35 to 1.98 and changed both yaw and tilt. The player then placed the order, took the two-day journey and saved in Brady. Reloading in landscape and taking a ground-level view both preserved f916b1605d79fe02.
- All ten 390 × 844 screens and three 844 × 390 screens fit. Checked the final landscape map, order tray and street view visually. The independent interface test also passed 6,678 fixture layouts and the three-engine opening routes. Touch emulation ran on Linux.

## P7 · Repeat the full release verification

- The independent release command passed on the final game and updated reports. It verified all 26 mandatory and additional game images, 17 supplemental PNGs, Dallas and six imported checkpoints, all 50 simulation years, the 39 openings and portable campaigns, the guide, the equipment and the full model register.
- The 27-line transcript also covers ten moments, both vault choices, advisor service, three browser engines, 50 paired years with and without recruitment, and the radio campaign that kept all thirteen promises. Verified all five HTML digests again. A second check of the active public Site found the same version 9 deployment with public access and matching source revision.

## Supplement · A continuous drag from Dallas to Eden

- The release replay was on GitHub at a2f250af before 08:00 Pacific. Two additional films use the unchanged public build with SHA-256 beginning 1ac99f19. Their recorded presentation clocks and added captions or touch positions are specific to the films.
- In a 390 × 844 touch profile, each of the 83 frames in one upward drag showed the selected nation’s two models. The March clock advanced from 3.60 to 10.24 seconds during the gesture. Both models were visible throughout the 168 live views. Chrome for Testing 141 reported no console warnings, WebGL errors or external requests. The selection reached Eden without starting a game.
- Decoded the 22.16-second portrait recording with all 277 frames and 13 game cues. The separate 815-frame tour uses F, E and F to raise the view over the Dallas wreck. Checked the two MP4 and chapter sheet digests against the copies delivered separately. The repository contains the stills and checksums.

## Studio · Complete all sixteen Watch and March performances

- The seven travelers produced 672 frames and the four suits produced 384. With the first five figures, all 1,536 original frames passed the geometry, pose, camera coverage and source file checks. The sixteen figures have two shots each, starting with a close view before a full walking cycle repeats twice.
- Compared all ten standard H.264 files and five contact sheets with their saved digests. The extra 64-second phone copy has sixteen chapters and takes 3,575,296 bytes. Decoded all 1,536 frames and compared each one with the master resized to 384 × 512. The mean structural similarity was 0.97533 and the lowest frame scored 0.94378.
- The chapter records and portrait sheet are in MODELS.md. Delivered the MP4 files separately. No game, editor, guide or studio HTML changed for these supplemental films.

## Iris Venn · hood, eye veil and signal pack

- Replaced the red locks with two sewn panels, a lined opening, temple fasteners and a pleated red veil. The three-lens sphere, aerial, fork, cables and twin tanks now share a backpack joint on the spine. The head can turn beneath them.
- Sampled the first visible surface across the face and the separation between the head and orb at map and inspection detail, with 49 poses in each clip. Both tests passed. The usual pose check also passed for all five original models.
- Updated the inspection cameras, title rendering, ambient shadows, portrait atlas and both character sheets. The 15 other portrait sources were byte-identical. No campaign rules or save fields changed.

## Iris Venn · editable rigs and textured exports

- Validated the 23-joint, 552,268-triangle GLB with the Khronos validator and imported Watch and March into Blender 4.3 and 5.3. The two round trips returned to their starting poses with zero measured drift.
- Rebuilt both texture editions, the five-character GLB set and the shared-map pack. Verified the material and animation records and checked all 95 editor files against their recorded checksums and channels.

## Iris Venn · paired title and nation dial

- In the first Dallas and Eden title tests, Iris’s staff covered part of the second survivor’s face. The companion now shifts with the size of the staff. When Iris stands in the rear, the glass also gives her hood clearance above the wordmark.
- Compared the custom outfit on the title and dial with both formation orders. Checked phone, tablet, landscape and desktop framing including 390 × 844, 768 × 1024, 844 × 390 and 1366 × 768. The other outfits keep their previous alignment.
- Added an Iris assignment and reload to the browser trial. The previous-save test can also validate the signed-off public version 9 alongside version 8.

## Iris Venn · build and annual simulation checks

- All 232 tests passed, including the close-up and map geometry tests. Two builds produced identical game, studio, register, flag editor and first patrol files. The game is 24,815,038 bytes.
- Replayed two independent sets of 50 campaign years at 365 days each. The first verdict and year-end state agreed for every seed. The slowest campaigns took 214.138 and 261.446 ms. No government won more than 36% of the sample.
- Kept the earlier timing misses in the shared log. Three of 50 measurements on the first concurrent render exceeded 300 ms. The following 150 stayed below that mark. Added a four-angle sheet taken from the WebGL model.

## Iris Venn · offline release and compatibility

- Rebuilt all five files from a clean extraction of the committed sources with the pinned dependencies. Each digest matched. The standalone game has SHA-256 62ddbf655ad63d8a2ccbb69f5ffda7917979c1f28eb1f38b353f333ad37c2e7c.
- Played the game from a new temporary directory with no network. All 50 Dallas checkpoints, six late saves and the storage-denied fallback passed. Captured 26 PNGs at 1366 × 768 and checked 1,133 controls across 67 screens. Recorded zero overflows, script or graphics errors, warnings or external requests.
- Checked all 16 field outfits and 1,824 fitting layouts, restored Iris in a Dallas save and followed the links between the studio, collection, patrols and game. Replayed the version 8 and 9 saves for all 39 nations through local, manual and text imports.

## Iris Venn · public version 10

- Published the tested game, studio, model collection and field guide on the existing public site. The hosting service confirmed version 10, the expected source revision and a successful public deployment. The standalone flag editor remains a download.
- The direct link to Iris is https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/studio.html#oracle. The saved file digests are in artifacts/phases/p7/register/site.json.

## Iris Venn · release timing log

- Added the four new trials to the offline release notes. Checked each of the 17 published table rows against the individual measurements and compared both final sets of 50 timings with their source reports. All 24 sets in the log share the same simulation digest.

## Iris Venn · direct access and solo viewer

- Added the direct outfit link and the recruitment options to the model guide. Rebuilt the standalone viewer for Iris alone and tested eleven views including Watch, March, close-up, pack, portrait, landscape and a 320 × 568 reload. All retained 23 joints, 552,304 triangles and zero WebGL errors or control overflow.

## Iris Venn · three-browser studio and patrol guide

- Chromium 141, Firefox 142 and WebKit 26 rendered 26 studio captures apiece. Each reported 552,304 triangles and 23 joints for Iris. The 1,824 game fitting layouts per browser had no failures.
- Built the 39-nation patrol handbook again, replayed its destinations and checked its controls in all three browsers. The local ZIP passed both checksums and all 40 links point to the adjacent game. Opened Eden from the extracted guide.

## Iris Venn · nation selection and collection navigation

- Each browser checked 2,385 title and selector states at 15 screen sizes. All 27,890 control measurements per browser passed. The model register showed 23 subjects at 24 layouts without errors.
- The four files referenced by the public navigation checks matched the deployed digests. Firefox, WebKit and Chromium all restored the dressed Dallas band with hash b0385578d5c7c3f7 and preserved the separate Eden practice slot.

## Iris Venn · advisor inspection

- Opened the Works profile and switched to Iris’s veil in the campaign viewer. The test checks the description, the active camera button and the shared WebGL context. Added the profile and close-up captures to the release notes.
- Opening and closing the inspector left Eden at 1f600c58ee5ca3a9. Chromium, Firefox and WebKit agreed on all 22 advisor states and the reload at bcc4d23a61875e7f. Replayed every state through the ordinary campaign commands.

## Iris Venn · formation and selector replay

- Captured and checked the two starting bands for all 39 nations, with a separate visible region for each. The 39 default company photographs kept their previous checksums.
- Replayed 109 selector views and 49 rig checks in three browsers. Matched 28 desktop and phone captures to the Chromium record, then checked the images and ZIP manifests for all 39 pairs and both finishes of the campaign insignia.

## Iris Venn · previous edition saves

- The read-only release check now replays all 39 origins against both sets of old saves. Repeated the full imports with each original source tree. Both produced byte-identical reports for 156 slot loads, 156 file imports and 156 text imports per version.

## Airwaves · record library

- Catalogued eight complete National Jukebox sides from 1912–1925. Kept recording dates, matrix and take numbers, performer credits and transfer digests.
- Restored and encoded 26 min 3.312 s. All eight decoded masters measured −17.8 to −17.5 LUFS, with true peaks of −2.7 dBTP or below. The build-time disc and level checks passed.
- Next wire the receiver, then test playback in the browser and share a field recording.

## Airwaves · Outlaw Trail

- Replaced the 1916 duet and ragtime picks after the listening review. Outlaw Trail now includes both sides of Carl T. Sprague’s Victor 19747, New River Train and two licensed contemporary Western instrumentals published in 2009 and 2019.
- Verified nine final masters and generated their source and credit lists. The new radio runs 1,570.296 seconds before looping. All masters measured between −17.9 and −17.5 LUFS.
- The new film direction uses the licensed 2019 Markus Lindner theme.

## Airwaves · Receiver and field sound

- Implemented AM tuning, per-station resume, seek, play order and automatic record changes, with separate film, music, ambience and effects levels. The panel opens from the title or HUD and responds to T. No audio starts without interaction.
- Restored 24 CC0 effects from seven contributors’ recordings and layered them with the terrain, mechanical controls, movement and events. Level adjustments, switching and muting leave the campaign state intact.
- Verified in clean Chromium, Firefox and WebKit sessions on the isolated 37,670,849-byte development build (SHA-256 5fd893b15d6b40d0c60142cd6f359fef373be1df9c861ecc07e1fb3445129bba). All nine songs produced a measured signal on the Web Audio bus. Ran the panel, mix and track list on eight viewports from 320×568 to 1366×768, checked reload and four field beds, and observed no console errors, warnings or remote requests. Campaign hash stayed 98981acb5588d1e8 on each engine. The Firefox reload assertion now uses the record playing at power-off even when a track ends during layout testing.
- Audio and terminal unit tests passed. This is an intermediate offline build. The release file and site still need the film, additional casting and new selector.

## Airwaves · First Light photography and mixing

- Built an offline Embree photography tool, original 19-shot screenplay and 24 fps timeline with captions, 3D vehicles with independent axles, animated cloth and a bridge to the campaign’s skeletal figures. Added the first nine setups through Dallas. No change to the in-browser renderer in this step.
- Reviewed sampled frames of all nine setups. Checked the rifle grip from a second angle and attached the flash to the moving weapon. Fixed a floating lamp bracket and added a continuous floor under the city. The full frame sequences are still rendering.
- Mixed the 69-second stereo soundtrack from the licensed Western theme, recorded effects, original designed effects and an original synthetic voice reading. The revised development mix measured −17.7 LUFS and −2.3 dB true peak. Auditioned the timing around the ambush and corrected the masking of the last word. Verified an H.264 and AAC excerpt from the first shot.
- Two timeline and rig tests passed, including cloth length and fixed attachment points, exact caption transcript and 1,656 total frames. Still to do are the last ten shots, encode, in-game controls, cast and front end.

## Airwaves · Armory, Austin and the first synced print

- Built the mission exterior, ammunition case, latches, gauntlet, political podium, election posters and patrol for shots 10–13. Refined the live guard rig, helmet and armor fittings for close shots.
- Rendered review frames from each setup. All six cinematography and figure tests passed. Conformed the first three completed rolls to the soundtrack and checked the resulting 310-frame, 12.917-second proof by sight and ear. This is a partial film proof.

## Airwaves · Fort Stockton and CALIX

- Built a convoy entrance with 63 marching troops sharing three independent patrol cycles, a pair of faction standards, flare stacks, a mechanical iris and a curved phosphor screen. Timed the surrender order to the four groups of teletype sounds.
- Inspected CPU renders from each setup. Reframed the marching line and iris, cleared the trucks’ path and replaced a moving reveal panel that leaked glyphs with separate curved masks. Full rolls still pending.

## Airwaves · Final road sequence and logo

- Staged two separate truck starts at Lone Star, the rising gate, a matching road pass and a beveled title cast from the bundled font outlines. Linked tyre rotation to integrated travel distance during acceleration.
- Every one of the 19 shot setups has rendered frames for inspection. Rechecked sign clearance and headlight timing. Three cinematography tests passed, including the staggered headlight test. The long render is still in progress.

## Frontier · Vault 25 and canopy

- Replaced the two Junction signs and sprout with a nine-tooth, rail-mounted pressure door. The two cast digits are consistent across near and distant models. SOURCES records 25 as the scenario designation.
- Added the merged metalwork material, cavity shading, actuators, vines and a tiered jungle. A closer opening and a smooth height correction frame settlement roofs as the player zooms in.
- Three geometry tests passed, including matrix equality of every plant in all five recovery states. Chromium rendered the first new seal in the offline game at 1366×768 with no errors, warnings or requests. Sun, moon and canopy studies passed separately. Recheck the reduced distant view and final camera during release.

## Frontier · Texas landmarks

- Model the Alamo facade and the pink granite Capitol with modeled stonework, dome, lantern and portico. Give entrances individual watch posts and remove redundant place names from the set dressing.
- Adjust sun, sky, camera clearance and horizon. Reviewed angled, close and night shots in the local render harness, including dome2 and earthbound. These are development shots. The public build remains unchanged.

## Frontier · At ground level

- Remove the band bases and repeated flags. Follow the surface with four short selection marks for the active band. Reduce the painted 25 to about 14 percent of the wheel diameter.
- Eight targeted checks passed. Inspected Eden, Austin, San Antonio and Dallas in Chromium with no reported warnings.

## Frontier · Shattered highway surfaces

- Weather the pavement with two scales of branching fissures, raised rims, lost lane paint and sand drifts. Share each impact between the terrain shader and 3D rubble. Keep all simulation rolls unchanged.
- Three repeatability and mask checks passed. Five development shots in Chromium, including a roadside close-up, reported no warnings. The latter also exposed a longstanding conflict between the line to Dallas and the grain elevators at Waxahachie.

## Frontier · Clear approaches

- Survey bypasses for twelve highway segments. Convoy placement, steering, suspension, roadside alignment, scorch marks and road paint follow the same centerline. Remove generic name signs over field sites.
- Ten tests passed including a 193-point clearance survey along each highway segment and both travel directions. Five no-warning Chromium views confirm the road curves around the bins at Waxahachie. The new bends leave space for 67 fixed impacts.

## Frontier · Outside the walls

- Build persistent ruins from 24 Texas city plans. Add shear failures, open elevator shafts, fire escapes, blast-damaged mills, vacant lots, wrecks and shop fronts with interrupted roofs. Give Dallas a severed multilevel freeway and Fort Worth a recessed regional office. Lower the remaining four caravan forts off their display discs.
- The desktop harness drew 422 structures and lots in this revision. Two placement tests passed. Reviewed Austin, San Antonio, Houston, Fort Worth and Dallas from the road and overhead in Chromium. Updated the broken span supports after review.

## Frontier · Boots and contact

- Remove the studio pedestals, using a transparent shadow receiver shared by both characters. Extend the six close contacts for tires and escorts with dynamic grounding for the nearest four standing bands. Preserve the invisible and raised-foot cases.
- Three analytical tests passed. A new offline file built successfully and the first nation title opened without overflow. The rest of the full-UI browser run continues.

## Frontier · Fort Stockton

- Replace the near-view stock tanks with welded vessels, cables, valves and working fill gauges. Model the optical assembly in the switch room, a moving travelling hoist and a separate time-driven WebGL material for both pools. These animations do not run the game clock.
- Inspected five Chromium renders in noon, evening and moonlight including the close optical assembly. No shader warnings or GL errors were reported.

## Airwaves · The Houston terraces

- Houston's surviving turnstiles, torn roof, stepped stands, orbital crest and repaired floodlights connect the sports and space economy in the Houston Rockets history, revision 24908. The stadium design is original. It stays on the board if the owner changes.
- Captured three angles and a night pass in Chromium WebGL2 in the Houston start, including views over the broken roof. All four reported zero GL errors. The new distant silhouette represents the same structure.

## Airwaves · Clear Lake

- The old orbital exhibit has a new inland footing, with exposed exhaust bells, four tail fins, a damaged service tower and a tracking dish over the control room. This is a visual interpretation of the Houston/JSC connection, not a claimed historical reconstruction.
- Checked the exhibit from the city, the shoreline, above the forecourt and at night in Chromium WebGL2. Moved the eastern paving back from the surf and checked all low mesh vertices against the coastal polygon. Eight targeted tests passed including deterministic dish motion and highway clearance.

## Airwaves · Skyline clearance

- Capital pins now project surveyed spires and rooflines from the current orbit. Labels respect the top rail, ease back into place at distance and stay hidden on undiscovered sites.
- Two projection tests passed, including 16 orbits around Dallas. At 1366×768 the Dallas opener and first zoom both cleared the tower and reported zero layout issues.

## Airwaves · Galveston Petro-Docks

- Shortened the loading derrick below Clear Lake’s roofline from the Houston approaches. The grounded tanker lists alongside a piled wharf with cracked storage tanks, refinery piping and a damaged distillation tower.
- Captured the pier, tanker, adjoining rocket park and view across the bay in WebGL2. All four reported zero GL errors.

## Airwaves · More ruined city blocks

- Added broken urban street grids, sidewalks, lamps, hydrants, office blocks subsiding over crushed floors and smashed shop canopies. Each ruin checks its corners and the length of each edge against the shoreline.
- Twenty targeted renderer tests passed. The city renderer built 401 dry lots and 480 sidewalk sections. Chromium returned no GL errors on five development views including the Galveston inlet and a close look at the crushed office floors.

## Airwaves · The approaches

- Built low suburban lots with collapsed roofs, fireplace stacks and short foundation walls, preserving the sight lines to nearby groups. Vary the way floors tear off each apartment block, from bare steel to sections of hanging slab.
- Five street and footprint tests passed. Six camera views in WebGL2 showed 451 lots including 50 new homes, 42 high-rise ruins and 474 remaining curb segments. No GL errors.

## Airwaves · Reunion Tower

- Made the observation deck, glazing, stepped core and broken geodesic crown part of the Dallas skyline. Dusk brings up the remaining bulbs, with less bloom on radio beacons and the road lights.
- Seven 3D closeups across Dallas, Austin, Eden and Fort Stockton ran without warnings. Checked the deck by day and the Capitol at night.

## Airwaves · Camera height

- Added a physical rise and drop control for inspecting the street and the roofs in close view. Keyboard and mouse alternatives use Page Up, Page Down and Shift with the wheel. Refocusing restores automatic height.
- Corrected a long patrol name that clipped a button. The real camera strip fit six desktop and mobile sizes and all moves preserved the same simulation hash.

## Airwaves · The grain belt

- Rebuilt the corrugated grain bins, screw housing, access ladders, patched farm roofs and tied sacking. Only a repaired drive runs. Picking a site clean removes the chute and scraps its hatches.
- Captured five daylight views across the elevator, Dallas and Abilene. Checked the final sacks at ground level and stripped bins by moonlight. All eight WebGL views completed without warnings. Restored and stripped appearances were staged for these inspections.

## Airwaves · Lone Star exchange

- Modelled Abilene’s trading house with a folded brass star, timber fronts, lit market, traders, grain bins, working wind pump and torn awnings. Kept the line of foot traffic outside each stall.
- Reviewed six Abilene camera angles, then checked the repainted facade, distressed awning and star at night and during the day in the browser.

## Airwaves · Road fires

- Added a ring of fieldstones and charred logs around camp fires. Burn barrels now have rolled edges, ventilation and visible coals. The shader gives the flame a hotter core and broken edges as it blows downwind.
- Six daytime and moonlight captures including street level inspections of a brazier and a fire pit. Chromium reported no GL errors or warnings.

## Airwaves · Military salvage

- Replaced the three close military sets with a damaged motor pool at Fort Hood, broken jet and control tower at Dyess, and the Fort Sam Houston medical depot with exposed floors and an ambulance. These are new scene models for the existing encounters. No new lore or free equipment.
- Reviewed daylit ground, flank and overhead views. Corrected the thrown track, wing marking and misplaced rocks. The four final browser views ran without GL or network failures. All 23 focused geometry, contact and road tests passed.

## First Light · Eden and the road

- Reframe the ambush around the driver's mirror, the broken star, an unmarked ridge and a gloved handprint. In the red jungle the smaller 25 is built with the same casting as the campaign door. The ordinal is a player request for this scenario.
- Rebuilt the lid, cornea, canopy reflection and scar at macro scale. Subdivided the warlord's face for the close lens and track his eye from the rig after each step. Ember light and the equipment identify the combatants.
- Checked the new Eden, CALIX, storm front, Shale, Hand Gang, cab and falling-star angles in Embree. The two camera rolls resumed. The last crossing, music edit and final playback tests remain in production.

## Airwaves · the faces at the crossing

- Rebuilt the mutant skull from the shared base mesh. Shale has a compressed brow, old wounds, a broken nose, a handmade eyepatch and an uneven bite. The Austin guard keeps both eyes and a different dental arc. Both wear an open sewn collar.
- The temple, brow, eyes, lip and jaw have separate skin weights. The film applies a second surface refinement and rebinds those same joints. A close look in Chromium covered four views of the veteran, guard and night scout with no browser or WebGL errors. All 33 tests across mutant expressions, grips, equipment and crowds passed.
- The commander's turn is staged for the new jaw and averted gaze. The full opening reel and the public release are still in progress.

## Airwaves · Shared facial sculpt

- Replaced the earlier brow and band on both named mutants. The middle study guides the bare crown, three incisions above the right eye, the visible eyes, the heavy jaw and the lower lip. Reused the sections at distance and in the film.
- 33 tests passed across actors, grips, crowd and facial bindings. Inspected both profiles, the two lighting conditions in WebGL and ten frames at Fort Stockton and Sweetwater. This is a cast check, ahead of the final film print.

## Airwaves · First Light picture and sound edit

- Replaced the earlier faction tour with 24 shots. The dispatcher and the chipped star carry the story, from the missing trucks to a near miss at Sweetwater and two staggered starts. The same skinned cast appears in the scope, in a curved visor and beside the overturned cab. A close-up hand rig handles the metal prop.
- Fixed the edit at 1,865 frames and 48 kHz stereo. Six cinematography tests passed, including release timing, captions, suspension of dialogue and coupled hands. Checked the impact proof through frame 513 and listened to the edited mix at −19 LUFS integrated, −2.3 dB true peak. Verified solo camera frames for the remaining shots. Full rendering and conform are in progress.

## Airwaves · Open visors and walking faces

- Raised the iron foundry visor on its pivot, fitted a full three-scar face beneath it and lifted the crowns clear of the incisions. Matched the distant crew. No mutant wears head straps.
- Blend independent expressions for the four-second watch and 1.2-second march. Keep longer, uninterrupted glances in filmed takes. Rebuilt eight founding characters for Austin, Stockton, Crusher and the Ironmongers.
- Ten portrait and crowd tests passed. All seven exposed or formerly masked mutants have moving eyes, brow, lip and jaw, with continuous pose and walk loops. Khronos validation of eight GLBs and eight retextured glTFs reported zero errors or warnings. The measured largest grip displacement in the portrait poses was below 1e-12 cm.

## Airwaves · A closed bite

- Replaced the single projecting row with two shallow, irregular arcs of eight worn crowns. Fixed the uppers to the palate and tied the lower incisors to a tighter mandible. Both arches have a contact bevel at tabletop and film resolution. The distant crowd has two separate enamel bands.
- Sixteen cinematography, crowd and rig tests passed, including sampling seven sections of the bite in both tense and relaxed poses, testing the watch and march seam on the seven starting mutant models and checking the distant mesh budget for the full roster.
- Retired the earlier Shale and reflection takes. The new camera passes include the exposed guard, the visor reversal and the distant Stockton column. The finished negative and the refreshed selector images are still in progress.

## Blueprint Bin · Roads
Started feature/blueprint-fieldwork at the Airwaves gameplay commit 4cd4a9c, leaving the separate film worktree untouched. Added optional surveyed itineraries and a round-trip convoy risk comparison. Both new dispatch and fog tests and all six journey tests passed. Existing commands keep their original route unless the player explicitly picks another.

## Blueprint Bin · Weather and field camera

The standalone game at ce83410 includes animated weather, surface and water shading, a moving cloud field, adaptive motion rendering and three camera memories per nation. Lighting and weather previews stay outside campaign saves. The hosted page and script fit the static asset limit and can be joined back into the exact offline file. The Sites service saved version 11. Its preview relay timed out.

The 50-seed sweep passed all balance and deterministic replay checks over 18,250 simulated days. An independent route search on the fully surveyed map matched the best round-trip survival estimates from Dallas to all 125 other locations. The three road tests and the camera memory and render quality tests passed.

## Blueprint Bin · Browser verification and publication

- The clean standalone HTML passed 271 tests on the rerun. The first run had a timeout in the six-nation UI test under concurrent software rendering.
- Chrome for Testing 141 on SwiftShader passed the offline campaign check at 1366×768 with 67 screens, 1,195 controls, 26 pictures and 50 state comparisons. No overflow, external requests, GL errors, console errors or warnings. Quick save, export and manual reload kept hash 5955f6c92bca2ec8 on day 9 with a convoy in transit and three Custom offers.
- The separate camera check held the same frame through a storm and drought, restored a tracked view, measured the controls at three narrow sizes and returned to an unchanged campaign. The journey check confirmed the closed market at Fort Stockton and dispatched supplies to Austin via Killeen on the selected 19-day route. The first attempt to send to the closed market timed out as expected for a disabled control. The updated test explicitly checks this refusal before dispatching to Austin.
- See artifacts/fieldwork for the balance report, full campaign, camera and convoy screenshots. SHA-256 of dist/owb-texas-3d.html is 961426d44afb64ccd0bfb94779d63b0cd0c08575095723d0f271558e27ba42b0. The public Sites deployment of version 11 succeeded. Hosted browser testing remains unconfirmed after the preview timeout.

## FPS salvage archive

Branch `fps-salvage` preserves the strategy release at 47027cb8 and adds the [asset index](fps/README.md). The game bundle and public site are unchanged. Blender 4.3.2 imported 118 unique GLB paths across the character and prop checks. All 101 character files exposed an armature and both Watch and March actions. All 14 .blend files opened without missing external paths. FFprobe read durations for 50 MP4s. The audio edit rebuilt in a temporary copy with identical SRT output, and the Alamo builder saved a fresh scene. No full film rerender, visual quality review of every asset, or FPS runtime test was performed.
