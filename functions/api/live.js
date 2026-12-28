// نتائج اليوم والمباريات الجارية. المفتاح سرّ في Cloudflare (FOOTBALL_KEY) ولا يصل إلى المتصفح.
// كل الزوار يقرؤون نسخة محفوظة تتجدد كل دقيقة، فلا يستهلك كل زائر طلبات من الحصة.
const API='https://api.pitchapi.dev/v1',MIN=60e3;
const WANT=[['eng','Premier League',/^(ENG|GB)/],['esp','LaLiga',/^(ESP|ES)$/],['ita','Serie A',/^(ITA|IT)$/],['ger','Bundesliga',/^(GER|DEU|DE)$/],['fra','Ligue 1',/^(FRA|FR)$/],['por','Liga Portugal',/./],['ned','Eredivisie',/./],['tur','Super Lig',/^(TUR|TR)$/],
 ['uae','Pro League',/^(UAE|ARE|AE)$/],['ksa','Saudi Pro League',/./],['qat','Qatar Stars League',/./],['egy','Premier League',/^(EGY|EG)$/],['ucl','Champions League',/^/],['uel','Europa League',/^/]];
const flat=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
export const mapLeagues=list=>{const o={};for(const [id,n,cc] of WANT){const l=list.find(x=>flat(x.name)===flat(n)&&cc.test(String(x.country_code||'').toUpperCase()));if(l)o[l.id]=id}return o};
export const statusOf=(s,k,now)=>s==='finished'?'ft':s==='started'?'live':s==='not_started'||!s?(now>k+4*36e5?'x':'ns'):'x';
const iso=t=>new Date(t).toISOString().slice(0,10);
const json=(o,age,code=200)=>new Response(JSON.stringify(o),{status:code,headers:{'content-type':'application/json; charset=utf-8','cache-control':`public, max-age=${age}`,'x-content-type-options':'nosniff'}});

export async function onRequestGet({request,env,waitUntil}){
 if(!env.FOOTBALL_KEY)return json({on:false},300);
 const C=caches.default,K=n=>new Request(new URL('/__live/'+n,request.url)),later=p=>waitUntil(p.catch(()=>{}));
 const hit=!request.url.includes('names=')&&await C.match(K('out'));if(hit)return new Response(hit.body,{headers:{'content-type':'application/json; charset=utf-8','cache-control':'public, max-age=15','x-content-type-options':'nosniff'}});
 let left=Infinity;
 const up=async(path,ttl)=>{const k=K(encodeURIComponent(path)),h=ttl&&await C.match(k);if(h)return h.json();
  const r=await fetch(API+path,{headers:{'X-API-KEY':env.FOOTBALL_KEY,accept:'application/json'},signal:AbortSignal.timeout(8000)});
  const q=r.headers.get('X-Quota-Remaining');if(q!==null&&q!==''&&isFinite(q))left=Math.min(left,+q);
  if(!r.ok)throw new Error('upstream '+r.status);const j=(await r.json()).data;if(ttl)later(C.put(k,json(j,ttl)));return j};
 /*TMP*/if(new URL(request.url).searchParams.get('names')){const L=(await up('/leagues',86400)).leagues,g=mapLeagues(L),o={cc:L.filter(l=>g[l.id]).map(l=>[g[l.id],l.name,l.country_code])};await Promise.all(Object.entries(g).map(async([i,c])=>{const x=await up(`/leagues/${i}/matches?status=all`,86400).catch(e=>({matches:[],e:e.message}));o[c]=[...new Set((x.matches||[]).flatMap(m=>[m.home_team?.name,m.away_team?.name]))].sort()}));return json(o,60)}/*END*/
 try{
  const now=Date.now(),lg=mapLeagues((await up('/leagues',86400)).leagues||[]);
  const days=await Promise.all([[-1,600],[0,50],[1,1800]].map(([d,ttl])=>up(`/date/${iso(now+d*864e5)}?status=all`,ttl)));
  const seen=new Set(),ms=[];
  for(const d of days)for(const m of d.matches||[]){const c=lg[m.league?.id];if(!c||seen.has(m.id))continue;seen.add(m.id);const k=Date.parse(m.time_utc);if(!isFinite(k))continue;
   ms.push({id:m.id,c,h:m.home_team?.name||'',a:m.away_team?.name||'',t:m.time_utc,s:statusOf(m.status,k,now),x:m.score_home??null,y:m.score_away??null})}
  // المباراة الجارية: القائمة اليومية قد لا تحمل النتيجة لحظة بلحظة، فنسأل عن كل مباراة وقتها مفتوح
  const open=ms.filter(m=>{const k=Date.parse(m.t);return m.s!=='ft'&&m.s!=='x'&&now>=k-2*MIN&&now<k+4*36e5}).slice(0,40);
  await Promise.all(open.map(async m=>{try{const v=await up(`/matches/${encodeURIComponent(m.id)}/live`,0),k=Date.parse(m.t);m.s=statusOf(v.status,k,now);if(v.score_home!=null){m.x=v.score_home;m.y=v.score_away}
   if(m.s==='live'&&v.clock){m.m=v.clock.display||(v.clock.minute!=null?v.clock.minute+"'":'');m.p=v.clock.period||''}if(v.stale)m.o=1}catch{m.o=1}}));
  // إذا اقتربت الحصة اليومية من النهاية نبطئ التحديث بدل أن ينقطع
  const ttl=left<800?600:left<3000?180:open.length?55:120,o={on:true,at:new Date(now).toISOString(),ttl,cov:Object.values(lg),ms:ms.sort((a,b)=>a.t<b.t?-1:a.t>b.t?1:0)};
  later(C.put(K('out'),json(o,ttl)));later(C.put(K('last'),json(o,3*3600)));return json(o,15);
 }catch(e){
  const old=await C.match(K('last')),o=old?{...await old.json(),old:true}:{on:true,err:true,ms:[],cov:[]};
  console.log('live:',e.message);later(C.put(K('out'),json(o,60)));return json(o,15)}
}
