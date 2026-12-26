import numpy as np, json, struct, subprocess, trimesh, os
exec(open('/home/claude/webniw/tools/export_figure.py').read().split("for sex in")[0])
d = np.load('/home/claude/lab/fig/bag.npz'); parts = {}
for k in ('leather', 'edge', 'metal', 'thread'):
    v, n, uv = d[k + '_v'], d[k + '_n'], d[k + '_uv']; key = np.round(np.c_[v * 1e5, n * 50, uv * 1e3]).astype(np.int64); _, i, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); parts[k] = (v[i], n[i], uv[i], inv.reshape(-1, 3))
off = 0; V, T = [], []
for v, n, uv, t in parts.values(): V.append(v); T.append(t + off); off += len(v)
fl = np.array([[-2, -.005, -2], [2, -.005, -2], [2, -.005, 2], [-2, -.005, 2]]); V.append(fl); T.append(np.array([[0, 2, 1], [0, 3, 2]]) + off); scene = trimesh.Trimesh(np.vstack(V), np.vstack(T), process=False)
buf = b''; views, acc, meshes, nodes = [], [], [], []
def put(a, tgt, typ, ct, **k):
    global buf
    while len(buf) % 4: buf += b'\0'
    views.append(dict(buffer=0, byteOffset=len(buf), byteLength=a.nbytes, target=tgt)); buf += a.tobytes(); x = dict(bufferView=len(views) - 1, componentType=ct, count=len(a), type=typ, **k)
    if typ == 'VEC3': x['min'] = a.min(0).tolist(); x['max'] = a.max(0).tolist()
    acc.append(x); return len(acc) - 1
for i, (k, (v, n, uv, t)) in enumerate(parts.items()):
    ao = np.clip(occlusion(v, n, scene, 80, .12), 0, 1) ** 1.2; c = np.ones((len(v), 4)); c[:, :3] = ao[:, None]
    meshes.append(dict(name=k, primitives=[dict(attributes=dict(POSITION=put(v.astype('f4'), 34962, 'VEC3', 5126), NORMAL=put(n.astype('f4'), 34962, 'VEC3', 5126), TEXCOORD_0=put(uv.astype('f4'), 34962, 'VEC2', 5126), COLOR_0=put((c * 65535).astype('u2'), 34962, 'VEC4', 5123, normalized=True)), indices=put(t.astype('u4').ravel(), 34963, 'SCALAR', 5125), material=i)])); nodes.append(dict(mesh=i, name=k))
while len(buf) % 4: buf += b'\0'
j = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=list(range(len(nodes))))], nodes=nodes, meshes=meshes, materials=[dict(name=k) for k in parts], buffers=[dict(byteLength=len(buf))], bufferViews=views, accessors=acc)
s = json.dumps(j).encode(); s += b' ' * (-len(s) % 4); raw = '/home/claude/lab/fig/bag.glb'
open(raw, 'wb').write(struct.pack('<4sII', b'glTF', 2, 20 + len(s) + 8 + len(buf)) + struct.pack('<I4s', len(s), b'JSON') + s + struct.pack('<I4s', len(buf), b'BIN\0') + buf)
subprocess.run(['npx', '--yes', 'gltfpack', '-i', raw, '-o', f'{OUT}/bag.glb', '-cc', '-kn', '-km', '-kv', '-vp', '14', '-vn', '9', '-vt', '12'], check=True, cwd='/home/claude/lab/fig'); print(os.path.getsize(f'{OUT}/bag.glb') // 1024, 'KB', {k: len(p[0]) for k, p in parts.items()})
