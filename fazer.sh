#!/usr/bin/env bash
# ./fazer.sh projetos/meu-video voz     -> grava as falas e mede o tempo
# ./fazer.sh projetos/meu-video fotos   -> uma foto de cada cena, pra conferir rápido
# ./fazer.sh projetos/meu-video fotos 3,7.5  -> fotos desses segundos
# ./fazer.sh projetos/meu-video som     -> música e efeitos
# ./fazer.sh projetos/meu-video         -> faz tudo e entrega projetos/meu-video/saida/video-final.mp4
set -e; cd "$(dirname "$0")"; P="${1%/}"; PY=.venv/bin/python
[ -f "$P/roteiro.json" ] || { echo "Uso: ./fazer.sh projetos/nome-do-video [voz|fotos|som]"; echo "Vídeos que existem: $(ls projetos | tr '\n' ' ')"; exit 1; }
[ -d node_modules/three ] && [ -s motor/modelos/voices-v1.0.bin ] && [ -x $PY ] || ./preparar.sh
case "$2" in
  voz) $PY motor/voz.py "$P" ;;
  som) $PY motor/som.py "$P" ;;
  fotos) [ -f "$P/audio/tempo.json" ] || $PY motor/voz.py "$P"; node motor/renderizar.cjs "$P" fotos $3 ;;
  "") $PY motor/voz.py "$P"; $PY motor/som.py "$P"; node motor/renderizar.cjs "$P" video
      ffmpeg -v error -y -i "$P/saida/video-mudo.mp4" -i "$P/audio/final.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart "$P/saida/video-final.mp4"; rm "$P/saida/video-mudo.mp4"
      echo "Pronto: $P/saida/video-final.mp4 ($(du -h "$P/saida/video-final.mp4" | cut -f1))" ;;
  *) echo "Não conheço \"$2\". Use voz, fotos, som, ou nada pra fazer o vídeo inteiro."; exit 1 ;;
esac
