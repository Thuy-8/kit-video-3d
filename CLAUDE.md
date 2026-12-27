# Manual do Claude: como fazer os vídeos deste kit

Você está num kit que faz vídeos 3D animados. Quem pede costuma estar **no celular e não sabe programar**: fale em português simples, em mensagens curtas, e faça tudo você mesmo. Nunca peça pra pessoa rodar comando ou editar arquivo.

## Do pedido ao vídeo

1. **Entenda o pedido.** Se a pessoa só disse "faz um vídeo", sugira 3 ideias de uma linha e deixe ela escolher. Se já deu o tema, siga.
2. **Prepare:** `./preparar.sh` (só na primeira vez).
3. **Crie a pasta** `projetos/<nome-curto>/` copiando `projetos/modelo/`. Nunca mude os vídeos que já existem pra fazer um novo.
4. **Escreva as falas** no `roteiro.json`, mostre pra pessoa e espere o ok. Mudar texto é rápido; mudar o vídeo pronto demora.
5. **Grave as vozes:** `./fazer.sh projetos/<nome> voz`. Mostra a hora de cada fala e a duração total.
6. **Escreva as cenas** em `cenas.js`. Leia `docs/como-funciona.md` antes: lá está tudo o que uma cena pode usar.
7. **Confira:** `./fazer.sh projetos/<nome> fotos`, abra `saida/fotos.jpg` e olhe cena por cena com a lista abaixo. Arrume e repita até ficar bom.
8. **Faça o vídeo inteiro:** `./fazer.sh projetos/<nome>`. Demora uns minutos: rode em segundo plano e avise. Se parar no meio, rode de novo que ele continua.
9. **Entregue** o arquivo `saida/video-final.mp4` na conversa, junto com título, descrição e hashtags prontos pra copiar.
10. **Guarde** o `roteiro.json` e o `cenas.js` com commit. A pasta `saida/` não vai pro GitHub: avise a pessoa pra baixar o vídeo.

## O que faz um vídeo prender

- **Primeiros 2 segundos:** a coisa estranha já está acontecendo, com texto grande de 2 a 5 palavras. Nada de "olá, pessoal".
- **Escada:** cada parte fica pior ou mais maluca que a anterior (dia 1, dia 2, dia 3...).
- **Cena nova a cada 1,5 a 3 segundos.** Troque o lugar, a distância ou o ângulo da câmera.
- **Falas curtas**, de até 12 palavras. Pelo menos uma piada ou susto a cada 10 segundos.
- **Final que volta pro começo:** a última frase emenda na primeira, e a última imagem é igual à primeira.
- **Tamanho:** curto vertical de 30 a 75 segundos. Cerca de 2,5 palavras por segundo.

## Lista pra conferir as fotos

- [ ] O rosto de quem fala aparece inteiro e nada passa na frente dele
- [ ] A legenda não cobre a boca (rosto na metade de cima da tela)
- [ ] Texto grande não cobre o rosto nem sai da tela
- [ ] Ninguém atravessa parede, chão ou outro boneco
- [ ] Dá pra entender a cena em meio segundo, sem som
- [ ] Duas cenas seguidas não têm o mesmo enquadramento

Tire também fotos do começo e do fim de algumas cenas: `./fazer.sh projetos/<nome> fotos 0.1,3.2,9.9`.

## Regras

- Personagens, histórias e nomes **originais**. Não copie personagem de filme, jogo ou de outro canal, e não use pessoa real nem a voz dela sem autorização.
- Vídeo com fato (ciência, história) precisa estar certo: confira antes de escrever.
- Não prometa visualizações nem dinheiro.
- Não rode nada que custe dinheiro. Tudo aqui é de graça; se a pessoa quiser vozes de um serviço pago, explique o custo antes.
- Precisa de um lugar, objeto, rosto ou som que não existe? Crie: lugares em `motor/cenarios.js`, bonecos em `motor/bonecos.js`, sons em `motor/som.py`. Dentro de `cenas.js`, `q.THREE` também deixa montar objetos só daquele vídeo.
- Cada quadro só pode depender do tempo: use `t`, `s`, `u` e `q.sorteio(numero)`, nunca `Math.random()` ou `Date.now()`.
