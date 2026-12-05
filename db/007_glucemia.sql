-- Glucemia (Accu-Chek) + cómo me siento, y análisis con IA. Aplicada en Supabase como migración "glucemia".
CREATE TABLE IF NOT EXISTS glucemias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  fecha date NOT NULL,
  hora time NOT NULL,
  valor_mgdl integer NOT NULL CHECK (valor_mgdl BETWEEN 20 AND 600),
  momento text NOT NULL DEFAULT 'otro' CHECK (momento IN ('ayunas','antes_comer','despues_comer','antes_dormir','madrugada','otro')),
  sensacion text NOT NULL DEFAULT '',
  sintomas text[] NOT NULL DEFAULT '{}',
  nota text NOT NULL DEFAULT '',
  creado timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS glucemias_usuario_fecha_idx ON glucemias(usuario_id, fecha DESC, hora DESC);
ALTER TABLE glucemias ENABLE ROW LEVEL SECURITY;
CREATE TABLE IF NOT EXISTS glucemia_analisis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  texto text NOT NULL,
  desde date,
  hasta date,
  creado timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS glucemia_analisis_usuario_idx ON glucemia_analisis(usuario_id, creado DESC);
ALTER TABLE glucemia_analisis ENABLE ROW LEVEL SECURITY;
