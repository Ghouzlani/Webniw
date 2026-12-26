"""Builds the figure: skin, fitted suit and hair, with one morph per measurement. Writes npz for Blender and glTF."""
import sys, numpy as np, scipy.sparse as sp
from body import *

def tri(quads): return np.array([t for q in quads for t in ([q[0], q[1], q[2]], [q[0], q[2], q[3]])])
def catmull(quads, n, pin=False):
    """Catmull-Clark as a matrix, so the same smoothing applies to every morph"""
    q = np.array(quads); used = np.unique(q); E = {}
    for i, f in enumerate(q):
        for a in range(4): E.setdefault(tuple(sorted((f[a], f[(a + 1) % 4]))), []).append(i)
    ek = list(E); ei = {e: k for k, e in enumerate(ek)}; nu, ne, nf = len(used), len(ek), len(q)
    rm = {u: k for k, u in enumerate(used)}
    Fp = sp.csr_matrix((np.full(nf * 4, .25), (np.repeat(np.arange(nf), 4), q.ravel())), (nf, n))
    er, ec, ed = [], [], []; bnd = {}
    Vf, Ve = {}, {}
    for f, qv in enumerate(q):
        for a in qv: Vf.setdefault(a, []).append(f)
    rows = sp.lil_matrix((ne, n)); mid = sp.lil_matrix((ne, n))
    for e, fs in E.items():
        k = ei[e]; mid[k, e[0]] = mid[k, e[1]] = .5
        for a in e: Ve.setdefault(a, []).append(k)
        if len(fs) == 1:
            for a in e: bnd.setdefault(a, []).append(k)
    mid = mid.tocsr()
    inner = np.array([len(E[e]) == 2 for e in ek])
    fr, fc = [], []
    for e, fs in E.items():
        if len(fs) == 2: fr += [ei[e]] * 2; fc += fs
    EF = sp.csr_matrix((np.full(len(fr), .5), (fr, fc)), (ne, nf)) @ Fp
    D = sp.diags(inner.astype(float)); Ep = D @ (mid + EF) * .5 + sp.diags((~inner).astype(float)) @ mid
    I = sp.identity(n, format='csr'); vp = []
    for u in used:
        if u in bnd: vp.append(I[u] if pin else I[u] * .5 + sp.csr_matrix(mid[bnd[u]].mean(0)) * .5)
        else:
            k = len(Ve[u]); vp.append(sp.csr_matrix(Fp[Vf[u]].mean(0)) / k + sp.csr_matrix(mid[Ve[u]].mean(0)) * 2 / k + I[u] * (k - 3) / k)
    S = sp.vstack(vp + [Ep, Fp]).tocsr(); out = []
    for f, qv in enumerate(q):
        for a in range(4):
            e1 = ei[tuple(sorted((qv[a], qv[(a + 1) % 4])))]; e0 = ei[tuple(sorted((qv[a], qv[a - 1])))]
            out.append([rm[qv[a]], nu + e1, nu + ne + f, nu + e0])
    return S, out

def clip(S, T, field):
    """keep field>0, cutting triangles exactly on the line"""
    S = S.tocsr(); n = S.shape[0]; new, cache, out = [], {}, []
    def cut(a, b):
        k = (min(a, b), max(a, b))
        if k not in cache:
            t = field[k[0]] / (field[k[0]] - field[k[1]]); cache[k] = n + len(new); new.append(S[k[0]] * (1 - t) + S[k[1]] * t)
        return cache[k]
    for t in T:
        s = field[t] > 0; c = s.sum()
        if c == 3: out.append(t)
        elif c == 1:
            i = int(np.argmax(s)); a, b, d = t[i], t[(i + 1) % 3], t[(i + 2) % 3]; out.append([a, cut(a, b), cut(a, d)])
        elif c == 2:
            i = int(np.argmin(s)); a, b, d = t[i], t[(i + 1) % 3], t[(i + 2) % 3]; p, r = cut(a, b), cut(a, d); out += [[p, b, d], [p, d, r]]
    if new: S = sp.vstack([S] + new).tocsr()
    return compact(S, np.array(out))
def compact(S, T):
    u, inv = np.unique(T, return_inverse=True); return S[u], inv.reshape(-1, 3)
def edge_loop(T):
    c = {}
    for t in T:
        for a in range(3): e = (t[a], t[(a + 1) % 3]); c[e] = 1
    return [(a, b) for a, b in c if (b, a) not in c]
def normals(V, T):
    n = np.zeros_like(V); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    for a in range(3): np.add.at(n, T[:, a], f)
    return n / np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

SEX = sys.argv[1] if len(sys.argv) > 1 else 'female'; FEM = SEX == 'female'
START = dict(height=176, shoulders=38.5, bust=84, waist=62, hips=90, inseam=83) if FEM else dict(height=187, shoulders=45, bust=97, waist=77, hips=95, inseam=89.5)
KEYS = list(SIZE)

face = [('expression/units/caucasian/eye-left-closure', 1), ('expression/units/caucasian/eye-right-closure', 1)]
base = V0 + macro(SEX, .225 if FEM else .19, .75 if FEM else .5, 1, 0 if FEM else .45) + sum(k * target(t) for t, k in face)
if FEM: base += .35 * target('neck/neck-scale-vert-incr') + .3 * target('measure/measure-neck-circ-decr')
def both(a): return (target(f'measure/measure-{a}-incr') - target(f'measure/measure-{a}-decr')) / 2
hgt = macro(SEX, 1, .75 if FEM else .5, 1, 0 if FEM else .45) - macro(SEX, 0, .75 if FEM else .5, 1, 0 if FEM else .45)
DIR = {'height': hgt * .1, 'shoulders': both('shoulder-dist'), 'bust': both('bust-circ') + .8 * both('underbust-circ'), 'waist': both('waist-circ'),
       'hips': both('hips-circ') + .45 * both('thigh-circ'), 'inseam': both('upperleg-height') + both('lowerleg-height')}
def jac(v): return np.array([[(SIZE[m](v + .5 * DIR[k]) - SIZE[m](v - .5 * DIR[k])) for k in KEYS] for m in KEYS])
x = np.zeros(6)
for _ in range(6):
    v = base + sum(x[i] * DIR[k] for i, k in enumerate(KEYS))
    x += np.linalg.solve(jac(v), [START[k] - SIZE[k](v) for k in KEYS])
rest = base + sum(x[i] * DIR[k] for i, k in enumerate(KEYS)); JAC = jac(rest)
print('start', {k: round(float(SIZE[k](rest)), 1) for k in KEYS}, 'weights', x.round(2))

X, Y, Z = [1, 0, 0], [0, 1, 0], [0, 0, 1]
arm = 32 if FEM else 29
def stance(tilt):
    k = 15  # bend of the resting knee
    return {
 'upperarm01.L': [(Z, -arm), (X, 13)], 'upperarm01.R': [(Z, arm - 1.5), (X, 9)],
 'clavicle.L': [(Z, -4)], 'clavicle.R': [(Z, 5)],
 'lowerarm01.L': [(X, 13), (Z, 4)], 'lowerarm01.R': [(X, 17), (Z, -4)],
 'root': [(Z, tilt)], 'spine05': [(Z, -tilt * .75), (X, -1)], 'spine03': [(Z, -tilt * .6)], 'spine01': [(Z, tilt * .2), (X, 1.5)],
 'upperleg01.L': [(Z, -tilt - 2.0), (X, -k * .5), (Y, 9)], 'lowerleg01.L': [(X, k)], 'foot.L': [(X, -k * .5), (Z, 2.0)],
 'upperleg01.R': [(Z, -tilt + 5.5), (Y, -5)], 'foot.R': [(Z, -5.5)],
 'neck01': [(Z, -tilt * .15), (X, 3)], 'head': [(Y, 12), (X, -5), (Z, 2.5)]}
FL = [i for i in range(13380) if W[i, order.index('foot.L')] > .6]; FR = [i for i in range(13380) if W[i, order.index('foot.R')] > .6]
lo, hi = -8., 8.
for _ in range(24):
    m = (lo + hi) / 2; p = pose(rest, stance(m)); gap = p[FL, 1].min() - p[FR, 1].min()
    if gap > 0: hi = m
    else: lo = m
if abs(gap) > .02: raise SystemExit(f'feet do not meet the floor {gap}')
POSE = stance(m); print('hip tilt', round(m, 2))
def posed(v): p = pose(v, POSE); p[:, 1] -= p[:13380, 1].min(); return p * .1  # metres
P0 = posed(rest); PM = [posed(rest + DIR[k]) - P0 for k in KEYS]

# ---- parts, all expressed as matrices over the base vertices
armw = W[:, [i for i, b in enumerate(order) if any(s in b for s in ('shoulder01', 'upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'))]].sum(1)
yT = rest[M['neck-circ'], 1].mean(); yS = rest[8274, 1]; yA = joint(rest, B['foot.L']['head'])[1]; yB = rest[M['bust-circ'], 1].mean()
SHL = joint(rest, B['upperarm01.L']['head'])
def suit_field(S):
    p = S @ rest; ax = abs(p[:, 0]); r = abs(rest[8274, 0]); a = S @ armw
    yc = SHL[1] + (.0 if FEM else -.05); oval = np.sqrt(((p[:, 1] - yc) / (.98 if FEM else 1.18)) ** 2 + ((p[:, 2] - SHL[2] - .02) / (.86 if FEM else 1.05)) ** 2) - 1
    hole = np.maximum((SHL[0] - (.40 if FEM else .22)) - ax, oval * .9)
    hole = np.where((a > .5) & (ax > SHL[0] + .05), -9, hole)
    front = p[:, 2] > joint(rest, B['spine01']['head'])[2]
    w = r * (.50 if FEM else .50); dip = np.where(front, 1.0 if FEM else .85, .55)
    neck = (yS - dip + dip * np.minimum(1.5, (ax / w) ** 2.4) * 1.25) - p[:, 1] + .1
    return np.minimum.reduce([hole, neck, p[:, 1] - (yA + .38)])
def relax(S, T, wgt, it):
    """smooths the cloth where fabric would bridge the body underneath"""
    n = S.shape[0]; i = np.r_[T[:, 0], T[:, 1], T[:, 2], T[:, 1], T[:, 2], T[:, 0]]; j = np.r_[T[:, 1], T[:, 2], T[:, 0], T[:, 0], T[:, 1], T[:, 2]]
    A = sp.csr_matrix((np.ones(len(i)), (i, j)), (n, n)); A.data[:] = 1; L = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
    K = sp.diags(wgt) @ L + sp.diags(1 - wgt)
    for _ in range(it): S = K @ S
    return S.tocsr()
S1, q1 = catmull(G['helper-tights'], N)
Sb = sp.identity(N, format='csr')
TT = tri(q1); p = S1 @ rest; cz = joint(rest, B['spine03']['head'])[2]; cr = rest[CROTCH]
bump = np.exp(-((p[:, 1] - yB) / .75) ** 2) * smooth(cz + .3, cz + 1.0, p[:, 2]) * (1 - smooth(1.3, 1.9, abs(p[:, 0])))
seat = np.exp(-((p[:, 1] - cr[1] - .15) / .8) ** 2) * (1 - smooth(.45, 1.0, abs(p[:, 0])))
back = np.exp(-((p[:, 1] - cr[1] - .7) / 1.1) ** 2) * (1 - smooth(.1, .75, abs(p[:, 0]))) * (p[:, 2] < cr[2])
for _ in range(9): S1 = relax(S1, TT, bump * .62, 1); S1 = relax(S1, TT, bump * -.60, 1)   # keeps the volume, drops the detail
S1 = relax(S1, TT, bump * .7, 3); S1 = relax(S1, TT, np.clip(np.maximum(seat, back), 0, 1), 14); S1 = relax(S1, TT, np.full(S1.shape[0], .5), 2)
fs = suit_field(S1); SS, TS = clip(S1, TT, fs)
hw = W[:, [order.index(b) for b in ('head', 'neck03', 'jaw')]].sum(1) + sum(W[:, i] for i, b in enumerate(order) if any(s in b for s in ('levator', 'orbicul', 'oculi', 'risorius', 'oris', 'temporalis', 'eye', 'tongue', 'special')))
fine = [f for f in G['body'] if hw[f].min() > .5]; rough = [f for f in G['body'] if hw[f].min() <= .5]
SF, qf = catmull(fine, N, pin=True); Sb = sp.vstack([sp.identity(N, format='csr'), SF]).tocsr(); Tb = np.vstack([tri(rough), tri(qf) + N])
fb = suit_field(Sb); keep = (fb[Tb] < .16).any(1); SK_, TK = compact(Sb, Tb[keep])
def skin(P):  # skin that runs under the cloth is drawn in a little, so it can never show through the edge
    v = SK_ @ P; return v - normals(v, TK) * (.0085 * smooth(0, .10, suit_field(SK_)))[:, None]

EDGE = edge_loop(TS); EK = sorted({q for e in EDGE for q in e}); EI = {q: i for i, q in enumerate(EK)}
def suit(P):
    v = SS @ P; n = normals(v, TS); v = v + n * .0036; k = len(v); m = len(EK)
    lip = v[EK] + n[EK] * .0004; inn = v[EK] - n[EK] * .009
    T = [[b_, a_, a_ + m] for a_, b_ in [(k + EI[a], k + EI[b]) for a, b in EDGE]] + [[b_, a_ + m, b_ + m] for a_, b_ in [(k + EI[a], k + EI[b]) for a, b in EDGE]]
    return np.vstack([v, lip, inn]), np.vstack([TS, T])

# ---- hair
hd = W[:, order.index('head')]; HC = np.array([0, joint(rest, B['eye.L']['head'])[1], (joint(rest, B['head']['head'])[2] + joint(rest, B['eye.L']['head'])[2]) / 2 - .25])
def around_ear(p): return (np.sqrt(((p[:, 1] + .235) / (.285 if FEM else .33)) ** 2 + ((p[:, 2] + .095) / (.185 if FEM else .215)) ** 2) - 1) * .28
ear = around_ear(rest - HC) < -.02
top = rest[:13380, 1].max()
hq = [f for f in G['body'] if hd[f].min() > .3 and rest[f, 1].mean() > HC[1] - 1.5 and not ear[f].all() and abs(rest[f, 0]).max() < 1.2]
SH, qh = catmull(hq, N); SH2, qh2 = catmull(qh, SH.shape[0]); SH2 = SH2 @ SH
def hair_field(S):
    p = S @ rest - HC; phi = np.degrees(np.arctan2(abs(p[:, 0]), p[:, 2])); H = top - HC[1]
    if FEM: k = ([0, 14, 30, 44, 56, 66, 76, 90, 108, 122, 138, 160, 180], [.60, .605, .595, .50, .32, .12, -.10, -.22, -.24, -.42, -.62, -.74, -.76])
    else: k = ([0, 14, 30, 42, 52, 62, 74, 90, 108, 122, 138, 160, 180], [.60, .61, .63, .53, .36, .18, -.20, -.34, -.30, -.40, -.50, -.57, -.58])
    from scipy.interpolate import PchipInterpolator
    return np.minimum(p[:, 1] - PchipInterpolator(*k)(phi) * H, np.where(p[:, 2] < .3, around_ear(p), 9))
fh = hair_field(SH2); HS, HT = clip(SH2, tri(qh2), fh); hf = np.maximum(hair_field(HS), 0); hp = HS @ rest - HC
HEADROT = None
if FEM:  # combed back into a low knot
    kc = np.array([0, -.30, -1.18]); rel = hp - kc
    az = np.arctan2(rel[:, 0], rel[:, 1] + 1e-6); groove = np.sin(az * 46 + 2.2 * np.sin(az * 5)) * .5 + np.sin(az * 97) * .25
    HO = .03 + .085 * smooth(0, .5, hf) + .011 * groove * smooth(.02, .4, hf)
else:
    rng = np.random.default_rng(4); q = hp * 1.0
    n3 = sum(np.sin(q @ (rng.normal(size=3) * f) + rng.uniform(0, 6)) for f in (9, 12, 15, 19, 24, 30)) / 6
    HO = .02 + .075 * smooth(0, .35, hf) + .12 * smooth(.25, 1.0, hp[:, 1]) * smooth(0, .5, hf) + .030 * n3 * smooth(.05, .4, hf)
def knot():
    nu, nv = 150, 76; u, v = np.meshgrid(np.linspace(0, 2 * np.pi, nu, endpoint=False), np.linspace(0, np.pi, nv)); u, v = u.ravel(), v.ravel()
    tw = u + 2.6 * np.cos(v) + .5 * np.sin(2 * v); strand = np.abs(np.sin(tw * 1.5)) ** .55
    r = 1 + .10 * strand + .012 * np.sin(tw * 27 + v * 3) + .008 * np.sin(tw * 61)
    x = r * np.sin(v) * np.cos(u) * .47; y = r * np.sin(v) * np.sin(u) * .43; z = -r * np.cos(v) * .36
    P = np.c_[x, y, -z * -1]; I = lambda i, j: (j * nu + i % nu)
    T = [t for j in range(nv - 1) for i in range(nu) for t in ([I(i, j), I(i + 1, j), I(i + 1, j + 1)], [I(i, j), I(i + 1, j + 1), I(i, j + 1)])]
    return P + np.array([0, -.30, -1.34]), np.array(T)
def headframe(P):
    i = [k for k in range(13380) if hd[k] > .98][::7]; a = rest[i] * .1; b = P[i]; ca, cb = a.mean(0), b.mean(0)
    U, _, Vt = np.linalg.svd((a - ca).T @ (b - cb)); R = (U @ np.diag([1, 1, np.sign(np.linalg.det(U @ Vt))]) @ Vt).T
    k = np.linalg.norm(b - cb) / np.linalg.norm(a - ca); return lambda q: ((q * .1 - ca) @ R.T) * k + cb
KN = knot() if FEM else None
def hair(P):
    v = HS @ P; n = normals(v, HT); v = v + n * HO[:, None] * .1
    if KN is None: return v, HT
    return np.vstack([v, headframe(P)(KN[0] + HC)]), np.vstack([HT, KN[1][:, ::1] + len(v)])

if __name__ == '__main__':
    out = f'/home/claude/lab/fig/{SEX}.npz'
    sv, st = suit(P0); hv, ht = hair(P0)
    kv = skin(P0)
    d = dict(skin_v=kv, skin_t=TK, suit_v=sv, suit_t=st, hair_v=hv, hair_t=ht, P0=P0, keys=KEYS, jac=JAC, start=[START[k] for k in KEYS])
    for i, k in enumerate(KEYS): d['skin_m_' + k] = skin(P0 + PM[i]) - kv; d['suit_m_' + k] = suit(P0 + PM[i])[0] - sv; d['hair_m_' + k] = hair(P0 + PM[i])[0] - hv
    # where the tapes sit, for the lines drawn on screen
    for k, m in (('bust', 'bust-circ'), ('waist', 'waist-circ'), ('hips', 'hips-circ')):
        d['tape_' + k] = P0[M[m]]
        for i, q in enumerate(KEYS): d[f'tape_{k}_{q}'] = PM[i][M[m]]
    pts = {'crotch': [CROTCH], 'acrL': [ACR[0]], 'acrR': [ACR[1]], 'heel': FL[:1]}
    for k, i in pts.items(): d['pt_' + k] = P0[i]; [d.__setitem__(f'pt_{k}_{q}', PM[j][i]) for j, q in enumerate(KEYS)]
    np.savez(out, **d); print(SEX, 'skin', d['skin_v'].shape, 'suit', sv.shape, 'hair', hv.shape, 'height m', round(P0[:13380, 1].max(), 3))
