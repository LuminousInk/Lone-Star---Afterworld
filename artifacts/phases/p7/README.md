# Offline release checks

The [clean-directory report](../../gate3/report.json) identifies the exact HTML by SHA-256. The executable used was Chrome for Testing 141.0.7390.54 with WebGL2, ANGLE and SwiftShader, in an offline Playwright profile. The operating system's managed Chromium blocks local files. The project-local browser binary is excluded from version control.

[Play the public build](https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/) · [File digests from the deployment](register/site.json) · [Practice in Eden](https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/#learn)

The game passed 230 tests. The isolated browser run checked 1,133 controls and 67 screens, saved 26 PNGs, and matched 50 Dallas checkpoint hashes. No layout overflow, console warnings, script errors, WebGL errors or requests for external assets were recorded.

## Check a download

The [five HTML files at 7bb3d251](https://github.com/LuminousInk/Lone-Star---Afterworld/tree/7bb3d251dc3d0228174c655cfdbad91e52e511f8/dist) reached GitHub at 14:12 UTC on 23 December. Each GitHub file ID matched the exported file. The [three-browser game check](../../../scripts/check-game.mjs) replayed the campaign and checked the dial reports from the clean public export. The optional offline flag editor has its [own checksum](opening/flag-press-chromium.json).

To check the game from a checkout with Node, run `node scripts/check-game.mjs`. You can add a path to another download. Both a truncated copy and a same-length copy with one changed byte were rejected. The complete file is 24,811,118 bytes.

A separate build started without a `dist` or `.work` directory. It installed the pinned packages from the local npm cache, ran `npm run build:all` and reproduced all five [SHA-256 digests](rebuilt.sha256). Run `sha256sum --check artifacts/phases/p7/rebuilt.sha256` at the repository root to compare the downloads without launching them. Use `npm run check:build` to compare a fresh build in a temporary directory.

## Both figures on the dial

[Chromium](opening/receiver-chromium.json), [WebKit](opening/receiver-webkit.json) and [Firefox](opening/receiver-firefox.json) recorded 109 interactive views. The [39 pairs](opening/pairs.json) check counts both silhouettes from the rendered WebGL canvas, without the sky or terrain behind them. Each engine also exercised 159 combinations at 15 viewport sizes, totaling 7,155 layout checks across the three engines.

The [short dial film](opening/dial.json) uses pointer movements and 3D frames from the browser. The [portrait reel](opening/pocket.json) holds one screenshot per nation for two seconds and verifies that all 39 MP4 chapters show the right selection. See [the capture instructions](../../../docs/PROLOGUE.md) for both methods. The [campaign flags](opening/flags.json) are drawn from the game's insignia. [First patrols](../../../docs/NATIONS.md) links to the separate OWB wiki records.

### Continuous touch and the field tour

In a [separate touch recording](../../frontier/dial-in-hand.json), one upward drag moved the dial from Dallas to Eden. Every one of the 83 frames during the drag showed two live figures in March. The test matched the twelve band names to the opening states and checked the animation clock at every stop. It ended at the title with Eden selected and no active game. The [twelve stills](../../frontier/dial-in-hand.jpg) include the return to the flag display and the turn to Houston and back.

The [34-second tour](../../frontier/texas-in-34.json) shows the same game at the dial, on the Dallas road, at Waco and in Eden. The [chapter sheet](../../frontier/texas-in-34.jpg) includes the raised approach to Iron Spur using **F** and **E**. Both recordings advance the presentation clock between captures. The clips demonstrate controls and animation. Their frame rates do not measure performance on a phone.

## Physical controls

[Chromium](terminal/chromium.json), [Firefox](terminal/firefox.json) and [WebKit](terminal/webkit.json) checked 92 selector actions apiece, including arrow-key wraparound, swipe input, the red key travel and switching to reduced motion. Compare the [title](../../frontier/interface/terminal-dallas-menu.jpg), [phone](../../frontier/interface/terminal-pocket.jpg) and [short landscape view](../../frontier/interface/terminal-landscape.jpg). The [rail test](terminal/rail-layouts.json) checked 17,892 controls across 2,088 layouts and 36 sizes. The [texture check](terminal/texture-cycle.json) confirms that closing the viewer released its large textures on all four visits.

Chromium then opened the [campaign](../../frontier/interface/terminal-campaign.jpg) and [inventory](../../frontier/interface/terminal-ledger.jpg), rotated a figure, inspected each item and transferred five rifles in both directions. It changed speed without advancing a paused campaign. Continuing a save restored the same hash. The [crisis report](../../frontier/interface/terminal-crisis-stop.jpg) from the end of day 6 stopped the clock before day 7 could advance.

## Browser playthrough

The browser opened a new temporary folder containing only the HTML. Screenshots and save downloads went elsewhere. The test checked that the original and isolated HTML bytes were unchanged at the end. Each captured screen was checked for visible controls outside the viewport, overflowing panels, missing icons, missing disabled reasons, overlapping HUD regions and palette contrast. Palette tests cover 13 foreground/background pairs. They do not certify contrast at every pixel of the artwork.

The Dallas run uses the visible controls, including a pointer click on Waco, camera shortcuts, form selections and button activations. An independent, unrendered campaign receives the same commands. The report includes every order and each state hash. On day 9 a water convoy was still traveling and three Custom choices were open. The test downloaded the save, reloaded the page, resumed, advanced one day and returned to the manual checkpoint. All restored hashes agreed. The run stopped on day 50 after the three-node mandate lasted 30 days.

The six additional checkpoints were generated by the same legal daily command controller used for the annual sweeps. They entered Chromium through the file import control. Each was checked against its Node state before issuing UI orders or advancing the last day. These exercise late states without having to play hundreds of idle days manually.

| Origin and seed | Day | Browser action |
| --- | ---: | --- |
| Texan Brotherhood 2082 | 143 | Accept CALIX's demand, renounce tribute, coerce a band, rotate the model and release the band. |
| Shale's Army 2106 | 96 | Reject Rusk's offer and confirm that Goals directs Shale to take Dallas. |
| Texan Brotherhood 2122 | 221 | Take Fort Stockton and review the victory. |
| Shale's Army 2081 | 216 | Take Dallas and check that the victory names Rusk’s coalition. |
| Unity of Austin 2078 | 181 | Lose the last foothold and review the map after defeat. |
| Eden 6191 | 365 | Win the year-end leadership ranking and inspect the final survey. |

The second browser profile denies storage and exposes no clipboard API. It tested the in-memory slots, UTF-8 Base64 data, JSON import/export and damaged-save rejection. Its test deliberately reloaded the page to check that session data disappeared and a portable record could recover the campaign.

## Movement between the game, studio, collection and starting guide

The local web test serves the game, 3D collection, illustrated starting guide and studio from a loopback address using the same paths as the public site. [Chromium](register/links-chromium.json), [Firefox](register/links-firefox.json) and [WebKit](register/links-webkit.json) opened the Marshal in the studio, entered the collection and equipped the T-51 on a 320-pixel screen. Each browser started in Dallas, reloaded the game, selected Eden from the register, opened Viridian and ran `#learn`. All three matched the equipped save and the fresh practice hash. Exiting the lesson and reloading returned to the title with the main save intact.

The local server accepted only the four public paths. Each browser requested just those files, including when it returned from the starting guide to the Austin position on the dial. Asset checks cover the deployed files by digest. The test used a fresh browser profile in each engine and made no requests to the live domain.

## Advisors and practice

Each engine reached the same states after the same decisions. The tests inspected all thirteen advisors and reopened three different figures in the same WebGL context. Each practice run covered an oath with a vote for the records and a paid hire with a vote for the farms.

| Engine | 21 advisor states | 31 practice steps | 126 layouts at 10 sizes |
| --- | --- | --- | --- |
| Chromium | [Contacts](advisors/chromium-contacts.json) | [Week](advisors/chromium-tutorial.json) | [Fit](advisors/chromium-layout.json) |
| Firefox | [Contacts](advisors/firefox-contacts.json) | [Week](advisors/firefox-tutorial.json) | [Fit](advisors/firefox-layout.json) |
| WebKit | [Contacts](advisors/webkit-contacts.json) | [Week](advisors/webkit-tutorial.json) | [Fit](advisors/webkit-layout.json) |

All 3,780 layout combinations passed. The [browser upgrade from version 5](advisors/upgrade.json) created a manual save during a journey, an autosave on arrival, a campaign moment and a portable JSON export. The new game loaded them without changing the saved hashes. The same profile then hired Mara and returned to the original journey. The [handbook](../../../ADVISORS.md) is checked against every initial effect, cost, contact and obligation in the game.

## Thirteen Promises

[Four Eden checkpoints](../../frontier/thirteen-promises.zip) follow one campaign from day 40 to day 155. The [route card](../../../docs/THIRTEEN-PROMISES.txt) gives a spoiler warning before the solution. Export the current game before importing a checkpoint.

The [browser trial](advisors/thirteen-promises.json) recruited all thirteen travelers through the radio panel. The Watch traveled to Brady and Ballinger. The Field Medics guarded Junction and took water to Austin. The last promise cleared on day 48. The trial compared the first two saves with the contracts and the homecoming files, then tried lessons from Rose and June. All four imports and 34 screen checks passed. A separate replay checks every day, including the rotations in office and refusal of the ultimatum. The [ZIP receipt](advisors/promises-pack.json) lists the archive, guide and four save digests.

### Loading version 8 campaigns

The [version 8 compatibility test](advisors/v8-saves.json) checks all 35 simulation and storage modules against the previous public tree. For each nation, the old build's source creates an auto, manual, moment and practice save. The test uses a map as the browser's key store. The new modules read 156 slots, 156 JSON files and 156 text codes. The test compares every state's contents, preserves the original store and advances the two versions for another week or until the campaign ends. The cases include all ten moments and all sixteen wearable looks.

To repeat from the public repository, run the commands below from its root. A checkout with the full history is needed for this comparison.

```sh
mkdir -p .work/previous
git archive 77c0ea83b5e4a014a46832d525a827ce11e1a4c7 src/sim src/ui/storage.mjs dist/owb-texas-3d.html | tar -x -C .work/previous
node scripts/verify-v8-saves.mjs .work/previous
```

## Model controls

The [compact landscape view](../../frontier/interface/look-compact.png) keeps both actions visible at 568 × 320. The panel tests opened all sixteen looks in the game, captured their markup and measured each panel in two states. The second state uses the widest starting band name. The test checks whether each control fits and whether a tap at its center can reach it. Resizing this markup across 57 screen sizes gave 1,824 checks each in [Chromium](register/fitting-chromium.json), [Firefox](register/fitting-firefox.json) and [WebKit](register/fitting-webkit.json). The [separate touch run](field/portrait.json) exercised the real WebGL view and the portrait downloads.

## Evidence

- [Shrouded Texas](../../gate3/01-shrouded-texas-3d.png), [band choices](../../gate3/02-band-inspector-norms-needs.png), [ideas](../../gate3/03-dynamic-ideas-tree.png), [schism](../../gate3/04-owb-crisis-modal.png), [Republic](../../gate3/05-3d-convoys-combat-endscreen.png), [CALIX](../../gate3/06-calix-dominion-demand.png).
- [Convoy](../../gate3/convoy-on-the-road.png), [war council](../../gate3/war-council.png), [migration](../../gate3/band-migration.png), [decision record](../../gate3/council-record.png) and [the Eden result](../../gate3/eden-year-365.png).
- [Rendering checks](engine/report.json) use a separate instrumented renderer fixture. It tests terrain and moving-unit raycasts, fog reveal, rotating axles and the change from a water bowser to a covered bed. The two endpoint images of Eden in this fixture test rendering only. See the [played restoration](eden.json) for the campaign sequence.
- [Nation register](origins.json) replays all 39 opening councils from this HTML, with 326 screen inspections. [Eden](eden.json) follows a separate day 39 restoration through the normal user interface. The read-only replay compares each selected home, legacy and post-decision hash with a new campaign. On days 1, 3, 4, 6 and 39 it checks Eden’s visited places, restoration stage and full state hash before and after a save round trip.
- [Save stress test](portable.json) runs 39 additional pairs of campaigns on seeds near zero and the upper 32-bit boundary. One of each pair reloads daily, after orders every thirteenth day and at the final verdict. The other runs without interruption. All 39 final hashes matched across 8,182 active days. The 8,831 restores included 346 councils and 5,695 travel states.
- [Desktop layouts](layout.json) cover 790 combinations of long text, depleted stores, rosters and late-game controls at 1366 × 768. [Small-screen layouts](small-screens.json) cover 1,113 fixtures at each of six sizes for 6,678 more checks. These exercise the real UI against constructed states. The browser campaigns below also test actions and WebGL in the standalone game.
- The [map and keyboard test](quiet.json) checks the seven title controls, including Learn to play, map controls, supply forecast and dismissal behaviour. [First trips](first-move.json) compares the Dallas keyboard journey and Eden touch journey with the independent simulation. Both reach the intended town on day three.
- The same routes run in [Firefox](firefox.json) and [WebKit](webkit.json). Each test copies the single HTML file to its own temporary folder, decodes 138 images and loads six fonts. It checks a route preview, the first arrival capture and two later presentations on each layout. A grid samples 32 parts of the exposed map to detect dropouts behind visible labels. A DOM observer checks for canvas resizing during the move. The independent replay compares each initial, ordered and final state.
- The tests use Playwright with software WebGL on Linux. The touch layout is emulated. Chromium and Firefox run in offline mode. Playwright WebKit blocks local files in that mode, so the test instead rejects network routes and checks for zero external requests. The packaged game also blocks network connections with its content security policy.
- [Votes and equipment](vote.json) checks the actual changes in Trust and Standing against the preview, cancels without spending, enacts a vote and tries the cooldown. Moving five rifles to the band and returning them restored the exact state after the vote.
- [Band controls](bands.json) verifies keyboard focus, return from a Need and all three Custom choices at both 390 and 320 pixels. The [pose test](rig-preview.json) checks Watch, March, single-frame stepping and reduced motion with no campaign time spent.
- The [field guide trial](guide.json) checks the game file against the build, expands the ten outcomes at five screen sizes, opens all ten Play links and the dedicated Eden lesson from the local guide. The comparison guide beside the game has 40 local destinations. Its phone test searches for Eden, opens position 06 and confirms no campaign has begun. The test reads each selection back from the game.
- The [settlement geometry trial](settlements.json) checks 372 near and distant pairs, camp spacing, land and terrain grade. At each of the 84 restored field sites, a worker’s deformed boot positions and ankle angles change between two samples. The [camera fixture](motion.json) records the presentation surface and the offscreen map size separately while orbiting and following.
- The [rendering mode trial](field/display.json) records the visible canvas size and the internal resolution while the map rotates and settles. The trial covers all three quality modes on desktop and both phone orientations.
- A separate script replays the commands and exchanges in the field trials, including two outcomes for a band promise, a supply route, the Greenville work site, an Austin trade charter and photographs.
- See the [automated tests](tests.txt) and [independent replay](replay.txt) for the remaining checks.

Run `node scripts/check-release.mjs` in the extracted source to compare checksums and replay the recorded campaigns without browser dependencies. Run `npm ci`, `npm run build`, `npm test` and `npm run verify` for a fresh browser run. Set `CHROMIUM` to a local Chromium executable with WebGL2 and file access. The renderer results are functional checks on software graphics. They do not measure hardware frame rates.

## Annual timing and repeatability

The [P6 benchmark](../../sim-sweep-50.json) and [P7 rerun](annual.json) cover the same 50 seeds. Each run simulated 18,250 days. The fastest and slowest years in these two passing sets ranged from 68.629 to 230.116 ms. The rerun’s median was 105.145 ms and its mean was 113.329 ms. Every first verdict, year-end hash and simulated statistic matched. Each campaign reached at least 16 Customs, seven discoveries and four crises. Lone Star led with 18 of 50 wins. The other winners were Austin (11), Alamo (8), Shale (7) and the Texan Brotherhood (6).

The [full timing log](timing-samples.json) includes the slower attempts. The 300 ms per year target is sensitive to shared CPU load. Of the 150 simulated years in the latest three trials, 149 finished under budget. Seed 2081 in trial 12 took 331.695 ms. The full record, including seven development runs before the table below, has 963 of 1,000 years under budget. All twenty sets matched on every field other than elapsed time. The release check compares the digest of the simulation rows with only elapsed time removed.

The table uses the average of the 25th and 26th times after sorting each set of 50. The raw JSON reports use the lower of those times for the median field. In trial 13, the two middle values were 103.834 ms and 106.456 ms.

| Release trial | Median per year | Slowest year | Years at or above 300 ms |
| --- | ---: | ---: | ---: |
| 1 | 98.736 ms | 287.208 ms | 0 |
| 2 | 99.889 ms | 254.059 ms | 0 |
| 3 | 151.160 ms | 733.617 ms | 4 |
| 4 | 148.950 ms | 647.492 ms | 4 |
| 5 | 103.767 ms | 394.824 ms | 1 |
| 6 | 101.097 ms | 285.524 ms | 0 |
| 7 | 102.614 ms | 439.833 ms | 2 |
| 8 | 100.549 ms | 424.407 ms | 3 |
| 9 | 114.576 ms | 270.043 ms | 0 |
| 10 | 101.368 ms | 280.820 ms | 0 |
| 11 | 104.285 ms | 230.116 ms | 0 |
| 12 | 104.221 ms | 331.695 ms | 1 |
| 13 | 105.145 ms | 217.536 ms | 0 |

Trials 7 through 10 used the compact update. The first two of these missed the timing target for five years in total. Trials 11 through 13 use the new uniforms and terminal. The P6 and P7 records above are trials 11 and 13. Both passed for all 50 seeds. These are wall-clock measurements of the simulation running under Node on a four-CPU runner. Rendering has its own performance characteristics.

In a [separate paired trial](../../frontier/advisors-sweep.json), the controller took the same 50 seeded starts through two campaigns each. With the recruitment strategy it won 21 games. It won 17 without advisors. All 39 starting nations and 13 advisors appeared. All 50 saves with advisors survived a reload. These counts describe the tested strategy and seeds. They do not estimate a new player’s probability of winning.

## Recordings

The [first-week film log](advisors/first-week.json) follows 20 touch inputs across 65 seconds at 390 × 844. The Watch scouts Brady, promises to explore again and crosses the Colorado to Ballinger. Mara teaches the medics. The council chooses to save the records. The recording then opens the Practice save’s advisor panel and shows Mara walking in the model viewer. Pauses hold the actual screen for reading. Twenty-four different WebGL draws animate the final walk. Its campaign state still matches the saved council outcome.

The [portrait recording log](phone.json) follows 13 touch inputs in a 390 × 844 viewport. It starts on the title screen, opens the dial and **Browse**, selects Eden and follows the Vault Watch to Brady. Six states agree with a separate run of the simulation. They include the untouched preview, when no fuel has been spent, and the final camera change after arrival. The movie contains 380 frames over 19 seconds. Touch targets are marked on screen and static menus are held long enough to read.

The separate silent MP4 is a sequence of 491 actual WebGL frames captured at 1280 × 720. The recording uses a controlled animation clock to turn the camera, inspect Iron Spur and the Rose Assaultron, advance a scouting order, reveal Waco and track a convoy. The final shot switches campaigns to the day 39 Eden restoration. The [recording log](flight.json) identifies the HTML, shot boundaries, camera and rendering statistics, state hashes and movie checksum. The HD export is H.264, BT.709 and 24 frames per second. The game runs independently of the recording.

## Miniatures, roads and sample saves

The [wardrobe test](register/assignments.json) puts all 16 designs on Iron Spur one at a time. Each change updates the band model, the autosave and the independently simulated state. The test reloads four suits and the Ash Warden, then returns to the regular kit and checks the starting hash. The [export check](../../../scripts/crew/README.md#compare-the-editor-files-with-this-release) also compares the 95 editor files and both animation clips per file. That total counts Rose in both finishes.

In the [model assignment trial](../../frontier/crew-campaign.json), Iron Spur wears Rose’s Ink finish on the ground outside Dallas. The test follows the band, turns the camera, reloads, switches to Metal and restores standard gear. The release checker issues each appearance command independently and checks the resulting hashes.

The [field roster](models/report.json) is an isolated test of the same Three.js meshes and materials used by the inspector. Its digest covers the instrumented fixture. The four JPEG sheets contain two 400 × 400 WebGL renders per government and a second pair from a day 143 campaign. The checks include distinct pixel hashes for the 78 starting images, coverage, triangle count, shader status, the faction crest where applicable and the count of Custom ribbons. The figures share rigging and base heads. The 11 additional headgear designs include the Houston pressure visor, the Ironmongers' welding mask and the Assassin City roller helmets.

[First ten starts](models/roster-1.jpg) · [Starts 11–20](models/roster-2.jpg) · [Starts 21–30](models/roster-3.jpg) · [Starts 31–39 and day 143](models/roster-4.jpg)

The [tanker](engine/water-tanker.png) and [return vehicle](engine/supply-return.png) follow the mapped lane. The rendering test measures axle rotation, clearance at all six wheels and transverse offset from the route. A separate geometry test measures ground contact at 240 truck positions with two scales and changing headings. The travel time and cargo come from the campaign.

The [example trials](examples.json) start with eight paused campaigns under the ordinary save format. They are generated from orders via `scripts/examples.mjs`. The browser imports each using **Load** and **Import file**. It checks the first due date and the option for ending each payment agreement in **Goals**. Five start at a council, so those files are loaded twice, testing each response against an independent simulation. The other three check the first Custom with a water convoy underway, an assault on Houston and the final day of the Eden restoration. The [guide](../../../docs/START-HERE.txt) lists each position.

## Repeating the extended checks

Run these commands from the project root after `npm ci`, with Chromium available. The browser trials benefit from running one at a time on software graphics. Measure the simulation with other CPU-heavy programs closed. `npm run verify` replaces the campaign evidence in `artifacts/gate3/`. The controls runner promotes each successful test report to `artifacts/phases/p7/` and keeps its extra screenshots under `.work/frontier/verify/`. The other rechecks go under `.work/recheck/` or `.work/councils/`.

```sh
npm run build
npm test
mkdir -p .work/recheck
npm run sweep -- --out .work/recheck/annual.json
npm run verify
node scripts/verify-controls.mjs
node scripts/verify-fieldplay.mjs
node scripts/verify-motion.mjs .work/recheck/motion
node scripts/verify-settlements.mjs .work/recheck/settlements.json
node scripts/audit-gameplay.mjs .work/recheck/decisions.json
node scripts/verify-engine.mjs .work/recheck/engine/
node scripts/verify-origins.mjs .work/recheck/origins/
node scripts/verify-eden.mjs dist/owb-texas-3d.html .work/recheck/origins/
node scripts/verify-figures.mjs .work/recheck/models/ .work/recheck/portraits
node scripts/crew/viewer.mjs .work/recheck/studio.html
node scripts/register/build.mjs .work/recheck/portraits .work/recheck/models.html .work/recheck/models
node scripts/crew/proof.mjs .work/recheck/studio.html .work/recheck/studio chromium
node scripts/register/verify.mjs .work/recheck/collection chromium tour .work/recheck/models.html
node scripts/register/verify.mjs .work/recheck/inventory chromium inventory .work/recheck/models.html
node scripts/opening/atlas.mjs .work/recheck/patrols
node scripts/opening/proofread.mjs .work/recheck/patrols chromium
node scripts/register/links.mjs .work/recheck/hub chromium .work/recheck/studio.html dist/owb-texas-3d.html .work/recheck/models.html .work/recheck/patrols/first-patrols.html
node scripts/crew/assignment.mjs .work/recheck/assignment chromium
node scripts/verify-advisors.mjs .work/recheck/advisors chromium
node scripts/verify-primer.mjs .work/recheck/primer chromium
node scripts/check-advisor-layout.mjs .work/recheck/fitting chromium
node scripts/sweep-advisors.mjs .work/recheck/paired-years.json
node scripts/crew/campaign.mjs dist/owb-texas-3d.html .work/recheck/gear/
node scripts/verify-portability.mjs .work/recheck/
node scripts/examples.mjs
node scripts/verify-examples.mjs .work/recheck/
node scripts/promises.mjs
node scripts/verify-promises.mjs .work/recheck/promises
python3 scripts/pack-field.py --promises .work/recheck
node scripts/crew/fittings.mjs dist/owb-texas-3d.html .work/recheck/fitting chromium
python3 scripts/pack-field.py --patrols
python3 -m zipfile -e .work/pack/texas-starts.zip .work/pack/patrols
node scripts/opening/portable.mjs .work/pack/patrols
python3 scripts/pack-field.py
python3 -m zipfile -e .work/pack/texas-field-pack.zip .work/pack/extracted
node scripts/verify-guide.mjs .work/pack/extracted
```

For cross-engine checks, install the matching Playwright browsers and their operating system dependencies separately. Firefox can use a virtual display on Linux if it cannot create a headless WebGL context.

```sh
node scripts/verify-first-move.mjs .work/recheck/webkit dist/owb-texas-3d.html webkit
TEXAS_VIRTUAL_DISPLAY=1 xvfb-run -a node scripts/verify-first-move.mjs .work/recheck/firefox dist/owb-texas-3d.html firefox
```

The example saves use records from the same build, including the committed Eden restoration. To replay all the committed evidence with Node alone, run `node scripts/check-release.mjs` in a clean checkout. Chromium and FFmpeg can also record the opening, the optional lesson and a tour of the terrain. Start each recording with an empty output folder.

```sh
node scripts/capture-opening.mjs .work/recheck/phone
node scripts/capture-opening.mjs .work/recheck/week lesson
node scripts/capture-tabletop.mjs .work/recheck/film
```

These recordings are optional. The offline game contains the live scenes.
