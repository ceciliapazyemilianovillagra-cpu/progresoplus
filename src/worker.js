import data from '../api/data.js';
import captura from '../api/captura.js';
import mercadopago from '../api/mercadopago.js';
import analyzeFood from '../api/analyze-food.js';
import analyzeWellbeing from '../api/analyze-wellbeing.js';
import gcalCallback from '../api/gcal-callback.js';
import postgres from 'postgres';

const handlers={
  '/api/data':data,
  '/api/captura':captura,
  '/api/mercadopago':mercadopago,
  '/api/analyze-food':analyzeFood,
  '/api/analyze-wellbeing':analyzeWellbeing,
  '/api/gcal-callback':gcalCallback
};

function nodeRequest(request,url,body){
  const headers={};
  request.headers.forEach((value,key)=>{headers[key.toLowerCase()]=value});
  return {method:request.method,headers,query:Object.fromEntries(url.searchParams),body,url:url.toString()};
}

function nodeResponse(){
  let status=200,body='',sent=false;
  const headers=new Headers({'content-type':'application/json; charset=utf-8'});
  return {
    status(code){status=code;return this},
    setHeader(name,value){
      if(String(name).toLowerCase()==='set-cookie')headers.append('Set-Cookie',String(value));
      else headers.set(name,String(value));
    },
    json(value){body=JSON.stringify(value);sent=true;return this},
    response(){return new Response(body,{status:sent?status:204,headers})}
  };
}

function securityHeaders(response){
  const headers=new Headers(response.headers);
  headers.set('X-Content-Type-Options','nosniff');
  headers.set('Referrer-Policy','strict-origin-when-cross-origin');
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}

function assetRequest(request,url){
  if(url.pathname==='/calendario'||url.pathname==='/calendario/'){const r=new URL(request.url);r.pathname='/';return new Request(r,request)}
  if(url.pathname==='/'||url.pathname.includes('.'))return request;
  const html=new URL(request.url);
  html.pathname=`${url.pathname}.html`;
  return new Request(html,request);
}

export default {
  // Una vez por dia consulta la base para que Supabase no pause el proyecto por inactividad.
  async scheduled(_event,env){
    if(!env.HYPERDRIVE?.connectionString)return;
    const sql=postgres(env.HYPERDRIVE.connectionString,{prepare:true,max:1,idle_timeout:5});
    try{await sql`select count(*) from usuarios`}catch(e){console.error('[keepalive]',e)}finally{await sql.end({timeout:2}).catch(()=>{})}
  },
  async fetch(request,env){
    const url=new URL(request.url);
    if(env.PASSWORD_PEPPER)process.env.PASSWORD_PEPPER=env.PASSWORD_PEPPER;
    if(env.HYPERDRIVE?.connectionString){
      process.env.DATABASE_URL=env.HYPERDRIVE.connectionString;
      process.env.HYPERDRIVE_ACTIVE='1';
    }else process.env.HYPERDRIVE_ACTIVE='';
    const handler=handlers[url.pathname];
    if(handler){
      if(request.method==='OPTIONS')return new Response(null,{headers:{'Access-Control-Allow-Origin':url.origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}});
      let body={};
      if(request.method!=='GET'&&request.method!=='HEAD'){
        try{body=await request.json()}catch{return Response.json({ok:false,error:'JSON inválido'},{status:400})}
      }
      const res=nodeResponse();
      try{await handler(nodeRequest(request,url,body),res);return securityHeaders(res.response())}
      catch(error){console.error('[api]',url.pathname,error);return Response.json({ok:false,error:'No se pudo procesar la solicitud'},{status:500,headers:{'X-Content-Type-Options':'nosniff'}})}
    }
    if(url.pathname.startsWith('/api/'))return Response.json({ok:false,error:'Ruta no encontrada'},{status:404});
    return securityHeaders(await env.ASSETS.fetch(assetRequest(request,url)));
  }
};
