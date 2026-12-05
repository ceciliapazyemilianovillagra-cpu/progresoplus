// Glucemia (Accu-Chek) + cómo me siento, con análisis orientativo de IA (Gemini).
// Las acciones las llama _arte.js desde su "default". La clave GEMINI_API_KEY es un secreto del Worker.
import { logAiEvent } from './ai-events.js';

const ACCIONES = ['glucListar', 'glucGuardar', 'glucBorrar', 'glucAnalizar', 'glucAnalisisListar'];
const MOMENTOS = ['ayunas', 'antes_comer', 'despues_comer', 'antes_dormir', 'madrugada', 'otro'];
const SINTOMAS = ['mareo', 'sudor', 'temblor', 'hambre', 'sed', 'cansancio', 'vision_borrosa', 'dolor_cabeza', 'irritabilidad', 'ganas_de_orinar', 'nauseas', 'ansiedad', 'sueno', 'bien'];
const MAX_ANALISIS_DIA = 5;
const MODELO = 'gemini-3.6-flash';

const fecha = v => { const s = String(v || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || isNaN(Date.parse(s))) throw Error('Fecha inválida'); return s; };
const hora = v => { const s = String(v || '').slice(0, 5); if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(s)) throw Error('Hora inválida'); return s; };
const COLS = 'id::text, fecha::text, to_char(hora,\'HH24:MI\') AS hora, valor_mgdl, momento, sensacion, sintomas, nota, creado::text';

export async function manejarGlucosa(action, p, user, sql) {
  if (!ACCIONES.includes(action)) return { handled: false };

  if (action === 'glucListar') {
    return { handled: true, data: await sql`SELECT ${sql.unsafe(COLS)} FROM glucemias WHERE usuario_id=${user.id} ORDER BY fecha DESC, hora DESC LIMIT 400` };
  }

  if (action === 'glucGuardar') {
    const valor = Math.round(Number(p.valor_mgdl));
    if (!Number.isFinite(valor) || valor < 20 || valor > 600) throw Error('El valor debe estar entre 20 y 600 mg/dL');
    const momento = MOMENTOS.includes(p.momento) ? p.momento : 'otro';
    const sintomas = (Array.isArray(p.sintomas) ? p.sintomas : []).filter(s => SINTOMAS.includes(s)).slice(0, 14);
    const sensacion = String(p.sensacion || '').trim().slice(0, 600);
    const nota = String(p.nota || '').trim().slice(0, 400);
    const f = fecha(p.fecha), h = hora(p.hora);
    if (p.id) {
      const [r] = await sql`UPDATE glucemias SET fecha=${f}, hora=${h}, valor_mgdl=${valor}, momento=${momento}, sensacion=${sensacion}, sintomas=${sintomas}, nota=${nota} WHERE id=${p.id} AND usuario_id=${user.id} RETURNING ${sql.unsafe(COLS)}`;
      if (!r) throw Error('No se encontró el registro');
      return { handled: true, data: r };
    }
    const [r] = await sql`INSERT INTO glucemias(usuario_id,fecha,hora,valor_mgdl,momento,sensacion,sintomas,nota) VALUES (${user.id},${f},${h},${valor},${momento},${sensacion},${sintomas},${nota}) RETURNING ${sql.unsafe(COLS)}`;
    return { handled: true, data: r };
  }

  if (action === 'glucBorrar') {
    const [r] = await sql`DELETE FROM glucemias WHERE id=${p.id} AND usuario_id=${user.id} RETURNING id::text`;
    if (!r) throw Error('No se encontró el registro');
    return { handled: true, data: { id: r.id, deleted: true } };
  }

  if (action === 'glucAnalisisListar') {
    return { handled: true, data: await sql`SELECT id::text, texto, desde::text, hasta::text, creado::text FROM glucemia_analisis WHERE usuario_id=${user.id} ORDER BY creado DESC LIMIT 10` };
  }

  // glucAnalizar: toma los últimos registros reales y pide a Gemini una lectura orientativa.
  if (!process.env.GEMINI_API_KEY) throw Error('La IA todavía no está conectada (falta la clave de Gemini en el servidor).');
  const dias = Math.min(90, Math.max(3, Math.round(Number(p.dias)) || 14));
  const [{ n }] = await sql`SELECT count(*)::int AS n FROM glucemia_analisis WHERE usuario_id=${user.id} AND creado > now() - interval '24 hours'`;
  if (n >= MAX_ANALISIS_DIA) throw Error('Llegaste al máximo de ' + MAX_ANALISIS_DIA + ' análisis por día. Probá mañana.');
  const filas = await sql`SELECT fecha::text, to_char(hora,'HH24:MI') AS hora, valor_mgdl, momento, sensacion, sintomas, nota FROM glucemias WHERE usuario_id=${user.id} AND fecha >= (current_date - ${dias}::int) ORDER BY fecha, hora LIMIT 300`;
  if (filas.length < 3) throw Error('Cargá al menos 3 mediciones para poder analizarlas.');
  const [perfil] = await sql`SELECT condiciones, edad, sexo FROM configuracion_usuario WHERE usuario_id=${user.id}`;
  const datos = filas.map(r => `${r.fecha} ${r.hora} | ${r.valor_mgdl} mg/dL | ${r.momento} | sensación: ${r.sensacion || '-'} | síntomas: ${(r.sintomas || []).join(', ') || '-'} | nota: ${r.nota || '-'}`).join('\n');
  const prompt = `Sos un asistente de seguimiento de salud para una app personal. Analizá estas mediciones de glucemia capilar (Accu-Chek) junto con lo que la persona dijo sentir. Respondé en español rioplatense, claro y breve (máximo 300 palabras).

Contexto declarado por la persona: ${perfil?.condiciones ? perfil.condiciones : 'no indicó condiciones'}${perfil?.edad ? ', ' + perfil.edad + ' años' : ''}.

Mediciones (fecha hora | valor | momento | sensación | síntomas | nota):
${datos}

Reglas fundamentales:
- Es solo orientación para conversar con su médico/a. NO diagnostiques, NO indiques ni ajustes dosis de insulina u otros medicamentos, NO recomiendes suspender tratamientos.
- Basate únicamente en los datos de arriba; si faltan datos, decilo. No inventes valores.
- Marcá con claridad si hay valores por debajo de 70 mg/dL o por encima de 250 mg/dL, y si hay síntomas que acompañen.
- Si hay un valor menor a 54 o mayor a 400, o síntomas de alarma (confusión, desmayo, vómitos persistentes, dificultad para respirar), indicá buscar atención médica de urgencia ahora.
- Usá estas secciones con estos títulos: "Lo que se ve", "Cómo se relaciona con lo que sentís", "Para conversar con tu médico/a", "Un paso simple para hoy".
- Cerrá con una línea aclarando que no reemplaza la consulta médica.`;
  const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.4 } })
  });
  const out = await resp.json().catch(() => ({}));
  if (!resp.ok) { await logAiEvent('glucemia', 'error', out?.error?.message || 'Gemini error'); throw Error('La IA no pudo analizar en este momento. Probá de nuevo en un rato.'); }
  const texto = out?.candidates?.[0]?.content?.parts?.map(x => x.text || '').join('').trim();
  if (!texto) { await logAiEvent('glucemia', 'error', 'respuesta vacía'); throw Error('La IA no devolvió una respuesta. Probá de nuevo.'); }
  await logAiEvent('glucemia', 'ok');
  const [g] = await sql`INSERT INTO glucemia_analisis(usuario_id,texto,desde,hasta) VALUES (${user.id},${texto},${filas[0].fecha},${filas[filas.length - 1].fecha}) RETURNING id::text, texto, desde::text, hasta::text, creado::text`;
  return { handled: true, data: g };
}
