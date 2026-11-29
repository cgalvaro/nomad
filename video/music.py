"""Original cinematic-electronic score for the Nomad demo, ~124 BPM, A minor (Am-F-C-G).
Pure numpy. Cue times come from out/tmp/cues.json (written by compose.mjs from timeline.mjs) so the drop,
the second lift, impacts and the final hit land on the cuts."""
import numpy as np, wave, json, os
SR = 44100; BPM = 124; BEAT = 60 / BPM; BAR = 4 * BEAT
cues = json.load(open('out/tmp/cues.json')); C = dict(zip(cues['names'], cues['starts'])); DUR = cues['total']
N = int((DUR + 1.0) * SR); T = np.arange(N) / SR
rng = np.random.default_rng(11)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
D = C['s3a']; LIFT = C['sign']; CLOSE = C['close']; MEET = C['meet']
g0 = D % BAR  # beat grid phase: the drop is a downbeat
RISE = 2 * BAR

def mono(): return np.zeros(N)
def put(buf, sig, t, g=1.0):
    i = int(t * SR)
    if i >= N or i + len(sig) <= 0: return
    a = max(0, -i); s = sig[a:a + N - max(i, 0)]; buf[max(i, 0):max(i, 0) + len(s)] += s * g
def fft_filter(x, fn):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * fn(f), n=len(x))
lp = lambda x, fc, o=2: fft_filter(x, lambda f: 1 / (1 + (f / fc) ** (2 * o)))
hp = lambda x, fc: fft_filter(x, lambda f: (f / fc) ** 2 / (1 + (f / fc) ** 2))
tt = lambda d: np.arange(int(SR * d)) / SR

def kick():
    t = tt(.34); ph = 2 * np.pi * (48 * t + 110 * (1 - np.exp(-t * 28)) / 28)
    return (np.sin(ph) * np.exp(-t * 8.5) * (1 - np.exp(-t * 1500)) + .25 * np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 300))
def clap():
    t = tt(.25); x = hp(lp(rng.standard_normal(len(t)), 6000), 1000)
    env = sum(np.exp(-np.clip(t - d, 0, None) * 60) * (t >= d) for d in (0, .011, .022)) * .6 + np.exp(-t * 16) * .45
    return x * env
def snare(vel=1.0):
    t = tt(.22); return (hp(rng.standard_normal(len(t)), 1500) * np.exp(-t * 22) * .8 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 28) * .5) * vel
def hat(op=False):
    t = tt(.22 if op else .06); return hp(rng.standard_normal(len(t)), 7500) * np.exp(-t * (14 if op else 80))
def boom(d=1.8):
    t = tt(d); f = 38 + 60 * np.exp(-t * 6); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 2.4) + lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 7) * .6
def whoosh(d=.6):
    t = tt(d); x = hp(rng.standard_normal(len(t)), 2500) * (t / d) ** 3; return x * np.minimum(1, (d - t) / .05)
def crash(d=2.2):
    t = tt(d); return hp(rng.standard_normal(len(t)), 5500) * np.exp(-t * 2.2)
def riser(d):
    t = tt(d); n = len(t); u = t / d
    f = 180 * (24 ** u); ph = 2 * np.pi * np.cumsum(f) / SR
    tone = (np.sin(ph) + .5 * np.sin(2 * ph)) * u ** 2 * .35
    noise = hp(rng.standard_normal(n), 1800) * u ** 3 * .5
    return (tone + noise)
def saw(f, t, ph0): return 2 * ((f * t + ph0) % 1) - 1
def pluck(m, d=.4):
    t = tt(d); f = hz(m); s = sum(a * np.sin(2 * np.pi * f * (k + 1) * t) for k, a in enumerate((1, .6, .45, .3, .2, .1)))
    s = s * np.exp(-t * 11); s[:60] *= np.linspace(0, 1, 60); return s

prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
bassroot = [33, 29, 36, 31]
CH = {}
for ci, notes in enumerate(prog):
    t = tt(BAR + .8); sig = np.zeros(len(t))
    for m in notes + [notes[0] + 12, notes[2] + 12]:
        for det in (-0.012, -.007, -.003, 0, .003, .007, .012):
            sig += saw(hz(m) * (1 + det), t, rng.random()) * 0.06
    env = np.minimum(t / .02, 1) * np.where(t < BAR, 1, np.exp(-(t - BAR) * 6))
    CH[ci] = (lp(sig * env, 1000), lp(sig * env, 6000))

dark, bright, bass, drums, arp, fx, lead = (mono() for _ in range(7))
heart = mono()

# ---- intro (the problem): ticks that stack with the words, boom + swell at the tagline
for k, tk in enumerate((0.15, .5, .85, 1.2, 1.55)):
    s = hp(rng.standard_normal(int(SR * .08)), 800) * np.exp(-tt(.08) * 60); put(fx, s, tk, .55)
    put(fx, np.sin(2 * np.pi * (150 + 40 * k) * tt(.2)) * np.exp(-tt(.2) * 25), tk, .5)
put(fx, boom(), 1.4, .8); put(fx, whoosh(.5), 1.0, .5)
put(dark, np.sin(2 * np.pi * hz(33) * tt(DUR)) * .25 * np.minimum(tt(DUR) / 1.5, 1), 0, .6)

# ---- bars
nb = int(DUR / BAR) + 3
first_bar = g0 - BAR * int(g0 / BAR + 2)
for b in range(nb):
    bs = g0 + (b - 2) * BAR
    if bs + BAR < MEET - 0.5 or bs >= CLOSE: continue
    ci = int(round((bs - D) / BAR)) % 4
    dk, br = CH[ci]
    in_drop = bs >= D - 1e-3 and bs < CLOSE
    in_rise = D - RISE <= bs < D
    w = 0.9 if in_drop else 0.12
    if not (LIFT - BAR <= bs < LIFT and False):
        put(dark, dk, bs, (1 - w) * 1.2 if not in_drop else .35); put(bright, br, bs, w * (1.0 if bs >= LIFT else .75))
    # bass
    if in_drop:
        root = bassroot[ci]
        for k in (0.5, 1.5, 2.5, 3.5):
            d = BEAT * .45; t = tt(d); s = (np.sin(2 * np.pi * hz(root) * t) + .35 * np.sin(2 * np.pi * hz(root + 12) * t)) * np.exp(-t * 4)
            put(bass, s, bs + k * BEAT, .5)
    elif bs >= MEET and not in_rise:
        t = tt(BAR); put(bass, np.sin(2 * np.pi * hz(bassroot[ci]) * t) * np.minimum(t / .05, 1) * np.exp(-t * .8) * .35, bs, .5)
    # arpeggio
    if bs >= MEET:
        step = BEAT / (4 if in_drop else 2); notes = prog[ci]
        pat = [0, 1, 2, 1, 2, 3, 2, 1] if in_drop else [0, 1, 2, 1]
        for k in range(int(BAR / step)):
            n = notes[pat[k % len(pat)] % 3] + (24 if pat[k % len(pat)] == 3 else 12)
            if in_drop and bs >= LIFT: n += 0
            put(arp, pluck(n), bs + k * step, .07 if in_drop else .05)
    # lead after lift
    if bs >= LIFT and in_drop:
        for off, idx in ((0, 2), (1.5, 1), (2.5, 2), (3.5, 0)):
            put(lead, pluck(prog[ci][idx] + 24, .8), bs + off * BEAT, .09)
    # drums
    for beat in range(4):
        tb = bs + beat * BEAT
        if MEET <= tb < CLOSE:
            if in_drop: put(drums, kick(), tb, 1.0)
            elif not in_rise: put(drums, kick(), tb, .55)
        if in_drop:
            put(drums, hat(True), tb + BEAT / 2, .22)
            put(drums, hat(), tb + BEAT / 4, .1); put(drums, hat(), tb + 3 * BEAT / 4, .1)
            if beat in (1, 3): put(drums, clap(), tb, .4)
        elif bs >= MEET and not in_rise:
            put(drums, hat(), tb + BEAT / 2, .1)

# ---- riser + snare roll into the drop, second riser into the lift
def build(end, length, gain):
    st = end - length - .12; put(fx, riser(length), st, gain)
    n = 0; t = end - length * .5 - .12
    gaps = [BEAT / 2] * 4 + [BEAT / 4] * 4 + [BEAT / 8] * 8
    for g in gaps:
        if t < end - .12: put(drums, snare(.5 + .5 * (t - st) / length), t, .6)
        t += g
build(D, RISE, 1.0)
build(LIFT, BAR, .8)
# impacts on every cut, bigger on the key moments
for name, s in C.items():
    if name == 'open': continue
    big = {'s3a': 1.0, 'sign': .8, 'close': 1.0}.get(name, .0)
    if big:
        put(fx, boom(2.2 if name == 'close' else 1.6), s, .9 * big); put(fx, crash(), s, .35 * big)
    else:
        put(fx, boom(.6), s, .22)
        if name in ('meet', 'order', 'paper', 'expert', 'done', 'everyone'): put(fx, whoosh(.45), s - .4, .13)
# closing chord tail
tail = lp(sum(saw(hz(m) * (1 + d), tt(3.2), rng.random()) * .05 for m in (45, 57, 60, 64, 69) for d in (-.006, 0, .006)), 2500)
put(dark, tail * np.exp(-tt(3.2) * .9), CLOSE, 1.2)

# ---- sidechain pump on harmonic bed + bass
tau = (T - g0) % BEAT
pump_depth = np.where(T >= D, .82, np.where(T >= MEET, .35, 0.0)) * (T < CLOSE)
duck = 1 - pump_depth * np.exp(-tau / .13) * (1 - np.exp(-tau / .004))
bed = (dark + bright + bass) * duck + lead * duck * .6

# ---- space: delay on arp/lead, reverb
def delay(x, time, fb=.4, n=4):
    o = x.copy(); d = int(time * SR)
    for k in range(1, n + 1): o[d * k:] += x[:N - d * k] * fb ** k
    return o
wet = delay(arp + lead * .7, BEAT * .75)
ir_n = int(SR * 2.4); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR * 2.4); ir = lp(ir, 5000)
Fn = 1 << (N + ir_n).bit_length()
rev = np.fft.irfft(np.fft.rfft((dark * .5 + bright * .3 + arp + fx * .5 + lead) * duck, Fn) * np.fft.rfft(ir, Fn), Fn)[:N] * .1
mix = bed * .85 + wet * 1.0 + drums * .8 + fx * .8 + rev
mix = lp(mix, 14000, 1)
mix *= np.clip((DUR - T) / 2.0, 0, 1)
mix = np.tanh(mix * 1.15) / np.tanh(1.15)
mix = mix / np.abs(mix).max() * .9
L = mix.copy(); R = mix.copy()
# subtle stereo: decorrelated bright layer + arp width
w = hp(wet, 300) * .0
pcm = (np.stack([L, R], 1) * 32767).astype('<i2')
os.makedirs('out/tmp', exist_ok=True)
with wave.open('out/tmp/music.wav', 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
print('music.wav', round(DUR, 1), 's; drop at', round(D, 2), 'lift at', round(LIFT, 2), 'close at', round(CLOSE, 2))
