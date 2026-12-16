-- Google Calendar por OAuth (lectura y escritura) y aviso de WhatsApp con día y hora propios. Aplicada como "gcal_oauth_y_aviso".
ALTER TABLE tareas ADD COLUMN IF NOT EXISTS gcal_event_id text;
ALTER TABLE tareas ADD COLUMN IF NOT EXISTS aviso_at timestamptz;
ALTER TABLE configuracion_usuario ADD COLUMN IF NOT EXISTS gcal_refresh_token text;
ALTER TABLE configuracion_usuario ADD COLUMN IF NOT EXISTS gcal_email text;
