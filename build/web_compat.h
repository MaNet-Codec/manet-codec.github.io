// Compatibilité : la version web de Grapic utilisée en TP accepte un nom de touche
// sous forme de texte (ex. isKeyPressed("Escape")) ; la version standard non.
#pragma once
#include "Grapic.h"
namespace grapic {
inline int isKeyPressed(const char* name) { return isKeyPressed((int)SDL_GetKeyFromName(name)); }
}
