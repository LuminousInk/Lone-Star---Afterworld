# No-Limit Texas  /  Lone Star

**Blender 4.3.2 • First cut • 02:15 • 24 fps • 864 × 362**

Extract the entire archive. Open **No Limit Texas.blend** and press Space in the Sequencer. The first frame is the illuminated dial. The project uses relative links into the adjacent footage folder. No plug-ins or Python setup are needed to watch, recut, remix or export the timeline. Use Render → Render Animation to export an H.264 MP4 to the exports folder. The review MP4 supplied separately has an optional English dialogue track. The same text is in Dialogue.en.srt.

## Cutting the film

Channel 1 contains 40 picture strips. Amber strips correspond to Blender scenes in shots, blue strips are rendered inserts or deliberate black. The strip names match the filenames. Channel 2 is the working mix. To work with the separate dialogue, effects and radio, mute channel 2 and unmute channels 3–5. The full mix has peak compression. Summing the stems can be louder, so leave headroom. The voice and effects are synthetic. The radio recording is a historical performance.

The master cuts together finished picture files. Changing a source scene does not automatically change its strip. The 12 files in shots contain editable cameras, lighting, geometry, and transform animation. Frame numbers follow the master, starting at 1. Some scenes span other cuts. See edit.json for inclusive start and last frames. For the bourbon insert, add 96 frames to the edit time. Dallas and Alamo use two-frame holds. The remaining inserts came from earlier rendered 3D sequences and include the red foliage, water and door of Vault 25. Their original 3D sets are outside this package.

| Time | Action |
| --- | --- |
| 00:00 | Tune across the dial. Pull back through a rocking cab. The driver adjusts the mirror. The star moves on its cord. |
| 00:10 | Follow the freight convoy. Pan right to the blade. Engines catch. |
| 00:36 | Fire contracts to the dealer’s light. He deals the first line. |
| 00:47 | Dallas takes the road. The visor cuts to a black spade. |
| 01:07 | Hold the Alamo gate until Törni signals the crossfire. |
| 01:22 | Follow the ember into CALIX. The vat gives way to a glass of bourbon. |
| 01:36.75 | Eden appears. Cut back for the star landing on the map. |
| 01:47 | The knight sights a mutant. The wounded man and Austin patch change the reading. |
| 01:59.50 | The last bets turn into weapons. The cigar burns the map. |
| 02:11.375 | Cut to black for 15 frames. The shot rings out. Return through the burn to Texas. |

The final map and title are a standalone ending. The film uses simplified action, facial motion and staged hand inserts. The Austin patch is a production design for this cut.

## Replacing an animated shot

For a normal Blender workflow, open a scene in shots, change its camera or animation and render the desired frame range. Cut your new movie over the original strip. An ordinary Cycles render will have different materials, exposure and shadows. The working print uses a custom OpenGL rasterizer inside Blender with its own lighting, grain, haze and grading.

Optional Linux reproduction of a native strip uses Blender 4.3.2, EGL OpenGL 3.3, FFmpeg, Liberation Serif and Python. From this directory install Pillow, moderngl and glcontext into a directory called gl with a Python matching Blender's Python version. Install numpy, Pillow and opencv-python-headless for the system Python. Example for the cab on the build system follows.

```sh
python3.13 -m pip install --target gl Pillow moderngl glcontext
mkdir -p rushes
blender -b shots/Cab.blend -t 3 --python-exit-code 1 -P render.py -- x1
python3 replace.py 1
```

This creates revisions/01-Cab.mp4 without touching the original. Import it in Blender at frame 1. Use x2 for the Dallas and Alamo sources and x1 for other scenes. A comma-separated list of absolute frame numbers also works in place of x1. The replacement utility uses the original cut length and grade and makes a clean first frame without the preceding dissolve. Keep existing strips for the imported inserts. The renderer samples rigid transforms and caches geometry, so use Blender’s own renderer for new deforming meshes.

## Sources

- Original production for the supplied No-Limit Texas treatment and Lone Star project. Character designs, 3D assets, props, graphics, location inserts and map data adapted from that project. Some of the character geometry uses MakeHuman assets released under CC0. The game pipeline used Three.js (MIT).
- “Bad Companions” performed by Carl T. Sprague, vocal and guitar. Traditional ballad recorded August 4, 1925, Victor 19747-B, BVE-33139/3. Edited and filtered excerpts from the project radio library. [Recording provenance](https://archive.org/details/BadCompanions). US public domain per project radio notes. Check local terms for distribution elsewhere.
- Texas outline derived from US Census data via us-atlas. Rivers from [Natural Earth](https://www.naturalearthdata.com/). Relief from [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), USGS and [contributing sources](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Exaggerated terrain for the title shot.
