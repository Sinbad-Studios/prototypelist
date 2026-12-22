"""Rodent pest specs, matched to pest-mouse/packrat/runner/mole/sewerrat/ratking.png (plus the Rat King Prime
boss). All walk on four legs with a chibi head up front."""
import math
from mathutils import Vector
from petdefense_pestkit import *  # noqa: F401,F403

def mouse():
    # pest-mouse.png: grey-brown field mouse, white belly and muzzle, big round pink-lined ears, long pink tail
    c = {"fur": "#8d7b6e", "fur_shade": "#6f5f54", "belly": "#fbf6f0", "belly_shade": "#ddd4ca", "paw": "#f6c9c4",
         "iris": "#5a3418", "body": (0.3, 0.36, 0.26), "head_scale": (0.5, 0.45, 0.44),
         "tail": [(0, 0.42, 0.36), (0.1, 0.72, 0.3), (0.28, 0.86, 0.42), (0.34, 0.8, 0.62)],
         "tail_r": 0.035, "tail_color": "#e8b4ae"}
    P = quad(c)
    head = P["head"]
    round_ears(head, "#8d7b6e", "#f6b8c0", size=1.1, x=0.4)
    mz = rodent_muzzle(head, "#fbf6f0")
    hz = center(head).z
    eyes(head, c, x=0.2, z=hz + 0.02, size=1.1)
    blush(head, mz + 0.04, x=0.3)

# ---------- local helpers ----------
def surface(obj, x, z, y0=-5.0):
    """Front surface point and normal of obj at (x, z), by casting a ray along +y (transforms are baked)."""
    hull = obj.modifiers.get("Outline")
    if hull:
        hull.show_viewport = False
    bpy.context.view_layer.update()
    ok, loc, nrm, _ = obj.ray_cast(Vector((x, y0, z)), Vector((0, 1, 0)))
    if hull:
        hull.show_viewport = True
    return (loc, nrm) if ok else (Vector((x, center(obj).y - half(obj).y, z)), Vector((0, -1, 0)))

def facing(n):
    """Euler that turns a +z-axis primitive (torus, cone, disc) to point along n."""
    return Vector(n).to_track_quat("Z", "Y").to_euler()

def ears(head, color, inner, size=1.0, x=0.4, dy=None, z=None, tilt=0.35, back=0.15):
    """round_ears() that follows the head wherever it sits (round_ears pins them at y = 0.02)."""
    hc, hh = center(head), half(head)
    ey = hc.y + (dy if dy is not None else hh.y * 0.95)
    ez = z if z is not None else hc.z + hh.z * 0.75
    def ear(side):
        rot = (math.pi / 2 - back, 0, -tilt * side)
        blob((x * side, ey, ez), (0.27 * size, 0.27 * size, 0.06 * size), toon(color), rot=rot, line=0.028, seg=40)
        blob((x * side, ey - 0.055 * size, ez - 0.01), (0.19 * size, 0.19 * size, 0.03), toon(inner), rot=rot,
             line=0, seg=32)
    mirror(ear)

def crown_at(loc, r=0.22, color="#ffcf3f", shade="#c9921a", gem="#e0344a", points=5, h=0.16, tilt=0.0, gems=None, cap=None):
    """crown() at any (x, y, z) (the kit's crown sits at x = y = 0), optionally tipped back by tilt."""
    x0, y0, z0 = loc
    m = toon(color, shade, "#fff3b0")
    ct, st = math.cos(tilt), math.sin(tilt)
    def P(x, y, z):   # tip back about x through the band centre
        return (x0 + x, y0 + y * ct + z * st, z0 - y * st + z * ct)
    torus(P(0, 0, 0), r, 0.045 * r / 0.22, (1, 1, 1.1), m, line=0.018, rot=(-tilt, 0, 0))
    blob(P(0, 0, h * 0.25), (r * 1.02, r * 1.02, h * 0.3), m, line=0.018, rot=(-tilt, 0, 0),
         cut=lambda x, y, z: abs(z) > 0.9)
    for i in range(points):
        a = 2 * math.pi * i / points - math.pi / 2
        cx, cy = r * math.cos(a), r * math.sin(a)
        cone(P(cx, cy, h * 0.75), (-tilt, 0, 0), 0.075 * r / 0.22, h, m, verts=12, line=0.015)
        blob(P(cx, cy, h * 1.3), (0.032, 0.032, 0.032), m, line=0.012, seg=12)
    blob(P(0, -r - 0.015, h * 0.25), (0.055 * r / 0.22, 0.03, 0.055 * r / 0.22), toon(gem), line=0.012, seg=16)
    if cap:   # velvet cap filling the crown, with a gold orb and cross on top
        blob(P(0, 0, h * 0.3), (r * 0.94, r * 0.94, h * 1.05), toon(cap, None), line=0.018, rot=(-tilt, 0, 0),
             cut=lambda x, y, z: z < -0.3)
        top = P(0, 0, h * 1.35 + 0.05)
        blob(top, (0.075, 0.075, 0.075), m, line=0.014, seg=20)
        blob(P(0, 0, h * 1.35 + 0.17), (0.022, 0.022, 0.07), m, line=0.01, seg=12, rot=(-tilt, 0, 0))
        blob(P(0, 0, h * 1.35 + 0.19), (0.06, 0.022, 0.022), m, line=0.01, seg=12, rot=(-tilt, 0, 0))
    for a, g in (gems or []):
        blob(P(r * 1.01 * math.cos(a), r * 1.01 * math.sin(a), h * 0.25), (0.035, 0.035, 0.035), toon(g), line=0.01,
             seg=12)

def ring_pts(cx, cy, z, rx, ry, a0=0.0, a1=2 * math.pi, n=24, dz=None):
    return [(cx + rx * math.sin(a0 + (a1 - a0) * i / (n - 1)), cy - ry * math.cos(a0 + (a1 - a0) * i / (n - 1)),
             z + (dz(i / (n - 1)) if dz else 0)) for i in range(n)]

def band_pts(obj, phi_front, phi_back, a0=0.0, a1=2 * math.pi, n=40, off=0.02):
    """A loop on obj's surface at elevation phi (radians, seen from its centre) blending from phi_front (a = 0, the
    -y face) to phi_back. Points are ray-cast from the centre so they hug the real (non-ellipsoid) shape."""
    oc, oh = center(obj), half(obj)
    hull = obj.modifiers.get("Outline")
    if hull:
        hull.show_viewport = False
    bpy.context.view_layer.update()
    out = []
    for i in range(n):
        a = a0 + (a1 - a0) * i / (n - 1)
        w = (1 + math.cos(a)) / 2
        ph = phi_front * w + phi_back * (1 - w)
        d = Vector((oh.x * math.sin(a) * math.cos(ph), -oh.y * math.cos(a) * math.cos(ph), oh.z * math.sin(ph)))
        far = oc + d * 2
        ok, loc, nrm, _ = obj.ray_cast(far, -d.normalized())
        out.append(tuple(loc + nrm * off) if ok else tuple(oc + d))
    if hull:
        hull.show_viewport = True
    return out

def mouth(head, z, tongue=True, w=0.07):
    """Small open "o" mouth with a pink tongue, under the muzzle."""
    p, n = surface(head, 0, z)
    blob(tuple(p + n * 0.01), (w, 0.03, w * 0.75), toon("#7a2a2a", "#5a1a1a"), line=0.012, seg=20,
         rot=tuple(facing(n)))
    if tongue:
        blob(tuple(p + n * 0.03 + Vector((0, 0, -w * 0.25))), (w * 0.6, 0.03, w * 0.45), toon("#ff8f9a"), line=0, seg=16,
             rot=tuple(facing(n)))

# ---------- specs ----------
def packrat():
    # pest-packrat.png: warm brown rat, cream belly/muzzle, big pink ears, happy open mouth. Steals treats: it hauls
    # a stuffed burlap loot sack on its back with a dog biscuit poking out.
    c = {"fur": "#8d6a52", "fur_shade": "#6c4e3b", "belly": "#f6ead8", "belly_shade": "#dccbb2", "paw": "#f2c7b8",
         "iris": "#4a2a14", "body": (0.32, 0.38, 0.27), "head_scale": (0.52, 0.46, 0.45),
         "tail": [(0, 0.44, 0.34), (-0.12, 0.74, 0.26), (-0.3, 0.86, 0.38), (-0.36, 0.78, 0.56)],
         "tail_r": 0.038, "tail_color": "#b88468", "tail_shade": "#946450"}
    P = quad(c)
    head = P["head"]
    ears(head, "#8d6a52", "#f5b5b5", size=1.15, x=0.42)
    mz = rodent_muzzle(head, "#f6ead8")
    hz = center(head).z
    eyes(head, c, x=0.2, z=hz + 0.03, size=1.12)
    blush(head, mz + 0.04, x=0.31)
    mouth(head, mz - 0.11, w=0.055)
    # loot sack
    sack = toon("#cfa86c", "#a3804a", "#f0d49a")
    sx, sy, sz = 0.0, 0.22, 0.92
    so = blob((sx, sy, sz), (0.36, 0.3, 0.31), sack, seg=40,
         shape=lambda x, y, z: (x * (1 - 0.3 * max(z, 0) ** 2), y * (1 - 0.3 * max(z, 0) ** 2), z))
    torus((sx, sy, sz + 0.28), 0.08, 0.03, (1, 1, 1), toon("#8a5a2c", "#6a4220"), line=0.015)
    blob((sx, sy, sz + 0.36), (0.14, 0.12, 0.08), sack, seg=24, line=0.02)
    # biscuit bone poking out of the neck
    bm = toon("#f3d9a4", "#d4b47a")
    tube([(-0.02, sy + 0.02, sz + 0.34), (0.12, sy - 0.04, sz + 0.52)], lambda u: 0.035, [bm], n=8, ring=12, line=0.015)
    for d in (-0.035, 0.035):
        blob((0.12 + d, sy - 0.04, sz + 0.54 + d * 0.3), (0.045, 0.045, 0.045), bm, seg=16, line=0.015)
    # patch and rope strap across the chest
    blob((0.25, sy - 0.1, sz + 0.0), (0.09, 0.03, 0.08), toon("#a8824e", "#86643a"), line=0.012, seg=20,
         rot=(0, 0, 0.9), wrap=(so, 0.006))
    rope = toon("#8a5a2c", "#6a4220")
    mirror(lambda s: tube([(0.24 * s, sy - 0.14, sz - 0.1), (0.33 * s, -0.12, 0.6), (0.22 * s, -0.27, 0.48)],
                          lambda u: 0.03, [rope], n=12, ring=10, line=0.012))

def runner():
    # pest-runner.png: grey rat with a white blaze down its forehead, white belly, big pink-lined ears, thin pink
    # tail. It dashes in bursts: long lean body, longer legs and stride, a red sweatband.
    INFO["stride"] = 1.3
    c = {"fur": "#8e8c92", "fur_shade": "#6e6c74", "belly": "#f7f5f2", "belly_shade": "#d8d4d0", "paw": "#f3c4c4",
         "iris": "#3e2a1e", "body": (0.28, 0.42, 0.24), "body_z": 0.46, "head_scale": (0.5, 0.45, 0.43),
         "leg_r": 0.07, "neck": 0.04,
         "tail": [(0, 0.5, 0.42), (0.04, 0.8, 0.4), (-0.1, 1.0, 0.5), (-0.2, 1.02, 0.66)],
         "tail_r": 0.03, "tail_color": "#e4b2b0"}
    P = quad(c)
    head = P["head"]
    ears(head, "#8e8c92", "#f2b6c0", size=1.2, x=0.42, back=0.4)
    hc, hh = center(head), half(head)
    mz = rodent_muzzle(head, "#f7f5f2")
    eyes(head, c, x=0.2, z=hc.z + 0.02, size=1.1)
    blush(head, mz + 0.04, x=0.3)
    stroke([(0, hc.y - hh.y, hc.z + 0.12), (0, hc.y - hh.y * 0.6, hc.z + hh.z * 0.75), (0, hc.y, hc.z + hh.z)],
           0.12, flat("#f7f5f2"), head, profile="lens", off=0.008)
    # sweatband round the crown
    band = toon("#e8443c", "#b52c28")
    loop = band_pts(head, 0.62, 0.42, a0=0.02, a1=2 * math.pi - 0.02, n=40, off=0.0)
    stroke(loop, 0.13, band, head, profile="even", n=90, off=0.012)
    # knot and two flapping tails at the back
    kp = Vector(band_pts(head, 0.62, 0.42, a0=math.pi, a1=math.pi, n=2, off=0.03)[0])
    blob(tuple(kp), (0.06, 0.05, 0.05), band, line=0.015, seg=16)
    for s in (-1, 1):
        tube([tuple(kp), tuple(kp + Vector((0.08 * s, 0.12, -0.04))), tuple(kp + Vector((0.12 * s, 0.24, -0.02)))],
             lambda u: 0.035 * (1 - 0.4 * u), [band], n=10, ring=10, line=0.012)

def mole():
    # pest-mole.png: chocolate-brown mole with a round tan muzzle, little round ears, round black goggles, tongue
    # out, white belly patch and big tan digging claws.
    c = {"fur": "#5e3f2c", "fur_shade": "#452c1e", "belly": "#f4ece0", "belly_shade": "#d8ccba", "paw": "#e0a874",
         "paw_shade": "#b8844f", "iris": "#2e1a10", "body": (0.36, 0.38, 0.28), "head_scale": (0.52, 0.47, 0.45),
         "leg_r": 0.09, "splay": 0.1,
         "tail": [(0, 0.44, 0.36), (0, 0.56, 0.36), (0, 0.62, 0.42)], "tail_r": 0.045, "tail_color": "#d8a070"}
    P = quad(c)
    head = P["head"]
    hc, hh = center(head), half(head)
    ears(head, "#5e3f2c", "#d8a070", size=0.62, x=0.4, z=hc.z + hh.z * 0.62, dy=hh.y * 0.5, tilt=0.5)
    tan = toon("#e0a874", "#b8844f")
    # round muzzle disc
    p, n = surface(head, 0, hc.z - 0.15)
    blob(tuple(p + n * 0.02), (0.2, 0.1, 0.14), tan, line=0.015, rot=tuple(facing(n)), seg=32)
    blob(tuple(p + n * 0.09 + Vector((0, 0, 0.04))), (0.07, 0.05, 0.05), toon("#3a2418"), line=0.012, seg=16)
    blob(tuple(p + n * 0.07 + Vector((0, -0.01, -0.07))), (0.05, 0.03, 0.05), toon("#ff8f9a"), line=0.012, seg=16)
    ez = hc.z + 0.1
    eyes(head, c, x=0.19, z=ez, size=0.9)
    # goggles: black rims round each eye and a strap round the head
    gm = toon("#2a2a30", "#18181c", "#6a6a78")
    for s in (-1, 1):
        q, m = surface(head, 0.19 * s, ez)
        torus(tuple(q + m * 0.035), 0.15, 0.032, (1, 1, 1), gm, line=0.012, rot=tuple(facing(m)))
        blob(tuple(q + m * 0.05 + Vector((0.07 * s, 0, 0.07))), (0.03, 0.012, 0.018), flat("#ffffff"), line=0, seg=12,
             rot=tuple(facing(m)))
    blob((0, surface(head, 0, ez)[0].y - 0.03, ez), (0.05, 0.03, 0.025), gm, line=0.012, seg=12)
    tube(band_pts(head, 0.25, 0.4, a0=math.pi * 0.24, a1=math.pi * 1.76, n=30),
         lambda u: 0.03, [gm], n=50, ring=10, line=0.01)
    # big digging claws on the front paws
    claw = toon("#fbf4e6", "#d8ccb4")
    W, L = c["body"][0], c["body"][1]
    for s in (-1, 1):
        fx, fy = (W * 0.62 + c["splay"]) * s, 0.08 - L * 0.58 - 0.03
        for k in (-1, 0, 1):
            cone((fx + 0.05 * k, fy - 0.15, 0.05), (math.pi / 2 + 0.3, 0, 0), 0.03, 0.1, claw, verts=10, line=0.01,
                 bone="leg.F" + ("L" if s < 0 else "R"))

def sewerrat():
    # pest-sewerrat.png: rat in a green dino-hood onesie, pale face, big olive eyes, little fangs, tan ears poking
    # through, spiky green tail. Grimy: darker green slime blotches.
    INFO["wiggle"] = 1.2
    green = "#4fb04a"
    c = {"fur": green, "fur_shade": "#368a3a", "fur_rim": "#8fe07a", "belly": "#f2eee2", "belly_shade": "#d4cfbe",
         "paw": "#f0e8d8", "paw_shade": "#cfc4ae", "limb": green, "iris": "#8a8a2a", "iris_dark": "#5e6018",
         "body": (0.31, 0.38, 0.27), "head_scale": (0.53, 0.47, 0.46),
         "tail": [(0, 0.44, 0.36), (0.12, 0.74, 0.26), (0.32, 0.86, 0.34), (0.4, 0.8, 0.5)],
         "tail_r": 0.06, "tail_taper": 0.25}
    P = quad(c)
    head = P["head"]
    hc, hh = center(head), half(head)
    face = toon("#f4eee2", "#d8cfbe")
    # face opening of the hood
    blob((0, hc.y - hh.y * 0.75, hc.z - 0.07), (0.36, 0.2, 0.3), face, line=0, seg=40, wrap=(head, 0.004))
    ears(head, green, "#e0aa80", size=0.75, x=0.42, z=hc.z + hh.z * 0.72, dy=hh.y * 0.7, tilt=0.35)
    ez = hc.z + 0.0
    eyes(head, c, x=0.17, z=ez, size=1.1)
    mz = rodent_muzzle(head, "#f8f4ec", nose="#e88a9a", size=0.8, z=hc.z - 0.17)
    p, n = surface(head, 0, mz - 0.07)
    for s in (-1, 1):
        cone(tuple(p + n * 0.02 + Vector((0.035 * s, 0, -0.02))), (math.pi, 0, 0), 0.02, 0.05, toon("#ffffff", "#dddddd"),
             verts=8, line=0.008)
    blush(head, mz + 0.04, x=0.28)
    # dino ridge spikes along the hood and back
    spike = toon("#2f7f38", "#1f5a28")
    pts = [(hc.y + hh.y * 0.2, hc.z + hh.z * 0.95, 0.13),
           (hc.y + hh.y * 0.7, hc.z + hh.z * 0.6, 0.11), (0.05, 0.69, 0.1), (0.25, 0.66, 0.09), (0.42, 0.57, 0.08)]
    for y, z, h in pts:
        cone((0, y, z + h * 0.3), (0.35, 0, 0), h * 0.55, h, spike, verts=10, line=0.012)
    # grime blotches
    slime = toon("#3a7a34", "#2a5e28")
    body = P["body"]
    for x, y, z, r in ((0.24, -0.05, 0.55, 0.07), (-0.22, 0.25, 0.5, 0.09), (0.15, 0.32, 0.62, 0.06),
                       (-0.28, -0.1, 0.4, 0.05)):
        blob((x, y, z), (r, r, r * 0.8), slime, line=0, seg=16, wrap=(body, 0.004))

def ratking():
    # pest-ratking.png: plump grey rat, gold crown, red hood/cape with gold trim, gold collar with a gem. Mini-boss
    # that splits into mice: noticeably chunkier than the mouse.
    INFO["aim_z"] = 0.72   # tall crown: centre the frame a little higher
    c = {"fur": "#9a979c", "fur_shade": "#77737c", "belly": "#f6f3ef", "belly_shade": "#d8d3cd", "paw": "#f2c2c2",
         "iris": "#3a2416", "body": (0.36, 0.42, 0.31), "head_scale": (0.55, 0.5, 0.48),
         "tail": [(0, 0.5, 0.4), (0.14, 0.8, 0.3), (0.34, 0.92, 0.42), (0.4, 0.84, 0.62)],
         "tail_r": 0.04, "tail_color": "#e6b0b0"}
    P = quad(c)
    head = P["head"]
    hc, hh = center(head), half(head)
    ears(head, "#9a979c", "#f5b5c0", size=1.15, x=0.46)
    mz = rodent_muzzle(head, "#f6f3ef")
    eyes(head, c, x=0.21, z=hc.z + 0.02, size=1.1)
    blush(head, mz + 0.04, x=0.32)
    mouth(head, mz - 0.11, w=0.055)
    royal_cape(P["body"], c["body"], "#d8333a", "#a2222a", "#ffcf3f")
    ruff(head, P["body"], "#d8333a", "#a2222a", 0.08)
    crown_at((hc.x, hc.y - 0.02, hc.z + hh.z * 0.84), r=0.25, h=0.2, tilt=0.12)
    collar(P["body"], c["body"], 0.42 + c["body"][2] * 0.1, "#ffcf3f", "#e0344a")

def royal_cape(body, dims, red, red_shade, trim, ermine=False):
    W, L, H = dims
    bc = center(body)
    cm = toon(red, red_shade)
    # cape: an over-sized shell of the body, top half only, open at the chest
    blob((0, bc.y + 0.03, bc.z + 0.03), (W * 1.12, L * 1.1, H * 1.12), cm, seg=48,
         cut=lambda x, y, z: z < -0.15 or (y < -0.8 and z < 0.5))
    tm = toon(trim, None, "#fff3b0") if not ermine else toon("#fbf8f2", "#dcd6cc")
    zc = -0.15
    k = math.sqrt(1 - zc * zc)
    pts = ring_pts(0, bc.y + 0.03, bc.z + 0.03 + H * 1.12 * zc, W * 1.12 * k, L * 1.1 * k, a0=0.6, a1=2 * math.pi - 0.6,
                   n=40)
    tube(pts, lambda u: 0.035 if not ermine else 0.06, [tm], n=70, ring=12, line=0.015)
    if ermine:
        for i in range(2, 38, 4):
            x, y, z = pts[i]
            blob((x * 1.04, y + (0.02 if y > bc.y else -0.02), z), (0.018, 0.018, 0.03), flat("#1a1412"), line=0, seg=8)

def ruff(head, body, col, shade, r, spots=False):
    """A puffy collar round the neck where the head meets the body."""
    hc, hh = center(head), half(head)
    loc = Vector((0, hc.y + hh.y * 0.4, hc.z - hh.z * 0.45))
    ax = Vector((0, -1, 0.6))
    torus(tuple(loc), hh.x * 0.45, hh.x * 0.27 + r * 0.5, (1, 1, 0.75), toon(col, shade), line=0.02,
          rot=tuple(facing(ax)))
    if spots:
        q = ax.normalized().to_track_quat("Z", "Y")
        for i in range(10):
            a = 2 * math.pi * (i + 0.5) / 10
            d = q @ Vector((math.cos(a), math.sin(a), 0))
            p = loc + d * (hh.x * 0.72 + r * 0.5) + Vector(ax).normalized() * 0.04
            blob(tuple(p), (0.022, 0.022, 0.035), flat("#1a1412"), line=0, seg=8)

def collar(body, dims, z, gold, gem, r=None):
    W, L, H = dims
    bc = center(body)
    gm = toon(gold, "#c9921a", "#fff3b0")
    y0 = bc.y - L * 0.72
    tube(ring_pts(0, y0 + 0.1, z + 0.12, W * 0.78, 0.22, a0=-1.3, a1=1.3, n=16), lambda u: 0.045, [gm], n=30, ring=12,
         line=0.015)
    p, n = surface(body, 0, z, y0=-3)
    blob(tuple(p + n * 0.02 + Vector((0, -0.04, 0.04))), (0.11, 0.05, 0.12), gm, line=0.015, seg=24,
         rot=tuple(facing(n)), shape=lambda x, y, zz: (x * (1 - 0.35 * max(-zz, 0)), y, zz))
    blob(tuple(p + n * 0.06 + Vector((0, -0.04, 0.05))), (0.05, 0.03, 0.055), toon(gem, None, "#ffc0c8"), line=0.01,
         seg=16)

def ratkingprime():
    # Boss, no sprite: a much bigger, grander Rat King. Heavy dark-grey body, tall jewelled crown, purple royal
    # cape with ermine trim, gold chain and medallion, a gold scepter strapped across the cape, gold tail rings.
    INFO["ortho"] = 3.6
    INFO["aim_z"] = 1.05
    INFO["stride"] = 0.8
    c = {"fur": "#7c7882", "fur_shade": "#5c5862", "belly": "#f1ece6", "belly_shade": "#d4cec6", "paw": "#eab2b6",
         "iris": "#7a1420", "iris_dark": "#4e0c14", "body": (0.5, 0.58, 0.42), "body_z": 0.56,
         "head_scale": (0.72, 0.64, 0.62), "leg_r": 0.12, "splay": 0.08,
         "tail": [(0, 0.66, 0.5), (0.2, 1.06, 0.38), (0.46, 1.2, 0.52), (0.54, 1.1, 0.8)],
         "tail_r": 0.06, "tail_color": "#d89aa2", "tail_shade": "#b07880"}
    P = quad(c)
    head = P["head"]
    hc, hh = center(head), half(head)
    ears(head, "#7c7882", "#f0a6b4", size=1.45, x=0.6)
    mz = rodent_muzzle(head, "#f1ece6", size=1.35, teeth=True)
    eyes(head, c, x=0.27, z=hc.z + 0.07, size=1.4)
    # stern brows
    for s in (-1, 1):
        stroke([tuple(surface(head, x * s, hc.z + z)[0]) for x, z in ((0.07, 0.24), (0.25, 0.31), (0.42, 0.43))], 0.1, flat("#2e1a0e"), head, profile="taper", off=0.02)
    blush(head, mz + 0.05, x=0.42)
    royal_cape(P["body"], c["body"], "#6a2c9a", "#4a1c70", "#ffffff", ermine=True)
    ruff(head, P["body"], "#fbf8f2", "#dcd6cc", 0.12, spots=True)
    crown_at((hc.x, hc.y + 0.02, hc.z + hh.z * 0.86), r=0.36, h=0.34, tilt=0.12, points=7,
             gems=[(-math.pi / 2 + 0.7, "#3a8ae0"), (-math.pi / 2 - 0.7, "#3ac070")], cap="#a0203a")
    collar(P["body"], c["body"], c["body_z"] + c["body"][2] * 0.1, "#ffcf3f", "#e0344a")
    # scepter strapped diagonally across the cape
    gold = toon("#ffcf3f", "#c9921a", "#fff3b0")
    bc = center(P["body"])
    a, b = Vector((-0.42, bc.y + 0.45, 1.02)), Vector((0.46, bc.y - 0.3, 1.14))
    tube([tuple(a), tuple(b)], lambda u: 0.04, [gold], n=8, ring=12, line=0.015)
    blob(tuple(b + (b - a).normalized() * 0.07), (0.1, 0.1, 0.1), toon("#e0344a", "#a8202e", "#ffc0c8"), line=0.015,
         seg=24)
    cone(tuple(b + (b - a).normalized() * 0.18), tuple(facing(b - a)), 0.05, 0.1, gold, verts=10, line=0.012)
    torus(tuple(b), 0.06, 0.025, (1, 1, 1), gold, line=0.012, rot=tuple(facing(b - a)))
    for t in (0.0, 0.2, 0.45):
        q = c["tail"]
        tp = Vector(q[0]).lerp(Vector(q[1]), t * 2) if t < 0.5 else Vector(q[1])
        torus(tuple(tp), 0.065 - t * 0.02, 0.018, (1, 1, 1), gold, bone="tail", line=0.01,
              rot=tuple(facing(Vector(q[1]) - Vector(q[0]))))

SPECS = {"mouse": mouse, "packrat": packrat, "runner": runner, "mole": mole, "sewerrat": sewerrat,
         "ratking": ratking, "ratkingprime": ratkingprime}
