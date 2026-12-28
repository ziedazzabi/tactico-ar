import fs from 'node:fs';
import {SEASON,pages,OPENFOOTBALL,LEAGUES} from './sources.mjs';
import {load,matrix,boxes,table,clean,bracket} from './wiki.mjs';
fs.mkdirSync('raw/wiki',{recursive:true});fs.mkdirSync('raw/fix',{recursive:true});
const UA={'user-agent':'tactico-ar/1.0 (https://tacticoarb.pages.dev)'},log=[],sleep=ms=>new Promise(r=>setTimeout(r,ms));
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
// الاسم الموحد للنادي واسمه العربي من روابط اللغات في ويكيبيديا
await run('names',async()=>{const F='raw/names.json',N=fs.existsSync(F)?JSON.parse(fs.readFileSync(F)):{},need=new Set();
 for(const k of Object.keys(pages())){const t=load(k);if(!t)continue;const c=clean(t);if(LEAGUES[k.split(/[._]/)[0]]){for(const m of matrix(c))for(const x of Object.values(m.nm))need.add(x.t);for(const T of table(c))for(const x of T.teams)if(x.t)need.add(x.t)}else {for(const b of boxes(t))for(const x of[b.h,b.a])if(x)need.add(x.t);for(const l of Object.values(bracket(t)))for(const x of l.flat())if(x)need.add(x)}}
 const L=[...need].filter(t=>!N[t]);for(let i=0;i<L.length;i+=40){const part=L.slice(i,i+40);let cont={};const red={},ar={};do{const j=await get('https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=langlinks&lllang=ar&lllimit=500&titles='+encodeURIComponent(part.join('|'))+Object.entries(cont).map(([a,b])=>`&${a}=${encodeURIComponent(b)}`).join(''));
   for(const r of[...(j.query.normalized||[]),...(j.query.redirects||[])])red[r.from]=r.to;for(const p of j.query.pages)if(p.langlinks)ar[p.title]=p.langlinks[0].title;cont=j.continue}while(cont);
  for(const t of part){let n=t;while(red[n])n=red[n];N[t]={t:n,ar:ar[n]||''}}await sleep(250)}
 fs.writeFileSync(F,'{\n'+Object.keys(N).sort().map(k=>JSON.stringify(k)+':'+JSON.stringify(N[k])).join(',\n')+'\n}');log.push(`names: ${Object.keys(N).length} (جديد ${L.length})`)});
for(const k in OPENFOOTBALL)await run('fix '+k,async()=>{const t=await get(`https://raw.githubusercontent.com/openfootball/football.json/master/2026-27/${OPENFOOTBALL[k]}.json`,1);const j=JSON.parse(t);fs.writeFileSync(`raw/fix/${k}.txt`,j.matches.map(m=>[m.date,m.time||'',m.team1,m.team2,m.round||''].join('|')).join('\n'));log.push(`fix ${k}: ${j.matches.length}`)});
await run('intl',async()=>{const t=await get('https://raw.githubusercontent.com/martj42/international_results/master/results.csv',1);const L=t.split('\n');fs.writeFileSync('raw/intl.csv',L[0]+'\n'+L.filter(l=>/^\d/.test(l)&&l>='2022-07').join('\n'));log.push('intl '+L.length)});
fs.writeFileSync('raw/log.txt',new Date().toISOString()+'\n'+log.join('\n'));console.log(log.join('\n'));
// نتائج الموسم ومواعيده من خدمة النتائج المباشرة عبر موقعنا (المفتاح محفوظ في Cloudflare ولا يصل إلى هنا)
fs.mkdirSync('raw/api',{recursive:true});
for(const c of ['eng','esp','ita','ger','fra','por','ned','tur','uae','ksa','qat','egy']){let e='';for(let i=0;i<3;i++){try{const r=await fetch('https://tacticoarb.pages.dev/api/season?c='+c,{signal:AbortSignal.timeout(30000)});const j=await r.json();if(!r.ok||!j.ok||!Array.isArray(j.ms)||j.ms.length<50)throw new Error('HTTP '+r.status+' '+(j.ms?.length??''));
  fs.writeFileSync(`raw/api/${c}.txt`,`# ${j.season} ${j.at}\n`+j.ms.map(m=>[m[0],m[1],m[2],m[3],m[4]??'',m[5]??''].join('|')).join('\n')+'\n');e='';break}catch(x){e=x.message;await new Promise(r=>setTimeout(r,4000))}}console.log('نتائج',c,e||'تم')}
if(log.filter(l=>l.startsWith('خطأ')).length>4)process.exit(1);
