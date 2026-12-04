// Progreso+ - Actividad artística: IMPULSO MUSICAL — EMILIANO VILLAGRA
// Plan guiado de 8 semanas + ritmo permanente, contenidos, contactos, ofertas, presupuestos, dinero y revisiones.
// Los datos viven en arte_registros (tipo + datos) y se piden con arteListar / arteGuardar / arteGuardarLote / arteBorrar.
let ART=null,ART_TAB='panel',ART_VISTA='lista',ART_SEM=null,ART_SEMBRANDO=false,ART_CARGANDO=false,ART_CAL=new Date(),ART_CAL_SEL=null,ART_DIN='mes';
let ART_F={cont:'todos',ctoEstado:'',ctoTipo:'',ctoCiudad:'',ctoVencido:false};
const ART_TABS=[['panel','Panel'],['plan','Plan'],['contenidos','Contenidos'],['contactos','Contactos'],['ofertas','Ofertas'],['dinero','Dinero'],['revisiones','Revisiones'],['canales','Canales']];
const ART_PLATS=['Instagram','Facebook','TikTok','YouTube','Spotify','LinkedIn','Web','Otra'];
const ART_ESTADO_T=[['pendiente','Pendiente'],['en_curso','En curso'],['hecha','Hecha'],['pospuesta','Pospuesta'],['archivada','Archivada']];
const ART_ESTADO_C=['idea','por grabar','grabado','editado','programado','publicado'];
const ART_ESTADO_CTO=['por contactar','contactado','respondió','conversación activa','presupuesto solicitado','presupuesto enviado','confirmado','no concretado'];
const ART_TIPO_CTO=['peña','festival','municipio','radio','centro cultural','hotel','organizador','artista','productor','otro'];
const ART_PILARES=['canción','historia personal','detrás de escena','interacción','trayectoria','contratación','producto','colaboración'];
const ART_FORMATOS=['Reel','TikTok','Short','Historia','Post','Vivo','Otro'];
const ART_SEMANAS={
 1:['Definir la presentación artística','Que quien visite mis perfiles entienda quién soy, qué música hago y cómo contactarme.'],
 2:['Ordenar canales y enlaces','Que los perfiles conduzcan fácilmente a escuchar, ver o contratarme.'],
 3:['Preparar la carpeta artística','Tener material listo para enviar a organizadores y espacios.'],
 4:['Publicar ofertas de contratación','Que la audiencia sepa qué puede contratar.'],
 5:['Crear contenido reutilizable','Producir varios videos en una sola sesión y distribuirlos durante varias semanas.'],
 6:['Crear relaciones y oportunidades','Iniciar conversaciones con espacios, medios y colaboradores.'],
 7:['Probar un producto musical','Medir interés antes de invertir dinero.'],
 8:['Revisar y decidir el siguiente ciclo','Identificar qué dio resultados y armar el siguiente plan.']
};
const ART_PLAN={
 1:['Revisar biografías de todos los canales','Definir una presentación breve común','Confirmar nombre artístico y foto de perfil','Elegir el medio principal para contrataciones','Elegir tres videos que me representen','Publicar una presentación personal','Publicar un fragmento de una canción propia','Registrar el estado inicial de cada perfil'],
 2:['Revisar que los enlaces funcionen en celular','Elegir una única página principal de enlaces','Poner primero la opción de contrataciones','Revisar web, Spotify y YouTube','Actualizar fotos, descripciones y contacto','Revisar LinkedIn y presentar allí la actividad musical profesional','Registrar cambios realizados y enlaces comprobados'],
 3:['Escribir biografía artística breve','Elegir dos o tres fotos actuales','Seleccionar un video en vivo representativo','Elegir enlaces a canciones propias','Describir formatos de show: solista y con banda','Especificar duración aproximada y necesidades técnicas','Agregar contacto','Mencionar las obras que figuran en la consulta de SADAIC con redacción precisa','Guardar y probar el dossier digital'],
 4:['Definir las ofertas iniciales: show solista y show con banda','Crear la lista de datos para cotizar: fecha, ciudad, evento, duración y formato','Escribir una respuesta modelo para consultas','Publicar un llamado a contrataciones','Registrar consultas, presupuestos enviados y resultados','Revisar qué preguntas se repiten y actualizar la información'],
 5:['Reservar una sesión de grabación de 60 a 90 minutos','Grabar entre seis y diez videos verticales','Crear clips: canciones propias, versiones, historias, ensayos, preguntas y respuestas cantadas','Organizar videos por tema, canción, fecha y estado','Preparar copias sin marcas de agua para cada plataforma','Publicar tres piezas durante la semana'],
 6:['Crear una lista de 20 posibles contactos','Clasificarlos por tipo: peña, festival, municipio, radio, centro cultural, hotel, organizador, artista, productor u otro','Contactar a cinco personas o espacios esta semana','Personalizar cada mensaje','Adjuntar material artístico pertinente','Proponer una acción concreta: show, colaboración, entrevista, sesión acústica o video conjunto','Programar seguimiento sin ser insistente','Registrar respuestas, oportunidades y próximos pasos'],
 7:['Elegir un solo producto inicial (saludo musical, serenata, video dedicado, entrada anticipada, sesión acústica, merchandising u otro)','Definir qué incluye y cómo se entrega','Definir precio o marcarlo como pendiente de calcular','Publicar una prueba de interés','Registrar preguntas, reservas y ventas'],
 8:['Revisar publicaciones y métricas','Comparar rendimiento por plataforma','Contar contactos iniciados y respuestas','Contar consultas, presupuestos, fechas cerradas e ingresos','Revisar gastos musicales','Identificar los formatos de contenido más eficaces','Elegir qué servicio o producto continuar','Definir tres prioridades para el mes siguiente','Generar un resumen exportable del ciclo']
};
const ART_RITMO=[['Sesión de grabación (60–90 min)','grabación'],['Publicación 1','publicación'],['Publicación 2','publicación'],['Publicación 3','publicación'],['Bloque de 30 min: responder y contactar (1)','contactos'],['Bloque de 30 min: responder y contactar (2)','contactos'],['Contactar a 5 personas o espacios nuevos','contactos'],['Revisión semanal (20 min)','revisión']];
const ART_OFERTAS=['Show solista','Show con banda','Serenata','Saludo musical personalizado','Video dedicado','Participación en actos o eventos institucionales','Taller o charla artística','Producto digital o merchandising'];
const ART_IDEAS=[['Presentación personal: quién soy y qué canto','historia personal'],['Fragmento de una canción propia','canción'],['Cómo nació una de mis canciones','historia personal'],['Ensayo con la guitarra, detrás de escena','detrás de escena'],['Pregunta al público: ¿qué zamba o chacarera querés escuchar?','interacción'],['Mi paso por La Voz Argentina 2025','trayectoria'],['Llamado a contrataciones: shows para eventos, peñas y festivales','contratación'],['Versión de un clásico del folklore','canción'],['Prueba de interés del producto musical','producto'],['Sesión acústica con otro artista','colaboración']];
const ART_PREGUNTAS=['¿Qué publiqué?','¿Qué contenido generó más respuestas?','¿Qué canción o historia conectó mejor?','¿Qué contactos necesitan seguimiento?','¿Qué ingresos y gastos musicales tuve?','¿Qué aprendí?','¿Cuál es la prioridad siguiente?'];
const ART_BIO='Emiliano Villagra | Cantor, guitarrero y compositor tucumano. Canciones propias y folklore con identidad. Shows para eventos, peñas y festivales. Contrataciones: [contacto].';
const ART_CANALES=[['Facebook','https://www.facebook.com/share/1ERP4aLJT1/?mibextid=wwXIfr'],['Instagram','https://www.instagram.com/emiliano.musica'],['Spotify','https://open.spotify.com/artist/3vSNxw6bYmiYDkVOfJ99YA'],['YouTube','https://youtube.com/@emilianovillagra'],['LinkedIn','https://www.linkedin.com/in/emilianovillagra'],['Web','https://emilianovillagra.com.ar'],['TikTok','https://www.tiktok.com/@emiliano.musica']];
const ART_SADAIC='Fuente de referencia: consulta de obras de SADAIC compartida por el usuario. Muestra 14 registros asociados a "Villagra Abadie Emiliano". No se asumen porcentajes de titularidad ni repartos que no estén comprobados.';

// ---------- esquemas de los formularios
const artSemOpts=()=>[['0','Ritmo permanente'],...Object.entries(ART_SEMANAS).map(([n,v])=>[n,'Semana '+n+' · '+v[0]])];
const ART_ESQ={
 tarea:{n:'Tarea',c:[['titulo','Tarea','text'],['semana','Semana del plan','sel',artSemOpts],['fecha','Fecha','date'],['estado','Estado','sel',ART_ESTADO_T],['enlace','Enlace','url'],['notas','Notas','area'],['subtareas','Subtareas (una por línea)','lines']]},
 contenido:{n:'Publicación',c:[['titulo','Título o idea','text'],['plataformas','Plataformas','multi',ART_PLATS],['formato','Formato','sel',ART_FORMATOS],['pilar','Pilar','sel',ART_PILARES],['copy','Texto / copy','area'],['cta','Llamado a la acción','text'],['f_grabacion','Fecha de grabación','date'],['f_publicacion','Fecha de publicación','date'],['estado','Estado','sel',ART_ESTADO_C],['enlace','Enlace al contenido publicado','url'],['notas','Archivos o notas relacionadas','area']]},
 contacto:{n:'Contacto',c:[['nombre','Nombre','text'],['organizacion','Organización o espacio','text'],['tipo_cto','Tipo de contacto','sel',ART_TIPO_CTO],['ciudad','Ciudad','text'],['persona','Persona de contacto','text'],['instagram','Instagram u otras redes','text'],['web','Web','text'],['email','Email','text'],['telefono','Teléfono','text'],['estado','Estado','sel',ART_ESTADO_CTO],['ultimo_contacto','Último contacto','date'],['proximo_seguimiento','Próximo seguimiento','date'],['propuesta','Propuesta enviada','area'],['importe','Importe estimado (opcional)','num'],['resultado','Resultado','text'],['notas','Notas','area']]},
 oferta:{n:'Oferta',c:[['nombre','Nombre','text'],['descripcion','Descripción','area'],['incluye','Qué incluye','area'],['modalidad','Duración o modalidad','text'],['requerimientos','Requerimientos técnicos','area'],['precio','Precio base (o "Consultar")','text'],['gastos','Gastos adicionales','text'],['estado','Estado','sel',['idea','en prueba','disponible','pausado']],['material','Material promocional relacionado','text']]},
 presupuesto:{n:'Presupuesto',c:[['fecha','Fecha','date'],['cliente','Cliente','text'],['oferta','Oferta','sel',()=>['',...artDe('oferta').map(o=>o.nombre)]],['importe','Importe','num'],['gastos','Gastos','num'],['estado','Estado','sel',['borrador','enviado','aceptado','rechazado','vencido']],['seguimiento','Próximo seguimiento','date'],['notas','Notas','area']]},
 movimiento:{n:'Movimiento',c:[['fecha','Fecha','date'],['tipo_mov','Tipo','sel',[['ingreso','Ingreso'],['gasto','Gasto']]],['categoria','Categoría (shows, productos, música, traslado, músicos, sonido, producción, publicidad, materiales…)','text'],['concepto','Concepto','text'],['importe','Importe','num'],['estado_pago','Estado de pago','sel',['pagado','pendiente','parcial']],['notas','Notas','area']]},
 config:{n:'Canales y ajustes',c:[['inicio','Inicio del plan (lunes de la semana 1)','date'],['bio','Presentación base','area'],['contacto','Medio principal para contrataciones','text'],['canales','Canales (uno por línea: Nombre | enlace)','area'],['preguntas','Preguntas de las revisiones (una por línea)','area'],['sadaic','Nota sobre SADAIC','area'],['contactos_semana','Contactos nuevos por semana','num'],['publicaciones_semana','Publicaciones por semana','num']]}
};
const ART_PRIMER={tarea:'titulo',contenido:'titulo',contacto:'nombre',oferta:'nombre',presupuesto:'cliente',movimiento:'concepto'};

// ---------- datos
const artDe=t=>(ART||[]).filter(x=>x.tipo===t);
const artCfg=()=>artDe('config')[0]||null;
const artPorId=id=>(ART||[]).find(x=>x.id===id);
const artDatos=x=>{const {id,tipo,creado,actualizado,...d}=x;return d};
const artNum=v=>{const n=Number(String(v??'').replace(/\./g,'').replace(',','.'));return Number.isFinite(n)?n:0};
const artFecha=s=>s?fmt(String(s).slice(0,10)):'—';
function artSumarDias(ds,n){const d=new Date(ds+'T12:00:00');d.setDate(d.getDate()+n);return ymd(d)}
function artLunes(ds){const d=new Date(ds+'T12:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7));return ymd(d)}
function artSemanaActual(){const c=artCfg();if(!c||!c.inicio)return 0;const dias=Math.floor((new Date(today()+'T12:00:00')-new Date(c.inicio+'T12:00:00'))/864e5);return Math.floor(dias/7)+1}

async function cargarArte(){
  if(ART_CARGANDO||ART_SEMBRANDO)return;ART_CARGANDO=true;
  try{ART=await api('arteListar');if(!artCfg())await sembrarArte()}
  catch(e){say(e.message);ART=ART||[]}
  finally{ART_CARGANDO=false;if(view==='artistico')render()}
}
async function sembrarArte(){
  ART_SEMBRANDO=true;
  try{
    const inicio=artSumarDias(artLunes(today()),7),items=[];
    items.push({tipo:'config',datos:{inicio,bio:ART_BIO,contacto:'',canales:ART_CANALES.map(c=>c[0]+' | '+c[1]).join('\n'),preguntas:ART_PREGUNTAS.join('\n'),sadaic:ART_SADAIC,contactos_semana:5,publicaciones_semana:3,bajo:false}});
    Object.entries(ART_PLAN).forEach(([sem,lista])=>{lista.forEach((t,i)=>{const off=Math.min(4,Math.floor(i*5/lista.length));items.push({tipo:'tarea',datos:{titulo:t,semana:Number(sem),fecha:artSumarDias(inicio,(sem-1)*7+off),estado:'pendiente',enlace:'',notas:'',subtareas:[]}})})});
    ART_OFERTAS.forEach(n=>items.push({tipo:'oferta',datos:{nombre:n,descripcion:'',incluye:'',modalidad:'',requerimientos:'',precio:'Consultar',gastos:'',estado:'idea',material:''}}));
    ART_IDEAS.forEach(([t,p])=>items.push({tipo:'contenido',datos:{titulo:t,plataformas:[],formato:'Reel',pilar:p,copy:'',cta:'',f_grabacion:'',f_publicacion:'',estado:'idea',enlace:'',notas:'',resultados:{}}}));
    await api('arteGuardarLote',{items});
    ART=await api('arteListar');say('Plan de 8 semanas creado');
  }catch(e){say(e.message)}finally{ART_SEMBRANDO=false}
}

// ---------- formularios genéricos
function artCampo(c,v){
  const [k,l,t,o]=c;let val=v[k];if(val==null)val='';
  if(t==='area')return `<label class="form-field">${l}<textarea name="${k}" rows="3">${esc(val)}</textarea></label>`;
  if(t==='lines'){const txt=Array.isArray(val)?val.map(s=>s.t).join('\n'):val;return `<label class="form-field">${l}<textarea name="${k}" rows="3">${esc(txt)}</textarea></label>`}
  if(t==='sel'){const ops=typeof o==='function'?o():o;return `<label class="form-field">${l}<select name="${k}">${ops.map(x=>{const [vv,ll]=Array.isArray(x)?x:[x,x];return `<option value="${esc(vv)}" ${String(val)===String(vv)?'selected':''}>${esc(ll||'—')}</option>`}).join('')}</select></label>`}
  if(t==='multi')return `<fieldset class="art-multi"><legend>${l}</legend>${o.map(x=>`<label class="inline-check"><input type="checkbox" name="${k}" value="${x}" ${(Array.isArray(val)?val:[]).includes(x)?'checked':''}>${x}</label>`).join('')}</fieldset>`;
  const tipo=t==='date'?'date':t==='url'?'url':'text';
  return `<label class="form-field">${l}<input name="${k}" type="${tipo}" ${t==='num'?'inputmode="decimal"':''} value="${esc(val)}"></label>`;
}
function artAbrirForm(tipo,id,pre){
  const esq=ART_ESQ[tipo],reg=id?artPorId(id):null,v=reg?artDatos(reg):Object.assign({fecha:today()},artValoresNuevos(tipo),pre||{});
  const d=$('#modal');
  d.innerHTML=`<form onsubmit="return artGuardarForm(event,'${tipo}','${id||''}')"><h2>${id?'Editar':'Nuevo'} · ${esq.n}</h2>${esq.c.map(c=>artCampo(c,v)).join('')}<div class="actions"><button type="button" class="cancel" onclick="$('#modal').close()">Cancelar</button><button class="save">Guardar</button></div></form>`;
  d.showModal();
}
function artValoresNuevos(tipo){
  if(tipo==='tarea')return {semana:Math.min(8,Math.max(0,artSemanaActual())),estado:'pendiente',fecha:today(),subtareas:[]};
  if(tipo==='contenido')return {estado:'idea',formato:'Reel',pilar:'canción',plataformas:['Instagram'],resultados:{}};
  if(tipo==='contacto')return {estado:'por contactar',tipo_cto:'peña'};
  if(tipo==='oferta')return {estado:'idea',precio:'Consultar'};
  if(tipo==='presupuesto')return {estado:'borrador'};
  if(tipo==='movimiento')return {tipo_mov:'ingreso',estado_pago:'pagado'};
  return {};
}
async function artGuardarForm(ev,tipo,id){
  ev.preventDefault();
  const esq=ART_ESQ[tipo],fd=new FormData(ev.target),prev=id?artDatos(artPorId(id)):{},datos=Object.assign({},prev);
  esq.c.forEach(([k,,t])=>{
    if(t==='multi')datos[k]=fd.getAll(k);
    else if(t==='lines'){const antes=Array.isArray(prev[k])?prev[k]:[];datos[k]=String(fd.get(k)||'').split('\n').map(s=>s.trim()).filter(Boolean).map(s=>({t:s,h:!!(antes.find(a=>a.t===s)||{}).h}))}
    else if(t==='num')datos[k]=String(fd.get(k)||'').trim();
    else datos[k]=String(fd.get(k)||'').trim();
  });
  if(tipo==='tarea')datos.semana=Number(datos.semana)||0;
  const p=ART_PRIMER[tipo];if(p&&!datos[p])return say('Falta completar: '+esq.c.find(c=>c[0]===p)[1]);
  await artGuardar(tipo,id,datos);
  $('#modal').close();
  return false;
}
async function artGuardar(tipo,id,datos,msg){
  busy(1,'Guardando…');
  try{const r=await api('arteGuardar',{tipo,id:id||undefined,datos});const i=ART.findIndex(x=>x.id===r.id);if(i>-1)ART[i]=r;else ART.push(r);say(msg||'Guardado')}
  catch(e){say(e.message)}finally{busy(0);render()}
}
async function artCambiar(id,cambios,msg){const x=artPorId(id);if(!x)return;await artGuardar(x.tipo,id,Object.assign(artDatos(x),cambios),msg)}
async function artBorrar(id){
  const x=artPorId(id);if(!x)return;
  if(!confirm('¿Eliminar este registro? No se puede deshacer.'))return;
  busy(1,'Eliminando…');
  try{await api('arteBorrar',{id});ART=ART.filter(r=>r.id!==id);$('#modal').close();say('Eliminado')}catch(e){say(e.message)}finally{busy(0);render()}
}
async function artDuplicar(id){
  const x=artPorId(id);if(!x)return;const d=artDatos(x);
  const p=ART_PRIMER[x.tipo];if(p)d[p]=d[p]+' (copia)';
  if(x.tipo==='tarea'){d.estado='pendiente';d.subtareas=(d.subtareas||[]).map(s=>({t:s.t,h:false}))}
  $('#modal').close();await artGuardar(x.tipo,null,d,'Duplicado');
}
function artMenu(id){
  const x=artPorId(id);if(!x)return;const b=(f,t,c)=>`<button class="${c||'link'} art-menu-b" onclick="${f}">${t}</button>`;
  let extra='';
  if(x.tipo==='tarea')extra=b(`artPosponer('${id}')`,'Posponer 7 días')+b(`artCambiar('${id}',{estado:'archivada'},'Archivada');$('#modal').close()`,'Archivar')+b(`artAgendar('${id}')`,'Mandar a mi Agenda');
  if(x.tipo==='contacto')extra=b(`artContactadoHoy('${id}')`,'Hoy lo contacté')+(x.proximo_seguimiento?b(`artAgendarSeguimiento('${id}')`,'Recordarme el seguimiento en la Agenda'):'');
  if(x.tipo==='contenido')extra=b(`artResultados('${id}')`,'Cargar resultados y enlaces por plataforma');
  const d=$('#modal');
  d.innerHTML=`<h2>${esc(x.titulo||x.nombre||x.cliente||x.concepto||'Registro')}</h2><div class="art-menu">${b(`$('#modal').close();artAbrirForm('${x.tipo}','${id}')`,'Editar')}${extra}${b(`artDuplicar('${id}')`,'Duplicar')}${b(`artBorrar('${id}')`,'Eliminar','link art-del')}</div><div class="actions"><button class="cancel" onclick="$('#modal').close()">Cerrar</button></div>`;
  d.showModal();
}
function artPosponer(id){const x=artPorId(id);$('#modal').close();artCambiar(id,{fecha:artSumarDias(x.fecha||today(),7),estado:'pospuesta'},'Pospuesta 7 días')}
function artContactadoHoy(id){$('#modal').close();const x=artPorId(id);artCambiar(id,{ultimo_contacto:today(),estado:x.estado==='por contactar'?'contactado':x.estado},'Registrado')}
// Solo cuando lo pedís: crea la tarea en la Agenda (con aviso por WhatsApp si lo tenés activado)
function artAgendar(id){
  const x=artPorId(id);$('#modal').close();
  act('addTarea',{texto:'🎵 '+x.titulo,fecha:x.fecha||today(),vencimiento:(x.fecha||today())+'T09:00',alerta:!!AUTH?.settings?.recordatorios_activos,categoria:'trabajo',detalle:'Impulso musical'},'Agregada a tu Agenda');
}
function artAgendarSeguimiento(id){
  const x=artPorId(id);$('#modal').close();
  act('addTarea',{texto:'🎵 Seguimiento: '+x.nombre,fecha:x.proximo_seguimiento,vencimiento:x.proximo_seguimiento+'T09:00',alerta:!!AUTH?.settings?.recordatorios_activos,categoria:'trabajo',detalle:'Impulso musical · seguimiento'},'Seguimiento agendado');
}
function artResultados(id){
  const x=artPorId(id),res=x.resultados||{},plats=(x.plataformas&&x.plataformas.length)?x.plataformas:[];$('#modal').close();
  if(!plats.length){say('Elegí al menos una plataforma al editar la publicación');return}
  const cs=[['vistas','Vistas'],['alcance','Alcance'],['comentarios','Comentarios'],['compartidos','Compartidos'],['guardados','Guardados'],['visitas','Visitas al perfil'],['clics','Clics'],['consultas','Consultas']];
  const d=$('#modal');
  d.innerHTML=`<form onsubmit="return artGuardarResultados(event,'${id}')"><h2>Resultados</h2><p class="sub" style="margin:0 0 10px">Cargá solo lo que tengas. Lo que dejes vacío queda sin dato, no en cero.</p>${plats.map((p,i)=>`<details class="mod-sec" ${i===0?'open':''}><summary><h2>${esc(p)}</h2></summary><div class="mod-sec-body"><label class="form-field">Enlace en ${esc(p)}<input name="${p}__enlace" type="url" value="${esc((res[p]||{}).enlace||'')}"></label><div class="art-res">${cs.map(([k,l])=>`<label class="form-field">${l}<input name="${p}__${k}" inputmode="numeric" value="${esc((res[p]||{})[k]??'')}"></label>`).join('')}</div></div></details>`).join('')}<div class="actions"><button type="button" class="cancel" onclick="$('#modal').close()">Cancelar</button><button class="save">Guardar</button></div></form>`;
  d.showModal();
}
async function artGuardarResultados(ev,id){
  ev.preventDefault();const x=artPorId(id),fd=new FormData(ev.target),res={};
  (x.plataformas||[]).forEach(p=>{const o={};['enlace','vistas','alcance','comentarios','compartidos','guardados','visitas','clics','consultas'].forEach(k=>{const v=String(fd.get(p+'__'+k)||'').trim();if(v!=='')o[k]=v});res[p]=o});
  await artCambiar(id,{resultados:res},'Resultados guardados');$('#modal').close();return false;
}

// ---------- cálculos del panel
function artStats(){
  const hoy=today(),t=artDe('tarea'),plan=t.filter(x=>Number(x.semana)>=1),vivas=x=>x.estado!=='hecha'&&x.estado!=='archivada';
  const hechas=plan.filter(x=>x.estado==='hecha').length,tot=plan.filter(x=>x.estado!=='archivada').length;
  const venc=t.filter(x=>vivas(x)&&x.fecha&&x.fecha<hoy),prox=t.filter(x=>vivas(x)&&x.fecha&&x.fecha>=hoy&&x.fecha<=artSumarDias(hoy,7));
  const cont=artDe('contenido'),cts=artDe('contacto'),pres=artDe('presupuesto'),mov=artDe('movimiento');
  const mes=hoy.slice(0,7),enMes=mov.filter(m=>String(m.fecha||'').slice(0,7)===mes);
  const suma=(l,tp)=>l.filter(m=>m.tipo_mov===tp).reduce((a,m)=>a+artNum(m.importe),0);
  const seg=cts.filter(c=>c.proximo_seguimiento&&c.proximo_seguimiento<=hoy&&!['confirmado','no concretado'].includes(c.estado));
  return {hoy,t,hechas,tot,venc,prox,
   planificadas:cont.filter(c=>c.estado!=='idea'&&c.estado!=='publicado').length,publicadas:cont.filter(c=>c.estado==='publicado').length,
   porContactar:cts.filter(c=>c.estado==='por contactar').length,contactados:cts.filter(c=>c.estado!=='por contactar').length,seg,
   consultas:cts.filter(c=>['respondió','conversación activa','presupuesto solicitado','presupuesto enviado','confirmado'].includes(c.estado)).length,
   presEnv:pres.filter(p=>['enviado','aceptado','rechazado','vencido'].includes(p.estado)).length,
   contrat:pres.filter(p=>p.estado==='aceptado').length+cts.filter(c=>c.estado==='confirmado').length,
   ing:suma(enMes,'ingreso'),gas:suma(enMes,'gasto')};
}
function artPrioridad(s){
  const hoy=s.hoy,pub=artDe('contenido').find(c=>c.f_publicacion===hoy&&c.estado!=='publicado');
  if(pub)return {txt:'Publicá hoy: '+pub.titulo,sub:'Está programada para hoy.',tab:'contenidos'};
  if(s.seg.length)return {txt:'Hacé seguimiento a '+s.seg[0].nombre,sub:'Tenés '+s.seg.length+' seguimiento'+(s.seg.length===1?'':'s')+' pendiente'+(s.seg.length===1?'':'s')+'.',tab:'contactos'};
  const lista=s.t.filter(x=>x.estado!=='hecha'&&x.estado!=='archivada'&&x.estado!=='pospuesta'&&x.fecha).sort((a,b)=>a.fecha.localeCompare(b.fecha));
  const una=lista[0];
  if(una)return {txt:una.titulo,sub:(una.fecha<hoy?'Quedó atrasada desde el '+artFecha(una.fecha):una.fecha===hoy?'Es para hoy':'Es la próxima: '+artFecha(una.fecha)),tab:'plan'};
  return {txt:'Estás al día con el plan',sub:'Si querés, sumá una publicación o un contacto nuevo.',tab:'contenidos'};
}

// ---------- pantallas
const artChip=(c,on,f)=>`<button class="chip ${on?'on':''}" onclick="${f}">${c}</button>`;
const artBadge=(t,c)=>`<span class="art-badge ${c||''}">${esc(t)}</span>`;
function artVacio(msg,tipo,btn){return `<div class="empty">${msg}</div>${tipo?`<button class="btn-b art-new" onclick="artAbrirForm('${tipo}')">${btn||'+ Agregar'}</button>`:''}`}
function artRow(x,titulo,sub,extra,check){
  return `<div class="item art-item">${check||''}<div class="item-main">${titulo}<div class="sub">${sub}</div>${extra||''}</div><button class="more" aria-label="Opciones" onclick="artMenu('${x.id}')">•••</button></div>`;
}
function artTareaRow(x){
  const hoy=today(),venc=x.estado!=='hecha'&&x.estado!=='archivada'&&x.fecha&&x.fecha<hoy;
  const sub=(x.subtareas&&x.subtareas.length)?x.subtareas.filter(s=>s.h).length+'/'+x.subtareas.length+' subtareas':'';
  const check=`<button class="check ${x.estado==='hecha'?'done':''}" aria-label="${x.estado==='hecha'?'Marcar como pendiente':'Marcar como hecha'}" onclick="artCambiar('${x.id}',{estado:'${x.estado==='hecha'?'pendiente':'hecha'}'})">${x.estado==='hecha'?'✓':''}</button>`;
  const subt=(x.subtareas&&x.subtareas.length)?`<div class="art-subs">${x.subtareas.map((s,i)=>`<label class="inline-check"><input type="checkbox" ${s.h?'checked':''} onchange="artSub('${x.id}',${i})">${esc(s.t)}</label>`).join('')}</div>`:'';
  const enl=x.enlace?` · <a href="${esc(x.enlace)}" target="_blank" rel="noopener">enlace</a>`:'';
  return artRow(x,`<span class="${x.estado==='hecha'?'strike':''}">${esc(x.titulo)}</span>${venc?'<span class="badge-overdue">Atrasada</span>':''}${x.estado==='pospuesta'?artBadge('Pospuesta'):''}`,`${artFecha(x.fecha)}${sub?' · '+sub:''}${enl}${x.notas?' · '+esc(x.notas.slice(0,60)):''}`,subt,check);
}
function artSub(id,i){const x=artPorId(id),s=(x.subtareas||[]).map(a=>({...a}));s[i].h=!s[i].h;artCambiar(id,{subtareas:s})}

function artPanel(){
  const s=artStats(),sem=artSemanaActual(),cfg=artCfg(),pr=artPrioridad(s);
  const semTxt=sem<1?'Empieza el '+artFecha(cfg&&cfg.inicio):sem>8?'Ciclo permanente':'Semana '+sem+' de 8';
  const pct=s.tot?Math.round(s.hechas/s.tot*100):0;
  const barras=Object.keys(ART_SEMANAS).map(n=>{const l=s.t.filter(x=>Number(x.semana)===Number(n)&&x.estado!=='archivada'),h=l.filter(x=>x.estado==='hecha').length,p=l.length?Math.round(h/l.length*100):0;return `<button class="art-sem ${Number(n)===sem?'actual':''}" onclick="ART_TAB='plan';ART_SEM=${n};render()" aria-label="Semana ${n}: ${p}% completa"><i style="--p:${p}%"></i><b>${n}</b><small>${p}%</small></button>`}).join('');
  const tile=(t,v,sub,tab)=>`<button class="kpi art-kpi" onclick="ART_TAB='${tab}';render()"><small>${t}</small><b>${v}</b><span>${sub}</span></button>`;
  return `<div class="art-hero"><div><small>${semTxt}</small><h2>${sem>=1&&sem<=8?esc(ART_SEMANAS[sem][0]):'Impulso musical'}</h2><p>${sem>=1&&sem<=8?esc(ART_SEMANAS[sem][1]):'Tu plan avanza a tu ritmo.'}</p></div><div class="art-ring" style="--p:${pct}%"><b>${pct}%</b><small>del plan</small></div></div>
<button class="art-prio" onclick="ART_TAB='${pr.tab}';render()"><small>ACCIÓN PARA HOY</small><b>${esc(pr.txt)}</b><span>${esc(pr.sub)}</span></button>
<div class="art-kpis">${tile('Tareas',s.hechas+'/'+s.tot,s.venc.length+' vencida'+(s.venc.length===1?'':'s')+' · '+s.prox.length+' próximas (7 días)','plan')}${tile('Publicaciones',s.publicadas,s.planificadas+' planificadas','contenidos')}${tile('Contactos',s.contactados,s.porContactar+' por contactar · '+s.seg.length+' seguimientos','contactos')}${tile('Consultas',s.consultas,s.presEnv+' presupuestos enviados','ofertas')}${tile('Contrataciones',s.contrat,'confirmadas','ofertas')}${tile('Este mes',money(s.ing-s.gas),'Ingresos '+money(s.ing)+' · Gastos '+money(s.gas),'dinero')}</div>
<h2 class="ag-titulo">Las 8 semanas</h2><div class="art-sems">${barras}</div>
${s.venc.length?`<h2 class="ag-titulo">Vencidas</h2><div class="card">${s.venc.slice(0,5).map(artTareaRow).join('')}</div>`:''}
${s.prox.length?`<h2 class="ag-titulo">Próximos 7 días</h2><div class="card">${s.prox.slice(0,6).map(artTareaRow).join('')}</div>`:''}`;
}

function artPlan(){
  const sem=artSemanaActual(),vistas=[['lista','Lista'],['tablero','Tablero'],['calendario','Calendario']];
  const sw=`<div class="chip-group">${vistas.map(([k,l])=>artChip(l,ART_VISTA===k,`ART_VISTA='${k}';render()`)).join('')}</div>`;
  const top=`<div class="art-barra">${sw}<button class="btn-b" onclick="artAbrirForm('tarea')">+ Tarea</button></div>`;
  if(ART_VISTA==='tablero')return top+artTablero();
  if(ART_VISTA==='calendario')return top+artCalendario();
  const t=artDe('tarea');
  const lista=Object.entries(ART_SEMANAS).map(([n,[tit,obj]])=>{
    const l=t.filter(x=>Number(x.semana)===Number(n)&&x.estado!=='archivada').sort((a,b)=>(a.fecha||'').localeCompare(b.fecha||'')),h=l.filter(x=>x.estado==='hecha').length;
    const abierta=ART_SEM!=null?Number(n)===Number(ART_SEM):Number(n)===Math.min(8,Math.max(1,sem));
    return `<details class="mod-sec" ${abierta?'open':''}><summary><h2>Semana ${n} · ${esc(tit)}</h2><span class="art-prog">${h}/${l.length}</span></summary><div class="mod-sec-body"><p class="sub" style="margin:0 0 8px">${esc(obj)}</p>${l.map(artTareaRow).join('')||'<div class="empty">Sin tareas.</div>'}</div></details>`}).join('');
  return top+lista+artRitmo();
}
function artRitmo(){
  const cfg=artCfg()||{},sem=artSemanaActual(),lun=artLunes(today()),clave='ciclo-'+lun,ya=artDe('tarea').filter(x=>x.ciclo===clave),bajo=!!cfg.bajo;
  const lista=artDe('tarea').filter(x=>Number(x.semana)===0&&x.estado!=='archivada').sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')).slice(0,12);
  return `<details class="mod-sec" ${sem>8?'open':''}><summary><h2>Ritmo permanente</h2></summary><div class="mod-sec-body"><p class="sub" style="margin:0 0 8px">Después de las 8 semanas, este ritmo se repite. Podés bajarlo en semanas de mucho trabajo y retomar sin perder nada: el historial queda tal cual.</p><label class="inline-check"><input type="checkbox" ${bajo?'checked':''} onchange="artCambiar('${artCfg()?artCfg().id:''}',{bajo:this.checked},'Ritmo actualizado')">Esta semana voy liviano: solo lo esencial</label><button class="btn-b art-new" onclick="artGenerarSemana()" ${ya.length?'disabled':''}>${ya.length?'Ya armaste esta semana':'Armar las tareas de esta semana'}</button>${lista.length?`<div style="margin-top:10px">${lista.map(artTareaRow).join('')}</div>`:''}</div></details>`;
}
async function artGenerarSemana(){
  const cfg=artCfg(),lun=artLunes(today()),bajo=!!(cfg&&cfg.bajo),clave='ciclo-'+lun;
  const base=bajo?ART_RITMO.filter(r=>['grabación','revisión'].includes(r[1])||r[0].startsWith('Publicación 1')):ART_RITMO;
  const items=base.map(([t],i)=>({tipo:'tarea',datos:{titulo:t,semana:0,ciclo:clave,fecha:artSumarDias(lun,Math.min(6,Math.floor(i*5/base.length))),estado:'pendiente',enlace:'',notas:'',subtareas:[]}}));
  busy(1,'Armando la semana…');
  try{await api('arteGuardarLote',{items});ART=await api('arteListar');say(bajo?'Semana liviana armada':'Semana armada')}catch(e){say(e.message)}finally{busy(0);render()}
}
function artTablero(){
  const sem=ART_SEM!=null?Number(ART_SEM):Math.min(8,Math.max(1,artSemanaActual()));
  const t=artDe('tarea').filter(x=>Number(x.semana)===sem&&x.estado!=='archivada'),cols=[['pendiente','Pendiente'],['en_curso','En curso'],['hecha','Hecha']];
  const sel=`<label class="form-field art-sel">Semana<select onchange="ART_SEM=Number(this.value);render()">${Object.entries(ART_SEMANAS).map(([n,v])=>`<option value="${n}" ${Number(n)===sem?'selected':''}>Semana ${n} · ${esc(v[0])}</option>`).join('')}</select></label>`;
  const mover=(x,dir)=>{const o=['pendiente','en_curso','hecha'],i=Math.max(0,o.indexOf(x.estado==='pospuesta'?'pendiente':x.estado))+dir;return o[i]};
  return sel+`<div class="art-kanban">${cols.map(([k,l])=>{const l2=t.filter(x=>(x.estado==='pospuesta'?'pendiente':x.estado)===k);return `<div class="art-col"><h3>${l} <span>${l2.length}</span></h3>${l2.map(x=>`<div class="art-card"><b>${esc(x.titulo)}</b><small>${artFecha(x.fecha)}</small><div class="art-card-b">${k!=='pendiente'?`<button onclick="artCambiar('${x.id}',{estado:'${mover(x,-1)}'})" aria-label="Mover a la izquierda">‹</button>`:'<span></span>'}<button onclick="artMenu('${x.id}')" aria-label="Opciones">•••</button>${k!=='hecha'?`<button onclick="artCambiar('${x.id}',{estado:'${mover(x,1)}'})" aria-label="Mover a la derecha">›</button>`:'<span></span>'}</div></div>`).join('')||'<div class="empty" style="padding:12px">—</div>'}</div>`}).join('')}</div>`;
}
function artCalendario(){
  if(!ART_CAL_SEL)ART_CAL_SEL=today();
  const y=ART_CAL.getFullYear(),m=ART_CAL.getMonth(),startDow=(new Date(y,m,1).getDay()+6)%7,dias=new Date(y,m+1,0).getDate(),nombre=ART_CAL.toLocaleDateString('es-AR',{month:'long',year:'numeric'}),t=artDe('tarea').filter(x=>x.fecha&&x.estado!=='archivada');
  let celdas='';for(let i=0;i<startDow;i++)celdas+='<div class="cal-cell empty"></div>';
  for(let d=1;d<=dias;d++){const ds=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,l=t.filter(x=>x.fecha===ds);celdas+=`<button class="cal-cell ${ds===today()?'today':''} ${ds===ART_CAL_SEL?'sel':''}" onclick="ART_CAL_SEL='${ds}';render()"><span>${d}</span>${l.length?`<i class="dot ${l.every(x=>x.estado==='hecha')?'full':''}"></i>`:''}</button>`}
  const dia=t.filter(x=>x.fecha===ART_CAL_SEL);
  return `<div class="agenda-cols"><div class="agenda-mes"><div class="cal cal-mes"><div class="cal-head"><button onclick="ART_CAL=new Date(${y},${m-1},1);render()" aria-label="Mes anterior">‹</button><b>${nombre}</b><button onclick="ART_CAL=new Date(${y},${m+1},1);render()" aria-label="Mes siguiente">›</button></div><div class="cal-grid">${['L','M','X','J','V','S','D'].map(d=>`<span class="cal-dow">${d}</span>`).join('')}${celdas}</div></div></div><div class="agenda-dia"><div class="agenda-title"><span>${esc(new Date(ART_CAL_SEL+'T12:00:00').toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'}))}</span></div>${dia.map(artTareaRow).join('')||'<div class="empty">Sin tareas este día.</div>'}</div></div>`;
}

function artContenidos(){
  const f=ART_F.cont,l=artDe('contenido').filter(x=>f==='todos'||x.estado===f).sort((a,b)=>(a.f_publicacion||a.f_grabacion||'9999').localeCompare(b.f_publicacion||b.f_grabacion||'9999'));
  const chips=['todos',...ART_ESTADO_C].map(e=>artChip(e,f===e,`ART_F.cont='${e}';render()`)).join('');
  const rows=l.map(x=>{const pl=(x.plataformas||[]).map(p=>artBadge(p)).join('');const r=x.resultados||{},hay=Object.values(r).some(o=>Object.keys(o).length>1||(o.enlace));
   return artRow(x,esc(x.titulo)+artBadge(x.estado,'est-'+String(x.estado).replace(/\s/g,'-')),[x.formato,x.pilar].filter(Boolean).join(' · ')+(x.f_grabacion?' · graba '+artFecha(x.f_grabacion):'')+(x.f_publicacion?' · publica '+artFecha(x.f_publicacion):''),`<div class="art-badges">${pl}${hay?artBadge('con resultados','ok'):''}</div>${x.copy?`<div class="art-copy">${esc(x.copy.slice(0,140))}</div>`:''}`)}).join('');
  return `<div class="art-barra"><div class="chip-group">${chips}</div><button class="btn-b" onclick="artAbrirForm('contenido')">+ Publicación</button></div><div class="card">${rows||'<div class="empty">No hay publicaciones en este estado.</div>'}</div><p class="sub art-nota">Una misma publicación puede ir a varias plataformas: en “•••” cargás los resultados y el enlace de cada una por separado.</p>`;
}
function artContactos(){
  const hoy=today(),F=ART_F;
  let l=artDe('contacto');
  if(F.ctoEstado)l=l.filter(x=>x.estado===F.ctoEstado);
  if(F.ctoTipo)l=l.filter(x=>x.tipo_cto===F.ctoTipo);
  if(F.ctoCiudad)l=l.filter(x=>String(x.ciudad||'').toLowerCase().includes(F.ctoCiudad.toLowerCase()));
  if(F.ctoVencido)l=l.filter(x=>x.proximo_seguimiento&&x.proximo_seguimiento<=hoy&&!['confirmado','no concretado'].includes(x.estado));
  l=l.slice().sort((a,b)=>(a.proximo_seguimiento||'9999').localeCompare(b.proximo_seguimiento||'9999'));
  const opt=(arr,v)=>`<option value="">Todos</option>${arr.map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}`;
  const filtros=`<div class="art-filtros"><label class="form-field">Estado<select onchange="ART_F.ctoEstado=this.value;render()">${opt(ART_ESTADO_CTO,F.ctoEstado)}</select></label><label class="form-field">Tipo<select onchange="ART_F.ctoTipo=this.value;render()">${opt(ART_TIPO_CTO,F.ctoTipo)}</select></label><label class="form-field">Ciudad<input value="${esc(F.ctoCiudad)}" placeholder="Ej: Tucumán" onchange="ART_F.ctoCiudad=this.value.trim();render()"></label><label class="inline-check"><input type="checkbox" ${F.ctoVencido?'checked':''} onchange="ART_F.ctoVencido=this.checked;render()">Solo con seguimiento pendiente</label></div>`;
  const rows=l.map(x=>{const venc=x.proximo_seguimiento&&x.proximo_seguimiento<=hoy&&!['confirmado','no concretado'].includes(x.estado);
   return artRow(x,esc(x.nombre)+artBadge(x.estado,'est-'+String(x.estado).replace(/\s/g,'-'))+(venc?'<span class="badge-overdue">Seguimiento</span>':''),[x.organizacion,x.tipo_cto,x.ciudad].filter(Boolean).map(esc).join(' · ')+(x.proximo_seguimiento?' · seguir el '+artFecha(x.proximo_seguimiento):'')+(x.importe?' · '+money(artNum(x.importe)):''),(x.persona||x.instagram||x.email||x.telefono?`<div class="art-copy">${[x.persona,x.instagram,x.email,x.telefono].filter(Boolean).map(esc).join(' · ')}</div>`:''))}).join('');
  return `<div class="art-barra"><span class="sub">${l.length} contacto${l.length===1?'':'s'}</span><button class="btn-b" onclick="artAbrirForm('contacto')">+ Contacto</button></div>${filtros}<div class="card">${rows||'<div class="empty">Todavía no hay contactos con estos filtros. Armá tu lista de 20 posibles contactos en la semana 6.</div>'}</div>`;
}
function artOfertas(){
  const of=artDe('oferta'),pr=artDe('presupuesto').slice().sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||''));
  const ro=of.map(x=>artRow(x,esc(x.nombre)+artBadge(x.estado,'est-'+String(x.estado).replace(/\s/g,'-')),(x.precio?'Precio: '+esc(x.precio):'')+(x.modalidad?' · '+esc(x.modalidad):''),x.incluye?`<div class="art-copy">${esc(x.incluye.slice(0,120))}</div>`:'')).join('');
  const rp=pr.map(x=>artRow(x,esc(x.cliente)+artBadge(x.estado,'est-'+x.estado),[x.oferta,artFecha(x.fecha),x.importe?money(artNum(x.importe)):''].filter(Boolean).map(esc).join(' · ')+(x.seguimiento?' · seguir el '+artFecha(x.seguimiento):''),x.notas?`<div class="art-copy">${esc(x.notas.slice(0,100))}</div>`:'')).join('');
  return `<div class="art-barra"><h2 class="ag-titulo" style="margin:0">Servicios y productos</h2><button class="btn-b" onclick="artAbrirForm('oferta')">+ Oferta</button></div><div class="card">${ro||'<div class="empty">Sin ofertas.</div>'}</div><div class="art-barra" style="margin-top:20px"><h2 class="ag-titulo" style="margin:0">Presupuestos</h2><button class="btn-b" onclick="artAbrirForm('presupuesto')">+ Presupuesto</button></div><div class="card">${rp||'<div class="empty">Todavía no registraste presupuestos. Esto solo guarda el registro: no envía nada.</div>'}</div>`;
}
function artDinero(){
  const hoy=today(),per=[['mes','Este mes'],['3m','Últimos 3 meses'],['todo','Todo']];
  const desde=ART_DIN==='mes'?hoy.slice(0,7)+'-01':ART_DIN==='3m'?artSumarDias(hoy,-90):'0000-00-00';
  const l=artDe('movimiento').filter(m=>(m.fecha||'')>=desde).sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||''));
  const suma=tp=>l.filter(m=>m.tipo_mov===tp).reduce((a,m)=>a+artNum(m.importe),0),ing=suma('ingreso'),gas=suma('gasto');
  const rows=l.map(m=>artRow(m,esc(m.concepto)+artBadge(m.tipo_mov==='ingreso'?'Ingreso':'Gasto',m.tipo_mov==='ingreso'?'ok':'warn'),[artFecha(m.fecha),m.categoria,m.estado_pago].filter(Boolean).map(esc).join(' · '),`<div class="art-monto ${m.tipo_mov==='ingreso'?'pos':'neg'}">${m.tipo_mov==='ingreso'?'+':'−'} ${money(artNum(m.importe))}</div>`)).join('');
  return `<div class="art-barra"><div class="chip-group">${per.map(([k,lb])=>artChip(lb,ART_DIN===k,`ART_DIN='${k}';render()`)).join('')}</div><button class="btn-b" onclick="artAbrirForm('movimiento')">+ Movimiento</button></div><div class="fin-tiles"><div class="fin-tile"><small>Ingresos</small><b>${money(ing)}</b></div><div class="fin-tile"><small>Gastos</small><b>${money(gas)}</b></div><div class="fin-tile"><small>Balance</small><b>${money(ing-gas)}</b></div></div><div class="card" style="margin-top:14px">${rows||'<div class="empty">Sin movimientos en este período.</div>'}</div><p class="sub art-nota">Es un registro solo de la actividad musical. No se mezcla con tu sueldo ni con tus finanzas personales.</p>`;
}
function artRevisiones(){
  const cfg=artCfg()||{},pg=String(cfg.preguntas||'').split('\n').map(s=>s.trim()).filter(Boolean),l=artDe('revision').slice().sort((a,b)=>(b.periodo||'').localeCompare(a.periodo||''));
  const rows=l.map(x=>`<details class="mod-sec"><summary><h2>${x.tipo_rev==='mensual'?'Mensual':'Semanal'} · ${artFecha(x.periodo)}</h2><span class="art-prog">${artBadge('Editar')}</span></summary><div class="mod-sec-body">${Object.entries(x.respuestas||{}).map(([q,r])=>r?`<div class="art-q"><b>${esc(q)}</b><p>${esc(r)}</p></div>`:'').join('')||'<div class="empty">Sin respuestas.</div>'}<div class="art-num">${['consultas','presupuestos','fechas'].map(k=>x[k]!==undefined&&x[k]!==''?`<span>${k==='fechas'?'Fechas confirmadas':k[0].toUpperCase()+k.slice(1)}: <b>${esc(x[k])}</b></span>`:'').join('')}</div><button class="link" onclick="artRevForm('${x.id}')">Editar</button> <button class="link art-del" onclick="artBorrar('${x.id}')">Eliminar</button></div></details>`).join('');
  const conNum=l.filter(x=>x.consultas!==undefined&&x.consultas!=='').slice().reverse();
  const tend=conNum.length>=3?`<div class="card art-tend"><b>Consultas por revisión</b><div class="art-spark">${conNum.slice(-8).map(x=>`<span style="height:${Math.max(6,Math.min(60,artNum(x.consultas)*6))}px" title="${artFecha(x.periodo)}: ${esc(x.consultas)}"></span>`).join('')}</div></div>`:`<p class="sub art-nota">Las tendencias aparecen cuando cargues al menos 3 revisiones con número de consultas. Hasta entonces no se muestra nada inventado.</p>`;
  return `<div class="art-barra"><span class="sub">${l.length} revisión${l.length===1?'':'es'}</span><span><button class="btn-b" onclick="artRevForm('', 'semanal')">+ Semanal</button> <button class="btn-b" onclick="artRevForm('', 'mensual')">+ Mensual</button></span></div>${tend}<div>${rows||'<div class="empty">Todavía no hiciste ninguna revisión. Dura 20 minutos por semana.</div>'}</div>`;
}
function artRevForm(id,tipo){
  const cfg=artCfg()||{},pg=String(cfg.preguntas||'').split('\n').map(s=>s.trim()).filter(Boolean),x=id?artPorId(id):{tipo_rev:tipo||'semanal',periodo:today(),respuestas:{}},s=artStats();
  const d=$('#modal');
  d.innerHTML=`<form onsubmit="return artGuardarRev(event,'${id||''}')"><h2>${id?'Editar':'Nueva'} revisión ${x.tipo_rev==='mensual'?'mensual':'semanal'}</h2><input type="hidden" name="tipo_rev" value="${x.tipo_rev||'semanal'}"><label class="form-field">Fecha de cierre<input name="periodo" type="date" value="${esc(x.periodo||today())}"></label><div class="art-snap"><small>Datos de la app hoy (solo de referencia)</small><span>Publicadas: <b>${s.publicadas}</b></span><span>Contactados: <b>${s.contactados}</b></span><span>Presupuestos enviados: <b>${s.presEnv}</b></span><span>Ingresos del mes: <b>${money(s.ing)}</b></span></div><div class="art-res"><label class="form-field">Consultas recibidas<input name="consultas" inputmode="numeric" value="${esc(x.consultas??'')}"></label><label class="form-field">Presupuestos enviados<input name="presupuestos" inputmode="numeric" value="${esc(x.presupuestos??'')}"></label><label class="form-field">Fechas confirmadas<input name="fechas" inputmode="numeric" value="${esc(x.fechas??'')}"></label></div>${pg.map((q,i)=>`<label class="form-field">${esc(q)}<textarea name="q_${i}" rows="2">${esc((x.respuestas||{})[q]||'')}</textarea></label>`).join('')}<div class="actions"><button type="button" class="cancel" onclick="$('#modal').close()">Cancelar</button><button class="save">Guardar</button></div></form>`;
  d.showModal();
}
async function artGuardarRev(ev,id){
  ev.preventDefault();const fd=new FormData(ev.target),cfg=artCfg()||{},pg=String(cfg.preguntas||'').split('\n').map(s=>s.trim()).filter(Boolean),resp={};
  pg.forEach((q,i)=>{const v=String(fd.get('q_'+i)||'').trim();if(v)resp[q]=v});
  const prev=id?artDatos(artPorId(id)):{};
  await artGuardar('revision',id,Object.assign(prev,{tipo_rev:fd.get('tipo_rev'),periodo:String(fd.get('periodo')||today()),consultas:String(fd.get('consultas')||'').trim(),presupuestos:String(fd.get('presupuestos')||'').trim(),fechas:String(fd.get('fechas')||'').trim(),respuestas:resp}));
  $('#modal').close();return false;
}
function artCanales(){
  const c=artCfg()||{},links=String(c.canales||'').split('\n').map(s=>s.split('|').map(a=>a.trim())).filter(a=>a[0]);
  return `<div class="card"><h2 class="ag-sub">Mis canales</h2>${links.map(([n,u])=>`<div class="item"><div class="item-main">${esc(n)}<div class="sub">${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a>`:'Sin enlace'}</div></div></div>`).join('')||'<div class="empty">Sin canales.</div>'}</div>
<div class="card" style="margin-top:14px"><h2 class="ag-sub">Presentación base</h2><p style="color:var(--ink)">${esc(c.bio||'')}</p>${c.contacto?`<p class="sub">Contrataciones: ${esc(c.contacto)}</p>`:'<p class="sub">Todavía no elegiste el medio principal de contrataciones.</p>'}</div>
<div class="card" style="margin-top:14px"><h2 class="ag-sub">Obras y derechos</h2><p class="sub">${esc(c.sadaic||ART_SADAIC)}</p></div>
<div class="card" style="margin-top:14px"><h2 class="ag-sub">Ajustes y exportación</h2><button class="btn-b" onclick="artAbrirForm('config','${c.id||''}')">Editar canales y ajustes</button><div class="art-export"><button class="link" onclick="artExportar('tarea')">Plan y tareas (CSV)</button><button class="link" onclick="artExportar('contenido')">Contenidos (CSV)</button><button class="link" onclick="artExportar('contacto')">Contactos (CSV)</button><button class="link" onclick="artExportar('presupuesto')">Presupuestos (CSV)</button><button class="link" onclick="artExportar('movimiento')">Dinero (CSV)</button><button class="link" onclick="artResumen()">Resumen del ciclo (texto)</button></div></div>`;
}
function artDescargar(nombre,texto,tipo){const b=new Blob([texto],{type:tipo}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nombre;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function artExportar(tipo){
  const l=artDe(tipo);if(!l.length)return say('No hay datos para exportar');
  const cols=[...new Set(l.flatMap(x=>Object.keys(artDatos(x))))],cel=v=>{if(v==null)return '';if(typeof v==='object')v=JSON.stringify(v);return '"'+String(v).replace(/"/g,'""')+'"'};
  artDescargar('impulso-musical-'+tipo+'-'+today()+'.csv','﻿'+[cols.join(','),...l.map(x=>cols.map(c=>cel(x[c])).join(','))].join('\r\n'),'text/csv;charset=utf-8');
}
function artResumen(){
  const s=artStats(),pl=ART_PLATS.map(p=>{const l=artDe('contenido').filter(x=>(x.plataformas||[]).includes(p));return l.length?'- '+p+': '+l.length+' publicaciones ('+l.filter(x=>x.estado==='publicado').length+' publicadas)':''}).filter(Boolean).join('\n');
  const txt=['IMPULSO MUSICAL — EMILIANO VILLAGRA','Resumen del ciclo al '+today(),'','TAREAS: '+s.hechas+' de '+s.tot+' completadas ('+s.venc.length+' vencidas)','PUBLICACIONES: '+s.publicadas+' publicadas, '+s.planificadas+' planificadas',pl,'CONTACTOS: '+s.contactados+' iniciados, '+s.consultas+' con respuesta o avance','PRESUPUESTOS ENVIADOS: '+s.presEnv,'CONTRATACIONES CONFIRMADAS: '+s.contrat,'INGRESOS DEL MES: '+money(s.ing),'GASTOS DEL MES: '+money(s.gas),'','Los números salen solo de lo que cargaste en la app.'].join('\n');
  artDescargar('impulso-musical-resumen-'+today()+'.txt',txt,'text/plain;charset=utf-8');
}

VIEWS.artistico=function(){
  const cab=`<div class="module-head"><button class="link" onclick="go('hub')">‹ Inicio</button><h1>Actividad artística</h1><p>Impulso Musical — Emiliano Villagra</p></div>`;
  if(AUTH?.user?.rol!=='admin')return cab+'<div class="empty">Este módulo es solo para el administrador.</div>';
  if(ART===null){setTimeout(cargarArte,0);return cab+'<div class="empty">Cargando tu plan…</div>'}
  if(ART_SEMBRANDO||!artCfg())return cab+'<div class="empty">Armando tu plan de 8 semanas…</div>';
  const tabs=`<div class="art-tabs" role="tablist">${ART_TABS.map(([k,l])=>`<button role="tab" aria-selected="${ART_TAB===k}" class="${ART_TAB===k?'on':''}" onclick="ART_TAB='${k}';render()">${l}</button>`).join('')}</div>`;
  const cuerpo={panel:artPanel,plan:artPlan,contenidos:artContenidos,contactos:artContactos,ofertas:artOfertas,dinero:artDinero,revisiones:artRevisiones,canales:artCanales}[ART_TAB]();
  return cab+tabs+`<div class="art-body">${cuerpo}</div>`;
};
