"""Original instrumental for the Nomad demo: ~105 BPM, C major, I-V-vi-IV. Pure numpy -> 44.1 kHz stereo WAV."""
import numpy as np, wave, os
SR = 44100; BPM = 105; BEAT = 60 / BPM; BAR = BEAT * 4
DUR = 62.0; N = int(SR * DUR)
rng = np.random.default_rng(7)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
t_all = np.arange(N) / SR

def add(buf, sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    s = sig[: N - i]
    buf[0, i:i + len(s)] += s * gain * (1 - max(pan, 0)); buf[1, i:i + len(s)] += s * gain * (1 + min(pan, 0))

def lowpass(x, fc, order=2):
    X = np.fft.rfft(x, axis=-1); f = np.fft.rfftfreq(x.shape[-1], 1 / SR)
    return np.fft.irfft(X / (1 + (f / fc) ** (2 * order)), n=x.shape[-1], axis=-1)
def highpass(x, fc):
    X = np.fft.rfft(x, axis=-1); f = np.fft.rfftfreq(x.shape[-1], 1 / SR)
    return np.fft.irfft(X * (f / fc) ** 2 / (1 + (f / fc) ** 2), n=x.shape[-1], axis=-1)

def tone(m, dur, harm=(1, .5, .25, .12), det=0.0):
    t = np.arange(int(SR * dur)) / SR; f = hz(m)
    return sum(a * np.sin(2 * np.pi * f * (1 + det) * (k + 1) * t) for k, a in enumerate(harm))

def pluck(m, dur=0.5):
    t = np.arange(int(SR * dur)) / SR
    s = tone(m, dur, (1, .55, .3, .15, .07)) * np.exp(-t * 7)
    s[:int(.004 * SR)] *= np.linspace(0, 1, int(.004 * SR)); return s

def kick():
    t = np.arange(int(SR * .35)) / SR
    ph = 2 * np.pi * (45 * t + 90 * (1 - np.exp(-t * 35)) / 35)
    return np.sin(ph) * np.exp(-t * 9) * (1 - np.exp(-t * 900))
def hat(open_=False):
    n = int(SR * (.16 if open_ else .05)); t = np.arange(n) / SR
    return highpass(rng.standard_normal(n), 7000) * np.exp(-t * (22 if open_ else 70))
def clap():
    n = int(SR * .22); t = np.arange(n) / SR
    x = highpass(lowpass(rng.standard_normal(n), 5000), 900)
    env = sum(np.exp(-np.clip(t - d, 0, None) * 55) * (t >= d) for d in (0, .012, .024)) * .6 + np.exp(-t * 18) * .5
    return x * env

chords = [[48, 55, 64, 67], [43, 50, 59, 62], [45, 52, 60, 64], [41, 48, 57, 60]]  # C G Am F (voicings)
roots = [36, 31, 33, 29]
arp_pat = [0, 1, 2, 3, 2, 1, 2, 3]
drums = np.zeros((2, N)); bass = np.zeros((2, N)); pad = np.zeros((2, N)); arp = np.zeros((2, N)); lead = np.zeros((2, N))
nbars = int(DUR / BAR) + 1
for b in range(nbars):
    t0 = b * BAR; ch = chords[b % 4]; sec = t0
    # pad
    for i, m in enumerate(ch):
        for det in (-0.003, 0.003):
            s = tone(m + 12 * (i > 1), BAR + 1.0, (1, .35, .15), det)
            tt = np.arange(len(s)) / SR; env = np.minimum(tt / .6, 1) * np.where(tt < BAR, 1, np.exp(-(tt - BAR) * 4))
            add(pad, s * env, t0, .05, pan=(-.4 if det < 0 else .4))
    # arpeggio (8ths); entrance 4s
    if sec >= 4:
        top = [ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[2] + 24 if sec >= 36 else ch[3] + 12]
        for k in range(8):
            m = (ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[2] + 24)[arp_pat[k]]
            add(arp, pluck(m), t0 + k * BEAT / 2, .085 + .02 * (sec >= 18), pan=-.25 + .5 * (k % 2))
    # bass
    if sec >= 18:
        for k, off in enumerate((0, 1.5, 2, 3.5)):
            m = roots[b % 4] + (12 if k == 3 else 0)
            s = tone(m, BEAT * .9, (1, .25)); s = s * np.exp(-np.arange(len(s)) / SR * 4)
            add(bass, s, t0 + off * BEAT, .28)
    # drums
    for beat in range(4):
        tb = t0 + beat * BEAT
        if sec >= 8: add(drums, kick(), tb, .55 if sec >= 18 else .35)
        if sec >= 18:
            add(drums, hat(), tb + BEAT / 2, .12); 
            if sec >= 36: add(drums, hat(), tb, .06); add(drums, hat(), tb + BEAT / 4, .04); add(drums, hat(), tb + 3 * BEAT / 4, .04)
        if sec >= 36 and beat in (1, 3): add(drums, clap(), tb, .22)
    if sec >= 36 and b % 2 == 1: add(drums, hat(True), t0 + 3.5 * BEAT, .1)
    # lead sparkle on lift: chord-tone plucks on beats 1 and 3.5
    if sec >= 36:
        for off, idx in ((0, 3), (1.5, 2), (3.5, 1)):
            add(lead, pluck(ch[idx] + 24, .9), t0 + off * BEAT, .07, pan=.3)

# delay on arp/lead (dotted 8th), reverb on pad/arp/lead
def delay(x, time, fb=.38, n=4):
    out = x.copy(); d = int(time * SR)
    for k in range(1, n + 1):
        out[:, d * k:] += x[:, :N - d * k] * fb ** k
    return out
wetsrc = delay(arp + lead, BEAT * .75)
ir_n = int(SR * 2.2); ir = rng.standard_normal((2, ir_n)) * np.exp(-np.arange(ir_n) / SR * 2.6); ir = lowpass(ir, 4500)
L = N + ir_n; Fn = 1 << (L - 1).bit_length()
def reverb(x):
    return np.stack([np.fft.irfft(np.fft.rfft(x[c], Fn) * np.fft.rfft(ir[c], Fn), Fn)[:N] for c in range(2)]) * .12
rev = reverb(pad * .8 + wetsrc)
mix = pad + wetsrc + bass + drums + rev * 1.0
mix = lowpass(mix, 9500)
# macro dynamics: gentle build at 18 s, lift at 36 s
g = 0.82 + 0.08 * np.clip((t_all - 14) / 6, 0, 1) + 0.1 * np.clip((t_all - 34) / 3, 0, 1)
g = np.where(t_all < 0.0, 0, g); mix = mix * g
# sidechain-ish: pad ducks a touch on kicks is unnecessary; fades
mix *= np.clip(t_all / 1.0, 0, 1) * np.clip((DUR - t_all) / 2.5, 0, 1)
mix = np.tanh(mix * 1.4) / 1.4
mix = mix / np.abs(mix).max() * 0.89
pcm = (mix.T * 32767).astype('<i2')
os.makedirs('out/tmp', exist_ok=True)
with wave.open('out/tmp/music.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('music.wav', DUR, 's')
