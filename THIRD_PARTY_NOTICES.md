# Component notices

This standalone scenario uses the supplied brief and the credited OWB Wiki pages for faction, leader, band and location names. It includes original implementation and artwork. No commercial game code, textures, character portraits, or sound files are included.

## Software

- Three.js r170, MIT. Original npm package three@0.170.0, build/three.module.min.js.
- topojson-client 3.1.0, ISC, used to extract the Texas feature from the us-atlas 3.0.1 states-10m topology (ISC, derived from US Census geographic data). The map is stored as GeoJSON.
- Polylabel 1.1.0 by Mapbox, ISC. Its module header uses a local ES import of tinyqueue 2.0.3, ISC.
- ZzFXMicro 1.4.0 by Frank Force, MIT. Converted to an ES module with lazy AudioContext creation for offline playback.
- Full license texts are in vendor/licenses and embedded in the playable HTML.

## Geography

Texas state outline from us-atlas. Six river courses simplified and clipped from [Natural Earth](https://www.naturalearthdata.com/) 1:10m rivers and North America river supplement, public domain. Relief resampled from [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) Terrarium, zoom 7, attribution [Mapzen, USGS and contributing sources](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Elevation is exaggerated. Roads and region borders are schematic and unsuitable for navigation.

Coordinates for 84 additional locations use the [US Census Bureau 2024 Gazetteer, Texas places](https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_gaz_place_48.txt) internal points rounded to five decimals. The location activities, connections and field conditions are gameplay design.

## Ground materials

The world uses four CC0 1.0 [Poly Haven](https://polyhaven.com/license) scans by Rob Tuytel. [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock), [Dirt Aerial 02](https://polyhaven.com/a/dirt_aerial_02), [Dry Ground Rocks](https://polyhaven.com/a/dry_ground_rocks) and [Terrain Red 01](https://polyhaven.com/a/terrain_red_01) supply diffuse color. Dry Ground Rocks also contributes an OpenGL normal map. Each 1K source was reduced to 768×768 WebP. The shader blends them using elevation, soil moisture, slope, proximity to a waterway and weather.

## Glyphs

White-on-transparent adaptations from [Game-icons.net](https://game-icons.net/), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The filenames in vendor/icons identify each artist and glyph. Adaptations use currentColor and SVG symbols for display. Artists are Lorc, Delapouite, sbed and Skoll.

## Typography and illustration

Anton, Barlow Condensed, Barlow Semi Condensed and IBM Plex Mono are distributed under SIL Open Font License 1.1. The latin WOFF2 subsets come from Fontsource with license texts included. Anonymous survivor, sunset and dispatch artwork is original generated art from OpenAI, encoded as WebP. Campaign banners are original SVG constructions. The alternate harvest campaign uses an original procedural bird sculpture and a portrait rendered from it in Three.js.

## Texas background

See SOURCES.md for author credits, article revisions, and the terms for the Old World Blues Wiki field reports.

## Survivor miniatures

The adult head meshes are derived from the MakeHuman Community hm08 base and macrodetail shape targets, dedicated to the public domain under CC0 1.0. See [the pinned source](https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data) and `scripts/prepare-heads.py` for reconstruction. The head geometry is included. Measurements of the adult base and the CC0 average-muscle / average-weight garment fit target from the same collection informed the tailoring curves. No body mesh or target files are shipped. The five optional outfit designs adapt the player's supplied visual references using new procedural geometry. The equipment, clothing, decorations, materials, rig and motion are generated in the game. The designs represent members of survivor bands.
