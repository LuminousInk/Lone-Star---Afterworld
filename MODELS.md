# Texas field models

The five optional appearances use the same 3D meshes in the catalogue and the game. All their geometry is generated locally. The illustrations supplied by the player guided the shapes, poses and finishes. The unseen surfaces, cropped limbs, backs and animation are interpretations.

**Rose Assaultron** opens in the **Art** view. Its orthographic camera uses a 958 × 1280 frame. The outline, seams, petals, jaw clips, chain, fingers and spiked guards turn with the model. Choose **Full** to see the boots, **Metal** for studio lighting, or **March** for the walking cycle. **Art** restores the original camera and pose. In this view the lower leg is cropped as in the drawing.

**Feather scout**, **Ridge gunner**, **Halo commander** and **Signal mystic** have individual clothing, tools and moving parts. They represent band members. Equipping a model never gives its weapon or armor to the band.

## Campaign figures

Select a band, then **Inspect** to see its current equipment in 3D. Use **Watch** and **March** to change movement. Pause and step through the animation to check the grip, footing or recoil of the load. Campaign time stays paused.

[See the grip close up](artifacts/frontier/interface/grip.jpg) · [Inspect the motion checks](artifacts/phases/p7/rig-preview.json)

The 78 starting figures have animation rigs. The two-band roster includes the special bird models in The Final Feast. Their wing, neck and leg motion differs from the humanoid gait. Pedestrians in camp share a single skinned batch. Convoy axles and suspension follow road height. Buildings, stones and other static scenery have no character skeleton.

The game assembles field gear as orders change. Cast shadows in the seams are fitted per outfit. The [artist tools](scripts/crew/README.md) export standalone GLBs and validate the rigs in Blender. The browser supplies its own lighting, insignia and material effects.

## In the game

Open **3D models** on the title screen, or add `#rose` to a game link to open [the illustrated model](artifacts/frontier/model-link.png). Choose **Ink** or **Metal** and **Use at start**. Pick a nation and begin a new campaign. The first band wears the selected model. An existing campaign keeps its own band assignments when you choose **Continue**.

During a campaign, press **B**, select a band and open **Models**. Choose **Assign model** to keep the finish and shape, or **Standard kit** to restore the gear-based appearance. Open **Inspect** and press **Follow** to see the band on the ground. Your choice persists in portable saves. It leaves the leader, norms, health, gear, consumables and campaign rolls untouched.

[Rose in Dallas](artifacts/frontier/rose-ground.jpg) · [From the side](artifacts/frontier/rose-orbit.jpg)

![Model selection during a campaign](artifacts/frontier/crew-select.jpg)

The [campaign test](artifacts/frontier/crew-campaign.json) used the packed game, assigned Rose, inspected the model, followed the band, loaded the autosave and removed the appearance. Run `node scripts/crew/campaign.mjs` after `npm run build` to repeat it.

![Studio renders of the five rigs](artifacts/frontier/crew-family.jpg)

## Controls

- Drag to turn. Pinch or scroll to zoom. Shift-drag moves the framing vertically.
- Select the figure by name, or use the previous and next arrows on a small screen.
- Use the camera button or P for a clean portrait of any of the five figures. Save a JPG with the backdrop or a transparent PNG. The drawing view always produces 958 × 1280. The [touch test](artifacts/frontier/model-print.json) saved and decoded both files from the game.
- Press 0 for Rose's Art view, 1 for the whole figure, 2 for the kit or 3 for the head. Press Space for motion, R for a turntable and M to switch finish.
- The walking cycle lasts 1.2 seconds. Watch lasts four seconds. The step button lets you inspect one pose at a time.

![Portrait-size WebGL capture of the Assaultron](artifacts/frontier/crew-portrait.png)

## Optional standalone viewer

With the repository's development dependencies installed, these commands build a single, offline HTML viewer and check the models.

```sh
node scripts/crew/viewer.mjs
node scripts/crew/check.mjs .work/crew/poses.json
node scripts/crew/proof.mjs
node scripts/crew/portrait.mjs
```

Open `.work/crew/texas-models.html` in a WebGL2 browser. The viewer accepts `#rose`, `#scout`, `#mohawk`, `#halo` and `#oracle`. It contains no saves. The pose test checks both detail levels, finite attributes, joint names, planted feet and loop continuity. The browser test checks rendering, resizing, rotation and control bounds in a clean temporary directory. See the [pose data](artifacts/frontier/crew-poses.json) and [browser run](artifacts/frontier/crew-browser.json).

## Illustrated Assaultron

![Rose drawn by Blender at frame 0](artifacts/frontier/rose-drawing.jpg)

The extra `rose-ink.glb` contains the 22-joint rig, an orthographic camera, a painted surface and a second shell for the outline. Both layers follow the same joints. Its flat materials use `KHR_materials_unlit`. The game uses its own shaders to add scuffs and adjust line weight while rotating. The two finishes can look slightly different. The outlines and colors are part of the 3D asset.

In `rose-ink.blend`, press F12 to render **Watch** at frame 0. Hide the Backdrop collection in renders to export on transparency. The camera is independent of the rig. For a new angle, select the armature and turn it around the Z axis. The **March** action is available in Blender's Action Editor.

```sh
node scripts/crew/ink.mjs
D=.work/crew/drawing
blender -b --factory-startup --python-exit-code 1 -P scripts/crew/plate.py -- "$D/rose-ink.glb" "$D" 24
node scripts/crew/check-ink.mjs "$D" .work/crew/tools
blender -b "$D/rose-ink.blend" --python-exit-code 1 -P scripts/crew/turn.py -- "$D/frames"
```

The [validation report](artifacts/frontier/rose-ink.json) compares frame 0 from the GLB import with the saved Blender scene reopened from a clean folder. It checks for missing images and libraries, measures movement and tests the return to rest. The comparison covers the two renders. It does not measure similarity to the reference illustration. Use the validator installation command below before running the check.

## Editable metal exports

```sh
node scripts/crew-export.mjs .work/crew/glb
```

Each GLB embeds a skeleton, two named clips, PBR materials and textures. It uses metres. The WebGL ink shader and the special camera belong to the viewer. The exporter skips zero-area triangles, so some GLBs have a slightly lower triangle count than the live mesh.

The optional inspection below uses Blender 4.3, Blender 5.3 and the Khronos validator. Set the two Blender paths for your development machine. The fourth positional argument after the script name in the Blender example controls camera angle in radians. The small standalone viewer and the game run without those tools.

```sh
for file in .work/crew/glb/*.glb; do
  "$BLENDER43" -b --factory-startup --python-exit-code 1 -P scripts/crew/gallery.py -- "$file" .work/crew/gallery check
  "$BLENDER53" -b --factory-startup --python-exit-code 1 -P scripts/crew/gallery.py -- "$file" .work/crew/studio 100 0.0 24 save
done
npm install --prefix .work/crew/tools --ignore-scripts gltf-validator@2.0.0-dev.3.10
node scripts/crew/report.mjs .work/crew .work/crew/exports.json .work/crew/tools
```

The [recorded exports](artifacts/frontier/crew-exports.json) include file hashes, import counts and the measured displacement when switching from Watch to March and back at a matching frame. Blender scenes and GLBs stay outside the game and the repository.
