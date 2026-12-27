#!/usr/bin/env bash
# Instala tudo o que o kit usa. Só precisa rodar uma vez (o Claude roda sozinho).
set -e; cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Falta o Node.js: https://nodejs.org"; exit 1; }; command -v python3 >/dev/null || { echo "Falta o Python 3: https://python.org"; exit 1; }
command -v ffmpeg >/dev/null || { echo "Instalando o ffmpeg..."; if command -v apt-get >/dev/null; then (apt-get install -y -qq ffmpeg || (apt-get update -qq && apt-get install -y -qq ffmpeg)) >/dev/null; elif command -v brew >/dev/null; then brew install ffmpeg; else echo "Instale o ffmpeg: https://ffmpeg.org"; exit 1; fi; }
[ -d node_modules/three ] || { echo "Baixando o motor 3D..."; npm install --silent --no-fund --no-audit; }
[ -x .venv/bin/python ] || python3 -m venv .venv
.venv/bin/python -c "import kokoro_onnx" 2>/dev/null || { echo "Baixando o motor de voz..."; .venv/bin/pip install -q --disable-pip-version-check -r motor/requisitos.txt; }
mkdir -p motor/modelos; for f in kokoro-v1.0.int8.onnx voices-v1.0.bin; do [ -s "motor/modelos/$f" ] || { echo "Baixando as vozes ($f)..."; curl -fsSL --retry 3 -o "motor/modelos/$f.tmp" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f" && mv "motor/modelos/$f.tmp" "motor/modelos/$f"; }; done
echo "Tudo pronto!"
