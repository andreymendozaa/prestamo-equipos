#!/usr/bin/env sh
# Busca secretos y archivos .env. Lo usan el hook de commit y el pipeline.
#   revisar-secretos.sh --preparados   solo lo que entra en el commit
#   revisar-secretos.sh                todo lo versionado
set -eu
cd "$(git rev-parse --show-toplevel)"

lista=$(mktemp)
trap 'rm -f "$lista"' EXIT
if [ "${1:-}" = "--preparados" ]; then
  git diff --cached --name-only -z --diff-filter=ACMR > "$lista"
else
  git ls-files -z > "$lista"
fi
[ -s "$lista" ] || exit 0

if tr '\0' '\n' < "$lista" | grep -E '(^|/)\.env(\.[A-Za-z0-9_-]+)?$' | grep -Ev '\.env\.(example|sample|template)$'; then
  echo 'BLOQUEADO: hay un archivo .env en Git.'
  exit 1
fi

alta='-----BEGIN [A-Z ]*PRIVATE KEY-----|(AKIA|ASIA)[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{40}|glpat-[A-Za-z0-9_-]{20}|AIza[0-9A-Za-z_-]{35}|GOCSPX-[A-Za-z0-9_-]{20}|xox[abprs]-[A-Za-z0-9-]{10}|[sr]k_live_[A-Za-z0-9]{16}|sk-(ant-|proj-)?[A-Za-z0-9_-]{20}|eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}'
asignado='^[[:space:]]*(export[[:space:]]+)?[A-Z][A-Z0-9_]*(PASSWORD|SECRET|TOKEN|API_KEY)[A-Z0-9_]*[[:space:]]*[:=][[:space:]]*[^[:space:]$<{_]'

# Se busca en lo preparado en Git, no en la carpeta: es lo que se va a publicar.
fallo=0
hallados=$(xargs -0 git grep --cached -lE -e "$alta" -- < "$lista" || true)
if [ -n "$hallados" ]; then echo "BLOQUEADO: posible secreto en $hallados"; fallo=1; fi

config=$(tr '\0' '\n' < "$lista" | grep -E '(\.env\.example|\.ya?ml|\.properties)$' | tr '\n' '\0' | xargs -0 -r git grep --cached -lE -e "$asignado" -- || true)
if [ -n "$config" ]; then echo "BLOQUEADO: valor de credencial escrito en $config (usa __GENERAR__ o \${VARIABLE})"; fallo=1; fi
exit "$fallo"
