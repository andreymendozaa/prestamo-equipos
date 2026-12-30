#!/usr/bin/env sh
# Revisión rápida del hook de commit: análisis estático, tipos y reglas puras. No necesita la base.
set -eu
cd "$(dirname "$0")/.."
for parte in backend frontend; do
  if [ ! -d "$parte/node_modules" ]; then echo "Falta instalar las dependencias: npm ci --prefix $parte"; exit 1; fi
done
(cd backend && npm run -s lint && npm run -s typecheck && npm run -s test:dominio)
(cd frontend && npm run -s lint && npm run -s typecheck)
