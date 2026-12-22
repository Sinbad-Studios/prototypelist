"""Cel-shaded 3D test for Pet Defense.

Every pet is an upright chibi biped (legs under the torso, arms hanging from the shoulders) built from
primitives, toon-shaded with an inverted-hull outline, rigged with simple bones and rendered to
transparent PNG frames from the game's three-quarter top-down camera.

The body, rig and attack animation are shared (build_biped). Each pet only supplies a spec: colours and
costume, matched to its ComfyUI sprite in public/games/petdefense/assets/pet-*.png.

Rules for every pet:
  * Upright biped, matched to its sprite (colours, eyes, costume) — never just stacked spheres: sculpt the
    silhouette (shape deformers, tubes, painted strokes) so it reads at in-game size.
  * It must turn to face the enemy it attacks: render each animation for every yaw in DIRS (front, 3/4,
    side, back-3/4, back). The game picks the set nearest the target's angle and mirrors it for the left.

Run: blender -b -P public/games/petdefense/scripts/petdefense-celshade-test.py -- OUT_DIR [pet]
Outputs OUT_DIR/d{yaw}/{pet}_attack_0001..0012.png. Env: PD_STILL=1 renders frame 1 only, PD_DIRS=0,90 picks yaws.
"""
import math, os, sys
import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = args[0] if args else "/tmp/pd-cel"
PET = args[1] if len(args) > 1 else "tabby"
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from petdefense_cel import *  # noqa: E402,F403 — toon(), flat(), blob(), tube(), stroke(), PARTS, ...

def head_shape(x, y, z):
    # flatter crown and face, wide lower cheeks that break into fur tufts on the silhouette
    if z > 0:
        z *= 0.9
    k = 1 + 0.07 * gauss(z, -0.2, 0.35)
    ax = abs(x)
    if ax > 0.3 and y > -0.7:
        phi = math.atan2(z, ax)                 # angle around the cheek, 0 = side, -pi/2 = chin
        saw = 1 - abs(((phi / 0.42) % 1) - 0.5) * 2
        w = min(1, (ax - 0.3) / 0.45) * gauss(phi, -0.5, 0.4)
        k += TUFT * saw ** 3 * w                # fur tufts on each lower cheek
    x *= k
    if y < 0:
        y *= 0.9
    return x, y, z

def dog_head(c):
    """Dog skull: the cat head plus a boxy muzzle grown out of the lower face (so it reads in profile), a dip at
    the stop, brow ridges over the eyes, optional jowls and a fuller back of the skull. Unit-sphere coords.
    c["snout"] = (length, half-width, centre z, half-height); snout_taper narrows it toward the nose."""
    L, W, ZC, H = c.get("snout", (0.45, 0.36, -0.42, 0.3))
    taper, brow, jowl = c.get("snout_taper", 0.1), c.get("brow_ridge", 0.06), c.get("jowl", 0.0)
    box = lambda t: math.exp(-t ** 4)                    # flat-topped falloff: a squarish muzzle, not a ball
    trap, cube = c.get("trapezoid", 0.0), c.get("cuboid", 0.0)
    point = c.get("snout_point", 0.0)                    # 0 = boxy muzzle, 1 = wedge to the nose, -1 = sharp-edged block
    xprof = lambda t: math.exp(-abs(t) ** (4 - 2 * point))
    zbox = (lambda t: math.exp(-abs(t) ** (4 - 2 * point))) if point < 0 else box
    def f(x, y, z):
        if trap or cube:
            # block skull: rounded box (superellipsoid, sharper as cube grows) with a flat top, flat cheeks and a
            # flat back; trapezoid then slopes the cheeks in toward a narrower jaw (a wedge, seen from the front)
            e = 2 + 3 * (cube or 0.8)
            n = (abs(x) ** e + abs(y) ** e + abs(z) ** e) ** (1 / e)
            if n > 1e-6:
                x, y, z = x / n, y / n, z / n
            x *= 1 + trap * 0.5 * z
            return muzzle(x, y, z)
        x, y, z = head_shape(x, y, z)
        return muzzle(x, y, z)
    def muzzle(x, y, z):
        if z > 0 and not (trap or cube):                              # broad, flatter crown: a dog's forehead, not a ball
            z *= 0.9
            x *= 1 + 0.06 * gauss(z, 0.35, 0.3)
        if y < 0:
            front = min(1.0, (-y / 0.9)) ** 1.6
            m = xprof(x / W) * zbox((z - ZC) / H) * front
            y -= L * m
            x *= 1 - taper * m
            y += 0.05 * gauss(x, 0, 0.2) * gauss(z, ZC + H * 1.15, 0.1) * front           # the stop
            y -= brow * (gauss(x, 0.38, 0.17) + gauss(x, -0.38, 0.17)) * gauss(z, 0.36, 0.12) * front
        if jowl:
            x *= 1 + jowl * gauss(z, -0.5, 0.25) * (1.0 if y < 0.2 else 0.4)
        if y > 0:
            y *= 1 + 0.07 * gauss(z, 0.3, 0.4)                                                 # occiput
        return x, y, z
    return f

def rbox(e=6):
    """Rounded box: pushes the unit sphere out to a superellipsoid (higher e = sharper edges)."""
    def f(x, y, z):
        n = (abs(x) ** e + abs(y) ** e + abs(z) ** e) ** (1 / e)
        return (x / n, y / n, z / n) if n > 1e-6 else (x, y, z)
    return f

def pear(x, y, z):
    k = 1 + 0.22 * -z           # wider hips, narrow chest
    return x * k, y * k * 0.96, z

def limb(x, y, z):
    k = 1 - 0.22 * z            # thicker toward the paw (z = -1)
    return x * k, y * k, z

def bean(x, y, z):
    # foot: flat sole, rounded toe end
    if z < 0:
        z *= 0.55
    if y < 0:
        y *= 1.15
    return x, y, z

def brute(x, y, z):
    k = 1 + 0.2 * z             # barrel chest over a narrower waist
    if y < 0 and z > 0:
        y *= 1 + 0.15 * z       # chest pushes forward
    return x * k, y * k, z

def fluffy(amp=0.18, n=9, rows=3, base=None):
    """Tufted fur: saw-tooth spikes around the silhouette (n per turn, rows of them up the shape)."""
    def f(x, y, z):
        if base:
            x, y, z = base(x, y, z)
        phi = math.atan2(y, x) + 0.4 * z
        a = 1 - abs(((phi * n / (2 * math.pi)) % 1) - 0.5) * 2
        b = 1 - abs((((z + 1) * rows / 2) % 1) - 0.5) * 2
        k = 1 + amp * (a * (0.5 + 0.5 * b)) ** 2 * (1 - abs(z) ** 4)
        return x * k, y * k, z
    return f

def mitten(x, y, z):
    # paw: slightly flat front with a squashed bottom
    if z < 0:
        z *= 0.75
    return x * (1 + 0.1 * -z), y, z

# ---------- shared upright chibi body ----------
HEAD_Z = 1.62
TUFT = 0.21
SHOULDER = (0.3, -0.02, 1.02)
PAW = (0.44, -0.08, 0.6)
HIP = (0.15, 0.0, 0.5)

def build_biped(c):
    """Shared upright chibi body. c holds colours and a few style switches:
    fur, belly, inner, eye (required); body / limb / paw / muzzle / nose colours (default fur, fur, belly, belly,
    inner for cats, dark for dogs); dog=True swaps the cat muzzle for a snout; tuft = cheek tuft size;
    lash = cat lashes; blush; tongue. Returns the parts a spec decorates."""
    dog = c.get("dog", False)
    fur = toon(c["fur"], c.get("fur_shade"), c.get("fur_rim"))
    belly = toon(c["belly"], c.get("belly_shade"))
    body_m = toon(c["body"], c.get("body_shade")) if c.get("body") else fur
    limb_m = toon(c["limb"], c.get("limb_shade")) if c.get("limb") else body_m
    paw_m = toon(c["paw"]) if c.get("paw") else belly
    muz_m = toon(c["muzzle"], c.get("muzzle_shade")) if c.get("muzzle") else belly
    ink = flat("#2a1a10")
    global TUFT
    TUFT = c.get("tuft", 0.21)
    buff = c.get("buff", 0.0)
    slim = c.get("slim", 0.0)            # slender build: narrower torso, thinner arms and legs
    if buff:
        # muscled torso: barrel chest, pecs, abs line; arms and legs thicken below
        body = blob((0, 0, 0.8), (0.33 + 0.12 * buff, 0.28 + 0.06 * buff, 0.38), body_m, shape=brute)
        blob((0, -0.2, 0.7), (0.2, 0.12, 0.22), belly, line=0, wrap=(body, 0.004))
        mirror(lambda s: blob((0.16 * s, -0.29, 0.88), (0.18, 0.1, 0.13), belly, line=0.015, rot=(0, 0, -0.15 * s)))   # pecs
        stroke([(0, -0.32, 0.76), (0, -0.32, 0.64), (0, -0.28, 0.52)], 0.02, toon(c.get("muscle_line", "#b9ab98")), body, profile="lens")
    else:
        body = blob((0, 0, 0.8 + 0.03 * slim), (0.33 * (1 - 0.22 * slim), 0.28 * (1 - 0.15 * slim), 0.38 * (1 + 0.08 * slim)), body_m,
                    shape=fluffy(c["fluff"], 11, 3, pear) if c.get("fluff") else pear, seg=64 if c.get("fluff") else 40)
        blob((0, -0.17 * (1 - 0.15 * slim), 0.74), (0.24 * (1 - 0.22 * slim), 0.14, 0.27), belly, line=0, shape=pear)              # belly patch
    hs = c.get("head_scale", (0.66, 0.6, 0.56))
    head = blob((0, 0, HEAD_Z), hs, fur, seg=96, shape=dog_head(c) if dog else head_shape)
    mouth_r = lambda u: 0.011 * math.sin(math.pi * u) ** 0.4 + 0.004
    if not dog:
        # cat muzzle: two puffy lobes and a chin, small triangle nose, "w" mouth
        mirror(lambda s: blob((0.085 * s, -0.47, 1.39), (0.15, 0.13, 0.11), muz_m, line=0))
        blob((0, -0.44, 1.32), (0.1, 0.1, 0.07), muz_m, line=0)
        bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.08, depth=0.05, location=(0, -0.6, 1.47),
                                        rotation=(math.pi / 2 - 0.35, 0, math.pi))
        nose = bpy.context.object
        nose.modifiers.new("Round", "SUBSURF").levels = 2
        finish(nose, toon(c.get("nose", c["inner"])), "spine", 0)
        tube([(0, -0.615, 1.44), (0, -0.62, 1.405)], mouth_r, ink, line=0, n=8, ring=8)
        tube([(-0.1, -0.595, 1.41), (-0.05, -0.615, 1.38), (0, -0.62, 1.405), (0.05, -0.615, 1.38), (0.1, -0.595, 1.41)],
             mouth_r, ink, line=0, n=24, ring=8)
        mouth_z = 1.38
    else:
        # dog muzzle is part of the head mesh (dog_head); find its tip, paint the muzzle colour onto it,
        # then the glossy nose on top of the tip, a smile under it, optional tongue
        L, W, ZC, H = c.get("snout", (0.45, 0.36, -0.42, 0.3))
        wz, ww, wh = HEAD_Z + ZC * hs[2], W * hs[0], H * hs[2]
        face = head
        if c.get("snout_block"):
            # separate block muzzle (length, half-width, half-height, centre z): a smaller box on the front of a
            # box head, flat-sided and flat-fronted, rooted inside the face so the join is hidden
            Lb, ww, wh, wz = c["snout_block"]
            y0 = -hs[1] * 0.8
            face = blob((0, y0 - Lb / 2, wz), (ww, Lb / 2, wh), fur, seg=48, shape=rbox(6))
        front = [face.matrix_world @ v.co for v in face.data.vertices]
        ty = min(v.y for v in front if abs(v.x) < 0.04)
        tz = max(v.z for v in front if abs(v.x) < 0.04 and v.y < ty + 0.025)          # top edge of the muzzle front
        tip = (ty, tz)
        blob((0, ty + 0.12, wz - 0.02), (ww * 1.15, 0.34, wh * 1.3), muz_m, line=0, seg=48, wrap=(face, 0.005))
        # ink contour over the bridge of the nose where the muzzle meets the face, so it reads from the front
        top = wz + wh * 1.05
        stroke([(-ww * 1.05, ty + 0.26, wz - wh * 0.1), (-ww * 0.7, ty + 0.16, top - 0.02), (0, ty + 0.12, top + 0.02),
                (ww * 0.7, ty + 0.16, top - 0.02), (ww * 1.05, ty + 0.26, wz - wh * 0.1)], 0.026, ink, face, profile="lens", off=0.012)
        nz = tz - 0.035
        nw = c.get("nose_w", 1.0)
        blob((0, ty - 0.01, nz), (0.085 * nw, 0.055, 0.06), toon(c.get("nose", "#3a2a22"), "#1a120e", "#7a6a62"), line=0.012, seg=24)
        blob((-0.025 * nw, ty - 0.065, nz + 0.025), (0.028, 0.012, 0.016), flat("#ffffff"), line=0, seg=8)
        mz = nz - 0.11
        if c.get("muzzle_bulb"):
            # puffy two-lobed muzzle sitting on the snout tip (cartoon "W" mouth from the lobes' outlines) + chin
            bw = c["muzzle_bulb"]
            mirror(lambda s: blob((0.085 * s * bw, ty + 0.06, nz - 0.07), (0.12 * bw, 0.1, 0.1), muz_m, line=0.016, seg=32))
            blob((0, ty + 0.1, nz - 0.16), (0.09 * bw, 0.08, 0.06), muz_m, line=0.014, seg=24)
            if c.get("tongue"):
                blob((0.0, ty + 0.06, nz - 0.18), (0.065, 0.045, 0.08), toon("#ff7a95", "#e0566f"), line=0.014, seg=20)
            blob((0, ty - 0.035, nz + 0.005), (0.11 * nw, 0.07, 0.075), toon(c.get("nose", "#3a2a22"), "#1a120e", "#7a6a62"),
                 line=0.014, seg=28)                                                                    # nose over the lobes
            blob((-0.035 * nw, ty - 0.1, nz + 0.035), (0.035, 0.012, 0.02), flat("#ffffff"), line=0, seg=8)
            mouth_z = nz - 0.12
        else:
          stroke([(0, ty, nz - 0.05), (0, ty, mz + 0.01)], 0.022, ink, face, profile="even", off=0.012)      # philtrum
          sw = ww * 0.75
          stroke([(-sw, ty + 0.08, mz + 0.03), (-sw / 2, ty + 0.01, mz - 0.015), (0, ty, mz + 0.01),
                (sw / 2, ty + 0.01, mz - 0.015), (sw, ty + 0.08, mz + 0.03)], 0.024, ink, face, profile="even", off=0.012)
          if c.get("tongue"):
              blob((0.0, ty + 0.03, mz - 0.06), (0.07, 0.045, 0.08), toon("#ff7a95", "#e0566f"), line=0.012, seg=20)
          mouth_z = mz
    # eyes: dark rim, coloured iris with a darker top, pupil, highlights; cats get a heavy flicked lash
    es = c.get("eye_scale", 1.0)
    def eye(side):
        x = 0.255 * side
        ez = 1.58 + c.get("eye_z", 0.0)
        blob((x, -0.49, ez), (0.17 * es, 0.07, 0.21 * es), ink, line=0, seg=32, wrap=(head, 0.008))
        blob((x, -0.52, ez - 0.005), (0.14 * es, 0.05, 0.175 * es), toon(c["eye"], c.get("eye_dark")), line=0, seg=32, wrap=(head, 0.016))
        blob((x, -0.535, ez + 0.055 * es), (0.12 * es, 0.04, 0.09 * es), toon(c.get("eye_dark", c["eye"])), line=0, seg=24, wrap=(head, 0.022))
        blob((x + 0.005 * side, -0.555, ez - 0.02 * es), (0.07 * es * c.get("pupil", 1), 0.03, 0.1 * es * c.get("pupil", 1)), flat("#1a0f08"), line=0, seg=16, wrap=(head, 0.028))
        blob((x - 0.05 * side * es, -0.575, ez + 0.06 * es), (0.055 * es, 0.02, 0.06 * es), flat("#ffffff"), line=0, seg=12, wrap=(head, 0.034))
        blob((x + 0.055 * side * es, -0.57, ez - 0.09 * es), (0.028 * es, 0.012, 0.03 * es), flat("#ffffff"), line=0, seg=8, wrap=(head, 0.034))
        if c.get("lash", not dog):
            lash = [(x + 0.19 * es * side * math.cos(a), -0.535 + 0.06 * abs(math.cos(a)), ez + 0.215 * es * math.sin(a))
                    for a in (math.radians(d) for d in (150, 115, 80, 45, 15))]
            lash.append((x + 0.235 * es * side, -0.47, ez + 0.06))
            lash.reverse()
            lash[0] = (x + 0.235 * es * side, -0.44, ez + 0.06)
            stroke(lash, 0.05, ink, head, profile="taper", off=0.03)
        else:   # a simple brow arc
            brow = [(x + 0.16 * es * side * math.cos(a), -0.53, ez + 0.27 * es * math.sin(a)) for a in (math.radians(d) for d in (140, 95, 50))]
            stroke(brow, 0.035, toon(c.get("brow", "#6b4024")), head, profile="lens", off=0.012)
        if c.get("blush", True):
            blob((0.43 * side, -0.42, 1.43), (0.08, 0.03, 0.045), toon("#ff9fb8"), line=0, seg=12, wrap=(head, 0.01))
    mirror(eye)
    # legs: stubby, bean feet
    def leg(side):
        b = side_bone("leg", side)
        g = 1 + 0.35 * buff - 0.25 * slim
        blob((HIP[0] * side, 0, 0.32), (0.12 * g, 0.12 * g, 0.2), limb_m, bone=b, shape=limb)
        blob((0.16 * side, -0.07, 0.08), (0.135 * g, 0.19 * (1 + 0.15 * buff), 0.1), paw_m, bone=b, shape=bean)
    mirror(leg)
    # arms hang from the shoulders, tapering into round mitten paws
    def arm(side):
        b = side_bone("arm", side)
        mid = [(SHOULDER[i] + PAW[i]) / 2 for i in range(3)]
        g = 1 + 0.5 * buff - 0.25 * slim
        blob((mid[0] * side, mid[1], mid[2] + 0.02), (0.085 * g, 0.085 * g, 0.23), limb_m, bone=b, rot=(0, -0.3 * side, 0), shape=limb)
        if buff:
            blob((SHOULDER[0] * side, SHOULDER[1], SHOULDER[2] - 0.04), (0.16 * g / 1.5, 0.15 * g / 1.5, 0.15 * g / 1.5), limb_m, bone=b)   # deltoid
            blob(((mid[0] + 0.03) * side, mid[1] - 0.04, mid[2] - 0.06), (0.1 * g, 0.1 * g, 0.12), limb_m, bone=b, line=0.015)              # forearm bulge
        p = 1 + 0.3 * buff
        blob((PAW[0] * side, PAW[1], PAW[2]), (0.11 * p, 0.105 * p, 0.095 * p), paw_m, bone=b, shape=mitten)
    mirror(arm)
    return {"fur": fur, "belly": belly, "head": head, "body": body, "ink": ink, "muzzle": muz_m, "limb": limb_m,
            "tip": tip if dog else None}

def part(bone):
    return [o for o, b in PARTS if b == bone][0]

def cat_ears(c, fur, belly, size=1.0, tilt=0.38):
    def ear(side):
        rot = (0.15, tilt * side, 0)
        cone((0.43 * side, 0.03, 2.08), rot, 0.24 * size, 0.52 * size, fur, verts=32, scale=(1, 0.5, 1))
        cone((0.43 * side, -0.07, 2.04), rot, 0.15 * size, 0.36 * size, toon(c["inner"]), line=0, verts=24, scale=(1, 0.3, 1))
        cone((0.4 * side, -0.11, 1.98), (0.1, 0.2 * side, 0), 0.06, 0.2, belly, line=0, verts=12, scale=(1, 0.5, 1))  # fluff
    mirror(ear)

def floppy_ears(color, shade=None, length=1.0, spread=0.0):
    """Long hanging ears (beagle, retriever): teardrops from the top of the head down past the cheeks."""
    m = toon(color, shade)
    def ear(side):
        blob(((0.74 + spread) * side, 0.0, 1.62 - 0.12 * length), (0.08, 0.16, 0.34 * length), m, line=0.025,
             rot=(0.1, -0.12 * side, 0), shape=limb)
    mirror(ear)

def leaf(x, y, z):
    # flat ear leaf lying against the side of the head (thin in x): narrow root at the top, wide lobe at the bottom
    k = 0.75 + 0.35 * (1 - z) / 2
    return x, y * k, z

def drop_ears(color, shade=None, length=1.0, width=1.0, flare=0.32, fluff=0.0):
    """Hound / retriever ears: rooted at the top corners of the crown (a little fold hides the join), hanging flat
    along the sides of the head and flaring out a touch at the tips, so the silhouette is head + ears, not an egg."""
    m = toon(color, shade)
    def ear(side):
        top = (0.42 * side, -0.02, 1.97)
        mid = ((0.66 + 0.03 * length) * side, 0.02, 1.95 - 0.37 * length)
        blob(mid, (0.08, 0.19 * width, 0.38 * length), m, line=0.026, seg=48, rot=(0.1, -flare * side, 0),
             shape=fluffy(fluff, 9, 3, leaf) if fluff else leaf)
        blob((0.6 * side, 0.02, 1.9), (0.08, 0.15 * width, 0.12), m, line=0, seg=32, rot=(0, -0.5 * side, 0))       # fold over the root
    mirror(ear)

def folded_ears(color, inner, x=0.5, z=2.0, size=1.0):
    """Small rose ears that fold outward (bulldog)."""
    def ear(side):
        cone((x * side, 0.02, z), (0.2, 1.05 * side, 0), 0.17 * size, 0.3 * size, toon(color), verts=24, scale=(1, 0.45, 1))
        cone(((x + 0.02) * side, -0.04, z - 0.01), (0.2, 1.05 * side, 0), 0.1 * size, 0.2 * size, toon(inner), line=0, verts=16, scale=(1, 0.3, 1))
    mirror(ear)

def tail(c, fur, pts=None, r=0.1, tip=True):
    mats = [fur, toon(c["stripe"]) if c.get("stripe") else fur, toon(c.get("tail_tip") or c["belly"])]
    pts = pts or [(0.1, 0.22, 0.5), (0.34, 0.34, 0.58), (0.5, 0.42, 0.85), (0.46, 0.44, 1.12), (0.34, 0.4, 1.26)]
    radius = lambda u: r * (1 - 0.25 * u) * (math.sqrt(max(0.0, 1 - ((u - 0.86) / 0.14) ** 2)) if u > 0.86 else 1)
    band = lambda u: 2 if tip and u > 0.84 else (1 if c.get("stripe") and int(u * 9) % 2 else 0)
    tube(pts, radius, mats, n=40, band=band)

def dog_tail(c, fur, kind="wag"):
    if kind == "nub":
        blob((0, 0.3, 0.55), (0.08, 0.08, 0.07), fur)
    elif kind == "bushy":
        tail(c, fur, [(0.08, 0.24, 0.5), (0.26, 0.42, 0.5), (0.42, 0.5, 0.7), (0.48, 0.48, 0.95)], r=0.14, tip=bool(c.get("tail_tip")))
    else:
        tail(c, fur, [(0.06, 0.24, 0.55), (0.18, 0.38, 0.66), (0.3, 0.44, 0.88), (0.34, 0.4, 1.05)], r=0.08, tip=bool(c.get("tail_tip")))

def collar(color, tag=None, tag_shade=None, z=1.12, r=0.2):
    torus((0, 0, z), r, 0.045, (1, 0.95, 0.9), toon(color), line=0.018)
    if tag:
        blob((0, -r - 0.08, z - 0.09), (0.07, 0.03, 0.075), toon(tag, tag_shade), line=0.015, seg=24)

def cap_dome(color, shade, z=1.9, scale=(0.47, 0.46, 0.4)):
    m = toon(color, shade)
    return blob((0, 0.02, z), scale, m, seg=64, cut=lambda x, y, zz: zz < -0.08)

# ---------- pet specs ----------
def tabby():
    # Reference: pet-tabby.png — orange tabby, cream muzzle and chest, big green eyes,
    # pink cap with a green gem, pink vest with a gold medallion.
    c = {"fur": "#f2a14a", "fur_shade": "#d27a2c", "fur_rim": "#ffc98a", "belly": "#fff3e0",
         "inner": "#ff8fb0", "stripe": "#c8691f", "eye": "#62c447", "eye_dark": "#2f8a2a"}
    P = build_biped(c)
    cat_ears(c, P["fur"], P["belly"])
    tail(c, P["fur"])
    stripe = toon(c["stripe"], "#a95414")
    pink, pink_dk = toon("#f58fb8", "#d8638f", "#ffc2d8"), toon("#e06a9a", "#bb4c7a")
    gold, gem = toon("#f5c84c", "#cc9a24", "#fff0a8"), toon("#5fc24a", "#3f9a2e", "#b6f29c")
    head, body = P["head"], P["body"]
    # tabby markings: forehead "M", three cheek stripes a side, bands on the arms and legs
    for x, top, bot in ((-0.12, 1.86, 1.79), (0.0, 1.87, 1.76), (0.12, 1.86, 1.79)):
        stroke([(x, -0.5, top), (x * 1.05, -0.52, (top + bot) / 2), (x * 1.1, -0.53, bot)], 0.07, stripe, head, profile="taper")
    def markings(side):
        for z, ln in ((1.74, 0.13), (1.62, 0.16), (1.5, 0.12)):
            stroke([(0.68 * side, -0.05, z), (0.62 * side, -0.24, z - 0.01), ((0.68 - ln * 2.2) * side, -0.38, z - 0.02)],
                   0.08, stripe, head, profile="taper")
        arm = [o for o, b in PARTS if b == side_bone("arm", side)][0]
        for z in (0.92, 0.8):
            stroke([(0.27 * side, -0.1, z + 0.03), (0.37 * side, -0.1, z), (0.43 * side, 0.0, z - 0.02)], 0.04, stripe, arm,
                   bone=side_bone("arm", side))
        leg = [o for o, b in PARTS if b == side_bone("leg", side)][0]
        stroke([(0.07 * side, -0.12, 0.36), (0.17 * side, -0.13, 0.34), (0.26 * side, -0.05, 0.36)], 0.045, stripe, leg,
               bone=side_bone("leg", side))
    mirror(markings)
    # vest: a shell over the chest with a V-neck that shows the cream chest, collar and medallion
    def vest_cut(x, y, z):
        return z < -0.42 or z > 0.8
    vest = blob((0, 0, 0.8), (0.35, 0.3, 0.39), pink, shape=pear, cut=vest_cut, line=0)
    shell = vest.modifiers.new("Shell", "SOLIDIFY")
    shell.thickness, shell.offset = 0.03, 1.0
    vest.modifiers.move(len(vest.modifiers) - 1, 0)
    outline(vest, 0.025)
    stroke([(0, -0.31, 1.06), (0, -0.33, 0.92), (0, -0.33, 0.76)], 0.36, P["belly"], vest, profile="taper", off=0.035)
    torus((0, 0, 1.12), 0.2, 0.05, (1, 0.95, 0.9), pink_dk, line=0.018)            # collar
    blob((0, -0.3, 0.98), (0.075, 0.03, 0.075), gold, line=0.015, seg=24)          # medallion
    blob((0, -0.33, 0.98), (0.035, 0.015, 0.035), gem, line=0, seg=12)
    mirror(lambda s: blob((0.13 * s, -0.27, 0.82), (0.025, 0.012, 0.025), gold, line=0.01, seg=12))  # buttons
    # cap: open dome, darker band, gem badge at the front, knob on top
    blob((0, 0.02, 1.9), (0.47, 0.46, 0.4), pink, seg=64, cut=lambda x, y, z: z < -0.08)
    torus((0, 0.02, 1.9), 0.465, 0.05, (1, 0.98, 0.9), pink_dk, line=0.02)
    blob((0, -0.47, 2.02), (0.1, 0.04, 0.1), gold, line=0.015, seg=24)
    blob((0, -0.5, 2.02), (0.065, 0.03, 0.065), gem, line=0, seg=16)
    blob((-0.1, -0.33, 2.17), (0.08, 0.03, 0.05), flat("#ffd6e6"), line=0, seg=12, rot=(0.5, 0, 0.5))  # shine
    blob((0, 0.02, 2.3), (0.05, 0.05, 0.05), gold, line=0.015, seg=16)
    blob((0, 0.02, 2.37), (0.065, 0.065, 0.06), pink, line=0.015, seg=20)

def yarn():
    # pet-yarn.png: grey tabby, teal-blue eyes, white muzzle and chest, pink scarf, hugging a pink yarn ball
    c = {"fur": "#b9bcc4", "fur_shade": "#8e929c", "fur_rim": "#e2e4ea", "belly": "#ffffff", "belly_shade": "#dfe1e8",
         "inner": "#ffa0bd", "stripe": "#7d818c", "eye": "#4fb6d0", "eye_dark": "#1f6f8a"}
    P = build_biped(c)
    cat_ears(c, P["fur"], P["belly"])
    tail(c, P["fur"])
    stripe, pink = toon(c["stripe"], "#5f636d"), toon("#f58fb8", "#d8638f", "#ffc2d8")
    for x, top, bot in ((-0.12, 1.92, 1.82), (0.0, 1.95, 1.8), (0.12, 1.92, 1.82)):
        stroke([(x, -0.45, top), (x * 1.05, -0.5, (top + bot) / 2), (x * 1.1, -0.52, bot)], 0.065, stripe, P["head"], profile="taper")
    def marks(side):
        for z in (1.72, 1.6):
            stroke([(0.68 * side, -0.05, z), (0.62 * side, -0.24, z), (0.38 * side, -0.38, z - 0.02)], 0.07, stripe, P["head"], profile="taper")
        stroke([(0.27 * side, -0.1, 0.9), (0.37 * side, -0.1, 0.87), (0.43 * side, 0.0, 0.85)], 0.04, stripe, part(side_bone("arm", side)), bone=side_bone("arm", side))
    mirror(marks)
    # chunky knitted scarf: neck roll plus a hanging end
    torus((0, 0, 1.1), 0.24, 0.085, (1, 0.95, 0.85), pink, line=0.02)
    tube([(0.18, -0.2, 1.08), (0.24, -0.28, 0.9), (0.22, -0.3, 0.72)], lambda u: 0.07 * (1 - 0.2 * u), pink, n=16)
    # yarn ball held in the left paw, with wound strands
    ball = blob((0.38, -0.24, 0.66), (0.17, 0.17, 0.17), pink, bone="arm.R", seg=32)
    for a in (0.3, 1.2, 2.2):
        stroke([(0.38 + 0.17 * math.cos(a + t), -0.24 - 0.17 * abs(math.sin(t)) - 0.01, 0.66 + 0.17 * math.sin(a + t) * 0.8)
                for t in (-1.2, -0.6, 0, 0.6, 1.2)], 0.025, toon("#d8638f"), ball, bone="arm.R", profile="even", off=0.006)
    tube([(0.3, -0.36, 0.6), (0.18, -0.4, 0.45), (0.24, -0.38, 0.3)], lambda u: 0.015, pink, bone="arm.R", line=0.01, n=12, ring=8)

def brawler():
    # pet-brawler.png: dark brown and white cat, big amber-brown eyes, white muzzle and chest, scrappy
    c = {"fur": "#5b4032", "fur_shade": "#3f2b21", "fur_rim": "#86624e", "belly": "#fbf4ea", "belly_shade": "#ddd2c2",
         "inner": "#f2a0a8", "eye": "#c88a3a", "eye_dark": "#7a4b1c", "tuft": 0.28, "limb": "#5b4032", "paw": "#fbf4ea"}
    P = build_biped(c)
    cat_ears(c, P["fur"], P["belly"], tilt=0.5)
    tail(c, P["fur"])
    white = P["belly"]
    blob((0.3, -0.36, 1.78), (0.3, 0.2, 0.22), white, line=0, wrap=(P["head"], 0.004))      # white patch over one eye
    blob((-0.2, 0.1, 0.95), (0.18, 0.2, 0.16), white, line=0, wrap=(P["body"], 0.004))     # patch on the shoulder
    # notched ear and a bandage on the cheek
    blob((-0.3, -0.46, 1.4), (0.09, 0.02, 0.04), toon("#f3d7a6"), line=0.01, wrap=(P["head"], 0.012), rot=(0, 0.5, 0))
    # studded wrist cuffs: he fights up close
    def cuff(side):
        b = side_bone("arm", side)
        torus((PAW[0] * side * 0.97, PAW[1], PAW[2] + 0.1), 0.085, 0.03, (1, 1, 1), toon("#c0392b", "#8e2a20"), bone=b, rot=(0, -0.3 * side, 0))
    mirror(cuff)
    collar("#c0392b", "#f5c84c", "#cc9a24")

def witch():
    # pet-witch.png: black cat, glowing green eyes, purple witch hat with a bent tip, gold bell
    c = {"fur": "#3a3440", "fur_shade": "#24202a", "fur_rim": "#5c5466", "belly": "#4a4352", "belly_shade": "#332e3a",
         "inner": "#ff8fb0", "eye": "#7cf05a", "eye_dark": "#2fae2a", "muzzle": "#4a4352", "pupil": 0.7, "tuft": 0.18}
    P = build_biped(c)
    cat_ears(c, P["fur"], P["belly"], size=0.85, tilt=0.6)
    tail(c, P["fur"], tip=False)
    purple, purple_dk, gold = toon("#8a4fd0", "#5f2fa0", "#b98cf0"), toon("#4a2a7a", "#331a5a"), toon("#f5c84c", "#cc9a24", "#fff0a8")
    blob((0, 0.02, 2.04), (0.74, 0.72, 0.05), purple, line=0.022, seg=48)                     # brim
    tube([(0, 0.02, 2.0), (0, 0.05, 2.28), (0.05, 0.1, 2.48), (0.2, 0.18, 2.6), (0.36, 0.16, 2.55)],
         lambda u: 0.36 * (1 - u) ** 1.15 + 0.012, purple, n=36, ring=24)                    # crown with a bent tip
    torus((0, 0.03, 2.13), 0.31, 0.04, (1, 1, 0.9), purple_dk, line=0.016)                      # band
    blob((0, -0.3, 2.14), (0.06, 0.025, 0.06), gold, line=0.012, seg=16)                       # buckle
    collar("#4a2a7a", None)
    blob((0, -0.3, 1.0), (0.065, 0.06, 0.065), gold, line=0.015, seg=24)                       # bell
    blob((0, -0.36, 0.98), (0.03, 0.01, 0.008), toon("#7a5a12"), line=0, seg=12)

def lamp():
    # pet-lamp.png: fluffy white cat, warm brown eyes, gold pendant, carrying a glowing lantern
    c = {"fur": "#fbfaf7", "fur_shade": "#dcd8d2", "belly": "#ffffff", "belly_shade": "#e8e4de", "inner": "#ffb0c4",
         "eye": "#a8672a", "eye_dark": "#5e3412", "tuft": 0.3}
    P = build_biped(c)
    cat_ears(c, P["fur"], P["belly"])
    tail(c, P["fur"], r=0.12, tip=False)
    gold = toon("#f5c84c", "#cc9a24", "#fff0a8")
    torus((0, 0, 1.12), 0.2, 0.015, (1, 0.95, 0.9), gold, line=0.008)
    blob((0, -0.29, 1.02), (0.045, 0.02, 0.06), gold, line=0.012, seg=16)

def shepherd():
    # pet-shepherd.png: shepherd pup — black saddle, tan face and legs, blue eyes, tall ears, blue bandana, gold cape
    c = {"dog": True, "fur": "#c98a4a", "fur_shade": "#a56a32", "belly": "#f3d9b0", "body": "#3b3330", "body_shade": "#26201e",
         "limb": "#c98a4a", "paw": "#f3d9b0", "muzzle": "#f3d9b0", "inner": "#f5a7a0", "eye": "#4c8fd8", "eye_dark": "#1f4f8f",
         "tuft": 0.3, "tongue": True, "tail_tip": None, "fluff": 0.22,
         "snout": (0.9, 0.3, -0.4, 0.28), "snout_taper": 0.35, "brow_ridge": 0.1}
    P = build_biped(c)
    dark = toon("#3b3330", "#26201e")
    blob((0, 0.12, 1.92), (0.58, 0.5, 0.36), dark, line=0, wrap=(P["head"], 0.004))           # dark saddle over the crown
    blob((0, -0.28, 1.78), (0.08, 0.1, 0.1), toon("#c98a4a"), line=0, wrap=(P["head"], 0.008)) # tan stripe between the eyes
    def ear(side):
        cone((0.38 * side, 0.02, 2.12), (0.05, 0.28 * side, 0), 0.22, 0.62, dark, verts=32, scale=(1, 0.42, 1))
        cone((0.38 * side, -0.06, 2.08), (0.05, 0.28 * side, 0), 0.13, 0.44, toon("#f5b8a8"), line=0, verts=24, scale=(1, 0.3, 1))
    mirror(ear)
    # big fluffy brush tail with tufted ridges
    saw = lambda u: 1 - abs(((u * 6) % 1) - 0.5) * 2
    tube([(0.08, 0.24, 0.5), (0.3, 0.44, 0.48), (0.5, 0.55, 0.7), (0.56, 0.5, 1.0)],
         lambda u: 0.2 * math.sin(math.pi * min(1, 0.25 + u * 0.85)) ** 0.6 * (1 + 0.22 * saw(u) ** 2), [dark], n=48)
    blob((0, -0.15, 1.03), (0.34, 0.17, 0.2), P["belly"], line=0.02, seg=64, shape=fluffy(0.35, 12, 2))  # chest ruff
    mirror(lambda s: blob((0.36 * s, -0.04, 1.0), (0.13, 0.13, 0.12), dark, line=0.02, shape=fluffy(0.3, 7, 2)))  # shoulder tufts
    blob((0, 0.12, 0.92), (0.4, 0.32, 0.34), toon("#f5c443", "#d09a20"), line=0.02, cut=lambda x, y, z: y < -0.2 or z < -0.3)  # cape
    torus((0, 0, 1.1), 0.22, 0.06, (1, 0.95, 0.85), toon("#3f9ad8", "#2a72aa"), line=0.018)
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.2, depth=0.04, location=(0, -0.29, 0.96), rotation=(math.pi / 2 + 0.25, 0, math.pi))
    finish(bpy.context.object, toon("#3f9ad8", "#2a72aa"), "spine", 0.018, smooth=False)            # bandana point

def bulldog():
    # pet-bulldog.png: fawn bulldog, white blaze and muzzle, wrinkled brow, rose ears, red collar with a tag.
    # Buffed up: broad shoulders, barrel chest and thick arms, so the arm joints and grip move outward.
    global SHOULDER, PAW, GRIP
    SHOULDER, PAW, GRIP = (0.4, -0.02, 1.02), (0.56, -0.1, 0.6), (-0.56, -0.12, 0.6)
    c = {"dog": True, "fur": "#c99a6e", "fur_shade": "#a5764c", "belly": "#fbf4ea", "belly_shade": "#ddd2c2",
         "inner": "#e8908a", "eye": "#6b3f22", "eye_dark": "#3a1f0e", "muzzle": "#fbf4ea", "nose_w": 1.35,
         "snout": (0.4, 0.55, -0.48, 0.34), "snout_taper": 0.0, "brow_ridge": 0.14, "jowl": 0.14,
         "head_scale": (0.6, 0.5, 0.42), "cuboid": 0.6, "tuft": 0.0, "eye_scale": 0.85, "paw": "#fbf4ea", "blush": False,
         "buff": 1.25, "muscle_line": "#d8c8b0"}
    P = build_biped(c)
    folded_ears("#c99a6e", "#b0503f", x=0.62, z=1.98, size=1.25)
    blob((0, -0.4, 1.78), (0.12, 0.2, 0.3), P["belly"], line=0, wrap=(P["head"], 0.004))   # white blaze
    for z, w in ((1.86, 0.16), (1.81, 0.12)):
        stroke([(-w, -0.5, z), (0, -0.52, z + 0.03), (w, -0.5, z)], 0.025, toon("#8a5c38"), P["head"], profile="lens")
    ty, tz = P["tip"]
    mirror(lambda s: blob((0.15 * s, ty + 0.1, tz - 0.17), (0.13, 0.1, 0.085), P["muzzle"], line=0.015))   # droopy flews
    dog_tail(c, P["fur"], "nub")
    collar("#d63c3c", "#d63c3c", "#a82828", r=0.28)

def pointed_ears(color, inner, size=1.0, tilt=0.32, x=0.34, z=2.06):
    """Tall pointed ears standing up from the crown corners."""
    def ear(side):
        rot = (0.08, tilt * side, 0)
        cone((x * side, 0.0, z), rot, 0.24 * size, 0.66 * size, toon(color), verts=32, scale=(1, 0.42, 1))
        cone((x * side, -0.08, z - 0.04), rot, 0.15 * size, 0.48 * size, toon(inner), line=0, verts=24, scale=(1, 0.3, 1))
    mirror(ear)

def beagle():
    # Doberman (keeps the "beagle" id): sleek black-and-rust dog — slender build, long wedge head, tall cropped
    # ears, rust muzzle, eyebrow dots, chest and paws, docked tail, red collar with a gold tag
    c = {"dog": True, "fur": "#2c2626", "fur_shade": "#191515", "fur_rim": "#4f4646", "belly": "#b8612a", "belly_shade": "#8f4718",
         "body": "#2c2626", "body_shade": "#191515", "limb": "#2c2626", "paw": "#b8612a", "muzzle": "#b8612a", "muzzle_shade": "#8f4718",
         "inner": "#f5a7a0", "eye": "#d89238", "eye_dark": "#8a5418", "brow": "#b8612a", "tuft": 0.0, "tail_tip": None,
         "head_scale": (0.44, 0.54, 0.46), "cuboid": 0.9, "eye_scale": 0.95, "eye_z": 0.02, "blush": False,
         "snout": (0.0, 0.3, -0.52, 0.26), "snout_block": (0.42, 0.16, 0.12, 1.42), "brow_ridge": 0.07,
         "nose_w": 1.05, "slim": 1.0, "trapezoid": 0.35}
    P = build_biped(c)
    rust = toon("#b8612a", "#8f4718")
    mirror(lambda s: blob((0.22 * s, -0.48, 1.84), (0.1, 0.04, 0.07), rust, line=0, seg=12, wrap=(P["head"], 0.008)))   # eyebrow dots
    mirror(lambda s: blob((0.11 * s, -0.24, 0.98), (0.07, 0.04, 0.06), rust, line=0, seg=12, wrap=(P["body"], 0.006)))  # chest marks
    pointed_ears("#2c2626", "#e89a8a", size=1.2, tilt=0.3, x=0.36, z=2.09)
    dog_tail(c, P["fur"], "nub")
    collar("#d63c3c", "#f5c84c", "#cc9a24", r=0.18)

def retriever():
    # pet-retriever.png: golden pup, cream muzzle, floppy ears, tongue out, bead necklace, white bib
    c = {"dog": True, "fur": "#e9bf78", "fur_shade": "#c99a52", "fur_rim": "#f8dca4", "belly": "#fbecd0", "belly_shade": "#e8d2ae",
         "muzzle": "#fbecd0", "inner": "#f5a7a0", "eye": "#4a2a14", "eye_dark": "#26140a", "tongue": True,
         "paw": "#fbecd0", "head_scale": (0.62, 0.6, 0.55), "eye_scale": 1.05, "eye_z": 0.02,
         "snout": (0.42, 0.42, -0.56, 0.28), "snout_taper": 0.05, "brow_ridge": 0.03,
         "muzzle_bulb": 1.15, "nose_w": 1.25, "tuft": 0.1}
    P = build_biped(c)
    drop_ears("#c9924a", "#a8742e", length=1.15, width=0.95, flare=0.08, fluff=0.05)   # darker so they read off the head
    dog_tail(c, P["fur"], "bushy")
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.24, depth=0.04, location=(0, -0.29, 0.97), rotation=(math.pi / 2 + 0.25, 0, math.pi))
    finish(bpy.context.object, toon("#ffffff", "#e2dfdc"), "spine", 0.018, smooth=False)              # bib
    beads = [toon("#f5c84c", "#cc9a24"), toon("#e45f5f", "#b84040"), toon("#f5f0e0")]
    for i in range(12):
        a = math.pi * (0.1 + 0.8 * i / 11)
        blob((0.22 * math.cos(a), -0.2 * math.sin(a), 1.09 - 0.05 * math.sin(a)), (0.035,) * 3, beads[i % 3], line=0.01, seg=12)

def terrier():
    # pet-terrier.png: white terrier, brown floppy ears and eye patch, yellow hard hat with a lamp, gold badge
    c = {"dog": True, "fur": "#fbfaf7", "fur_shade": "#dedad4", "belly": "#ffffff", "belly_shade": "#e8e4de", "muzzle": "#ffffff",
         "inner": "#f5a7a0", "eye": "#4a2a14", "eye_dark": "#26140a", "tuft": 0.12, "tail_tip": None,
         "snout": (0.7, 0.34, -0.46, 0.32), "snout_taper": 0.05, "brow_ridge": 0.12}
    P = build_biped(c)
    blob((0.3, -0.34, 1.62), (0.22, 0.2, 0.22), toon("#a5652e", "#7f4a1e"), line=0, wrap=(P["head"], 0.004))  # eye patch
    floppy_ears("#a5652e", "#7f4a1e", length=1.0, spread=0.03)
    dog_tail(c, P["fur"], "wag")
    yellow = toon("#f5c443", "#d09a20", "#fff0a0")
    cap_dome("#f5c443", "#d09a20", z=1.95, scale=(0.5, 0.5, 0.4))
    blob((0, -0.02, 1.93), (0.62, 0.64, 0.04), yellow, line=0.02, seg=48)                         # brim
    blob((0, 0.0, 2.2), (0.06, 0.4, 0.2), yellow, line=0.015, seg=24)                             # ridge
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.09, depth=0.08, location=(0, -0.46, 2.1), rotation=(math.pi / 2 - 0.3, 0, 0))
    finish(bpy.context.object, toon("#9a9a9a", "#6a6a6a"), "spine", 0.015)
    blob((0, -0.51, 2.12), (0.065, 0.02, 0.065), flat("#fff4b0"), line=0, seg=16)                 # lamp glass
    collar("#3f6fd8", "#f5c84c", "#cc9a24")

# ---------- weapons (held in the attacking paw) ----------
# A weapon is built at the origin pointing along +Z (grip at z=0, local +Y = its top side when aimed), then
# moved into the paw and bound to arm.R. "shoot" weapons rest pointing down-forward and the shoot animation
# raises the arm by AIM radians so they point level at the target; "swing" weapons rest pointing up.
# The weapon hand is the LEFT paw: when a pet turns to face right (yaw 90, the game's most common view) that paw
# is the one nearest the camera, so the weapon never hides behind the body. The game mirrors it for the left.
AIM = 1.0
HAND = "arm.L"
GRIP = (-0.44, -0.1, 0.6)
WSCALE = 1.35
ANIM = "swing"

def weapon(build, kind):
    global ANIM
    ANIM = kind
    n0 = len(PARTS)
    build()
    bpy.context.view_layer.update()
    rot = (math.pi - AIM, 0, 0) if kind == "shoot" else (-0.3, -0.35, 0)   # swing: carried over the shoulder
    M = Matrix.Translation(GRIP) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Scale(WSCALE, 4)
    for i in range(n0, len(PARTS)):
        o, _ = PARTS[i]
        o.matrix_world = M @ o.matrix_world
        PARTS[i] = (o, HAND)

def rod(z0, z1, r, mat, line=0.015, ring=12):
    return tube([(0, 0, z0), (0, 0, z1)], lambda u: r, mat, line=line, n=6, ring=ring)

WOOD, WOOD_DK = "#a8703c", "#7a4e26"
METAL = ("#c9ced6", "#8d939e", "#f4f6fa")
GOLDC = ("#f5c84c", "#cc9a24", "#fff0a8")

def w_blaster():      # Tabby: long dart blaster with a scope
    pink, dk, gem = toon("#f58fb8", "#d8638f", "#ffc2d8"), toon("#c95a86", "#a03f68"), toon("#5fc24a", "#3f9a2e", "#b6f29c")
    blob((0, 0.0, 0.02), (0.07, 0.09, 0.16), dk, line=0.018)                         # body
    rod(0.0, 0.52, 0.038, pink, ring=16)                                             # barrel
    for z in (0.2, 0.44):
        torus((0, 0, z), 0.042, 0.014, (1, 1, 1), toon(*GOLDC), line=0.01)
    rod(-0.02, 0.2, 0.03, gem, ring=12).location.y += 0.1                            # scope on top
    tube([(0, -0.02, -0.02), (0, -0.14, -0.1)], lambda u: 0.035, dk, line=0.015, n=6)  # grip
    blob((0, 0, 0.55), (0.03, 0.03, 0.04), toon(*GOLDC), line=0.01, seg=12)         # dart tip

def w_needle():       # Yarn: knitting-needle wand with a pom-pom and a looped strand
    pink = toon("#f58fb8", "#d8638f", "#ffc2d8")
    rod(-0.12, 0.42, 0.022, toon("#e8e2f0", "#b8b0c8"))
    blob((0, 0, -0.13), (0.05, 0.05, 0.05), pink, line=0.012, seg=16)
    blob((0, 0, 0.47), (0.08, 0.08, 0.08), pink, line=0.015, seg=20)
    tube([(0, 0, 0.3), (0.06, 0.04, 0.36), (0, 0.06, 0.4), (-0.06, 0.03, 0.44)], lambda u: 0.012, pink, line=0.008, n=16, ring=8)

def w_wand():         # Witch: dark wand topped with a glowing orb in a gold claw
    rod(-0.1, 0.36, 0.025, toon("#4a3040", "#2e1c28"))
    torus((0, 0, 0.37), 0.045, 0.015, (1, 1, 1), toon(*GOLDC), line=0.01)
    blob((0, 0, 0.45), (0.08, 0.08, 0.08), flat("#9dff7a"), line=0.015, seg=24)
    blob((0, 0, 0.45), (0.11, 0.11, 0.11), flat("#d8ffc8"), line=0, seg=16).hide_render = True

def w_gloves():       # Brawler: red boxing gloves over both paws
    red, white = toon("#e0453a", "#ae2c24", "#ff9a8a"), toon("#ffffff", "#dcdcdc")
    for side in (-1, 1):
        b = side_bone("arm", side)
        g = blob((PAW[0] * side, PAW[1] - 0.02, PAW[2] - 0.02), (0.16, 0.17, 0.15), red, bone=b, seg=32)
        blob((PAW[0] * side * 0.97, PAW[1], PAW[2] + 0.1), (0.11, 0.11, 0.05), white, bone=b, line=0.015)
        blob(((PAW[0] - 0.08) * side, PAW[1] - 0.12, PAW[2] + 0.02), (0.06, 0.06, 0.07), red, bone=b, line=0.015)  # thumb

def w_crook():        # Shepherd: wooden crook with a hook
    wood = toon(WOOD, WOOD_DK)
    tube([(0, 0, -0.35), (0, 0, 0.75), (0, -0.04, 0.88), (0, -0.14, 0.92), (0, -0.22, 0.86), (0, -0.22, 0.78)],
         lambda u: 0.032, wood, n=40, ring=12)
    torus((0, 0, 0.1), 0.04, 0.015, (1, 1, 1), toon("#3f9ad8", "#2a72aa"), line=0.01)

def w_hammer():       # Bulldog: sledgehammer
    rod(-0.15, 0.5, 0.035, toon(WOOD, WOOD_DK))
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.11, depth=0.32, location=(0, 0, 0.58), rotation=(math.pi / 2, 0, 0))
    finish(bpy.context.object, toon(*METAL), "spine", 0.02)
    for y in (-0.15, 0.15):
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.12, depth=0.04, location=(0, y, 0.58), rotation=(math.pi / 2, 0, 0))
        finish(bpy.context.object, toon("#7a828e", "#5a606a"), "spine", 0.015)

def w_megaphone():    # Beagle: red-and-white megaphone (shoots the woofs)
    red, white = toon("#e0453a", "#ae2c24"), toon("#ffffff", "#dcdcdc")
    cone((0, 0, 0.22), (0, 0, 0), 0.06, 0.36, white, verts=28, r2=0.17)
    torus((0, 0, 0.4), 0.17, 0.025, (1, 1, 1), red, line=0.012)
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.15, depth=0.01, location=(0, 0, 0.395))
    finish(bpy.context.object, flat("#3a2a22"), "spine", 0)
    rod(-0.04, 0.06, 0.06, red)
    tube([(0, -0.02, 0.02), (0, -0.14, -0.06)], lambda u: 0.035, red, line=0.015, n=6)

def w_launcher():     # Retriever: ball-launcher stick with a tennis ball in the cup
    rod(-0.12, 0.55, 0.026, toon("#3f9ad8", "#2a72aa"))
    blob((0, -0.03, 0.62), (0.1, 0.07, 0.1), toon("#f5c443", "#d09a20"), line=0.015, cut=lambda x, y, z: y < -0.2)
    ball = blob((0, -0.06, 0.63), (0.085, 0.085, 0.085), toon("#d8f04a", "#aac424"), line=0.015, seg=24)
    stroke([(-0.07, -0.1, 0.6), (0, -0.15, 0.66), (0.07, -0.1, 0.6)], 0.014, flat("#ffffff"), ball, profile="even", off=0.004)

def w_pickaxe():      # Terrier: miner's pickaxe
    rod(-0.15, 0.52, 0.03, toon(WOOD, WOOD_DK))
    tube([(0, -0.3, 0.44), (0, -0.15, 0.53), (0, 0, 0.56), (0, 0.15, 0.53), (0, 0.3, 0.44)],
         lambda u: 0.05 * (math.sin(math.pi * u) ** 0.6) + 0.006, toon(*METAL), n=28, ring=14)

def lantern():        # Lamp: the lantern moves to the attacking paw and is raised toward the target
    frame = toon("#5a4a3a", "#3a2e24")
    torus((0, 0, -0.06), 0.07, 0.014, (1, 1, 1), frame, line=0.008, rot=(math.pi / 2, 0, 0))
    cone((0, 0, 0.06), (0, 0, 0), 0.14, 0.1, frame, line=0.015, r2=0.04, verts=6).rotation_euler.x = math.pi
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.105, depth=0.28, location=(0, 0, 0.24))
    finish(bpy.context.object, flat("#ffe27a"), "spine", 0.015, smooth=False)
    blob((0, 0.0, 0.24), (0.05, 0.05, 0.08), flat("#fff8d8"), line=0, seg=12)
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.125, depth=0.05, location=(0, 0, 0.4))
    finish(bpy.context.object, frame, "spine", 0.015, smooth=False)

WEAPONS = {"tabby": (w_blaster, "shoot"), "yarn": (w_needle, "shoot"), "brawler": (w_gloves, "swing"),
           "witch": (w_wand, "shoot"), "lamp": (lantern, "shoot"), "shepherd": (w_crook, "swing"),
           "bulldog": (w_hammer, "swing"), "beagle": (w_megaphone, "shoot"), "retriever": (w_launcher, "swing"),
           "terrier": (w_pickaxe, "swing")}

SPECS = {"tabby": tabby, "yarn": yarn, "brawler": brawler, "witch": witch, "lamp": lamp,
         "shepherd": shepherd, "bulldog": bulldog, "beagle": beagle, "retriever": retriever, "terrier": terrier}
SPECS[PET]()
if PET == "brawler":     # gloves sit on both paws, not in the weapon frame
    w_gloves()
else:
    weapon(*WEAPONS[PET])

# ---------- rig ----------
bpy.ops.object.armature_add(location=(0, 0, 0))
rig = bpy.context.object
rig.name = "Rig"
bpy.ops.object.mode_set(mode="EDIT")
eb = rig.data.edit_bones
root = eb[0]
root.name = "root"
root.head, root.tail = (0, 0, 0), (0, 0, 0.3)
spine = eb.new("spine")
spine.head, spine.tail, spine.parent = (0, 0, 0.5), (0, 0, 1.2), root
for side, s in ((-1, "L"), (1, "R")):
    a = eb.new("arm." + s)
    a.head, a.tail, a.parent = (SHOULDER[0] * side, SHOULDER[1], SHOULDER[2]), (PAW[0] * side, PAW[1], PAW[2]), spine
    l = eb.new("leg." + s)
    l.head, l.tail, l.parent = (HIP[0] * side, HIP[1], HIP[2]), (0.17 * side, -0.04, 0.1), root
bpy.ops.object.mode_set(mode="OBJECT")
bpy.context.view_layer.update()
for o, bone in PARTS:
    mw = o.matrix_world.copy()
    o.parent = rig
    o.parent_type = "BONE"
    o.parent_bone = bone
    o.matrix_world = mw

# ---------- attack: wind up, swipe toward the target, recover (12 frames) ----------
pose = rig.pose.bones
for b in pose:
    b.rotation_mode = "XYZ"
def key(bone, frame, rot=None, loc=None, scale=None):
    pb = pose[bone]
    if rot is not None:
        pb.rotation_euler = rot
        pb.keyframe_insert("rotation_euler", frame=frame)
    if loc is not None:
        pb.location = loc
        pb.keyframe_insert("location", frame=frame)
    if scale is not None:
        pb.scale = scale
        pb.keyframe_insert("scale", frame=frame)

WARM, OARM = HAND, ("arm.R" if HAND == "arm.L" else "arm.L")
MZ = -1 if HAND == "arm.L" else 1          # keys are authored for a right-handed swing; mirror for the left
def key_arm(bone, f, r):
    key(bone, f, rot=(r[0], r[1] * MZ, r[2] * MZ))
if ANIM == "shoot":
    # raise the weapon to point at the target, fire with a recoil kick, lower it again
    for f, r in {1: (0, 0, 0), 3: (-AIM - 0.1, 0, 0.12), 4: (-AIM, 0, 0.12), 5: (-AIM + 0.25, 0, 0.12),
                 7: (-AIM, 0, 0.12), 9: (-AIM, 0, 0.12), 12: (0, 0, 0)}.items():
        key_arm(WARM, f, r)
    for f, r in {1: (0, 0, 0), 4: (-0.15, 0, 0), 12: (0, 0, 0)}.items():
        key_arm(OARM, f, r)
    for f, r in {1: (0, 0, 0), 3: (-0.05, 0, -0.08), 5: (0.08, 0, -0.06), 8: (-0.02, 0, -0.04), 12: (0, 0, 0)}.items():
        key("spine", f, rot=(r[0], r[1], r[2] * MZ))
    for f, (s, z) in {1: (1.0, 0), 4: (1.02, 0), 5: (0.96, 0), 7: (1.0, 0), 12: (1.0, 0)}.items():
        key("root", f, loc=(0, 0, z), scale=(1 / s ** 0.5, 1 / s ** 0.5, s))
else:
    # wind up, swing through toward the target, recover
    for f, r in {1: (0, 0, 0), 4: (0.9, 0, -1.2), 6: (-1.7, 0, 0.5), 8: (-1.3, 0, 0.35), 12: (0, 0, 0)}.items():
        key_arm(WARM, f, r)
    for f, r in {1: (0, 0, 0), 4: (-0.25, 0, 0), 6: (0.35, 0, 0), 12: (0, 0, 0)}.items():
        key_arm(OARM, f, r)
    for f, r in {1: (0, 0, 0), 4: (0.06, 0, 0.12), 6: (-0.12, 0, -0.18), 9: (-0.05, 0, -0.05), 12: (0, 0, 0)}.items():
        key("spine", f, rot=(r[0], r[1], r[2] * MZ))
    for f, (s, z) in {1: (1.0, 0), 4: (0.95, 0), 6: (1.05, 0.04), 8: (0.98, 0), 12: (1.0, 0)}.items():
        key("root", f, loc=(0, 0, z), scale=(1 / s ** 0.5, 1 / s ** 0.5, s))
    for f, r in {1: (0, 0, 0), 6: (-0.25, 0, 0), 10: (0, 0, 0)}.items():
        key("leg.L" if HAND == "arm.L" else "leg.R", f, rot=r)

# ---------- light, camera, render ----------
bpy.ops.object.light_add(type="SUN")
sun = bpy.context.object
sun.data.energy = 3.0
sun.data.use_shadow = False  # cel bands come from the light angle only; soft shadows would blur them
sun.rotation_euler = (math.radians(50), math.radians(10), math.radians(35))

bpy.ops.object.camera_add(location=(0, -6.5, 5.4))
cam = bpy.context.object
cam.data.type = "ORTHO"
cam.data.ortho_scale = 2.8
bpy.ops.object.empty_add(location=(0, 0, 1.22))
track = cam.constraints.new("TRACK_TO")  # three-quarter top-down, like the game view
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
scene.frame_start, scene.frame_end = 1, 12
if os.environ.get("PD_STILL"):   # PD_STILL=1 renders the idle frame; PD_STILL=6 renders frame 6
    scene.frame_start = scene.frame_end = int(os.environ["PD_STILL"])
# Pets turn to face whatever they attack. Render the attack once per yaw: 0 = facing the camera (target below
# on screen), 90 = facing screen-right, 180 = back to the camera. The game mirrors these for targets on the left.
DIRS = [int(d) for d in os.environ.get("PD_DIRS", "0,45,90,135,180").split(",")]
for deg in DIRS:
    rig.rotation_euler = (0, 0, math.radians(deg))
    scene.render.filepath = os.path.join(OUT, f"d{deg}", f"{PET}_attack_")
    bpy.ops.render.render(animation=True)
rig.rotation_euler = (0, 0, 0)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f"{PET}_celshade.blend"))
print("RENDERED", OUT)
