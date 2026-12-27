# Deu problema?

Quase sempre basta copiar o erro e mandar pro Claude: "deu isso aqui, arruma". Os mais comuns:

| O que aconteceu | O que fazer |
|---|---|
| Não acho **Code** no aplicativo do Claude | Atualize o aplicativo e confira se o seu plano é pago. Também dá pra usar [claude.ai/code](https://claude.ai/code) no navegador |
| O meu repositório não aparece na lista | Conecte o GitHub de novo e marque o repositório na tela de permissões |
| Não baixou as vozes ou o motor | A sessão precisa de acesso à internet. Peça: "vê se a rede do ambiente deixa baixar do github.com, npm e PyPI" |
| O vídeo parou no meio | Peça pra rodar de novo. Ele continua de onde parou |
| A voz falou uma palavra errada | "A voz falou errado a palavra X, arruma" (o Claude usa o `comoFalar`) |
| Sumiu o vídeo pronto | Ele não fica no GitHub. Peça pra fazer de novo: o roteiro e as cenas estão guardados |
| Acabou o limite do Claude | Espere o horário que ele mostra. O que já foi guardado não se perde |

## Usando no computador

Funciona em Linux e Mac com Node.js 18 ou mais novo, Python 3.10 ou mais novo e Google Chrome. No Windows, use o WSL. Depois é só `./preparar.sh` e `./fazer.sh projetos/exemplo-sorvete`.
