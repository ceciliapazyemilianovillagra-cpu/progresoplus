// Progreso+ - temporizador de intervalos (estilo CrossFit) con pitidos.
// Se arma solo a partir de una rutina (ejercicios, series y descansos) o a mano (trabajo / descanso / rondas).
let TM=null,TM_AUDIO=null,TM_LOCK=null;
function tmAudio(){try{if(!TM_AUDIO)TM_AUDIO=new (window.AudioContext||window.webkitAudioContext)();if(TM_AUDIO.state==='suspended')TM_AUDIO.resume()}catch(_){}return TM_AUDIO}
// pip(frecuencia, duracion en segundos, volumen)
function pip(freq,dur,vol){
  freq=freq||880;dur=dur||.12;vol=vol==null?.28:vol;
  const c=tmAudio();
  if(c){try{const o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=freq;g.gain.setValueAtTime(vol,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+dur);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+dur+.03)}catch(_){}}
  try{if(navigator.vibrate)navigator.vibrate(dur>.25?[180]:[50])}catch(_){}
}
function tmSeg(s){s=Math.max(0,Math.round(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function tmPasosLibres(prep,trabajo,descanso,rondas,nombre){
  const p=[];if(prep>0)p.push({t:'prep',seg:prep,n:'Prepárate',sub:''});
  for(let r=1;r<=rondas;r++){p.push({t:'trabajo',seg:trabajo,n:nombre||'Trabajo',sub:'Ronda '+r+' de '+rondas});if(descanso>0&&r<rondas)p.push({t:'descanso',seg:descanso,n:'Descanso',sub:'Sigue la ronda '+(r+1)})}
  return p;
}
// Una serie de trabajo por cada serie de cada ejercicio, con el descanso que ya tiene cargado la rutina.
function tmPasosDia(dia,prep,trabajo){
  const p=[],ejs=dia.ejercicios||[];
  if(prep>0)p.push({t:'prep',seg:prep,n:'Prepárate',sub:ejs[0]?'Empieza: '+ejs[0].nombre:''});
  ejs.forEach((e,i)=>{
    const n=Math.max(1,Number(e.series)||1);
    for(let s=1;s<=n;s++){
      p.push({t:'trabajo',seg:trabajo,n:e.nombre,sub:'Serie '+s+' de '+n+(e.repeticiones?' · '+e.repeticiones+' reps':'')});
      const ultimo=i===ejs.length-1&&s===n;
      if(!ultimo)p.push({t:'descanso',seg:Number(e.descanso_seg)||60,n:'Descanso',sub:'Sigue: '+(s<n?e.nombre+' (serie '+(s+1)+')':ejs[i+1].nombre)});
    }
  });
  return p;
}
// Pantalla para configurar. Con diaId arma el temporizador desde esa rutina; sin diaId es libre.
function abrirTemporizador(diaId){
  const dia=diaId&&typeof RUTINA_SEL!=='undefined'&&RUTINA_SEL?RUTINA_SEL.dias.find(d=>d.id===diaId):null;
  const d=$('#modal');
  const num=(id,label,val,min)=>`<label class="form-field">${label}<input id="${id}" type="number" inputmode="numeric" min="${min}" value="${val}"></label>`;
  const presets=dia?'':`<div class="chip-group tm-presets"><button type="button" class="chip" onclick="tmPreset(10,20,10,8)">Tabata 20/10 × 8</button><button type="button" class="chip" onclick="tmPreset(10,40,20,6)">CrossFit 40/20 × 6</button><button type="button" class="chip" onclick="tmPreset(10,60,0,10)">EMOM 10 min</button></div>`;
  d.innerHTML=`<form method="dialog" onsubmit="return false"><h2>${dia?'Temporizador · '+esc(dia.nombre):'Temporizador de intervalos'}</h2>${dia?`<p class="sub" style="margin:0 0 12px">Se arma solo con los ejercicios, las series y los descansos de esta rutina. Elegí cuánto dura cada serie.</p>`:presets}${num('tmPrep','Preparación (segundos)',10,0)}${num('tmTrab','Trabajo por serie (segundos)',dia?40:40,5)}${dia?'':num('tmDesc','Descanso (segundos)',20,0)+num('tmRond','Rondas',8,1)}<div class="actions"><button type="button" class="cancel" onclick="$('#modal').close()">Cancelar</button><button type="button" class="save" onclick="tmEmpezar('${diaId||''}')">Empezar</button></div></form>`;
  d.showModal();
}
function tmPreset(prep,trab,desc,ron){$('#tmPrep').value=prep;$('#tmTrab').value=trab;$('#tmDesc').value=desc;$('#tmRond').value=ron}
function tmEmpezar(diaId){
  const n=(id,def)=>{const e=$('#'+id);const v=e?parseInt(e.value,10):NaN;return Number.isFinite(v)&&v>=0?v:def};
  const prep=n('tmPrep',10),trab=Math.max(5,n('tmTrab',40));
  let pasos,titulo;
  if(diaId&&typeof RUTINA_SEL!=='undefined'&&RUTINA_SEL){const dia=RUTINA_SEL.dias.find(x=>x.id===diaId);if(!dia||!dia.ejercicios.length)return say('Esta rutina no tiene ejercicios');pasos=tmPasosDia(dia,prep,trab);titulo=dia.nombre}
  else{const desc=n('tmDesc',20),ron=Math.max(1,n('tmRond',8));pasos=tmPasosLibres(prep,trab,desc,ron,'Trabajo');titulo='Intervalos'}
  $('#modal').close();
  tmIniciar(pasos,titulo);
}
function tmIniciar(pasos,titulo){
  tmCerrar(true);
  tmAudio();
  TM={pasos,i:0,fin:0,pausa:false,resto:0,titulo,ult:-1,total:pasos.reduce((a,x)=>a+x.seg,0)};
  try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{TM_LOCK=l}).catch(()=>{})}catch(_){}
  const ov=document.createElement('div');ov.id='tmOv';ov.className='tm-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Temporizador');
  ov.innerHTML=`<div class="tm-top"><span id="tmTitulo"></span><button class="tm-x" aria-label="Salir del temporizador" onclick="if(confirm('¿Salir del temporizador?'))tmCerrar()">✕</button></div><div class="tm-fase" id="tmFase"></div><div class="tm-tiempo" id="tmTiempo">00:00</div><div class="tm-nombre" id="tmNombre"></div><div class="tm-sub" id="tmSub"></div><div class="tm-barra"><i id="tmBarra"></i></div><div class="tm-resta" id="tmResta"></div><div class="tm-botones"><button onclick="tmAtras()" aria-label="Paso anterior">‹ Atrás</button><button id="tmPausaBtn" class="tm-main" onclick="tmPausa()">Pausa</button><button onclick="tmSaltar()" aria-label="Saltar este paso">Saltar ›</button></div>`;
  document.body.appendChild(ov);document.body.classList.add('tm-abierto');
  tmCargar(0);
  TM.iv=setInterval(tmTick,200);
}
function tmCargar(i){
  TM.i=i;const p=TM.pasos[i];TM.fin=Date.now()+p.seg*1000;TM.ult=-1;
  pip(p.t==='trabajo'?1320:p.t==='descanso'?620:880,.5,.32);
  tmPintar();
}
function tmTick(){
  if(!TM||TM.pausa)return;
  const rest=TM.fin-Date.now(),s=Math.max(0,Math.ceil(rest/1000));
  if(s!==TM.ult){TM.ult=s;if(s>0&&s<=3)pip(880,.1,.26)}
  if(rest<=0){if(TM.i>=TM.pasos.length-1)return tmTerminar();tmCargar(TM.i+1);return}
  tmPintar();
}
function tmPintar(){
  if(!TM)return;const ov=$('#tmOv');if(!ov)return;
  const p=TM.pasos[TM.i],rest=TM.pausa?TM.resto:Math.max(0,TM.fin-Date.now());
  ov.dataset.fase=p.t;
  $('#tmTitulo').textContent=TM.titulo;
  $('#tmFase').textContent=p.t==='trabajo'?'¡DALE!':p.t==='descanso'?'DESCANSO':'PREPARATE';
  $('#tmTiempo').textContent=tmSeg(Math.ceil(rest/1000));
  $('#tmNombre').textContent=p.n;$('#tmSub').textContent=p.sub||'';
  let hechos=0;for(let k=0;k<TM.i;k++)hechos+=TM.pasos[k].seg;hechos+=p.seg-rest/1000;
  $('#tmBarra').style.width=Math.min(100,Math.max(0,hechos/TM.total*100))+'%';
  let falta=rest/1000;for(let k=TM.i+1;k<TM.pasos.length;k++)falta+=TM.pasos[k].seg;
  $('#tmResta').textContent='Paso '+(TM.i+1)+' de '+TM.pasos.length+' · faltan '+tmSeg(falta);
}
function tmPausa(){
  if(!TM)return;
  if(TM.pausa){TM.pausa=false;TM.fin=Date.now()+TM.resto;$('#tmPausaBtn').textContent='Pausa'}
  else{TM.pausa=true;TM.resto=Math.max(0,TM.fin-Date.now());$('#tmPausaBtn').textContent='Seguir'}
  tmPintar();
}
function tmSaltar(){if(!TM)return;if(TM.i>=TM.pasos.length-1)return tmTerminar();TM.pausa=false;$('#tmPausaBtn').textContent='Pausa';tmCargar(TM.i+1)}
function tmAtras(){if(!TM)return;TM.pausa=false;$('#tmPausaBtn').textContent='Pausa';tmCargar(Math.max(0,TM.i-1))}
function tmTerminar(){
  if(!TM)return;clearInterval(TM.iv);
  pip(1320,.25,.34);setTimeout(()=>pip(1320,.25,.34),320);setTimeout(()=>pip(1760,.7,.34),640);
  const ov=$('#tmOv');
  if(ov){ov.dataset.fase='fin';ov.innerHTML=`<div class="tm-top"><span>${esc(TM.titulo)}</span></div><div class="tm-fase">¡LISTO!</div><div class="tm-tiempo">✓</div><div class="tm-nombre">Terminaste el temporizador</div><div class="tm-botones"><button class="tm-main" onclick="tmCerrar()">Cerrar</button></div>`}
  try{if(TM_LOCK){TM_LOCK.release();TM_LOCK=null}}catch(_){}
  TM=null;
}
function tmCerrar(silencioso){
  if(TM){clearInterval(TM.iv);TM=null}
  try{if(TM_LOCK){TM_LOCK.release();TM_LOCK=null}}catch(_){}
  const ov=document.getElementById('tmOv');if(ov)ov.remove();
  document.body.classList.remove('tm-abierto');
}
