# Texas FPS asset library

[Character and prop inventory](models.csv) · [Director’s cut](film/No-Limit-Texas-Directors-Cut.mp4) · [Blender project](film/blender) · [Terminal art](../src/ui/art/terminal)

![Power armor reference](stills/texas-four-suits.jpg)

This branch preserves the original Three.js game at the repository root. The files here are starting material for a first-person project. The strategy build still uses its original controls and simulation.

## Importable assets

Use Blender’s glTF importer or drop GLBs into a Godot 4 project. Keep originals separate from inherited scenes. The inventory includes SHA-256 hashes, mesh, skin and image counts, and clip names.

| Folder | Contents | First use |
|---|---|---|
| [Cast](models/cast) | 17 character exports including four armor suits and two Rose variants | Inspect [T-51](models/cast/t51.glb) as an NPC |
| [Bands](models/bands) | 78 faction variants, including the later mutant exports | Populate a settlement |
| [Travellers](models/travellers) | Jackpot, Reaver, Rocket, Sleeper and Votive | Encounter characters |
| [Iris Venn](extras/iris-venn-pbr.glb) | Additional PBR export | Compare with the Oracle variant |
| [Props](props) | Scrap and laser rifles, shotgun, coil gun, two revolvers, wrist terminal, Vault 25 wheel and water, cargo and ammo trucks | Test pickup scale and hand placement |
| [Locations](props) | Abilene exchange, Alamo mission, Austin rotunda, Dyess airstrip, Fort Hood armor yard and Fort Worth office | Background landmarks and encounter layouts |

The 101 character files include variants. Each has a skin and Watch and March clips. Test retargeting before making new animations. First-person arms, weapon sockets, aim, firing, reload, damage and death animations still need work.

The 17 prop and location exports freeze the game geometry with vertex colors. Enable vertex color as albedo if your importer ignores COLOR_0. They use approximate scale and original pose axes. Check them against a human reference. Trucks have fixed wheels, and locations use flat ground. Make collision, interiors, separated moving pieces and close-up material maps before gameplay use. The original weathering, light and dust shaders remain in the source.

## Art and code worth keeping

![Field console](stills/tx77-field-console.jpg)

- [Terminal components](../src/ui/art/terminal), [portraits and wear](../src/ui/art), [device styling](../src/ui/device.css), [HUD](../src/ui/hud.mjs), [icons](../vendor/icons) and [fonts](../vendor/fonts). The interaction code uses browser APIs.
- [World textures and skies](../vendor/terrain), [Texas outline](../vendor/texas.geojson), [river paths](../vendor/rivers.json), [height data](../vendor/relief.bin), [shaders](../src/render/shaders), [roads, ruins, settlements and vehicles](../src/render). The map uses tabletop distances.
- [Character construction](../src/render/figures), [equipment](../src/render/figures/arms.mjs), [traveller source](../src/render/figures/atelier/travellers), [original exporter](../scripts/crew) and [advisor notes](../ADVISORS.md).
- [Audio](../src/audio), [interface sounds](../src/ui/sfx.mjs), [radio](../vendor/radio), [factions and settlements](../src/sim/canon_texas.mjs) and [reference stills](stills).

## No-Limit Texas

- [Final movie, 2 min 57 sec](film/No-Limit-Texas-Directors-Cut.mp4) and [subtitles](film/No-Limit-Texas-Directors-Cut.srt).
- [Director’s edit](film/edit) includes cut timings, narration, audio stems, plates, 300 Dealer frames and the earlier picture master. To rebuild in a working copy, install NumPy, SciPy, OpenCV, FFmpeg with libass and libx264, and DejaVu Sans. Run `bash fps/film/edit/render`. This regenerates the mix, subtitle files and MP4s.
- [Blender 4.3 first cut](film/blender/No%20Limit%20Texas.blend) runs 2 min 15 sec. Keep [footage](film/blender/footage) adjacent. Open [12 source scenes](film/blender/shots) individually to recover sets, vehicles, props and cameras. [Alternate Dealer](extras/Dealer.blend) belongs to the later edit.
- [Scene builders](builders) include intermediate character meshes. From that directory create `project/shots` and run e.g. `blender -b --factory-startup -P alamo.py`. [Film sources](../scripts/film), [board drafts](../scripts/film/river) and [raid source](extras/raid.mjs) are production references. Some depend on the original render staging directories.

## Reproducibility

From the checkout root, run `npm ci` then `node fps/export-props.mjs` to regenerate the 17 static GLBs. Run `python fps/inventory.py` to inspect binary containers, embedded resources and buffer ranges and refresh the CSV. Run `blender -b --factory-startup --python-exit-code 1 -P fps/verify_imports.py` to import all GLBs and check for mesh faces and character actions.

Review [sources](../SOURCES.md), [notices](../THIRD_PARTY_NOTICES.md) and [licenses](../vendor/licenses) before reuse. This archive does not establish commercial rights to third-party designs, names, recordings or likenesses. Personal saves, credentials, browser binaries, redundant renders and private production metadata are excluded.
