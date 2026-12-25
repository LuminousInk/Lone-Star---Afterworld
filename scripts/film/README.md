# First Light

A 1,865-frame prologue at 24 frames per second (77.71 s). One dispatcher counts the trucks that come back to Lone Star. A chipped star connects a morning ambush, a rescue and the following dawn. The events and dialogue are original dramatizations for this campaign. The camera, sets, lighting, props and titles are built here. The cast uses the game's figures. All scenes are rendered in three dimensions.

## Photographing a shot

The normal HTML build consumes the finished print. Rendering the source scenes is optional. Use Node with the development dependencies installed, Chromium, a C++17 compiler with OpenMP, Embree 4, GLM, stb_image, Python 3 with NumPy, Pillow, FontTools and Brotli, and FFmpeg with libx264 on a little-endian Linux host. Include paths should expose embree4/rtcore.h, glm/glm.hpp and stb/stb_image.h. All work happens in a local scratch directory.

From the project root, run

```sh
export FILM_DIR=.work/film
mkdir -p "$FILM_DIR/decals"
python3 scripts/film/decals.py "$FILM_DIR/decals"
node scripts/film/standards.mjs "$FILM_DIR/decals"
bash scripts/film/photograph.sh carrier charm inbound
```

The first run builds the camera. Recompile after a change to its C++ or header files. The output of each completed shot is an independent, frame-count-checked 4:4:4 H.264 intermediate in the stock directory. The shot names and timing are in `reel.mjs`. Set FILM_WIDTH, FILM_HEIGHT, FILM_SAMPLES, FILM_AO, FILM_SKY and OMP_NUM_THREADS for test renders. Choose even dimensions. Render in isolation from edits to the curated models for stable results. To render the whole film, run the script without shot names. Interrupted shots resume on the last complete frame with matching shot, renderer and settings. Each finished roll replaces its old copy only after verification. The close-up and running shots use five camera samples instead of the usual four.

The encounter follows a continuous axis. In `crossing.mjs`, two performers share a world-space hand contact. An arm with two joints reaches the driver's shoulder. A change of angle reveals who was behind the truck. The tinted visor reflects a second staging of the walk with the same bones and step timing. In `hands.mjs` the ring is attached to the palm until the other hand takes its weight. In `charm.mjs` the same damaged prop returns to the mirror with a new cord.

The .tx cache is a local, untrusted-input-unsafe build format for the authoring tools. Use only the output of load.mjs from this repository. No game or build step ingests an uploaded cache. Each frame resolves character motion, skin transforms, lights and volumes at the same shutter time. A primary hit stores material attributes at physical scale. Separate sampling passes handle sunlight, ambient occlusion, local shadows, camera focus, halation, grain and film response.

## Mix

Use the CC0 source cache produced by `scripts/audio/foundry.py`, NumPy, SciPy and soundfile with MP3 support. The music edit uses the released copy of Markus Lindner’s 2019 instrumental. The source credit and license are in `vendor/licenses/radio.txt`. Additional effects and sources are in `vendor/licenses/sound-effects.txt`. All songs on the receiver are human performances or compositions. The dispatcher in the film uses original synthetic spoken narration. The dry production takes and generation metadata stay out of the public source tree.

```sh
python3 scripts/film/mix.py --cache .work/foundry --out .work/film/effects.wav
```

Provide a local dry reading with `--voice path/to/reading.wav` to mix in a voice. The reading is 61 seconds long. The edit in mix.py shortens the first long pause by 0.449 seconds, omits the earlier guide lines, and moves the remaining voice into the five intervals in reel.mjs. The unedited take begins its second sentence group at 8.95 seconds. Align a replacement performance before running the mix. Use the same dry recording to reproduce the narration. A mix made without the optional file contains the effects and instrumental.

## Cut

Run `node scripts/film/print.mjs .work/film/stock .work/film/effects.wav .work/film/print.mp4`. Supply an optional last shot name after the output path to check a section. The cutter checks each roll's encoding, dimensions and frame count, then verifies the print length, picture, audio layout and number of frames. The proof path for the game uses `FILM_PROOF=.work/film/print.mp4 node scripts/build-html.mjs .work/show.html`. It cannot replace the release file. A normal build includes the shipping print and poster locally.
