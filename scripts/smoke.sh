#!/usr/bin/env bash
# Prueba de humo contra $BASE_URL: health, config, auth, crear, listar, cambiar estado, foto, usuarios y sesión.
# Uso: BASE_URL=https://incidencias.vercel.app scripts/smoke.sh   (toma PANEL_KEY de .env.local)
set -uo pipefail
cd "$(dirname "$0")/.."
if [ -f .env.local ]; then
  set -a
  . ./.env.local
  set +a
fi
: "${BASE_URL:?Define BASE_URL}"
: "${PANEL_KEY:?Define PANEL_KEY}"
command -v jq >/dev/null || { echo "Falta jq"; exit 2; }

fallos=0
ok() { printf '  ok     %s\n' "$1"; }
fallo() { printf '  FALLO  %s\n' "$1"; fallos=$((fallos + 1)); }
espera() { if [ "$2" = "$3" ]; then ok "$1"; else fallo "$1 (esperaba '$2', llegó '$3')"; fi; }

# JPEG de 1x1 válido, 125 bytes.
FOTO='/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA='

pedir() { # método ruta [datos] -> imprime "status\ncuerpo"
  local metodo=$1 ruta=$2 datos=${3:-}
  if [ -n "$datos" ]; then
    curl -s -o /tmp/smoke_body -w '%{http_code}' -X "$metodo" "$BASE_URL$ruta" \
      -H 'Content-Type: application/json' -H "Authorization: Bearer $PANEL_KEY" -d "$datos"
  else
    curl -s -o /tmp/smoke_body -w '%{http_code}' -X "$metodo" "$BASE_URL$ruta" \
      -H "Authorization: Bearer $PANEL_KEY"
  fi
}

echo "Smoke contra $BASE_URL"

status=$(pedir GET /api/health)
espera "health responde 200" 200 "$status"
espera "health dice db ok" ok "$(jq -r .db /tmp/smoke_body)"

status=$(pedir GET /api/config)
espera "config responde 200" 200 "$status"
espera "config trae 5 categorías" 5 "$(jq '.categorias | length' /tmp/smoke_body)"

status=$(curl -s -o /tmp/smoke_body -w '%{http_code}' "$BASE_URL/api/tickets")
espera "listar sin clave da 401" 401 "$status"
espera "error sin clave tiene code" CLAVE_FALTANTE "$(jq -r .code /tmp/smoke_body)"

status=$(curl -s -o /tmp/smoke_body -w '%{http_code}' "$BASE_URL/api/tickets" -H 'Authorization: Bearer incorrecta-incorrecta')
espera "listar con clave mala da 401" 401 "$status"

status=$(pedir POST /api/tickets '{"categoria":"maquinaria","prioridad":"urgente","sucursal":"Chihuahua","descripcion":"Prueba de humo: la perforadora no arranca","reportante":"PRUEBA-E2E"}')
espera "crear ticket da 201" 201 "$status"
folio=$(jq -r .folio /tmp/smoke_body)
id=$(jq -r .id /tmp/smoke_body)
if [[ $folio =~ ^INC-[0-9]{4,}$ ]]; then ok "folio legible $folio"; else fallo "folio raro '$folio'"; fi
espera "responsable asignado" "Jefe de Taller" "$(jq -r .responsable /tmp/smoke_body)"

status=$(pedir POST /api/tickets '{"categoria":"maquinaria","prioridad":"alta","sucursal":"Chihuahua","descripcion":"corta","reportante":"PRUEBA-E2E"}')
espera "descripción corta da 400" 400 "$status"
espera "code DESCRIPCION_CORTA" DESCRIPCION_CORTA "$(jq -r .code /tmp/smoke_body)"

status=$(pedir POST /api/tickets "{\"categoria\":\"pedidos\",\"prioridad\":\"baja\",\"sucursal\":\"Hermosillo\",\"descripcion\":\"Prueba de humo con foto adjunta\",\"reportante\":\"PRUEBA-E2E\",\"foto_base64\":\"$FOTO\"}")
espera "crear ticket con foto da 201" 201 "$status"
id_foto=$(jq -r .id /tmp/smoke_body)

status=$(pedir GET "/api/tickets?estado=abierto")
espera "listar con clave da 200" 200 "$status"
espera "la lista incluye el folio" true "$(jq --arg f "$folio" '[.tickets[].folio] | index($f) != null' /tmp/smoke_body)"
espera "conteos tiene abiertos" true "$(jq '.conteos.abierto >= 2' /tmp/smoke_body)"
espera "el ticket con foto dice tiene_foto" true "$(jq --arg id "$id_foto" '.tickets[] | select(.id == $id) | .tiene_foto' /tmp/smoke_body)"

status=$(pedir PATCH "/api/tickets/$id" '{"estado":"en_proceso"}')
espera "cambiar estado da 200" 200 "$status"
espera "estado quedó en_proceso" en_proceso "$(jq -r .estado /tmp/smoke_body)"

status=$(pedir PATCH "/api/tickets/$id" '{"estado":"volando"}')
espera "estado inválido da 400" 400 "$status"

status=$(pedir PATCH "/api/tickets/00000000-0000-0000-0000-000000000000" '{"estado":"resuelto"}')
espera "ticket inexistente da 404" 404 "$status"

tipo=$(curl -s -o /dev/null -w '%{content_type}' "$BASE_URL/api/tickets/$id_foto/foto")
espera "la foto vuelve como image/jpeg" image/jpeg "$tipo"
status=$(curl -s -o /dev/null -w '%{http_code}' "$BASE_URL/api/tickets/$id/foto")
espera "ticket sin foto da 404" 404 "$status"

status=$(curl -s -o /tmp/smoke_body -w '%{http_code}' "$BASE_URL/api/no-existe")
espera "ruta desconocida da 404 JSON" 404 "$status"
espera "el 404 trae code" NO_ENCONTRADO "$(jq -r .code /tmp/smoke_body)"

# Usuarios y sesiones. El correo es único por corrida; limpiar-pruebas.sh borra los @e2e.local.
email="prueba-$(date +%s)@e2e.local"
alta="{\"nombre\":\"PRUEBA-E2E\",\"email\":\"$email\",\"password\":\"clave-de-prueba\"}"
status=$(curl -s -o /tmp/smoke_body -w '%{http_code}' -X POST "$BASE_URL/api/usuarios" -H 'Content-Type: application/json' -d "$alta")
espera "crear usuario da 201" 201 "$status"
token=$(jq -r .token /tmp/smoke_body)
if [[ $token =~ ^[0-9a-f]{64}$ ]]; then ok "token de sesión de 64 hex"; else fallo "token raro '$token'"; fi
espera "el usuario vuelve con su email" "$email" "$(jq -r .usuario.email /tmp/smoke_body)"
espera "el usuario no expone el hash" null "$(jq -r '.usuario.password_hash' /tmp/smoke_body)"

status=$(curl -s -o /tmp/smoke_body -w '%{http_code}' -X POST "$BASE_URL/api/usuarios" -H 'Content-Type: application/json' -d "$alta")
espera "repetir el correo da 409" 409 "$status"
espera "code EMAIL_EN_USO" EMAIL_EN_USO "$(jq -r .code /tmp/smoke_body)"

status=$(curl -s -o /tmp/smoke_body -w '%{http_code}' -X POST "$BASE_URL/api/sesion" -H 'Content-Type: application/json' -d "{\"email\":\"$email\",\"password\":\"otra-clave-mala\"}")
espera "sesión con password mala da 401" 401 "$status"
espera "code CREDENCIALES_INVALIDAS" CREDENCIALES_INVALIDAS "$(jq -r .code /tmp/smoke_body)"

status=$(curl -s -o /tmp/smoke_body -w '%{http_code}' -X POST "$BASE_URL/api/sesion" -H 'Content-Type: application/json' -d "{\"email\":\"$email\",\"password\":\"clave-de-prueba\"}")
espera "sesión con password buena da 200" 200 "$status"

status=$(curl -s -o /tmp/smoke_body -w '%{http_code}' "$BASE_URL/api/sesion" -H "Authorization: Bearer $token")
espera "GET sesión con token da 200" 200 "$status"
espera "la sesión es del usuario creado" "$email" "$(jq -r .email /tmp/smoke_body)"

status=$(pedir GET /api/sesion)
espera "GET sesión con PANEL_KEY da 200" 200 "$status"
espera "la PANEL_KEY se presenta como panel" panel "$(jq -r .id /tmp/smoke_body)"

status=$(curl -s -o /tmp/smoke_body -w '%{http_code}' "$BASE_URL/api/tickets" -H "Authorization: Bearer $token")
espera "listar tickets con token de usuario da 200" 200 "$status"

echo
if [ "$fallos" -eq 0 ]; then
  echo "Todo verde."
else
  echo "$fallos prueba(s) fallaron."
  exit 1
fi
