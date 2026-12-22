"""Reptile pest specs, matched to pest-gecko/skink/chameleon/armadillo/frilled/iguana.png (plus the Komodo Overlord
boss, which has no sprite). Every lizard walks on four splayed legs (quad) with a big chibi head up front, a long
tail behind and glossy eyes set high on the head."""
import math
from mathutils import Vector
from petdefense_pestkit import *  # noqa: F401,F403
from petdefense_cel import spline

# ---------- lizard helpers ----------
def lizard_head(snout=0.3, jaw=0.15):
    """Head shape: a rounded skull whose lower front pushes forward into a wide, flat snout."""
    def shp(x, y, z):
        if z < 0:
            z *= 0.8
        if y < 0:
            y *= 1 + snout * gauss(z, -0.15, 0.55)
        x *= 1 + jaw * gauss(z, -0.2, 0.35)
        return x, y, z
    return shp

def front_y(head, x, z, inset=0.0):
    """y of a part's front surface at (x, z), treating it as its bounding ellipsoid."""
    hc, hh = center(head), half(head)
    k = 1 - (x / hh.x) ** 2 - ((z - hc.z) / hh.z) ** 2
    return hc.y - hh.y * math.sqrt(max(k, 0.02)) + inset

def snout(head, mat, scale=(0.36, 0.26, 0.19), dy=0.62, dz=-0.42, line=0.022):
    """A wide, flat lizard muzzle pushed out of the lower front of the head."""
    hc, hh = center(head), half(head)
    return blob((0, hc.y - hh.y * dy, hc.z + hh.z * dz), scale, mat, line=line, seg=48,
                shape=lambda x, y, z: (x * (1 + 0.08 * (z < 0)), y, z * (0.85 if z < 0 else 1)))

def feet(c):
    """Foot positions quad() used: {bone: (x, y, z)}."""
    W, L, H = c.get("body", (0.32, 0.42, 0.28))
    splay = c.get("splay", 0.06)
    out = {}
    for front in (True, False):
        for side in (-1, 1):
            y = 0.08 + (-L * 0.58 if front else L * 0.58)
            out[("F" if front else "B") + ("L" if side < 0 else "R")] = ((W * 0.62 + splay) * side, y - 0.03, 0.06)
    return out

def toes(c, mat, r=0.04, n=3, reach=0.1, spread=0.55, line=0.012):
    """Little round toe pads fanned out in front of each foot (gecko pads, claws)."""
    for k, (x, y, z) in feet(c).items():
        side = -1 if k[1] == "L" else 1
        for i in range(n):
            a = (i - (n - 1) / 2) * spread + 0.25 * side
            blob((x + math.sin(a) * reach, y - math.cos(a) * reach, 0.035), (r, r * 1.1, r * 0.75), mat,
                 bone="leg." + k, line=line, seg=16)

def grin(head, z, w, color="#3a1c0e", width=0.024, curve=0.035, open_=False, teeth=0, tongue=False):
    """A wide lizard grin across the front of the snout; open_ adds a dark mouth, teeth and a tongue."""
    if open_:
        hc = center(head)
        yy = front_y(head, 0, z - 0.04)
        blob((0, yy, z - 0.05), (w * 0.62, 0.06, 0.075), toon("#8e2a32", "#6a1c24"), line=0, seg=32,
             wrap=(head, 0.008), cut=lambda x, y, zz: zz > 0.35)
        if tongue:
            blob((0, yy - 0.01, z - 0.09), (w * 0.38, 0.04, 0.035), toon("#ff7f8e", "#d85a6c"), line=0, seg=20,
                 wrap=(head, 0.014))
        for i in range(teeth):
            tx = (i - (teeth - 1) / 2) * w * 0.32
            cone((tx, front_y(head, tx, z - 0.02) - 0.01, z - 0.035), (math.pi, 0, 0), 0.022, 0.05,
                 toon("#ffffff", "#ded8d0"), line=0.006, verts=10)
    pts = []
    for i in range(7):
        u = i / 6
        x = (u - 0.5) * 2 * w
        zz = z - curve * math.cos((u - 0.5) * math.pi) + 0.02 * abs(u - 0.5) * 2
        pts.append((x, front_y(head, x, zz) - 0.02, zz))
    stroke(pts, width, flat(color), head, profile="even", off=0.016)

def nostrils(head, z, x=0.07, color="#2e3a1a"):
    mirror(lambda s: blob((x * s, front_y(head, x * s, z) - 0.01, z), (0.022, 0.02, 0.014), flat(color), line=0,
                          seg=12, wrap=(head, 0.012)))

def jaw_patch(head, color, shade=None, z=-0.5, sx=0.78, sz=0.42):
    """Cream throat and lower jaw, painted onto the head."""
    hc, hh = center(head), half(head)
    blob((0, hc.y - hh.y * 0.35, hc.z + hh.z * z), (hh.x * sx, hh.y * 0.85, hh.z * sz), toon(color, shade),
         line=0, wrap=(head, 0.004))

def spots(target, mat, pts, r=0.05):
    """Round spots wrapped onto target's surface."""
    for p in pts:
        rr = r * (p[3] if len(p) > 3 else 1)
        blob(p[:3], (rr, rr, rr), mat, line=0, seg=14, wrap=(target, 0.006))

def ell_point(c, a, u, v):
    """Point and normal on an ellipsoid (centre c, radii a) at direction (u: around y from the top, v: along y)."""
    d = Vector((math.sin(u) * math.cos(v), math.sin(v), math.cos(u) * math.cos(v)))
    p = Vector(c) + Vector((d.x * a[0], d.y * a[1], d.z * a[2]))
    n = Vector((d.x / a[0], d.y / a[1], d.z / a[2])).normalized()
    return p, n

def spike(p, n, h, r, mat, bone="spine", lean=None, line=0.014, sink=0.25):
    """A cone standing on p, pointing along n (optionally leaned toward lean)."""
    n = Vector(n).normalized()
    if lean is not None:
        n = (n + Vector(lean)).normalized()
    rot = n.to_track_quat("Z", "Y").to_euler()
    loc = Vector(p) + n * (h * (0.5 - sink))
    return cone(tuple(loc), tuple(rot), r, h, mat, bone=bone, line=line, verts=12)

def plate(p, n, size, mat, bone="spine", line=0.014, tilt=None):
    """A flat, rounded armour scale lying on the surface at p."""
    n = Vector(n).normalized()
    rot = n.to_track_quat("Z", "Y").to_euler()
    return blob(tuple(Vector(p) + n * size[2] * 0.3), size, mat, bone=bone, line=line, rot=tuple(rot), seg=24)

def tail_frames(pts, n):
    """(point, up-normal, side, u) samples along a tail spline."""
    P = spline(pts, n)
    out = []
    for i, p in enumerate(P):
        t = (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]).normalized()
        up = Vector((0, 0, 1))
        nn = up - t * up.dot(t)
        if nn.length < 1e-3:
            nn = Vector((0, -1, 0))
        out.append((p, nn.normalized(), t, i / (n - 1)))
    return out

def tail_radius(c):
    r, tt = c.get("tail_r", 0.05), c.get("tail_taper", 0.35)
    return r if callable(r) else (lambda u: r * (1 - (1 - tt) * u))

def tail_spikes(c, mat, n, h, r, start=0.05, end=0.8, lean=(0, 0.6, 0), line=0.012):
    R = tail_radius(c)
    F = tail_frames(c["tail"], 200)
    for k in range(n):
        u = start + (end - start) * k / max(n - 1, 1)
        p, nn, t, _ = F[int(u * 199)]
        s = 1 - 0.55 * (u - start) / max(end - start, 1e-3)
        spike(p + nn * R(u) * 0.92, nn, h * s, r * s, mat, bone="tail", lean=tuple(t * 0.5), line=line)

def back_ridge(c, mat, n, h, r, head=None, v0=-0.75, v1=0.85, line=0.012):
    """A row of spines along the top of the body (and optionally over the head)."""
    W, L, H = c["body"]
    bz = c.get("body_z", 0.42)
    for k in range(n):
        v = v0 + (v1 - v0) * k / max(n - 1, 1)
        p, nn = ell_point((0, 0.08, bz), (W, L, H), 0, v * math.pi / 2)
        s = 0.75 + 0.25 * math.cos(v * 1.2)
        spike(p, nn, h * s, r * s, mat, lean=(0, 0.35, 0), line=line)


def surf(o, u, v, k=1.0):
    """Point on part o's bounding ellipsoid (u: angle from the top around y, v: latitude toward +y), scaled by k."""
    p, n = ell_point(center(o), tuple(half(o) * k), u, v)
    return p, n

def lattice(o, mat, u0=-0.6, u1=0.6, v0=-0.15, v1=0.75, n=4, width=0.018):
    """Criss-cross scale pattern painted over the top of part o."""
    for sgn in (-1, 1):
        for k in range(n):
            pts = []
            for i in range(9):
                t = i / 8
                u = u0 + (u1 - u0) * t
                v = v0 + (v1 - v0) * (k / (n - 1)) + sgn * (t - 0.5) * 0.7
                if v0 - 0.1 <= v <= v1 + 0.1:
                    pts.append(tuple(surf(o, u, v)[0]))
            if len(pts) >= 3:
                stroke(pts, width, mat, o, profile="even", off=0.008)


def eye_on(target, c, ex, ez, y, s=1.0, iris="#6b3f22", side=1, turn=0.0):
    """One glossy chibi eye (same layers as the kit's eyes()) wrapped onto its own target, e.g. an eye turret.
    turn rotates it about z so it can look out sideways (positive turns toward +x)."""
    ink = flat(c.get("eye_ink", "#2a1a10"))
    irm = toon(c.get("iris", iris), c.get("iris_dark"))
    ca, sa = math.cos(turn), math.sin(turn)
    def at(dx, dy, dz):
        return (ex + dx * ca - dy * sa, y + dx * sa + dy * ca, ez + dz)
    rot = (0, 0, turn)
    blob(at(0, 0, 0), (0.15 * s, 0.05, 0.18 * s), ink, line=0, seg=32, rot=rot, wrap=(target, 0.012))
    blob(at(0, -0.01, -0.01 * s), (0.125 * s, 0.04, 0.155 * s), irm, line=0, seg=32, rot=rot, wrap=(target, 0.02))
    blob(at(0, -0.02, -0.02 * s), (0.07 * s, 0.03, 0.09 * s), flat("#1a0f08"), line=0, seg=20, rot=rot,
         wrap=(target, 0.027))
    blob(at(0.045 * s * side, -0.03, 0.06 * s), (0.045 * s, 0.02, 0.05 * s), flat("#ffffff"), line=0, seg=16, rot=rot,
         wrap=(target, 0.034))
    blob(at(-0.04 * s * side, -0.03, -0.07 * s), (0.022 * s, 0.015, 0.022 * s), flat("#ffffff"), line=0, seg=12,
         rot=rot, wrap=(target, 0.034))


def frill(at, size, outer, inner, rib, tilt=-0.5, lobes=9, bone="spine"):
    """An open neck frill: a scalloped disc facing -y (tilted back toward the camera) with a pale inner ring and
    dark ribs radiating from the neck."""
    cx, cy, cz = at
    def scallop(x, y, z):
        a = math.atan2(z, x)
        k = 1 + 0.09 * math.cos(lobes * a) * min(1, (x * x + z * z) * 2)
        return x * k, y, z * k
    disc = blob(at, (size[0], 0.05, size[1]), outer, bone=bone, rot=(tilt, 0, 0), shape=scallop, seg=72, line=0.03)
    ny, nz = -math.cos(tilt), -math.sin(tilt)
    blob((cx, cy + ny * 0.05, cz + nz * 0.05), (size[0] * 0.66, 0.02, size[1] * 0.66), inner, bone=bone,
         rot=(tilt, 0, 0), line=0, seg=48, wrap=(disc, 0.006))
    for i in range(lobes):
        a = math.pi * (i + 0.5) / lobes * 1.25 - math.pi * 0.125     # fan over the upper part and sides
        pts = []
        for t in (0.38, 0.6, 0.8, 0.95):
            x, z = math.cos(a) * size[0] * t, math.sin(a) * size[1] * t
            pts.append((cx + x, cy + ny * 0.1 + z * math.sin(-tilt) * 0, cz + z * math.cos(tilt) + 0))
        pts = [(x, y - z * 0 + (z - cz) * math.sin(-tilt) * 1.0, z) for x, y, z in pts]
        stroke(pts, 0.04, rib, disc, bone=bone, profile="taper", off=0.012)
    return disc

def brows(head, z, x=0.22, color="#3a1c0e", angry=0.06):
    """Little slanted eyebrows above the eyes."""
    def b(side):
        pts = [((x - 0.1) * side, 0, z - angry), (x * side, 0, z - angry * 0.2), ((x + 0.1) * side, 0, z + angry * 0.4)]
        pts = [(px, front_y(head, px, pz) - 0.02, pz) for px, _, pz in pts]
        stroke(pts, 0.03, flat(color), head, profile="lens", off=0.03)
    mirror(b)


def glare_lids(head, mat, x, z, s, tilt=0.38, ink="#2a1a10", drop=0.0):
    """Heavy upper eyelids slanting down toward the nose, laid over eyes() at (x, z, size s): an angry glare."""
    def lid(side):
        b = -tilt * side
        cz = z + 0.2 * s - drop
        lx0 = x * side
        y = front_y(head, lx0, cz) - 0.03
        blob((lx0, y, cz), (0.19 * s, 0.06, 0.1 * s), mat, rot=(0, b, 0), line=0, seg=32, wrap=(head, 0.042))
        pts = []
        for lx in (-0.18 * s, -0.09 * s, 0, 0.09 * s, 0.18 * s):
            lz = -0.085 * s * (1 - 0.4 * (lx / (0.19 * s)) ** 2)
            px, pz = lx0 + lx * math.cos(b) + lz * math.sin(b), cz - lx * math.sin(b) + lz * math.cos(b)
            pts.append((px, front_y(head, px, pz) - 0.03, pz))
        stroke(pts, 0.05, flat(ink), head, profile="lens", off=0.048)
    mirror(lid)


# ---------- specs ----------
def gecko():
    # pest-gecko.png: bright leaf-green gecko, pale yellow belly and throat, darker green speckles, big dark glossy
    # eyes, wide smile, curled spotted tail, round sticky toe pads.
    c = {"fur": "#5cc93a", "fur_shade": "#3e9a2a", "fur_rim": "#a6ec6a", "belly": "#f2eaa0", "belly_shade": "#d6c878",
         "paw": "#5cc93a", "iris": "#4a2c16", "body": (0.27, 0.4, 0.2), "body_z": 0.3, "splay": 0.17, "leg_r": 0.075,
         "head_scale": (0.46, 0.42, 0.35), "head_z": 0.68, "neck": 0.02, "head_shape": snout_head,
         "tail": [(0, 0.42, 0.28), (0.02, 0.72, 0.16), (0.12, 0.98, 0.14), (0.3, 1.06, 0.2), (0.38, 0.92, 0.3),
                  (0.26, 0.84, 0.34)],
         "tail_r": 0.1, "tail_taper": 0.25}
    P = quad(c)
    head, body = P["head"], P["body"]
    hc, hh = center(head), half(head)
    jaw_patch(head, "#f2eaa0", "#d6c878")
    sn = snout(head, P["fur"], (0.36, 0.3, 0.18), dy=0.72, dz=-0.4)
    jaw_patch(sn, "#f2eaa0", "#d6c878", z=-0.55, sx=0.85, sz=0.5)
    sc, sh = center(sn), half(sn)
    toes(c, toon("#7ad850", "#4aa632"), r=0.035, reach=0.11)
    eyes(head, c, x=0.22, z=hc.z + hh.z * 0.38, size=1.3, iris="#4a2c16")
    grin(sn, sc.z + sh.z * 0.3, 0.3, width=0.034, curve=0.07)
    nostrils(sn, sc.z + sh.z * 0.85, x=0.07)
    dark = toon("#3e9a2a", "#2e7a1e")
    spots(head, dark, [(0.2, hc.y + 0.05, hc.z + hh.z * 0.85), (-0.14, hc.y + 0.12, hc.z + hh.z * 0.9, 0.8),
                       (0.02, hc.y + 0.22, hc.z + hh.z * 0.85, 0.7)], r=0.04)
    W, L, H = c["body"]
    sp = []
    for (u, v, s) in [(0.3, -0.3, 1), (-0.5, -0.1, 0.8), (0.6, 0.2, 0.9), (-0.2, 0.4, 1), (0.1, 0.1, 0.7),
                      (-0.8, 0.5, 0.8), (0.9, -0.4, 0.7)]:
        p, _ = ell_point((0, 0.08, c["body_z"]), (W, L, H), u, v)
        sp.append((p.x, p.y, p.z, s))
    spots(body, dark, sp, r=0.045)
    F = tail_frames(c["tail"], 100)
    R = tail_radius(c)
    spots_t = []
    for u in (0.15, 0.32, 0.5, 0.66):
        p, nn, t, _ = F[int(u * 99)]
        spots_t.append(tuple(p + nn * R(u)))
    for p in spots_t:
        blob(p, (0.035, 0.035, 0.035), dark, bone="tail", line=0, seg=12)

def skink():
    # pest-skink.png: glossy sky-blue skink, cream belly and chin, huge brown eyes, darker-blue scale lattice on the
    # crown, long tapering banded tail with a row of little dorsal scales.
    blue, dblue = "#3e9ee6", "#2468b4"
    c = {"fur": blue, "fur_shade": "#2a78c4", "fur_rim": "#9ad8ff", "belly": "#f8e2b8", "belly_shade": "#dcc092",
         "body": (0.25, 0.46, 0.18), "body_z": 0.26, "splay": 0.16, "leg_r": 0.065,
         "head_scale": (0.46, 0.42, 0.35), "head_z": 0.62, "neck": 0.04, "head_shape": snout_head,
         "tail": [(0, 0.5, 0.24), (0.03, 0.8, 0.14), (0.12, 1.08, 0.1), (0.26, 1.28, 0.1)],
         "tail_r": 0.11, "tail_taper": 0.12,
         "tail_mats": [toon(blue, "#2a78c4", "#9ad8ff"), toon(dblue, "#1a4e8c")],
         "tail_band": lambda u: 1 if (u > 0.12 and int(u * 9) % 2) else 0}
    P = quad(c)
    head, body = P["head"], P["body"]
    hc, hh = center(head), half(head)
    jaw_patch(head, "#f8e2b8", "#dcc092")
    sn = snout(head, P["fur"], (0.34, 0.3, 0.17), dy=0.72, dz=-0.42)
    jaw_patch(sn, "#f8e2b8", "#dcc092", z=-0.5, sx=0.88, sz=0.55)
    sc, sh = center(sn), half(sn)
    toes(c, toon("#5ab4f0", "#2a78c4"), r=0.03, reach=0.1)
    eyes(head, c, x=0.22, z=hc.z + hh.z * 0.36, size=1.5, iris="#8a5222")
    grin(sn, sc.z + sh.z * 0.3, 0.26, width=0.03, curve=0.05)
    nostrils(sn, sc.z + sh.z * 0.85, x=0.07, color="#173a66")
    lat = flat(dblue)
    lattice(head, lat, v0=0.05, v1=0.8)
    W, L, H = c["body"]
    sm = toon(dblue, "#1a4e8c")
    for k in range(6):
        v = -0.55 + k * 0.22
        p, n = ell_point((0, 0.08, c["body_z"]), (W, L, H), 0, v * math.pi / 2)
        plate(p, n, (0.07, 0.06, 0.025), sm)
    tail_spikes(c, sm, 7, 0.09, 0.05, start=0.05, end=0.7)

def chameleon():
    # pest-chameleon.png: leaf-green chameleon, cream belly and chin, big gold-brown eyes on bulging turrets, a
    # helmet casque, tightly curled tail. It shifts colours, so its sides carry teal and yellow camo bands.
    green, teal, gold = "#4cc04a", "#2fb3a4", "#e6d64a"
    gm, tm, ym = toon(green, "#34923a", "#a2ea86"), toon(teal, "#1f8a80"), toon(gold, "#c0b030")
    c = {"fur": green, "fur_shade": "#34923a", "fur_rim": "#a2ea86", "belly": "#f6e6b4", "belly_shade": "#dccb90",
         "body": (0.26, 0.38, 0.25), "body_z": 0.36, "splay": 0.12, "leg_r": 0.07,
         "body_shape": lambda x, y, z: (x * (1 - 0.15 * max(z, 0)), y, z * (1.12 if z > 0 else 1)),
         "head_scale": (0.44, 0.4, 0.36), "head_z": 0.72, "neck": 0.03, "head_shape": snout_head,
         "tail": [(0, 0.42, 0.32), (0, 0.66, 0.24), (0, 0.88, 0.26), (0, 1.02, 0.4), (0, 0.98, 0.56),
                  (0, 0.86, 0.6), (0, 0.78, 0.5), (0, 0.84, 0.42), (0, 0.9, 0.47)],
         "tail_r": 0.085, "tail_taper": 0.35, "tail_mats": [gm, tm, ym],
         "tail_band": lambda u: (0, 1, 0, 2)[int(u * 10) % 4] if u < 0.75 else 0}
    P = quad(c)
    head, body = P["head"], P["body"]
    hc, hh = center(head), half(head)
    jaw_patch(head, "#f6e6b4", "#dccb90")
    sn = snout(head, gm, (0.3, 0.26, 0.17), dy=0.75, dz=-0.4)
    jaw_patch(sn, "#f6e6b4", "#dccb90", z=-0.5, sx=0.88, sz=0.55)
    sc, sh = center(sn), half(sn)
    # casque: a raised helmet ridge running back over the crown
    blob((0, hc.y + hh.y * 0.4, hc.z + hh.z * 0.7), (0.1, 0.3, 0.16), gm, rot=(-0.5, 0, 0), line=0.026, seg=40)
    # eye turrets
    def turret(side):
        ex, ez, ey = 0.25 * side, hc.z + hh.z * 0.32, hc.y - hh.y * 0.6
        t = blob((ex, ey, ez), (0.19, 0.18, 0.19), gm, line=0.022, seg=40)
        a = 0.55 * side
        eye_on(t, c, ex + math.sin(a) * 0.2, ez + 0.02, ey - math.cos(a) * 0.2, s=1.35, iris="#9a6a1a", side=side,
               turn=a)
    mirror(turret)
    grin(sn, sc.z + sh.z * 0.25, 0.22, width=0.028, curve=0.045)
    nostrils(sn, sc.z + sh.z * 0.85, x=0.06, color="#1e5a22")
    toes(c, toon("#62d05a", "#34923a"), r=0.04, n=2, reach=0.09, spread=0.9)
    W, L, H = c["body"]
    bc = (0, 0.08, c["body_z"])
    for side in (-1, 1):
        for k, (v, m) in enumerate([(-0.45, tm), (-0.1, ym), (0.25, tm), (0.55, ym)]):
            pts = [tuple(ell_point(bc, (W * 1.02, L, H * 1.06), side * u, v + 0.12 * (u - 0.9))[0])
                   for u in (0.35, 0.65, 0.95, 1.25, 1.5)]
            stroke(pts, 0.1, flat(teal if m is tm else gold), body, profile="lens", off=0.008)
    spots(head, tm, [(0.14, hc.y + 0.12, hc.z + hh.z * 0.6, 0.8), (-0.2, hc.y + 0.18, hc.z + hh.z * 0.45, 0.7)],
          r=0.04)

def armadillo():
    # pest-armadillo.png: golden-tan armadillo lizard in heavy armour: cream belly and chin, rows of gold scale
    # plates down the back, ice-blue plates on the crown, spiny sides and a spiky ringed tail.
    tan, gold, ice = "#d9b56c", "#c4973e", "#bfe6f6"
    tm = toon(tan, "#a9834a", "#f4dca0")
    pm = toon("#e8b848", "#a8782a", "#fff0b0")
    im = toon(ice, "#86b6cc", "#ffffff")
    c = {"fur": tan, "fur_shade": "#a9834a", "fur_rim": "#f4dca0", "belly": "#f8eed6", "belly_shade": "#ddcfae",
         "body": (0.3, 0.4, 0.23), "body_z": 0.34, "splay": 0.14, "leg_r": 0.08, "limb": gold, "limb_shade": "#94702c",
         "head_scale": (0.46, 0.42, 0.36), "head_z": 0.7, "neck": 0.03, "head_shape": snout_head,
         "tail": [(0, 0.46, 0.3), (0.02, 0.74, 0.2), (0.1, 1.0, 0.16), (0.24, 1.18, 0.18)],
         "tail_r": 0.11, "tail_taper": 0.25, "tail_mats": [tm, pm],
         "tail_band": lambda u: int(u * 8) % 2}
    P = quad(c)
    head, body = P["head"], P["body"]
    hc, hh = center(head), half(head)
    jaw_patch(head, "#f8eed6", "#ddcfae")
    sn = snout(head, tm, (0.34, 0.3, 0.17), dy=0.72, dz=-0.42)
    jaw_patch(sn, "#f8eed6", "#ddcfae", z=-0.5, sx=0.88, sz=0.55)
    sc, sh = center(sn), half(sn)
    eyes(head, c, x=0.22, z=hc.z + hh.z * 0.34, size=1.3, iris="#6a3c18")
    grin(sn, sc.z + sh.z * 0.3, 0.24, width=0.028, curve=0.04)
    nostrils(sn, sc.z + sh.z * 0.85, x=0.07, color="#5a3a14")
    # ice-blue crown plates: one big centre scale and a ring of smaller ones over the top and back of the head
    for u, v, r in [(0, 0.05, 0.1), (0, 0.42, 0.095), (0, 0.78, 0.085), (-0.62, 0.2, 0.08), (0.62, 0.2, 0.08),
                    (-0.58, 0.62, 0.075), (0.58, 0.62, 0.075), (-1.1, 0.45, 0.065), (1.1, 0.45, 0.065)]:
        p, n = surf(head, u, v)
        plate(p, n, (r, r * 0.95, 0.026), im, line=0.013)
    # armour: rows of plates down the back, spines along both flanks
    W, L, H = c["body"]
    bc = (0, 0.08, c["body_z"])
    for row, u in enumerate((-0.75, -0.25, 0.25, 0.75)):
        for k in range(5):
            v = (-0.62 + k * 0.32 + (0.16 if row % 2 else 0)) * math.pi / 2
            if abs(v) > 1.2:
                continue
            p, n = ell_point(bc, (W, L, H), u, v)
            plate(p, n, (0.1, 0.09, 0.022), pm, line=0.012)
    for side in (-1, 1):
        for k in range(4):
            v = (-0.45 + k * 0.3) * math.pi / 2
            p, n = ell_point(bc, (W, L, H), 1.45 * side, v)
            spike(p, n, 0.11, 0.045, pm, lean=(0, 0.3, 0.25))
    tail_spikes(c, pm, 6, 0.1, 0.05, start=0.06, end=0.75)
    F = tail_frames(c["tail"], 200)
    R = tail_radius(c)
    for u in (0.12, 0.37, 0.62):
        p, nn, t, _ = F[int(u * 199)]
        side_n = t.cross(nn).normalized()
        for sgn in (-1, 1):
            spike(p + side_n * sgn * R(u) * 0.9, side_n * sgn, 0.08, 0.04, pm, bone="tail", lean=tuple(t * 0.6))

def frilled():
    # pest-frilled.png: tangerine frilled lizard, cream belly and chin, a spiky little crest, big brown eyes and an
    # open toothy mouth. It frightens pets, so the neck frill is flared wide open (red-orange, yellow ring, dark ribs).
    orange = "#f29a3c"
    om = toon(orange, "#c8702a", "#ffd08a")
    c = {"fur": orange, "fur_shade": "#c8702a", "fur_rim": "#ffd08a", "belly": "#f9ecd0", "belly_shade": "#e0cca6",
         "body": (0.27, 0.4, 0.22), "body_z": 0.34, "splay": 0.14, "leg_r": 0.075,
         "head_scale": (0.44, 0.4, 0.36), "head_z": 0.7, "neck": 0.03, "head_shape": snout_head,
         "tail": [(0, 0.44, 0.3), (0.02, 0.72, 0.2), (0.08, 0.98, 0.2), (0.12, 1.16, 0.32), (0.06, 1.18, 0.44)],
         "tail_r": 0.09, "tail_taper": 0.15}
    P = quad(c)
    head, body = P["head"], P["body"]
    hc, hh = center(head), half(head)
    frill((0, hc.y + hh.y * 0.45, hc.z - 0.06), (0.78, 0.6), toon("#e8552c", "#b83a1e", "#ff9a6a"),
          toon("#ffd24a", "#e0a82a"), flat("#8a2a14"))
    jaw_patch(head, "#f9ecd0", "#e0cca6")
    sn = snout(head, om, (0.33, 0.3, 0.18), dy=0.72, dz=-0.42)
    jaw_patch(sn, "#f9ecd0", "#e0cca6", z=-0.5, sx=0.88, sz=0.55)
    sc, sh = center(sn), half(sn)
    eyes(head, c, x=0.21, z=hc.z + hh.z * 0.32, size=1.25, iris="#7a3a14")
    brows(head, hc.z + hh.z * 0.74, x=0.21, angry=0.045)
    grin(sn, sc.z + sh.z * 0.3, 0.22, width=0.026, curve=0.05, open_=True, teeth=4, tongue=True)
    nostrils(sn, sc.z + sh.z * 0.85, x=0.06, color="#6a3010")
    # spiky little crest over the crown and down the neck
    for k, v in enumerate((0.0, 0.3, 0.6, 0.9)):
        p, n = surf(head, 0, v)
        spike(p, n, 0.16 - k * 0.025, 0.055 - k * 0.006, om, lean=(0, 0.45, 0))
    back_ridge(c, om, 5, 0.08, 0.035, v0=-0.5, v1=0.7)

def iguana():
    # pest-iguana.png (mini-boss): a big, heavy green iguana, cream belly and chin, pale-green scale dots, a row of
    # orange-gold spines from the crown down the back to the tail, a hanging dewlap and a banded tail.
    INFO["ortho"] = 3.6
    INFO["stride"] = 0.75
    INFO["wiggle"] = 1.3
    green = "#4fb64a"
    gm = toon(green, "#36883a", "#9ee08a")
    sm = toon("#f4a82a", "#c87a1a", "#ffe08a")
    c = {"fur": green, "fur_shade": "#36883a", "fur_rim": "#9ee08a", "belly": "#f6ecc4", "belly_shade": "#dccd9a",
         "body": (0.42, 0.56, 0.31), "body_z": 0.46, "splay": 0.2, "leg_r": 0.115,
         "head_scale": (0.6, 0.54, 0.47), "head_z": 0.98, "neck": 0.06, "head_shape": snout_head,
         "tail": [(0, 0.62, 0.42), (0.03, 0.98, 0.26), (0.14, 1.32, 0.18), (0.34, 1.56, 0.2), (0.5, 1.62, 0.3)],
         "tail_r": 0.16, "tail_taper": 0.15, "tail_mats": [gm, toon("#2f7a34", "#215a26")],
         "tail_band": lambda u: 1 if (u > 0.15 and int(u * 10) % 2) else 0}
    P = quad(c)
    head, body = P["head"], P["body"]
    hc, hh = center(head), half(head)
    jaw_patch(head, "#f6ecc4", "#dccd9a")
    sn = snout(head, gm, (0.44, 0.38, 0.23), dy=0.72, dz=-0.42, line=0.028)
    jaw_patch(sn, "#f6ecc4", "#dccd9a", z=-0.5, sx=0.88, sz=0.55)
    sc, sh = center(sn), half(sn)
    # dewlap: a rounded flap hanging under the chin
    blob((0, hc.y - hh.y * 0.4, hc.z - hh.z * 1.0), (0.12, 0.3, 0.24), toon("#e8dca8", "#c8b880"), line=0.024,
         shape=lambda x, y, z: (x, y * (1 - 0.3 * z), z * (1.2 if z < 0 else 1)))
    eyes(head, c, x=0.27, z=hc.z + hh.z * 0.32, size=1.5, iris="#7a4418")
    brows(head, hc.z + hh.z * 0.72, x=0.27, color="#2a5a22", angry=0.03)
    grin(sn, sc.z + sh.z * 0.3, 0.3, width=0.034, curve=0.06)
    nostrils(sn, sc.z + sh.z * 0.85, x=0.09, color="#1e4a1a")
    toes(c, toon("#5cc456", "#36883a"), r=0.045, reach=0.15)
    # pale scale dots on the cheeks and flanks
    dots = toon("#8ed87a", "#6ab85a")
    spots(head, dots, [(s * 0.45, hc.y - hh.y * 0.1, hc.z - hh.z * 0.15, 1) for s in (-1, 1)] +
          [(s * 0.5, hc.y + hh.y * 0.2, hc.z + hh.z * 0.05, 0.7) for s in (-1, 1)], r=0.06)
    W, L, H = c["body"]
    bc = (0, 0.08, c["body_z"])
    sp = []
    for (u, v, k) in [(0.8, -0.3, 1), (-0.8, -0.2, 1), (1.1, 0.25, 0.8), (-1.05, 0.3, 0.8), (0.55, 0.55, 0.7),
                      (-0.55, 0.6, 0.7)]:
        p, _ = ell_point(bc, (W, L, H), u, v)
        sp.append((p.x, p.y, p.z, k))
    spots(body, dots, sp, r=0.07)
    # spines: crown, neck and back, then down the tail
    for k, v in enumerate((-0.1, 0.25, 0.6, 0.95)):
        p, n = surf(head, 0, v)
        spike(p, n, 0.22 - k * 0.02, 0.075, sm, lean=(0, 0.4, 0))
    back_ridge(c, sm, 6, 0.22, 0.075, v0=-0.8, v1=0.75)
    tail_spikes(c, sm, 6, 0.17, 0.07, start=0.05, end=0.7)

def boss_crown(at, r, **kw):
    """The kit's crown(), moved to sit on a head that is not at x = y = 0."""
    n = len(PARTS)
    crown(at[2], r=r, **kw)
    for o, _ in PARTS[n:]:
        o.location.x += at[0]
        o.location.y += at[1]

def forked_tongue(start, length, mat, droop=0.1, fork=0.09):
    x, y, z = start
    tip = (x, y - length, z - droop)
    tube([start, (x, y - length * 0.55, z - droop * 0.3), tip], lambda u: 0.035 - 0.008 * u, [mat], n=14, ring=10,
         line=0.014)
    for sd in (-1, 1):
        tube([tip, (x + fork * 0.6 * sd, tip[1] - fork * 0.7, tip[2] - 0.01), (x + fork * sd, tip[1] - fork, tip[2] + 0.01)],
             lambda u: 0.026 * (1 - 0.7 * u), [mat], n=10, ring=8, line=0.012)

def komodo():
    # Komodo Overlord (boss, no sprite): a huge, heavy olive-grey komodo dragon in bronze armour plates, ridge of
    # ivory spikes, red war paint, glaring amber eyes under bony brows, fangs and a flicking forked tongue, crowned.
    INFO["ortho"] = 4.8
    INFO["stride"] = 0.6
    INFO["wiggle"] = 1.4
    skin = "#8c8462"
    km = toon(skin, "#615a42", "#c8bc8e")
    am = toon("#b8823e", "#7a5226", "#f6d080")       # bronze armour
    bone_m = toon("#f4ecd4", "#cfc3a0")
    paint = flat("#d8302a")
    c = {"fur": skin, "fur_shade": "#615a42", "fur_rim": "#c8bc8e", "belly": "#ddd0aa", "belly_shade": "#bcae88",
         "body": (0.56, 0.72, 0.38), "body_z": 0.56, "splay": 0.26, "leg_r": 0.16,
         "head_scale": (0.74, 0.64, 0.54), "head_z": 1.16, "neck": 0.1, "head_shape": snout_head,
         "tail": [(0, 0.78, 0.5), (0.04, 1.2, 0.3), (0.22, 1.56, 0.2), (0.48, 1.76, 0.22), (0.68, 1.8, 0.32)],
         "tail_r": 0.22, "tail_taper": 0.12}
    P = quad(c)
    head, body = P["head"], P["body"]
    hc, hh = center(head), half(head)
    jaw_patch(head, "#ddd0aa", "#bcae88")
    sn = snout(head, km, (0.56, 0.46, 0.27), dy=0.72, dz=-0.42, line=0.034)
    jaw_patch(sn, "#ddd0aa", "#bcae88", z=-0.5, sx=0.88, sz=0.55)
    sc, sh = center(sn), half(sn)
    eyes(head, c, x=0.32, z=hc.z + hh.z * 0.28, size=1.6, iris="#f0a81e")
    glare_lids(head, km, x=0.32, z=hc.z + hh.z * 0.28, s=1.6, tilt=0.5, drop=0.02)
    lattice(head, flat("#6a6246"), v0=0.4, v1=0.95, u0=-0.8, u1=0.8, n=5, width=0.022)
    mz = sc.z + sh.z * 0.28
    grin(sn, mz, 0.4, width=0.04, curve=0.05, open_=True, teeth=0)
    for sd in (-1, 1):                                   # two big fangs
        fx = 0.17 * sd
        cone((fx, front_y(sn, fx, mz) - 0.015, mz - 0.06), (math.pi, 0, 0), 0.04, 0.11, bone_m, line=0.01, verts=12)
    forked_tongue((0, front_y(sn, 0, mz - 0.06) + 0.04, mz - 0.07), 0.34, toon("#e8506e", "#b83250"))
    nostrils(sn, sc.z + sh.z * 0.85, x=0.12, color="#2e2a1a")
    # war paint: two slashes on each side of the snout, a stripe down its middle
    for sd in (-1, 1):
        for u0 in (0.5, 0.9):
            pts = [tuple(surf(sn, sd * (u0 + 0.15 * t), -0.25 - 0.7 * t)[0]) for t in (0, 0.33, 0.66, 1)]
            stroke(pts, 0.075, paint, sn, profile="taper", off=0.012)
    stroke([tuple(surf(sn, 0, v)[0]) for v in (-1.0, -0.75, -0.5, -0.25)], 0.07, paint, sn, profile="lens", off=0.012)
    boss_crown((0, hc.y + hh.y * 0.12, hc.z + hh.z * 0.84), 0.34, h=0.28)
    toes(c, bone_m, r=0.05, reach=0.2, spread=0.5)
    # armour: overlapping bronze plates down the back, big shoulder pauldrons, ivory spikes along the spine
    W, L, H = c["body"]
    bc = (0, 0.08, c["body_z"])
    for row, u in enumerate((-0.9, -0.45, 0.0, 0.45, 0.9)):
        for k in range(5):
            v = (-0.55 + k * 0.27 + (0.13 if row % 2 else 0)) * math.pi / 2
            p, n = ell_point(bc, (W, L, H), u, v)
            plate(p, n, (0.15, 0.13, 0.02), am, line=0.016)
    for sd in (-1, 1):
        p, n = ell_point(bc, (W, L, H), 1.05 * sd, -0.55)
        plate(p, n, (0.24, 0.22, 0.06), am, line=0.022)
        for k in range(2):
            q, m = ell_point(bc, (W * 1.06, L, H * 1.12), (0.95 + 0.25 * k) * sd, -0.62 + 0.2 * k)
            spike(q, m, 0.16, 0.055, bone_m)
        for k in range(3):                               # red paint bands across the flanks
            pts = [tuple(ell_point(bc, (W, L, H), sd * uu, (0.0 + 0.28 * k) + 0.1 * (uu - 1.3))[0])
                   for uu in (0.9, 1.2, 1.5, 1.8)]
            stroke(pts, 0.11, paint, body, profile="lens", off=0.012)
    back_ridge(c, bone_m, 6, 0.24, 0.08, v0=-0.75, v1=0.8)
    tail_spikes(c, bone_m, 6, 0.2, 0.075, start=0.05, end=0.7)
    F = tail_frames(c["tail"], 200)
    R = tail_radius(c)
    for u in (0.12, 0.3, 0.48):
        p, nn, t, _ = F[int(u * 199)]
        side_n = t.cross(nn).normalized()
        for sgn in (-1, 1):
            q = p + (side_n * sgn * 0.6 + nn * 0.75).normalized() * R(u) * 0.95
            plate(q, (side_n * sgn * 0.6 + nn * 0.75), (0.11, 0.1, 0.025), am, bone="tail", line=0.014)

SPECS = {"gecko": gecko, "skink": skink, "chameleon": chameleon, "armadillo": armadillo, "frilled": frilled,
         "iguana": iguana, "komodo": komodo}
