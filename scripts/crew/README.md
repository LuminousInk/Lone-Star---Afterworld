# Character production

The game builds its characters locally in Three.js. Players need none of these tools. The optional GLBs are editor copies, with static surface finishes, of the selectable starting pair for each nation at seed 2077. The browser adds campaign insignia, honours, time-of-day lighting and its own wear shader at run time. Several nations share a body and equipment family.

## Export and verify the 39 starting pairs

Run from the project root with the development dependencies installed. These commands use a separate workspace for the validator and the art. For reproducibility the check used Blender 4.3.2 and Khronos glTF Validator 2.0.0-dev.3.10.

```sh
D=.work/nation-production
mkdir -p "$D"
node scripts/crew/export-nations.mjs "$D/actors"
blender -b -t 2 --python-exit-code 1 -P scripts/crew/blender_check.py -- "$D/check.json" "$D"/actors/*.glb
npm install --prefix "$D/lint" --ignore-scripts --no-audit --no-fund gltf-validator@2.0.0-dev.3.10
node scripts/crew/audit-nations.mjs "$D/actors" "$D/check.json" "$D/validation.json" "$D/lint"
python3 scripts/crew/pack-nations.py "$D/actors" "$D/packs"
```

The checker evaluates 9 poses per action in Blender. It checks that the bones move, that each clip returns to its start, and that the mesh bounds stay near the floor. Action duration is four seconds for Watch and 1.2 seconds for March. The flock has a shorter 1.025 second gait. GLB units are metres. The game works in centimetres before applying the scene scale.

## Compare the editor files with this release

The [original two packs](../../artifacts/frontier/model-packs.json) contain 78 band members, five optional appearances in Metal and an illustrated edition of Rose. The two finishes for Rose share a skeleton. Separate reports cover [four powered suits](../../artifacts/frontier/power-armor.json), [three gunslingers](../../artifacts/frontier/gunslingers.json) and [four other travelers](../../artifacts/frontier/four-travelers.json). The comparison uses SHA-256 on uncompressed GLBs, so changing the ZIP timestamps leaves these checks intact.

To reproduce the 95 files, allow about 820 MB for the model data. The last command compares the recorded file hashes and checks that **Watch** and **March** both animate every joint’s rotation and position. The regular release replay checks the saved records without rebuilding any 3D files.

```sh
D=.work/rig-compare
node scripts/crew-export.mjs "$D/glb" scout mohawk rose halo oracle
node scripts/crew-export.mjs "$D/armor-glb" t51 patrol foundry recon
node scripts/crew-export.mjs "$D/trail-glb" flint marshal ribbon
node scripts/crew-export.mjs "$D/destinations-glb" witch duelist ranger warden
node scripts/crew/export-nations.mjs "$D/band-glbs"
node scripts/crew/ink.mjs "$D/ink-glb"
node --input-type=module -e "import {checkRigRecords} from './scripts/check-art.mjs'; await checkRigRecords(process.argv[1])" "$D"
```

## Test every contact and grip

```sh
node scripts/crew/ground.mjs "$D/soles.json"
node scripts/crew/check.mjs "$D/custom.json"
node --test tests/render.grips.test.mjs
```

The first script checks the campaign figures. The second checks the original five optional designs at both resolutions. The third checks the independent elbow and hand solvers. View and step the poses inside the game from the band's portrait. Playback is independent of the campaign clock.

### Cast shadows under buckles, bindings and armour plates

Run `node scripts/crew/prepare-shadows.mjs` after changing the geometry of a fixed design, then run `npm run build`. The game embeds these small ambient occlusion maps. Each mesh gets a normalized byte attribute sampled from twelve directions around the assembled figure. Runtime gear combinations get their own fit, cached for the twelve most recently seen outfits. Geometry changes invalidate the stored samples.

Use `node scripts/crew/prepare-shadows.mjs --check` to check the binary exactly and `node --test tests/render.occlusion.test.mjs` to check the rasterizer, decoding, matching and cache. The PBR material uses this channel in the game. GLB editors retain their own lighting.
