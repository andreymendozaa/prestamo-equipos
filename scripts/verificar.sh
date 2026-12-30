#!/usr/bin/env sh
# Revisión rápida del hook de commit: análisis estático, tipos y reglas puras. No necesita la base.
set -eu
cd "$(dirname "$0")/.."
if [ -d backend/node_modules ]; then
  (cd backend && npm run -s lint && npm run -s typecheck && npm run -s test:dominio)
fi
if [ -d frontend/node_modules ]; then
  (cd frontend && npm run -s lint && npm run -s typecheck)
fi
