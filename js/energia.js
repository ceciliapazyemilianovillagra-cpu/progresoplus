// Energía — guía privada de hábitos para vitalidad y salud sexual.
function energiaIcon(){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 10-13h-7z"/><path d="M6.5 4.5A7.5 7.5 0 0 0 4 10c0 4.4 3.6 8 8 8"/></svg>`}
function energiaHtml(){
 const base=[
  ['Dormí primero','Apuntá a un horario de sueño regular. La energía, el ánimo y el deseo suelen resentirse cuando el descanso viene corto o fragmentado.'],
  ['Movete todos los días','Caminatas, fuerza progresiva y menos tiempo sentado ayudan a la circulación, al ánimo y al manejo de la glucosa. Empezá con un nivel que puedas sostener.'],
  ['Cuidá tus números','Glucosa, presión y colesterol no son detalles: la salud vascular y nerviosa influye en la función sexual. Llevá tus controles y conversalos en consulta.'],
  ['Bajá la exigencia','No todo tiene que “rendir”. Bajá el estrés, hablá de lo que necesitás y priorizá intimidad, placer y conexión por encima del desempeño.']
 ];
 const comidas=['Verduras y frutas enteras en la mayor parte de las comidas.','Proteínas: huevo, pescado, pollo, carnes magras, yogur natural, legumbres.','Grasas de calidad: aceite de oliva, palta, frutos secos y semillas en porciones acordes.','Carbohidratos con fibra: avena, legumbres, pan o arroz integral, y cantidades compatibles con tu plan de diabetes.','Agua como bebida habitual.'];
 const evitar=['Fumar o vapear: afecta la circulación.','Alcohol en exceso y comidas muy abundantes antes de un encuentro.','Usar testosterona, estimulantes o productos “naturales” sin indicación y análisis médicos.','Descuidar la glucosa, la presión, el colesterol o los controles por vergüenza.','Medirte por una única noche: el cansancio, el estrés y la glucosa pueden variar.'];
 return `<div class="module-head energia-head"><span class="energia-kicker">CUIDADO PERSONAL</span><h1>Energía</h1><p>Vitalidad, libido y plenitud sexual, con hábitos que cuidan todo tu cuerpo.</p></div>
 <section class="energia-hero" aria-label="Energía y plenitud sexual"><div class="energia-orb">${energiaIcon()}</div><div><span>Tu base</span><strong>energía, conexión y salud</strong><p>La salud sexual también es salud cardiovascular, metabólica, emocional y relacional.</p></div></section>
 <p class="energia-disclaimer">Guía orientativa. Si aparecen cambios persistentes en deseo, erección, dolor, ánimo o energía, hablalo con tu médico o endocrinólogo: es parte normal del cuidado de la diabetes.</p>
 <section class="energia-grid" aria-label="Pilares de energía">${base.map(([t,d],i)=>`<article class="energia-pillar"><span class="energia-num">0${i+1}</span><h2>${t}</h2><p>${d}</p></article>`).join('')}</section>
 <section class="energia-section"><h2>Comidas que acompañan</h2><p class="sub">No hay un alimento mágico: lo que más suma es un patrón sostenible y compatible con tu plan.</p><ul class="energia-list">${comidas.map(x=>`<li>${x}</li>`).join('')}</ul></section>
 <section class="energia-section energia-avoid"><h2>Qué conviene evitar</h2><ul class="energia-list">${evitar.map(x=>`<li>${x}</li>`).join('')}</ul></section>
 <section class="energia-section"><h2>Cómo vivirlo</h2><div class="energia-routine"><div><b>Durante el día</b><span>Comé con regularidad, tomá agua, caminá, hacé pausas y exponete a luz natural.</span></div><div><b>En vínculos</b><span>Hablá de deseo, límites y expectativas. La cercanía no se reduce al rendimiento.</span></div><div><b>Con tu salud</b><span>Registrá peso, glucosa, presión y síntomas. Llevalos a la consulta para tomar decisiones con datos.</span></div></div></section>
 <section class="energia-alert" role="note"><div>${energiaIcon()}</div><div><h2>Cuándo pedir turno</h2><p>Si la dificultad de erección o el bajo deseo se mantienen, si hay dolor, curvatura nueva, síntomas urinarios, cansancio marcado o ánimo bajo. Puede tener tratamiento y conviene revisarlo.</p></div></section>
 <p class="energia-source">Contenido basado en recomendaciones de diabetes y salud sexual del NIDDK y CDC. Esta pantalla no reemplaza una consulta profesional.</p>`;
}
VIEWS.energia=energiaHtml;
// En celular se accede desde Inicio para conservar una barra inferior simple de cinco acciones.
(()=>{const config=document.querySelector('.sidebar button[data-v="config"]');if(!config)return;const b=document.createElement('button');b.dataset.v='energia';b.setAttribute('onclick',"go('energia')");b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 10-13h-7z"/></svg>Energía`;config.before(b)})();
