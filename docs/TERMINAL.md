# The steel field terminal

The left screen shows Texas. The smaller green display selects a government. Gold labels name the controls.

## Start

1. Select the artwork or the green display to [open the dial](https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/#nations). Swipe either screen, scroll over it or use ↑ and ↓ to cycle without opening the dial.
2. Turn the brass rim or drag the center of the knob. The arrow keys move one position. Home and End take you to either end of the roster. Every position shows two starting bands, their campaign standard and the decision facing the leader.
3. Select **Browse** or press **/** to search for a nation, leader, short tag or town. Try `Törni`, `torni`, `Eden` or `HRO`. Select a match to return to the dial. **Esc** clears your search, then closes Browse.
4. **View 3D** brings both live models onto the turntables. Drag to rotate. Select a band to inspect its kit or head. **Both** restores the pair. Turn the dial to compare another nation without leaving the viewer.
5. **Choose nation** returns to the title. **Settings** changes the world seed below the artwork. **3D models** lets you change the first band's outfit. This keeps the second band's actual uniform and both bands' original abilities.
6. **Begin campaign** opens your chosen start. Pick **Guide me** for a live introduction. **Play tutorial** opens a separate week of practice in Eden. **Load game** accepts a saved campaign, and **Continue** returns to the latest campaign if a local save exists.

To share a starting position, use `#nations-eden` for the dial on Eden or `#nation-eden` for the title with Eden selected. Both work with the offline HTML too. These links only change the selection before starting a game. Use [First patrols](https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/first-patrols.html) to compare the two bands on their first trip.

## In the field

The map has two narrow control strips. Resources and map options are at the top. The selected band and its destination are at the bottom. Select **Manage** for the full list of actions.

- **G** opens Equipment. On a wide screen, the pictured item on the lower strip opens it too.
- **Space** plays or pauses. **Enter** advances one day. Tap the speed button to cycle, scroll over it to change the rate or press **1**, **2** or **4**. A crisis stops the clock. The date on its report tells you when it happened. The counter shows the day waiting for your orders. For example, the report from the end of day 6 in Dallas stops the counter on day 7.
- **B** opens Bands. Select one of the seven needs to learn why it matters and which actions can help. Drag the model to turn it. **V** switches to the photo view and clears the metal case from the picture.

## Equipment

**Stock** means what the settlement or cache at the band's position has available. **Band** means what the people you selected are carrying. Choose **1** or **5**, then use **+** to issue that many units or **−** to return them. Choosing the picture displays its use without moving anything. On small phones the explanation appears just above the items. Scroll within the panel to reach the workshop, refill and convoy controls.

The three brass frames show armor, scrap rifles and laser rifles carried by the band. The preview figure represents one survivor. The numbers describe the whole band. The readout uses the real attack and defense calculations, including equipment, fuel, ammunition, health and motivation. It shows base strength before any enemy-specific bonuses. Water and rations come from the field pack.

With seed 2077 in Dallas, Iron Spur starts with ten scrap rifles and twelve in stock. Transferring five to the band brings strength from 279 to 294. Return those five to restore the opening inventory.

## Implementation and reproduction

See [Opening artwork and checks](PROLOGUE.md) for how the portraits, dial and flags are made.

The case is HTML and CSS. The model is the live, poseable Three.js figure. Controls use standard buttons, labels, radio inputs and selects. The day and seed counters are text. Interface sounds use the bundled ZzFX module and never consume a simulation random number. Reduced motion, high contrast, an audio switch and a scanline switch are available.

The game embeds 15 WebPs for the case, switches and stock tray. Eight are also used by the model viewers. The 2048×2048 case texture and 1024×1024 key tile are independent of the wear around fasteners. A transparent border follows the edges of each plate at any window size. The stamped title uses a 768×768 ink mask. Each equipment image is a 784×384 transparent Cycles render. The live figure, inventory counts and transfers come from the current game.

The build works offline with these assets already in the repository. For an optional new bake, the following commands use Node, ImageMagick 7, Blender 5.3 and the T-51 source in the model kit. The first command downloads only missing CC0 source maps from Poly Haven and checks their SHA-256 values. Omit `--fetch` to verify a local source folder without network access.

```sh
node scripts/scan-sources.mjs .work/hd/source --fetch
node scripts/prepare-scans.mjs .work/hd/source .work/terrain
node scripts/terminal/surfaces.mjs .work/steel-art .work/hd/source
blender -b -P scripts/terminal/bench.py -- .work/steel-art 32
blender -b -P scripts/terminal/helmet.py -- /path/to/t51.blend .work/steel-art 32
```

The terrain maps belong in `vendor/terrain`, the new hardware WebPs in `src/ui/art/terminal` and the wear mask in `src/ui/art`. Keep the original paths and names. Check the alpha around each part before replacing the shipped versions.

The characters and moving objects share a procedural 1024×1024 data texture with mipmaps. The channels hold clustered dirt, paint grain, pores and signed scratch depth. A broad bevel, chipped lacquer, linen and glass respond differently to light. The surface coordinates travel with the model as it walks or turns. The campaign's four random streams never participate in material generation. The downloadable GLB and Blender assets use their own materials. The WebGL shader runs in the game, studio and register.

To photograph all sixteen characters again, run the following commands. Chromium renders a 480×480 headshot of each model. The heads are reduced to 256×256 for a single 4096×256 WebP in the game. The printable sheet uses the full size photographs. Review `.work/hd/contact-sheet/roster.jpg` before copying `.work/hd/outfits.webp` into `src/ui/art/`.

```sh
node scripts/crew/stamps.mjs .work/hd/outfits.webp .work/hd/heads
node scripts/register/roster.mjs .work/hd/contact-sheet .work/hd/heads
```

The browser checks copy the game into a new temporary directory. They operate the real controls, compare pictured quantities and combat values against the simulation, turn the model and check that a saved game and a fresh replay agree. Examples below assume the browser prerequisites from the main README.

```sh
npm run build
node --test tests/ui.terminal.test.mjs tests/render.materials.test.mjs
node scripts/terminal/check.mjs dist/owb-texas-3d.html .work/steel-check chromium all
node scripts/terminal/check.mjs dist/owb-texas-3d.html .work/steel-webkit webkit cover
node scripts/terminal/check.mjs dist/owb-texas-3d.html .work/steel-firefox firefox cover
node scripts/verify-touch-layout.mjs .work/steel-layout terminal
node scripts/terminal/texture-cycle.mjs dist/owb-texas-3d.html .work/steel-memory
node scripts/terminal/film.mjs dist/owb-texas-3d.html .work/steel-film route
```

The texture lifetime check opens and closes the 3D viewer four times from the title, using touch input in Chromium at 390×844. It records creation and deletion of the large WebGL textures on the inspection canvas. The viewer owns its 1024×1024 wear texture and 2048×2048 shadow map. It releases both when closed. The original wear pixels remain available for the campaign. This measures explicit WebGL releases. Total GPU and browser memory depend on the device.

The optional recording uses Chromium, FFmpeg and FFprobe. It captures the actual controls, WebGL scene and generated sound, advancing presentation time between recorded frames. The separate browser check runs the normal clock.
