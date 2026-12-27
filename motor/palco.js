// O coração do motor: junta bonecos, lugares, luz, câmera, textos e legendas, e desenha um quadro de cada vez.
// Você não precisa mexer aqui pra fazer um vídeo: mexa em projetos/<seu-video>/roteiro.json e cenas.js.
import * as THREE from 'three';
import { Boneco } from './bonecos.js';
import { criarMundo, LUZES, sorteio } from './cenarios.js';

const $ = i => document.getElementById(i), pega = async a => (await fetch('/projeto/' + a)).json();
export const limite = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), entre = (a, b, k) => a + (b - a) * k, suave = k => { k = limite(k); return k * k * (3 - 2 * k); }, freia = k => 1 - Math.pow(1 - limite(k), 3);
const roteiro = await pega('roteiro.json'), tempo = await pega('audio/tempo.json'), { default: montar } = await import('/projeto/cenas.js');
await Promise.all([document.fonts.load('900 80px Mont'), document.fonts.ready]);
const deitado = roteiro.formato === 'horizontal', L = deitado ? 1920 : 1080, H = deitado ? 1080 : 1920;
document.body.style.width = L + 'px'; document.body.style.height = H + 'px';

const r = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, preserveDrawingBuffer: true }); r.setSize(L * .8, H * .8, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping;
const cena = new THREE.Scene(); cena.fog = new THREE.Fog('#fff', 10, 200); const cam = new THREE.PerspectiveCamera(50, L / H, .1, 2400);
const ambiente = new THREE.HemisphereLight('#fff', '#8a7a78', 1), sol = new THREE.DirectionalLight('#fff', 2); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0005; const frente = new THREE.DirectionalLight('#fff', .7); cena.add(ambiente, sol, sol.target, frente, frente.target);     // frente: luzinha que vem da câmera, pra nenhum rosto ficar escuro
const pontos = [0, 1, 2].map(() => { const p = new THREE.PointLight('#fff', 0, 40, 1.6); cena.add(p); return p; });
const mundo = criarMundo(cena), bonecos = Object.entries(roteiro.personagens || {}).filter(([, p]) => p.boneco).map(([n, p]) => new Boneco(cena, n, p.boneco));
const falas = Object.fromEntries(tempo.falas.map(f => [f.id, f])), FIM = tempo.duracao, mola = (s, a = 0) => { const k = limite((s - a) / .28); return k <= 0 ? 0 : 1 + 1.7 * (k - 1) ** 3 + .7 * (k - 1) ** 2; };
const quando = (id, palavra = 0) => { const f = falas[id]; if (!f) throw new Error(`Não existe a fala "${id}" no roteiro.json`); return f.palavras[Math.min(palavra, f.palavras.length - 1)].de; };

// ---- tudo o que uma cena pode usar (explicado em docs/como-funciona.md)
let tela = {}, T = 0;
const q = {
  THREE, limite, entre, suave, freia, mola, quando, sorteio, duracao: FIM,
  cenario(nome, luz = 'dia', { misturar = null, quanto = 0, centro = [0, 0], area = 13 } = {}) {
    if (!(nome in mundo.lugares)) throw new Error(`Cenário "${nome}" não existe. Use: ${Object.keys(mundo.lugares).join(', ')}`); mundo.lugares[nome].visible = true;
    const a = LUZES[luz], b = LUZES[misturar || luz]; if (!a || !b) throw new Error(`Luz "${luz}" não existe. Use: ${Object.keys(LUZES).join(', ')}`);
    const c = i => new THREE.Color(a[i]).lerp(new THREE.Color(b[i]), quanto), n = i => entre(a[i], b[i], quanto), u = mundo.ceu.material.uniforms;
    u.cima.value.copy(c(0)); u.baixo.value.copy(c(1)); u.estrelas.value = n(9); u.nuvens.value = n(10); u.vento.value = T * .006; cena.fog.color.copy(c(2)); cena.fog.near = n(3); cena.fog.far = n(4); ambiente.intensity = n(5); ambiente.color.copy(c(1)).lerp(new THREE.Color('#fff'), .6); sol.color.copy(c(6)); sol.intensity = n(7);
    const p = [0, 1, 2].map(i => entre(a[8][i], b[8][i], quanto)), k = area / 13, s = sol.shadow.camera; sol.target.position.set(centro[0], 0, centro[1]); sol.position.set(centro[0] + p[0] * k, p[1] * k, centro[1] + p[2] * k); s.left = s.bottom = -area; s.right = s.top = area; s.near = 1; s.far = 70 * k; s.updateProjectionMatrix(); sol.shadow.normalBias = .04 * k;
    const escuro = ['noite', 'quartoNoite', 'tempestade'].includes(quanto > .5 && misturar ? misturar : luz); mundo.luzesAcesas.forEach(m => { m.material.emissiveIntensity = escuro ? .9 : 0; }); mundo.janela.material.color.set(escuro ? '#26357e' : '#a8dcf4');
  },
  camera({ de, para, zoom = 50, inclinar = 0 }) { const m = tela.tremor, n = (a, b) => (Math.sin(T * a) + Math.sin(T * b + 2)) * .5 * m; cam.position.set(de[0] + n(2.3, 23), de[1] + n(2.9, 27), de[2] + n(1.9, 21)); cam.fov = zoom; const i = inclinar * Math.PI / 180; cam.up.set(Math.sin(i), Math.cos(i), 0); cam.lookAt(...para); frente.position.copy(cam.position); frente.target.position.set(...para); },
  tremer(k = .15) { tela.tremor = .012 + k; },
  luz(i, x, y, z, forca = 10, cor = '#ffc890') { pontos[i].position.set(x, y, z); pontos[i].intensity = forca; pontos[i].color.set(cor); },
  texto(t, { tamanho = 150, altura = .14, k = 1, cor = '#ffd21f' } = {}) { tela.titulo = { t, tamanho, altura, k, cor }; },
  contador(t) { tela.contador = t; },
  etiqueta(t, x, y, z, { cor = '#ffd21f', k = 1, tamanho = 54 } = {}) { if (k > .01) tela.etiquetas.push({ t, p: new THREE.Vector3(x, y, z), cor, k, tamanho }); },
  clarao(k) { tela.clarao = limite(k); }, pintar(cor, k = .4) { tela.cor = [cor, k]; }, semLegenda() { tela.semLegenda = true; },
  chover(tipo, { quantos = 160, rapidez = 1, largura = 18, fundo = 14, altura = 13, x = 0, z = -8, chao = 0, tamanho = 1 } = {}) {
    const m = mundo.coisas[tipo]; if (!m) throw new Error(`"${tipo}" não existe. Use: ${Object.keys(mundo.coisas).join(', ')}`); const o = new THREE.Object3D(), a = sorteio(9), v = { neve: .18, confete: .24, gota: 1.6 }[tipo] || .62; m.visible = true; m.count = Math.min(400, quantos);
    for (let i = 0; i < m.count; i++) { const [p, b, c, d] = [a(), a(), a(), a()], y = altura * (1 - ((b + T * v * rapidez * (.75 + d * .5)) % 1)); o.position.set(x + (p - .5) * largura + (v < .3 ? Math.sin(T * 1.6 + i) * .4 : 0), chao + y, z + (c - .5) * fundo); o.rotation.set(tipo === 'gota' ? 0 : T * 2 * d + i, tipo === 'gota' ? 0 : T * 3 * p, 0); if (tipo === 'sorvete') o.rotation.set(.35 * Math.sin(T * 2 + i), i, .35 * Math.cos(T * 2.3 + i)); o.scale.setScalar(tamanho * (.8 + .5 * d)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true;
    if (tipo === 'sorvete') { const k = mundo.coisas.casquinha; k.visible = true; k.count = m.count; k.instanceMatrix.copy(m.instanceMatrix); k.instanceMatrix.needsUpdate = true; }
  },
  inundar(altura, { cor = '#3fb4e8', onda = .12 } = {}) { const m = mundo.liquido, p = m.geometry.attributes.position; m.visible = true; m.position.y = altura; m.material.color.set(cor); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, onda * (Math.sin(x * .7 + T * 1.7) + Math.sin(z * .9 - T * 1.3) + .5 * Math.sin((x + z) * 1.7 + T * 2.3))); } p.needsUpdate = true; m.geometry.computeVertexNormals(); },
  bola(tipo, x, y, z, raio, { girar = T * .1, brilho = 0, corBrilho = '#fff2d0' } = {}) { const m = mundo.bolas[tipo]; if (!m) throw new Error(`Bola "${tipo}" não existe. Use: ${Object.keys(mundo.bolas).join(', ')}`); m.visible = true; m.position.set(x, y, z); m.scale.setScalar(raio); m.rotation.set(.15, girar, 0); if (brilho) q.brilho(x, y, z - raio * .4, raio * 3.4, corBrilho, brilho); return m; },
  brilho(x, y, z, tamanho = 3, cor = '#fff', k = .7) { const s = mundo.brilho.find(b => !b.visible); if (!s) return; s.visible = true; s.position.set(x, y, z); s.scale.setScalar(tamanho); s.material.color.set(cor); s.material.opacity = k; },
  seta(de, para, { cor = '#ff4a5a', grossura = 1 } = {}) { const s = mundo.setas.find(b => !b.visible); if (!s) return; const a = new THREE.Vector3(...de), b = new THREE.Vector3(...para), d = b.clone().sub(a), n = d.length(); s.visible = n > .05; s.position.copy(a); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); const c = Math.max(.01, n - .5 * grossura); s.children[0].scale.set(grossura, c, grossura); s.children[1].position.y = c + .25 * grossura; s.children[1].scale.setScalar(grossura); s.children[0].material.color.set(cor); },
};
for (const b of bonecos) q[b.nome] = b;

// ---- lista de cenas: cada uma começa numa fala (e, se quiser, numa palavra dela)
const cenas = montar(q).map(c => ({ ...c, t: c.em === 0 ? 0 : quando(c.em, c.palavra) - .06 })); cenas[0].t = 0;
cenas.forEach((c, i) => { if (i && c.t <= cenas[i - 1].t) throw new Error(`A cena ${i + 1} (${c.em}, palavra ${c.palavra || 0}) começa antes da cena ${i}. Arrume a ordem em cenas.js`); });

// ---- legendas: até 3 palavras por vez, com a palavra falada em destaque
const grupos = []; for (const f of tempo.falas) { let g = null; f.palavras.forEach((p, i) => { const a = f.palavras[i - 1]; if (!g || g.p.length >= (deitado ? 4 : 3) || g.n + p.p.length > (deitado ? 24 : 15) || /[.!?:]$/.test(a.p)) { g = { p: [], n: 0, cor: roteiro.personagens[f.quem]?.cor || '#ffe93a' }; grupos.push(g); } g.p.push(p); g.n += p.p.length + 1; }); }
grupos.forEach((g, i) => { g.de = g.p[0].de; g.ate = g.p.at(-1).ate; const n = grupos[i + 1]; g.ate = n && n.p[0].de - g.ate < .4 ? n.p[0].de : g.ate + .15; });

window.renderFrame = async t => {
  T = Math.min(t, FIM - .001); let i = 0; while (i + 1 < cenas.length && T >= cenas[i + 1].t - 1e-6) i++;
  const c = cenas[i], fim = cenas[i + 1]?.t ?? FIM, s = T - c.t, u = s / (fim - c.t);
  mundo.limpar(); pontos.forEach(p => { p.intensity = 0; }); tela = { titulo: null, contador: null, etiquetas: [], clarao: 0, cor: null, tremor: .012, semLegenda: false };
  for (const b of bonecos) { b.sumir(); b.t = T; const f = tempo.falas.find(f => f.quem === b.nome && T >= f.de && T < f.ate); b.falando = f ? f.boca[(T - f.de) * 30 | 0] || 0 : 0; }
  c.desenhar({ s, u, t: T, desde: (id, p) => T - quando(id, p) }); cam.updateProjectionMatrix(); mundo.ceu.position.copy(cam.position); r.render(cena, cam);
  // brilho em volta das partes claras
  const b = $('brilho'), g = b.getContext('2d'); if (b.width !== L / 8) { b.width = L / 8; b.height = H / 8; } g.globalCompositeOperation = 'copy'; g.drawImage(r.domElement, 0, 0, b.width, b.height); g.globalCompositeOperation = 'multiply'; g.drawImage(b, 0, 0); g.drawImage(b, 0, 0); g.globalCompositeOperation = 'source-over';
  // troca de cena com um puxãozinho
  const entra = i ? limite(1 - s / .13) : 0, sai = i + 1 < cenas.length ? limite(1 - (fim - T) / .1) : 0, w = Math.max(entra, sai); $('imagem').style.filter = 'contrast(1.05) saturate(1.06)' + (w > .02 ? ` blur(${(w * 15).toFixed(1)}px)` : ''); $('imagem').style.transform = `scale(${(1 + entra * .18 + sai * .12).toFixed(4)})`;
  $('clarao').style.opacity = tela.clarao; $('cor').style.opacity = tela.cor ? tela.cor[1] : 0; if (tela.cor) $('cor').style.background = tela.cor[0];
  // textos
  const e = $('titulo'), x = tela.titulo; e.style.display = x && x.k > .01 ? '' : 'none'; if (x) { e.textContent = x.t; e.style.fontSize = x.tamanho + 'px'; e.style.top = x.altura * H + 'px'; e.style.color = x.cor; const w0 = medir(x.t, x.tamanho), cabe = Math.min(1, (L - 90) / w0); e.style.transform = `translateX(-50%) skewX(-8deg) scale(${(x.k * cabe).toFixed(3)})`; }
  const h = $('contador'); h.style.display = tela.contador ? '' : 'none'; if (tela.contador) { h.textContent = tela.contador; h.style.top = (deitado ? 60 : 200) + 'px'; h.style.fontSize = Math.min(deitado ? 84 : 104, 104 * (L - 110) / medir(tela.contador.toUpperCase(), 104)) + 'px'; }
  const cx = $('etiquetas'); while (cx.children.length < tela.etiquetas.length) cx.append(Object.assign(document.createElement('div'), { className: 'etiqueta' })); [...cx.children].forEach((d, j) => { const g = tela.etiquetas[j]; if (!g) { d.style.display = 'none'; return; } const v = g.p.clone().project(cam); d.style.display = v.z < 1 ? '' : 'none'; d.textContent = g.t; d.style.fontSize = g.tamanho + 'px'; d.style.borderColor = g.cor; const lw = d.offsetWidth / 2 * g.k + 20; d.style.transform = `translate(${limite((v.x * .5 + .5) * L, lw, L - lw)}px,${limite((-v.y * .5 + .5) * H, H * (tela.contador ? .2 : .1), H * .65)}px) translate(-50%,-50%) scale(${g.k})`; });
  legenda(T);
  await new Promise(ok => requestAnimationFrame(() => ok()));
};
const regua = document.createElement('canvas').getContext('2d'); function medir(t, px) { regua.font = `900 ${px}px Mont`; return Math.max(...t.split('\n').map(l => regua.measureText(l).width)) * 1.04 + px * .2; }
let ultimo = null; function legenda(t) {
  const e = $('legenda'), g = tela.semLegenda ? null : grupos.find(g => t >= g.de && t < g.ate); e.style.display = g ? '' : 'none'; if (!g) return;
  if (ultimo !== g) { ultimo = g; e.innerHTML = ''; g.p.forEach(p => e.append(Object.assign(document.createElement('span'), { textContent: p.p }))); e.style.fontSize = (deitado ? 78 : 104) + 'px'; e.style.top = (deitado ? 880 : 1310) + 'px'; }
  [...e.children].forEach((d, i) => { const p = g.p[i], agora = t >= p.de && (i + 1 === g.p.length || t < g.p[i + 1].de); d.style.color = agora ? g.cor : '#fff'; d.style.transform = agora ? 'scale(1.06)' : ''; });
  const w = e.offsetWidth + 50, k = Math.min(1, (L - 90) / w) * (.86 + .14 * freia((t - g.de) / .09)); e.style.transform = `translateX(-50%) skewX(-8deg) scale(${k.toFixed(3)})`;
}
window.DURACAO = FIM; window.CENAS = cenas.map((c, i) => [c.t, cenas[i + 1]?.t ?? FIM]);
await window.renderFrame(+(new URLSearchParams(location.search).get('t') || 0)); window.READY = true;
