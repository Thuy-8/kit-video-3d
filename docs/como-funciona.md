# Como funciona por dentro

Um vídeo é uma pasta em `projetos/` com dois arquivos: `roteiro.json` (quem fala o quê) e `cenas.js` (o que aparece). O resto o kit faz.

## roteiro.json

```json
{
  "titulo": "E se chovesse sorvete?",
  "formato": "vertical",
  "personagens": {
    "narrador": { "voz": "homem", "rapidez": 1.12, "cor": "#ffe93a" },
    "zeca": { "voz": "mulher", "tom": 1.16, "cor": "#8fe3ff", "boneco": { "cabelo": "curto", "acessorio": "bone" } }
  },
  "falas": [{ "id": "a1", "quem": "narrador", "texto": "Tá chovendo sorvete!", "pausa": 0.2 }],
  "musica": [{ "em": 0, "estilo": "alegre" }],
  "efeitos": [{ "em": "a1", "palavra": 1, "som": "batida" }]
}
```

| Campo | O que é |
|---|---|
| `formato` | `vertical` (1080x1920) ou `horizontal` (1920x1080) |
| `voz` | `mulher`, `homem` ou `homem2` |
| `tom` | 1 é normal, 1.15 fica voz de criança, 0.9 fica mais grossa |
| `rapidez` | 1 é normal, 1.12 é o ritmo de vídeo curto |
| `cor` | cor da palavra falada na legenda |
| `boneco` | só pra quem aparece no vídeo. O nome precisa ser uma palavra só, sem acento |
| `comoFalar` | se a voz errar uma palavra, escreva aqui a frase do jeito que se fala. A legenda continua usando `texto` |
| `pausa` | silêncio depois da fala, em segundos |

**Boneco:** `pele`, `corCabelo`, `camisa`, `calca`, `saia`, `sapato`, `olhos`, `corAcessorio` (cores), `tamanho` (1 é normal), `cabelo` (`curto`, `longo`, `cachos`, `coque`, `moicano`, `careca`) e `acessorio` (`bone`, `oculos`, `laco`, `coroa`, `cachecol`, ou uma lista com mais de um).

**Músicas:** `alegre`, `curiosa`, `magica`, `triste`, `tensa`, `corrida`, `silencio`.

**Efeitos:** `batida`, `pop`, `brilho`, `queda`, `subida`, `susto`, `vento`, `agua`, `tremor`, `moeda`, `coracao`.

**Usar outra voz:** coloque o áudio em `projetos/<video>/minhas-vozes/<id da fala>.mp3` e rode `voz` de novo. O kit ajusta o volume, a boca e a legenda sozinho.

## cenas.js

```js
export default q => [
  { em: 'a1', palavra: 2, desenhar: ({ s, u, t, desde }) => {
    q.cenario('cidade', 'dia');
    q.zeca.em(0, 0, 10).cara('alegre').bracos('comemorar');
    q.camera({ de: [.5, 2, 6], para: [0, 2.4, 0], zoom: 54 });
  } },
];
```

- `em` é a fala que começa a cena (ou `0`, pro começo do vídeo) e `palavra` é qual palavra dela, contando do zero.
- `s` são os segundos desde o começo da cena, `u` vai de 0 a 1 durante a cena, `t` é o tempo do vídeo e `desde('a1', 3)` diz há quantos segundos aquela palavra foi dita.
- Cada cena desenha tudo de novo: o que você não chamar não aparece.
- **Medidas:** um boneco tem uns 3,2 de altura, com o rosto perto de 2,5. `x` é pro lado, `y` é pra cima, `z` é pra perto da câmera.

### Bonecos

| Comando | O que faz |
|---|---|
| `q.zeca.em(x, z, giro, y)` | aparece no lugar. Giro 0 é de frente, 180 é de costas |
| `.cara('feliz')` | `feliz`, `alegre`, `serio`, `triste`, `medo`, `grito`, `bravo`, `surpreso`. A boca mexe sozinha |
| `.bracos('explicar')` | `comemorar`, `desespero`, `apontar`, `apontarCima`, `cabeca`, `explicar`, `tchau`, `cintura`, `segurar` |
| `.olhar(lado, cima)` | vira a cabeça, em graus |
| `.andar()` `.correr()` `.pular(altura)` `.sentar()` `.tremer()` | movimentos no lugar. Pra sair do lugar, mude o `x` ou o `z` com o tempo |

Chame sempre `.em()` primeiro.

### Lugar, luz e coisas

| Comando | Opções |
|---|---|
| `q.cenario(lugar, luz)` | lugares: `cidade`, `campo`, `quarto`, `palco`, `espaco`. Luzes: `dia`, `tarde`, `noite`, `tempestade`, `magico`, `perigo`, `interior`, `quartoNoite`, `espaco`, `palco`. Pra passar de uma luz pra outra: `{ misturar: 'noite', quanto: u }` |
| `q.chover(coisa, { quantos, rapidez, tamanho, x, z })` | `gota`, `neve`, `confete`, `sorvete`, `moeda`, `pedra`, `estrela` |
| `q.inundar(altura, { cor, onda })` | água, lava, sorvete... |
| `q.bola(tipo, x, y, z, raio, { brilho })` | `lua`, `terra`, `sol`, `planeta`, `sorvete`, `meteoro` |
| `q.brilho(x, y, z, tamanho, cor, forca)` | luz macia em volta de algo |
| `q.luz(0, x, y, z, forca, cor)` | lâmpada. Até 3 por cena: 0, 1 e 2 |

### Câmera e texto

| Comando | O que faz |
|---|---|
| `q.camera({ de, para, zoom, inclinar })` | onde a câmera está e pra onde olha. Zoom menor chega mais perto |
| `q.tremer(forca)` | treme a câmera. Chame antes de `q.camera` |
| `q.texto('ISSO\nAQUI', { tamanho, altura, k })` | texto grande. `altura` vai de 0 (topo) a 1 |
| `q.contador('DIA 2')` | texto fixo no alto |
| `q.etiqueta('LUA', x, y, z, { cor, k })` | plaquinha presa num ponto do cenário |
| `q.seta([x,y,z], [x,y,z], { cor, grossura })` | seta 3D |
| `q.clarao(forca)` `q.pintar(cor, forca)` `q.semLegenda()` | clarão, cor por cima de tudo, esconder a legenda |

**Pra animar:** `q.entre(a, b, k)` vai de um valor a outro, `q.suave(k)` e `q.freia(k)` deixam o movimento natural e `q.mola(s, atraso)` faz aparecer com um pulinho.

## Comandos

```bash
./preparar.sh                              # instala tudo (uma vez só)
./fazer.sh projetos/meu-video voz          # grava as falas
./fazer.sh projetos/meu-video fotos        # uma foto de cada cena
./fazer.sh projetos/meu-video fotos 3,7.5  # fotos desses segundos
./fazer.sh projetos/meu-video              # o vídeo inteiro
```
