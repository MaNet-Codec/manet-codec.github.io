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
# -fexceptions : sans cette option, les try/catch C++ ne fonctionnent pas en WebAssembly
# (Eldoria lève une exception quand une construction est impossible, puis l'attrape).
WEB_FLAGS=(-O2 -fexceptions -sASYNCIFY -sALLOW_MEMORY_GROWTH=1 -sSTACK_SIZE=8MB --shell-file "$HERE/shell.html")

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
# Comportement de la version web de Grapic utilisée en TP :
#  - une touche maintenue reste « appuyée » (indispensable pour piloter le vaisseau) ;
t, n = re.subn(r'return \(g\.keyHasBeenPressed\(key\)\);[^\n]*',
               'int r = g.keyHasBeenPressed(key); return r || SDL_GetKeyboardState(NULL)[SDL_GetScancodeFromKey(key)];', t, count=1)
assert n == 1, "isKeyPressed introuvable"
#  - un menu ne renvoie un choix qu'au moment du clic (sinon le jeu démarre seul et Échap ne ramène pas au menu).
t, n = re.subn(r'\bint m_select;', 'mutable int m_select;', t, count=1)
assert n == 1, "Menu::m_select introuvable"
open(h, 'w').write(t)
c = open(p).read()
c, n1 = re.subn(r'Menu::Menu\(\) : m_select\(0\)', 'Menu::Menu() : m_select(-1)', c, count=1)
c, n2 = re.subn(r'int Menu::select\(\) const\s*\{\s*return m_select;\s*\}',
                'int Menu::select() const\n{\n    int s = m_select;\n    m_select = -1;\n    return s;\n}', c, count=1)
assert n1 == 1 and n2 == 1, "Menu introuvable"
open(p, 'w').write(c)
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
