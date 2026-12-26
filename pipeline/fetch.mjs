import fs from 'node:fs';
import {SEASON,pages,OPENFOOTBALL} from './sources.mjs';
fs.mkdirSync('raw/wiki',{recursive:true});fs.mkdirSync('raw/fix',{recursive:true});
const UA={'user-agent':'tactico-ar/1.0 (https://github.com/ziedazzabi/tactico-ar)'},log=[],sleep=ms=>new Promise(r=>setTimeout(r,ms));
export async function get(u,text){for(let i=0;i<4;i++){try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(40000)});if(r.ok)return text?await r.text():await r.json();throw new Error('HTTP '+r.status)}catch(e){if(i===3)throw e;await sleep(2500*(i+1))}}}
const run=async(n,f)=>{try{await f()}catch(e){log.push(`خطأ ${n}: ${e.message}`)}};
await run('wiki',async()=>{const old=k=>{const y=+(k.split('.')[1]||9999);return y<SEASON&&fs.existsSync(`raw/wiki/${k}.txt`)};
 const T=Object.entries(pages()).filter(([k])=>!old(k)),byPage={};
 for(let i=0;i<T.length;i+=10){const part=T.slice(i,i+10);const j=await get('https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=revisions&rvslots=main&rvprop=content|timestamp&titles='+encodeURIComponent(part.map(x=>x[1]).join('|')));
  const red=Object.fromEntries([...(j.query.normalized||[]),...(j.query.redirects||[])].map(r=>[r.from,r.to]));
  for(const [k,t] of part){let n=t;while(red[n])n=red[n];const p=j.query.pages.find(q=>q.title===n);if(!p||p.missing||!p.revisions){log.push(`${k}: لا صفحة`);continue}
   if(byPage[n]||(n!==t&&Object.values(pages()).includes(n))){log.push(`${k}: تحويل إلى ${n}`);continue}byPage[n]=k;
   fs.writeFileSync(`raw/wiki/${k}.txt`,'<!--'+p.revisions[0].timestamp+'-->\n'+p.revisions[0].slots.main.content);log.push(`${k}: ${p.revisions[0].timestamp}`)}
  await sleep(400)}});
for(const k in OPENFOOTBALL)await run('fix '+k,async()=>{const t=await get(`https://raw.githubusercontent.com/openfootball/football.json/master/2026-27/${OPENFOOTBALL[k]}.json`,1);const j=JSON.parse(t);fs.writeFileSync(`raw/fix/${k}.txt`,j.matches.map(m=>[m.date,m.time||'',m.team1,m.team2,m.round||''].join('|')).join('\n'));log.push(`fix ${k}: ${j.matches.length}`)});
await run('intl',async()=>{const t=await get('https://raw.githubusercontent.com/martj42/international_results/master/results.csv',1);const L=t.split('\n');fs.writeFileSync('raw/intl.csv',L[0]+'\n'+L.filter(l=>/^\d/.test(l)&&l>='2022-07').join('\n'));log.push('intl '+L.length)});
fs.writeFileSync('raw/log.txt',new Date().toISOString()+'\n'+log.join('\n'));console.log(log.join('\n'));
if(log.filter(l=>l.startsWith('خطأ')).length>4)process.exit(1);
