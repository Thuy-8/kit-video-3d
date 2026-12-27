// Os lugares, a luz e as coisas que caem do céu.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from '/three/examples/jsm/utils/BufferGeometryUtils.js';

export const sorteio = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };   // sempre o mesmo "acaso", pra cada quadro sair igual
const pinta = (g, c) => { g = g.index ? g.toNonIndexed() : g; const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const cx = (w, h, d, x, y, z, c) => pinta(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c), red = (w, h, d, r, x, y, z, c) => pinta(new RoundedBoxGeometry(w, h, d, 3, r).translate(x, y, z), c);
const cil = (a, b, h, x, y, z, c) => pinta(new THREE.CylinderGeometry(a, b, h, 18).translate(x, y, z), c), esf = (r, x, y, z, c, sy = 1) => pinta(new THREE.SphereGeometry(r, 18, 12).scale(1, sy, 1).translate(x, y, z), c);
const junta = l => { const m = new THREE.Mesh(mergeGeometries(l), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 })); m.castShadow = m.receiveShadow = true; return m; };
const acesa = l => { const m = new THREE.Mesh(mergeGeometries(l), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, emissive: '#ffd890', emissiveIntensity: 0 })); return m; };

// céu de cima, céu de baixo, névoa (cor, começo, fim), luz do ambiente, sol (cor, força, de onde vem), estrelas, nuvens
export const LUZES = {
  dia: ['#2a93ea', '#c4ecfa', '#cbeaf4', 50, 260, 1.15, '#fff1d6', 2.7, [-9, 18, 12], 0, 1],
  tarde: ['#4a3fa0', '#ffa070', '#f0a088', 45, 230, 1, '#ffca90', 2.3, [-12, 14, 10], .2, .7],
  noite: ['#0b1244', '#34509e', '#2a3f86', 40, 200, .8, '#cddcff', 1.5, [7, 17, 10], 1, 0],
  tempestade: ['#2a3a50', '#8096a6', '#74899a', 30, 150, 1, '#e4f0ff', 1.5, [-7, 18, 12], 0, .9],
  magico: ['#7a3fd0', '#ffb0dc', '#f0a8dc', 45, 220, 1.15, '#fff0f8', 2.4, [-9, 18, 12], .5, .8],
  perigo: ['#4a1020', '#ff8040', '#e06a3c', 30, 160, 1, '#ffb870', 2.2, [-8, 15, 11], 0, .5],
  interior: ['#8ccbf0', '#fff0dc', '#f4e2c8', 20, 90, 1.2, '#ffe9c8', 2.2, [-6, 14, 11], 0, 0],
  quartoNoite: ['#0c1030', '#1a2254', '#161c44', 14, 70, .55, '#a4b4ff', .9, [-6, 12, 8], 0, 0],
  espaco: ['#04040e', '#0c0a26', '#08081a', 200, 900, .6, '#fff4e0', 2.7, [-9, 6, 13], 1, 0],
  palco: ['#2c2078', '#8060e8', '#6048c8', 30, 120, 1.1, '#fff2da', 2.4, [-6, 16, 12], 0, 0],
};

export function criarMundo(cena) {
  const M = { lugares: {}, luzesAcesas: [] }, A = sorteio(11);
  // ---- céu
  const ceu = M.ceu = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 20), new THREE.ShaderMaterial({ side: 1, depthWrite: false, fog: false, uniforms: { cima: { value: new THREE.Color() }, baixo: { value: new THREE.Color() }, estrelas: { value: 0 }, nuvens: { value: 0 }, vento: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 cima, baixo; uniform float estrelas, nuvens, vento;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){ vec3 c = mix(baixo, cima, smoothstep(-.02, .62, d.y));
        if (estrelas > 0. && d.y > -.3) { vec2 q = vec2(atan(d.x, d.z) * 38., d.y * 46.), i = floor(q); float r = h(i); vec2 o = fract(q) - .5 - (vec2(h(i+3.), h(i+7.)) - .5) * .6; c += estrelas * step(.86, r) * smoothstep(.09, .0, length(o)) * (.4 + r * .6); }
        if (nuvens > 0. && d.y > .02) { vec2 q = d.xz / (d.y + .28) * 2.2 + vento; float f = n(q) * .55 + n(q * 2.1) * .28 + n(q * 4.3) * .17; c = mix(c, vec3(1.), nuvens * .75 * smoothstep(.52, .78, f) * smoothstep(.02, .2, d.y)); }
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` })); ceu.frustumCulled = false; ceu.renderOrder = -10; cena.add(ceu);
  const lugar = (nome, ...objs) => { const g = new THREE.Group(); objs.forEach(o => g.add(o)); g.visible = false; cena.add(g); M.lugares[nome] = g; };
  // ---- cidade: rua reta com casinhas dos dois lados
  { const p = [cx(300, .2, 300, 0, -.12, 0, '#7fbf6a'), cx(9, .1, 260, 0, -.02, 0, '#4a4c5c'), cx(3, .24, 260, -6, .03, 0, '#d8d2c8'), cx(3, .24, 260, 6, .03, 0, '#d8d2c8')], j = []; for (let z = -60; z < 40; z += 5) p.push(cx(.24, .02, 2.4, 0, .045, z, '#ffe27a'));
    const cores = ['#f7c65a', '#ff8f7a', '#7fc8e8', '#b9a0ea', '#8fd49a', '#ffb0c8'], telhas = ['#c8503c', '#4a6ab0', '#8a4a9a', '#3a8a7a'];
    for (const lado of [-1, 1]) for (let i = 0; i < 9; i++) { const z = 8 - i * 8, x = lado * (12.4 + A() * .8), h = 5 + A() * 3.4, w = 6.4, c = cores[(i * 2 + (lado > 0 ? 3 : 0)) % 6];
      p.push(red(6.6, h, w, .2, x, h / 2, z, c), pinta(new THREE.CylinderGeometry(.01, 5.4, 2.8, 4).rotateY(Math.PI / 4).translate(x, h + 1.4, z), telhas[(i + (lado > 0 ? 1 : 0)) % 4]), red(.3, 2.3, 1.3, .08, x - lado * 3.3, 1.15, z - 1.4, '#6a4030'));
      for (let y = 1.9; y < h - .8; y += 2.3) for (const dz of y < 3 ? [1.4] : [-1.5, 1.5]) { p.push(cx(.2, 1.5, 1.4, x - lado * 3.28, y, z + dz, '#fff')); j.push(cx(.22, 1.2, 1.1, x - lado * 3.31, y, z + dz, '#a8dcf4')); } }
    for (const lado of [-1, 1]) for (let i = 0; i < 6; i++) { const z = 4 - i * 11, x = lado * 7.1; p.push(cil(.16, .22, 1.8, x, .9, z, '#7a5236'), esf(1.15, x, 2.7, z, '#4fae5e'), esf(.8, x + .5, 3.5, z + .2, '#62c070')); p.push(cil(.07, .1, 4.2, lado * 5, 2.1, z - 5.5, '#3a3c4a')); j.push(esf(.3, lado * 5, 4.4, z - 5.5, '#fff0c0')); }
    p.push(red(16, 13, 6, .3, 0, 6.5, -72, '#f4e4c8'), pinta(new THREE.CylinderGeometry(.01, 10, 5, 4).rotateY(Math.PI / 4).translate(0, 15.4, -72), '#c8503c')); for (const x of [-5, 0, 5]) for (const y of [4, 8.4]) j.push(cx(1.9, 2.4, .2, x, y, -68.9, '#a8dcf4'));
    const luz = acesa(j); M.luzesAcesas.push(luz); lugar('cidade', junta(p), luz); }
  // ---- campo: grama, morros, árvores e cerca
  { const p = [cx(400, .2, 400, 0, -.1, 0, '#7cc462')]; for (let i = 0; i < 12; i++) { p.push(esf(16 + A() * 12, (i - 5.5) * 19, -6, -78 - A() * 26, ['#5fae58', '#6cba5e', '#549e56'][i % 3], .8)); }
    for (let i = 0; i < 34; i++) { const l = i % 2 ? 1 : -1, x = l * (7 + A() * 32), z = 4 - A() * 56, k = .8 + A() * .7; p.push(cil(.2 * k, .28 * k, 2 * k, x, k, z, '#7a5236'), esf(1.5 * k, x, 3 * k, z, ['#4fae5e', '#3f9a58', '#62c070'][i % 3]), esf(1 * k, x + .6 * k, 4 * k, z, '#62c070')); }
    for (let i = 0; i < 40; i++) { const x = (A() - .5) * 26, z = 7 - A() * 26; p.push(cil(.02, .03, .34, x, .17, z, '#3f8a48'), esf(.12, x, .4, z, ['#ff6f8a', '#ffd84a', '#fff', '#b48aff'][i % 4])); }
    for (let x = -30; x <= 30; x += 2.4) p.push(red(.24, 1.3, .16, .04, x, .65, -15, '#fff')); for (const y of [.45, .95]) p.push(cx(62, .16, .1, 0, y, -15, '#fff')); lugar('campo', junta(p)); }
  // ---- quarto: cama, janela, tapete, estante
  { const p = [cx(18, .2, 14, 0, -.1, 0, '#c98a56'), cx(18, 9, .3, 0, 4.5, -4.2, '#8fc4e8'), cx(.3, 9, 14, -6, 4.5, 0, '#7fb6de'), cx(.3, 9, 14, 6, 4.5, 0, '#7fb6de'), cx(18, .4, .4, 0, .2, -4, '#fff'), cil(2.5, 2.5, .06, 0, .03, 1, '#ffd36a'), cil(1.8, 1.8, .07, 0, .035, 1, '#ff8f7a')], v = M.janela = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.3, .1).translate(-.2, 5, -3.98), new THREE.MeshBasicMaterial({ color: '#a8dcf4', fog: false }));
    p.push(cx(2.8, 2.8, .1, -.2, 5, -4.03, '#fff'), red(3, .8, 4.6, .15, 3.9, .6, -1.6, '#8a5a3c'), red(2.8, .5, 4.4, .2, 3.9, 1.1, -1.5, '#fff'), red(2.9, .56, 3, .22, 3.9, 1.14, -.7, '#5a7ae8'), red(1.7, .5, .9, .22, 3.9, 1.5, -3.1, '#fff4d8'), red(3.1, 2.4, .3, .15, 3.9, 1.4, -3.9, '#7a4c30'));
    p.push(red(2.4, 4.4, .9, .08, -4.4, 2.2, -3.5, '#8a5a3c')); for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) p.push(cx(.24, .8 + A() * .25, .6, -5.3 + i * .32, 1.2 + k * 1.3, -3, ['#ff6f61', '#ffd23f', '#4fae8a', '#5a7ae8', '#b48aea'][(i + k) % 5])); 
    lugar('quarto', junta(p), v, junta([cx(.12, 2.3, .14, -.2, 5, -3.93, '#fff'), cx(2.3, .12, .14, -.2, 5, -3.93, '#fff')])); }
  // ---- palco liso (pra explicar coisas) e espaço (só o céu)
  { const c = new THREE.Mesh(new THREE.CylinderGeometry(60, 60, .2, 60).translate(0, -.1, 0), new THREE.MeshStandardMaterial({ color: '#7a5ae8', roughness: .6 })); c.receiveShadow = true; const a = new THREE.Mesh(new THREE.TorusGeometry(5, .07, 8, 80).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd84a' })); lugar('palco', c, a); } lugar('espaco');
  // ---- líquido que sobe (água, sorvete, lava...)
  { const n = 90, g = new THREE.PlaneGeometry(160, 160, n, n).rotateX(-Math.PI / 2); M.liquido = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: '#3fb4e8', roughness: .25, clearcoat: .6, transparent: true, opacity: .93 })); M.liquido.receiveShadow = true; M.liquido.visible = false; cena.add(M.liquido); }
  // ---- coisas que caem
  const forma = { gota: [pinta(new THREE.SphereGeometry(.07, 8, 6).scale(.6, 3, .6), '#a8dcff')], neve: [pinta(new THREE.SphereGeometry(.1, 8, 6), '#fff')], confete: [pinta(new THREE.PlaneGeometry(.18, .26), '#fff')],
    sorvete: [esf(.25, 0, .14, 0, '#fff')], casquinha: [pinta(new THREE.ConeGeometry(.21, .54, 14).rotateX(Math.PI).translate(0, -.2, 0), '#e8ac5c')], moeda: [pinta(new THREE.CylinderGeometry(.24, .24, .07, 18).rotateX(Math.PI / 2), '#ffcf3a')], pedra: [pinta(new THREE.DodecahedronGeometry(.32, 0), '#7a6a62')],
    estrela: [(() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .12 : .28, a = i / 10 * 6.2832 + 1.5708; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return pinta(new THREE.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false }), '#ffe05a'); })()] };
  const paleta = { sorvete: ['#ff9cc0', '#fff2d0', '#8a5a40', '#b8f0c8'], confete: ['#ff3b52', '#ffd22e', '#34c26a', '#3f8cff', '#ff6fd0'] };
  M.coisas = {}; for (const [k, l] of Object.entries(forma)) { const m = new THREE.InstancedMesh(mergeGeometries(l), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: 2, emissive: k === 'estrela' ? '#aa8020' : '#000' }), 400); m.castShadow = true; m.frustumCulled = false; m.visible = false; const c = new THREE.Color(); for (let i = 0; i < 400; i++) m.setColorAt(i, c.set(paleta[k] ? paleta[k][i % paleta[k].length] : '#fff')); cena.add(m); M.coisas[k] = m; }
  // ---- bolas grandes: lua, sol, terra, planeta, sorvete, meteoro
  const tela = f => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; f(c.getContext('2d'), sorteio(5)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, manchas = (fundo, cores, n, rmin, rmax) => tela((g, q) => { g.fillStyle = fundo; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < n; i++) { g.fillStyle = cores[i % cores.length]; g.beginPath(); const x = q() * 1024, y = 40 + q() * 430, r = rmin + q() * (rmax - rmin); g.ellipse(x, y, r * 1.2, r, 0, 0, 7); g.fill(); } });
  const terra = tela((g, q) => { g.fillStyle = '#2a86dc'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#58b860'; for (const [x, y, w] of [[190, 170, 90], [260, 330, 62], [520, 160, 74], [560, 290, 72], [740, 170, 120], [870, 350, 48]]) for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(x + (q() - .5) * w * 1.7, y + (q() - .5) * w * 1.5, w * (.2 + q() * .32), 0, 7); g.fill(); } g.fillStyle = '#f4faff'; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 484, 1024, 28); g.globalAlpha = .55; for (let i = 0; i < 34; i++) { g.beginPath(); g.ellipse(q() * 1024, 50 + q() * 410, 26 + q() * 60, 5 + q() * 8, 0, 0, 7); g.fill(); } });
  const mat = { lua: { map: manchas('#e4e2ec', ['#c6c4d4', '#d2d0de', '#b8b6c8'], 60, 8, 44) }, terra: { map: terra }, sol: { color: '#ffcc3a', emissive: '#ffa820', emissiveIntensity: 1.3 }, planeta: { map: tela(g => ['#f0b87a', '#e09a5c', '#f8d4a4', '#d88a54', '#f4c48c', '#e8a868'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 86, 1024, 87); })) }, sorvete: { map: manchas('#ffa6c6', ['#ff86b0', '#ffc2d8', '#ff5a90'], 70, 6, 30) }, meteoro: { map: manchas('#7a5a50', ['#5a3e38', '#94705e', '#ff9a4a'], 80, 6, 28), emissive: '#ff6a20', emissiveIntensity: .25 } }; mat.sorvete.emissive = '#ff4a90'; mat.sorvete.emissiveIntensity = .22;
  const g = new THREE.SphereGeometry(1, 48, 32); M.bolas = Object.fromEntries(Object.entries(mat).map(([k, o]) => { const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ roughness: .85, fog: false, ...o })); m.visible = false; cena.add(m); return [k, m]; }));
  // ---- brilho, setas
  { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), d = x.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,.9)'); d.addColorStop(.35, 'rgba(255,255,255,.28)'); d.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = d; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); M.brilho = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.visible = false; cena.add(s); return s; }); }
  M.setas = Array.from({ length: 4 }, () => { const s = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#ff4a5a', fog: false }), a = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 1, 14).translate(0, .5, 0), m), b = new THREE.Mesh(new THREE.ConeGeometry(.28, .5, 18), m); s.add(a, b); s.visible = false; cena.add(s); return s; });
  M.limpar = () => { for (const o of [...Object.values(M.lugares), ...Object.values(M.coisas), ...Object.values(M.bolas), ...M.brilho, ...M.setas, M.liquido]) o.visible = false; };
  return M;
}
