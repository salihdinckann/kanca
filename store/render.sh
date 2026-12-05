#!/usr/bin/env bash
# Renders the Chrome Web Store images from assets.html and the extension icons
# from icon.html with headless Edge (or Chrome). Icons need Python + Pillow.
# Usage, from the repo root: bash store/render.sh
set -euo pipefail
cd "$(dirname "$0")"

BROWSER="${BROWSER:-/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe}"
PAGE="file:///$(pwd -W 2>/dev/null || pwd)/assets.html"
mkdir -p out
PROFILE="$(mktemp -d)"  # own profile, so it works while the browser is open

shot() { # name width height [url]; EXTRA adds browser flags
  "$BROWSER" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --user-data-dir="$PROFILE" ${EXTRA:-} --force-device-scale-factor=1 --virtual-time-budget=6000 \
    --window-size="$2,$3" --screenshot="$(pwd -W 2>/dev/null || pwd)/out/$1.png" "${4:-$PAGE#$1}" 2>/dev/null
}

shot shot1 1280 800
shot shot2 1280 800
shot shot3 1280 800
shot shot4 1280 800
shot tile 440 280
shot marquee 1400 560
EXTRA=--default-background-color=00000000 shot icon512 512 512 "file:///$(pwd -W 2>/dev/null || pwd)/icon.html"
python -c "
from PIL import Image
im = Image.open('out/icon512.png').convert('RGBA')
for n in (16, 32, 48, 128):
    im.resize((n, n), Image.LANCZOS).save(f'../extension/icons/{n}.png', optimize=True)
"
rm -f out/icon512.png
ls -la out ../extension/icons
