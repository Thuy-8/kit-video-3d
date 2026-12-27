// As cenas do vídeo. Cada uma começa junto com uma fala do roteiro.json:
//   em: 'c1'         -> começa quando a fala c1 começa
//   palavra: 7       -> ...ou quando a oitava palavra dela é dita (a contagem começa no zero)
// Dentro de desenhar: s = segundos desde o começo da cena, u = de 0 a 1 ao longo da cena, t = tempo do vídeo.
const ROSA = '#ff9cc4';

export default q => {
  const { entre, suave, freia, mola } = q;
  const abertura = forca => { q.cenario('cidade', 'magico'); if (forca > 0) q.chover('sorvete', { quantos: 200 * forca, tamanho: 1.25 }); };

  return [
    // A primeira imagem precisa segurar a pessoa: coisa estranha acontecendo e texto grande
    { em: 0, desenhar: ({ s, u }) => {
      abertura(1); q.zeca.em(0, 0).cara('alegre').bracos('comemorar').pular(.3);
      q.texto('TÁ CHOVENDO\nSORVETE!', { tamanho: 150, k: 1.1 - .1 * freia(s / .2) }); q.semLegenda();
      q.camera({ de: [.4, 1.3, entre(6.6, 5.8, u)], para: [0, 2.9, 0], zoom: 58 }); } },

    { em: 'a1', palavra: 3, desenhar: ({ u }) => {
      q.cenario('cidade', 'dia'); q.chover('sorvete', { quantos: 220 });
      q.lurdes.em(-1.3, -1, 15).cara('alegre').bracos('comemorar'); q.zeca.em(1.2, 0, -10).cara('alegre').bracos('comemorar').pular(.4);
      q.camera({ de: [entre(1.6, .6, u), 2, 8], para: [0, 3, 0], zoom: 56 }); } },

    { em: 'b1', desenhar: ({ s, u }) => {
      q.cenario('cidade', 'dia'); q.chover('sorvete', { quantos: 160 }); q.zeca.em(0, 0, 8).cara('feliz').bracos('apontarCima');
      q.etiqueta('MORANGO', 0, 4.4, 0, { cor: ROSA, k: mola(s, .45) }); q.camera({ de: [.7, 2.2, entre(5, 4.3, u)], para: [0, 2.15, 0], zoom: 52 }); } },

    { em: 'b2', desenhar: ({ u }) => {
      q.cenario('cidade', 'dia'); q.chover('sorvete', { quantos: 160 }); q.lurdes.em(0, 0, -6).cara('feliz').bracos('explicar');
      q.camera({ de: [-.6, 2.4, entre(5.2, 4.5, u)], para: [0, 2.3, 0], zoom: 54 }); } },

    { em: 'c1', desenhar: ({ s, u }) => {
      q.cenario('cidade', 'tarde'); q.chover('sorvete', { quantos: 300 }); q.contador('DIA 2'); q.inundar(entre(-.3, .35, u), { cor: ROSA });
      q.zeca.em(0, 1, 170).cara('serio').olhar(0, 18); q.camera({ de: [.5, 1.9, 8.4], para: [0, 3.4, 0], zoom: 58 }); } },

    { em: 'c1', palavra: 7, desenhar: ({ s, u }) => {
      q.cenario('cidade', 'tempestade'); q.chover('sorvete', { quantos: 340, rapidez: 1.3 }); q.contador('DIA 2'); q.inundar(entre(.3, 3.4, suave(s / 2)), { cor: ROSA, onda: .2 });
      q.seta([2.4, 1.2, 2], [2.4, entre(2, 5, suave(s / 1.6)), 2], { grossura: 1.6 }); q.camera({ de: [entre(-2, 0, u), 5.4, 15], para: [0, 3.4, -8], zoom: 60 }); q.tremer(.05); } },

    { em: 'c2', desenhar: ({ s, u }) => {
      q.cenario('cidade', 'tempestade'); q.chover('sorvete', { quantos: 200 }); q.contador('DIA 2'); q.inundar(1.05, { cor: ROSA, onda: .07 });
      q.zeca.em(0, 0, 5).cara('grito').bracos('desespero').tremer(.03); q.camera({ de: [.5, 2.6, entre(5.8, 5, u)], para: [0, 2.3, 0], zoom: 56, inclinar: 4 }); q.tremer(.06); } },

    { em: 'd1', desenhar: ({ u }) => {
      q.cenario('campo', 'tarde', { misturar: 'noite', quanto: suave(u * 1.3) }); q.contador('DIA 3'); q.lurdes.em(-1.1, 1, 175).olhar(0, 20); q.zeca.em(1, 1.2, 185).olhar(0, 20);
      q.camera({ de: [.3, 1.7, 8.6], para: [0, 4, 0], zoom: 58 }); } },

    { em: 'd1', palavra: 7, desenhar: ({ s, u }) => {
      const k = freia(s / 2.4); q.cenario('campo', 'noite'); q.contador('DIA 3'); q.bola('sorvete', entre(12, 0, k), entre(70, 44, k), -80, entre(10, 21, k), { brilho: .5, corBrilho: ROSA });
      q.lurdes.em(-1.1, 1, 175).olhar(0, 24).bracos('desespero'); q.zeca.em(1, 1.2, 185).olhar(0, 24).bracos('apontarCima'); q.luz(0, 0, 6, -2, 30, ROSA);
      q.camera({ de: [0, 1.4, 8.6], para: [0, 4.6, 0], zoom: 64 }); q.tremer(.1); } },

    { em: 'd2', desenhar: ({ u }) => {
      q.cenario('campo', 'noite'); q.contador('DIA 3'); q.bola('sorvete', 9, 46, -80, 19, { brilho: .5, corBrilho: ROSA }); q.lurdes.em(-.2, 0, 8).cara('medo'); q.luz(0, 1, 3, 3.4, 14, '#ffd8ea');
      q.camera({ de: [.4, 2.1, entre(5, 4.4, u)], para: [0, 2.45, 0], zoom: 56 }); } },

    { em: 'd3', desenhar: ({ u, desde }) => {
      q.cenario('campo', 'noite'); q.contador('DIA 3'); q.bola('sorvete', -9, 46, -80, 19, { brilho: .5, corBrilho: ROSA }); q.zeca.em(.1, 0, -6).cara(desde('d3', 4) > 0 ? 'alegre' : 'serio').bracos('cintura'); q.luz(0, -1, 3, 3.4, 14, '#ffd8ea');
      q.camera({ de: [-.4, 2, entre(4.7, 4, u)], para: [0, 2.1, 0], zoom: 56 }); } },

    { em: 'e1', desenhar: ({ u }) => {
      q.cenario('quarto', 'quartoNoite'); q.contador('3 DIAS ANTES'); q.zeca.em(-.2, .6, 165).olhar(0, 12); q.luz(0, -.2, 5, -2.4, 16, '#a8c4ff'); q.brilho(-.2, 5.4, -3.6, 2.6, '#ffe9a0', .9);
      q.camera({ de: [.6, 2.4, entre(8, 7.2, u)], para: [0, 3.2, 0], zoom: 54 }); } },

    { em: 'e2', desenhar: ({ u }) => {
      q.cenario('quarto', 'quartoNoite'); q.contador('3 DIAS ANTES'); q.zeca.em(0, .4, 6).cara('feliz').bracos('segurar'); q.luz(0, .4, 3.4, 3.4, 20, '#ffd8a0');
      q.camera({ de: [.4, 2.1, entre(4.9, 4.1, u)], para: [0, 2.05, 0], zoom: 54 }); } },

    // O fim volta pra primeira imagem: quem assiste nem percebe que recomeçou
    { em: 'e3', desenhar: ({ u }) => {
      abertura(suave(u * 1.2)); const p = q.zeca.em(0, 0); u > .5 ? p.cara('alegre').bracos('comemorar').pular(.3 * u) : p.cara('surpreso').olhar(0, 14);
      q.camera({ de: [.4, 1.3, 6.6], para: [0, 2.9, 0], zoom: 58 }); } },
  ];
};
