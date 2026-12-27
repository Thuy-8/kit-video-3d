#!/usr/bin/env node
// Abre motor/video.html no Chrome (sem janela), pede um quadro de cada vez e junta tudo num mp4.
//   node motor/renderizar.cjs projetos/meu-video video            -> saida/video-mudo.mp4
//   node motor/renderizar.cjs projetos/meu-video fotos            -> saida/fotos.jpg (uma foto de cada cena)
//   node motor/renderizar.cjs projetos/meu-video fotos 2.5,10,20  -> fotos desses segundos
// Adaptado do renderizador da skill reverse-engineer-video, de Bajanpunkw (licença MIT, veja CREDITOS.md).
const path = require('path'), http = require('http'), fs = require('fs'), os = require('os'), { spawn, execFileSync } = require('child_process');
const RAIZ = path.join(__dirname, '..'), [proj, modo = 'video', tempos] = process.argv.slice(2);
if (!proj || !fs.existsSync(path.join(proj, 'roteiro.json'))) { console.error('Diga a pasta do vídeo, por exemplo: node motor/renderizar.cjs projetos/exemplo-sorvete fotos'); process.exit(1); }
const puppeteer = require('puppeteer-core'), FPS = 30, SAIDA = path.join(proj, 'saida'); fs.mkdirSync(SAIDA, { recursive: true });
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg' };
const chrome = [process.env.CHROME, '/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => p && fs.existsSync(p));
if (!chrome) { console.error('Não achei o Chrome. Instale o Google Chrome ou diga onde ele está com CHROME=/caminho/do/chrome'); process.exit(1); }
const FF = process.env.FFMPEG || 'ffmpeg', dorme = ms => new Promise(r => setTimeout(r, ms));

const servidor = () => new Promise(ok => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let base = RAIZ, rel = u; if (u.startsWith('/three/')) { base = path.join(RAIZ, 'node_modules/three'); rel = u.slice(6); } else if (u.startsWith('/projeto/')) { base = path.resolve(proj); rel = u.slice(8); } const f = path.join(base, rel); if (!f.startsWith(base)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, '127.0.0.1', () => ok(s)); });
const abrir = async porta => {
  const args = ['--no-sandbox', '--disable-dev-shm-usage', '--force-color-profile=srgb', '--ignore-gpu-blocklist', ...(process.env.PLACA ? [] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])];
  let b; for (let k = 0; !b; k++) { try { b = await puppeteer.launch({ executablePath: chrome, headless: true, args }); } catch (e) { if (k > 3) throw e; await dorme(2000); } }
  const p = await b.newPage(); let erro = null; p.on('pageerror', e => { erro = e.message; }); p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) console.log('[aviso]', m.text()); });
  const deitado = JSON.parse(fs.readFileSync(path.join(proj, 'roteiro.json'))).formato === 'horizontal'; await p.setViewport(deitado ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 });
  await p.goto(`http://127.0.0.1:${porta}/motor/video.html`);
  for (let k = 0; k < 1200; k++) { if (erro) { await b.close(); throw new Error('Erro no vídeo: ' + erro); } if (await p.evaluate('window.READY === true')) return [b, p]; await dorme(100); } await b.close(); throw new Error('O vídeo demorou demais pra abrir');
};
const quadro = async (p, t, f) => { const e = await p.evaluate(t => window.renderFrame(t).then(() => null, e => e.message), t); if (e) throw new Error(`Erro em ${t.toFixed(2)} s: ${e}`); await p.screenshot({ path: f + '.tmp', type: 'jpeg', quality: 93 }); fs.renameSync(f + '.tmp', f); };
const roda = (c, a) => new Promise((ok, no) => spawn(c, a, { stdio: 'inherit' }).on('error', no).on('close', k => k ? no(new Error(c + ' parou com erro')) : ok()));
// divide o trabalho entre alguns navegadores ao mesmo tempo
const dividir = async (porta, lista, avisar) => { const n = Math.max(1, Math.min(+process.env.AJUDANTES || os.cpus().length, lista.length, 8)), parte = Math.ceil(lista.length / n); let feitos = 0; const r = await Promise.allSettled(Array.from({ length: n }, async (_, k) => { const meus = lista.slice(k * parte, (k + 1) * parte); if (!meus.length) return; const [b, p] = await abrir(porta); try { for (const [t, f] of meus) { if (!fs.existsSync(f)) await quadro(p, t, f); avisar?.(++feitos); } } finally { await b.close().catch(() => {}); } })); const ruim = r.find(x => x.status === 'rejected'); if (ruim) throw ruim.reason; };

(async () => {
  const s = await servidor(), porta = s.address().port, t0 = Date.now();
  try {
    if (modo === 'fotos') {
      const dir = path.join(SAIDA, 'fotos'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
      let ts = tempos?.split(',').map(Number); if (!ts) { const [b, p] = await abrir(porta); ts = (await p.evaluate('window.CENAS')).map(([a, f]) => a + (f - a) * .6); await b.close(); }
      await dividir(porta, ts.map((t, i) => [t, path.join(dir, String(i).padStart(3, '0') + '.jpg')]));
      const cols = Math.min(6, ts.length), lin = Math.ceil(ts.length / cols); await roda(FF, ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(dir, '%03d.jpg'), '-vf', `scale=320:-1,tile=${cols}x${lin}`, '-frames:v', '1', path.join(SAIDA, 'fotos.jpg')]);
      console.log(`${ts.length} fotos em ${path.join(SAIDA, 'fotos.jpg')} (${Math.round((Date.now() - t0) / 1000)} s)`); return;
    }
    const dur = JSON.parse(fs.readFileSync(path.join(proj, 'audio/tempo.json'))).duracao, N = Math.round(dur * FPS), dir = path.join(SAIDA, 'quadros');
    const marca = ['roteiro.json', 'cenas.js', 'audio/tempo.json'].map(f => fs.statSync(path.join(proj, f)).mtimeMs).join('-'), selo = path.join(dir, 'selo'); if (!fs.existsSync(selo) || fs.readFileSync(selo, 'utf8') !== marca) { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(selo, marca); }     // se parar no meio, continua de onde estava; se o vídeo mudou, começa de novo
    await dividir(porta, Array.from({ length: N }, (_, i) => [i / FPS, path.join(dir, String(i).padStart(6, '0') + '.jpg')]), n => { if (n % 60 === 0 || n === N) console.log(`${n} de ${N} quadros (${Math.round(n / N * 100)}%), ${((Date.now() - t0) / 60000).toFixed(1)} min`); });
    await roda(FF, ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, '%06d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', path.join(SAIDA, 'video-mudo.mp4')]); fs.rmSync(dir, { recursive: true, force: true });
  } finally { s.close(); }
})().catch(e => { console.error('\n' + e.message); process.exit(1); });
