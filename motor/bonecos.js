// Os bonecos. Cada personagem do roteiro.json vira um boneco com cabeça, corpo, braços, pernas e rosto que muda.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '/three/examples/jsm/geometries/RoundedBoxGeometry.js';

const cor = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...extra });
const peca = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
const bola = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = peca(new THREE.SphereGeometry(r, 24, 18), mat, x, y, z); m.scale.set(sx, sy, sz); return m; };

export const CARAS = ['feliz', 'alegre', 'serio', 'triste', 'medo', 'grito', 'bravo', 'surpreso'];

// Desenha o rosto numa imagem: olhos, sobrancelhas, bochechas e boca (aberta de 0 a 1).
function desenharRosto(g, cara, abertura, piscando, corOlho) {
  const T = 512; g.clearRect(0, 0, T, T); g.lineCap = g.lineJoin = 'round';
  const olho = (x, sinal) => {
    const y = 205, assustado = cara === 'medo' || cara === 'grito' || cara === 'surpreso', rx = assustado ? 50 : 42, ry = assustado ? 58 : 50;
    g.strokeStyle = '#2a1c22'; g.lineWidth = 15;
    if (cara === 'alegre') { g.beginPath(); g.arc(x, y + 22, 40, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); return; }
    if (piscando) { g.beginPath(); g.moveTo(x - 36, y + 6); g.quadraticCurveTo(x, y + 22, x + 36, y + 6); g.stroke(); return; }
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
    const r = assustado ? 20 : 29; g.fillStyle = corOlho; g.beginPath(); g.arc(x, y + 3, r, 0, 7); g.fill();
    g.fillStyle = '#1a1016'; g.beginPath(); g.arc(x, y + 3, r * .58, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + r * .4, y - r * .35, r * .32, 0, 7); g.fill();
    const s = { bravo: [-34, 12], triste: [10, -26], medo: [4, -30], grito: [0, -34], serio: [-8, -8], surpreso: [-26, -26] }[cara] || [-14, -14];     // [ponta de dentro, ponta de fora], só a altura
    const dentro = x - sinal * 40, fora = x + sinal * 40, base = y - ry - 24, alto = cara === 'bravo' ? [16, -14] : s.map((v, i) => (cara === 'triste' || cara === 'medo' || cara === 'grito' ? [-16, 10][i] : -4));
    g.lineWidth = 15; g.beginPath(); g.moveTo(dentro, base + alto[0]); g.lineTo(fora, base + alto[1]); g.stroke();
  };
  olho(158, -1); olho(354, 1);
  g.fillStyle = 'rgba(240,90,90,.35)'; for (const x of [82, 430]) { g.beginPath(); g.ellipse(x, 300, 36, 24, 0, 0, 7); g.fill(); }
  if (cara === 'grito' || cara === 'triste') { g.fillStyle = '#7fd0ff'; for (const x of [108, 404]) { g.beginPath(); g.moveTo(x, 262); g.quadraticCurveTo(x + 22, 304, x, 312); g.quadraticCurveTo(x - 22, 304, x, 262); g.fill(); } }
  const fala = Math.max(abertura, cara === 'grito' ? .85 : 0, cara === 'surpreso' ? .35 : 0, cara === 'alegre' ? .45 : 0), y = 345; g.strokeStyle = '#3a1520';
  if (fala < .08) {
    const curva = { feliz: 34, serio: 0, triste: -30, medo: -14, bravo: -18 }[cara] ?? 20; g.lineWidth = 14; g.beginPath(); g.moveTo(205, y - curva * .3); g.quadraticCurveTo(256, y + curva, 307, y - curva * .3); g.stroke(); return;
  }
  const redonda = cara === 'medo' || cara === 'grito' || cara === 'surpreso', w = redonda ? 40 + 26 * fala : 62 + 8 * fala, h = 16 + 62 * fala;
  const b = new Path2D(); if (redonda) b.ellipse(256, y + 14, w, h, 0, 0, 7); else { b.moveTo(256 - w, y - 12); b.quadraticCurveTo(256, y - 22, 256 + w, y - 12); b.quadraticCurveTo(256 + w * .8, y + h * 1.25, 256, y + h * 1.25); b.quadraticCurveTo(256 - w * .8, y + h * 1.25, 256 - w, y - 12); }
  g.save(); g.fillStyle = '#6a1626'; g.fill(b); g.clip(b); g.fillStyle = '#f0607a'; g.beginPath(); g.ellipse(256, y + 14 + h * 1.02, w * .72, h * .55, 0, 0, 7); g.fill();
  if (!redonda) { g.fillStyle = '#fff'; g.fillRect(256 - w * .72, y - 24, w * 1.44, 20); } g.restore(); g.lineWidth = 8; g.stroke(b);
}

const CABELOS = {
  careca: () => [],
  bone: m => [peca(new RoundedBoxGeometry(1.6, .62, .8, 6, .2), m, 0, .16, -.28)],          // o que sobra pra fora do boné
  curto: m => [peca(new RoundedBoxGeometry(1.6, .52, 1.3, 6, .25), m, 0, .6, -.05), peca(new RoundedBoxGeometry(1.6, .95, .5, 6, .22), m, 0, .3, -.45), ...[-.56, -.22, .14, .5].map((x, i) => bola(.2, m, x, .56 + (i % 2) * .05, .54, 1.15, .7, .55))],
  moicano: m => [-.45, -.2, .05, .3, .52].map((z, i) => { const c = peca(new THREE.ConeGeometry(.17, .62 - Math.abs(i - 3) * .08, 14), m, 0, .84, z); c.rotation.x = -.25 + i * .12; return c; }),
  coque: m => [...CABELOS.curto(m), bola(.36, m, 0, 1.04, -.1)],
  cachos: m => { const l = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26); l.push(bola(.25, m, Math.cos(a) * r * .78, .62 + .22 * (1 - r), Math.sin(a) * r * .6 - .04)); } for (const x of [-.8, .8]) for (const y of [.38, .08]) l.push(bola(.2, m, x, y, -.2)); return l; },
  longo: m => [...CABELOS.curto(m), peca(new RoundedBoxGeometry(1.7, 1.5, .42, 5, .2), m, 0, -.15, -.54), ...[-.8, .8].map(x => peca(new RoundedBoxGeometry(.24, 1.2, .7, 4, .11), m, x, -.08, -.24))],
};
const ACESSORIOS = {
  bone: (c, g) => { const aba = peca(new THREE.CylinderGeometry(.62, .62, .09, 32), cor(c), 0, .43, .52); aba.scale.z = .95; aba.rotation.x = .1; g.add(peca(new RoundedBoxGeometry(1.64, .72, 1.4, 8, .34), cor(c), 0, .72, -.02), aba, peca(new RoundedBoxGeometry(.5, .3, .1, 4, .05), cor('#fff'), 0, .74, .68), bola(.1, cor('#fff'), 0, 1.1, -.02)); },
  oculos: (c, g) => { for (const x of [-.29, .29]) g.add(peca(new THREE.TorusGeometry(.235, .038, 10, 28), cor(c), x, .12, .7)); g.add(peca(new THREE.BoxGeometry(.13, .04, .04), cor(c), 0, .14, .72)); },
  laco: (c, g) => { for (const s of [-1, 1]) { const m = peca(new THREE.ConeGeometry(.2, .36, 16), cor(c), .42 + s * .18, .88, .3); m.rotation.z = s * 1.57; g.add(m); } g.add(bola(.1, cor(c), .42, .88, .32)); },
  coroa: (c, g) => { g.add(peca(new THREE.CylinderGeometry(.5, .46, .22, 24, 1, true), cor(c, { metalness: .5, roughness: .3, side: 2 }), 0, .88, 0)); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; g.add(peca(new THREE.ConeGeometry(.12, .28, 8), cor(c, { metalness: .5, roughness: .3 }), Math.cos(a) * .46, 1.1, Math.sin(a) * .46)); } },
  cachecol: (c, g) => { const v = peca(new THREE.TorusGeometry(.42, .15, 12, 28), cor(c), 0, -.72, 0); v.rotation.x = Math.PI / 2; g.add(v); const p = peca(new RoundedBoxGeometry(.22, .6, .1, 3, .04), cor(c), .22, -1.02, .5); p.rotation.x = -.12; g.add(p); },
};

export class Boneco {
  constructor(cena, nome, o = {}) {
    const { pele = '#e8b48c', cabelo = 'curto', corCabelo = '#3a2418', camisa = '#3f8cff', calca = '#2f3350', saia = null, sapato = '#22202a', olhos = '#4a7a3a', acessorio = null, corAcessorio = '#ff5a4a', tamanho = 1 } = o;
    this.nome = nome; this.tamanho = tamanho; this.falando = 0; this.t = 0; this.semente = nome.length * 1.7;
    const g = this.g = new THREE.Group(), p = cor(pele), c = cor(camisa), k = cor(calca), s = cor(sapato);
    // corpo
    const corpo = this.corpo = new THREE.Group(); g.add(corpo);
    corpo.add(peca(new THREE.LatheGeometry([[0, .72], [.5, .72], [.56, .84], [.53, 1.2], [.42, 1.62], [.26, 1.86], [0, 1.9]].map(([x, y]) => new THREE.Vector2(x, y)), 28), c));
    if (saia) corpo.add(peca(new THREE.LatheGeometry([[.5, 1.12], [.62, .84], [.78, .52], [.74, .5], [0, .62]].map(([x, y]) => new THREE.Vector2(x, y)), 28), cor(saia, { side: 2 })));
    const membro = (r, comprimento, mat, x, y, ponta) => { const e = new THREE.Group(); e.position.set(x, y, 0); e.add(peca(new THREE.CapsuleGeometry(r, comprimento, 6, 14), mat, 0, -comprimento / 2, 0)); e.add(ponta); return e; };
    this.pernaE = membro(.18, .5, k, -.25, .78, peca(new RoundedBoxGeometry(.36, .24, .56, 4, .1), s, 0, -.64, .08)); this.pernaD = membro(.18, .5, k, .25, .78, peca(new RoundedBoxGeometry(.36, .24, .56, 4, .1), s, 0, -.64, .08));
    this.bracoE = membro(.145, .56, c, -.5, 1.62, bola(.18, p, 0, -.78, 0)); this.bracoD = membro(.145, .56, c, .5, 1.62, bola(.18, p, 0, -.78, 0));
    g.add(this.pernaE, this.pernaD); corpo.add(this.bracoE, this.bracoD);
    // cabeça
    const h = this.cabeca = new THREE.Group(); h.position.y = 2.5; corpo.add(h);
    h.add(peca(new RoundedBoxGeometry(1.52, 1.3, 1.26, 8, .42), p)); for (const x of [-.78, .78]) h.add(bola(.17, p, x, -.04, 0, .7, 1, 1));
    const acs = [].concat(acessorio || []), mc = cor(corCabelo); (CABELOS[acs.includes('bone') && ['curto', 'moicano', 'coque'].includes(cabelo) ? 'bone' : cabelo] || CABELOS.curto)(mc).forEach(m => h.add(m));
    for (const a of acs) ACESSORIOS[a]?.(corAcessorio, h);
    this.tela = document.createElement('canvas'); this.tela.width = this.tela.height = 512; this.corOlho = olhos;
    this.img = new THREE.CanvasTexture(this.tela); this.img.colorSpace = THREE.SRGBColorSpace; this.img.anisotropy = 4;
    const rosto = new THREE.PlaneGeometry(1.22, 1.22, 16, 16), v = rosto.attributes.position; for (let i = 0; i < v.count; i++) { const x = v.getX(i), y = v.getY(i); v.setZ(i, .652 - .55 * Math.max(0, Math.abs(x) - .3) ** 2 - .5 * Math.max(0, Math.abs(y) - .2) ** 2); } rosto.computeVertexNormals();
    h.add(new THREE.Mesh(rosto, new THREE.MeshStandardMaterial({ map: this.img, transparent: true, roughness: .8 }))); h.children.at(-1).renderOrder = 2;
    h.add(bola(.09, p, 0, -.06, .69));
    cena.add(g); this.sumir();
  }
  sumir() { this.g.visible = false; return this; }
  // ---- o que você usa nas cenas
  em(x = 0, z = 0, giro = 0, y = 0) {            // aparece no lugar x (lado), z (perto/longe), giro em graus: 0 = de frente, 180 = de costas
    const g = this.g; g.visible = true; g.position.set(x, y, z); g.rotation.set(0, giro * Math.PI / 180, 0); g.scale.setScalar(this.tamanho);
    for (const m of [this.pernaE, this.pernaD, this.bracoE, this.bracoD, this.cabeca, this.corpo]) m.rotation.set(0, 0, 0); this.corpo.position.y = 0;
    this.bracoE.rotation.z = -.16; this.bracoD.rotation.z = .16; this.corpo.scale.y = 1 + .012 * Math.sin(this.t * 2.6 + this.semente); this.cabeca.rotation.z = .03 * Math.sin(this.t * 1.3 + this.semente);
    return this.cara('feliz');
  }
  cara(nome) {
    const boca = Math.round(this.falando * 6) / 6, pisca = (this.t * .37 + this.semente) % 1 < .045, chave = nome + boca + pisca; this.humor = nome;
    if (chave !== this.chave) { this.chave = chave; desenharRosto(this.tela.getContext('2d'), nome, boca, pisca, this.corOlho); this.img.needsUpdate = true; } return this;
  }
  tamanhoX(k) { this.g.scale.setScalar(this.tamanho * k); return this; }
  olhar(lado = 0, cima = 0) { this.cabeca.rotation.y = lado * Math.PI / 180; this.cabeca.rotation.x = -cima * Math.PI / 180; return this; }
  bracos(jeito) {
    const e = this.bracoE.rotation, d = this.bracoD.rotation, t = this.t, s = Math.sin;
    if (jeito === 'comemorar') { e.set(0, 0, -2.6 - s(t * 11) * .22); d.set(0, 0, 2.6 + s(t * 11) * .22); }
    if (jeito === 'desespero') { e.set(0, 0, -2.5 - s(t * 19) * .16); d.set(0, 0, 2.5 + s(t * 19) * .16); }
    if (jeito === 'apontar') d.set(-1.5, 0, .1);
    if (jeito === 'apontarCima') d.set(-2.7, 0, .2);
    if (jeito === 'cabeca') { e.set(-2.3, 0, .75); d.set(-2.3, 0, -.75); }
    if (jeito === 'explicar') { e.set(-.9 + s(t * 5) * .2, 0, -.3); d.set(-.9 - s(t * 5 + 1) * .2, 0, .3); }
    if (jeito === 'tchau') d.set(0, 0, 2.5 + s(t * 9) * .3);
    if (jeito === 'cintura') { e.set(0, 0, -.9); d.set(0, 0, .9); }
    if (jeito === 'segurar') { e.set(-1.3, 0, .28); d.set(-1.3, 0, -.28); }
    return this;
  }
  andar(rapidez = 1) { const a = Math.sin(this.t * 8 * rapidez) * .6; this.pernaE.rotation.x = a; this.pernaD.rotation.x = -a; this.bracoE.rotation.x = -a * .8; this.bracoD.rotation.x = a * .8; this.corpo.position.y = Math.abs(Math.cos(this.t * 8 * rapidez)) * .06; return this; }
  correr() { this.andar(1.8); this.pernaE.rotation.x *= 1.7; this.pernaD.rotation.x *= 1.7; this.corpo.rotation.x = .16; return this; }
  pular(altura = .5) { this.g.position.y += Math.abs(Math.sin(this.t * 6)) * altura; return this; }
  sentar() { this.pernaE.rotation.x = this.pernaD.rotation.x = -1.5; this.g.position.y -= .55 * this.tamanho; return this; }
  tremer(k = .04) { this.g.position.x += Math.sin(this.t * 47) * k; return this; }
}
