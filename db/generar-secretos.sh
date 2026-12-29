#!/bin/sh
# Crea una clave aleatoria por archivo, solo si no existe. Nunca las muestra.
set -eu
crear() {
  [ -s "/secretos/$1" ] && return 0
  dd if=/dev/urandom bs=64 count=1 2>/dev/null | sha256sum | cut -c1-"$2" > "/secretos/$1.tmp"
  mv "/secretos/$1.tmp" "/secretos/$1"
  echo "Clave local creada: $1"
}
crear clave_postgres 48
crear clave_app 48
crear clave_demo 12
chmod 755 /secretos
chmod 444 /secretos/*
# La clave de administrador solo la lee PostgreSQL; la aplicación no la necesita.
chown postgres /secretos/clave_postgres
chmod 400 /secretos/clave_postgres
