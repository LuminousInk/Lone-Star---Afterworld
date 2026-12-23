"""Film two shots of each existing animated studio scene using Blender Cycles.

Use Blender 5.3 with the self-contained .blend files from gallery.py.
The camera travels around the actual animated mesh. There is no 2D warp.
"""
import argparse
from hashlib import sha256
import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector
import numpy as np


parser = argparse.ArgumentParser()
parser.add_argument("models", type=Path)
parser.add_argument("out", type=Path)
parser.add_argument("--width", type=int, default=720)
parser.add_argument("--samples", type=int, default=12)
parser.add_argument("--threads", type=int, default=4)
parser.add_argument("--only", default="scout,mohawk,rose,halo,oracle")
parser.add_argument("--frames", default="all", help="Comma-separated local frame numbers or all")
parser.add_argument("--measure", action="store_true")
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:])
args.out.mkdir(exist_ok=True, parents=True)
assert args.width % 8 == 0 and args.width >= 192
assert args.samples > 0 and args.threads > 0
assert bpy.app.version >= (5, 0, 0)
# Rest angle in radians, arc direction, close-up eye line, close framing height.
lenses = {
    "scout": (.20, 1, 1.52, 1.17),
    "mohawk": (-.26, -1, 1.51, 1.09),
    "rose": (-.055, 1, 1.46, 1.15),
    "halo": (-.19, -1, 1.53, 1.15),
    "oracle": (.33, 1, 1.51, 1.29),
    "flint": (-.21, -1, 1.415, .89),
    "marshal": (.20, 1, 1.405, .92),
    "ribbon": (-.24, -1, 1.404, .94),
    "witch": (.22, 1, 1.52, 1.33),
    "duelist": (-.23, -1, 1.457, .99),
    "ranger": (.16, 1, 1.377, .965),
    "warden": (-.18, -1, 1.372, 1.089),
    "t51": (.18, 1, 1.34, 1.24),
    "patrol": (-.21, -1, 1.35, 1.19),
    "foundry": (.18, 1, 1.35, 1.26),
    "recon": (-.17, -1, 1.355, 1.22),
}
names = list(lenses)
rate, split, duration = 24, 38, 96
frames = list(range(duration)) if args.frames == "all" else [int(n) for n in args.frames.split(",")]
assert len(frames) == len(set(frames)) and min(frames) >= 0 and max(frames) < duration


def digest(file):
    return sha256(file.read_bytes()).hexdigest()


def pose(index):
    # The camera cut separates the two clips. Play a normal-speed Watch
    # followed by two complete walking cycles at their authored cadence.
    clip = "Watch" if index < split else "March"
    anim = rig.animation_data
    action = bpy.data.actions[clip]
    if anim.action != action:
        anim.action = action
        anim.action_slot = action.slots[0]
    time = float(index + 4) if clip == "Watch" else ((index - split) * 2 / (duration - split) * action.frame_range[1]) % action.frame_range[1]
    sc.frame_set(math.floor(time), subframe=time % 1)
    bpy.context.view_layer.update()
    return clip, time


def frame_camera(index, scale=1, shift=(0, 0)):
    rest, sign, focus, height = lenses[name]
    close = index < split
    t = index / (split - 1) if close else (index - split) / (duration - split - 1)
    ease = .6 * t + .4 * t * t * (3 - 2 * t)
    if close:
        angle = rest + sign * (.57 - .62 * ease)
        focal = height * (1.07 - .13 * ease)
        target = Vector((.022, -.045, focus + .033 * ease))
        tilt = .054 - .093 * ease
    else:
        angle = rest + sign * (-.55 + .94 * ease)
        focal = 2.20 * scale
        target = Vector((0., 0., .99))
        tilt = .016 + .084 * ease
    radius = float(focal * lens.lens / lens.sensor_height)
    eye = Vector((math.sin(angle) * math.cos(tilt), -math.cos(angle) * math.cos(tilt), math.sin(tilt)))
    cam.location = target + radius * eye
    cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
    lens.shift_x, lens.shift_y = shift
    bpy.context.view_layer.update()
    return angle


def projection(sample, scale):
    """Measure the rendered surface, not its box, to frame blades and plumes."""
    extrema = []
    for i in sample:
        pose(i)
        frame_camera(i, scale)
        current = mesh.evaluated_get(bpy.context.evaluated_depsgraph_get())
        v = current.data.vertices
        co = np.empty(len(v) * 3, dtype=np.float32)
        v.foreach_get("co", co)
        matrix = np.array(cam.matrix_world.inverted() @ current.matrix_world)
        xyz = co.reshape(-1, 3) @ matrix[:3, :3].T + matrix[:3, 3]
        assert xyz[:, 2].max() < -1
        uv = xyz[:, :2] / -xyz[:, 2:] * lens.lens / lens.sensor_height
        extrema.append([uv.min(axis=0), uv.max(axis=0)])
    bounds = np.asarray(extrema)
    lo, hi = bounds[:, 0].min(axis=0), bounds[:, 1].max(axis=0)
    center = (lo + hi) * .5
    cover = (hi - lo) / np.array([.8, 1])
    return center.tolist(), cover.tolist()


def setup_file(source):
    bpy.ops.wm.open_mainfile(filepath=str(source), use_scripts=False, load_ui=False)
    scene = bpy.context.scene
    arm, = [o for o in scene.objects if o.type == "ARMATURE"]
    skin, = [o for o in scene.objects if o.type == "MESH" and o.find_armature() == arm]
    for track in arm.animation_data.nla_tracks:
        track.mute = True
    assert len(arm.data.bones) >= 15
    assert {a.name for a in bpy.data.actions} >= {"March", "Watch"}
    assert len([o for o in scene.objects if o.type == "LIGHT"]) >= 5
    r, cycles = scene.render, scene.cycles
    r.engine = "CYCLES"
    cycles.device, cycles.use_denoising = "CPU", True
    cycles.samples = args.samples
    cycles.max_bounces = 3
    cycles.use_adaptive_sampling = False
    cycles.use_animated_seed = False
    r.use_persistent_data = True
    r.fps, r.resolution_x, r.resolution_y = rate, args.width, args.width * 5 // 4
    r.resolution_percentage = 100
    r.threads_mode, r.threads = "FIXED", args.threads
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGB"
    r.image_settings.compression = 12
    return scene, arm, skin


requested = args.only.split(",")
assert len(requested) == len(set(requested)) and set(requested).issubset(names)
for name in requested:
    source = (args.models / (name + ".blend")).resolve()
    sc, rig, mesh = setup_file(source)
    cam = sc.camera
    lens = cam.data
    lens.sensor_fit, lens.sensor_height, lens.lens = "VERTICAL", 32, 79
    assert sc.render.fps == rate
    fit = list(range(split, duration))
    factor = 1.
    for attempt in range(3):
        balance, coverage = projection(fit, factor)
        if .886 <= max(coverage) <= .918 or attempt == 2:
            break
        factor *= max(coverage) / .901
    assert .86 < max(coverage) < .93, (name, coverage)
    record = dict(file=source.name, sha256=digest(source), bones=len(rig.data.bones),
                  renderer=bpy.app.version_string, rate=rate, width=args.width,
                  height=sc.render.resolution_y, samples=args.samples, frameCount=duration,
                  measurements=fit, scale=factor, shift=balance, cover=coverage, poses=[])
    # Include the new close-up settings when resuming the later takes.
    if names.index(name) >= 5:
        record["portrait"] = list(lenses[name])
    manifest = args.out / (name + ".json")
    if manifest.exists() and not args.measure:
        existing = json.loads(manifest.read_text())
        assert all(record[k] == existing[k] for k in record if k != "poses"), "Choose a new directory for a changed take"
    elif not args.measure:
        # Save the take settings first, so interrupted shoots cannot mix resolutions.
        manifest.write_text(json.dumps(record, indent=2) + "\n")
    print("Filming", name, "stage coverage", coverage, "camera shift", balance, flush=True)
    for i in frames:
        clip, moment = pose(i)
        angle = frame_camera(i, factor, balance if i >= split else (0, 0))
        number = duration * names.index(name) + i
        path = (args.out / ("%04d.png" % number)).resolve()
        bones = np.asarray([list(b.head) for b in rig.pose.bones])
        record["poses"].append(dict(frame=number, clip=clip, moment=moment, angle=angle,
            bones=sha256(bones.round(6).tobytes()).hexdigest()))
        if not args.measure and not path.exists():
            part = path.with_suffix(".part.png")
            sc.render.filepath = str(part)
            bpy.ops.render.render(write_still=True)
            assert part.stat().st_size > 6000
            part.replace(path)
            print("Captured", name, number, clip, round(moment, 3), flush=True)
    if args.frames == "all":
        for key in ["Watch", "March"]:
            poses = [p for p in record["poses"] if p["clip"] == key]
            assert len({p["bones"] for p in poses}) >= 24, "Motion is missing"
    # A measurement or a few test frames must never replace the full shot log.
    if args.measure:
        manifest = args.out / (name + ".measure.json")
    elif args.frames != "all" and manifest.exists():
        previous = json.loads(manifest.read_text())
        merged = {p["frame"]: p for p in previous["poses"]}
        for pose_info in record["poses"]:
            n = pose_info["frame"]
            if n in merged:
                assert pose_info == merged[n]
            merged[n] = pose_info
        record["poses"] = [merged[i] for i in sorted(merged)]
    metadata = manifest.with_suffix('.tmp')
    metadata.write_text(json.dumps(record, indent=2) + "\n")
    metadata.replace(manifest)
    print("Complete", name, len(frames), flush=True)
