#!/usr/bin/env bash
# Borra los tickets creados por las pruebas (reportante 'PRUEBA-E2E') de la base de DATABASE_URL.
# Uso: scripts/limpiar-pruebas.sh   (toma DATABASE_URL de .env.local si existe)
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -f .env.local ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env.local
  set +a
fi
: "${DATABASE_URL:?Define DATABASE_URL o crea .env.local}"
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -c "DELETE FROM tickets WHERE reportante = 'PRUEBA-E2E';"
