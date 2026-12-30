#!/usr/bin/env sh
# Prepara la base vacía del pipeline con el mismo script que usa Docker Compose.
# Las claves se generan aquí, viven lo que dura el paso y no se muestran.
set -eu
[ -n "${CI:-}" ] || { echo 'Solo para el pipeline: en local usa docker compose.'; exit 1; }
apk add --no-cache --quiet postgresql17-client
mkdir -p /secretos
for clave in clave_app clave_demo; do
  head -c 64 /dev/urandom | sha256sum | cut -c1-48 > "/secretos/$clave"
done
intento=0
until pg_isready -q -h "$DB_HOST" -U postgres; do
  intento=$((intento + 1))
  [ "$intento" -lt 30 ] || { echo 'La base no respondió en 30 segundos.'; exit 1; }
  sleep 1
done
psql -q -v ON_ERROR_STOP=1 -h "$DB_HOST" -U postgres -f db/01-inicio.sql
