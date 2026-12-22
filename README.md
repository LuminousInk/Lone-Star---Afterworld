# Afterworld × OWB Texas

A single-player strategy game about keeping two survivor bands alive long enough to build a Texas government. The Three.js map, campaign, art and sounds all run on your computer. The OWB setting comes from the supplied scenario and the credited wiki. The game rules, illustrations, miniatures and decisions are original adaptations.

**[Gameplay guide](GAMEPLAY.md)** · [Ten campaign moments](#ten-moments-and-eight-portable-examples) · [3D characters](MODELS.md) · [Release checks](artifacts/phases/p7/README.md)

## Start playing

1. Save **[owb-texas-3d.html](dist/owb-texas-3d.html)** anywhere on your computer. On GitHub, choose **Download raw file** in the file viewer. If you downloaded a ZIP, extract the HTML first.
2. Double-click the file. Use a current desktop browser with JavaScript and WebGL2 enabled. The game needs no server, sign-in, network or installation.
3. Select **39 nations** to change your start, then **Begin campaign**. The default is the **Texan Brotherhood** in Dallas. You can change the world seed in **Settings** before starting. The default seed is **2077**.

For a quick start, choose **Try a moment** and **03 Crusher’s ultimatum**, then **Take command**. To finish Eden’s restoration in one turn, choose **06 The last repair**. Moments have their own autosave.

The game opens paused. You have one settlement and two bands. Select the portrait to switch bands or **Orders** to send the active band somewhere. Tap a town or a dot to preview the trip. Previewing a trip uses no time, fuel or food.

| To see | Open |
| --- | --- |
| Daily production and weather | The supply totals at the top |
| Bands, equipment, convoys and production | **Manage** |
| Ideas, laws, objectives and reports | **Manage** |
| More place names, highway shields and rivers | **Map → All labels** |
| Your saves and export options | **Settings → Campaign files** |

The desktop layout targets 1366 × 768 at 100% browser zoom. On a phone, tap a disabled command to see what it needs. Drag the map to pan, pinch to zoom, twist to rotate and slide two fingers to tilt. Touch support has been tested in Chrome emulation. Performance on a physical phone depends on the device. If a work or school browser blocks local files, open the download with a personal browser that permits them. For a WebGL2 warning, check that the browser has hardware acceleration enabled.

![Texas around Dallas on the first morning](artifacts/gate3/dallas.png)

## Look around in 3D

Select a band and press **F** to follow it on the ground. On a phone, open **Map → Photo mode** and tap your band’s name. Press **V** for the camera, choose a lighting preset and press **H** to hide the controls. Use **P** to take a photograph. Shift-drag to turn and tilt the camera around the miniature. Try this on a water convoy to watch the tanker's wheels move along the road. Press **V** again and **Home** to return to your capital. For a closer look at a band’s field kit, press **B** and select **Inspect miniature**. Drag to rotate or choose **Full**, **Kit** or **Head**.

[See the full state](artifacts/gate3/01-shrouded-texas-3d.png) · [Inspect a miniature](artifacts/gate3/armor-turntable.png) · [Follow a convoy](artifacts/gate3/convoy-on-the-road.png) · [Compare Eden before](artifacts/phases/p7/origins/eden-base.png) and [after restoration](artifacts/phases/p7/origins/paradise.png)

Choose **3D models** on the title screen to try the five [optional field models](MODELS.md). **Art** restores the illustrated pose. **Use at start** equips your first band when you begin a new campaign. Select **Bands → Models** during the game to change the figure or return to the standard kit. Ink and Metal finishes travel with the band in saved games.

![Rose and her escorts outside Dallas](artifacts/frontier/rose-ground.jpg)

On the standard rotating miniature, look for your government's insignia on the shoulder. Each colored ribbon represents a Custom and its brass marks show the level. Power armor, weapons and supplies change as the band's inventory changes. The convoy's tank gives way to a covered bed after the water is unloaded.

The [first roster sheet](artifacts/phases/p7/models/roster-1.jpg) includes the five core campaigns, Eden and the Houston Rockets. [Sheet two](artifacts/phases/p7/models/roster-2.jpg) and [sheet three](artifacts/phases/p7/models/roster-3.jpg) show the remaining regional starts and most expeditions. [Sheet four](artifacts/phases/p7/models/roster-4.jpg) pairs the last nine starts with the Texan Brotherhood on day 143. All 80 images use the game's 3D figures. They share base meshes, with variations in clothing, gear, colors and badges.

## Choosing a campaign

Select **39 nations** to search for a nation, leader, tag or home settlement. Five main governments have mobile bands in each campaign. A chosen additional government joins as a sixth. Other local groups appear through markets, garrisons, road encounters and field reports. The map links 126 locations by 332 routes. Your first settlement is the only place surveyed at the start. Named stops indicate up to four directions from your active band. Dots are other possible destinations.

- **Original five** gives you Edward J. Rusk in Dallas, Cho Bang in Abilene, Kathrine Törni in San Antonio, Mayor Keats in Austin or Shale in Fort Stockton.
- **Texas** adds 14 in-state starts including Eden, the Houston Rockets and the Ironmongers. Each additional start has its own opening decision with a lasting effect.
- **Expeditions** adds 13 governments with Texas footholds. The preview shows their home seats separately.
- **Alternate starts** adds seven special campaigns, including the Hand Warband, Crusher’s Army and The Final Feast.

See [Texas sources](SOURCES.md) for the roster, revision numbers and differences between scenario starts and wiki history.

## Restoring Eden

Choose **Eden** on the first page of the nation list to lead Scarlet at Junction. Your vault starts under a red canopy. Send the Vault Watch to Austin and the Field Medics to Fort Stockton, then Odessa. Visit all three in any order. The vault needs its own water tower, and a surviving band must see the end of a drought or rad-storm to open the research path from Cistern Rationing to Rad-Scrubber Clinics. Keep Junction until the repair finishes. Tap the active band’s portrait to find the restoration stage below your objective.

## A first patrol from Dallas

- Choose **Find Waco** in the briefing. The dashed line previews the trip. Check the fuel cost and select **Explore** to send Iron Spur. Choose **Play** to let time run or press **Next day** twice. The Brazos opens a new research branch. Open **Manage → Ideas** to fund a project with capital scrap and caps.
- Scavenge Waco Railhead for three days. Gear travels with the band. Spare supplies stay in a field cache. The Dallas Tech-Scribes can bring water and collect salvage in a convoy.
- Watch the field log and choose a response when the council meets. Explore Killeen, then salvage Fort Hood for workshop plans. At 100 Pride, open **Bands** and choose a Custom. A tradition improves up to level III.
- Build up your food and water before sending everyone out. Hover over each capital resource for production and demand. The equipment ledger shows **local** stocks. A remote band uses its pack, foraging and caches.
- Open **Equipment**. Choose a transfer size of 1 or 5. The plus button gives gear to the band. The minus button returns it to the local stock. A transfer takes effect immediately.
- Open **Laws**. Select a proposal for the immediate Trust and Standing changes in each band. **Cancel** leaves the old law in force. **Enact law** starts a five-day wait before another vote.
- Visit a foreign market to discover trade. A completed convoy gives 25 reputation. Research Chartered Brahmin Convoys and send a band to the node to sign a charter. If you prefer to move, survey an empty region and migrate from a settlement with at least 20 scrap. You can move your capital with the band. Evacuation takes all stores and cedes the former town on arrival. Normal migration keeps the old town and takes a share of supplies.

## Living on the road

Press **R** to hear what a band wants from its leader. A pledge can involve a vote, repairs, guard duty, equipment or a journey. The council records whether you kept it. Open **Bands**, then select any of the seven Needs for the actual numbers behind the band's outlook.

The 84 rural locations offer field work. Restoring a site takes time and scrap. Its output stays in the local cache for a passing crew or a collection convoy. Dismantling it gives one immediate load. Survey carefully and you may find the unmarked storm vault below one of three collapsed depots.

Select a trade node from **Campaign objective** for a route from the current frontier. The planner shows which part of your route still needs surveying, the condition of your gear, what you can sell and how to gain a charter.

## Controls

| Input | Action |
| --- | --- |
| Click a band, map pin or terrain | Pause the clock and open the roster or local orders. |
| Double-click a location or band | Move in for a close view. |
| F | Track the selected band on the ground. |
| B, then Inspect | Play Watch or March. Pause and advance one frame. Drag to turn and use the wheel or Full, Kit and Head to zoom. |
| Drag either mouse button or use WASD | Pan across Texas. |
| Wheel or plus and minus | Zoom between the state and the settlement. |
| Shift-drag, Z / X, Q / E | Orbit, rotate or tilt. The compass inside **Map** resets north. |
| M / Home / V | Texas overview, capital or photo mode. |
| F / H / P in photo mode | Find the band, hide the controls or capture a JPG. |
| R | Hear a band proposal or check an active pledge. |
| Space / Enter / 1, 2, 4 | Pause or resume, advance one day from the map or run at the chosen speed. The speed button cycles through 1×, 2× and 4× while paused. |
| B / G / C / I / L / J | Bands, equipment, convoys, ideas, laws or field log. |
| H / Escape | Field manual, back or settings. Council crises require a decision. |
| Ctrl-S or Command-S | Quick save to this browser. |

Settings include amber, green and high-contrast themes, scanlines, audio and pausing on arrival. Use **Adaptive** for lower resolution while moving on slower devices, **Full** to preserve detail during motion or **Battery saver** to limit resolution and frame rate. The title archive lists 50 field reports. During a campaign, exploration opens the corresponding reports.

## Society and victory

Nutrition, hydration, shelter, trust, standing, security and medicine affect motivation. Drought, combat and injuries change the weights. The band inspector shows those weights alongside the bars. Laws favor different norms. Coercion can maintain combat discipline at the cost of trust and armed mutiny risk.

- **Build a republic.** Hold or charter three of the five major trade nodes for 30 consecutive days while averaging at least 60 motivation. You must be independent of tribute. Shale's campaign uses the same threshold for control of Texas.
- **Defeat the Dominion.** When the ultimatum arrives between days 90 and 150, resist or pay 20 caps every 30 days. The objective panel lets you renounce tribute. Take Fort Stockton after mobilization to stop Shale and CALIX. As Shale, face the coalition in Dallas.
- **Lead at year end.** If no one has united Texas, the highest leadership score on day 365 wins. Nodes, towns, survivors, morale, discovery, research and renown count. Losing all bands or settlements ends your campaign.

Press **J** to read the field log. **Dispatches** shows the latest reports. **Decisions** records how you answered each council and the effects of your choice. **Battles** shows your last twelve engagements, with the attacker on the left and defender on the right. A target symbol jumps to the site. After a victory or loss, **Review map** keeps the log available.

## Saves and privacy

Open the disk icon and choose **Export save**. The resulting `.owb-save.json` can be loaded through **Import file** on another computer. Keep a copy before starting a new campaign, moving the HTML or clearing site data. There are separate autosaves for a regular campaign and the last moment played. The manual slot is shared. Importing a file or loading a manual save resumes as a regular campaign. If a browser denies local storage, saves work in memory until you close or reload the tab. Use **Save codes** to copy or paste a portable Base64 text version. Export a file before closing. Portable save files are local JSON with a version and a checksum. Keep them private. Older 42-region owb-3d.save.v1 files are checked before the 84 new places are added. Keep the original export if you need to play on an older build.

## Ten moments and eight portable examples

On the title screen, **Try a moment** or **Load → Play a campaign moment** opens ten starting positions. **Resume moment** continues the last one. **Continue** returns to the main campaign. See the [gameplay guide](GAMEPLAY.md) for the choices and outcomes. Append `#moments`, `#play-eden`, `#play-needs`, `#play-vault` or `#rose` to the game URL to open a specific panel on load.

![The ten playable starting positions](artifacts/frontier/moments.jpg)

The optional [save guide](docs/START-HERE.txt) covers eight campaign positions, from Iron Spur's first Custom to both sides of the Dominion ultimatum. To try a position from the example pack, export your current campaign first. Choose **Load**, then **Import file** and select a numbered file in the extracted `saves` folder. For a short look at Eden, open **06** and press **Next day** once.

The source includes the example generator. After building the same release, run `node scripts/examples.mjs` from the project root. The script follows legal game orders to create eight portable files under `.work/councils/saves/`. Personal save files stay out of version control.

## Project and verification

Only developers rebuilding the game need Node.js and a WebGL2-capable Chromium executable. In a checkout, run `npm ci`, then `npm run build`. The build embeds all scripts, shaders, geography, fonts, illustrations, sounds and notices. Set `CHROMIUM` to an executable that permits local files if needed.

- `npm run gate0` builds and tests the small prototype.
- `npm test` runs deterministic simulation tests and the file-based browser contract suite.
- `node scripts/verify-quiet.mjs` checks menu access with the keyboard, daily production, full map labels and a trip preview without issuing any orders.
- `node scripts/verify-first-move.mjs` checks the first survey by keyboard in Dallas and by touch in Eden, including the planned road, travel time, arrival and blocked equipment transfers.
- `node scripts/verify-vote.mjs` checks cancellation, both bands’ predicted reactions, the vote cooldown and a five-rifle transfer in each direction.
- `node scripts/verify-bands.mjs` checks small-screen decisions and returning from a Need with keyboard focus and scrolling intact.
- `node scripts/verify-rig-preview.mjs` checks the Watch and March controls without advancing campaign time.
- `node scripts/verify-engine.mjs` checks unlabeled picking, fog reveal, tracking and 3D supply columns.
- `node scripts/verify-figures.mjs` renders both founding bands of every nation and two late-game uniforms, then checks all four roster sheets.
- `node scripts/verify-origins.mjs` plays through all 39 opening decisions in Chromium and compares them with Node.
- `node scripts/verify-eden.mjs` earns all five restoration stages with regular game controls.
- `npm run sweep` runs 50 seeded campaigns for a 365-day horizon.
- `npm run verify` tests a standalone copy of the finished HTML, saving reports and screenshots.
- `node scripts/verify-portability.mjs` compares a continuous campaign with one exported and restored daily for each of the 39 starts.
- `node scripts/verify-examples.mjs` tests the eight generated positions through the file picker and compares both responses to each of the five open councils.
- `node scripts/verify-moments.mjs` checks the ten playable moments, return to the main game, mobile openings and separate autosaves.
- `node scripts/audit-gameplay.mjs` verifies the actual consequences of the decisions in the gameplay guide.
- `node scripts/verify-touch.mjs` runs the portrait and landscape touch campaign. `node scripts/verify-touch-layout.mjs` measures smaller layouts.
- `node scripts/check-release.mjs` uses Node alone to check the released HTML and PNG checksums. It replays the recorded browser orders, late-game saves and all 50 simulated years without rewriting the reports.
- `node scripts/capture-tabletop.mjs` is an optional way to record a silent 3D tour. It needs a desktop Chromium executable and FFmpeg with libx264. The script steps the animation clock, captures the game's WebGL canvas and encodes the frames at 24 fps in `.work/tabletop/`. It does not measure real-time performance.

See [RESUME_STATE.md](RESUME_STATE.md) for actual gate results, [SOURCES.md](SOURCES.md) for the Texas field archive, and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for asset and software credits.
