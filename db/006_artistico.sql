-- Actividad artística (Impulso Musical): una sola tabla flexible por usuario.
-- tipo: config | tarea | contenido | contacto | oferta | presupuesto | movimiento | revision
CREATE TABLE IF NOT EXISTS arte_registros (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  tipo text NOT NULL CHECK (tipo IN ('config','tarea','contenido','contacto','oferta','presupuesto','movimiento','revision')),
  datos jsonb NOT NULL DEFAULT '{}'::jsonb,
  creado timestamptz NOT NULL DEFAULT now(),
  actualizado timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS arte_registros_usuario_tipo_idx ON arte_registros(usuario_id, tipo);
ALTER TABLE arte_registros ENABLE ROW LEVEL SECURITY;
