"""The leather bag for the Stores page. Built in Blender, exported with baked shading."""
import bpy, bmesh, numpy as np, math, sys
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
W, H, D0, D1 = .285, .200, .115, .058           # width, height, depth at base and top
def sup(t, a, b, n): c, s = math.cos(t), math.sin(t); return a * abs(c) ** (2 / n) * (1 if c >= 0 else -1), b * abs(s) ** (2 / n) * (1 if s >= 0 else -1)
def depth(y): k = y / H; return (D0 + (D1 - D0) * k ** 1.25) / 2
def width(y): k = y / H; return W / 2 * (1 - .085 * k)
def mesh(name, V, F, uv=None, mat=None, smooth=True):
    m = bpy.data.meshes.new(name); m.from_pydata([tuple(v) for v in V], [], F); m.update()
    if uv is not None:
        l = m.uv_layers.new(name='UVMap')
        for p in m.polygons:
            for li in p.loop_indices: l.data[li].uv = uv[m.loops[li].vertex_index]
    if smooth: m.shade_smooth()
    o = bpy.data.objects.new(name, m); sc.collection.objects.link(o)
    if mat: m.materials.append(MAT[mat])
    return o
MAT = {n: bpy.data.materials.new(n) for n in ('leather', 'edge', 'metal', 'thread')}
# --- body: lofted superellipse with a soft belly
nu, nv = 160, 44; V, F, uv = [], [], []
for j in range(nv + 1):
    k = j / nv; y = H * k; r = min(1, (k / .07) ** .5) if k < .07 else 1
    base = .985 - .10 * (1 - r)
    for i in range(nu + 1):
        t = 2 * math.pi * i / nu; belly = 1 + .10 * math.sin(math.pi * min(1, k * 1.05)) * (abs(math.sin(t)) ** 3)
        x, z = sup(t, width(y) * base, depth(y) * base * belly, 5.5 - 2.2 * k); V.append((x, z, y)); uv.append((i / nu * 5.6, k * 1.4))
for j in range(nv):
    for i in range(nu): a = j * (nu + 1) + i; F.append((a, a + 1, a + nu + 2, a + nu + 1))
for ring, y in ((0, 0), (nv, H)):
    c = len(V); V.append((0, 0, y - (.0 if ring else -.0))); uv.append((0, 0)); s = ring * (nu + 1)
    for i in range(nu): F.append((c, s + i + 1, s + i) if ring == 0 else (c, s + i, s + i + 1))
body = mesh('body', V, F, uv, 'leather')
# --- flap: a sheet that leaves the back, folds over the top and rounds off at the front
def spine(s):  # s metres along the flap from the back edge -> (z depth, y height), outside the body
    back = .085; top = 2 * depth(H) + .016; 
    if s < back: y = H - back + s; return depth(y) + .0045, y
    s -= back; R = (2 * depth(H) + .009) / 2; arc = math.pi * R * .62
    if s < arc: a = s / arc * math.pi; return R * math.cos(a), H + R * .42 * math.sin(a) + .003
    s -= arc; y = H - s; b = 1 + .10 * math.sin(math.pi * min(1, y / H * 1.05)); return -(depth(y) * b * .985 + .0045 + .004 * math.sin(min(1, s / .12) * math.pi)), y
R = (2 * depth(H) + .009) / 2; ARC = math.pi * R * .62; LEN = .085 + ARC + .134
def flapw(s): return width(H) * 1.012 + .004
fu, fv = 120, 150; P = np.zeros((fv + 1, fu + 1, 3)); inside = np.zeros((fv + 1, fu + 1))
def edgeline(x):  # how long the flap is at x
    k = abs(x) / flapw(0); return LEN - .066 * k ** 3.2
V, F, uv = [], [], []
for j in range(fv + 1):
    for i in range(fu + 1):
        x = (i / fu * 2 - 1) * flapw(0); L = edgeline(x); s = L * j / fv; z, y = spine(s); round_ = 1 - .012 * (abs(x) / flapw(0)) ** 8
        V.append((x, -(-z) if False else -z * -1 * -1 * -1, y)); uv.append((x * 14, s * 14))
for j in range(fv):
    for i in range(fu): a = j * (fu + 1) + i; F.append((a, a + 1, a + fu + 2, a + fu + 1))
flap = mesh('flap', V, F, uv, 'leather'); flap.data.materials.append(MAT['edge'])
m = flap.modifiers.new('s', 'SOLIDIFY'); m.thickness = .0034; m.offset = 0; m.material_offset_rim = 1; b = flap.modifiers.new('b', 'BEVEL'); b.width = .0011; b.segments = 3; b.limit_method = 'ANGLE'
# --- helpers
def tube(name, pts, r, mat, seg=14, closed=False, uvs=20):
    pts = [Vector(p) for p in pts]; n = len(pts); V, F, uv = [], [], []; up = Vector((0, 1, 0)); L = 0
    for i, p in enumerate(pts):
        a = pts[(i - 1) % n] if (closed or i) else pts[0]; c = pts[(i + 1) % n] if (closed or i < n - 1) else pts[-1]; t = (c - a).normalized()
        s = t.cross(up); s = s.normalized() if s.length > 1e-4 else Vector((1, 0, 0)); u = s.cross(t); L += (p - pts[i - 1]).length if i else 0; rr = r(i / (n - 1)) if callable(r) else r
        for k in range(seg + 1): q = 2 * math.pi * k / seg; V.append(p + (s * math.cos(q) + u * math.sin(q)) * rr); uv.append((L * uvs, k / seg * .5))
    for i in range(n if closed else n - 1):
        for k in range(seg): a, b2 = i * (seg + 1) + k, ((i + 1) % n) * (seg + 1) + k; F.append((a, b2, b2 + 1, a + 1))
    if not closed: F += [tuple(range(seg)), tuple((n - 1) * (seg + 1) + k for k in range(seg))[::-1]]
    return mesh(name, V, F, uv, mat)
# --- piping: follows the real corners of the body
def skin(t, k):
    r = min(1, (k / .07) ** .5) if k < .07 else 1; base = .985 - .10 * (1 - r); y = H * k
    belly = 1 + .10 * math.sin(math.pi * min(1, k * 1.05)) * (abs(math.sin(t)) ** 3); x, z = sup(t, width(y) * base, depth(y) * base * belly, 5.5 - 2.2 * k); return (x, z, y)
for q in (1, 3, 5, 7): tube('piping', [skin(q * math.pi / 4, k) for k in np.linspace(.055, .97, 50)], .0017, 'leather', 10)
tube('piping', [skin(t, .055) for t in np.linspace(0, 2 * math.pi, 260, endpoint=False)], .0017, 'leather', 10, True)
# --- stitching along the flap edge
def on_flap(x, s, lift=.0021): z, y = spine(s); return Vector((x, z, y)) 
def stitch(path, gap=.0062, ln=.0040, r=.00062):
    pts = [Vector(p) for p in path]; acc = 0; out = []
    cum = [0]
    for a, b in zip(pts, pts[1:]): cum.append(cum[-1] + (b - a).length)
    def at(d): i = min(np.searchsorted(cum, d) , len(cum) - 1); i = max(1, i); q = (d - cum[i - 1]) / max(1e-9, cum[i] - cum[i - 1]); return pts[i - 1].lerp(pts[i], q)
    d = gap
    while d < cum[-1] - gap: tube('st', [at(d + ln * t) for t in (0, .5, 1)], lambda k: r * (1 - .35 * abs(2 * k - 1)), 'thread', 6); d += gap
inset = .0065; path = []
for s in np.linspace(.004, edgeline(flapw(0)) - .014, 60): path.append((s, -1))
edge = []
xs = np.linspace(-flapw(0) + inset, flapw(0) - inset, 120)
left = [on_flap(-flapw(0) + inset, s) for s in np.linspace(.006, edgeline(flapw(0) - inset) - inset, 80)]
front = [on_flap(x, edgeline(x) - inset) for x in xs]; right = [on_flap(flapw(0) - inset, s) for s in np.linspace(edgeline(flapw(0) - inset) - inset, .006, 80)]
def out(ps):
    r = []
    for p in ps: n = Vector((0, p.y, max(0, p.z - H) * 3)); n = n.normalized() if n.length > 0 else Vector((0, 0, 1)); r.append(p + n * .0023)
    return r
stitch(out(left + front[1:-1] + right))
# --- clasp: plate, turning bar
def disc(name, r, h, loc, mat, seg=72, bev=.0011, sx=1):
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=h, location=loc, rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.scale.x = sx; bpy.ops.object.transform_apply(scale=True, rotation=True, location=False)
    o.data.materials.append(MAT[mat]); m = o.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = 4; m.limit_method = 'ANGLE'; o.data.shade_smooth(); return o
z0, y0 = spine(LEN - .030); yy = z0 - .0022
disc('plate', .0165, .0034, (0, yy, y0), 'metal'); disc('inner', .0118, .0050, (0, yy - .0006, y0), 'metal')
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, yy - .0068, y0)); bar = bpy.context.object; bar.scale = (.0058, .0085, .0235); bpy.ops.object.transform_apply(scale=True); bar.data.materials.append(MAT['metal'])
m = bar.modifiers.new('b', 'BEVEL'); m.width = .0026; m.segments = 6; bar.data.shade_smooth()
# --- handle: an arch held by two rings
hx = .070; top = H + .112
arch = [(hx * math.cos(a) * (1 - .06 * math.sin(a)), 0, H + .030 + (top - H - .030) * math.sin(a) ** .82) for a in np.linspace(0.02, math.pi - .02, 72)]
tube('handle', arch, lambda k: .0062 - .0012 * abs(2 * k - 1) ** 4, 'leather', 22)
for s in (1, -1):
    x = s * hx * .995; tube('ring', [(x + .0095 * math.cos(a), 0, H + .0225 + .0115 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 48, endpoint=False)], .0019, 'metal', 12, True)
    disc('stud', .0075, .0030, (x, 0, H + .0082), 'metal').rotation_euler = (math.pi / 2, 0, 0)
    for z in (-1, 1):
        for xx in (-1, 1): pass
for xx in (-1, 1):
    for z in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.0052, segments=24, ring_count=12, location=(xx * W * .40, z * D0 * .33, .0005)); bpy.context.object.data.materials.append(MAT['metal']); bpy.context.object.data.shade_smooth()
bpy.context.view_layer.update()
# --- gather by material and export npz
dg = bpy.context.evaluated_depsgraph_get(); parts = {k: dict(v=[], n=[], uv=[], t=[]) for k in MAT}
for o in list(sc.objects):
    if o.type != 'MESH': continue
    e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); M = o.matrix_world; N3 = M.to_3x3().inverted().transposed(); ul = me.uv_layers.active
    cn = me.corner_normals
    for lt in me.loop_triangles:
        nm = me.materials[lt.material_index].name if me.materials else 'leather'; P = parts[nm]
        for li in lt.loops:
            vi = me.loops[li].vertex_index; p = M @ me.vertices[vi].co; n = (N3 @ Vector(cn[li].vector)).normalized(); P['v'].append((p.x, p.z, -p.y)); P['n'].append((n.x, n.z, -n.y)); P['uv'].append(tuple(ul.data[li].uv) if ul else (p.x * 14, p.z * 14))
np.savez('/home/claude/lab/fig/bag.npz', **{f'{k}_{a}': np.array(x) for k, P in parts.items() for a, x in P.items() if a != 't'}); print({k: len(P['v']) // 3 for k, P in parts.items()})
if len(sys.argv) > 1:
    def pm(n, c, r, me=0): m = MAT[n]; m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = me
    pm('leather', (.36, .015, .03), .42); pm('edge', (.10, .005, .01), .5); pm('metal', (.86, .62, .30), .16, 1); pm('thread', (.85, .62, .45), .7)
    def area(loc, tgt, size, e): l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = size; o = bpy.data.objects.new('a', l); o.location = loc; sc.collection.objects.link(o); o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    area((-.7, -.8, .9), (0, 0, .1), .5, 12); area((.9, -.2, .5), (0, 0, .1), .25, 7); area((0, .3, 1.2), (0, 0, .1), .8, 8)
    bpy.ops.mesh.primitive_plane_add(size=9, location=(0, 0, -.005)); w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = .5; w.node_tree.nodes['Background'].inputs[0].default_value = (.7, .72, .76, 1)
    c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(c); sc.camera = c; c.location = (-.55, -1.05, .42); c.data.lens = 85; c.rotation_euler = (Vector((0, 0, .145)) - c.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 40; sc.cycles.use_denoising = True; sc.render.resolution_x = 1100; sc.render.resolution_y = 900; sc.view_settings.view_transform = 'AgX'; sc.render.filepath = sys.argv[1]; bpy.ops.render.render(write_still=True)
