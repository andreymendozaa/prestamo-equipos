#!/usr/bin/env sh
# Pruebas rápidas del hook de commit: tipos y reglas puras. No necesitan la base.
set -eu
cd "$(dirname "$0")/.."
if [ -d backend/node_modules ]; then
  (cd backend && npm run -s typecheck && npm run -s test:dominio -- --passWithNoTests)
fi
if [ -d frontend/node_modules ]; then
  (cd frontend && npm run -s typecheck)
fi
