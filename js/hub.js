// Progreso+ - modulo hub (Inicio): tablero con indicadores y graficos. La navegacion esta en el menu, no aca.
let INICIO=null,INICIO_CARGANDO=false,INICIO_ULT=null;
const MARRON='#e67339';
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
function irAHabitos(){go('fisico');setTimeout(()=>{const el=document.getElementById('habitos');if(el){el.open=true;el.scrollIntoView({behavior:'smooth',block:'start'})}},60)}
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
  vals.forEach((v,i)=>{const h=Math.round(v/max*(base-14)),w=bw*.64,x=pad+i*bw+bw*.18,ult=i===n-1;g+=`<rect x="${x.toFixed(1)}" y="${base-h}" width="${w.toFixed(1)}" height="${Math.max(h,v>0?2:0)}" rx="4" fill="${ult?MARRON:'#e3d9c6'}"/><text x="${(x+w/2).toFixed(1)}" y="${H-5}" text-anchor="middle" font-size="10" fill="#8A8A93">${labels[i]}</text>`});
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
  if(INICIO===null)setTimeout(cargarInicio,0);
  const nombre=esc((AUTH?.user?.nombre||'').split(' ')[0]||''),hoy=today(),I=INICIO||INICIO_ULT,premium=!!AUTH?.settings?.recordatorios_premium,agendaActiva=premium||AUTH?.user?.rol==='admin',cargando='…';
  const fechaDe=x=>x.vencimiento?x.vencimiento.slice(0,10):x.fecha;
  const pend=DB.tareas.filter(x=>!x.hecha),deHoy=pend.filter(x=>fechaDe(x)===hoy),atras=pend.filter(x=>fechaDe(x)<hoy);
  const pesos=DB.pesos.slice().sort((a,b)=>a.fecha.localeCompare(b.fecha)),ultimo=pesos[pesos.length-1],objetivo=AUTH?.settings?.peso_objetivo_kg?Number(AUTH.settings.peso_objetivo_kg):null;
  const bal=calcularBalanceCalorico([]),tdee=bal?bal.tdee:0;
  const habs=DB.habitos.filter(h=>h.activo!==false&&h.activo!=='false'&&habitDue(h)),habHechos=habs.filter(h=>DB.habitoLogs.some(l=>String(l.habito_id)===String(h.id)&&l.fecha===hoy)).length;

  const cab=`<div class="hub-top"><div class="hub-greet"><h1>Hola, ${nombre}</h1><p class="hub-sub">Así venís hoy.</p></div><button class="home-task-cta" onclick="openForm('tareas')" aria-label="Crear una tarea nueva"><span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span><b>Nueva tarea</b></button></div>`;

  const kTareas=agendaActiva?`<a class="kpi k-brown" ${kpiLink('recordatorios')}><small>Tareas para hoy</small><b>${deHoy.length}</b><span>${atras.length?atras.length+' atrasada'+(atras.length===1?'':'s'):'Nada atrasado'}</span></a>`:'';
  let kcalSub='';if(I){if(!bal)kcalSub='Completá tus datos en Cuerpo';else if(!I.kcalHoy)kcalSub='Sin comidas hoy';else{const d=I.kcalHoy-tdee;kcalSub=d<-100?'Déficit de '+Math.abs(d)+' kcal':d>100?'Superávit de '+d+' kcal':'Mantenimiento'}}
  const kCal=`<a class="kpi" ${kpiLink('nutricion')}><small>Calorías de hoy</small><b>${I?I.kcalHoy+(bal?' <i>/ '+tdee+'</i>':''):cargando}</b><span>${kcalSub}</span></a>`;
  const falta=ultimo&&objetivo?+(ultimo.kg-objetivo).toFixed(1):null;
  const kPeso=`<a class="kpi" ${kpiLink('fisico')}><small>Peso actual</small><b>${ultimo?ultimo.kg+' kg':'Sin datos'}</b><span>${falta==null?'Definí tu objetivo':falta>0?'Faltan '+falta+' kg':'¡Objetivo logrado!'}</span></a>`;

  const btnHabitos=`<button class="hub-action" onclick="irAHabitos()"><span class="hub-action-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5 9.2 17 19 7"/></svg></span><span class="hub-action-txt"><b>Mis hábitos</b><small>${habs.length?habHechos+' de '+habs.length+' hechos hoy · tildalos o creá uno':'Creá tu primer hábito'}</small></span><i aria-hidden="true">›</i></button>`;
  const btnArte=`<button class="hub-action" onclick="go('artistico')"><span class="hub-action-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg></span><span class="hub-action-txt"><b>Actividad artística</b><small>Tu plan musical de 8 semanas</small></span><i aria-hidden="true">›</i></button>`;
  const btnEnergia=`<button class="hub-action" onclick="go('energia')"><span class="hub-action-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 10-13h-7z"/></svg></span><span class="hub-action-txt"><b>Energía y plenitud</b><small>Sueño, movimiento y hábitos de vitalidad</small></span><i aria-hidden="true">›</i></button>`;

  return `<section class="view on hub-view hub-compact">${cab}${fraseInicioHtml()}
<div class="dash-kpis">${kTareas}${kCal}${kPeso}</div>
<div class="hub-actions">${btnHabitos}${btnArte}${btnEnergia}</div>
</section>`;
}
