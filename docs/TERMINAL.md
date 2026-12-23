# The steel field terminal

The left screen shows Texas. The smaller green display selects a government. Gold labels name the controls.

## Start

1. Tap the nation name to see all 39 starts. On the title screen, swipe the green display, scroll over the name or use ↑ and ↓ to cycle. Choosing a nation still leaves time to inspect its brief.
2. **Settings** changes the world seed shown below the artwork. Try **2077** to follow the worked examples. The button with the dice rolls a new seed. **3D models** previews the first band.
3. **Begin campaign** starts the selected nation. **Learn to play** opens a separate practice in Eden. **Load game** accepts a saved campaign, and **Continue** returns to the latest campaign if a local save exists.

## In the field

The map has two narrow control strips. Resources and map options are at the top. The selected band and its destination are at the bottom. Select **Manage** for the full list of actions.

- **G** opens Equipment. On a wide screen, the pictured item on the lower strip opens it too.
- **Space** plays or pauses. **Enter** advances one day. Tap the speed button to cycle, scroll over it to change the rate or press **1**, **2** or **4**. A crisis stops the clock.
- **B** opens Bands. Select one of the seven needs to learn why it matters and which actions can help. Drag the model to turn it. **V** switches to the photo view and clears the metal case from the picture.

## Equipment

**Stock** means what the settlement or cache at the band's position has available. **Band** means what the people you selected are carrying. Choose **1** or **5**, then use **+** to issue that many units or **−** to return them. Choosing the picture displays its use without moving anything. On small phones the explanation appears just above the items. Scroll within the panel to reach the workshop, refill and convoy controls.

The three brass frames show armor, scrap rifles and laser rifles carried by the band. The preview figure represents one survivor. The numbers describe the whole band. The readout uses the real attack and defense calculations, including equipment, fuel, ammunition, health and motivation. It shows base strength before any enemy-specific bonuses. Water and rations come from the field pack.

With seed 2077 in Dallas, Iron Spur starts with ten scrap rifles and twelve in stock. Transferring five to the band brings strength from 279 to 294. Return those five to restore the opening inventory.

## Implementation and reproduction

The case is HTML and CSS. The model is the live, poseable Three.js figure. Controls use standard buttons, labels, radio inputs and selects. The day and seed counters are text. Interface sounds use the bundled ZzFX module and never consume a simulation random number. Reduced motion, high contrast, an audio switch and a scanline switch are available.

The HTML builder embeds 13 WebP images for the material tiles, hardware and seven equipment types. The studio and model register share the six common parts. All renders ship with the source, so rebuilding the game does not require Blender. To bake replacement art into a scratch directory with Blender 5.3 and ImageMagick 7, use the T-51 source from the model kit.

```sh
mkdir -p .work/steel-art
node scripts/terminal/surfaces.mjs .work/steel-art
blender -b -P scripts/terminal/bench.py -- .work/steel-art 48
blender -b -P scripts/terminal/helmet.py -- /path/to/t51.blend .work/steel-art 36
```

The browser checks copy the game into a new temporary directory. They operate the real controls, compare pictured quantities and combat values against the simulation, turn the model and check that a saved game and a fresh replay agree. Examples below assume the browser prerequisites from the main README.

```sh
npm run build
node --test tests/ui.terminal.test.mjs
node scripts/terminal/check.mjs dist/owb-texas-3d.html .work/steel-check chromium all
node scripts/terminal/check.mjs dist/owb-texas-3d.html .work/steel-webkit webkit cover
node scripts/terminal/check.mjs dist/owb-texas-3d.html .work/steel-firefox firefox cover
node scripts/verify-touch-layout.mjs .work/steel-layout terminal
node scripts/terminal/film.mjs dist/owb-texas-3d.html .work/steel-film route
```

The optional recording uses Chromium, FFmpeg and FFprobe. It captures the actual controls, WebGL scene and generated sound, advancing presentation time between recorded frames. The separate browser check runs the normal clock.
