// Progreso+ - Calendario propio (semana y mes) para usar cómodo desde la compu.
// Las tareas se crean y se mueven acá; el aviso por WhatsApp sigue funcionando igual.
let CAL={modo:'semana',ancla:null};
const CAL_H0=6,CAL_H1=23,CAL_PX=48;
function calFechaDe(x){return x.vencimiento?x.vencimiento.slice(0,10):x.fecha}
function calLunes(ds){const x=new Date(ds+'T12:00:00');x.setDate(x.getDate()-((x.getDay()+6)%7));return x}
function calSumar(ds,n){const x=new Date(ds+'T12:00:00');x.setDate(x.getDate()+n);return ymd(x)}
function calModo(m){CAL.modo=m;render()}
function calIr(dir){
  if(!CAL.ancla)CAL.ancla=today();
  if(CAL.modo==='semana')CAL.ancla=calSumar(CAL.ancla,7*dir);
  else{const x=new Date(CAL.ancla+'T12:00:00');x.setMonth(x.getMonth()+dir,1);CAL.ancla=ymd(x)}
  render();
}
function calHoyGrande(){CAL.ancla=today();render()}
function calNuevo(ds,hora){
  openForm('tareas');
  setTimeout(()=>{const f=document.querySelector('#modal [name=fecha]'),h=document.querySelector('#modal [name=hora]');if(f)f.value=ds;if(h&&hora)h.value=hora},60);
}
function calGEventos(ds0,ds1){
  if(typeof GCAL==='undefined'||!GCAL.conectado)return [];
  const out=[];for(let d=ds0;d<=ds1;d=calSumar(d,1))out.push(...gcalDelDia(d));return out;
}
function calCargarGoogle(ds0){
  if(typeof GCAL==='undefined')return;
  if(GCAL.conectado===null){setTimeout(gcalEstadoCargar,0);return}
  if(!GCAL.conectado)return;
  const d=new Date(ds0+'T12:00:00');
  if(typeof calMonth!=='undefined'&&(calMonth.getFullYear()!==d.getFullYear()||calMonth.getMonth()!==d.getMonth())){calMonth=new Date(d.getFullYear(),d.getMonth(),1)}
  if(!GCAL.meses[gcalMesKey(d.getFullYear(),d.getMonth())])setTimeout(gcalCargarMes,0);
}
function calChip(x){
  const hora=x.vencimiento?x.vencimiento.slice(11,16):'';
  return `<div class="cg-ev ${x.hecha?'done':''} cat-${x.categoria||'personal'}" draggable="true" data-id="${x.id}" ondragstart="calArrastre(event,'${x.id}')" onclick="event.stopPropagation();openForm('tareas','${x.id}')" title="${esc(x.texto)}">${hora?'<b>'+hora+'</b> ':''}${esc(tt(x.texto)[0])}${x.alerta?' <i>WA</i>':''}</div>`;
}
function calArrastre(ev,id){ev.dataTransfer.setData('text/plain',id);ev.dataTransfer.effectAllowed='move'}
async function calSoltar(ev,ds,hora){
  ev.preventDefault();ev.currentTarget.classList.remove('over');
  const id=ev.dataTransfer.getData('text/plain'),x=DB.tareas.find(t=>String(t.id)===id);if(!x)return;
  const h=hora||(x.vencimiento?x.vencimiento.slice(11,16):null);
  const p={id:x.id,texto:x.texto,fecha:ds,vencimiento:h?ds+'T'+h:null,alerta:!!x.alerta,categoria:x.categoria||'personal',monto:x.monto||'',detalle:x.detalle||''};
  if(x.alerta){
    const av=x.aviso?x.aviso:null;
    if(av){const dif=Math.round((Date.parse(ds)-Date.parse(calFechaDe(x)))/864e5);p.aviso=calSumar(av.slice(0,10),dif)+'T'+av.slice(11,16)}
    else p.aviso=ds+'T'+(h||'09:00');
  }
  await act('updateTarea',p,'Tarea movida al '+fmt(ds)+(h?' a las '+h:''));
}
function calOver(ev){ev.preventDefault();ev.currentTarget.classList.add('over')}
function calOut(ev){ev.currentTarget.classList.remove('over')}
function calSemanaHtml(){
  const lun=ymd(calLunes(CAL.ancla)),dias=[...Array(7)].map((_,i)=>calSumar(lun,i)),hoy=today();
  const ts=DB.tareas.filter(x=>dias.includes(calFechaDe(x))),g=calGEventos(dias[0],dias[6]);
  const DOW=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
  let cab=`<div class="cg-corner"></div>`+dias.map((d,i)=>`<div class="cg-dh ${d===hoy?'hoy':''}" onclick="calNuevo('${d}')"><small>${DOW[i]}</small><b>${+d.slice(8)}</b></div>`).join('');
  // fila "sin hora / todo el día"
  let sinh=`<div class="cg-hlabel">sin hora</div>`+dias.map(d=>{
    const a=ts.filter(x=>calFechaDe(x)===d&&!x.vencimiento).map(calChip).join(''),gg=g.filter(e=>e.fecha===d&&e.todoElDia).map(e=>`<div class="cg-ev gcal">${esc(e.titulo)}</div>`).join('');
    return `<div class="cg-allday" ondragover="calOver(event)" ondragleave="calOut(event)" ondrop="calSoltar(event,'${d}',null)" onclick="calNuevo('${d}')">${a}${gg}</div>`}).join('');
  let cuerpo='';
  for(let h=CAL_H0;h<=CAL_H1;h++){
    const hh=String(h).padStart(2,'0')+':00';
    cuerpo+=`<div class="cg-hlabel">${hh}</div>`+dias.map(d=>{
      const a=ts.filter(x=>calFechaDe(x)===d&&x.vencimiento&&+x.vencimiento.slice(11,13)===h).map(calChip).join('');
      const gg=g.filter(e=>e.fecha===d&&!e.todoElDia&&e.hora&&+e.hora.slice(0,2)===h).map(e=>`<div class="cg-ev gcal"><b>${e.hora}</b> ${esc(e.titulo)}</div>`).join('');
      return `<div class="cg-cell ${d===hoy?'hoy':''}" ondragover="calOver(event)" ondragleave="calOut(event)" ondrop="calSoltar(event,'${d}','${hh}')" onclick="calNuevo('${d}','${hh}')">${a}${gg}</div>`}).join('');
  }
  return `<div class="cg-sem"><div class="cg-grid cg-head">${cab}</div><div class="cg-grid">${sinh}</div><div class="cg-scroll"><div class="cg-grid">${cuerpo}</div></div></div>`;
}
function calMesHtml(){
  const a=new Date(CAL.ancla+'T12:00:00'),y=a.getFullYear(),m=a.getMonth(),lun0=ymd(calLunes(ymd(new Date(y,m,1))));
  const sem=Math.ceil((((new Date(y,m,1).getDay()+6)%7)+new Date(y,m+1,0).getDate())/7),hoy=today();
  const ult=calSumar(lun0,sem*7-1),ts=DB.tareas,g=calGEventos(lun0,ult);
  let c='';
  for(let i=0;i<sem*7;i++){
    const d=calSumar(lun0,i),fuera=+d.slice(5,7)-1!==m;
    const t=ts.filter(x=>calFechaDe(x)===d).sort((p,q)=>String(p.vencimiento||'').localeCompare(String(q.vencimiento||''))),ge=g.filter(e=>e.fecha===d);
    const vis=t.slice(0,3).map(calChip).join(''),mas=t.length+ge.length-Math.min(3,t.length);
    c+=`<div class="cg-mc ${fuera?'fuera':''} ${d===hoy?'hoy':''}" ondragover="calOver(event)" ondragleave="calOut(event)" ondrop="calSoltar(event,'${d}',null)" onclick="calNuevo('${d}')"><b>${+d.slice(8)}</b>${vis}${mas>0?`<small>+${mas} más</small>`:''}</div>`;
  }
  return `<div class="cg-mes"><div class="cg-mdow">${['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(d=>`<span>${d}</span>`).join('')}</div><div class="cg-mgrid">${c}</div></div>`;
}
VIEWS.calendario=function(){
  if(!CAL.ancla)CAL.ancla=today();
  const a=new Date(CAL.ancla+'T12:00:00');
  let tit;
  if(CAL.modo==='semana'){const l=calLunes(CAL.ancla),f=new Date(l.getTime()+6*864e5);tit=l.toLocaleDateString('es-AR',{day:'numeric',month:'short'})+' al '+f.toLocaleDateString('es-AR',{day:'numeric',month:'short',year:'numeric'})}
  else tit=a.toLocaleDateString('es-AR',{month:'long',year:'numeric'});
  calCargarGoogle(CAL.modo==='semana'?ymd(calLunes(CAL.ancla)):CAL.ancla);
  return `<div class="module-head rec-head"><div><button class="link" onclick="go('hub')">‹ Inicio</button><h1>Calendario</h1><p>Tocá un horario para crear una tarea. Arrastrá una tarea para moverla de día u hora.</p></div><button class="btn-b" onclick="openForm('tareas')">+ Nueva tarea</button></div>
<div class="cg-bar"><div class="cg-nav"><button onclick="calIr(-1)" aria-label="Anterior">‹</button><button onclick="calHoyGrande()">Hoy</button><button onclick="calIr(1)" aria-label="Siguiente">›</button><b>${tit}</b></div><div class="chip-group"><button class="chip ${CAL.modo==='semana'?'on':''}" onclick="calModo('semana')">Semana</button><button class="chip ${CAL.modo==='mes'?'on':''}" onclick="calModo('mes')">Mes</button></div></div>
${CAL.modo==='semana'?calSemanaHtml():calMesHtml()}`;
};
