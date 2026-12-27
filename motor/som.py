"""Cria a música e os efeitos do zero (sem direitos autorais de ninguém) e mistura com a voz.
   python motor/som.py projetos/meu-video
No roteiro.json:  "musica": [{"em": "a1", "estilo": "alegre"}, {"em": "c1", "estilo": "tensa"}]
                  "efeitos": [{"em": "a1", "palavra": 2, "som": "batida"}]"""
import json, subprocess, sys, wave
import numpy as np
P = sys.argv[1]; R = json.load(open(f'{P}/roteiro.json', encoding='utf8')); J = json.load(open(f'{P}/audio/tempo.json', encoding='utf8')); SR = 44100; D = J['duracao']; N = int(D * SR); acaso = np.random.default_rng(5); F = {f['id']: f for f in J['falas']}
def quando(x):
    if x['em'] == 0: return 0.
    if x['em'] not in F: sys.exit(f'Não existe a fala "{x["em"]}" (veja musica e efeitos no roteiro.json)')
    p = F[x['em']]['palavras']; return max(0, p[min(x.get('palavra', 0), len(p) - 1)]['de'] - .05)
T = lambda d: np.arange(int(d * SR)) / SR
nota = lambda m: 440 * 2 ** ((m - 69) / 12)
mus = np.zeros((N, 2)); efe = np.zeros((N, 2))
def poe(b, s, t, g=1., lado=0.):
    i = int(t * SR); s = s[:max(0, N - i)]; b[i:i + len(s), 0] += s * g * np.sqrt((1 - lado) / 2) * 1.41; b[i:i + len(s), 1] += s * g * np.sqrt((1 + lado) / 2) * 1.41
def filtro(x, lo=0, hi=20000): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); k = 1 / (1 + (f / hi) ** 6); k = k * (1 - 1 / (1 + (f / lo) ** 4)) if lo else k; return np.fft.irfft(X * k, len(x))
chiado = lambda d, lo, hi: filtro(acaso.normal(size=int(d * SR)), lo, hi)
def corda(n, d=.5): t = T(d); f = nota(n); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) * np.exp(-t * 9)) * np.exp(-t * 7) * np.minimum(t / .004, 1)
def piano(n, d=1.6): t = T(d); f = nota(n); return (np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3)) * np.exp(-t * 2.6) * np.minimum(t / .008, 1)
def fundo(ns, d): t = T(d); o = sum(np.sin(2 * np.pi * nota(n) * (1 + e) * t + n) for n in ns for e in (-.002, .0023)); return o / len(ns) / 2.4 * np.minimum(t / .4, 1) * np.clip((d - t) / .5, 0, 1)
def bumbo(d=.35, f=50): t = T(d); return np.sin(2 * np.pi * (f * t + 4 * (1 - np.exp(-28 * t)))) * np.exp(-t * 9)
def boom(d=2.2): t = T(d); return (np.sin(2 * np.pi * (34 * t + 10 * (1 - np.exp(-7 * t)))) * np.exp(-t * 2) + chiado(d, 0, 180) * 2.2 * np.exp(-t * 3.5)) * np.minimum(t / .003, 1)
def desliza(a, b, d): t = T(d); f = nota(a) * (nota(b) / nota(a)) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * np.minimum(t / d, 1)) ** .6
def sopro(d=.42): t = T(d); return chiado(d, 250, 2400) * np.sin(np.pi * t / d) ** 2 * 1.4
# ---- música: [acordes, tempo da batida, sequência de notas, onde bate o bumbo, fundo, força]
MAIOR = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]; MENOR = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]]
ESTILO = {'alegre': (MAIOR, .25, (0, 1, 2, 1, 0, 2, 1, 2), (0,), .36, 1), 'curiosa': (MENOR, .26, (0, None, 2, None, 1, None, 2, 0), (0,), .3, .9), 'magica': ([[53, 57, 60], [55, 59, 62], [52, 55, 59], [57, 60, 64]], .36, (0, 1, 2, 0, 2, 1, 0, 2), (), .75, 1),
          'triste': (MENOR, .46, (0, None, 1, None, 2, None, 1, None), (), .75, .9), 'tensa': ([[45, 48, 52], [44, 47, 52]], .2, (0, 0, 1, 0, 0, 0, 2, 1), (0, 2), .6, 1.1), 'corrida': ([[45, 48, 52], [46, 50, 53]], .165, (0, 1, 0, 2, 0, 1, 0, 2), (0, 1, 2, 3), .4, 1.1)}
trechos = sorted(((quando(m), m['estilo']) for m in R.get('musica', [{'em': 0, 'estilo': 'curiosa'}])), key=lambda x: x[0])
for i, (a, e) in enumerate(trechos):
    b = trechos[i + 1][0] if i + 1 < len(trechos) else D
    if e == 'silencio': continue
    if e not in ESTILO: sys.exit(f'Música "{e}" não existe. Use: silencio, {", ".join(ESTILO)}')
    ac, bt, seq, bum, fu, g = ESTILO[e]; k = 0; som = piano if e in ('magica', 'triste') else corda
    while a + k * bt < b - .05:
        c = ac[(k // 8) % len(ac)]; x = a + k * bt; n = seq[k % 8]
        if n is not None: poe(mus, som(c[n] + 12), x, .28 * g, (-1) ** k * .35)
        if k % 4 in bum: poe(mus, bumbo(.25, 55), x, .4 * g)
        if k % 4 == 0 and e != 'magica': poe(mus, corda(c[0] - 12, .8), x, .4 * g)
        if k % 4 == 2 and e in ('alegre', 'corrida'): poe(mus, chiado(.06, 3000, 9000) * np.exp(-T(.06) * 70), x, .1 * g)
        if k % 8 == 0: poe(mus, fundo(c, min(bt * 8 + .5, b - x + .3)), x, fu * g)
        k += 1
# ---- efeitos
def e_batida(t): poe(efe, boom(), t, 1.)
def e_pop(t): x = T(.14); poe(efe, np.sin(2 * np.pi * nota(84) * x * (1 + x)) * np.exp(-x * 32), t, .4)
def e_brilho(t): [poe(efe, corda(n, .9), t + i * .06, .24, .3 * (-1) ** i) for i, n in enumerate((76, 79, 84, 88, 91))]
def e_queda(t): poe(efe, desliza(90, 50, 1.3), t, .2)
def e_subida(t): d = 1.2; x = T(d); poe(efe, (chiado(d, 400, 3500) * .5 + np.sin(2 * np.pi * (90 * x + 130 * x * x)) * .5) * (x / d) ** 2.6, max(0, t - d), .6)       # termina no momento marcado
def e_susto(t): x = T(1.); poe(efe, sum(np.sin(2 * np.pi * nota(n) * x * (1 + .004 * np.sin(38 * x))) for n in (74, 75, 80, 81)) / 6 * np.exp(-x * 2.6), t, .4)
def e_vento(t): x = T(2.4); poe(efe, chiado(2.4, 200, 1500) * np.sin(np.pi * x / 2.4) ** 2, t, .4)
def e_agua(t): x = T(1.4); poe(efe, chiado(1.4, 200, 4000) * np.exp(-x * 3) * np.minimum(x / .05, 1), t, .6)
def e_tremor(t): x = T(2.); poe(efe, chiado(2., 22, 130) * (1 + .5 * np.sin(33 * x)) * np.clip((2 - x) / .4, 0, 1) * np.minimum(x / .2, 1), t, .8)
def e_moeda(t): poe(efe, corda(83, .3), t, .35); poe(efe, corda(88, .7), t + .08, .4)
def e_coracao(t): [poe(efe, bumbo(.35, 44), t + i * .8 + j, g) for i in range(3) for j, g in ((0, .9), (.24, .6))]
EF = {k[2:]: v for k, v in list(globals().items()) if k.startswith('e_')}
for x in R.get('efeitos', []):
    if x['som'] not in EF: sys.exit(f'Efeito "{x["som"]}" não existe. Use: {", ".join(EF)}')
    EF[x['som']](quando(x))
for f in J['falas'][1:]: poe(efe, sopro(), max(0, f['de'] - .2), .06)
# ---- mistura: a música abaixa sozinha quando alguém fala
w = wave.open(f'{P}/audio/voz.wav'); v = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; v = np.interp(np.arange(N) / SR, np.arange(len(v)) / w.getframerate(), v, right=0)
def media(x, n): c = np.cumsum(np.concatenate([[0], x])); i = np.arange(len(x)); a = np.maximum(0, i - n // 2); b = np.minimum(len(x), i + n // 2); return (c[b] - c[a]) / n
fala = media(np.clip(media(np.abs(v), int(.12 * SR)) / .035, 0, 1), int(.2 * SR)); rms = np.sqrt((mus ** 2).mean()) + 1e-9
mix = v[:, None] + mus * (.045 / rms) * (1 - .42 * fala)[:, None] + np.tanh(efe * .5) * .55 * (1 - .3 * fala)[:, None]; n = int(.012 * SR); mix[-n:] *= np.linspace(1, 0, n)[:, None]; mix = np.tanh(mix * 1.1) / 1.1; mix *= .85 / np.abs(mix).max()
o = wave.open(f'{P}/audio/mistura.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype('<i2').tobytes()); o.close()
# ---- volume certo pra YouTube, TikTok e Instagram
C = 'acompressor=threshold=-16dB:ratio=2:attack=15:release=200'; s = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{P}/audio/mistura.wav', '-af', C + ',ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; I = float([l for l in s.splitlines() if 'I:' in l][-1].split()[1])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{P}/audio/mistura.wav', '-af', f'{C},volume={-14.7 - I}dB,aresample=176400,alimiter=limit=.80:attack=4:release=60:level=0,aresample=48000', f'{P}/audio/final.wav'], check=True); print('Som pronto')
