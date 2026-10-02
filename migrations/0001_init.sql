-- Tabla única de tickets. folio_num se muestra como INC-0042; la foto va en bytea (v1).
CREATE TABLE tickets (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folio_num       BIGSERIAL UNIQUE NOT NULL,
  categoria       TEXT NOT NULL,
  prioridad       TEXT NOT NULL,
  sucursal        TEXT NOT NULL,
  descripcion     TEXT NOT NULL,
  reportante      TEXT NOT NULL DEFAULT 'Anónimo',
  estado          TEXT NOT NULL DEFAULT 'abierto',
  foto            BYTEA,
  foto_mime       TEXT,
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT now(),
  actualizado_en  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX tickets_estado_creado_idx ON tickets (estado, creado_en DESC);
