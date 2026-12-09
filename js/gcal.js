// Progreso+ - Google Calendar por enlace iCal secreto (solo lectura).
let GCAL={conectado:null,meses:{},cargando:false,error:''};
function gcalMesKey(y,m){return y+'-'+String(m+1).padStart(2,'0')}
async function gcalEstadoCargar(){
  if(GCAL.cargando||GCAL.conectado!==null)return;
  GCAL.cargando=true;
  try{GCAL.conectado=(await api('gcalEstado')).conectado}catch(e){GCAL.conectado=false}
  GCAL.cargando=false;
  if(GCAL.conectado)gcalCargarMes();else if(view==='recordatorios')render();
}
async function gcalCargarMes(forzar){
  if(!GCAL.conectado||typeof calMonth==='undefined')return;
  const y=calMonth.getFullYear(),m=calMonth.getMonth(),k=gcalMesKey(y,m);
  if(GCAL.meses[k]&&!forzar)return;
  if(GCAL.cargando&&!forzar)return;
  GCAL.cargando=true;GCAL.error='';
  const pad=n=>String(n).padStart(2,'0'),ult=new Date(y,m+1,0).getDate();
  try{const r=await api('gcalEventos',{desde:`${y}-${pad(m+1)}-01`,hasta:`${y}-${pad(m+1)}-${pad(ult)}`});GCAL.meses[k]=r.eventos||[]}
  catch(e){GCAL.error=e.message||'No se pudo leer Google Calendar';GCAL.meses[k]=[]}
  GCAL.cargando=false;
  if(view==='recordatorios')render();
}
// Eventos de Google de un día (YYYY-MM-DD), ya cargados
function gcalDelDia(ds){const k=ds.slice(0,7).replace(/-0?(\d+)$/,'-$1');const arr=GCAL.meses[ds.slice(0,7)]||[];return arr.filter(e=>e.fecha===ds)}
function gcalItemHtml(e){return `<div class="item gcal-item"><div class="item-main"><span class="gcal-tag">Google</span> ${esc(e.titulo)}<div class="sub">${e.todoElDia?'Todo el día':(e.hora||'')+(e.hasta?' a '+e.hasta:'')}${e.lugar?' · '+esc(e.lugar):''}</div></div></div>`}
function gcalPanelHtml(){
  if(GCAL.conectado===null){setTimeout(gcalEstadoCargar,0);return '<p class="sub">Cargando…</p>'}
  if(GCAL.conectado)return `<p class="sub">Conectado. Ves tus eventos de Google en el calendario y en cada día. Es solo lectura: no se modifica nada en Google.</p>${GCAL.error?`<p class="sub" style="color:#b3261e">${esc(GCAL.error)}</p>`:''}<div class="actions" style="margin-top:8px"><button type="button" class="cancel" onclick="gcalQuitar()">Desconectar</button><button type="button" class="save" onclick="gcalCargarMes(true)">${GCAL.cargando?'Actualizando…':'Actualizar ahora'}</button></div>`;
  return `<p class="sub">Para ver tus eventos de Google Calendar acá:</p><ol class="sub gcal-pasos"><li>En Google Calendar (en la computadora) abrí <b>Configuración</b> y tocá tu calendario.</li><li>Bajá hasta <b>Integrar el calendario</b> y copiá la <b>Dirección secreta en formato iCal</b>.</li><li>Pegala acá abajo. Es solo lectura y no la compartas con nadie.</li></ol><label class="form-field">Dirección secreta (iCal)<input id="gcalUrl" type="password" autocomplete="off" placeholder="https://calendar.google.com/calendar/ical/…/basic.ics"></label><div class="actions"><button type="button" class="save" onclick="gcalConectar()">Conectar</button></div>`;
}
async function gcalConectar(){
  const el=document.getElementById('gcalUrl'),url=(el&&el.value||'').trim();
  if(!url)return say('Pegá primero el enlace');
  busy(1,'Conectando con Google Calendar…');
  try{const r=await api('gcalGuardar',{url});GCAL.conectado=true;GCAL.meses={};if(el)el.value='';say('Conectado: '+r.eventos+' eventos encontrados');await gcalCargarMes(true)}
  catch(e){say(e.message||'No se pudo conectar')}finally{busy(0);render()}
}
async function gcalQuitar(){
  if(!confirm('¿Desconectar Google Calendar? Se borra el enlace guardado.'))return;
  busy(1,'Desconectando…');
  try{await api('gcalQuitar');GCAL={conectado:false,meses:{},cargando:false,error:''};say('Desconectado')}
  catch(e){say(e.message||'No se pudo desconectar')}finally{busy(0);render()}
}
