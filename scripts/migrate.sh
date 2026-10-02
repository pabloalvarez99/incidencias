#!/usr/bin/env bash
# Aplica migrations/*.sql a la base de DATABASE_URL. Corre desde tu máquina, nunca desde Vercel.
# Uso: scripts/migrate.sh   (toma DATABASE_URL de .env.local si existe)
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -f .env.local ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env.local
  set +a
fi
: "${DATABASE_URL:?Define DATABASE_URL o crea .env.local}"
exec sqlx migrate run --source migrations
