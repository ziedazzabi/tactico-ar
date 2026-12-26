import fs from 'node:fs';
import {SEASON,ESPN,WIKI_LEAGUES,wikiTitle,WIKI_PAGES} from './sources.mjs';
for(const d of['raw/espn','raw/wiki'])fs.mkdirSync(d,{recursive:true});
const UA={'user-agent':'tactico-ar/1.0 (https://github.com/ziedazzabi/tactico-ar)'};
const log=[];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(u){for(let i=0;i<3;i++){try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(30000)});if(r.ok)return await r.json();if(r.status===404||r.status===400)throw Object.assign(new Error('HTTP '+r.status),{stop:1});throw new Error('HTTP '+r.status)}catch(e){if(e.stop||i===2)throw e;await sleep(1500*(i+1))}}}
const now=new Date(),ymd=d=>d.toISOString().slice(0,10).replace(/-/g,'');
function months(y){const o=[];for(let m=6;m<18;m++)o.push([new Date(Date.UTC(y,m,1)),new Date(Date.UTC(y,m+1,0))]);return o}
async function espn(slug,y){const file=`raw/espn/${slug}.${y}.json`;if(y<SEASON&&fs.existsSync(file))return;
 const teams={},ev=[],seen=new Set();
 for(const [a,b] of months(y)){const j=await get(`https://site.api.espn.com/apis/site/v2/sports/soccer/${slug}/scoreboard?dates=${ymd(a)}-${ymd(b)}&limit=500`);
  for(const e of j.events||[]){if(seen.has(e.id))continue;seen.add(e.id);const c=e.competitions[0],H=c.competitors.find(x=>x.homeAway==='home'),A=c.competitors.find(x=>x.homeAway==='away');if(!H||!A)continue;
   for(const t of[H,A])teams[t.team.id]=[t.team.displayName,t.team.abbreviation||'',t.team.isActive===false?0:1];
   const st=e.status?.type||c.status?.type||{};
   ev.push([+e.id,e.date.slice(0,16),st.name,+H.team.id,+A.team.id,st.completed?+H.score:null,st.completed?+A.score:null,e.season?.slug||'',c.neutralSite?1:0,H.shootoutScore??null,A.shootoutScore??null,c.altGameNote||c.notes?.[0]?.headline||''])}
  await sleep(120)}
 ev.sort((p,q)=>p[1]<q[1]?-1:p[1]>q[1]?1:p[0]-q[0]);
 if(!ev.length){log.push(`${slug} ${y}: لا مباريات`);return}
 if(fs.existsSync(file)){const old=JSON.parse(fs.readFileSync(file)).events.length;if(ev.length<old*.7){log.push(`${slug} ${y}: عدد ناقص (${ev.length}<${old}) أُبقي القديم`);return}}
 fs.writeFileSync(file,'{"teams":'+JSON.stringify(teams)+',"events":[\n'+ev.map(e=>JSON.stringify(e)).join(',\n')+'\n]}');log.push(`${slug} ${y}: ${ev.length}, منتهية ${ev.filter(e=>e[5]!=null).length}`)}
async function groups(slug){try{const j=await get(`https://site.api.espn.com/apis/v2/sports/soccer/${slug}/standings`);const g=(j.children||[]).map(c=>({name:c.name,teams:(c.standings?.entries||[]).map(e=>[+e.team.id,e.team.displayName,Object.fromEntries((e.stats||[]).filter(s=>['gamesPlayed','points','pointsFor','pointsAgainst','rank'].includes(s.name)).map(s=>[s.name,s.value]))])}));fs.writeFileSync(`raw/espn/${slug}.groups.json`,JSON.stringify({season:j.children?.[0]?.standings?.seasonDisplayName||j.name,groups:g},null,0))}catch(e){log.push(`${slug} groups: ${e.message}`)}}
async function wiki(map){const T=Object.entries(map);for(let i=0;i<T.length;i+=10){const part=T.slice(i,i+10);const j=await get('https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=revisions&rvslots=main&rvprop=content|timestamp&titles='+encodeURIComponent(part.map(x=>x[1]).join('|')));
  const red=Object.fromEntries([...(j.query.normalized||[]),...(j.query.redirects||[])].map(r=>[r.from,r.to]));
  for(const [k,t] of part){let n=t;while(red[n])n=red[n];const p=j.query.pages.find(q=>q.title===n);if(!p||p.missing){log.push(`wiki ${k}: لا صفحة`);continue}
   fs.writeFileSync(`raw/wiki/${k}.txt`,p.revisions[0].slots.main.content);log.push(`wiki ${k}: ${p.revisions[0].timestamp}`)}
  await sleep(300)}}
const run=async(n,f)=>{try{await f()}catch(e){log.push(`خطأ ${n}: ${e.message}`)}};
const cur=[...ESPN.leagues,...ESPN.cont,...ESPN.pool,...ESPN.nat];
for(const s of cur)await run(s,()=>espn(s,SEASON));
for(const s of cur)for(const y of ESPN.cont.includes(s)?[SEASON-1,SEASON-2,SEASON-3]:ESPN.nat.includes(s)?[]:[SEASON-1])await run(s+y,()=>espn(s,y));
for(const s of[...ESPN.cont.slice(0,2),'afc.champions','caf.champions','afc.asian.cup','caf.nations','caf.nations_qual'])await groups(s);
const W={...WIKI_PAGES};for(const k in WIKI_LEAGUES){W[`${k}.${SEASON}`]=wikiTitle(k,SEASON);if(!fs.existsSync(`raw/wiki/${k}.${SEASON-1}.txt`))W[`${k}.${SEASON-1}`]=wikiTitle(k,SEASON-1)}
await run('wiki',()=>wiki(W));
await run('intl',async()=>{const r=await fetch('https://raw.githubusercontent.com/martj42/international_results/master/results.csv');const t=await r.text();const L=t.split('\n');fs.writeFileSync('raw/intl.csv',L[0]+'\n'+L.filter(l=>l>='2022-07').filter(l=>/^\d/.test(l)).join('\n'));log.push('intl '+L.length)});
fs.writeFileSync('raw/log.txt',new Date().toISOString()+'\n'+log.join('\n'));console.log(log.join('\n'));
