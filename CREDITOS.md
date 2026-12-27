# Créditos

O kit é livre (licença MIT, no arquivo `LICENSE`): pode usar, mudar e vender os vídeos que fizer com ele. Ele usa estas partes, cada uma com a sua licença:

| Parte | De quem é | Licença |
|---|---|---|
| [three.js](https://threejs.org) (o 3D) | autores do three.js | MIT |
| [puppeteer-core](https://pptr.dev) (tira as fotos dos quadros) | Google | Apache 2.0 |
| [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (as vozes) | hexgrad | Apache 2.0 |
| [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) (roda as vozes) | thewh1teagle | MIT |
| Fonte Montserrat | The Montserrat Project Authors | OFL 1.1 (`motor/fontes/OFL.txt`) |
| `motor/renderizar.cjs` | adaptado da skill reverse-engineer-video, de Bajanpunkw | MIT (abaixo) |

O three.js, o puppeteer, as vozes e o ffmpeg não vêm dentro deste repositório: o `preparar.sh` baixa cada um da página oficial. A música e os efeitos são criados na hora pelo `motor/som.py`, sem usar gravação de ninguém.

## Licença do renderizador original

```
MIT License

Copyright (c) 2026 Bajanpunkw

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
