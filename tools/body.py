"""Body maths for the Webniw figure. Data: MakeHuman base mesh and targets (CC0)."""
import numpy as np, json, os, math
MH = os.environ.get('MH', '/home/claude/lab/mh/makehuman/data')

def load_obj():
    v, groups, g = [], {}, None
    for l in open(f'{MH}/3dobjs/base.obj'):
        if l.startswith('v '): v.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '): g = l.split()[1]; groups.setdefault(g, [])
        elif l.startswith('f '): groups[g].append([int(x.split('/')[0]) - 1 for x in l.split()[1:]])
    return np.array(v), groups
V0, G = load_obj(); N = len(V0)

_t = {}
def target(p):
    if p not in _t:
        d = np.zeros((N, 3))
        for l in open(f'{MH}/targets/{p}.target'):
            if l[0] in '#\n': continue
            a = l.split(); d[int(a[0])] = [float(x) for x in a[1:4]]
        _t[p] = d
    return _t[p]

def macro(sex, height=.0, slim=.35, ideal=.8, muscle=.0):
    """height -1..1, slim 0..1 (towards the light end), adult proportions only"""
    d = np.zeros((N, 3))
    for r in ('caucasian', 'african', 'asian'): d += target(f'macrodetails/{r}-{sex}-young') / 3
    ws = {('averagemuscle', 'averageweight'): (1 - slim) * (1 - muscle), ('averagemuscle', 'minweight'): slim * (1 - muscle),
          ('maxmuscle', 'averageweight'): (1 - slim) * muscle, ('maxmuscle', 'minweight'): slim * muscle}
    for (m, w), k in ws.items():
        if k <= 0: continue
        d += k * target(f'macrodetails/universal-{sex}-young-{m}-{w}')
        if height: d += k * abs(height) * target(f'macrodetails/height/{sex}-young-{m}-{w}-{"max" if height > 0 else "min"}height')
        if ideal: d += k * ideal * target(f'macrodetails/proportions/{sex}-young-{m}-{w}-idealproportions')
    return d

# ---- skeleton
SK = json.load(open(f'{MH}/rigs/default.mhskel')); WT = json.load(open(f'{MH}/rigs/default_weights.mhw'))['weights']
B = SK['bones']; J = SK['joints']
def joint(v, name): return v[J[name]].mean(0)
order = []
def _walk(n):
    if n in order: return
    if B[n]['parent']: _walk(B[n]['parent'])
    order.append(n)
for n in B: _walk(n)
W = np.zeros((N, len(order)))
for b, l in WT.items():
    if b in order:
        a = np.array(l); W[a[:, 0].astype(int), order.index(b)] = a[:, 1]
s = W.sum(1); W[s > 0] /= s[s > 0][:, None]; W[s == 0, 0] = 1

def rot(axis, deg):
    a = np.asarray(axis, float); a /= np.linalg.norm(a); t = math.radians(deg)
    K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + math.sin(t) * K + (1 - math.cos(t)) * K @ K

def pose(v, P):
    """P: bone -> list of (world axis, degrees), applied about the bone's head, inherited by children"""
    R, T = {}, {}
    for b in order:
        p = B[b]['parent']; Rp, Tp = (R[p], T[p]) if p else (np.eye(3), np.zeros(3))
        r = np.eye(3)
        for ax, d in P.get(b, []): r = rot(ax, d) @ r
        h = joint(v, B[b]['head'])
        R[b] = Rp @ r; T[b] = Rp @ (h - r @ h) + Tp
    M = np.stack([R[b] for b in order]); Tr = np.stack([T[b] for b in order])
    return np.einsum('nb,bij,nj->ni', W, M, v) + W @ Tr

M = {}  # measuring tapes, as vertex loops on the unposed body
import re
src = open(f'{MH}/../plugins/0_modeling_a_measurement.py').read()
for k, l in re.findall(r"self\.Measures\['measure/measure-([\w-]+)-decr\|incr'\]\s*=\s*\[([\d,\s]+)\]", src): M[k] = [int(x) for x in l.split(',')]
def tape(v, k): p = v[M[k]]; return np.linalg.norm(np.diff(p, axis=0), axis=1).sum() * 10  # cm
def stature(v): b = v[:13380]; return (b[:, 1].max() - b[:, 1].min()) * 10
def _mirror(i): return int(np.argmin(np.linalg.norm(V0[:13380] - V0[i] * [-1, 1, 1], axis=1)))
_b = V0[:13380]; _h = joint(V0, B['upperleg01.L']['head'])[1]
_c = np.where((abs(_b[:, 0]) < .03) & (_b[:, 1] < _h) & (_b[:, 1] > _h - 2))[0]
CROTCH = int(_c[np.argmin(_b[_c, 1])]); ACR = (8274, _mirror(8274))
def inseam(v): return (v[CROTCH, 1] - v[:13380, 1].min()) * 10
def shoulders(v): return np.linalg.norm(v[ACR[0]] - v[ACR[1]]) * 10
SIZE = {'height': stature, 'shoulders': shoulders, 'bust': lambda v: tape(v, 'bust-circ'), 'waist': lambda v: tape(v, 'waist-circ'),
        'hips': lambda v: tape(v, 'hips-circ'), 'inseam': inseam}
