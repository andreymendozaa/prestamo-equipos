-- Se ejecuta una sola vez, al crear el volumen de datos.
-- La aplicación entra con un rol propio, sin privilegios de administrador.
\set clave `cat /secretos/clave_app`
CREATE ROLE prestamos_app LOGIN PASSWORD :'clave' NOSUPERUSER NOCREATEDB NOCREATEROLE;
\unset clave
CREATE DATABASE prestamos OWNER prestamos_app;
CREATE DATABASE prestamos_pruebas OWNER prestamos_app;
\connect prestamos
CREATE EXTENSION IF NOT EXISTS btree_gist;
\connect prestamos_pruebas
CREATE EXTENSION IF NOT EXISTS btree_gist;
