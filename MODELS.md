# Texas field models

The five optional appearances use the same 3D meshes in the catalogue and the game. All their geometry is generated locally. The illustrations supplied by the player guided the shapes, poses and finishes. The unseen surfaces, cropped limbs, backs and animation are interpretations.

**Rose Assaultron** opens in the **Art** view. Its orthographic camera uses a 958 × 1280 frame. The outline, seams, petals, jaw clips, chain, fingers and spiked guards turn with the model. Choose **Full** to see the boots, **Metal** for studio lighting, or **March** for the walking cycle. **Art** restores the original camera and pose. In this view the lower leg is cropped as in the drawing.

**Feather scout**, **Ridge gunner**, **Halo commander** and **Signal mystic** have individual clothing, tools and moving parts. They represent band members. Equipping a model never gives its weapon or armor to the band.

## In the game

Open **3D models** on the title screen to browse. In a campaign, press **B**, select the desired band, choose **Models** and press **Assign model**. The **Follow** button in the inspection panel takes the camera to that band. **Use standard kit** returns to the generated equipment appearance. The choice persists in campaign saves. It leaves the band leader, norms, health, gear, consumables and campaign rolls untouched.

![Model selection during a campaign](artifacts/frontier/crew-select.jpg)

The [campaign test](artifacts/frontier/crew-campaign.json) used the packed game, assigned Rose, inspected the model, followed the band, loaded the autosave and removed the appearance. Run `node scripts/crew/campaign.mjs` after `npm run build` to repeat it.

![Studio renders of the five rigs](artifacts/frontier/crew-family.jpg)

## Controls

- Drag to turn. Pinch or scroll to zoom. Shift-drag moves the framing vertically.
- Select the figure by name, or use the previous and next arrows on a small screen.
- Press 0 for Rose's Art view, 1 for the whole figure, 2 for the kit or 3 for the head. Press Space for motion, R for a turntable and M to switch finish.
- The walking cycle lasts 1.2 seconds. Watch lasts four seconds. The step button lets you inspect one pose at a time.

![Portrait-size WebGL capture of the Assaultron](artifacts/frontier/crew-portrait.png)

## Optional standalone viewer

With the repository's development dependencies installed, these commands build a single, offline HTML viewer and check the models.

```sh
node scripts/crew/viewer.mjs
node scripts/crew/check.mjs .work/crew/poses.json
node scripts/crew/proof.mjs
```

Open `.work/crew/texas-models.html` in a WebGL2 browser. The viewer accepts `#rose`, `#scout`, `#mohawk`, `#halo` and `#oracle`. It contains no saves. The pose test checks both detail levels, finite attributes, joint names, planted feet and loop continuity. The browser test checks rendering, resizing, rotation and control bounds in a clean temporary directory. See the [pose data](artifacts/frontier/crew-poses.json) and [browser run](artifacts/frontier/crew-browser.json).

## Editable exports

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
