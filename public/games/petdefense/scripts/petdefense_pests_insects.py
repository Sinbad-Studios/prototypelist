"""Insect pest specs, matched to pest-ant/beetle/moth/wasp.png (roach, termite and the Hive Queen boss have no
sprite). Ant, beetle, roach and termite walk flat on six legs (hexapod); moth, wasp and the Hive Queen hover with
flapping wings (flyer)."""
from petdefense_pestkit import *  # noqa: F401,F403
import math
from mathutils import Vector

def ant():
    # pest-ant.png: glossy red ant, white lower face, big dark eyes, black antennae with teal ball tips
    c = {"fur": "#e0342e", "fur_shade": "#ad2022", "fur_rim": "#ff7a6a", "belly": "#fff4ee", "belly_shade": "#e6d6d0",
         "limb": "#b5232a", "limb_shade": "#7e161e", "iris": "#2a1a1e", "head_mat": "fur",
         "segments": [(0.02, (0.2, 0.22, 0.17), 0.36, "fur", None),          # thorax
                      (0.46, (0.33, 0.38, 0.29), 0.4, "fur", None)],         # gaster
         "head": (-0.4, 0.6, (0.46, 0.4, 0.42)),
         "leg_y": (-0.1, 0.03, 0.16), "leg_x": 0.13, "leg_reach": 0.42, "leg_z": 0.36, "leg_r": 0.04}
    P = hexapod(c)
    head = P["head"]
    hc, hh = center(head), half(head)
    # white lower face (muzzle patch) like the sprite
    blob((0, hc.y - hh.y * 0.55, hc.z - hh.z * 0.42), (0.38, 0.3, 0.27), P["belly"], line=0, wrap=(head, 0.006))
    eyes(head, c, x=0.19, z=hc.z + 0.06, size=1.05)
    smile(head, hc.z - hh.z * 0.45, w=0.06)
    blush(head, hc.z - hh.z * 0.28, x=0.3)
    antennae(head, "#2a1a22", "#5fb8a4", length=0.5, spread=0.16, tip_r=0.08)

def beetle():
    # pest-beetle.png: glossy blue dome shell with a centre seam, white face peeking out under the shell's brim,
    # huge amber eyes, navy antennae with ball tips, short blue legs
    c = {"fur": "#3f7fd0", "fur_shade": "#24539a", "fur_rim": "#9cc8ff", "belly": "#f6f3f6", "belly_shade": "#d9d3de",
         "limb": "#3a74c4", "limb_shade": "#244e8e", "iris": "#e08a1e", "iris_dark": "#a85a10",
         "segments": [(0.12, (0.58, 0.64, 0.5), 0.34, "fur", dome)],
         "head": (-0.42, 0.44, (0.44, 0.34, 0.36)),
         "leg_y": (-0.25, 0.08, 0.38), "leg_x": 0.4, "leg_reach": 0.26, "leg_z": 0.28, "leg_r": 0.05}
    P = hexapod(c)
    head, shell = P["head"], P["body"]
    hc, hh = center(head), half(head)
    # pronotum: a blue helmet over the top of the head, so the face peeks out under the shell's brim
    blob((0, hc.y + 0.08, hc.z + hh.z * 0.55), (hh.x * 1.07, hh.y * 0.96, hh.z * 0.66), P["fur"], seg=56, shape=dome)
    sc_, sh = center(shell), half(shell)
    stroke([(0, sc_.y - sh.y * 0.75, sc_.z + 0.2), (0, sc_.y - sh.y * 0.2, sc_.z + sh.z), (0, sc_.y + sh.y * 0.5, sc_.z + sh.z * 0.8),
            (0, sc_.y + sh.y, sc_.z)], 0.035, flat("#1c3a72"), shell, profile="even", off=0.008)
    eyes(head, c, x=0.2, z=hc.z - 0.01, size=1.3)
    smile(head, hc.z - hh.z * 0.68, w=0.07, open_=True)
    blush(head, hc.z - hh.z * 0.45, x=0.33)
    antennae(head, "#1c2a52", "#1c2a52", length=0.4, spread=0.18, z=hc.z + hh.z * 1.0, tip_r=0.06)

def roach():
    # cockroach (no sprite): long glossy chestnut oval, pale-rimmed shield behind the head, split wing covers,
    # very long swept antennae
    c = {"fur": "#7a3a1c", "fur_shade": "#552612", "fur_rim": "#e4a070", "belly": "#d9a35c", "belly_shade": "#b07e3e",
         "limb": "#5a2c16", "limb_shade": "#3c1c0c", "iris": "#3a1e10", "head_mat": "#a8602c",
         "segments": [(0.28, (0.44, 0.6, 0.3), 0.3, "fur", dome),             # wing covers
                      (-0.2, (0.4, 0.24, 0.24), 0.36, "belly", dome)],        # pronotum shield
         "head": (-0.48, 0.44, (0.38, 0.32, 0.34)),
         "leg_y": (-0.18, 0.1, 0.36), "leg_x": 0.32, "leg_reach": 0.4, "leg_z": 0.26, "leg_r": 0.038}
    P = hexapod(c)
    head, wings, shield = P["head"], P["segments"][0], P["segments"][1]
    hc, hh = center(head), half(head)
    # dark saddle on the shield, seam between the wing covers
    blob((0, center(shield).y + 0.02, center(shield).z + 0.05), (0.24, 0.16, 0.2), toon("#6a3418", "#4a220e"), line=0,
         wrap=(shield, 0.005))
    wc, wh = center(wings), half(wings)
    stroke([(0, wc.y - wh.y * 0.6, wc.z + wh.z), (0, wc.y, wc.z + wh.z), (0, wc.y + wh.y, wc.z)], 0.03, flat("#2e140a"),
           wings, profile="even", off=0.008)
    eyes(head, c, x=0.17, z=hc.z + 0.04, size=1.0)
    smile(head, hc.z - hh.z * 0.55, w=0.06)
    blush(head, hc.z - hh.z * 0.35, x=0.27)
    am = toon("#4a2210", "#2e140a")
    def feeler(side):
        x0, z0 = 0.12 * side, hc.z + hh.z * 0.75
        pts = [(x0, hc.y - 0.05, z0), (0.2 * side, hc.y - 0.18, z0 + 0.38), (0.45 * side, hc.y + 0.02, z0 + 0.62),
               (0.72 * side, hc.y + 0.45, z0 + 0.5)]
        tube(pts, lambda u: 0.022 - 0.01 * u, [am], n=24, ring=8, line=0.014)
    mirror(feeler)

def termite():
    # termite (no sprite): soft pale cream body with faint bands, big chestnut head and dark curved mandibles
    c = {"fur": "#f4e7c9", "fur_shade": "#d8c39a", "fur_rim": "#fff8ea", "belly": "#f4e7c9", "belly_shade": "#d8c39a",
         "limb": "#e8d4a8", "limb_shade": "#c4ab7e", "iris": "#2a160c", "head_mat": "#a5592a", "head_shade": "#7a3e1a",
         "segments": [(0.0, (0.22, 0.2, 0.18), 0.32, "fur", None),            # thorax
                      (0.42, (0.32, 0.4, 0.26), 0.32, "fur", None)],          # abdomen
         "head": (-0.38, 0.5, (0.46, 0.42, 0.4)),
         "leg_y": (-0.1, 0.03, 0.16), "leg_x": 0.15, "leg_reach": 0.4, "leg_z": 0.3, "leg_r": 0.04}
    P = hexapod(c)
    head, abd = P["head"], P["segments"][1]
    hc, hh = center(head), half(head)
    ac, ah = center(abd), half(abd)
    band = flat("#ddc595")
    for k in (-0.3, 0.1, 0.5):
        y = ac.y + ah.y * k
        stroke([(-ah.x, y, ac.z), (0, y, ac.z + ah.z), (ah.x, y, ac.z)], 0.04, band, abd, profile="lens", off=0.006)
    eyes(head, c, x=0.19, z=hc.z + 0.05, size=1.0)
    blush(head, hc.z - hh.z * 0.3, x=0.3)
    mm = toon("#4a2414", "#2e140a", "#a8603a")
    def mandible(side):
        pts = [(0.17 * side, hc.y - hh.y * 0.75, hc.z - hh.z * 0.45), (0.2 * side, hc.y - hh.y - 0.1, hc.z - hh.z * 0.42),
               (0.03 * side, hc.y - hh.y - 0.18, hc.z - hh.z * 0.4)]
        tube(pts, lambda u: 0.05 * (1 - 0.7 * u), [mm], n=16, ring=10, line=0.016)
    mirror(mandible)
    antennae(head, "#c9a26a", "#c9a26a", length=0.3, spread=0.2, tip_r=0.04, bend=0.1)

def wing_panels(P, color, frac=0.75, width=0.6):
    """Paint a contrasting inner panel on both faces of every wing (root -> past the middle)."""
    m = flat(color)
    for w, b, side in P["wings"]:
        wc, wh = center(w), half(w)
        root = Vector((0.24 * side, wc.y - (wc.x - 0.24 * side) * 0.4 * side, wc.z))
        tip = root + (wc - root) * (1 + frac)
        for dy in (-0.06, 0.06):
            pts = [root + Vector((0, dy, 0)), (root + tip) / 2 + Vector((0, dy, 0)), tip + Vector((0, dy, 0))]
            stroke([tuple(p) for p in pts], width * min(wh.x, wh.z), m, w, bone=b, off=0.004)

def moth():
    # pest-moth.png: round cream head, fuzzy brown body with gold flecks, big glittery gold wings with pale blue
    # inner panels, little feathery antennae
    c = {"fur": "#8a6446", "fur_shade": "#6a4a32", "belly": "#a37e5c", "head_fur": "#f1e4d0", "head_shade": "#d6c3a6",
         "iris": "#2a1a10", "limb": "#6a4a32", "body_scale": (0.3, 0.28, 0.4),
         "wing": "#dcbc7c", "wing_shade": "#b8955a", "wing_rim": "#fff0c4", "wing_edge": "#a07a40",
         "wings": ((0.52, 0.4, 0.45, 1.12), (0.4, 0.3, -0.4, 0.8))}
    P = flyer(c)
    head, body = P["head"], P["body"]
    wing_panels(P, "#c4e2f2")
    bc, bh = center(body), half(body)
    for (fx, fz) in ((-0.5, 0.3), (0.45, 0.1), (0.0, -0.25), (-0.3, -0.5), (0.35, -0.55), (0.1, 0.45)):
        blob((bc.x + bh.x * fx, bc.y - bh.y, bc.z + bh.z * fz), (0.035, 0.02, 0.035), flat("#f0d27a"), line=0, seg=12,
             wrap=(body, 0.006))
    hc, hh = center(head), half(head)
    eyes(head, c, x=0.2, z=hc.z - 0.02, size=1.0)
    smile(head, hc.z - hh.z * 0.45, w=0.06)
    blush(head, hc.z - hh.z * 0.3, x=0.33)
    antennae(head, "#8a6446", "#f1e4d0", length=0.32, spread=0.14, tip_r=0.05)

def striped(pts, r, a, b, bands=6, bone="spine", line=0.03):
    """Round striped tube (wasp abdomen): r(u) radius, alternating materials a/b in `bands` stripes."""
    return tube(pts, r, [a, b], bone=bone, line=line, n=40, ring=28, band=lambda u: int(u * bands) % 2)

def brows(head, z, x=0.2, angry=0.07, color="#2a1a14", w=0.045):
    """Slanted brows over the eyes: inner ends lower (stern)."""
    hc, hh = center(head), half(head)
    y = hc.y - hh.y
    mirror(lambda s: stroke([((x + 0.12) * s, y, z + angry), (x * s, y, z + angry * 0.4), ((x - 0.1) * s, y, z - angry * 0.3)],
                            w, flat(color), head, profile="lens", off=0.03))

def wasp():
    # pest-wasp.png: yellow head, stern brown eyes, black-and-yellow striped body, pale blue glassy wings,
    # black antennae and legs
    c = {"fur": "#f5cf32", "fur_shade": "#cf9e16", "fur_rim": "#fff1a0", "belly": "#2a2220", "head_shade": "#d6a81c",
         "iris": "#7a4a1c", "iris_dark": "#4e2c0e", "limb": "#2a2220", "body_scale": (0.24, 0.24, 0.34),
         "wing": "#dff3ff", "wing_shade": "#acd4ee", "wing_rim": "#ffffff", "wing_edge": "#7fb0d4",
         "wings": ((0.46, 0.24, 0.75, 1.12), (0.32, 0.17, -0.25, 0.86)), "wing_sweep": 0.5}
    P = flyer(c)
    head, body = P["head"], P["body"]
    bc, bh = center(body), half(body)
    yel, blk = P["fur"], toon("#2a2220", "#161010", "#5a4a44")
    # striped tube wraps the (smaller) body blob completely so the bands read cleanly
    striped([(0, bc.y + 0.02, bc.z + bh.z * 1.15), (0, bc.y + 0.04, bc.z), (0, bc.y + 0.08, bc.z - bh.z * 1.15)],
            lambda u: 0.03 + 0.3 * math.sin(math.pi * u) ** 0.5, yel, blk, bands=5)
    cone((0, bc.y + 0.08, bc.z - bh.z - 0.08), (math.pi, 0, 0), 0.06, 0.16, blk, verts=16, line=0.015)
    hc, hh = center(head), half(head)
    # black cap stripe across the top of the head, like the sprite
    blob((0, hc.y + 0.06, hc.z + hh.z * 0.55), (hh.x * 0.92, hh.y * 0.9, hh.z * 0.5), blk, line=0, wrap=(head, 0.005),
         cut=lambda x, y, z: z < -0.2, seg=96)
    eyes(head, c, x=0.2, z=hc.z - 0.02, size=1.0)
    brows(head, hc.z + 0.2, x=0.2)
    smile(head, hc.z - hh.z * 0.5, w=0.05)
    antennae(head, "#2a2220", "#2a2220", length=0.42, spread=0.14, tip_r=0.04, bend=0.05)

def hivequeen():
    # Hive Queen boss (no sprite): a big royal wasp. Gold crown, cream ruff collar, stern crimson eyes, long
    # amber-and-black striped abdomen with a stinger, huge glassy wings
    INFO["ortho"] = 4.2
    INFO["aim_z"] = 1.45
    c = {"fur": "#f2b82a", "fur_shade": "#c98a12", "fur_rim": "#ffe48a", "belly": "#2a2220", "head_fur": "#f7d23c",
         "head_shade": "#d6a41c", "iris": "#c0263e", "iris_dark": "#7e1426", "limb": "#2a2220",
         "body_z": 1.05, "body_scale": (0.4, 0.38, 0.42), "head_z": 2.0, "head_scale": (0.68, 0.6, 0.58),
         "leg_spread": 1.5,
         "wing": "#e4f4ff", "wing_shade": "#b0d6f0", "wing_rim": "#ffffff", "wing_edge": "#7fb0d4",
         "wings": ((0.78, 0.4, 0.7, 1.55), (0.56, 0.28, -0.3, 1.2)), "wing_sweep": 0.55, "wing_root": (0.3, 1.3)}
    P = flyer(c)
    head, body = P["head"], P["body"]
    bc, bh = center(body), half(body)
    amb, blk = toon("#f0a020", "#c27410", "#ffd27a"), toon("#3a1e2e", "#22101a", "#6a4a5a")
    # long royal abdomen curling down and back from the thorax
    pts = [(0, bc.y + 0.05, bc.z - bh.z * 0.15), (0, bc.y + 0.2, bc.z - bh.z - 0.1), (0, bc.y + 0.4, 0.12)]
    striped(pts, lambda u: 0.03 + 0.37 * math.sin(math.pi * min(1, 0.12 + u * 0.92)) ** 0.6, amb, blk, bands=7)
    cone((0, bc.y + 0.43, 0.04), (math.pi - 0.35, 0, 0), 0.07, 0.2, blk, verts=16, line=0.018)
    hc, hh = center(head), half(head)
    # cream ruff collar between head and thorax
    ruff = toon("#fff6e4", "#e2d2b4")
    for i in range(12):
        a = 2 * math.pi * i / 12
        blob((0.4 * math.cos(a), 0.36 * math.sin(a), hc.z - hh.z * 0.86), (0.15, 0.15, 0.1), ruff, line=0.02, seg=20)
    blob((0, hc.y + 0.08, hc.z + hh.z * 0.6), (hh.x * 0.9, hh.y * 0.86, hh.z * 0.45), blk, line=0, wrap=(head, 0.005),
         cut=lambda x, y, z: z < -0.2, seg=96)
    eyes(head, c, x=0.25, z=hc.z - 0.03, size=1.2)
    brows(head, hc.z + 0.24, x=0.25, angry=0.09, w=0.055)
    smile(head, hc.z - hh.z * 0.5, w=0.07)
    crown(hc.z + hh.z * 0.84, r=0.36, h=0.3, gem="#c0263e")
    antennae(head, "#2a2220", "#f7d23c", length=0.45, spread=0.36, tip_r=0.06, bend=0.12)

SPECS = {"ant": ant, "beetle": beetle, "roach": roach, "termite": termite, "moth": moth, "wasp": wasp,
         "hivequeen": hivequeen}
