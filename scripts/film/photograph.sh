#!/usr/bin/env bash
# Build-time only. Run from the repository root. Requires Embree 4, glm,
# stb_image, FFmpeg, Node and the Python packages listed in the film notes.
set -euo pipefail
d=${FILM_DIR:-.work/film}
mkdir -p "$d"/{decals,stock}
export OMP_NUM_THREADS=${OMP_NUM_THREADS:-3}
w=${FILM_WIDTH:-1440}
h=${FILM_HEIGHT:-608}
spp=${FILM_SAMPLES:-4}
probes=${FILM_AO:-4}
clouds=${FILM_SKY:-336}
if [[ ! -x "$d/tx" ]]; then
  "${CXX:-g++}" -march=native -ffast-math -O3 -std=c++17 -fopenmp \
    scripts/film/emulsion.cpp -l:libembree4.so.4 -o "$d/tx"
fi
if [[ ! -e "$d/decals/dial.png" ]]; then python3 scripts/film/decals.py "$d/decals"; fi
if [[ ! -e "$d/decals/colors-tex_bos.png" ]]; then node scripts/film/standards.mjs "$d/decals"; fi
if [[ $# == 0 ]]; then
  mapfile -t shots < <(node --input-type=module -e "import {reel} from './scripts/film/reel.mjs'; for(const r of reel)console.log(r.id)")
else
  shots=("$@")
fi
for shot in "${shots[@]}"; do
  node scripts/film/load.mjs "$d" "$shot"
  frames=$(node --input-type=module -e "import {reel} from './scripts/film/reel.mjs';console.log(reel.find(s=>s.id===process.argv[1]).frames)" "$shot")
  file="$d/stock/$shot"
  # Cache only full frames, addressed by the camera file, renderer and
  # sampling settings. An interrupted run can continue without re-tracing
  # earlier frames or trusting a truncated encoder output.
  stamp=$( (sha256sum "$d/tx" "$d/$shot.tx"; echo "$w $h $spp $probes $clouds") | sha256sum | cut -c1-24)
  raw="$file.$stamp.rgb"
  frame_size=$((3*w*h))
  if [[ ! -f "$raw" ]]; then : > "$raw"; fi
  start=$(( $(stat -c '%s' "$raw") / frame_size ))
  [[ $start -le $frames ]]
  truncate -s "$((frame_size*start))" "$raw"
  if (( start < frames )); then
    "$d/tx" "$d/$shot.tx" "$w" "$h" "$start" "$((frames-1))" "$spp" "$probes" "$clouds" >> "$raw"
  fi
  [[ $(stat -c '%s' "$raw") == "$((frames*frame_size))" ]]
  ffmpeg -nostdin -y -v error -f rawvideo -pix_fmt rgb24 -s "${w}x${h}" -r 24 -i "$raw" -threads 2 \
      -an -vcodec libx264 -crf 12 -pix_fmt yuv444p -color_primaries bt709 -color_trc bt709 \
      -vf scale=out_color_matrix=bt709 -colorspace bt709 -preset veryfast -g 24 "$file.working.mkv"
  count=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$file.working.mkv")
  [[ "$count" = "$frames" ]]
  mv "$file.working.mkv" "$file.mkv"
  sha256sum "$file.mkv"
  rm -- "$raw"
  if [[ ${KEEP_PLATES:-0} != 1 ]];then rm -- "$d/$shot.tx";fi
done
