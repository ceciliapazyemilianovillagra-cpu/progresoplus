// Google Calendar por enlace iCal secreto (solo lectura). El enlace se guarda por usuario y nunca se devuelve al navegador.
const ACCIONES = ['gcalEstado', 'gcalGuardar', 'gcalQuitar', 'gcalEventos'];
const URL_OK = /^https:\/\/calendar\.google\.com\/calendar\/ical\/[^\s?#]+\/basic\.ics$/;
const MAX_BYTES = 6 * 1024 * 1024;

// --- zonas horarias (sin librerías): convierte hora "de pared" en una zona a UTC y de UTC a la zona del usuario
function offsetMs(tz, ms) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ms)).map(x => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000;
}
function paredAUtc(y, mo, d, h, mi, tz) {
  const guess = Date.UTC(y, mo - 1, d, h, mi, 0);
  let t = guess - offsetMs(tz, guess);
  t = guess - offsetMs(tz, t);
  return t;
}
function aLocal(ms, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(ms)).map(x => [x.type, x.value]));
  return { fecha: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}` };
}
const tzValida = tz => { try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true; } catch { return false; } };

// --- lector de ICS
function lineas(txt) {
  const out = [];
  for (const l of txt.replace(/\r/g, '').split('\n')) { if (/^[ \t]/.test(l) && out.length) out[out.length - 1] += l.slice(1); else out.push(l); }
  return out;
}
const desescapar = s => String(s || '').replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
function fechaIcs(valor, params, tzUsuario) {
  const v = String(valor || '').trim();
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(v);
  if (!m) return null;
  if (m[4] === undefined) return { dia: true, fecha: `${m[1]}-${m[2]}-${m[3]}`, hora: '', ms: Date.UTC(+m[1], +m[2] - 1, +m[3]) };
  let ms;
  if (m[7]) ms = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0));
  else { const tz = (params.TZID && tzValida(params.TZID)) ? params.TZID : tzUsuario; ms = paredAUtc(+m[1], +m[2], +m[3], +m[4], +m[5], tz); }
  const l = aLocal(ms, tzUsuario);
  return { dia: false, fecha: l.fecha, hora: l.hora, ms };
}
function parsear(txt, tzUsuario) {
  const evs = [];
  let cur = null;
  for (const raw of lineas(txt)) {
    if (raw === 'BEGIN:VEVENT') { cur = { ex: [] }; continue; }
    if (raw === 'END:VEVENT') { if (cur && cur.ini) evs.push(cur); cur = null; continue; }
    if (!cur) continue;
    const i = raw.indexOf(':'); if (i < 0) continue;
    const [nombre, ...ps] = raw.slice(0, i).split(';');
    const params = Object.fromEntries(ps.map(x => x.split('=')).map(([k, v]) => [k, (v || '').replace(/"/g, '')]));
    const val = raw.slice(i + 1);
    switch (nombre) {
      case 'UID': cur.uid = val; break;
      case 'SUMMARY': cur.titulo = desescapar(val); break;
      case 'LOCATION': cur.lugar = desescapar(val); break;
      case 'STATUS': cur.estado = val; break;
      case 'DTSTART': cur.ini = fechaIcs(val, params, tzUsuario); break;
      case 'DTEND': cur.fin = fechaIcs(val, params, tzUsuario); break;
      case 'RRULE': cur.rrule = Object.fromEntries(val.split(';').map(x => x.split('='))); break;
      case 'EXDATE': val.split(',').forEach(v => { const f = fechaIcs(v, params, tzUsuario); if (f) cur.ex.push(f.ms); }); break;
      case 'RECURRENCE-ID': cur.recId = fechaIcs(val, params, tzUsuario); break;
    }
  }
  return evs;
}
const DOW = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
// Repeticiones dentro de la ventana [desdeMs, hastaMs]
function expandir(e, desdeMs, hastaMs, tz) {
  const dur = e.fin ? Math.max(0, e.fin.ms - e.ini.ms) : (e.ini.dia ? 864e5 : 0);
  const inst = ms => ({ ms, fin: ms + dur });
  const r = e.rrule;
  if (!r) return (e.ini.ms + dur >= desdeMs && e.ini.ms <= hastaMs) ? [inst(e.ini.ms)] : [];
  const out = [], inter = Math.max(1, parseInt(r.INTERVAL, 10) || 1), cuenta = parseInt(r.COUNT, 10) || 0;
  let hasta = r.UNTIL ? (fechaIcs(r.UNTIL, {}, tz) || {}).ms : Infinity;
  if (r.UNTIL && r.UNTIL.length === 8) hasta = (hasta || 0) + 864e5 - 1;
  const base = new Date(e.ini.ms), pasoDia = 864e5;
  let n = 0;
  const empuja = ms => { if (ms > hasta || (cuenta && n >= cuenta)) return false; n++; if (ms + dur >= desdeMs && ms <= hastaMs && !e.ex.includes(ms)) out.push(inst(ms)); return ms <= hastaMs; };
  const dias = (r.BYDAY ? r.BYDAY.split(',').map(x => DOW.indexOf(x.slice(-2))).filter(x => x >= 0) : []);
  for (let k = 0; k < 5000; k++) {
    if (r.FREQ === 'DAILY') { if (!empuja(e.ini.ms + k * inter * pasoDia)) break; }
    else if (r.FREQ === 'WEEKLY') {
      const lista = dias.length ? dias : [base.getUTCDay()];
      const lun = e.ini.ms + (k * inter * 7 - ((base.getUTCDay() + 6) % 7)) * pasoDia;
      let seguir = true;
      for (const d of [...lista].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))) {
        const ms = lun + ((d + 6) % 7) * pasoDia;
        if (ms < e.ini.ms) continue;
        if (!empuja(ms)) { seguir = false; break; }
      }
      if (!seguir) break;
    }
    else if (r.FREQ === 'MONTHLY') { const d = new Date(e.ini.ms); d.setUTCMonth(d.getUTCMonth() + k * inter); if (d.getUTCDate() !== base.getUTCDate()) continue; if (!empuja(d.getTime())) break; }
    else if (r.FREQ === 'YEARLY') { const d = new Date(e.ini.ms); d.setUTCFullYear(d.getUTCFullYear() + k * inter); if (!empuja(d.getTime())) break; }
    else { return (e.ini.ms <= hastaMs && e.ini.ms + dur >= desdeMs) ? [inst(e.ini.ms)] : []; }
  }
  return out;
}

async function leerIcs(url) {
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await fetch(url, { signal: ctl.signal, redirect: 'error' });
    if (!r.ok) throw Error('Google no aceptó el enlace (revisá que sea la dirección secreta en formato iCal).');
    const buf = await r.arrayBuffer();
    if (buf.byteLength > MAX_BYTES) throw Error('El calendario es demasiado grande para leerlo.');
    return new TextDecoder().decode(buf);
  } catch (e) { if (e.name === 'AbortError') throw Error('Google tardó demasiado en responder. Probá de nuevo.'); throw e; }
  finally { clearTimeout(to); }
}

export async function manejarGcal(action, p, user, sql) {
  if (!ACCIONES.includes(action)) return { handled: false };
  const [cfg] = await sql`SELECT gcal_ical_url, zona_horaria FROM configuracion_usuario WHERE usuario_id=${user.id}`;
  const tz = cfg && cfg.zona_horaria && tzValida(cfg.zona_horaria) ? cfg.zona_horaria : 'America/Argentina/Buenos_Aires';

  if (action === 'gcalEstado') return { handled: true, data: { conectado: !!(cfg && cfg.gcal_ical_url) } };

  if (action === 'gcalGuardar') {
    const url = String(p.url || '').trim();
    if (!URL_OK.test(url)) throw Error('Ese no parece el enlace secreto en formato iCal de Google Calendar. Debe empezar con https://calendar.google.com/calendar/ical/ y terminar en basic.ics');
    const txt = await leerIcs(url);
    if (!txt.includes('BEGIN:VCALENDAR')) throw Error('El enlace no devolvió un calendario válido.');
    await sql`UPDATE configuracion_usuario SET gcal_ical_url=${url}, actualizado=now() WHERE usuario_id=${user.id}`;
    return { handled: true, data: { conectado: true, eventos: (txt.match(/BEGIN:VEVENT/g) || []).length } };
  }

  if (action === 'gcalQuitar') {
    await sql`UPDATE configuracion_usuario SET gcal_ical_url=NULL, actualizado=now() WHERE usuario_id=${user.id}`;
    return { handled: true, data: { conectado: false } };
  }

  // gcalEventos: { desde:'YYYY-MM-DD', hasta:'YYYY-MM-DD' } (máximo 62 días)
  if (!cfg || !cfg.gcal_ical_url) return { handled: true, data: { conectado: false, eventos: [] } };
  const f = v => { const s = String(v || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw Error('Fecha inválida'); return s; };
  const d0 = f(p.desde), d1 = f(p.hasta);
  const desdeMs = Date.parse(d0 + 'T00:00:00Z') - 864e5, hastaMs = Date.parse(d1 + 'T23:59:59Z') + 864e5;
  if (!(hastaMs > desdeMs) || hastaMs - desdeMs > 66 * 864e5) throw Error('Rango de fechas inválido');
  const evs = parsear(await leerIcs(cfg.gcal_ical_url), tz);
  const reemplazos = new Set(evs.filter(e => e.recId && e.uid).map(e => e.uid + '|' + e.recId.ms));
  const out = [];
  for (const e of evs) {
    if (e.estado === 'CANCELLED') continue;
    for (const i of expandir(e, desdeMs, hastaMs, tz)) {
      if (!e.recId && e.uid && reemplazos.has(e.uid + '|' + i.ms)) continue;
      const ini = e.ini.dia ? { fecha: new Date(i.ms).toISOString().slice(0, 10), hora: '' } : aLocal(i.ms, tz);
      let finF = ini.fecha, finH = '';
      if (e.ini.dia) finF = new Date(i.fin - 864e5).toISOString().slice(0, 10); else if (i.fin > i.ms) { const l = aLocal(i.fin, tz); finF = l.fecha; finH = l.hora; }
      // un evento de varios días aparece en cada día que cubre
      const dias = []; let c = Date.parse(ini.fecha + 'T00:00:00Z'); const ultimo = Date.parse(finF + 'T00:00:00Z');
      for (let n = 0; n < 31 && c <= Math.max(c, ultimo); n++, c += 864e5) { dias.push(new Date(c).toISOString().slice(0, 10)); if (c >= ultimo) break; }
      for (const dia of dias) if (dia >= d0 && dia <= d1) out.push({ fecha: dia, hora: e.ini.dia ? '' : (dia === ini.fecha ? ini.hora : ''), hasta: dia === finF ? finH : '', todoElDia: !!e.ini.dia, titulo: e.titulo || '(sin título)', lugar: e.lugar || '' });
    }
  }
  out.sort((a, b) => (a.fecha + (a.hora || '00:00')).localeCompare(b.fecha + (b.hora || '00:00')));
  return { handled: true, data: { conectado: true, eventos: out.slice(0, 600) } };
}
