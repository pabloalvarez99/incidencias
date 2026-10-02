#!/usr/bin/env bash
# Crea (o reutiliza) el servidor Postgres de Incidencias en Hetzner Cloud con hcloud.
# Idempotente: si el servidor ya existe no toca nada. Guarda DATABASE_URL en .env.local y en Vercel.
set -euo pipefail
cd "$(dirname "$0")/.."

NOMBRE=${NOMBRE:-incidencias-db}
UBICACION=${UBICACION:-ash}
TIPO=${TIPO:-cpx11}
IMAGEN=${IMAGEN:-debian-12}
LLAVE_PUB=${LLAVE_PUB:-$HOME/.ssh/id_ed25519.pub}

if ! hcloud context active >/dev/null 2>&1; then
  echo "Falta un contexto de hcloud. Corre: hcloud context create incidencias"
  exit 1
fi

if hcloud server describe "$NOMBRE" >/dev/null 2>&1; then
  echo "El servidor $NOMBRE ya existe. IP: $(hcloud server ip "$NOMBRE")"
  if grep -q '^DATABASE_URL=' .env.local 2>/dev/null; then
    echo "DATABASE_URL ya está en .env.local. Nada que hacer."
    exit 0
  fi
  echo "No encuentro DATABASE_URL en .env.local. Recupérala con: vercel env pull .env.local"
  exit 1
fi

hcloud ssh-key describe incidencias >/dev/null 2>&1 \
  || hcloud ssh-key create --name incidencias --public-key-from-file "$LLAVE_PUB"

if ! hcloud firewall describe incidencias-db >/dev/null 2>&1; then
  hcloud firewall create --name incidencias-db
  hcloud firewall add-rule incidencias-db --direction in --protocol tcp --port 22 \
    --source-ips 0.0.0.0/0 --source-ips ::/0
  hcloud firewall add-rule incidencias-db --direction in --protocol tcp --port 5432 \
    --source-ips 0.0.0.0/0 --source-ips ::/0
fi

CLAVE=$(openssl rand -base64 48 | tr -d '/+=\n' | cut -c1-40)
USERDATA=$(mktemp)
trap 'rm -f "$USERDATA"' EXIT
sed "s|__CLAVE__|$CLAVE|g" scripts/cloud-init-postgres.yaml > "$USERDATA"

hcloud server create --name "$NOMBRE" --type "$TIPO" --image "$IMAGEN" --location "$UBICACION" \
  --ssh-key incidencias --firewall incidencias-db --user-data-from-file "$USERDATA" \
  --label app=incidencias
hcloud server enable-backup "$NOMBRE"

IP=$(hcloud server ip "$NOMBRE")
URL="postgres://incidencias:$CLAVE@$IP:5432/incidencias?sslmode=require"

touch .env.local
grep -v '^DATABASE_URL=' .env.local > .env.local.tmp || true
mv .env.local.tmp .env.local
echo "DATABASE_URL=$URL" >> .env.local

for entorno in production preview development; do
  printf '%s' "$URL" | vercel env add DATABASE_URL "$entorno" --force >/dev/null
done

echo "Servidor $NOMBRE listo en $IP. Postgres tarda de 1 a 3 minutos en aceptar conexiones."
echo "Después corre: scripts/migrate.sh"
