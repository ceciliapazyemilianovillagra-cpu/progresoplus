// Progreso+ - Reporte en PDF: evolución del peso y del azúcar día a día, con el período que elijas.
// Genera un PDF real en el dispositivo (sin servicios externos): textos Helvetica y gráficos vectoriales.
function repAbrir(){
  const hoy=today(),d30=new Date(Date.now()-29*864e5).toISOString().slice(0,10);
  const d=$('#modal');
  d.innerHTML=`<form method="dialog" onsubmit="return false"><h2>Reporte en PDF</h2><p class="sub" style="margin:0 0 10px">Peso y azúcar en sangre, día a día, del período que elijas.</p>
<div class="chip-group"><button type="button" class="chip" onclick="repRango(7)">7 días</button><button type="button" class="chip on" onclick="repRango(30)">30 días</button><button type="button" class="chip" onclick="repRango(90)">3 meses</button></div>
<label class="form-field">Desde<input id="repD" type="date" value="${d30}" max="${hoy}"></label>
<label class="form-field">Hasta<input id="repH" type="date" value="${hoy}" max="${hoy}"></label>
<div class="actions"><button type="button" class="cancel" onclick="$('#modal').close()">Cancelar</button><button type="button" class="save" onclick="repDescargar()">Descargar PDF</button></div></form>`;
  d.showModal();
}
function repRango(n){$('#repH').value=today();$('#repD').value=new Date(Date.now()-(n-1)*864e5).toISOString().slice(0,10);document.querySelectorAll('#modal .chip').forEach(c=>c.classList.toggle('on',c.textContent.startsWith(n===90?'3':String(n))))}
async function repDescargar(){
  const d=$('#repD').value,h=$('#repH').value;
  if(!d||!h||d>h)return say('Revisá las fechas: "desde" no puede ser posterior a "hasta"');
  if((Date.parse(h)-Date.parse(d))/864e5>370)return say('Elegí un período de hasta un año');
  busy(1,'Armando tu reporte…');
  try{
    const gl=await api('glucListar');if(typeof GLUC!=='undefined')GLUC=gl;
    const bytes=repPdf(d,h,DB.pesos||[],gl||[],(AUTH&&AUTH.user&&AUTH.user.nombre)||'');
    const blob=new Blob([bytes],{type:'application/pdf'}),a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download=`reporte-salud_${d}_a_${h}.pdf`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    $('#modal').close();say('Reporte descargado');
  }catch(e){say(e.message||'No se pudo armar el reporte')}finally{busy(0)}
}
// ---------- generador de PDF mínimo ----------
function repPdf(desde,hasta,pesosAll,glAll,nombre){
  const W=595,H=842,M=40,NAVY=[.059,.165,.239],AQUA=[.122,.541,.62],GRIS=[.365,.451,.518],LINEA=[.835,.886,.918],AMBAR=[.79,.47,.1],ROJO=[.7,.15,.12],FONDO=[.902,.937,.961];
  const pesos=pesosAll.filter(p=>p.fecha>=desde&&p.fecha<=hasta).sort((a,b)=>a.fecha.localeCompare(b.fecha));
  const gl=glAll.filter(g=>g.fecha>=desde&&g.fecha<=hasta).sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora));
  const t=s=>String(s==null?'':s).replace(/[\u2212\u2013\u2014]/g,'-').replace(/\u2192/g,'>').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/\u2026/g,'...').replace(/[^\x20-\xff]/g,'?').replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');
  const fnum=(n,d=1)=>Number(n).toFixed(d).replace('.',',');
  const fmtF=f=>{const [y,m,dd]=f.split('-');return dd+'/'+m+'/'+y};
  const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  const corta=f=>{const [,m,dd]=f.split('-');return +dd+' '+MES[+m-1]};
  const pags=[];let c=null;
  const nueva=()=>{c=[];pags.push(c);return c};
  const col=(a,s)=>(s?'RG':'rg');
  const rg=(a,k)=>`${a[0]} ${a[1]} ${a[2]} ${k}`;
  const txt=(x,y,s,size,color,bold)=>{c.push(`BT /${bold?'F2':'F1'} ${size} Tf ${rg(color,'rg')} ${x.toFixed(1)} ${(H-y).toFixed(1)} Td (${t(s)}) Tj ET`)};
  const txtD=(xr,y,s,size,color,bold)=>{const w=String(s).length*size*(bold?.56:.5);txt(xr-w,y,s,size,color,bold)};
  const rect=(x,y,w,h,color)=>c.push(`${rg(color,'rg')} ${x.toFixed(1)} ${(H-y-h).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`);
  const marco=(x,y,w,h,color)=>c.push(`${rg(color,'RG')} 0.6 w ${x.toFixed(1)} ${(H-y-h).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re S`);
  const linea=(x1,y1,x2,y2,color,ancho)=>c.push(`${rg(color,'RG')} ${ancho||.6} w ${x1.toFixed(1)} ${(H-y1).toFixed(1)} m ${x2.toFixed(1)} ${(H-y2).toFixed(1)} l S`);
  const punto=(x,y,r,color)=>{const k=.5523*r,X=x,Y=H-y;c.push(`${rg(color,'rg')} ${(X+r).toFixed(1)} ${Y.toFixed(1)} m ${(X+r).toFixed(1)} ${(Y+k).toFixed(1)} ${(X+k).toFixed(1)} ${(Y+r).toFixed(1)} ${X.toFixed(1)} ${(Y+r).toFixed(1)} c ${(X-k).toFixed(1)} ${(Y+r).toFixed(1)} ${(X-r).toFixed(1)} ${(Y+k).toFixed(1)} ${(X-r).toFixed(1)} ${Y.toFixed(1)} c ${(X-r).toFixed(1)} ${(Y-k).toFixed(1)} ${(X-k).toFixed(1)} ${(Y-r).toFixed(1)} ${X.toFixed(1)} ${(Y-r).toFixed(1)} c ${(X+k).toFixed(1)} ${(Y-r).toFixed(1)} ${(X+r).toFixed(1)} ${(Y-k).toFixed(1)} ${(X+r).toFixed(1)} ${Y.toFixed(1)} c f`)};
  const dias=Math.round((Date.parse(hasta)-Date.parse(desde))/864e5)+1;
  const xDe=(f,x0,w)=>x0+(dias<=1?w/2:(Date.parse(f)-Date.parse(desde))/864e5/(dias-1)*w);
  const RNG={ayunas:[80,130],despues_comer:[70,180],antes_comer:[70,160]};const estado=(v,m)=>{const r=RNG[m]||[70,180];return v<r[0]?ROJO:v>r[1]?AMBAR:NAVY};
  nueva();
  rect(0,0,W,86,NAVY);
  txt(M,40,'Reporte de salud',22,[1,1,1],true);
  txt(M,62,'Peso y azúcar en sangre  |  '+fmtF(desde)+' al '+fmtF(hasta)+' ('+dias+' días)',11,[.85,.92,.96]);
  if(nombre)txtD(W-M,40,nombre,11,[1,1,1],true);
  txtD(W-M,62,'Progreso+',10,[.62,.8,.86]);
  txt(M,106,gl.length+' mediciones de glucosa y '+pesos.length+' registros de peso en el período.',9,GRIS);
  txt(M,119,'Referencia normal: en ayunas 80-130, 2 h después del almuerzo hasta 180, antes de cenar hasta 160 (mg/dL). Solo informativo, no es un diagnóstico.',7.5,GRIS);
  // tabla dia por dia
  const MOM={ayunas:'en ayunas',antes_comer:'antes de cenar',despues_comer:'2 h después del almuerzo',antes_dormir:'antes de dormir',madrugada:'madrugada',otro:''};
  const SIN={bien:'bien',mareo:'mareo',sudor:'sudor frío',temblor:'temblor',hambre:'hambre',sed:'sed',cansancio:'cansancio',vision_borrosa:'visión borrosa',dolor_cabeza:'dolor de cabeza',irritabilidad:'irritabilidad',ganas_de_orinar:'ganas de orinar',nauseas:'náuseas',ansiedad:'ansiedad',sueno:'sueño'};
  const diasUnicos=[...new Set([...pesos.map(p=>p.fecha),...gl.map(g=>g.fecha)])].sort();
  const cab=(p1)=>{const o=p1?130:0;txt(M,58+o,'Detalle día por día',14,NAVY,true);rect(M,70+o,W-2*M,18,NAVY);txt(M+6,82+o,'Fecha',9,[1,1,1],true);txt(M+70,82+o,'Peso',9,[1,1,1],true);txt(M+120,82+o,'Azúcar en sangre y cómo me sentí',9,[1,1,1],true);return 96+o};
  let y=0;
  if(!diasUnicos.length){y=cab(1);txt(M,y+12,'No hay registros en este período.',10,GRIS)}
  else{
    y=cab(1);let alt=false;
    for(const f of diasUnicos){
      const pw=pesos.filter(p=>p.fecha===f).map(p=>fnum(p.kg)+' kg').join(', ')||'-';
      const lineas=[];
      gl.filter(g=>g.fecha===f).forEach(g=>{const sint=(g.sintomas||[]).map(s=>SIN[s]||s).join(', ');const extra=[MOM[g.momento],sint,g.sensacion,g.nota].filter(Boolean).join(' - ');lineas.push({v:g.valor_mgdl,m:g.momento,tx:g.hora+'  '+g.valor_mgdl+' mg/dL'+(extra?'  ('+extra+')':'')})});
      const filas=[];lineas.forEach(l=>{const max=88;let s=l.tx;const partes=[];while(s.length>max){let i=s.lastIndexOf(' ',max);if(i<20)i=max;partes.push(s.slice(0,i));s=s.slice(i).trim()}partes.push(s);partes.forEach((p,i)=>filas.push({v:l.v,m:l.m,tx:(i?'      ':'')+p}))});
      if(!filas.length)filas.push({v:null,tx:'-'});
      const alto=filas.length*12+8;
      if(y+alto>H-50){nueva();y=cab();alt=false}
      if(alt)rect(M,y-2,W-2*M,alto,[.96,.975,.985]);alt=!alt;
      txt(M+6,y+9,corta(f),9.5,NAVY,true);txt(M+70,y+9,pw,9.5,NAVY);
      filas.forEach((fl,i)=>txt(M+120,y+9+i*12,fl.tx,9,fl.v!=null?estado(fl.v,fl.m):GRIS));
      y+=alto;
    }
  }
  // pie con numeracion
  pags.forEach((pg,i)=>{c=pg;linea(M,H-34,W-M,H-34,LINEA,.5);txt(M,H-20,'Progreso+  |  reporte generado el '+fmtF(today()),8,GRIS);txtD(W-M,H-20,'Página '+(i+1)+' de '+pags.length,8,GRIS)});
  // ensamblar PDF
  const objs=[];const add=s=>{objs.push(s);return objs.length};
  const cat=add('<< /Type /Catalog /Pages 2 0 R >>');add('');
  const f1=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'),f2=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const kids=[];
  pags.forEach(pg=>{const s=pg.join('\n');const cn=add(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`);const pn=add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${cn} 0 R >>`);kids.push(pn+' 0 R')});
  objs[1]=`<< /Type /Pages /Count ${kids.length} /Kids [${kids.join(' ')}] >>`;
  let out='%PDF-1.4\n';const offs=[];
  objs.forEach((o,i)=>{offs.push(out.length);out+=`${i+1} 0 obj\n${o}\nendobj\n`});
  const xr=out.length;out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+offs.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${objs.length+1} /Root ${cat} 0 R >>\nstartxref\n${xr}\n%%EOF`;
  const u=new Uint8Array(out.length);for(let i=0;i<out.length;i++)u[i]=out.charCodeAt(i)&255;
  return u;
}
