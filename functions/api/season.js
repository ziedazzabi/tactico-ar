// مباريات الموسم لدوري واحد (المنتهية والقادمة). يقرؤها برنامج التوقعات في GitHub، والمفتاح يبقى هنا.
import {mapLeagues} from './live.js';
const API='https://api.pitchapi.dev/v1',OK=['eng','esp','ita','ger','fra','por','ned','tur','uae','ksa','qat','egy'];
const out=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
export async function onRequestGet({request,env,waitUntil}){
 const c=new URL(request.url).searchParams.get('c');if(!OK.includes(c)||!env.FOOTBALL_KEY)return out({ok:false},404);
 const C=caches.default,K=n=>new Request(new URL('/__season/'+n,request.url)),hit=await C.match(K(c));if(hit)return out(await hit.json());
 const up=async p=>{const r=await fetch(API+p,{headers:{'X-API-KEY':env.FOOTBALL_KEY,accept:'application/json'},signal:AbortSignal.timeout(20000)});if(!r.ok)throw new Error('upstream '+r.status);return r.json()};
 const keep=(n,o,ttl)=>waitUntil(C.put(K(n),new Response(JSON.stringify(o),{headers:{'cache-control':'max-age='+ttl}})).catch(()=>{}));
 try{const lg=mapLeagues((await up('/leagues')).data.leagues||[]),id=Object.keys(lg).find(k=>lg[k]===c);if(!id)throw new Error('no league');
  const j=await up(`/leagues/${id}/matches?status=all`),d=j.data;
  const o={ok:true,c,at:new Date().toISOString(),season:d.season??d.league?.season??null,meta:Object.fromEntries(Object.entries({...d,...(j.meta||{}),...(j.pagination||{})}).filter(([k,v])=>k!=='matches'&&typeof v!=='object')),
   ms:(d.matches||[]).map(m=>[m.time_utc,m.home_team?.name||'',m.away_team?.name||'',m.status,m.score_home??null,m.score_away??null,m.round??m.matchday??''])};
  keep(c,o,1500);return out(o);
 }catch(e){console.log('season:',e.message);return out({ok:false},502)}
}
