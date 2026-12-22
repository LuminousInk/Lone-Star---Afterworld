# Afterworld × OWB Texas

A single-player strategy game about keeping two survivor bands alive long enough to build a Texas government. The Three.js map, campaign, art and sounds all run on your computer. The OWB setting comes from the supplied scenario and the credited wiki. The game rules, illustrations, miniatures and decisions are original adaptations.

## Start playing

1. Save **[owb-texas-3d.html](dist/owb-texas-3d.html)** anywhere on your computer. On GitHub, choose **Download raw file** in the file viewer. If you downloaded a ZIP, extract the HTML first.
2. Double-click the file. Use a current desktop browser with JavaScript and WebGL2 enabled. The game needs no server, sign-in, network or installation.
3. Choose an origin and select **Begin campaign**. **Texan Brotherhood** and seed **2077** are the defaults. Your council starts paused with one settlement and two named bands.

The desktop layout targets 1366 × 768 at 100% browser zoom. If a work or school browser blocks local files, open the download with a personal browser that permits them. For a WebGL2 warning, check that the browser has hardware acceleration enabled.

![Texas around Dallas on the first morning](artifacts/gate3/dallas.png)

## Look around in 3D

Select a band and press **F** to follow it. Press **V** to hide the interface. Shift-drag to turn and tilt the camera around the miniature. Try this on a water convoy to watch the tanker's wheels move along the road. Press **V** again and **Home** to return to your capital. For a closer look at a band’s field kit, press **B** and select **Inspect miniature**. Drag to rotate or choose **Full**, **Kit** or **Head**.

[See the full state](artifacts/gate3/01-shrouded-texas-3d.png) · [Inspect a miniature](artifacts/gate3/armor-turntable.png) · [Follow a convoy](artifacts/gate3/convoy-on-the-road.png) · [Compare Eden before](artifacts/phases/p7/origins/eden-base.png) and [after restoration](artifacts/phases/p7/origins/paradise.png)

On the rotating miniature, look for your government's insignia on the shoulder. Each colored ribbon represents a Custom and its brass marks show the level. Power armor, weapons and supplies change as the band's inventory changes. The convoy's tank gives way to a covered bed after the water is unloaded.

The [first roster sheet](artifacts/phases/p7/models/roster-1.jpg) includes the five core campaigns, Eden and the Houston Rockets. [Sheet two](artifacts/phases/p7/models/roster-2.jpg) and [sheet three](artifacts/phases/p7/models/roster-3.jpg) show the remaining regional starts and most expeditions. [Sheet four](artifacts/phases/p7/models/roster-4.jpg) pairs the last nine starts with the Texan Brotherhood on day 143. All 80 images use the game's 3D figures. They share base meshes, with variations in clothing, gear, colors and badges.

## Choosing a campaign

Select **All 39 nations** to search for a nation, leader, tag or home settlement. Five main governments have mobile bands in each campaign. A chosen additional government joins as a sixth. Other local groups appear through markets, garrisons, road encounters and field reports. The campaign has 42 connected regions.

- **Original five** gives you Edward J. Rusk in Dallas, Cho Bang in Abilene, Kathrine Törni in San Antonio, Mayor Keats in Austin or Shale in Fort Stockton.
- **Texas** adds 14 in-state starts including Eden, the Houston Rockets and the Ironmongers. Each additional start has its own opening decision with a lasting effect.
- **Expeditions** adds 13 governments with Texas footholds. The preview shows their home seats separately.
- **Alternate starts** adds seven special campaigns, including the Hand Warband, Crusher’s Army and The Final Feast.

See [Texas sources](SOURCES.md) for the roster, revision numbers and differences between scenario starts and wiki history.

## Restoring Eden

Search for **Eden** and choose Scarlet at Junction. Your vault starts under a red canopy. Send the Vault Watch to Austin and the Field Medics to Fort Stockton, then Odessa. Visit all three in any order. The vault needs its own water tower, and a surviving band must see the end of a drought or rad-storm to open the research path from Cistern Rationing to Rad-Scrubber Clinics. Keep Junction until the repair finishes. The stage button below your objective shows the outstanding work.

## A first patrol from Dallas

- Select Iron Spur. Choose **Waco** on the map, then **Explore**. Press **Next day** twice. The Brazos opens a new research branch. Open **Ideas** to fund a project with capital scrap and caps.
- Scavenge Waco Railhead for three days. Gear travels with the band. Spare supplies stay in a field cache. The Dallas Tech-Scribes can bring water and collect salvage in a convoy.
- Watch the field log and choose a response when the council meets. Explore Killeen, then salvage Fort Hood for workshop plans. At 100 Pride, open **Bands** and choose a Custom. A tradition improves up to level III.
- Build up your food and water before sending everyone out. Hover over each capital resource for production and demand. The equipment ledger shows **local** stocks. A remote band uses its pack, foraging and caches.
- Visit a foreign market to discover trade. A completed convoy gives 25 reputation. Research Chartered Brahmin Convoys and send a band to the node to sign a charter. If you prefer to move, survey an empty region and migrate from a settlement with at least 20 scrap. You can move your capital with the band. Evacuation takes all stores and cedes the former town on arrival. Normal migration keeps the old town and takes a share of supplies.

## Controls

| Input | Action |
| --- | --- |
| Click a band, map pin or terrain | Select a band or region. Use the right panel to issue orders. |
| Double-click a location or band | Move in for a close view. |
| F | Track the selected band on the ground. |
| B, then Inspect miniature | Turn the figure with a drag or the arrow keys. Zoom with the wheel or use Full, Kit and Head. |
| Drag either mouse button or use WASD | Pan across Texas. |
| Wheel or plus and minus | Zoom between the state and the settlement. |
| Shift-drag, Z / X, Q / E | Orbit, rotate or tilt. The compass resets north. |
| M / Home / V | Texas overview, capital or diorama view. |
| Space / Enter / 1, 2, 4 | Pause or resume, advance one day or change speed. |
| B / G / C / I / L / J | Bands, equipment, convoys, ideas, laws or field log. |
| H / Escape | Field manual, back or settings. Council crises require a decision. |
| Ctrl-S or Command-S | Quick save to this browser. |

Settings include amber, green and high-contrast themes, scanlines, audio and pausing on arrival. The title archive lists 50 field reports. During a campaign, exploration opens the corresponding reports.

## Society and victory

Nutrition, hydration, shelter, trust, standing, security and medicine affect motivation. Drought, combat and injuries change the weights. The band inspector shows those weights alongside the bars. Laws favor different norms. Coercion can maintain combat discipline at the cost of trust and armed mutiny risk.

- **Build a republic.** Hold or charter three of the five major trade nodes for 30 consecutive days while averaging at least 60 motivation. You must be independent of tribute. Shale's campaign uses the same threshold for control of Texas.
- **Defeat the Dominion.** When the ultimatum arrives between days 90 and 150, resist or pay 20 caps every 30 days. The objective panel lets you renounce tribute. Take Fort Stockton after mobilization to stop Shale and CALIX. As Shale, face the coalition in Dallas.
- **Lead at year end.** If no one has united Texas, the highest leadership score on day 365 wins. Nodes, towns, survivors, morale, discovery, research and renown count. Losing all bands or settlements ends your campaign.

Press **J** to read the field log. **Dispatches** shows the latest reports. **Decisions** records how you answered each council and the effects of your choice. **Battles** shows your last twelve engagements, with the attacker on the left and defender on the right. A target symbol jumps to the site. After a victory or loss, **Review map** keeps the log available.

## Saves and privacy

Open the disk icon and choose **Export save**. The resulting `.owb-save.json` can be loaded through **Import file** on another computer. Keep a copy before starting a new campaign, moving the HTML or clearing site data. There is one local autosave slot and one manual slot. If a browser denies local storage, both slots work in memory until you close or reload the tab. Use **Save codes** to copy or paste a portable Base64 text version. Export a file before closing. Portable save files are local JSON with a version and a checksum. Keep them private. This version requires the 42-region campaign format.

## Eight playable examples

The optional [save guide](docs/START-HERE.txt) covers eight campaign positions, from Iron Spur's first Custom to both sides of the Dominion ultimatum. To try a position from the example pack, export your current campaign first. Choose **Load**, then **Import file** and select a numbered file in the extracted `saves` folder. For a short look at Eden, open **06** and press **Next day** once.

The source includes the example generator. After building the same release, run `node scripts/examples.mjs` from the project root. The script follows legal game orders to create eight portable files under `.work/councils/saves/`. Personal save files stay out of version control.

## Project and verification

Only developers rebuilding the game need Node.js and a WebGL2-capable Chromium executable. In a checkout, run `npm ci`, then `npm run build`. The build embeds all scripts, shaders, geography, fonts, illustrations, sounds and notices. Set `CHROMIUM` to an executable that permits local files if needed.

- `npm run gate0` builds and tests the small prototype.
- `npm test` runs deterministic simulation tests and the file-based browser contract suite.
- `node scripts/verify-engine.mjs` checks unlabeled picking, fog reveal, tracking and 3D supply columns.
- `node scripts/verify-figures.mjs` renders both founding bands of every nation and two late-game uniforms, then checks all four roster sheets.
- `node scripts/verify-origins.mjs` plays through all 39 opening decisions in Chromium and compares them with Node.
- `node scripts/verify-eden.mjs` earns all five restoration stages with regular game controls.
- `npm run sweep` runs 50 seeded campaigns for a 365-day horizon.
- `npm run verify` tests a standalone copy of the finished HTML, saving reports and screenshots.
- `node scripts/verify-portability.mjs` compares a continuous campaign with one exported and restored daily for each of the 39 starts.
- `node scripts/verify-examples.mjs` tests the eight generated positions through the file picker and compares both responses to each of the five open councils.
- `node scripts/check-release.mjs` uses Node alone to check the released HTML and PNG checksums. It replays the recorded browser orders, late-game saves and all 50 simulated years without rewriting the reports.
- `node scripts/capture-tabletop.mjs` is an optional way to record a silent 3D tour. It needs a desktop Chromium executable and FFmpeg with libx264. The script steps the animation clock, captures the game's WebGL canvas and encodes the frames at 24 fps in `.work/tabletop/`. It does not measure real-time performance.

See [RESUME_STATE.md](RESUME_STATE.md) for actual gate results, [SOURCES.md](SOURCES.md) for the Texas field archive, and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for asset and software credits.
