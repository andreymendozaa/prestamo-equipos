-- La extensión btree_gist la crea db/01-inicio.sql.
CREATE TABLE usuarios (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre      text NOT NULL CHECK (btrim(nombre) <> ''),
  correo      text NOT NULL,
  hash_clave  text NOT NULL,
  rol         text NOT NULL CHECK (rol IN ('ESTUDIANTE', 'ENCARGADO')),
  activo      boolean NOT NULL DEFAULT true
);
CREATE UNIQUE INDEX usuarios_correo ON usuarios (lower(correo));

CREATE TABLE sesiones (
  token_hash  text PRIMARY KEY,
  usuario_id  integer NOT NULL REFERENCES usuarios ON DELETE CASCADE,
  csrf_token  text NOT NULL,
  expira_en   timestamptz NOT NULL
);
CREATE INDEX sesiones_expira ON sesiones (expira_en);
CREATE INDEX sesiones_usuario ON sesiones (usuario_id);

CREATE TABLE categorias (
  id      integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre  text NOT NULL CHECK (btrim(nombre) <> '')
);
CREATE UNIQUE INDEX categorias_nombre ON categorias (lower(nombre));

CREATE TABLE equipos (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo        text NOT NULL CHECK (codigo ~ '^[A-Z0-9-]{2,20}$'),
  nombre        text NOT NULL CHECK (btrim(nombre) <> ''),
  categoria_id  integer NOT NULL REFERENCES categorias,
  activo        boolean NOT NULL DEFAULT true,
  con_danos     boolean NOT NULL DEFAULT false,
  CONSTRAINT equipos_codigo UNIQUE (codigo)
);
CREATE INDEX equipos_categoria ON equipos (categoria_id);

CREATE TABLE prestamos (
  id                integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  estudiante_id     integer NOT NULL REFERENCES usuarios,
  equipo_id         integer NOT NULL REFERENCES equipos,
  fecha_inicio      date NOT NULL,
  fecha_devolucion  date NOT NULL,
  estado            text NOT NULL DEFAULT 'PENDIENTE'
                    CHECK (estado IN ('PENDIENTE', 'APROBADO', 'RECHAZADO', 'DEVUELTO')),
  motivo_rechazo    text,
  devuelto_en       timestamptz,
  estado_equipo     text CHECK (estado_equipo IN ('BUENO', 'CON_DANOS')),
  creado_en         timestamptz NOT NULL,
  -- RN-03: máximo 7 días contando el de inicio y el de devolución.
  CONSTRAINT prestamos_duracion CHECK (fecha_devolucion - fecha_inicio BETWEEN 0 AND 6),
  CONSTRAINT prestamos_rechazo CHECK (
    (estado = 'RECHAZADO' AND motivo_rechazo IS NOT NULL AND btrim(motivo_rechazo) <> '')
    OR (estado <> 'RECHAZADO' AND motivo_rechazo IS NULL)),
  CONSTRAINT prestamos_devolucion CHECK (
    (estado = 'DEVUELTO' AND devuelto_en IS NOT NULL AND estado_equipo IS NOT NULL)
    OR (estado <> 'DEVUELTO' AND devuelto_en IS NULL AND estado_equipo IS NULL)),
  -- RN-01: dos préstamos aprobados del mismo equipo no comparten ningún día.
  CONSTRAINT prestamos_sin_cruce EXCLUDE USING gist (
    equipo_id WITH =, daterange(fecha_inicio, fecha_devolucion, '[]') WITH &&
  ) WHERE (estado = 'APROBADO')
);
CREATE INDEX prestamos_estudiante ON prestamos (estudiante_id, estado);
CREATE INDEX prestamos_estado ON prestamos (estado, fecha_devolucion);

-- Quién hizo qué y cuándo. La aplicación solo inserta.
CREATE TABLE movimientos (
  id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id     integer NOT NULL REFERENCES usuarios,
  accion       text NOT NULL CHECK (accion IN ('SOLICITAR', 'APROBAR', 'RECHAZAR', 'DEVOLVER', 'CREAR', 'EDITAR', 'DESACTIVAR', 'HABILITAR')),
  prestamo_id  integer REFERENCES prestamos,
  equipo_id    integer REFERENCES equipos,
  creado_en    timestamptz NOT NULL,
  CONSTRAINT movimientos_objeto CHECK (num_nonnulls(prestamo_id, equipo_id) = 1)
);
CREATE INDEX movimientos_prestamo ON movimientos (prestamo_id);
CREATE INDEX movimientos_equipo ON movimientos (equipo_id);
