"""Shared cel-shading kit for Pet Defense's Blender renders (pets and pests).

Toon materials (two-tone ramp + emission), inverted-hull outlines, and primitive builders (blob, cone, torus,
swept tube, painted stroke). Every builder registers its object in PARTS as (object, bone) so the calling
script can parent it to a rig. Import after bpy.ops.wm.read_factory_settings(), since it creates the outline
material on import.
"""
import math
import bmesh
import bpy
from mathutils import Vector

# ---------- materials ----------
def hexrgb(h):
    h = h.lstrip("#")
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb], 1.0)

_mats = {}
def toon(base, shade=None, rim=None):
    """Two-tone cel material: lit side -> base, shadow side -> shade (hard step)."""
    key = (base, shade, rim)
    if key in _mats:
        return _mats[key]
    if shade is None:
        shade = "#" + "".join(f"{int(int(base[i:i + 2], 16) * 0.78):02x}" for i in (1, 3, 5))
    m = bpy.data.materials.new("Toon" + base)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
    s2rgb = nt.nodes.new("ShaderNodeShaderToRGB")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    ramp.color_ramp.elements[0].color = hexrgb(shade)
    ramp.color_ramp.elements[1].position = 0.3
    ramp.color_ramp.elements[1].color = hexrgb(base)
    if rim:
        ramp.color_ramp.elements.new(0.92).color = hexrgb(rim)
    emit = nt.nodes.new("ShaderNodeEmission")
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(diff.outputs[0], s2rgb.inputs[0])
    nt.links.new(s2rgb.outputs[0], ramp.inputs[0])
    nt.links.new(ramp.outputs[0], emit.inputs[0])
    nt.links.new(emit.outputs[0], out.inputs[0])
    _mats[key] = m
    return m

def flat(color):
    key = ("flat", color)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new("Flat" + color)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    emit = nt.nodes.new("ShaderNodeEmission")
    emit.inputs[0].default_value = hexrgb(color)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(emit.outputs[0], out.inputs[0])
    _mats[key] = m
    return m

INK = "#3b2412"
OUTLINE = flat(INK)
OUTLINE.use_backface_culling = True   # inverted hull: only its back faces show
del _mats[("flat", INK)]              # so flat(INK) for a decal gets its own, unculled material

# ---------- geometry ----------
PARTS = []  # (object, bone) — parented to the rig once it exists

def outline(obj, thickness):
    obj.data.materials.append(OUTLINE)
    mod = obj.modifiers.new("Outline", "SOLIDIFY")
    mod.thickness = thickness
    mod.offset = 1.0
    mod.use_flip_normals = True
    mod.material_offset = len(obj.data.materials) - 1
    mod.use_rim = False

def activate(o):
    for x in bpy.context.selected_objects:
        x.select_set(False)
    o.select_set(True)
    bpy.context.view_layer.objects.active = o

def finish(o, mats, bone, line, smooth=True):
    activate(o)
    if smooth:
        bpy.ops.object.shade_smooth()
    for m in mats if isinstance(mats, (list, tuple)) else [mats]:
        o.data.materials.append(m)
    if line:
        outline(o, line)
    PARTS.append((o, bone))
    return o

def wrap_onto(o, target, off):
    """Bake o onto target's surface (rest pose), so face parts follow the head's curve from every yaw."""
    hull = target.modifiers.get("Outline")
    if hull:
        hull.show_viewport = False
    sw = o.modifiers.new("Wrap", "SHRINKWRAP")
    sw.target, sw.wrap_method, sw.offset = target, "NEAREST_SURFACEPOINT", off
    activate(o)
    bpy.ops.object.modifier_apply(modifier="Wrap")
    if hull:
        hull.show_viewport = True

def blob(loc, scale, mat, bone="spine", line=0.03, rot=(0, 0, 0), seg=40, shape=None, cut=None, wrap=None):
    """Ellipsoid. shape(x, y, z) reshapes the unit sphere before scaling; cut(x, y, z) -> True deletes a vertex."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=1, location=(0, 0, 0))
    o = bpy.context.object
    if shape:
        for v in o.data.vertices:
            v.co = Vector(shape(*v.co))
    if cut:
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if cut(*v.co)], context="VERTS")
        bm.to_mesh(o.data)
        bm.free()
    o.scale = scale
    o.rotation_euler = rot
    o.location = loc
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if wrap:
        wrap_onto(o, *wrap)
    return finish(o, mat, bone, line)

def cone(loc, rot, r, depth, mat, bone="spine", line=0.025, scale=(1, 1, 1), verts=28, r2=0.0):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=depth, location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, mat, bone, line)

def torus(loc, major, minor, scale, mat, bone="spine", line=0.02, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=48, minor_segments=12,
                                     location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return finish(o, mat, bone, line)

def spline(pts, n):
    """Catmull-Rom through pts, n samples."""
    P = [Vector(p) for p in pts]
    P = [P[0]] + P + [P[-1]]
    segs = len(pts) - 1
    out = []
    for i in range(n):
        u = i / (n - 1) * segs
        k = min(int(u), segs - 1)
        t = u - k
        p0, p1, p2, p3 = P[k], P[k + 1], P[k + 2], P[k + 3]
        out.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    return out

def tube(pts, radius, mats, bone="spine", line=0.025, n=28, ring=18, band=None, wrap=None):
    """Swept tube through pts. radius(u) tapers it; band(u) -> material index (stripes)."""
    P = spline(pts, n)
    bm = bmesh.new()
    rings, prev = [], None
    for i, p in enumerate(P):
        t = (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]).normalized()
        if prev is None:
            ref = Vector((0, 0, 1)) if abs(t.z) < 0.9 else Vector((1, 0, 0))
            nn = t.cross(ref).normalized()
        else:
            nn = (prev - t * prev.dot(t)).normalized()
        prev = nn
        b = t.cross(nn)
        r = max(radius(i / (n - 1)), 0.002)
        rings.append([bm.verts.new(p + r * (math.cos(a) * nn + math.sin(a) * b))
                      for a in (2 * math.pi * j / ring for j in range(ring))])
    for i in range(n - 1):
        for j in range(ring):
            f = bm.faces.new((rings[i][j], rings[i][(j + 1) % ring], rings[i + 1][(j + 1) % ring], rings[i + 1][j]))
            f.material_index = band((i + 0.5) / (n - 1)) if band else 0
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("tube")
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new("tube", me)
    bpy.context.scene.collection.objects.link(o)
    if wrap:
        wrap_onto(o, *wrap)
    return finish(o, mats, bone, line)

def stroke(pts, width, mat, target, bone="spine", n=20, profile="lens", off=0.007):
    """A painted mark (stripe, lash) laid onto target's surface: a ribbon shrinkwrapped and baked in rest pose."""
    P = spline(pts, n)
    c = sum((target.matrix_world @ Vector(b) for b in target.bound_box), Vector()) / 8
    bm = bmesh.new()
    rows = []
    for i, p in enumerate(P):
        u = i / (n - 1)
        t = (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]).normalized()
        side = t.cross((p - c).normalized()).normalized()
        w = width * {"lens": math.sin(math.pi * u) ** 0.7, "taper": (1 - u) ** 0.8 * min(1, u * 6 + 0.35),
                     "even": 1.0}[profile] / 2
        rows.append((bm.verts.new(p - side * w), bm.verts.new(p + side * w)))
    for i in range(n - 1):
        f = bm.faces.new((rows[i][0], rows[i + 1][0], rows[i + 1][1], rows[i][1]))
        if f.normal.dot(f.calc_center_median() - c) < 0:
            f.normal_flip()
    me = bpy.data.meshes.new("stroke")
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new("stroke", me)
    bpy.context.scene.collection.objects.link(o)
    wrap_onto(o, target, off)
    return finish(o, mat, bone, 0)

def mirror(fn):
    for side in (-1, 1):
        fn(side)

def side_bone(kind, side):
    return f"{kind}.{'L' if side < 0 else 'R'}"

# ---------- shapes (unit-sphere deformers) ----------
def gauss(v, mu, sig):
    return math.exp(-((v - mu) / sig) ** 2)

