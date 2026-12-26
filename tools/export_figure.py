"""npz -> glb with baked ambient occlusion and named morphs, plus a small json of measuring points"""
import numpy as np, json, struct, sys, os, subprocess
import trimesh
OUT = '/home/claude/webniw/public/assets/3d'; os.makedirs(OUT, exist_ok=True)
def normals(V, T):
    n = np.zeros_like(V); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    for a in range(3): np.add.at(n, T[:, a], f)
    return n / np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
def occlusion(V, N, scene, rays=96, far=.45):
    rng = np.random.default_rng(1); u, w = rng.random((2, rays)); r = np.sqrt(u); a = 2 * np.pi * w; L = np.c_[r * np.cos(a), r * np.sin(a), np.sqrt(1 - u)]
    t = np.cross(N, np.where(abs(N[:, 1:2]) < .9, [[0, 1, 0]], [[1, 0, 0]])); t /= np.linalg.norm(t, axis=1)[:, None]; b = np.cross(N, t); acc = np.zeros(len(V))
    for l in L:
        d = t * l[0] + b * l[1] + N * l[2]; o = V + N * 2.5e-3
        hit = scene.ray.intersects_first(o, d) if False else None
        loc, ir, _ = scene.ray.intersects_location(o, d, multiple_hits=False); dist = np.linalg.norm(loc - o[ir], axis=1)
        acc[ir] += np.clip(1 - dist / far, 0, 1)
    return 1 - acc / rays
for sex in ('female', 'male'):
    d = np.load(f'/home/claude/lab/fig/{sex}.npz', allow_pickle=True); keys = [str(k) for k in d['keys']]
    parts = {p: (d[p + '_v'], d[p + '_t']) for p in ('skin', 'suit', 'hair')}
    allv = np.vstack([v for v, _ in parts.values()]); off = 0; allt = []
    for v, t in parts.values(): allt.append(t + off); off += len(v)
    fl = np.array([[-3, 0, -3], [3, 0, -3], [3, 0, 3], [-3, 0, 3]]); allt.append(np.array([[0, 2, 1], [0, 3, 2]]) + off); scene = trimesh.Trimesh(np.vstack([allv, fl]), np.vstack(allt), process=False)
    buf = b''; views, acc, meshes, nodes = [], [], [], []
    def put(a, tgt, typ, ct):
        global buf
        while len(buf) % 4: buf += b'\0'
        views.append(dict(buffer=0, byteOffset=len(buf), byteLength=a.nbytes, **({'target': tgt} if tgt else {}))); buf += a.tobytes()
        x = dict(bufferView=len(views) - 1, componentType=ct, count=len(a), type=typ)
        if typ == 'VEC3' and ct == 5126: x['min'] = a.min(0).tolist(); x['max'] = a.max(0).tolist()
        acc.append(x); return len(acc) - 1
    for i, (p, (v, t)) in enumerate(parts.items()):
        n = normals(v, t); ao = occlusion(v, n, scene); ao = np.clip(ao, 0, 1) ** 1.25; ao = .42 + .58 * ao if p == 'suit' else ao
        c = np.ones((len(v), 4)); c[:, :3] = ao[:, None] if p != 'skin' else np.c_[ao ** .82, ao ** 1.0, ao ** 1.04]
        targets = []
        for k in keys:
            m = d[f'{p}_m_{k}']; targets.append(dict(POSITION=put(m.astype('f4'), 34962, 'VEC3', 5126), NORMAL=put((normals(v + m, t) - n).astype('f4'), 34962, 'VEC3', 5126)))
        prim = dict(attributes=dict(POSITION=put(v.astype('f4'), 34962, 'VEC3', 5126), NORMAL=put(n.astype('f4'), 34962, 'VEC3', 5126), COLOR_0=put((c * 65535).astype('u2'), 34962, 'VEC4', 5123)), indices=put(t.astype('u4').ravel(), 34963, 'SCALAR', 5125), targets=targets, material=i)
        acc[prim['attributes']['COLOR_0']]['normalized'] = True
        meshes.append(dict(name=p, primitives=[prim], weights=[0] * len(keys), extras=dict(targetNames=keys))); nodes.append(dict(mesh=i, name=p))
    while len(buf) % 4: buf += b'\0'
    j = dict(asset=dict(version='2.0', generator='webniw'), scene=0, scenes=[dict(nodes=list(range(len(nodes))))], nodes=nodes, meshes=meshes, materials=[dict(name=p) for p in parts], buffers=[dict(byteLength=len(buf))], bufferViews=views, accessors=acc)
    s = json.dumps(j).encode(); s += b' ' * (-len(s) % 4); raw = f'/home/claude/lab/fig/{sex}.glb'
    open(raw, 'wb').write(struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(s) + 8 + len(buf)) + struct.pack('<I4s', len(s), b'JSON') + s + struct.pack('<I4s', len(buf), b'BIN\0') + buf)
    subprocess.run(['npx', '--yes', 'gltfpack', '-i', raw, '-o', f'{OUT}/figure-{sex}.glb', '-cc', '-kn', '-km', '-ke', '-vp', '14', '-vn', '9', '-vc', '8'], check=True)
    R = lambda a: np.round(np.asarray(a, float), 4).tolist()
    info = dict(keys=keys, start=[float(x) for x in d['start']], jac=np.round(d['jac'], 4).tolist(),
        tapes={k: dict(p=R(d['tape_' + k]), m=[R(d[f'tape_{k}_{q}']) for q in keys]) for k in ('bust', 'waist', 'hips')},
        points={k: dict(p=R(d['pt_' + k][0]), m=[R(d[f'pt_{k}_{q}'][0]) for q in keys]) for k in ('crotch', 'acrL', 'acrR', 'heel')}, top=round(float(allv[:, 1].max()), 4), crown=round(float(d['P0'][:13380, 1].max()), 4))
    json.dump(info, open(f'{OUT}/figure-{sex}.json', 'w'), separators=(',', ':')); print(sex, os.path.getsize(f'{OUT}/figure-{sex}.glb') // 1024, 'KB glb', os.path.getsize(f'{OUT}/figure-{sex}.json') // 1024, 'KB json')
