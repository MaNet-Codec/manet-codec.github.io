#!/usr/bin/env bash
# Compile SpaceWar et Eldoria en WebAssembly (Emscripten) pour les jouer dans le navigateur.
# Usage : build/build.sh <dossier SpaceWar> <dossier Eldoria> <dossier Grapic> <dossier de sortie>
set -euo pipefail

SPACEWAR=$1
ELDORIA=$2
GRAPIC=$3
OUT=$4
HERE=$(cd "$(dirname "$0")" && pwd)

SDL_FLAGS=(-sUSE_SDL=2 -sUSE_SDL_IMAGE=2 '-sSDL2_IMAGE_FORMATS=["png","jpg","svg"]' -sUSE_SDL_TTF=2)
WEB_FLAGS=(-O2 -sASYNCIFY -sALLOW_MEMORY_GROWTH=1 -sSTACK_SIZE=8MB --shell-file "$HERE/shell.html")

# ---------- SpaceWar (Grapic) ----------
TMP=$(mktemp -d)
cp "$GRAPIC/src/Grapic.h" "$GRAPIC/src/Grapic.cpp" "$TMP/"
# Dans le navigateur, la boucle principale doit rendre la main à chaque image :
# on ajoute un emscripten_sleep(0) juste après l'affichage (copie locale de Grapic uniquement).
python3 - "$TMP/Grapic.cpp" <<'PY'
import sys, re
p = sys.argv[1]
s = open(p).read()
s = "#ifdef __EMSCRIPTEN__\n#include <emscripten.h>\n#endif\n" + s
s, n = re.subn(r'(bool Grapic::display\(\)\s*\{[^}]*?SDL_RenderPresent\(m_renderer\);)',
               r'\1\n#ifdef __EMSCRIPTEN__\n    emscripten_sleep(0);\n#endif', s, count=1)
assert n == 1, "Grapic::display introuvable"
# Dans le navigateur, Échap et Q ne doivent pas fermer le jeu (Échap sert de touche menu, Q au joueur 2).
s, n = re.subn(r'if \(\(event\.key\.keysym\.sym == SDLK_ESCAPE\) \|\| \(event\.key\.keysym\.sym == SDLK_q && press_q_quit\)\)',
               'if (false)', s, count=1)
assert n == 1, "gestion de la touche Echap introuvable"
open(p, 'w').write(s)
# Correction : la variable flag de winInit n'est pas initialisée hors plein écran.
h = p.replace('Grapic.cpp', 'Grapic.h')
t = open(h).read()
t, n = re.subn(r'SDL_WindowFlags flag;', 'SDL_WindowFlags flag = (SDL_WindowFlags)0;', t, count=1)
assert n == 1, "winInit introuvable"
open(h, 'w').write(t)
PY

mkdir -p "$OUT/spacewar"
em++ -std=c++17 -I"$TMP" -include "$HERE/web_compat.h" \
    "$SPACEWAR/src/main.cpp" "$TMP/Grapic.cpp" \
    "${SDL_FLAGS[@]}" "${WEB_FLAGS[@]}" \
    --preload-file "$GRAPIC/data/ttf/Roboto-Regular.ttf@data/ttf/Roboto-Regular.ttf" \
    -o "$OUT/spacewar/index.html"
sed -i 's|<title>Jouer — |<title>SpaceWar — |' "$OUT/spacewar/index.html"

# ---------- Eldoria (SDL2) ----------
mkdir -p "$OUT/eldoria"
EL_SRC=$(find "$ELDORIA/src" -name '*.cpp' -not -path '*/test/*')
# La police Arial (propriétaire) est remplacée par Roboto (licence libre), au même chemin virtuel.
em++ -std=c++17 \
    -I"$ELDORIA/src" -I"$ELDORIA/src/model" -I"$ELDORIA/src/model/types" \
    -I"$ELDORIA/src/controller" -I"$ELDORIA/src/view" \
    $EL_SRC \
    "${SDL_FLAGS[@]}" "${WEB_FLAGS[@]}" \
    --preload-file "$ELDORIA/src/assets@src/assets" --exclude-file '*.TTF' \
    --preload-file "$GRAPIC/data/ttf/Roboto-Regular.ttf@src/assets/arial.TTF" \
    -o "$OUT/eldoria/index.html"
sed -i 's|<title>Jouer — |<title>Eldoria — |' "$OUT/eldoria/index.html"

ls -la "$OUT"/*
