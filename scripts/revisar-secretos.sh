#!/usr/bin/env sh
# Busca secretos y archivos .env. Lo usan el hook de commit y el pipeline.
#   revisar-secretos.sh --preparados   solo lo que entra en el commit
#   revisar-secretos.sh                todo lo versionado
set -eu
cd "$(git rev-parse --show-toplevel)"

lista=$(mktemp)
trap 'rm -f "$lista"' EXIT
if [ "${1:-}" = "--preparados" ]; then
  git -c core.quotepath=off diff --cached --name-only --diff-filter=ACMR > "$lista"
else
  git -c core.quotepath=off ls-files > "$lista"
fi
[ -s "$lista" ] || exit 0

if grep -E '(^|/)\.env(\.[A-Za-z0-9_-]+)?$' "$lista" | grep -Ev '\.env\.(example|sample|template)$'; then
  echo 'BLOQUEADO: hay un archivo .env en Git.'
  exit 1
fi

alta='-----BEGIN [A-Z ]*PRIVATE KEY-----|(AKIA|ASIA)[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{40}|glpat-[A-Za-z0-9_-]{20}|AIza[0-9A-Za-z_-]{35}|GOCSPX-[A-Za-z0-9_-]{20}|xox[abprs]-[A-Za-z0-9-]{10}|[sr]k_live_[A-Za-z0-9]{16}|sk-(ant-|proj-)?[A-Za-z0-9_-]{20}|eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}'
asignado='^[[:space:]]*(export[[:space:]]+)?[A-Z][A-Z0-9_]*(PASSWORD|SECRET|TOKEN|API_KEY)[A-Z0-9_]*[[:space:]]*[:=][[:space:]]*[^[:space:]$<{_]'

fallo=0
while IFS= read -r f; do
  if git show ":$f" 2>/dev/null | grep -Eq -e "$alta"; then
    echo "BLOQUEADO: posible secreto en $f"; fallo=1
  fi
  case "$f" in
    *.env.example|*.yml|*.yaml|*.properties)
      if git show ":$f" | grep -Eq -e "$asignado"; then
        echo "BLOQUEADO: valor de credencial escrito en $f (usa __GENERAR__ o \${VARIABLE})"; fallo=1
      fi ;;
  esac
done < "$lista"
exit "$fallo"
