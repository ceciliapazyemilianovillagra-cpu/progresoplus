// Vuelta de Google tras aceptar los permisos. Guarda la conexión y regresa a la Agenda.
import postgres from 'postgres';
import { completarConexion, leerEstado } from './_gcal.js';

export default async function handler(req, res) {
  const volver = (msg) => { res.setHeader('Location', '/#gcal=' + msg); res.status(302).json({ ok: true }); };
  try {
    const q = req.query || {};
    if (q.error) return volver('cancelado');
    const st = leerEstado(q.state);
    if (!st || !q.code) return volver('error');
    const sql = postgres(process.env.DATABASE_URL, process.env.HYPERDRIVE_ACTIVE ? { prepare: true, max: 1, idle_timeout: 5 } : { ssl: 'require', prepare: false, max: 1, idle_timeout: 5 });
    await completarConexion(q.code, st.u, sql);
    return volver('ok');
  } catch (e) {
    console.error('[gcal-callback]', e.message);
    return volver('error');
  }
}
