// Actividad artística (Impulso Musical). Una tabla flexible: arte_registros(tipo, datos jsonb).
// Solo para administradores. Las acciones las llama _extra.js desde su "default:".

import { manejarGlucosa } from './_glucosa.js';

const TIPOS = ['config', 'tarea', 'contenido', 'contacto', 'oferta', 'presupuesto', 'movimiento', 'revision'];
const MAX_LOTE = 250;
const MAX_JSON = 24000;

function limpiar(datos) {
  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) throw Error('Datos inválidos');
  const s = JSON.stringify(datos);
  if (s.length > MAX_JSON) throw Error('El registro es demasiado grande');
  return JSON.parse(s);
}
const tipoOk = t => { t = String(t || ''); if (!TIPOS.includes(t)) throw Error('Tipo inválido'); return t; };
const fila = r => ({ ...r.datos, id: r.id, tipo: r.tipo, creado: r.creado, actualizado: r.actualizado });

export async function manejarArte(action, p, user, sql) {
  if (!['arteListar', 'arteGuardar', 'arteGuardarLote', 'arteBorrar'].includes(action)) return await manejarGlucosa(action, p, user, sql);
  const [cuenta] = await sql`SELECT rol FROM usuarios WHERE id=${user.id}`;
  if (!cuenta || cuenta.rol !== 'admin') throw Error('Este módulo es solo para el administrador');

  if (action === 'arteListar') {
    const filas = await sql`SELECT id::text, tipo, datos, creado::text, actualizado::text FROM arte_registros WHERE usuario_id=${user.id} ORDER BY creado`;
    return { handled: true, data: filas.map(fila) };
  }
  if (action === 'arteGuardar') {
    const tipo = tipoOk(p.tipo), datos = limpiar(p.datos);
    if (p.id) {
      const [r] = await sql`UPDATE arte_registros SET datos=${sql.json(datos)}, actualizado=now() WHERE id=${p.id} AND usuario_id=${user.id} AND tipo=${tipo} RETURNING id::text, tipo, datos, creado::text, actualizado::text`;
      if (!r) throw Error('No se encontró el registro');
      return { handled: true, data: fila(r) };
    }
    if (tipo === 'config') {
      const [ya] = await sql`SELECT id FROM arte_registros WHERE usuario_id=${user.id} AND tipo='config' LIMIT 1`;
      if (ya) throw Error('Ya existe la configuración');
    }
    const [r] = await sql`INSERT INTO arte_registros(usuario_id,tipo,datos) VALUES (${user.id},${tipo},${sql.json(datos)}) RETURNING id::text, tipo, datos, creado::text, actualizado::text`;
    return { handled: true, data: fila(r) };
  }
  if (action === 'arteGuardarLote') {
    const items = Array.isArray(p.items) ? p.items : [];
    if (!items.length) return { handled: true, data: [] };
    if (items.length > MAX_LOTE) throw Error('Demasiados registros juntos');
    const filas = items.map(i => ({ usuario_id: user.id, tipo: tipoOk(i.tipo), datos: sql.json(limpiar(i.datos)) }));
    if (filas.some(f => f.tipo === 'config')) {
      const [ya] = await sql`SELECT id FROM arte_registros WHERE usuario_id=${user.id} AND tipo='config' LIMIT 1`;
      if (ya) throw Error('El plan ya fue creado');
    }
    const ins = await sql`INSERT INTO arte_registros ${sql(filas, 'usuario_id', 'tipo', 'datos')} RETURNING id::text, tipo, datos, creado::text, actualizado::text`;
    return { handled: true, data: ins.map(fila) };
  }
  // arteBorrar
  const [r] = await sql`DELETE FROM arte_registros WHERE id=${p.id} AND usuario_id=${user.id} RETURNING id::text`;
  if (!r) throw Error('No se encontró el registro');
  return { handled: true, data: { id: r.id } };
}
