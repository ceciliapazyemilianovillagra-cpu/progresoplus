// Progreso+ - modulo hub (Inicio): tablero con indicadores y graficos. La navegacion esta en el menu, no aca.
let INICIO=null,INICIO_CARGANDO=false,INICIO_ULT=null;
const MARRON='#1f8a9e';
const FRASES_INICIO=[
  {texto:'Un paso consciente hoy también es progreso.',referencia:'Progreso+ · hoy'},
  {texto:'Tu salud se construye con decisiones pequeñas y sostenidas.',referencia:'Progreso+ · constancia'},
  {texto:'No hace falta hacerlo todo: alcanza con hacer lo próximo.',referencia:'Progreso+ · foco'},
  {texto:'Lo que repetís cada día se vuelve parte de quién sos.',referencia:'Progreso+ · hábitos'},
  {texto:'Descansar también es avanzar.',referencia:'Progreso+ · descanso'},
  {texto:'Empezá chico, pero empezá hoy.',referencia:'Progreso+ · acción'},
  {texto:'La constancia le gana a la motivación.',referencia:'Progreso+ · constancia'},
  {texto:'No temas, porque yo estoy contigo.',referencia:'Isaías 41:10'},
  {texto:'Todo lo puedo en Cristo que me fortalece.',referencia:'Filipenses 4:13'},
  {texto:'El Señor es mi fuerza y mi escudo.',referencia:'Salmo 28:7'},
  {texto:'Confía en el Señor con todo tu corazón.',referencia:'Proverbios 3:5'},
  {texto:'Esfuérzate y sé valiente; no tengas miedo.',referencia:'Josué 1:9'},
  {texto:'Mis ánimos se renuevan cada mañana.',referencia:'Lamentaciones 3:23'},
  {texto:'Cantá lo que sentís: la música también es oración.',referencia:'Progreso+ · arte'}
];
let FRASE_IDX=Math.floor(Math.random()*FRASES_INICIO.length);
function fraseInicioHtml(){const f=FRASES_INICIO[FRASE_IDX];return `<aside class="daily-note" id="fraseBox" aria-label="Frase para hoy"><div class="daily-note-body"><p class="daily-note-kicker">PARA HOY</p><blockquote>${esc(f.texto)}</blockquote><small>${esc(f.referencia)}</small></div><button class="daily-note-more" type="button" aria-label="Mostrar otra frase" title="Otra frase" onclick="otraFrase()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.5-4.5M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5M20 20v-4h-4"/></svg></button></aside>`}
function otraFrase(){let n;do{n=Math.floor(Math.random()*FRASES_INICIO.length)}while(n===FRASE_IDX&&FRASES_INICIO.length>1);FRASE_IDX=n;const box=document.getElementById('fraseBox');if(box)box.outerHTML=fraseInicioHtml()}
// Va a Cuerpo y baja hasta la lista de hábitos (para tildarlos o crear uno nuevo)
function irAHabitos(){go('habitos')}
// Trae los datos del tablero. Si no cambiaron respecto de lo que ya se ve, no vuelve a dibujar (evita el parpadeo).
async function cargarInicio(){
  if(INICIO_CARGANDO||!AUTH)return;
  INICIO_CARGANDO=true;
  let nuevo;
  try{nuevo=await api('resumenInicio')}catch(e){nuevo=INICIO_ULT||{mes:'',gastoMes:0,ingresoMes:0,porCategoria:[],gastoDias:[],kcalDias:[],kcalHoy:0,bandeja:0}}
  const igual=JSON.stringify(nuevo)===JSON.stringify(INICIO_ULT);
  INICIO=nuevo;INICIO_ULT=nuevo;INICIO_CARGANDO=false;
  if(view==='hub'&&!igual){const m=$('#main');m.classList.add('sin-anim');render();setTimeout(()=>m.classList.remove('sin-anim'),80)}
}

function ultimosDias(n){const out=[];for(let i=n-1;i>=0;i--){const d=new Date(today()+'T12:00:00');d.setDate(d.getDate()-i);out.push(ymd(d))}return out}
function diaLetra(ds){return ['D','L','M','X','J','V','S'][new Date(ds+'T12:00:00').getDay()]}

// grafico de barras. refLine = linea punteada marron (ej: lo que gastas por dia)
function svgBarras(vals,labels,opt){
  opt=opt||{};const W=320,H=132,pad=14,base=H-20,max=Math.max(1,...vals,opt.ref||0),n=vals.length,bw=(W-pad*2)/n;let g='';
  vals.forEach((v,i)=>{const h=Math.round(v/max*(base-14)),w=bw*.64,x=pad+i*bw+bw*.18,ult=i===n-1;g+=`<rect x="${x.toFixed(1)}" y="${base-h}" width="${w.toFixed(1)}" height="${Math.max(h,v>0?2:0)}" rx="4" fill="${ult?MARRON:'#d9e6ee'}"/><text x="${(x+w/2).toFixed(1)}" y="${H-5}" text-anchor="middle" font-size="10" fill="#8A8A93">${labels[i]}</text>`});
  if(opt.ref){const y=base-Math.round(opt.ref/max*(base-14));g+=`<line x1="4" x2="${W-4}" y1="${y}" y2="${y}" stroke="${MARRON}" stroke-width="1.5" stroke-dasharray="4 4"/>`}
  return `<svg viewBox="0 0 ${W} ${H}" class="dash-svg" role="img" aria-label="${opt.aria||'Gráfico de barras'}">${g}</svg>`;
}
// grafico de linea. pts = [{f:'AAAA-MM-DD',v:numero}]
function svgLinea(pts,color){
  if(pts.length<2)return '<div class="dash-vacio">Cargá al menos 2 pesos para ver cómo evolucionás.</div>';
  const W=320,H=132,pl=8,pr=8,pt=14,pb=22,vs=pts.map(p=>p.v),mn=Math.min(...vs),mx=Math.max(...vs),rg=Math.max(mx-mn,.5),T=p=>new Date(p.f+'T12:00:00').getTime(),t0=T(pts[0]),dt=Math.max(1,T(pts[pts.length-1])-t0);
  const X=p=>pl+(T(p)-t0)/dt*(W-pl-pr),Y=p=>pt+(1-(p.v-mn)/rg)*(H-pt-pb),last=pts[pts.length-1];
  const d=pts.map((p,i)=>(i?'L':'M')+X(p).toFixed(1)+' '+Y(p).toFixed(1)).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" class="dash-svg" role="img" aria-label="Gráfico de peso"><defs><linearGradient id="lgp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${X(last).toFixed(1)} ${H-pb} L${X(pts[0]).toFixed(1)} ${H-pb}Z" fill="url(#lgp)"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(last).toFixed(1)}" cy="${Y(last).toFixed(1)}" r="4.5" fill="${color}" stroke="#fff" stroke-width="2"/><text x="${pl}" y="${H-5}" font-size="10" fill="#8A8A93">${fmt(pts[0].f)}</text><text x="${W-pr}" y="${H-5}" text-anchor="end" font-size="10" fill="#8A8A93">${fmt(last.f)}</text></svg>`;
}
function kpiLink(dest){return `href="#${dest}" onclick="go('${dest}');return false"`}
function dashCard(titulo,sub,cuerpo,dest){return `<a class="dash-card dash-link" ${kpiLink(dest)}><h2>${titulo}<i class="dash-go">›</i></h2><p class="sub">${sub}</p>${cuerpo}</a>`}

function hub(){
  if(typeof GLUC!=='undefined'&&GLUC===null)setTimeout(glucCargar,0);
  if(typeof GCAL!=='undefined'&&GCAL.conectado===null)setTimeout(gcalEstadoCargar,0);
  const nombre=esc((AUTH?.user?.nombre||'').split(' ')[0]||'');
  const pesos=DB.pesos.slice().sort((a,b)=>a.fecha.localeCompare(b.fecha)),up=pesos[pesos.length-1];
  const ug=(typeof GLUC!=='undefined'&&GLUC&&GLUC[0])?GLUC[0]:null;
  const subAz=ug?'Último: '+ug.valor_mgdl+' mg/dL · '+fmt(ug.fecha):'Nivel, fecha y hora';
  const subPe=up?'Último: '+String(up.kg).replace('.',',')+' kg · '+fmt(up.fecha):'Cargalo en segundos';
  return `<section class="view on hub-view hub-compact hub-b"><div class="hub-top"><div class="hub-greet"><h1>Hola, ${nombre}</h1></div></div>${fraseInicioHtml()}
<div class="hub-grid">
<button class="hub-big hub-big-az" onclick="abrirGlucosa()"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg></i><b>Azúcar en sangre</b><small>${subAz}</small></button>
<button class="hub-big" onclick="abrirPesoRapido()"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 5h14l2 14H3z"/><path d="M9 11a3 3 0 0 1 6 0"/><path d="m12 11 2-2"/></svg></i><b>Peso</b><small>${subPe}</small></button>
<button class="hub-small" onclick="abrirLecturaMisa()"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 19V5.5"/></svg></i><b>Lecturas del día</b></button>
<button class="hub-small" onclick="repAbrir()"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/><path d="M9 14h6M9 17h4"/></svg></i><b>Reporte PDF</b></button>
</div>${tareasHoyHtml()}</section>`;
}
function tareasHoyHtml(){
  const hoy=today(),dia=x=>x.vencimiento?x.vencimiento.slice(0,10):x.fecha;
  const L=DB.tareas.filter(x=>dia(x)===hoy||(!x.hecha&&dia(x)<hoy)).sort((a,b)=>(a.hecha-b.hecha)||String(a.vencimiento||a.fecha).localeCompare(String(b.vencimiento||b.fecha)));
  return `<div class="hub-tareas"><div class="hub-tareas-head"><h2>Tareas de hoy</h2><button class="hub-add" onclick="openForm('tareas')">+ Agregar tarea</button></div>${L.length?L.map(taskItem).join(''):'<div class="empty">No tenés tareas para hoy.</div>'}</div>`;
}
// Peso con "carretel": un rodillo para los kilos y otro para los decimales
function rodillo(id,desde,hasta,sel,fmtv){let o='';for(let v=desde;v<=hasta;v++)o+=`<div class="rod-it" data-v="${v}">${fmtv?fmtv(v):v}</div>`;return `<div class="rod" id="${id}" data-sel="${sel}">${o}</div>`}
function rodilloValor(id){const e=document.getElementById(id);return Math.round(e.scrollTop/44)+Number(e.firstElementChild.dataset.v)}
function rodilloIr(id,v){const e=document.getElementById(id);e.scrollTop=(v-Number(e.firstElementChild.dataset.v))*44}
function abrirPesoRapido(){
  const ult=DB.pesos.slice().sort((a,b)=>a.fecha.localeCompare(b.fecha)).pop();
  const base=ult?Math.round(Number(ult.kg)*10):700,ent=Math.floor(base/10),dec=base%10;
  const d=$('#modal');
  d.innerHTML=`<form method="dialog" onsubmit="return false"><h2>Registrar peso</h2><p class="sub" style="margin:0 0 6px">Deslizá cada rueda hasta tu peso.</p><div class="rod-wrap"><div class="rod-band"></div>${rodillo('rodK',30,250,ent)}<span class="rod-sep">,</span>${rodillo('rodD',0,9,dec)}<span class="rod-un">kg</span></div><label class="form-field">Fecha<input id="pqF" type="date" value="${today()}" max="${today()}"></label><div class="actions"><button type="button" class="cancel" onclick="$('#modal').close()">Cancelar</button><button type="button" class="save" onclick="guardarPesoRapido()">Guardar</button></div></form>`;
  d.showModal();setTimeout(()=>{rodilloIr('rodK',ent);rodilloIr('rodD',dec)},30);
}
async function guardarPesoRapido(){
  const kg=rodilloValor('rodK')+rodilloValor('rodD')/10;
  const f=$('#pqF').value||today();$('#modal').close();
  await act('addPeso',{kg,fecha:f,nota:''},'Peso guardado: '+String(kg).replace('.',',')+' kg');
}
