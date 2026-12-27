"""Studio photographs for the sample model portfolio: the figure dressed in simulated cloth, rendered with Cycles."""
import bpy, bmesh, numpy as np, math, sys
from mathutils import Vector
shot, out, scale = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 1
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def mat(n, c, r, **k):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r
    for a, v in k.items(): b.inputs[a].default_value = v
    return m
def hexc(h): h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c)
S = {
 'profile': dict(sex='female', turn=78, back='#c9ccd3', skin='#5a3222', cam=(0, -2.3, 1.62), aim=(.02, 0, 1.585), lens=92, suit='#a3082f', ear=True, key=1.15),
 'gown':    dict(sex='female', turn=152, back='#8f0629', cloth=('#a3082f', .36), skin='#8a5239', drop='cape', size=(2.5, 3.3), shift=(0, -.18), cam=(0, -6.6, 1.05), aim=(.05, 0, .86), lens=70, suit='#a3082f'),
 'cape':    dict(sex='male', turn=-32, back='#16307a', cloth=('#e6e8ec', .55), skin='#4a291b', drop='cape', size=(1.9, 2.0), cam=(0, -5.6, 1.2), aim=(0, 0, 1.14), lens=72, suit='#14161c'),
 'amber':   dict(sex='female', turn=-38, back='#d98f10', cloth=('#2b0814', .30), skin='#4a291b', drop='cape', size=(2.3, 2.9), shift=(0, .1), cam=(0, -6.4, 1.05), aim=(0, 0, .90), lens=70, suit='#2b0814'),
 'emerald': dict(sex='female', turn=-22, back='#0a4a40', cloth=('#e8a21c', .38), skin='#8a5239', drop='cape', size=(1.7, 1.7), cam=(0, -3.3, 1.60), aim=(.0, 0, 1.44), lens=88, suit='#0a4a40', key=.62),
 'bronze':  dict(sex='male', turn=-82, back='#3a1f16', skin='#6b3d28', cam=(0, -2.5, 1.72), aim=(-.02, 0, 1.70), lens=92, suit='#14161c', key=1.3),
 # full-screen pictures for the first screens: wide for laptops, tall for phones
 'big-cape':   dict(sex='female', turn=-26, back='#a3052f', cloth=('#f1ece6', .5), skin='#5a3222', drop='cape', size=(2.0, 2.2), cam=(-.305, -4, 1.31), aim=(-.305, 0, 1.25), lens=52, suit='#14060b', res=(2200, 1287)),
 'big-cape-s': dict(sex='female', turn=-26, back='#a3052f', cloth=('#f1ece6', .5), skin='#5a3222', drop='cape', size=(2.0, 2.2), cam=(0, -2.75, 1.70), aim=(0, 0, 1.82), lens=85, suit='#14060b', res=(900, 1400)),
 'big-safran': dict(sex='female', turn=-22, back='#0a4a40', cloth=('#e8a21c', .38), skin='#8a5239', drop='cape', size=(1.9, 2.0), cam=(-.305, -4, 1.31), aim=(-.305, 0, 1.25), lens=52, suit='#0a4a40', key=.8, res=(2200, 1287)),
 'big-safran-s': dict(sex='female', turn=-22, back='#0a4a40', cloth=('#e8a21c', .38), skin='#8a5239', drop='cape', size=(1.9, 2.0), cam=(0, -2.75, 1.60), aim=(0, 0, 1.72), lens=85, suit='#0a4a40', key=.8, res=(900, 1400)),
 'big-pale': dict(sex='female', turn=78, back='#c9ccd3', skin='#5a3222', cam=(-.25, -2.7, 1.62), aim=(-.25, 0, 1.575), lens=82, suit='#a3082f', ear=True, key=1.15, res=(2000, 1170)),
 'big-pale-s': dict(sex='female', turn=78, back='#c9ccd3', skin='#5a3222', cam=(0, -2.3, 1.58), aim=(0, 0, 1.51), lens=112, suit='#a3082f', ear=True, key=1.15, res=(900, 1400)),
 'big-blue': dict(sex='female', turn=-34, back='#16307a', cloth=('#e6e8ec', .55), skin='#4a291b', drop='cape', size=(1.9, 2.0), cam=(-.46, -5.0, 1.25), aim=(-.46, 0, 1.17), lens=68, suit='#14161c', res=(2000, 1170)),
 'big-blue-s': dict(sex='female', turn=-34, back='#16307a', cloth=('#e6e8ec', .55), skin='#4a291b', drop='cape', size=(1.9, 2.0), cam=(0, -4.6, 1.25), aim=(0, 0, 1.06), lens=92, suit='#14161c', res=(900, 1400)),
 'big-amber': dict(sex='female', turn=30, back='#d98f10', cloth=('#2b0814', .30), skin='#4a291b', drop='cape', size=(2.3, 2.9), shift=(0, .1), cam=(-.50, -4.2, 1.25), aim=(-.50, 0, 1.18), lens=52, suit='#2b0814', res=(2000, 1170)),
 'big-amber-s': dict(sex='female', turn=30, back='#d98f10', cloth=('#2b0814', .30), skin='#4a291b', drop='cape', size=(2.3, 2.9), shift=(0, .1), cam=(0, -3.6, 1.3), aim=(0, 0, 1.2), lens=66, suit='#2b0814', res=(900, 1400)),
 'big-dark': dict(sex='female', turn=-70, back='#3a1f16', skin='#6b3d28', cam=(-.25, -2.7, 1.62), aim=(-.25, 0, 1.575), lens=82, suit='#14161c', key=1.3, res=(2000, 1170)),
 'big-dark-s': dict(sex='female', turn=-70, back='#3a1f16', skin='#6b3d28', cam=(0, -2.3, 1.58), aim=(0, 0, 1.51), lens=112, suit='#14161c', key=1.3, res=(900, 1400)),
}[shot]
d = np.load(f"/home/claude/lab/fig/{S['sex']}.npz", allow_pickle=True); a = math.radians(S['turn']); c, s = math.cos(a), math.sin(a)
def conv(v): return np.c_[v[:, 0] * c + v[:, 2] * s, v[:, 0] * s - v[:, 2] * c, v[:, 1]]
M = dict(skin=mat('skin', hexc(S['skin']), .42, **{'Subsurface Weight': .12, 'Subsurface Scale': .012, 'Coat Weight': .12, 'Coat Roughness': .3}), suit=mat('suit', hexc(S['suit']), .30, **{'Sheen Weight': .3}), hair=mat('hair', (.012, .006, .004), .30))
body = []
for n in ('skin', 'suit', 'hair'):
    me = bpy.data.meshes.new(n); me.from_pydata(conv(d[n + '_v']).tolist(), [], d[n + '_t'].tolist()); me.shade_smooth(); o = bpy.data.objects.new(n, me); sc.collection.objects.link(o); me.materials.append(M[n]); body.append(o)
# seamless backdrop
bk = mat('back', hexc(S['back']), .85); V, F = [], []; R = 1.6; n = 40; Y = 2.4
prof = [(-9, 0)] + [(Y - R + R * math.sin(t), R - R * math.cos(t)) for t in np.linspace(0, math.pi / 2, n)] + [(Y, 7)]
for x in (-9, 9): V += [(x, y, z) for y, z in prof]
k = len(prof); F = [(i, i + 1, k + i + 1, k + i) for i in range(k - 1)]; me = bpy.data.meshes.new('b'); me.from_pydata(V, [], F); me.shade_smooth(); o = bpy.data.objects.new('b', me); sc.collection.objects.link(o); me.materials.append(bk)
H = float(d['skin_v'][:, 1].max())
if S.get('drop'):
    # one closed collision body, so the cloth cannot slip inside
    P0 = conv(np.vstack([d['skin_v'], d['suit_v'], d['hair_v']])); T, off = [], 0
    for p in ('skin', 'suit', 'hair'): T += (d[p + '_t'] + off).tolist(); off += len(d[p + '_v'])
    me = bpy.data.meshes.new('col'); me.from_pydata(P0.tolist(), [], T); col = bpy.data.objects.new('col', me); sc.collection.objects.link(col); r = col.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .016
    cm = col.modifiers.new('c', 'COLLISION'); col.collision.thickness_outer = .012; col.collision.cloth_friction = 14; col.hide_render = True
    kind = S['drop']; q = 104 if scale >= .8 else 84
    if kind == 'veil': wx, wy, z, cx, cy, tilt = 1.9, 2.5, H + .10, 0, -.12, 0
    elif kind == 'cape': (wx, wy), z, (cx, cy) = S['size'], 1.6, S.get('shift', (0, .1))
    else: wx, wy, z, cx, cy, tilt = 1.0, 3.4, 1.0, 0, 0, 0
    nx, ny = int(q * wx / 2), int(q * wy / 2); bm = bmesh.new(); rng = np.random.default_rng(3); pin = []
    if kind == 'train':  # a skirt gathered at the waist, let out into a long train
        nx, ny = 300 if scale >= .8 else 160, 110 if scale >= .8 else 64; ring = conv(d['tape_waist']); cen = ring.mean(0); A = np.unwrap(np.arctan2(ring[:, 1] - cen[1], ring[:, 0] - cen[0])); rr = np.hypot(ring[:, 0] - cen[0], ring[:, 1] - cen[1]).max() + .014
        g = [[None] * nx for _ in range(ny + 1)]
        for j in range(ny + 1):
            for i in range(nx):
                t = 2 * math.pi * i / nx; f = j / ny; side = max(0, math.cos(t - math.radians(-8))) ** 1.6; L = .98 + 1.15 * side; pl = .10 * f * math.sin(t * 17) + .05 * f * math.sin(t * 41 + 1); rad = rr * (1 + .02) + f * L * (.62 + .25 * side) + pl
                g[j][i] = bm.verts.new((cen[0] + math.cos(t) * rad * (1 if f else .98), cen[1] + math.sin(t) * rad * (.80 if not f else .9), cen[2] + .015 - f * .22 + .02 * math.sin(t * 6) * f))
        for j in range(ny):
            for i in range(nx): bm.faces.new((g[j][i], g[j][(i + 1) % nx], g[j + 1][(i + 1) % nx], g[j + 1][i]))
        pin = list(range(nx * 2))
    else:
        g = [[bm.verts.new((cx + (i / nx - .5) * wx, cy + (j / ny - .5) * wy, z + .02 * math.sin(i * .21) * math.sin(j * .17))) for i in range(nx + 1)] for j in range(ny + 1)]
        for j in range(ny):
            for i in range(nx): bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
        if kind == 'cape':  # an opening for the head
            hc = conv(d['skin_v'][d['skin_v'][:, 1] > H - .12]).mean(0); dl = [f for f in bm.faces if math.hypot(f.calc_center_median().x - hc[0], (f.calc_center_median().y - hc[1]) * .9) < .125]; bmesh.ops.delete(bm, geom=dl, context='FACES')
            zc = S.get('collar', 1.565 if S['sex'] == 'male' else 1.475); bm.verts.index_update()
            for v in bm.verts:
                dx, dy = v.co.x - hc[0], v.co.y - hc[1]; r = math.hypot(dx, dy); v.co.z = zc - .10 * min(1, max(0, r - .10) / .22) ** 2 + .012 * math.sin(math.atan2(dy, dx) * 9) * min(1, r * 2)
                if r < .152: pin.append(v)
    bm.verts.index_update(); pin = [v.index if hasattr(v, 'index') else v for v in pin]; me = bpy.data.meshes.new('cloth'); bm.to_mesh(me); bm.free(); me.shade_smooth(); cl = bpy.data.objects.new('cloth', me); sc.collection.objects.link(cl)
    if pin: vg = cl.vertex_groups.new(name='pin'); vg.add([i for i in pin if i < len(me.vertices)], 1, 'REPLACE')
    m = cl.modifiers.new('cloth', 'CLOTH'); st = m.settings; st.quality = 7; st.mass = .22; st.tension_stiffness = 14; st.compression_stiffness = 14; st.shear_stiffness = 5; st.bending_stiffness = .25; st.air_damping = 1.2
    if pin: st.vertex_group_mass = 'pin'
    m.collision_settings.use_self_collision = True; m.collision_settings.self_distance_min = .004; m.collision_settings.distance_min = .008; m.collision_settings.collision_quality = 4
    END = 95; m.point_cache.frame_end = END; sc.frame_end = END
    for f in range(1, END + 1): sc.frame_set(f)
    ss = cl.modifiers.new('s', 'SUBSURF'); ss.levels = ss.render_levels = 2; sl = cl.modifiers.new('so', 'SOLIDIFY'); sl.thickness = .0022
    cc, cr = S['cloth']; cm = mat('cloth', hexc(cc), cr, **{'Sheen Weight': .5, 'Sheen Roughness': .4, 'Anisotropic': .4}); me.materials.append(cm)
    if kind == 'veil': b = cm.node_tree.nodes['Principled BSDF']; b.inputs['Transmission Weight'].default_value = 0; cm.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .93
if S.get('ear'):
    g = mat('gold', hexc('#d9a44a'), .16, Metallic=1.0); e = conv(d['skin_v']); face = e[(e[:, 2] > H - .24) & (e[:, 2] < H - .12)]; near = face[np.argmin(face[:, 1])]
    bpy.ops.mesh.primitive_torus_add(major_radius=.027, minor_radius=.0034, major_segments=90, minor_segments=20, location=(near[0] + .012, near[1] - .002, near[2] - .052), rotation=(math.pi / 2, 0, math.radians(14))); bpy.context.object.data.materials.append(g); bpy.context.object.data.shade_smooth()
def area(loc, tgt, size, e, col=(1, 1, 1)): l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = size; l.color = col; o = bpy.data.objects.new('a', l); o.location = loc; sc.collection.objects.link(o); o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
K = S.get('key', 1)
if not S.get('drop'): area((-1.6, -1.2, 2.5), (0, 0, 1.55), .7, 42 * K); area((1.8, .9, 1.9), (0, 0, 1.6), .5, 26); area((0, -.5, 6), (0, 2, 1), 3, 110)
else: area((-2.6, -3.0, 3.4), (0, 0, 1.0), 1.1, 330 * K); area((2.6, .7, 2.6), (0, 0, 1.2), .8, 150); area((.6, -4.5, 5.0), (0, 1.5, .8), 3, 90)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.75, .78, .85, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .18
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; cam.location = S['cam']; cam.data.sensor_fit = 'HORIZONTAL'; cam.data.lens = S['lens']; cam.rotation_euler = (Vector(S['aim']) - cam.location).to_track_quat('-Z', 'Y').to_euler()
sc.render.engine = 'CYCLES'; sc.cycles.samples = 72; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.render.resolution_x, sc.render.resolution_y = [int(x * scale) for x in S.get('res', (1000, 1250))]
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - High Contrast'; sc.view_settings.exposure = -.12; sc.render.filepath = out; bpy.ops.render.render(write_still=True)
