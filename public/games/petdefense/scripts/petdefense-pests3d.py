"""Cel-shaded 3D pests for Pet Defense: build, rig, animate a looping walk (or flap) and render every heading.

Same look, camera and units as the pets (petdefense-celshade-test.py), so pests and pets sit together on the
lawn. Body plans live in petdefense_pestkit.py; each family's specs (matched to the ComfyUI sprites in
public/games/petdefense/assets/pest-*.png) live in petdefense_pests_{rodents,reptiles,insects}.py.

Rules for every pest:
  * Chibi and readable at in-game size (40-60 px): big head and eyes, clear silhouette, ink outline.
  * It turns to face where it walks: render the loop for every yaw in DIRS (0 = walking toward the viewer,
    90 = walking right, 180 = walking away). The game mirrors 45/90/135 for leftward movement.
  * Walk loops are FRAMES long and seamless (frame FRAMES + 1 == frame 1).

Run: blender -b -P public/games/petdefense/scripts/petdefense-pests3d.py -- OUT_DIR pest
Outputs OUT_DIR/d{yaw}/{pest}_walk_0001..0008.png. Env: PD_STILL=N renders frame N only, PD_DIRS=0,90 picks yaws.
"""
import math, os, sys
import bpy

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = args[0] if args else "/tmp/pd-pest"
PEST = args[1] if len(args) > 1 else "mouse"
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from petdefense_cel import PARTS  # noqa: E402
from petdefense_pestkit import BONES, INFO  # noqa: E402
import petdefense_pests_rodents, petdefense_pests_reptiles, petdefense_pests_insects  # noqa: E402,E401

SPECS = {**petdefense_pests_rodents.SPECS, **petdefense_pests_reptiles.SPECS, **petdefense_pests_insects.SPECS}
SPECS[PEST]()
FRAMES = 8

# ---------- rig: only the bones the body plan used ----------
bpy.ops.object.armature_add(location=(0, 0, 0))
rig = bpy.context.object
rig.name = "Rig"
bpy.ops.object.mode_set(mode="EDIT")
eb = rig.data.edit_bones
eb[0].name = "root"
eb[0].head, eb[0].tail = (0, 0, 0), (0, 0, 0.3)
used = {b for _, b in PARTS} | {"spine"}
for name, (h, t, parent) in BONES.items():
    used.add(name)
    if parent != "root":
        used.add(parent)
order = sorted(BONES, key=lambda n: 0 if BONES[n][2] == "root" else 1)   # parents first
for name in order:
    if name not in used:
        continue
    b = eb.new(name)
    b.head, b.tail = BONES[name][0], BONES[name][1]
for name in order:
    if name in eb and BONES[name][2] in eb:
        eb[name].parent = eb[BONES[name][2]]
bpy.ops.object.mode_set(mode="OBJECT")
bpy.context.view_layer.update()
for o, bname in PARTS:
    mw = o.matrix_world.copy()
    o.parent = rig
    o.parent_type = "BONE"
    o.parent_bone = bname if bname in rig.data.bones else "spine"
    o.matrix_world = mw

# ---------- looping walk / flap (frames 1..FRAMES, key FRAMES+1 == key 1) ----------
pose = rig.pose.bones
for b in pose:
    b.rotation_mode = "XYZ"
def has(b):
    return b in pose
def key(b, f, rot=None, loc=None):
    if not has(b):
        return
    pb = pose[b]
    if rot is not None:
        pb.rotation_euler = rot
        pb.keyframe_insert("rotation_euler", frame=f)
    if loc is not None:
        pb.location = loc
        pb.keyframe_insert("location", frame=f)
def cycle(b, fn, kind="rot"):
    """Key b on every frame of the loop from fn(phase 0..1) so it closes seamlessly."""
    for f in range(1, FRAMES + 2):
        v = fn(((f - 1) / FRAMES) % 1.0)
        key(b, f, **{kind: v})

S = lambda p, k=1: math.sin(2 * math.pi * (p * k))
C = lambda p, k=1: math.cos(2 * math.pi * (p * k))
plan = INFO["plan"]
amp = INFO.get("stride", 1.0)
if plan == "quad":
    # diagonal pairs (front-left with back-right), a little body roll and head bob
    cycle("leg.FL", lambda p: (0.55 * amp * S(p), 0, 0))
    cycle("leg.BR", lambda p: (0.55 * amp * S(p), 0, 0))
    cycle("leg.FR", lambda p: (-0.55 * amp * S(p), 0, 0))
    cycle("leg.BL", lambda p: (-0.55 * amp * S(p), 0, 0))
    # spine points from the hips to the head: its local Y rolls the body, local X nods it
    cycle("spine", lambda p: (0.025 * S(p, 2), 0.06 * S(p) * INFO.get("wiggle", 1), 0))
    cycle("tail", lambda p: (0, 0, -0.35 * S(p)))
    cycle("root", lambda p: (0, 0.03 * amp * abs(C(p)), 0), "loc")   # root bone points up: local Y is world up
elif plan == "hexapod":
    # tripod gait: one set of three legs swings forward (lifted) while the other pushes back on the ground.
    # Each leg bone hangs straight down from its hip: local Y rotation yaws the foot forward/back about the hip
    # (sign flips per side), and moving along -local Y lifts the whole leg.
    for name in BONES:
        if not name.startswith(("legA.", "legB.")):
            continue
        ph = 0.0 if name.startswith("legA.") else 0.5
        sd = -1 if name.endswith("L") else 1
        cycle(name, lambda p, ph=ph, sd=sd: (0, sd * 0.32 * amp * S(p + ph), 0))
        cycle(name, lambda p, ph=ph: (0, -0.07 * amp * max(0, C(p + ph)), 0), "loc")
    cycle("spine", lambda p: (0, 0, 0.04 * S(p, 2)))
    # the root bone points up (+Z), so its local Y is world up
    cycle("root", lambda p: (0, 0.012 * abs(S(p, 2)), 0), "loc")
elif plan == "flyer":
    # wing bones point out along -x / +x with roll 0: +local X rotation lifts the tip on both sides, so the two
    # wings share one curve (mirrored flap). Biased upward: tips sweep from a little below level to well above.
    flap = INFO.get("flap", 0.6)
    cycle("wing.L", lambda p: (0.2 + flap * S(p, 2), 0, 0))
    cycle("wing.R", lambda p: (0.2 + flap * S(p, 2), 0, 0))
    cycle("root", lambda p: (0, 0.06 * S(p), 0), "loc")   # root's local Y is world up
    cycle("legA", lambda p: (0.15 * S(p), 0, 0))
    cycle("spine", lambda p: (-0.08, 0, 0))
for fc in (rig.animation_data.action.fcurves if rig.animation_data and rig.animation_data.action and hasattr(rig.animation_data.action, "fcurves") else []):
    for kp in fc.keyframe_points:
        kp.interpolation = "LINEAR"

# ---------- light, camera, render (same framing as the pets) ----------
bpy.ops.object.light_add(type="SUN")
sun = bpy.context.object
sun.data.energy = 3.0
sun.data.use_shadow = False
sun.rotation_euler = (math.radians(50), math.radians(10), math.radians(35))
bpy.ops.object.camera_add(location=(0, -6.5, 5.4))
cam = bpy.context.object
cam.data.type = "ORTHO"
cam.data.ortho_scale = INFO.get("ortho", 2.8)
# fliers hover high; walkers sit low, so aim lower to keep them centred. The game reads the feet's position.
bpy.ops.object.empty_add(location=(0, 0, INFO.get("aim_z", 1.1 if INFO["fly"] else 0.62)))
track = cam.constraints.new("TRACK_TO")
track.target = bpy.context.object
track.track_axis = "TRACK_NEGATIVE_Z"
track.up_axis = "UP_Y"
scene.camera = cam
for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        scene.render.engine = eng
        break
    except TypeError:
        pass
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = 512
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"
scene.frame_start, scene.frame_end = 1, FRAMES
if os.environ.get("PD_STILL"):
    scene.frame_start = scene.frame_end = int(os.environ["PD_STILL"])
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
import json  # noqa: E402
bpy.context.view_layer.update()
foot = 1 - world_to_camera_view(scene, cam, rig.matrix_world.translation).y
with open(os.path.join(OUT, f"{PEST}_meta.json"), "w") as fh:
    json.dump({"foot": round(foot, 3), "fly": INFO["fly"], "frames": FRAMES, "ortho": cam.data.ortho_scale}, fh)
DIRS = [int(d) for d in os.environ.get("PD_DIRS", "0,45,90,135,180").split(",")]
for deg in DIRS:
    rig.rotation_euler = (0, 0, math.radians(deg))
    scene.render.filepath = os.path.join(OUT, f"d{deg}", f"{PEST}_walk_")
    bpy.ops.render.render(animation=True)
rig.rotation_euler = (0, 0, 0)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f"{PEST}_pest.blend"))
print("RENDERED", OUT)
