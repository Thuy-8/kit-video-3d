"""Transforma as falas do roteiro.json em voz e descobre a hora de cada palavra.
   python motor/voz.py projetos/meu-video
As vozes saem de graça do Kokoro, que roda aqui mesmo. Quer usar outra voz (a sua, ou de outro site)?
Coloque o arquivo em projetos/meu-video/minhas-vozes/<id da fala>.mp3 (ou .wav, .m4a) e rode de novo."""
import json, os, re, subprocess, sys, wave
import numpy as np
P = sys.argv[1]; R = json.load(open(f'{P}/roteiro.json', encoding='utf8')); AQUI = os.path.dirname(os.path.abspath(__file__)); SR = 24000
os.makedirs(f'{P}/audio', exist_ok=True); VOZES = {'mulher': 'pf_dora', 'homem': 'pm_alex', 'homem2': 'pm_santa'}; motor = None

def ffmpeg(entrada, filtro='anull', dado=None):
    p = subprocess.run(['ffmpeg', '-v', 'error', *entrada, '-af', filtro, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], input=dado, capture_output=True)
    if p.returncode: sys.exit('Não consegui ler o áudio: ' + p.stderr.decode()[:300])
    return np.frombuffer(p.stdout, np.float32).copy()
def falar(texto, voz, rapidez, tom):
    global motor
    if motor is None:
        from kokoro_onnx import Kokoro
        motor = Kokoro(f'{AQUI}/modelos/kokoro-v1.0.int8.onnx', f'{AQUI}/modelos/voices-v1.0.bin')
    if voz not in VOZES: sys.exit(f'Voz "{voz}" não existe. Use: {", ".join(VOZES)}')
    a, sr = motor.create(texto, voice=VOZES[voz], speed=min(2, max(.5, rapidez / tom)), lang='pt-br'); assert sr == SR
    return a.astype(np.float32) if tom == 1 else ffmpeg(['-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-'], f'asetrate={int(SR * tom)},aresample={SR}', a.astype(np.float32).tobytes())   # tom acima de 1 = voz mais fina
def volume(a, j=.01): n = int(j * SR); m = len(a) // n; return np.sqrt((a[:m * n].reshape(m, n) ** 2).mean(1)) if m else np.zeros(1)
def aparar(a):
    v = volume(a); lim = max(v) * .04; q = np.flatnonzero(v > lim); return a[max(0, q[0] - 2) * 240:(q[-1] + 6) * 240] if len(q) else a
def palavras(a, texto):
    """Divide a fala nas pausas da pontuação e reparte cada pedaço pelo tamanho das palavras."""
    ps = texto.split(); v = volume(a); dur = len(a) / SR; quieto = v < max(v) * .06; vaos = []; i = 0
    while i < len(v):
        if quieto[i]:
            j = i
            while j < len(v) and quieto[j]: j += 1
            if j - i >= 7 and i > 3 and j < len(v) - 3: vaos.append((j - i, i / 100, j / 100))
            i = j
        else: i += 1
    peso = [len(re.sub(r'\W', '', p)) + 1.6 for p in ps]; total = sum(peso); cortes = [k + 1 for k, p in enumerate(ps[:-1]) if re.search(r'[.,!?:;]$', p)]; usados = []; ultimo = 0
    for k in cortes:                                   # pra cada vírgula ou ponto, procura o silêncio mais perto de onde ele deveria estar
        alvo = sum(peso[:k]) / total * dur; perto = [g for g in vaos if g[1] > ultimo + .05 and abs((g[1] + g[2]) / 2 - alvo) < .22 * dur + .15]
        if perto: g = max(perto, key=lambda g: g[0] / 100 - abs((g[1] + g[2]) / 2 - alvo) * .5); usados.append((k, g[1], g[2])); ultimo = g[2]
    r = []; ini, k0 = 0., 0
    for k, a0, b0 in usados + [(len(ps), dur, dur)]:
        s = sum(peso[k0:k]); x = ini
        for n in range(k0, k): d = peso[n] / s * (a0 - ini); r.append([ps[n], x, x + d]); x += d
        ini, k0 = b0, k
    return r

t = .1; falas = []; som = []
for n, f in enumerate(R['falas']):
    quem = f['quem']
    if quem not in R['personagens']: sys.exit(f'A fala "{f["id"]}" é de "{quem}", que não está em personagens')
    p = R['personagens'][quem]; texto = f['texto']; meu = next((x for e in ('mp3', 'wav', 'm4a', 'ogg') if os.path.exists(x := f'{P}/minhas-vozes/{f["id"]}.{e}')), None)
    a = aparar(ffmpeg(['-i', meu]) if meu else falar(f.get('comoFalar', texto), p.get('voz', 'homem'), p.get('rapidez', 1.08), p.get('tom', 1)))
    a = a * (.115 / np.sqrt(np.mean(a[np.abs(a) > .02] ** 2) + 1e-9)); a = np.tanh(a * 1.1) / 1.1; m = min(len(a), 240); a[:m] *= np.linspace(0, 1, m); a[-m:] *= np.linspace(1, 0, m)
    b = volume(a, 1 / 30); b = np.clip(b / (np.percentile(b, 92) + 1e-6), 0, 1); d = len(a) / SR
    falas.append(dict(id=f['id'], quem=quem, de=round(t, 3), ate=round(t + d, 3), palavras=[dict(p=w, de=round(t + x, 3), ate=round(t + y, 3)) for w, x, y in palavras(a, texto)], boca=[round(float(x), 2) for x in b])); som.append((t, a))
    print(f'{f["id"]:>5} {t:6.2f}s  {quem}: {texto}' + ('  (sua voz)' if meu else '')); t += d + f.get('pausa', .15)
dur = round(t, 2); v = np.zeros(int(dur * SR) + SR)
for x, a in som: i = int(x * SR); v[i:i + len(a)] += a
w = wave.open(f'{P}/audio/voz.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(v[:int(dur * SR)], -1, 1) * 32767).astype('<i2').tobytes()); w.close()
json.dump(dict(duracao=dur, falas=falas), open(f'{P}/audio/tempo.json', 'w', encoding='utf8'), ensure_ascii=False); print(f'Duração: {dur} segundos')
