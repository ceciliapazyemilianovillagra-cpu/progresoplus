// Progreso+ - Google Calendar (OAuth): cada tarea se guarda también en tu calendario y ves tus eventos de Google en la Agenda.
let GCAL={conectado:null,cuenta:null,meses:{},cargando:false,error:''};
function gcalMesKey(y,m){return y+'-'+String(m+1).padStart(2,'0')}
async function gcalEstadoCargar(){
  if(GCAL.cargando||GCAL.conectado!==null)return;
  GCAL.cargando=true;
  try{const e=await api('gcalEstado');GCAL.conectado=e.conectado;GCAL.cuenta=e.cuenta||null}catch(_){GCAL.conectado=false}
  GCAL.cargando=false;
  if(GCAL.conectado&&typeof calMonth!=='undefined')gcalCargarMes();else if(view==='recordatorios')render();
}
async function gcalCargarMes(forzar){
  if(!GCAL.conectado||typeof calMonth==='undefined')return;
  const y=calMonth.getFullYear(),m=calMonth.getMonth(),k=gcalMesKey(y,m);
  if(GCAL.meses[k]&&!forzar)return;
  if(GCAL.cargando&&!forzar)return;
  GCAL.cargando=true;GCAL.error='';
  const pad=n=>String(n).padStart(2,'0'),ult=new Date(y,m+1,0).getDate();
  try{const r=await api('gcalEventos',{desde:`${y}-${pad(m+1)}-01`,hasta:`${y}-${pad(m+1)}-${pad(ult)}`});if(r.conectado===false)GCAL.conectado=false;GCAL.meses[k]=r.eventos||[]}
  catch(e){GCAL.error=e.message||'No se pudo leer Google Calendar';GCAL.meses[k]=[];if(/reconectar/i.test(GCAL.error))GCAL.conectado=false}
  GCAL.cargando=false;
  if(view==='recordatorios')render();
}
function gcalDelDia(ds){return (GCAL.meses[ds.slice(0,7)]||[]).filter(e=>e.fecha===ds)}
function gcalItemHtml(e){return `<div class="item gcal-item"><div class="item-main"><span class="gcal-tag">Google</span> ${esc(e.titulo)}<div class="sub">${e.todoElDia?'Todo el día':(e.hora||'')+(e.hasta?' a '+e.hasta:'')}${e.lugar?' · '+esc(e.lugar):''}</div></div></div>`}
async function gcalConectarInicio(){
  busy(1,'Abriendo Google…');
  try{const r=await api('gcalAuthUrl');location.href=r.url}
  catch(e){busy(0);say(e.message||'No se pudo iniciar la conexión')}
}
function gcalPanelHtml(){
  if(GCAL.conectado===null){setTimeout(gcalEstadoCargar,0);return '<p class="sub">Cargando…</p>'}
  if(GCAL.conectado)return `<p class="sub">Conectado${GCAL.cuenta?' con <b>'+esc(GCAL.cuenta)+'</b>':''}. Cada tarea que crees se guarda también en tu Google Calendar, y ves tus eventos de Google en el calendario y en cada día.</p>${GCAL.error?`<p class="sub" style="color:#b3261e">${esc(GCAL.error)}</p>`:''}<div class="actions" style="margin-top:8px"><button type="button" class="cancel" onclick="gcalQuitar()">Desconectar</button><button type="button" class="cancel" onclick="gcalConectarInicio()">Reconectar</button><button type="button" class="save" onclick="gcalCargarMes(true)">${GCAL.cargando?'Actualizando…':'Actualizar ahora'}</button></div>`;
  return `<p class="sub">Conectá tu cuenta de Google para que cada tarea se guarde en tu calendario y veas tus eventos acá. Google te va a pedir permiso para ver y crear eventos.</p>${GCAL.error?`<p class="sub" style="color:#b3261e">${esc(GCAL.error)}</p>`:''}<div class="actions"><button type="button" class="save" onclick="gcalConectarInicio()">Conectar con Google</button></div><p class="sub">Si Google te pide volver a entrar (pasa cada 7 días mientras la app está en modo prueba), tocá este botón.</p>`;
}
// Aviso dentro del formulario de tarea
function tareaGoogleNota(){
  if(GCAL.conectado)return `<div class="gc-note"><span>Se guarda en tu Google Calendar${GCAL.cuenta?' ('+esc(GCAL.cuenta)+')':''}</span></div>`;
  if(GCAL.conectado===null){setTimeout(gcalEstadoCargar,0);return '<div class="gc-note"><span>Revisando Google Calendar…</span></div>'}
  return `<div class="gc-note off"><span>Google Calendar no está conectado: esta tarea no va a aparecer allá.</span><button type="button" class="link" onclick="$('#modal').close();gcalConectarInicio()">Conectar</button></div>`;
}
async function gcalQuitar(){
  if(!confirm('¿Desconectar Google Calendar? Las tareas nuevas dejarán de guardarse allá.'))return;
  busy(1,'Desconectando…');
  try{await api('gcalQuitar');GCAL={conectado:false,cuenta:null,meses:{},cargando:false,error:''};say('Desconectado')}
  catch(e){say(e.message||'No se pudo desconectar')}finally{busy(0);render()}
}
// Vuelta desde Google: #gcal=ok | cancelado | error
(function(){
  const m=location.hash.match(/^#gcal=(\w+)/);if(!m)return;
  history.replaceState(null,'',location.pathname+location.search);
  let n=0;const t=setInterval(()=>{
    if(typeof AUTH!=='undefined'&&AUTH&&AUTH.user){clearInterval(t);GCAL.conectado=null;view='recordatorios';render();gcalEstadoCargar();say(m[1]==='ok'?'Google Calendar conectado':m[1]==='cancelado'?'Cancelaste la conexión con Google':'No se pudo conectar con Google. Probá de nuevo')}
    else if(++n>50)clearInterval(t);
  },300);
})();
