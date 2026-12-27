// Modelo pequeno pra começar um vídeo novo: copie esta pasta, troque o roteiro.json e escreva as cenas aqui.
export default q => {
  const { entre, suave, freia } = q;
  return [
    { em: 0, desenhar: ({ s, u, t }) => {
      q.cenario('cidade', 'dia');
      q.nina.em(0, 0, 0, 1.6 + .2 * Math.sin(t * 3)).cara('alegre').bracos('comemorar');
      q.texto('TODO MUNDO\nVOA!', { tamanho: 160, k: 1.1 - .1 * freia(s / .2) });
      q.camera({ de: [.5, 1.2, entre(8, 7, u)], para: [0, 4, 0], zoom: 58 });
    } },
    { em: 'a2', desenhar: ({ u, t }) => {
      q.cenario('cidade', 'dia');
      q.nina.em(0, 0, 8, 6 + .2 * Math.sin(t * 3)).cara('feliz').bracos('cintura');
      q.camera({ de: [.6, 8, entre(5.4, 4.6, suave(u))], para: [0, 8, 0], zoom: 54 });
    } },
  ];
};
