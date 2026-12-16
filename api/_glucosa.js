// Glucemia (Accu-Chek) + cómo me siento, con análisis orientativo de IA (Gemini).
// Las acciones las llama _extra.js desde su "default". La clave GEMINI_API_KEY es un secreto del Worker.
import { logAiEvent } from './ai-events.js';
import { manejarGcal } from './_gcal.js';

const ACCIONES = ['glucListar', 'glucGuardar', 'glucBorrar', 'glucAnalizar', 'glucAnalisisListar'];
const MOMENTOS = ['ayunas', 'antes_comer', 'despues_comer', 'antes_dormir', 'madrugada', 'otro'];
const SINTOMAS = ['mareo', 'sudor', 'temblor', 'hambre', 'sed', 'cansancio', 'vision_borrosa', 'dolor_cabeza', 'irritabilidad', 'ganas_de_orinar', 'nauseas', 'ansiedad', 'sueno', 'bien'];
const MAX_ANALISIS_DIA = 5;
const MODELO = 'gemini-3.6-flash';

const fecha = v => { const s = String(v || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || isNaN(Date.parse(s))) throw Error('Fecha inválida'); return s; };
const hora = v => { const s = String(v || '').slice(0, 5); if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(s)) throw Error('Hora inválida'); return s; };
const COLS = 'id::text, fecha::text, to_char(hora,\'HH24:MI\') AS hora, valor_mgdl, momento, sensacion, sintomas, nota, creado::text';

export async function manejarGlucosa(action, p, user, sql) {
  if (!ACCIONES.includes(action)) return await manejarGcal(action, p, user, sql);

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
  const dias = Math.min(30, Math.max(3, Math.round(Number(p.dias)) || 14));
  const [{ n }] = await sql`SELECT count(*)::int AS n FROM glucemia_analisis WHERE usuario_id=${user.id} AND creado > now() - interval '24 hours'`;
  if (n >= MAX_ANALISIS_DIA) throw Error('Llegaste al máximo de ' + MAX_ANALISIS_DIA + ' análisis por día. Probá mañana.');
  const desde = new Date(Date.now() - dias * 864e5).toISOString().slice(0, 10);
  const filas = await sql`SELECT fecha::text, to_char(hora,'HH24:MI') AS hora, valor_mgdl, momento, sensacion, sintomas, nota FROM glucemias WHERE usuario_id=${user.id} AND fecha >= ${desde} ORDER BY fecha, hora LIMIT 300`;
  if (filas.length < 3) throw Error('Cargá al menos 3 mediciones para poder analizarlas.');
  const [perfil] = await sql`SELECT condiciones, edad, sexo, altura_cm::float8 AS altura_cm, peso_objetivo_kg::float8 AS objetivo FROM configuracion_usuario WHERE usuario_id=${user.id}`;
  const [pesos, comidas, sesiones, entrenos, diario, habs, logs] = await Promise.all([
    sql`SELECT fecha::text, kg::float8 AS kg, nota FROM pesos WHERE usuario_id=${user.id} AND fecha >= ${desde} ORDER BY fecha`,
    sql`SELECT fecha::text, tipo, alimentos, calorias, proteinas, carbohidratos, grasas, nota FROM comidas WHERE usuario_id=${user.id} AND fecha >= ${desde} ORDER BY fecha, creado LIMIT 400`,
    sql`SELECT inicio::date::text AS fecha, nombre, EXTRACT(EPOCH FROM (fin-inicio))/60 AS min FROM sesiones WHERE usuario_id=${user.id} AND inicio::date >= ${desde} ORDER BY inicio`,
    sql`SELECT fecha::text, tipo, duracion_min, nota FROM entrenamientos WHERE usuario_id=${user.id} AND fecha >= ${desde} ORDER BY fecha`,
    sql`SELECT fecha::text, texto FROM diario WHERE usuario_id=${user.id} AND fecha >= ${desde} ORDER BY fecha`,
    sql`SELECT id::text, nombre FROM habitos WHERE usuario_id=${user.id} AND activo IS NOT FALSE`,
    sql`SELECT l.habito_id::text, l.fecha::text FROM habito_logs l JOIN habitos h ON h.id=l.habito_id WHERE h.usuario_id=${user.id} AND l.fecha >= ${desde}`
  ]);
  const por = {};
  const dia = f => (por[f] = por[f] || { g: [], p: [], c: [], e: [], d: [], h: [] });
  filas.forEach(r => dia(r.fecha).g.push(`${r.hora} ${r.valor_mgdl} mg/dL (${r.momento}); sensación: ${r.sensacion || '-'}; síntomas: ${(r.sintomas || []).join(', ') || '-'}; nota: ${r.nota || '-'}`));
  pesos.forEach(r => dia(r.fecha).p.push(r.kg + ' kg' + (r.nota ? ' (' + r.nota + ')' : '')));
  comidas.forEach(r => dia(r.fecha).c.push(`${r.tipo || 'comida'}: ${r.alimentos || '?'}${r.calorias != null ? ' · ' + r.calorias + ' kcal' : ''}${r.carbohidratos != null ? ' · HC ' + r.carbohidratos + ' g' : ''}`));
  sesiones.forEach(r => dia(r.fecha).e.push(`gym ${r.nombre}${r.min ? ' ' + Math.round(r.min) + ' min' : ''}`));
  entrenos.forEach(r => dia(r.fecha).e.push(`${r.tipo}${r.duracion_min ? ' ' + r.duracion_min + ' min' : ''}`));
  diario.forEach(r => dia(r.fecha).d.push(String(r.texto || '').slice(0, 300)));
  const nombreHab = Object.fromEntries(habs.map(h => [h.id, h.nombre]));
  logs.forEach(r => nombreHab[r.habito_id] && dia(r.fecha).h.push(nombreHab[r.habito_id]));
  const lineas = [];
  for (let i = dias; i >= 0; i--) {
    const f = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
    const x = por[f] || { g: [], p: [], c: [], e: [], d: [], h: [] };
    lineas.push(`# ${f}\n- Glucosa: ${x.g.length ? x.g.join(' | ') : 'SIN MEDICIÓN'}\n- Comidas anotadas: ${x.c.length ? x.c.join(' | ') : 'NINGUNA ANOTADA'}\n- Peso: ${x.p.join(', ') || 'no anotó'}\n- Movimiento: ${x.e.join(', ') || 'no anotó'}\n- Hábitos tildados: ${x.h.join(', ') || 'ninguno'} (de ${habs.length} activos)\n- Diario: ${x.d.join(' / ') || 'sin nota'}`);
  }
  const datos = lineas.join('\n');
  const prompt = `Sos el asistente de una app personal que es el "fiel reflejo" de la vida diaria de una persona (salud, comida, cuerpo, hábitos). Analizá TODO el conjunto de los últimos ${dias} días: glucemia capilar (Accu-Chek), lo que dijo sentir, comidas, peso, movimiento/entrenamiento, hábitos y diario. Respondé en español rioplatense, claro y concreto (máximo 400 palabras).

Perfil declarado: ${perfil?.condiciones ? perfil.condiciones : 'sin condiciones indicadas'}${perfil?.edad ? ', ' + perfil.edad + ' años' : ''}${perfil?.altura_cm ? ', ' + perfil.altura_cm + ' cm' : ''}${perfil?.objetivo ? ', objetivo de peso ' + perfil.objetivo + ' kg' : ''}.

Registro día por día ("SIN MEDICIÓN" y "NINGUNA ANOTADA" significan que la persona no anotó, NO que no haya comido ni medido):
${datos}

Reglas fundamentales:
- Es solo orientación para conversar con su médico/a. NO diagnostiques, NO indiques ni ajustes dosis de insulina u otros medicamentos, NO recomiendes suspender tratamientos.
- Basate únicamente en los datos de arriba. No inventes valores ni causas: hablá de posibles relaciones ("coincide con", "podría estar relacionado") y aclará cuando hay pocos datos.
- Relacioná: glucosa con lo comido antes (si está anotado), con el movimiento, el peso y cómo dijo sentirse. Señalá patrones (por ejemplo ayunas altas, bajones tras entrenar, picos tras ciertas comidas).
- Marcá con claridad valores menores a 70 o mayores a 250 mg/dL y los síntomas que los acompañaron.
- Si hay un valor menor a 54 o mayor a 400, o síntomas de alarma (confusión, desmayo, vómitos persistentes, dificultad para respirar), indicá buscar atención médica de urgencia ahora.
- Decí con amabilidad qué días o momentos faltó anotar (mediciones, comidas) porque eso limita el análisis, sin retar.
- Usá estas secciones con estos títulos: "Lo que se ve", "Cómo se conecta todo", "Lo que faltó anotar", "Para conversar con tu médico/a", "Un paso simple para hoy".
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
