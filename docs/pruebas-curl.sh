#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../backend"
# Lee las credenciales locales sin imprimirlas.
set -a
source .env
set +a
base="http://127.0.0.1:${PORT:-3000}"
payload=$(node -e 'process.stdout.write(JSON.stringify({usuario:process.env.ADMIN_USER,password:process.env.ADMIN_PASSWORD}))')
token=$(curl --noproxy '*' -fsS -H 'Content-Type: application/json' -d "$payload" "$base/auth/login" | node -pe 'JSON.parse(require("fs").readFileSync(0,"utf8")).token')
auth="Authorization: Bearer $token"
echo 'GET /health'
curl --noproxy '*' -fsS -i "$base/health"; echo
echo 'POST /rescates'
tmp=$(mktemp); trap 'rm -f "$tmp"' EXIT
curl --noproxy '*' -fsS -D - -o "$tmp" -H "$auth" -H 'Content-Type: application/json' -d '{"titulo":"Cachorro encontrado en Puyo","descripcion":"Ejemplo ficticio para verificar la API.","categoria":"Perro","urgencia":"Alta","estado":"Rescatado"}' "$base/rescates"
cat "$tmp"; echo
id=$(node -pe 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).id' "$tmp")
for route in /rescates /rescates/$id; do
  echo "GET $route"; curl --noproxy '*' -fsS -i -H "$auth" "$base$route"; echo
done
echo "PUT /rescates/$id"
curl --noproxy '*' -fsS -i -X PUT -H "$auth" -H 'Content-Type: application/json' -d '{"estado":"En Tratamiento"}' "$base/rescates/$id"; echo
echo "DELETE /rescates/$id"
curl --noproxy '*' -fsS -i -X DELETE -H "$auth" "$base/rescates/$id"; echo
echo "GET /rescates/$id (debe devolver 404)"
curl --noproxy '*' -sS -i -H "$auth" "$base/rescates/$id"; echo
curl --noproxy '*' -fsS -X POST -H "$auth" "$base/auth/logout"; echo
