"""Pest body builders for Pet Defense's cel-shaded 3D renders (used by petdefense-pests3d.py).

Pests share the pets' look: chibi heads, big glossy eyes, toon shading and ink outlines. Four body plans:

  quad(c)     four legs, body along y, head at -y: every rodent and lizard. Bones: spine, leg.FL/FR/BL/BR, tail.
  hexapod(c)  six legs in two alternating tripods: ant, beetle, roach, termite. Bones: spine, legA.*, legB.*.
  flyer(c)    hovering insect with flapping wings: moth, wasp, hive queen. Bones: spine, wing.L/R, legA.

Only pets stand upright. Pests walk on all fours (or six); flyers hover with their legs tucked.

Every model faces -y (toward the camera at yaw 0), stands on z = 0 and is built in the same units as the pets
(head about 1.3 wide), so one camera frames them all. Each builder records the bones it uses in BONES as
name -> (head, tail, parent); the main script builds only those. Parts default to the "spine" bone.

A spec is a function that calls one builder with a colour dict and then adds its own costume parts with the
shared kit (blob, cone, tube, stroke, ...). Builders return a dict of the parts a spec decorates.
"""
import math
from petdefense_cel import *  # noqa: F401,F403

BONES = {}
INFO = {"plan": "quad", "fly": False}

def bone(name, head, tail, parent="root"):
    BONES[name] = (tuple(head), tuple(tail), parent)

# ---------- shapes ----------
def pear(x, y, z):
    k = 1 + 0.22 * -z
    return x * k, y * k * 0.96, z

def taper(x, y, z):
    k = 1 - 0.22 * z            # thicker toward z = -1 (paws, feet)
    return x * k, y * k, z

def sole(x, y, z):
    if z < 0:
        z *= 0.55
    if y < 0:
        y *= 1.15
    return x, y, z

def round_head(x, y, z):
    # soft chibi head: slightly flat crown and face, full cheeks
    if z > 0:
        z *= 0.92
    x *= 1 + 0.06 * gauss(z, -0.25, 0.35)
    if y < 0:
        y *= 0.9
    return x, y, z

def snout_head(x, y, z):
    # lizard head: wide mouth line, rounder brow
    if z < 0:
        z *= 0.85
    if y < 0:
        y *= 1.05
    return x * (1 + 0.05 * gauss(z, -0.1, 0.3)), y, z

def dome(x, y, z):
    if z < 0:
        z *= 0.45            # flat underside
    return x, y, z

def center(o):
    """World-space bounding-box centre (blob() bakes transforms, so o.location is always 0)."""
    from mathutils import Vector
    return sum((o.matrix_world @ Vector(b) for b in o.bound_box), Vector()) / 8

def half(o):
    return o.dimensions / 2

# ---------- face ----------
def eyes(head, c, x=0.24, z=None, y=None, size=1.0, iris="#6b3f22"):
    """Big glossy chibi eyes laid on the head: ink rim, iris, pupil and two highlights.
    z is absolute (default: head centre); y defaults to just in front of the face (they are wrapped on anyway)."""
    hc, hh = center(head), half(head)
    ez = z if z is not None else hc.z
    y = y if y is not None else hc.y - hh.y * 0.9
    s = size
    ink = flat(c.get("eye_ink", "#2a1a10"))
    irm = toon(c.get("iris", iris), c.get("iris_dark"))
    def eye(side):
        ex = x * side
        blob((ex, y, ez), (0.15 * s, 0.05, 0.18 * s), ink, line=0, seg=32, wrap=(head, 0.012))
        blob((ex, y - 0.01, ez - 0.01 * s), (0.125 * s, 0.04, 0.155 * s), irm, line=0, seg=32, wrap=(head, 0.02))
        blob((ex, y - 0.02, ez - 0.02 * s), (0.07 * s, 0.03, 0.09 * s), flat("#1a0f08"), line=0, seg=20, wrap=(head, 0.027))
        blob((ex + 0.045 * s * side, y - 0.03, ez + 0.06 * s), (0.045 * s, 0.02, 0.05 * s), flat("#ffffff"), line=0, seg=16, wrap=(head, 0.034))
        blob((ex - 0.04 * s * side, y - 0.03, ez - 0.07 * s), (0.022 * s, 0.015, 0.022 * s), flat("#ffffff"), line=0, seg=12, wrap=(head, 0.034))
    mirror(eye)

def smile(head, z, w=0.08, color="#5a2a1a", open_=False, y=None):
    """A small "w" or open smile drawn on the face."""
    y = y if y is not None else center(head).y - half(head).y * 1.05
    if open_:
        blob((0, y, z - 0.02), (w, 0.04, w * 0.7), toon("#c04a4a", "#8e2a2a"), line=0, wrap=(head, 0.012),
             cut=lambda x, yy, zz: zz > 0.2)
        blob((0, y, z - 0.045), (w * 0.6, 0.03, w * 0.35), toon("#ff8f9a"), line=0, wrap=(head, 0.018))
    stroke([(-w, y, z + 0.015), (-w / 2, y, z - 0.02), (0, y, z), (w / 2, y, z - 0.02), (w, y, z + 0.015)], 0.022,
           flat(color), head, profile="even", off=0.02)

def rodent_muzzle(head, color, nose="#ff8fa8", z=None, size=1.0, teeth=False):
    """Two puffy cheek lobes under a little round nose, rodent style."""
    hc, hh = center(head), half(head)
    mz = z if z is not None else hc.z - hh.z * 0.32
    fy = hc.y - hh.y * 0.86
    m = toon(color)
    mirror(lambda s: blob((0.075 * s * size, fy, mz), (0.12 * size, 0.1 * size, 0.085 * size), m, line=0.012))
    blob((0, fy - 0.07 * size, mz + 0.07 * size), (0.055 * size, 0.045, 0.042 * size), toon(nose), line=0.012, seg=16)
    if teeth:
        blob((0, fy - 0.02, mz - 0.085 * size), (0.05 * size, 0.03, 0.05 * size), toon("#ffffff", "#e0dcd6"), line=0.012, seg=16)
    return mz

def blush(head, z, x=0.36, y=None):
    y = y if y is not None else center(head).y - half(head).y * 0.8
    mirror(lambda s: blob((x * s, y, z), (0.08, 0.03, 0.045), toon("#ff9fb8"), line=0, seg=12, wrap=(head, 0.01)))

# ---------- body plans ----------
def tail(pts, r, mats, band=None, taper_to=0.35):
    """Tail tube on the tail bone, from the rump outward (+y)."""
    radius = r if callable(r) else (lambda u: r * (1 - (1 - taper_to) * u))
    tube(pts, radius, mats, bone="tail", band=band)
    bone("tail", pts[0], pts[min(2, len(pts) - 1)], "root")

def quad(c):
    """Four-legged pest (rodents, lizards): body along y, chibi head at -y, legs in diagonal pairs.
    c: fur, belly, (paw, head_fur), body (half extents x, y, z), body_z, head_scale, head_shape, neck (how far the
    head sits in front of the body), splay (foot spread), leg_r, tail pts, tail_r."""
    INFO["plan"] = "quad"
    fur = toon(c["fur"], c.get("fur_shade"), c.get("fur_rim"))
    belly = toon(c["belly"], c.get("belly_shade"))
    limb_m = toon(c["limb"], c.get("limb_shade")) if c.get("limb") else fur
    paw_m = toon(c["paw"], c.get("paw_shade")) if c.get("paw") else limb_m
    W, L, H = c.get("body", (0.32, 0.42, 0.28))
    bz = c.get("body_z", 0.42)
    body = blob((0, 0.08, bz), (W, L, H), fur, seg=56, shape=c.get("body_shape"))
    if c.get("belly_patch", True):
        blob((0, -0.1, bz - H * 0.35), (W * 0.75, L * 0.8, H * 0.6), belly, line=0, wrap=(body, 0.004))
    hs = c.get("head_scale", (0.5, 0.46, 0.44))
    hy = 0.08 - L - hs[1] * 0.35 + c.get("neck", 0.0)
    hz = c.get("head_z", bz + H * 0.9 + hs[2] * 0.45)
    head = blob((0, hy, hz), hs, toon(c["head_fur"], c.get("head_shade")) if c.get("head_fur") else fur, seg=72,
                shape=c.get("head_shape", round_head))
    splay, lr = c.get("splay", 0.06), c.get("leg_r", 0.08)
    def leg(side, front):
        b = "leg." + ("F" if front else "B") + ("L" if side < 0 else "R")
        y = 0.08 + (-L * 0.58 if front else L * 0.58)
        hip = (W * 0.62 * side, y, bz - H * 0.2)
        foot = ((W * 0.62 + splay) * side, y - 0.03, 0.06)
        mid = [(hip[i] + foot[i]) / 2 for i in range(3)]
        blob(mid, (lr, lr * 1.05, max(0.06, (hip[2] - foot[2]) / 2 + 0.04)), limb_m, bone=b, shape=taper,
             rot=(0, -math.atan2(splay, hip[2]) * side, 0))
        blob(foot, (lr * 1.25, lr * 1.6, 0.06), paw_m, bone=b, shape=sole)
        bone(b, hip, foot, "root")
    for front in (True, False):
        mirror(lambda s: leg(s, front))
    bone("spine", (0, L * 0.3, bz), (0, hy, hz), "root")
    if c.get("tail"):
        tail(c["tail"], c.get("tail_r", 0.05), c.get("tail_mats") or [toon(c.get("tail_color", c["fur"]), c.get("tail_shade"))],
             band=c.get("tail_band"), taper_to=c.get("tail_taper", 0.35))
    return {"fur": fur, "belly": belly, "head": head, "body": body, "limb": limb_m, "paw": paw_m}

def hexapod(c):
    """Six-legged insect walking flat: body segments along y (head at -y), legs in two alternating tripods.
    c: fur, belly, limb, segments = [(y, (sx, sy, sz), z, material key 'fur'|'belly'|colour, shape)], head (y, z,
    scale), leg_y (three leg root y's on the thorax), leg_x, leg_reach, leg_r.
    Each leg gets its own bone legA.<i><L|R> / legB.<i><L|R> (tripod A or B) hanging down from its hip, so the walk
    can yaw every foot forward/back about its own hip and lift it during the swing."""
    INFO["plan"] = "hexapod"
    fur = toon(c["fur"], c.get("fur_shade"), c.get("fur_rim"))
    belly = toon(c["belly"], c.get("belly_shade"))
    leg_m = toon(c.get("limb", "#2a2440"), c.get("limb_shade"))
    mats = {"fur": fur, "belly": belly}
    parts = []
    for y, sc, z, m, shp in c.get("segments", [(0.1, (0.55, 0.6, 0.45), 0.42, "fur", dome)]):
        parts.append(blob((0, y, z), sc, mats.get(m) or toon(m), seg=56, shape=shp))
    hy, hz, hs = c.get("head", (-0.55, 0.62, (0.42, 0.38, 0.38)))
    head = blob((0, hy, hz), hs, mats.get(c.get("head_mat", "belly")) or toon(c["head_mat"]), seg=64,
                shape=c.get("head_shape", round_head))
    lx, reach, lr = c.get("leg_x", 0.3), c.get("leg_reach", 0.5), c.get("leg_r", 0.045)
    lz = c.get("leg_z", 0.32)
    for i, y in enumerate(c.get("leg_y", (-0.22, 0.05, 0.3))):
        for side in (-1, 1):
            grp = "legA" if (i + (side > 0)) % 2 == 0 else "legB"
            fan = (i - 1) * 0.18                              # front legs reach forward, back legs back
            root_ = (lx * side, y, lz)
            knee = ((lx + reach * 0.6) * side, y + fan * 0.6, lz + 0.12)
            foot = ((lx + reach) * side, y + fan, 0.03)
            b = f"{grp}.{i}{'L' if side < 0 else 'R'}"     # one bone per leg, hanging straight down from its hip
            tube([root_, knee, foot], lambda u: lr * (1 - 0.35 * u), [leg_m], bone=b, n=14, ring=10, line=0.018)
            blob(foot, (lr * 1.3, lr * 1.5, lr), leg_m, bone=b, line=0.015, seg=16)
            bone(b, root_, (root_[0], root_[1], 0.0), "root")
    bone("spine", (0, 0.3, lz), (0, hy, hz), "root")
    return {"fur": fur, "belly": belly, "head": head, "body": parts[0], "segments": parts, "limb": leg_m}

def flyer(c):
    """Hovering insect: upright body, big head, four translucent-look wings on wing.L/R that flap.
    c: fur, belly, head_fur, body_scale, body_z, head_scale, head_z, wing colours, wings = [(half width, half height, tilt,
    root z)], wing_sweep (radians back), wing_root (y, z of the flap hinge). Returns "wings" = [(obj, bone, side)]."""
    INFO["plan"] = "flyer"
    INFO["fly"] = True
    fur = toon(c["fur"], c.get("fur_shade"), c.get("fur_rim"))
    belly = toon(c["belly"], c.get("belly_shade"))
    bs = c.get("body_scale", (0.3, 0.3, 0.4))
    bz = c.get("body_z", 0.72)                 # raise the whole flyer (bigger bosses) without moving the hover line
    dz = bz - 0.72
    body = blob((0, 0.05, bz), bs, fur, shape=c.get("body_shape"))
    hs = c.get("head_scale", (0.56, 0.5, 0.48))
    head = blob((0, 0, c.get("head_z", 1.42)), hs, toon(c.get("head_fur", c["fur"]), c.get("head_shade")), seg=72,
                shape=c.get("head_shape", round_head))
    wm = toon(c.get("wing", "#d8ecff"), c.get("wing_shade", "#b4d0ee"), c.get("wing_rim"))
    vein = c.get("wing_edge")
    sweep = c.get("wing_sweep", 0.4)           # wings angle back (+y) so they still read from the side
    wy, wz = c.get("wing_root", (0.22, 0.95))
    wings = []
    def wing(side):
        b = "wing." + ("L" if side < 0 else "R")
        for (sx, sz, rz, z0) in c.get("wings", ((0.38, 0.28, 0.5, 1.05), (0.28, 0.2, -0.35, 0.78))):
            out = 0.22 + sx * 0.92
            w = blob((out * math.cos(sweep) * side, wy + out * math.sin(sweep), z0 + sz * 0.4 * (1 if rz > 0 else -1)),
                     (sx, 0.025, sz), wm, bone=b, rot=(0, -rz * side, sweep * side), line=0.02)
            wings.append((w, b, side))
            if vein:
                tip = 0.22 + sx * 1.5
                stroke([(0.25 * math.cos(sweep) * side, wy - 0.02 + 0.25 * math.sin(sweep), z0),
                        (tip * math.cos(sweep) * side, wy - 0.02 + tip * math.sin(sweep), z0 + sz * 0.9 * (1 if rz > 0 else -1))],
                       0.02, flat(vein), w, bone=b, profile="taper", off=0.01)
        bone(b, (0.2 * side, wy, wz), (0.9 * side, wy, wz), "spine")
    mirror(wing)
    leg_m = toon(c.get("limb", "#3a2a22"), c.get("limb_shade"))
    k = c.get("leg_spread", 1.0)
    for side in (-1, 1):
        for y in (-0.08, 0.12):
            tube([(0.14 * k * side, y, 0.5 + dz), (0.24 * k * side, y - 0.04, 0.32 + dz), (0.22 * k * side, y - 0.08, 0.18 + dz)],
                 lambda u: 0.035 - 0.01 * u, [leg_m], bone="legA", n=10, ring=8)
    bone("legA", (0, 0, 0.55 + dz), (0, 0, 0.15 + dz), "spine")
    bone("spine", (0, 0, 0.4 + dz), (0, 0, 1.2 + dz), "root")
    return {"fur": fur, "belly": belly, "head": head, "body": body, "limb": leg_m, "wings": wings}

# ---------- shared bits ----------
def round_ears(head, color, inner, size=1.0, x=0.44, z=None, tilt=0.35):
    """Mouse ears: big flattened discs with a pink inner, on the upper sides of the head."""
    ez = (z if z is not None else center(head).z + half(head).z * 0.75)
    def ear(side):
        rot = (math.pi / 2 - 0.15, 0, -tilt * side)
        blob((x * side, 0.02, ez), (0.27 * size, 0.27 * size, 0.06), toon(color), rot=rot, line=0.028, seg=40)
        blob((x * side, -0.035, ez - 0.01), (0.19 * size, 0.19 * size, 0.03), toon(inner), rot=rot, line=0, seg=32)
    mirror(ear)

def antennae(head, color, tip, length=0.5, spread=0.22, z=None, tip_r=0.07, bend=0.15):
    hz = z if z is not None else center(head).z + half(head).z * 0.8
    def ant(side):
        pts = [(spread * side, -0.05, hz), ((spread + 0.08) * side, -0.12, hz + length * 0.55),
               ((spread + 0.12 + bend) * side, -0.08, hz + length)]
        tube(pts, lambda u: 0.022, [toon(color)], n=14, ring=8, line=0.015)
        blob(pts[-1], (tip_r, tip_r, tip_r), toon(tip), line=0.018, seg=24)
    mirror(ant)

def crown(z, r=0.22, color="#ffcf3f", shade="#c9921a", gem="#e0344a", points=5, h=0.16):
    m = toon(color, shade)
    torus((0, 0, z), r, 0.04, (1, 1, 0.9), m, line=0.018)
    for i in range(points):
        a = 2 * math.pi * i / points - math.pi / 2
        cone((r * math.cos(a), r * math.sin(a), z + h * 0.6), (0, 0, 0), 0.07, h, m, verts=12, line=0.015)
        blob((r * math.cos(a), r * math.sin(a), z + h * 1.15), (0.03, 0.03, 0.03), m, line=0.012, seg=12)
    blob((0, -r - 0.02, z + 0.02), (0.05, 0.025, 0.05), toon(gem), line=0.012, seg=16)
