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
  const estado=v=>v<70?ROJO:v>180?AMBAR:NAVY;
  nueva();
  rect(0,0,W,86,NAVY);
  txt(M,40,'Reporte de salud',22,[1,1,1],true);
  txt(M,62,'Peso y azúcar en sangre  |  '+fmtF(desde)+' al '+fmtF(hasta)+' ('+dias+' días)',11,[.85,.92,.96]);
  if(nombre)txtD(W-M,40,nombre,11,[1,1,1],true);
  txtD(W-M,62,'Progreso+',10,[.62,.8,.86]);
  // resumen
  const kg=pesos.map(p=>p.kg),pIni=kg[0],pFin=kg[kg.length-1],vals=gl.map(g=>g.valor_mgdl);
  const prom=vals.length?Math.round(vals.reduce((a,b)=>a+b,0)/vals.length):null,enRango=vals.length?Math.round(vals.filter(v=>v>=70&&v<=180).length/vals.length*100):null;
  const kp=[['Peso inicial',pIni!=null?fnum(pIni)+' kg':'-'],['Peso final',pFin!=null?fnum(pFin)+' kg':'-'],['Cambio',pIni!=null?(pFin-pIni>0?'+':'')+fnum(pFin-pIni)+' kg':'-'],['Azúcar promedio',prom!=null?prom+' mg/dL':'-'],['Mínimo / máximo',vals.length?Math.min(...vals)+' / '+Math.max(...vals):'-'],['En rango 70-180',enRango!=null?enRango+'%':'-']];
  const kw=(W-2*M-5*8)/6;
  kp.forEach((k,i)=>{const x=M+i*(kw+8);rect(x,104,kw,46,FONDO);txt(x+7,119,k[0],8.5,GRIS);txt(x+7,140,k[1],12.5,NAVY,true)});
  txt(M,168,gl.length+' mediciones de glucosa y '+pesos.length+' registros de peso en el período.',9,GRIS);
  // grafico de peso
  const gx=M+34,gw=W-2*M-44;
  txt(M,196,'Evolución del peso',13,NAVY,true);
  const py=206,ph=150;
  rect(M,py,W-2*M,ph+28,[1,1,1]);marco(M,py,W-2*M,ph+28,LINEA);
  if(pesos.length){
    let mn=Math.min(...kg),mx=Math.max(...kg);if(mx-mn<1){const m=(mx+mn)/2;mn=m-.5;mx=m+.5}const pad=(mx-mn)*.15;mn-=pad;mx+=pad;
    const yK=v=>py+12+(1-(v-mn)/(mx-mn))*(ph-12);
    for(let i=0;i<=4;i++){const v=mn+(mx-mn)*i/4,y=yK(v);linea(gx,y,gx+gw,y,LINEA,.4);txtD(gx-5,y+3,fnum(v),8,GRIS)}
    let pts=pesos.map(p=>[xDe(p.fecha,gx+6,gw-12),yK(p.kg)]);
    for(let i=1;i<pts.length;i++)linea(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],AQUA,1.6);
    pts.forEach((p,i)=>punto(p[0],p[1],i===pts.length-1?3.6:2.4,i===pts.length-1?NAVY:AQUA));
    pts.slice(-1).forEach(p=>txtD(p[0]+4,p[1]-8,fnum(pFin)+' kg',9,NAVY,true));
  }else txt(gx,py+ph/2,'No hay pesos cargados en este período.',10,GRIS);
  txt(gx,py+ph+20,corta(desde),8,GRIS);txtD(gx+gw,py+ph+20,corta(hasta),8,GRIS);
  // grafico de glucosa
  txt(M,396,'Azúcar en sangre, día a día (mg/dL)',13,NAVY,true);
  const sy=406,sh=210;
  rect(M,sy,W-2*M,sh+28,[1,1,1]);marco(M,sy,W-2*M,sh+28,LINEA);
  if(gl.length){
    const mx=Math.max(260,Math.ceil((Math.max(...vals)+10)/20)*20),mn=Math.min(40,Math.floor((Math.min(...vals)-10)/10)*10);
    const yG=v=>sy+12+(1-(v-mn)/(mx-mn))*(sh-12);
    rect(gx,yG(180),gw,yG(70)-yG(180),[.88,.95,.96]);
    [mn===0?0:mn,70,100,150,180,250].filter((v,i,a)=>v>=mn&&v<=mx&&a.indexOf(v)===i).forEach(v=>{const y=yG(v);linea(gx,y,gx+gw,y,v===70||v===180?AQUA:LINEA,v===70||v===180?.7:.4);txtD(gx-5,y+3,String(v),8,GRIS)});
    txt(gx+4,yG(180)-3,'rango de referencia 70-180',7.5,AQUA);
    const porDia={};gl.forEach(g=>{(porDia[g.fecha]=porDia[g.fecha]||[]).push(g.valor_mgdl)});
    const fechas=Object.keys(porDia).sort();
    const prevPt=[];
    fechas.forEach(f=>{const v=porDia[f],x=xDe(f,gx+6,gw-12),a=Math.min(...v),b=Math.max(...v),m=Math.round(v.reduce((p,q)=>p+q,0)/v.length);
      if(v.length>1)linea(x,yG(a),x,yG(b),LINEA,1.2);
      v.forEach(q=>punto(x,yG(q),1.8,estado(q)));
      prevPt.push([x,yG(m)])});
    for(let i=1;i<prevPt.length;i++)linea(prevPt[i-1][0],prevPt[i-1][1],prevPt[i][0],prevPt[i][1],NAVY,.8);
  }else txt(gx,sy+sh/2,'No hay mediciones de azúcar en este período.',10,GRIS);
  txt(gx,sy+sh+20,corta(desde),8,GRIS);txtD(gx+gw,sy+sh+20,corta(hasta),8,GRIS);
  punto(M+6,662,3,NAVY);txt(M+13,665,'dentro del rango',8.5,GRIS);punto(M+104,662,3,AMBAR);txt(M+111,665,'alto (>180)',8.5,GRIS);punto(M+170,662,3,ROJO);txt(M+177,665,'bajo (<70)',8.5,GRIS);txt(M+240,665,'La línea une el promedio de cada día.',8.5,GRIS);
  txt(M,696,'Este reporte es solo informativo: no es un diagnóstico ni reemplaza la consulta con tu médico/a.',8.5,GRIS);
  // tabla dia por dia
  const MOM={ayunas:'en ayunas',antes_comer:'antes de comer',despues_comer:'2 h después de comer',antes_dormir:'antes de dormir',madrugada:'madrugada',otro:''};
  const SIN={bien:'bien',mareo:'mareo',sudor:'sudor frío',temblor:'temblor',hambre:'hambre',sed:'sed',cansancio:'cansancio',vision_borrosa:'visión borrosa',dolor_cabeza:'dolor de cabeza',irritabilidad:'irritabilidad',ganas_de_orinar:'ganas de orinar',nauseas:'náuseas',ansiedad:'ansiedad',sueno:'sueño'};
  const diasUnicos=[...new Set([...pesos.map(p=>p.fecha),...gl.map(g=>g.fecha)])].sort();
  const cab=()=>{txt(M,58,'Detalle día por día',14,NAVY,true);rect(M,70,W-2*M,18,NAVY);txt(M+6,82,'Fecha',9,[1,1,1],true);txt(M+70,82,'Peso',9,[1,1,1],true);txt(M+120,82,'Azúcar en sangre y cómo me sentí',9,[1,1,1],true);return 96};
  let y=0;
  if(!diasUnicos.length){nueva();y=cab();txt(M,y+12,'No hay registros en este período.',10,GRIS)}
  else{
    nueva();y=cab();let alt=false;
    for(const f of diasUnicos){
      const pw=pesos.filter(p=>p.fecha===f).map(p=>fnum(p.kg)+' kg').join(', ')||'-';
      const lineas=[];
      gl.filter(g=>g.fecha===f).forEach(g=>{const sint=(g.sintomas||[]).map(s=>SIN[s]||s).join(', ');const extra=[MOM[g.momento],sint,g.sensacion,g.nota].filter(Boolean).join(' - ');lineas.push({v:g.valor_mgdl,tx:g.hora+'  '+g.valor_mgdl+' mg/dL'+(extra?'  ('+extra+')':'')})});
      const filas=[];lineas.forEach(l=>{const max=88;let s=l.tx;const partes=[];while(s.length>max){let i=s.lastIndexOf(' ',max);if(i<20)i=max;partes.push(s.slice(0,i));s=s.slice(i).trim()}partes.push(s);partes.forEach((p,i)=>filas.push({v:l.v,tx:(i?'      ':'')+p}))});
      if(!filas.length)filas.push({v:null,tx:'-'});
      const alto=filas.length*12+8;
      if(y+alto>H-50){nueva();y=cab();alt=false}
      if(alt)rect(M,y-2,W-2*M,alto,[.96,.975,.985]);alt=!alt;
      txt(M+6,y+9,corta(f),9.5,NAVY,true);txt(M+70,y+9,pw,9.5,NAVY);
      filas.forEach((fl,i)=>txt(M+120,y+9+i*12,fl.tx,9,fl.v!=null?estado(fl.v):GRIS));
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
