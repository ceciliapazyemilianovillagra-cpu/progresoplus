// Google Calendar por OAuth (lectura y escritura). El ID de cliente es público; GOOGLE_CLIENT_SECRET es un secreto del Worker.
// El refresh token se guarda cifrado (AES-256-GCM) y nunca vuelve al navegador.
import { createHmac, createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '767789571638-3vatd657klhptmsqbcsulkk5oqh14553.apps.googleusercontent.com';
const REDIRECT = () => process.env.GCAL_REDIRECT || 'https://progresoplus.ceciliapazyemilianovillagra.workers.dev/api/gcal-callback';
const SCOPE = 'https://www.googleapis.com/auth/calendar.events';
const TZ_DEF = 'America/Argentina/Buenos_Aires';
const ACCIONES = ['gcalEstado', 'gcalAuthUrl', 'gcalQuitar', 'gcalEventos'];

const secreto = () => process.env.SESSION_SECRET || process.env.DATABASE_URL;
const clave = () => createHash('sha256').update('gcal|' + secreto()).digest();
const cifrar = txt => { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', clave(), iv); const e = Buffer.concat([c.update(txt, 'utf8'), c.final()]); return [iv, c.getAuthTag(), e].map(b => b.toString('base64url')).join('.'); };
const descifrar = s => { const [iv, tag, e] = String(s).split('.').map(x => Buffer.from(x, 'base64url')); const d = createDecipheriv('aes-256-gcm', clave(), iv); d.setAuthTag(tag); return Buffer.concat([d.update(e), d.final()]).toString('utf8'); };
export const firmarEstado = userId => { const p = Buffer.from(JSON.stringify({ u: userId, t: Date.now(), n: randomBytes(6).toString('hex') })).toString('base64url'); return p + '.' + createHmac('sha256', secreto()).update('state|' + p).digest('base64url'); };
export const leerEstado = s => { const [p, f] = String(s || '').split('.'); if (!p || !f || createHmac('sha256', secreto()).update('state|' + p).digest('base64url') !== f) return null; const o = JSON.parse(Buffer.from(p, 'base64url').toString()); return Date.now() - o.t < 15 * 60 * 1000 ? o : null; };

async function tokenPost(params) {
  if (!process.env.GOOGLE_CLIENT_SECRET) throw Error('Falta la clave de Google en el servidor (GOOGLE_CLIENT_SECRET).');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: process.env.GOOGLE_CLIENT_SECRET, ...params }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(Error(j.error_description || j.error || 'Google rechazó la conexión'), { codigo: j.error });
  return j;
}
// Se llama desde api/gcal-callback.js con el "code" que devuelve Google
export async function completarConexion(code, userId, sql) {
  const t = await tokenPost({ code, grant_type: 'authorization_code', redirect_uri: REDIRECT() });
  if (!t.refresh_token) throw Error('Google no entregó permiso permanente. Volvé a conectar y aceptá todos los permisos.');
  let email = null;
  try { const u = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary', { headers: { Authorization: 'Bearer ' + t.access_token } }).then(r => r.json()); email = u.id || null; } catch { /* opcional */ }
  await sql`UPDATE configuracion_usuario SET gcal_refresh_token=${cifrar(t.refresh_token)}, gcal_email=${email}, actualizado=now() WHERE usuario_id=${userId}`;
}

async function accesoPara(userId, sql) {
  const [c] = await sql`SELECT gcal_refresh_token FROM configuracion_usuario WHERE usuario_id=${userId}`;
  if (!c || !c.gcal_refresh_token) return null;
  try { return (await tokenPost({ grant_type: 'refresh_token', refresh_token: descifrar(c.gcal_refresh_token) })).access_token; }
  catch (e) {
    if (e.codigo === 'invalid_grant') await sql`UPDATE configuracion_usuario SET gcal_refresh_token=NULL, gcal_email=NULL WHERE usuario_id=${userId}`;
    throw Error(e.codigo === 'invalid_grant' ? 'Google pidió reconectar tu calendario.' : e.message);
  }
}
const api = (tk, ruta, opt = {}) => fetch('https://www.googleapis.com/calendar/v3/calendars/primary' + ruta, { ...opt, headers: { Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' } });

const mas = (local, min) => { const d = new Date(local + 'Z'); d.setUTCMinutes(d.getUTCMinutes() + min); return d.toISOString().slice(0, 19); };
function cuerpoEvento(t, tz) {
  const ev = { summary: t.texto, description: [t.detalle, 'Creado desde Progreso+'].filter(Boolean).join('\n'), extendedProperties: { private: { progresoTarea: String(t.id) } } };
  if (t.vencimiento) { const ini = String(t.vencimiento).slice(0, 19); ev.start = { dateTime: ini, timeZone: tz }; ev.end = { dateTime: mas(ini, 30), timeZone: tz }; }
  else { const f = String(t.fecha).slice(0, 10); ev.start = { date: f }; ev.end = { date: new Date(Date.parse(f + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10) }; }
  return ev;
}
// Sincroniza una tarea con Google. Devuelve 'ok' | 'sin_conexion' | 'error'. Nunca rompe el guardado de la tarea.
export async function sincronizarTarea(sql, userId, t, accion) {
  try {
    const tk = await accesoPara(userId, sql);
    if (!tk) return 'sin_conexion';
    const [c] = await sql`SELECT zona_horaria FROM configuracion_usuario WHERE usuario_id=${userId}`;
    const tz = c && c.zona_horaria || TZ_DEF;
    if (accion === 'borrar') {
      if (t.gcal_event_id) await api(tk, '/events/' + encodeURIComponent(t.gcal_event_id), { method: 'DELETE' });
      return 'ok';
    }
    const ev = cuerpoEvento(t, tz);
    if (accion === 'actualizar' && t.gcal_event_id) {
      const r = await api(tk, '/events/' + encodeURIComponent(t.gcal_event_id), { method: 'PATCH', body: JSON.stringify(ev) });
      if (r.ok) return 'ok';
    }
    const r = await api(tk, '/events', { method: 'POST', body: JSON.stringify(ev) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.id) return 'error';
    await sql`UPDATE tareas SET gcal_event_id=${j.id} WHERE id=${t.id} AND usuario_id=${userId}`;
    return 'ok';
  } catch (e) { console.error('[gcal-sync]', e.message); return 'error'; }
}

export async function manejarGcal(action, p, user, sql) {
  if (!ACCIONES.includes(action)) return { handled: false };

  if (action === 'gcalEstado') {
    const [c] = await sql`SELECT gcal_refresh_token IS NOT NULL AS conectado, gcal_email FROM configuracion_usuario WHERE usuario_id=${user.id}`;
    return { handled: true, data: { conectado: !!(c && c.conectado), cuenta: c && c.gcal_email || null } };
  }
  if (action === 'gcalAuthUrl') {
    const q = new URLSearchParams({ client_id: CLIENT_ID, redirect_uri: REDIRECT(), response_type: 'code', scope: SCOPE, access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true', state: firmarEstado(user.id) });
    return { handled: true, data: { url: 'https://accounts.google.com/o/oauth2/v2/auth?' + q } };
  }
  if (action === 'gcalQuitar') {
    const [c] = await sql`SELECT gcal_refresh_token FROM configuracion_usuario WHERE usuario_id=${user.id}`;
    try { if (c && c.gcal_refresh_token) await fetch('https://oauth2.googleapis.com/revoke?token=' + encodeURIComponent(descifrar(c.gcal_refresh_token)), { method: 'POST' }); } catch { /* ya revocado */ }
    await sql`UPDATE configuracion_usuario SET gcal_refresh_token=NULL, gcal_email=NULL, actualizado=now() WHERE usuario_id=${user.id}`;
    return { handled: true, data: { conectado: false } };
  }
  // gcalEventos: { desde, hasta } YYYY-MM-DD, máximo 62 días. No incluye los eventos que creó la propia app (ya aparecen como tareas).
  const f = v => { const s = String(v || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw Error('Fecha inválida'); return s; };
  const d0 = f(p.desde), d1 = f(p.hasta);
  if (Date.parse(d1) < Date.parse(d0) || Date.parse(d1) - Date.parse(d0) > 62 * 864e5) throw Error('Rango de fechas inválido');
  const tk = await accesoPara(user.id, sql);
  if (!tk) return { handled: true, data: { conectado: false, eventos: [] } };
  const [c] = await sql`SELECT zona_horaria FROM configuracion_usuario WHERE usuario_id=${user.id}`;
  const tz = c && c.zona_horaria || TZ_DEF;
  const q = new URLSearchParams({ timeMin: new Date(Date.parse(d0 + 'T00:00:00Z') - 864e5).toISOString(), timeMax: new Date(Date.parse(d1 + 'T00:00:00Z') + 2 * 864e5).toISOString(), singleEvents: 'true', orderBy: 'startTime', maxResults: '250', timeZone: tz });
  const r = await api(tk, '/events?' + q);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Error('No se pudo leer Google Calendar');
  const aLocal = (iso) => { const x = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(iso)).map(y => [y.type, y.value])); return { fecha: `${x.year}-${x.month}-${x.day}`, hora: `${x.hour}:${x.minute}` }; };
  const out = [];
  for (const e of j.items || []) {
    if (e.status === 'cancelled' || (e.extendedProperties && e.extendedProperties.private && e.extendedProperties.private.progresoTarea)) continue;
    const todo = !!(e.start && e.start.date);
    const ini = todo ? { fecha: e.start.date, hora: '' } : aLocal(e.start.dateTime);
    const fin = todo ? { fecha: new Date(Date.parse(e.end.date + 'T00:00:00Z') - 864e5).toISOString().slice(0, 10), hora: '' } : aLocal(e.end.dateTime);
    for (let ms = Date.parse(ini.fecha + 'T00:00:00Z'), n = 0; ms <= Date.parse(fin.fecha + 'T00:00:00Z') && n < 31; ms += 864e5, n++) {
      const dia = new Date(ms).toISOString().slice(0, 10);
      if (dia >= d0 && dia <= d1) out.push({ fecha: dia, hora: todo || dia !== ini.fecha ? '' : ini.hora, hasta: todo || dia !== fin.fecha ? '' : fin.hora, todoElDia: todo, titulo: e.summary || '(sin título)', lugar: e.location || '' });
    }
  }
  out.sort((a, b) => (a.fecha + (a.hora || '00:00')).localeCompare(b.fecha + (b.hora || '00:00')));
  return { handled: true, data: { conectado: true, eventos: out.slice(0, 600) } };
}
