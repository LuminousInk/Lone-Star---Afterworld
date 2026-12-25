# Component notices

This standalone scenario uses the supplied brief and the credited OWB Wiki pages for faction, leader, band and location names. It includes original implementation and artwork. No commercial game code, textures, character portraits, or sound files are included.

## Software

- Three.js r170, MIT. Original npm package three@0.170.0, build/three.module.min.js.
- topojson-client 3.1.0, ISC, used to extract the Texas feature from the us-atlas 3.0.1 states-10m topology (ISC, derived from US Census geographic data). The map is stored as GeoJSON.
- Polylabel 1.1.0 by Mapbox, ISC. Its module header uses a local ES import of tinyqueue 2.0.3, ISC.
- ZzFXMicro 1.4.0 by Frank Force, MIT. Converted to an ES module exposing samples to one shared mixer for offline playback.
- Texas Radio uses historical US public domain recordings and licensed instrumentals by Markus Lindner and shalpin. Full attribution, original sources, license versions and edits are in vendor/licenses/radio.txt.
- CC0 effects by rubberduck, artisticdude, GboxMikeFozzy, kurt, looneybits, domasx2 and IgnasD. Sources and cuts are listed in vendor/licenses/sound-effects.txt.
- Full license texts are in vendor/licenses and embedded in the playable HTML.

## Geography

Texas state outline from us-atlas. Six river courses simplified and clipped from [Natural Earth](https://www.naturalearthdata.com/) 1:10m rivers and North America river supplement, public domain. Relief resampled from [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) Terrarium, zoom 7, attribution [Mapzen, USGS and contributing sources](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Elevation is exaggerated. Roads and region borders are schematic and unsuitable for navigation.

Coordinates for 84 additional locations use the [US Census Bureau 2024 Gazetteer, Texas places](https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_gaz_place_48.txt) internal points rounded to five decimals. The location activities, connections and field conditions are gameplay design.

## Ground materials

The world uses four CC0 1.0 [Poly Haven](https://polyhaven.com/license) scans by Rob Tuytel. [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock), [Dirt Aerial 02](https://polyhaven.com/a/dirt_aerial_02), [Dry Ground Rocks](https://polyhaven.com/a/dry_ground_rocks) and [Terrain Red 01](https://polyhaven.com/a/terrain_red_01) supply diffuse color. Dry Ground Rocks also contributes an OpenGL normal map. The WebPs use 2K sources, with 1280-pixel tiles for broad ground colors and 1536-pixel tiles for close gravel and its normal map. The shader blends them using elevation, soil moisture, slope, proximity to a waterway and weather.

## Glyphs

White-on-transparent adaptations from [Game-icons.net](https://game-icons.net/), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The filenames in vendor/icons identify each artist and glyph. Adaptations use currentColor and SVG symbols for display. Artists are Lorc, Delapouite, sbed and Skoll.

## Typography and illustration

Anton, Barlow Condensed, Barlow Semi Condensed, IBM Plex Mono and Tomorrow are distributed under SIL Open Font License 1.1. The latin WOFF2 subsets come from Fontsource with license texts included. Some anonymous survivor and dispatch illustrations use original generated art from OpenAI, encoded as WebP. The opening uses a custom volumetric sunset, a procedurally built 3D Dallas skyline and 94 Blender Cycles portraits of the game's own rigs. The two illuminated soldiers on the dial are separate portraits. View 3D loads their live WebGL models. Original SVG insignia and procedural fabric form the campaign flags. The alternate harvest campaign uses an original procedural bird sculpture and a portrait rendered from it in Three.js.

The steel terminal uses original rendered controls and seven equipment illustrations. The power armor icon uses the head assembly from the T-51 model based on the supplied reference. Blender Cycles rendered the parts. The case combines procedural scratches, chips and print wear with the color, normal, displacement and material passes of Rusty Metal 04 (Amal Kumar, Poly Haven, CC0 1.0). The heavier green readouts use Tomorrow Bold from [Fontsource](https://fontsource.org/fonts/tomorrow). The Tomorrow license ships under `vendor/licenses/tomorrow.txt` and inside the offline game.

## Texas background

See SOURCES.md for author credits, article revisions, and the terms for the Old World Blues Wiki field reports.

## Survivor miniatures

The adult head meshes are derived from the MakeHuman Community hm08 base and macrodetail shape targets, dedicated to the public domain under CC0 1.0. See [the pinned source](https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data) and `scripts/prepare-heads.py` for reconstruction. The head geometry is included. Measurements of the adult base and the CC0 average-muscle / average-weight garment fit target from the same collection informed the tailoring curves. No body mesh or target files are shipped. The optional outfit designs adapt the player's supplied visual references using new procedural geometry. The equipment, clothing, decorations, materials, rig and motion are generated in the game. The designs represent members of survivor bands.

## Sky and relief

The large-scale color map uses [Blue Marble Next Generation](https://earthobservatory.nasa.gov/features/BlueMarble), Reto Stöckli, NASA Earth Observatory, NASA Goddard Space Flight Center, via NASA EOSDIS GIBS. The cropped EPSG:4326 mosaic covers −106.62791° to −93.37209° longitude and 25.4° to 36.8° latitude. Its color, vegetation and relative lightness inform an imagined dry version of the landscape. The local slopes and ambient occlusion come from additional zoom 9 Mapzen Terrain Tiles, attribution as above. Neither source specifies any in-game route or state of play.

The upper sky panoramas are adapted from 4K [Poly Haven](https://polyhaven.com/license) CC0 1.0 HDRIs. [Wasteland Clouds Pure Sky](https://polyhaven.com/a/wasteland_clouds_puresky) by Sergej Majboroda and Jarod Guest supplies the late afternoon sky. [Kloppenheim 07 Pure Sky](https://polyhaven.com/a/kloppenheim_07_puresky) and [Qwantani Night Pure Sky](https://polyhaven.com/a/qwantani_night_puresky) by Greg Zaal and Jarod Guest supply the daytime and nighttime skies. Cameras use the upper hemisphere with custom exposure, tint, solar alignment and atmospheric scattering. [Dry Ground 01](https://polyhaven.com/a/dry_ground_01) by Rob Tuytel and [Cracked Concrete 02](https://polyhaven.com/a/cracked_concrete_02) by Charlotte Baglioni are also CC0 1.0 Poly Haven scans. Both use 1536-pixel WebPs derived from the 2K sources.

The foliage atlas combines original branching geometry with CC0 1.0 [Tree Small 02](https://polyhaven.com/a/tree_small_02) and [Grass Medium 02](https://polyhaven.com/a/grass_medium_02) by Rico Cilliers, and [Pine Tree 01](https://polyhaven.com/a/pine_tree_01) by Rob Tuytel and Rico Cilliers. It is recolored for mesquite, dry bunch grass and pine branches. No model geometry is copied from those assets.

Vehicles, buildings and the model stand use 2K color and normal textures from [Rusty Metal 04](https://polyhaven.com/a/rusty_metal_04) by Amal Kumar, Poly Haven, CC0 1.0. Lighting probes are offline Three.js prefilters of the three sky photographs credited above with an added ground hemisphere. All truck geometry is original.
