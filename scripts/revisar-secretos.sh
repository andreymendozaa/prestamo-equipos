#!/usr/bin/env sh
# Busca secretos y archivos .env en lo que está en Git (no en la carpeta): es lo que se va a publicar.
#   revisar-secretos.sh               lo versionado y lo preparado para el commit
#   revisar-secretos.sh --historial   además, los cambios de cada commit (lo usa el pipeline)
# Límites:
#   - En el código solo ve claves con formato conocido. "password: valor" se busca en YAML, JSON, .properties y
#     .env.example, sin contar contrato/ ni package*.json. No ve valores que empiezan por / _ o [.
#   - No lee archivos UTF-16, y el historial es el de la rama actual.
set -eu
cd "$(git rev-parse --show-toplevel)"

lista=$(mktemp)
trap 'rm -f "$lista"' EXIT
git -c core.quotepath=off ls-files > "$lista"
if [ "${1:-}" = "--historial" ]; then
  if [ "$(git rev-parse --is-shallow-repository)" = true ]; then echo 'BLOQUEADO: la copia no trae todo el historial.'; exit 1; fi
  git -c core.quotepath=off log -m --format= --name-only >> "$lista"
fi

if sort -u "$lista" | grep -E '(^|/)[^/]*\.env(\.[^/]+)?$' | grep -Ev '\.env\.(example|sample|template)$'; then
  echo 'BLOQUEADO: hay un archivo .env en Git.'
  exit 1
fi

alta='-----BEGIN [A-Z ]*PRIVATE KEY-----|(AKIA|ASIA)[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{40}|glpat-[A-Za-z0-9_-]{20}|AIza[0-9A-Za-z_-]{35}|GOCSPX-[A-Za-z0-9_-]{20}|xox[abprs]-[A-Za-z0-9-]{10}|[sr]k_live_[A-Za-z0-9]{16}|sk-(ant-|proj-)?[A-Za-z0-9_-]{20}|eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}|[a-z]+://[A-Za-z0-9_.-]+:[^][@/[:space:]$<{}"'"'"'`]{4,}@'
asignado='(^|[{,])[[:space:]]*(-[[:space:]]+)?(export[[:space:]]+)?["'"'"']?[A-Z0-9_]*(PASSWORD|PASS|CLAVE|SECRET|TOKEN|API_KEY)[A-Z0-9_]*["'"'"']?[[:space:]]*[:=][[:space:]]*["'"'"']?[^][:space:]"'"'"'$<{}/_[]'

fallo=0
# git grep: 0 = encontró, 1 = nada, más de 1 = error. Un error también detiene.
buscar() {
  mensaje=$1; shift
  codigo=0; hallados=$(git -c core.quotepath=off grep --cached -lE "$@") || codigo=$?
  case "$codigo" in
    0) echo "BLOQUEADO: $mensaje en:"; echo "$hallados"; fallo=1 ;;
    1) ;;
    *) echo "BLOQUEADO: no se pudo revisar ($mensaje)."; fallo=1 ;;
  esac
}
buscar 'posible secreto' -e "$alta"
# El contrato queda fuera de esta búsqueda: sus campos "clave" y "csrfToken" describen datos, no los contienen.
set -- "${1:-}" '*.env.example' '*.yml' '*.yaml' '*.properties' '*.json' ':!*package*.json' ':!contrato/'
modo=$1; shift
buscar 'valor de credencial escrito (usa __GENERAR__ o ${VARIABLE})' -i -e "$asignado" -- "$@"

if [ "$modo" = "--historial" ]; then
  commits=$(git log -m --format='%h %s' -G"$alta"; git log -m -i --format='%h %s' -G"$asignado" -- "$@")
  if [ -n "$commits" ]; then echo 'BLOQUEADO: posible secreto en estos commits:'; echo "$commits"; fallo=1; fi
fi
exit "$fallo"
