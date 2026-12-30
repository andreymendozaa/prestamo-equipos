#!/usr/bin/env sh
# Revisa la documentación: enlaces relativos rotos, partes de plantilla sin completar y reglas de negocio
# de la matriz (docs/scrum/BACKLOG.md) sin su página en docs/wiki/reglas.
# No revisa docs/requisitos (texto del cliente) ni docs/bitacora (conversaciones).
set -eu
cd "$(git rev-parse --show-toplevel)"

lista=$(mktemp); enlaces=$(mktemp)
trap 'rm -f "$lista" "$enlaces"' EXIT
git -c core.quotepath=off ls-files '*.md' ':!docs/requisitos/' ':!docs/bitacora/' > "$lista"
[ -s "$lista" ] || { echo 'No se encontró documentación para revisar.'; exit 1; }
fallo=0

# Un solo awk para todos los archivos: "archivo<TAB>enlace". Los bloques de código no cuentan.
# "COMPLETAR" solo avisa: durante la construcción es normal que falte algo.
awk '
  { archivo = $0; codigo = 0
    while ((getline linea < archivo) > 0) {
      if (linea ~ /<!-- COMPLETAR/) print "AVISO, falta completar: " archivo > "/dev/stderr"
      if (linea ~ /^[ \t]*```/) { codigo = !codigo; continue }
      if (codigo) continue
      gsub(/`[^`]*`/, "", linea)
      while (match(linea, /\]\([^) \t]+/)) {
        enlace = substr(linea, RSTART + 2, RLENGTH - 2); linea = substr(linea, RSTART + RLENGTH)
        if (enlace ~ /^(https?:|mailto:|#)/) continue
        sub(/#.*/, "", enlace); gsub(/%20/, " ", enlace)
        print archivo "\t" enlace
      }
    }
    close(archivo)
  }' "$lista" > "$enlaces"

tab=$(printf '\t')
while IFS="$tab" read -r archivo enlace; do
  case "$archivo" in */*) base=${archivo%/*} ;; *) base=. ;; esac
  if [ ! -e "$base/$enlace" ]; then echo "ENLACE ROTO en $archivo: $enlace"; fallo=1; fi
done < "$enlaces"

for regla in $(grep -oE '^\| *RN-[0-9]+ *\|' docs/scrum/BACKLOG.md | grep -oE 'RN-[0-9]+' | sort -u); do
  if ! git ls-files "docs/wiki/reglas/$regla-*.md" | grep -q .; then echo "REGLA SIN PÁGINA: $regla (docs/wiki/reglas/$regla-nombre.md)"; fallo=1; fi
done
exit "$fallo"
