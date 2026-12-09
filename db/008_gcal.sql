ALTER TABLE configuracion_usuario ADD COLUMN IF NOT EXISTS gcal_ical_url text; -- migración gcal_ical_url (Google Calendar por enlace iCal secreto)
