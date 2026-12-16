// Progreso+ - Glucosa (Accu-Chek) y cómo me siento, con análisis orientativo de IA.
let GLUC=null,GLUC_AN=null,GLUC_BUSY=false;
const GLUC_MOMENTOS={ayunas:'En ayunas',despues_comer:'2 h después del almuerzo',antes_comer:'Antes de cenar',antes_dormir:'Antes de dormir',madrugada:'Madrugada',otro:'Otro momento'};
const GLUC_ELEGIBLES=['ayunas','despues_comer','antes_comer'];
// Rangos normales por momento (mg/dL): [mínimo, máximo]
const GLUC_RANGOS={ayunas:[80,130],despues_comer:[70,180],antes_comer:[70,160]};
const GLUC_SINTOMAS={bien:'Me siento bien',mareo:'Mareo',sudor:'Sudor frío',temblor:'Temblor',hambre:'Hambre intensa',sed:'Mucha sed',cansancio:'Cansancio',vision_borrosa:'Visión borrosa',dolor_cabeza:'Dolor de cabeza',irritabilidad:'Irritabilidad',ganas_de_orinar:'Ganas de orinar',nauseas:'Náuseas',ansiedad:'Ansiedad',sueno:'Sueño'};
// Referencia general solamente (no es un diagnóstico): bajo < 70, alto > 180, muy alto > 250
function glucEstado(v,m){const r=GLUC_RANGOS[m]||[70,180];return v<54?{c:'g-bajo',t:'Muy bajo'}:v<r[0]?{c:'g-bajo',t:'Bajo'}:v>250?{c:'g-alto',t:'Muy alto'}:v>r[1]?{c:'g-medio',t:'Alto'}:{c:'g-ok',t:'Normal'}}
async function glucCargar(){
  try{const [a,b]=await Promise.all([api('glucListar'),api('glucAnalisisListar')]);GLUC=a;GLUC_AN=b}
  catch(e){GLUC=[];GLUC_AN=[]}
  if(typeof view!=='undefined'&&(view==='fisico'||view==='hub'))render();
}
function cuerpoGlucosaHtml(){
  if(GLUC===null)setTimeout(glucCargar,0);
  const L=GLUC||[];
  const ult=L[0];
  const sem=L.filter(x=>x.fecha>=new Date(Date.now()-7*864e5).toISOString().slice(0,10));
  const prom=sem.length?Math.round(sem.reduce((a,x)=>a+x.valor_mgdl,0)/sem.length):null;
  const mn=sem.length?Math.min(...sem.map(x=>x.valor_mgdl)):null,mx=sem.length?Math.max(...sem.map(x=>x.valor_mgdl)):null;
  const big=ult?`<div class="gl-ult ${glucEstado(ult.valor_mgdl,ult.momento).c}"><b>${ult.valor_mgdl}</b><span>mg/dL</span><small>${glucEstado(ult.valor_mgdl,ult.momento).t} · ${esc(GLUC_MOMENTOS[ult.momento]||'')} · ${fmt(ult.fecha)} ${ult.hora}</small></div>`:'<div class="empty">Todavía no cargaste ninguna medición.</div>';
  const stats=sem.length?`<div class="gl-stats"><div><small>Promedio 7 días</small><b>${prom}</b></div><div><small>Mínimo</small><b>${mn}</b></div><div><small>Máximo</small><b>${mx}</b></div><div><small>Mediciones</small><b>${sem.length}</b></div></div>`:'';
  const lista=L.slice(0,8).map(x=>`<div class="item"><div class="item-main" style="cursor:pointer" onclick="abrirGlucosa('${x.id}')"><span class="gl-dot ${glucEstado(x.valor_mgdl,x.momento).c}"></span><b>${x.valor_mgdl} mg/dL</b> · ${esc(GLUC_MOMENTOS[x.momento]||'')}<div class="sub">${fmt(x.fecha)} ${x.hora}${x.sintomas&&x.sintomas.length?' · '+x.sintomas.map(s=>GLUC_SINTOMAS[s]||s).join(', '):''}${x.sensacion?' · “'+esc(x.sensacion.slice(0,70))+(x.sensacion.length>70?'…':'')+'”':''}</div></div><button class="more" onclick="abrirGlucosa('${x.id}')" aria-label="Editar medición">•••</button></div>`).join('');
  const an=(GLUC_AN||[])[0];
  const analisis=an?`<div class="gl-an"><div class="gl-an-h">Último análisis · ${fmt(an.creado.slice(0,10))} <span class="sub">(${fmt(an.desde)} a ${fmt(an.hasta)})</span></div><div class="gl-an-t">${esc(an.texto)}</div></div>`:'';
  return `<details class="mod-sec" id="glucosa" open><summary><h2>Glucosa y cómo me siento</h2><span class="mod-sec-action" onclick="event.stopPropagation()"><button class="link" onclick="abrirGlucosa()">+ Cargar</button></span></summary><div class="mod-sec-body">${big}${stats}${lista}<button class="link tm-btn" style="width:100%;margin-top:10px;text-align:center" ${GLUC_BUSY?'disabled':''} onclick="glucAnalizar()">${GLUC_BUSY?'Analizando…':'✦ Analizar todo con IA (14 días)'}</button>${analisis}<p class="sub gl-aviso">La IA mira juntos tu glucosa, comidas, peso, movimiento, hábitos y diario, y te marca lo que faltó anotar. Es solo orientación para hablar con tu médico/a. No diagnostica ni indica dosis de medicación. Si te sentís mal o tenés valores muy bajos o muy altos, buscá atención médica.</p></div></details>`;
}
function abrirGlucosa(id){
  const x=id&&GLUC?GLUC.find(r=>r.id===id):null;const r=x||{};
  const ahora=new Date(),hh=String(ahora.getHours()).padStart(2,'0')+':'+String(ahora.getMinutes()).padStart(2,'0');
  const d=$('#modal');
  d.innerHTML=`<form method="dialog" onsubmit="return false"><h2>${x?'Editar medición':'Nueva medición'}</h2>
<div class="form-field">¿Cuándo te medís?<div class="chip-group" id="glM" data-v="${GLUC_ELEGIBLES.includes(r.momento)||!x?(r.momento||glucMomentoAhora()):r.momento}">${GLUC_ELEGIBLES.map(k=>`<button type="button" class="chip ${(r.momento||glucMomentoAhora())===k?'on':''}" data-m="${k}" onclick="glucElegir(this)">${GLUC_MOMENTOS[k]}</button>`).join('')}</div><small class="sub" id="glRango"></small></div>
<label class="form-field">Valor del Accu-Chek (mg/dL)<input id="glV" type="number" inputmode="numeric" min="20" max="600" placeholder="Ej. 112" value="${r.valor_mgdl||''}"></label>
<label class="form-field">Fecha<input id="glF" type="date" value="${r.fecha||today()}"></label>
<label class="form-field">Hora<input id="glH" type="time" value="${r.hora||hh}"></label>
<details class="gl-mas" ${x?'open':''}><summary>Cómo me siento y más detalles (opcional)</summary>
<div class="form-field">¿Qué sentís? (tocá los que apliquen)<div class="chip-group" id="glS">${Object.entries(GLUC_SINTOMAS).map(([k,l])=>`<button type="button" class="chip ${(r.sintomas||[]).includes(k)?'on':''}" data-s="${k}" onclick="this.classList.toggle('on')">${l}</button>`).join('')}</div></div>
<label class="form-field">Con tus palabras<textarea id="glSe" placeholder="Ej. me sentí mareado después del almuerzo">${esc(r.sensacion||'')}</textarea></label>
<label class="form-field">Nota (comida, medicación, ejercicio…)<input id="glN" placeholder="Opcional" value="${esc(r.nota||'')}"></label></details>
<div class="actions">${x?'<button type="button" class="danger" onclick="glucBorrar(\''+x.id+'\')">Eliminar</button>':''}<button type="button" class="cancel" onclick="$(\'#modal\').close()">Cancelar</button><button type="button" class="save" onclick="glucGuardar(${x?"'"+x.id+"'":''})">Guardar</button></div></form>`;
  d.showModal();glucRango();setTimeout(()=>{const e=document.getElementById("glV");if(e&&!e.value)e.focus()},60);
}
function glucMomentoAhora(){const h=new Date().getHours();return h<10?'ayunas':h<19?'despues_comer':'antes_comer'}
function glucElegir(b){const c=$('#glM');c.dataset.v=b.dataset.m;c.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x===b));glucRango()}
function glucRango(){const m=$('#glM').dataset.v,r=GLUC_RANGOS[m];const e=$('#glRango');if(e&&r)e.textContent='Normal: '+r[0]+' a '+r[1]+' mg/dL'}
async function glucGuardar(id){
  const v=Math.round(Number($('#glV').value));
  if(!(v>=20&&v<=600))return say('Escribí el valor entre 20 y 600 mg/dL');
  const p={id:id||undefined,valor_mgdl:v,fecha:$('#glF').value,hora:$('#glH').value,momento:$('#glM').dataset.v,sensacion:$('#glSe').value,nota:$('#glN').value,sintomas:[...document.querySelectorAll('#glS .chip.on')].map(b=>b.dataset.s)};
  busy(1,'Guardando…');
  try{await api('glucGuardar',p);GLUC=await api('glucListar');$('#modal').close();render();
    say(v<70?'Guardado. Es un valor bajo: seguí las indicaciones de tu médico/a':v>(GLUC_RANGOS[p.momento]||[0,180])[1]&&v<=250?'Guardado. Está por encima de tu rango para ese momento':v>250?'Guardado. Es un valor muy alto: consultá a tu médico/a':'Medición guardada')}
  catch(e){say(e.message||'No se pudo guardar')}finally{busy(0)}
}
async function glucBorrar(id){
  if(!confirm('¿Eliminar esta medición? No se puede deshacer.'))return;
  busy(1,'Eliminando…');
  try{await api('glucBorrar',{id});GLUC=await api('glucListar');$('#modal').close();render();say('Eliminada')}
  catch(e){say(e.message||'No se pudo eliminar')}finally{busy(0)}
}
async function glucAnalizar(){
  if(GLUC_BUSY)return;if(!GLUC||GLUC.length<3)return say('Cargá al menos 3 mediciones para analizarlas');
  GLUC_BUSY=true;render();busy(1,'Analizando tus mediciones…');
  try{const a=await api('glucAnalizar',{dias:14});GLUC_AN=[a,...(GLUC_AN||[])];say('Análisis listo')}
  catch(e){say(e.message||'No se pudo analizar')}finally{busy(0);GLUC_BUSY=false;render()}
}
