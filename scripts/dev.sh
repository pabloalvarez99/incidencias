#!/usr/bin/env bash
# Levanta la API en local (127.0.0.1:3001) con las variables de .env.local.
# El frontend se levanta aparte con `npm run dev` dentro de web/ y reenvía /api a este puerto.
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -f .env.local ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env.local
  set +a
fi
exec cargo run --example local
