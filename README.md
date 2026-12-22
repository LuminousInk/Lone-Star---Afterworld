# Afterworld × OWB Texas

A private, single-player 3D Texas strategy game. The supplied handoff defines the starting scenario. The implementation, illustrations and campaign decisions are original. The map and its miniatures render in Three.js, with HTML panels for the council, ledger and field reports.

## Start playing

1. Save **[owb-texas-3d.html](dist/owb-texas-3d.html)** anywhere on your computer.
2. Double-click the file. Use a current desktop browser with JavaScript and WebGL2 enabled. The game needs no server, sign-in, network or installation.
3. Choose an origin and select **Begin campaign**. **Texan Brotherhood** and seed **2077** are the defaults. Your council starts paused with one settlement and two named bands.

The desktop layout targets 1366 × 768 at 100% browser zoom. If a work or school browser blocks local files, open the download with a personal browser that permits them. For a WebGL2 warning, check that the browser has hardware acceleration enabled.

## A first patrol from Dallas

- Select Iron Spur. Choose **Waco** on the map, then **Explore**. Press **Next day** twice. The Brazos opens a new research branch. Open **Ideas** to fund a project with capital scrap and caps.
- Scavenge Waco Railhead for three days. Gear travels with the band. Spare supplies stay in a field cache. The Dallas Tech-Scribes can bring water and collect salvage in a convoy.
- Watch the field log and choose a response when the council meets. Explore Killeen, then salvage Fort Hood for workshop plans. At 100 Pride, open **Bands** and choose a Custom. A tradition improves up to level III.
- Build up your food and water before sending everyone out. Hover over each capital resource for production and demand. The equipment ledger shows **local** stocks. A remote band uses its pack, foraging and caches.
- Visit a foreign market to discover trade. A completed convoy gives 25 reputation. Research Chartered Brahmin Convoys and send a band to the node to sign a charter. If you prefer to move, survey an empty region and migrate from a settlement with at least 20 scrap. You can move your capital with the band.

## Controls

| Input | Action |
| --- | --- |
| Click a band, map pin or terrain | Select a band or region. Use the right panel to issue orders. |
| Double-click a location | Inspect its 3D miniature. |
| Drag either mouse button or use WASD | Pan across Texas. |
| Wheel or plus and minus | Zoom between the state and the settlement. |
| Shift-drag, Z / X, Q / E | Orbit, rotate or tilt. The compass resets north. |
| M / Home / V | Texas overview, capital or diorama view. |
| Space / Enter / 1, 2, 4 | Pause or resume, advance one day or change speed. |
| B / G / C / I / L / J | Bands, equipment, convoys, ideas, laws or field log. |
| H / Escape | Field manual, back or settings. Council crises require a decision. |
| Ctrl-S or Command-S | Quick save to this browser. |

Settings include amber, green and high-contrast themes, scanlines, audio and pausing on arrival. The title archive lists all 16 field reports. During a campaign, exploration opens the corresponding reports.

## Society and victory

Nutrition, hydration, shelter, trust, standing, security and medicine affect motivation. Drought, combat and injuries change the weights. The band inspector shows those weights alongside the bars. Laws favor different norms. Coercion can maintain combat discipline at the cost of trust and armed mutiny risk.

- **Build a republic.** Hold or charter three of the five major trade nodes for 30 consecutive days while averaging at least 65 trust and 70 motivation. You must be independent of tribute. Shale's campaign uses the same threshold for control of Texas.
- **Defeat the Dominion.** When the ultimatum arrives between days 90 and 150, resist or pay 20 caps every 30 days. The objective panel lets you renounce tribute. Take Fort Stockton after mobilization to stop Shale and CALIX. As Shale, face the coalition in Dallas.
- **Lead at year end.** If no one has united Texas, the highest leadership score on day 365 wins. Nodes, towns, survivors, morale, discovery, research and renown count. Losing all bands or settlements ends your campaign.

## Saves and privacy

Open the disk icon and choose **Export save**. The resulting `.owb-save.json` can be loaded through **Import campaign** on another computer. Keep a copy before starting a new campaign, moving the HTML or clearing site data. There is one local autosave slot and one manual slot. Some browsers limit storage for local files. Portable save files are local JSON with a version and a checksum. Keep them private.

## Project and verification

Only developers rebuilding the game need Node.js and a WebGL2-capable Chromium executable. In a checkout, run `npm ci`, then `npm run build`. The build embeds all scripts, shaders, geography, fonts, illustrations, sounds and notices. Set `CHROMIUM` to an executable that permits local files if needed.

- `npm run gate0` builds and tests the small prototype.
- `npm test` runs deterministic simulation tests and the file-based browser contract suite.
- `npm run sweep` runs 25 seeded campaigns for a 365-day horizon.
- `npm run verify` tests a standalone copy of the finished HTML, saving reports and screenshots.

See [RESUME_STATE.md](RESUME_STATE.md) for actual gate results, [SOURCES.md](SOURCES.md) for the Texas field archive, and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for asset and software credits.
