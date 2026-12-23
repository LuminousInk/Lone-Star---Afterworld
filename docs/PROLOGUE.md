# The opening and the nation dial

Texas has 39 playable starting positions. Each detent on the dial identifies two actual starting bands. The large figures in the illustration are independent Blender Cycles renders of their campaign rigs, with seven weapon poses and individual camera directions. They depict members of the bands. The leader's name on the display identifies the person you answer to.

**View 3D** opens the same two uniforms in Three.js. Rotate them, examine details or play the watch and march cycles. The choice of band can change the camera. A new nation always puts both bands back on the two stands. The title can also show a chosen first-band appearance. If you change the first uniform the other band keeps its national colors.

**Browse** puts the searchable roster on its own screen. It filters by name, leader, tag, location or specialty. Closing the list returns to the detent you started from, even after a search with no matches. Nothing in the dial makes an order, consumes a simulation draw, advances time or changes a campaign save.

![From the title to the dial and both figures in the 3D viewer at 390 × 844](../artifacts/frontier/interface/dial-phones.jpg)

**Try a comparison.** Open [Dallas on the dial](https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/#nations). Select **View 3D**, then **March**. Advance once with the right arrow beside the dial. Lone Star’s Caravan Guild and Lawmen replace the Dallas uniforms. Select the Lawmen to frame their equipment or use **Head** to inspect their hats and goggles. **Both** returns to the pair.

**To reach Eden with one finger**, start on [01 Texan Brotherhood](https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/#nations-tex_bos) and choose **View 3D → Both → March**. Put your finger in the center of the dial and slide up. Stop when the counter reaches **06**. Both models keep walking as you pass through Lone Star, the Alamo Chapter, Austin and Shale’s Army. Select **Back** above the figures to see Eden’s flag and starting decision. Press **Choose nation** to return to the title with Eden selected.

[See the gesture in twelve frames](../artifacts/frontier/dial-in-hand.jpg). The amber circle marks the touch position in the recording.

![The two Lone Star models in the live viewer on position 02](../artifacts/frontier/interface/dial-lawmen.jpg)

## How the pictures work

- **Lighting** comes from a low sun and a cool fill on the armor, cloth and leather. The insignia are taken from the actual field model. A two-arm inverse kinematics pass keeps the palms on the rifle. The pose is applied to an export copy. The in-game animations still use the original rig.
- **The south approach** is a 3D set with a broken interchange, five wrecks, sagging power lines, fire-damaged loading docks, Reunion Tower and a modeled skyline. A deterministic ray march through a 3D noise field makes the clouds over the sun. The skyline and cloud image are composited into a single plate before packaging. The title keeps the plate still while lit ash drifts across the glass.
- **The flags** use original campaign insignia. The wind shader deforms the free edge of a subdivided cloth mesh and calculates normals from the displaced surface. The stitching and holes stay attached to it. The background map uses a simplified version of the same designs. The battery setting uses the stationary fabric. [Wiki file references](../SOURCES.md) and [all 39 designs](../artifacts/frontier/interface/campaign-flags.jpg) are available separately.
- **The mechanical controls** use rendered enamel and brass. The outer ring measures angular displacement across 39 detents. Dragging the middle moves linearly in either direction. A swipe on the scene, arrows, mouse wheel and keyboard work without a circular gesture. The knob stays mounted during changes so the pointer remains captured.
- **The game file** contains the finished artwork. Loading screens and changing selections require no downloads. WebGL2 is needed for the 3D viewer and campaign.

## Optional new artwork

Use the repository root. Leave the checked-in art in place for a normal `npm run build`. Only the steps below need Blender's Python module, NumPy, a C++ compiler with OpenMP and ImageMagick. Node and the browser dependencies are covered in the project README. The optional glTF validator is installed outside the project.

Start with the original standard GLBs produced by the [character tools](../scripts/crew/README.md). Put the sixteen detailed GLBs in the `CHARACTERS` directory and all seventy-eight original uniform GLBs in `UNIFORMS`. The validator folder contains `node_modules/gltf-validator`. The tools check the inputs against the tracked export hashes before replacing material references. Set `BLENDER_PYTHON` to a Python interpreter that can import `bpy` and `numpy`. Set `MAGICK=magick` for ImageMagick 7 if the `convert` command is unavailable.

```sh
F=.work/frontier/finish
D=.work/frontier/first-light
node scripts/crew/finish/surfaces.mjs "$F/tiles"
for mode in cast uniforms library
do
  node scripts/crew/finish/kit.mjs "$CHARACTERS" "$UNIFORMS" "$F/tiles" "$F/issued" "$VALIDATOR" "$mode"
done
python3 scripts/crew/finish/pack.py "$F/issued" "$F/exports"
node scripts/opening/make-art.mjs "$D" seals near far guests
node scripts/opening/make-art.mjs "$D" keys sky city
node scripts/opening/make-art.mjs "$D" pack
```

The final command writes an inspection copy under `$D/art`. It checks uniqueness of the 78 national portraits, 16 optional appearances and two dial components. Inspect the alpha edges and facial lighting before copying `cast/` and `texas.webp` into `src/ui/art/` and rebuilding. Different CPU architectures, Blender builds, image encoders and denoisers can produce small pixel differences. Normal builds work from the same committed WebPs.

## Verify the receiver

```sh
npm run build
node scripts/opening/colours.mjs .work/standards --export
node scripts/opening/fit.mjs .work/layout chromium
node scripts/opening/verify.mjs dist/owb-texas-3d.html .work/dial chromium
node scripts/opening/companies.mjs dist/owb-texas-3d.html .work/live-pairs
node scripts/opening/roll.mjs .work/live-pairs dist/owb-texas-3d.html
node scripts/opening/handbook.mjs
node scripts/terminal/film.mjs dist/owb-texas-3d.html .work/film dial
node scripts/opening/pocket.mjs .work/pocket
```

The first check renders every flag in two sizes and repeats the worn version. The layout pass measures the actual interface styles with a test harness, leaving WebGL to the next check. The interaction test copies the final HTML to an empty directory and exercises the title, knob, search, cancellation, navigation, selection and live 3D viewer. It reads the renderer's GL result and counts colored pixels on both sides of the stage. A hidden model or an empty stand fails this check.

The companies check leaves the viewer open while the dial moves through all 39 starting positions. It checks the actual band names, equipment, joints, silhouettes and margins on both sides of one WebGL canvas, then turns the dial back to Dallas. It hides the background layers during the transparent captures so the sky and skyline cannot be counted as figures.

The optional recording needs FFmpeg and ffprobe. It captures the real browser controls, ZzFX cues and 3D frames one at a time. It advances the presentation clock between frames so slow software rendering can complete each picture. The video demonstrates the controls. Playback speed does not measure device performance.

## Compare first patrols

[Open the illustrated register](https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/first-patrols.html) or save [the complete HTML](../dist/first-patrols.html). For a specific example, [Austin](https://afterworld-owb-texas.diego-diaz-2882.chatgpt.site/first-patrols.html#austin) has two bands that use the same amount of fuel. The Nightkin reach Killeen one day earlier. For most nations, it makes more sense to look at how much water the band will have left.

Each card reports a real playthrough on seed 2077. The script sends each band from the same initial position to the first destination suggested to band 01. It checks the predicted time and fuel consumption against the actual trip and reloads the position on arrival. It tries a three-day salvage order for band 01. At two of the 39 stops a council requires a decision first. These entries end at that decision. The results change with different orders or another seed.

The guide is a companion. The game itself never needs it. On the web, **See on dial** opens the same site. Inside the field pack or the two-file starter ZIP, it opens the game in the same folder. If you downloaded only the guide, it opens the public game. Your current saves stay in their original browser.

To build the guide, run these commands from the repository root with Chrome for Testing available. Use the same engine setup as the nation dial for the checks.

```sh
node scripts/opening/atlas.mjs .work/atlas
for engine in chromium firefox webkit
do
  node scripts/opening/proofread.mjs .work/atlas "$engine"
done
```

The build combines the two Blender portraits, original flag and geographic position for each starting band pair. It writes a self-contained guide, a reproducible scouting log, images and three small verification records. The `layout` option reuses local scouting and art files for CSS development. A fresh build needs no previous output. In the release checks, the scouting script runs again directly from the simulation and compares the complete record with all three browser digests.

The portrait reel in `.work/pocket/all-39.mp4` is a chaptered sequence of actual phone screenshots. Each nation stays on screen for two seconds. The first chapter is Dallas, the sixth is Eden and the last is the Final Feast. The key sounds come from the presses that took the screenshots. Play the dial film above to see the moving knob and the 3D viewer in action.

The pocket tool checks every chapter against all 39 screenshots. It decodes the first frame of the chapter, scales the screenshots and video to 180 × 390 and compares the RGB values at every seventh byte. The matching screenshot must have the least mean absolute error, below 6 on a 0–255 scale. `pocket.json` reports that error and the closest other value for every chapter.

## Personal flags

The regular game includes the 39 original campaign standards. The `--export` option above writes clean and worn PNGs by nation tag. Start with the clean image in `.work/standards/clean/` when drawing over a design. The game applies stitching and wear when your image goes on the flag. The [nation register](NATIONS.md) gives each nation's three-letter tag and links to its wiki records. The optional flag press builds a separate playable copy with artwork you supply. It works locally and has no upload service.

1. [Download the flag press](../dist/flag-press.html) with **Download raw file**. Double-click **flag-press.html** and select a nation. **Use a PNG** accepts an image for just that nation. The artwork fills 8 × 5 cloth and transparent areas show the unbleached fabric.
2. To supply multiple designs at once, name your PNGs with the three-letter tags shown over the preview. Use **Add a set by tag** and choose the files. The press takes the first match for each tag. Each file can be up to 8 MiB and 4096 pixels per side.
3. Switch between **On the dial** and **On the map** to check how the stitching affects the edges. **Restore this flag** undoes one substitution. Closing the press clears its temporary choices.
4. Choose **Save my game** and open `owb-texas-personal.html`. This file contains a complete game. To continue an existing campaign, export its save and import it into the new copy. The designs travel with the HTML, so keep it along with your save.

Use artwork you own or have permission to use. There are no changes to the bands, equipment, national badges on uniforms, or simulation rules. The two views show the flat textures. In the game, each texture moves with its 3D flag.

The download above already includes the game. To rebuild the tool from source, run the commands below. The first check makes 39 different test designs, exercises invalid files and inspects the resulting PNGs. The second opens the new game alone in a temporary directory, checks both canvas textures and compares the opening state against the ordinary game.

```sh
npm run build
node scripts/opening/press/build.mjs .work/press
node scripts/opening/press/proof.mjs .work/press chromium
node scripts/opening/press/play.mjs .work/press chromium
cmp .work/press/flag-press.html dist/flag-press.html
```
