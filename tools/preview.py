import bpy, numpy as np, sys, math
npz, out = sys.argv[1], sys.argv[2]; view = sys.argv[3] if len(sys.argv) > 3 else 'full'
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; d = np.load(npz, allow_pickle=True)
def mat(n, c, r, **k):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r
    for a, v in k.items(): b.inputs[a].default_value = v
    return m
MATS = {'skin': mat('skin', (.62, .36, .25), .42), 'suit': mat('suit', (.028, .004, .010), .32), 'hair': mat('hair', (.03, .012, .008), .28)}
def add(n, dx=0, ry=0):
    if n + '_v' not in d: return
    v = d[n + '_v'].copy(); a = math.radians(ry); c, s = math.cos(a), math.sin(a); v = np.c_[v[:, 0] * c + v[:, 2] * s + dx, v[:, 0] * s - v[:, 2] * c, v[:, 1]]
    me = bpy.data.meshes.new(n); me.from_pydata(v.tolist(), [], d[n + '_t'].tolist()); me.shade_smooth(); o = bpy.data.objects.new(n, me); sc.collection.objects.link(o); me.materials.append(MATS[n])
poses = [(-.95, 0), (-.05, 38), (.8, 90), (1.6, 180)] if view == 'full' else [(-.21, 0), (.2, 50)]
for dx, ry in poses:
    for n in ('skin', 'suit', 'hair'): add(n, dx, ry)
def area(loc, tgt, size, e):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = size; o = bpy.data.objects.new('a', l); o.location = loc; sc.collection.objects.link(o)
    from mathutils import Vector; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area((-3, -4, 3.5), (0, 0, 1), 2.5, 260); area((3.5, 1.5, 2.5), (0, 0, 1), 1.2, 170); area((0, -2, 5), (0, 0, 1), 3, 120)
bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.object.data.materials.append(mat('f', (.62, .63, .66), .6))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.7, .72, .76, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .45
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; co.rotation_euler = (math.radians(90), 0, 0); cam.lens = 85
H = d['skin_v'][:, 1].max()
if view == 'full': co.location = (.32, -9, .95); cam.lens = 95; sc.render.resolution_x, sc.render.resolution_y = 1100, 720
else: co.location = (0, -2.6, H - .18); cam.lens = 110; sc.render.resolution_x, sc.render.resolution_y = 900, 760
sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.view_settings.view_transform = 'AgX'; sc.render.filepath = out; bpy.ops.render.render(write_still=True)
