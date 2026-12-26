// قارئ نصوص ويكيبيديا: مصفوفات النتائج، جداول الترتيب، وصناديق المباريات
import fs from 'node:fs';
export const load=k=>{const f=`raw/wiki/${k}.txt`;return fs.existsSync(f)?fs.readFileSync(f,'utf8'):''};
export const stamp=t=>(t.match(/^<!--(\d{4}-[^>]*?)-->/)||[])[1]||'';
const clean=t=>t.replace(/<!--[\s\S]*?-->/g,'').replace(/<ref[^>]*\/>/g,'').replace(/<ref[\s\S]*?<\/ref>/g,'').replace(/–|−|&ndash;/g,'–');
// كل القوالب {{...}} التي يبدأ اسمها بتطابق re، مع معاملاتها
export function blocks(t,re){const o=[];for(let i=t.indexOf('{{');i>=0;i=t.indexOf('{{',i+2)){if(!re.test(t.slice(i+2,i+60)))continue;let d=0,j=i;for(;j<t.length;j++){if(t.startsWith('{{',j)){d++;j++}else if(t.startsWith('}}',j)){d--;j++;if(!d)break}}o.push({at:i,body:t.slice(i+2,j-1)})}return o}
export function params(b){const o={};let d=0,l=0,cur='';const parts=[];for(let i=0;i<b.length;i++){const two=b.substr(i,2);if(two==='{{'){d++;cur+=two;i++}else if(two==='}}'){d--;cur+=two;i++}else if(two==='[['){l++;cur+=two;i++}else if(two===']]'){l--;cur+=two;i++}else if(b[i]==='|'&&!d&&!l){parts.push(cur);cur=''}else cur+=b[i]}parts.push(cur);
 parts.slice(1).forEach(p=>{const e=p.indexOf('=');if(e>0)o[p.slice(0,e).trim()]=p.slice(e+1).trim()});return o}
export const link=s=>{const m=(s||'').match(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/);return m?{t:m[1].replace(/_/g,' ').trim(),d:(m[2]||m[1]).replace(/'''?/g,'').replace(/\{\{[^}]*\}\}/g,'').trim()}:null};
const sc=s=>{const m=(s||'').replace(/\[https?:\S+ ([^\]]*)\]/g,'$1').replace(/\{\{[^}]*\}\}|<[^>]*>|'''?/g,' ').match(/^\s*(\d+)\s*[–\-]\s*(\d+)/);return m?[+m[1],+m[2]]:null};
const sc2=s=>{const w=(s||'').match(/\[\[[^\]|]*\|([^\]]*)\]\]/);return sc(w?w[1]:s)};
export function table(t){const b=blocks(t,/^#invoke:\s*Sports table/i);return b.map(x=>{const p=params(x.body);const ord=(p.team_order||'').split(',').map(s=>s.trim()).filter(Boolean);const keys=ord.length?ord:Object.keys(p).filter(k=>/^team\d+$/.test(k)).sort((a,b)=>a.slice(4)-b.slice(4)).map(k=>p[k]);
  const num=s=>{s=(s||'0').replace(/\{\{[^}]*\}\}/g,'').trim();const m=s.match(/^[-+]?\d+(\s*[-+]\s*\d+)*/);return m?m[0].replace(/\s/g,'').match(/[-+]?\d+/g).reduce((a,b)=>a+ +b,0):0};
  return{at:x.at,update:p.update||'',rules:p.class_rules||'',teams:keys.map(k=>({k,...link(p['name_'+k]),raw:p['name_'+k],w:num(p['win_'+k]),d:num(p['draw_'+k]),l:num(p['loss_'+k]),gf:num(p['gf_'+k]),ga:num(p['ga_'+k]),adj:num(p['adjust_points_'+k])})),p}}).filter(x=>x.teams.length)}
export function matrix(t){const o=[];for(const x of blocks(t,/^#invoke:\s*Sports (results|table)/i)){const p=params(x.body);const nm={};for(const k in p)if(k.startsWith('name_')&&!/^name_.*_(short|long)$/.test(k)){const L=link(p[k]);if(L)nm[k.slice(5)]=L}
  const m=[];for(const k in p){const q=k.match(/^match_([^_]+)_([^_]+)$/);if(!q)continue;const s=sc2(p[k]);if(s)m.push([q[1],q[2],...s])}if(Object.keys(p).some(k=>k.startsWith('match_')))o.push({at:x.at,nm,m})}return o}
const nat=s=>(s||'').match(/\{\{(?:#invoke:\s*flagg?\s*\|[^|]*\|)?(?:fb|fb-rt|fbaicon|flagicon|flag icon|fbicon|fbu)[^|}]*\|(?:[^|}=]*\|)??([A-Z]{3})\b/i)?.[1]?.toUpperCase()||(s||'').match(/\|([A-Z]{3})\}\}/)?.[1]||'';
export function boxes(t0){const t=clean(t0),out=[];const heads=[...t.matchAll(/^(=+)\s*(.*?)\s*\1\s*$/gm)].map(m=>({at:m.index,l:m[1].length,n:m[2]}));
 for(const x of blocks(t,/^(#invoke:\s*)?\s*football ?box/i)){const p=params(x.body);if(!p.team1&&!p.team2)continue;const path=[];for(const h of heads){if(h.at>x.at)break;path[h.l]=h.n;path.length=h.l+1}
  const dm=(p.date||'').match(/(?:Start date|dts)[^|]*\|(\d{4})\|(\d+)\|(\d+)/i),d2=(p.date||'').match(/(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})/);
  const M='January February March April May June July August September October November December'.split(' ');const pad=n=>String(n).padStart(2,'0');
  const date=dm?`${dm[1]}-${pad(dm[2])}-${pad(dm[3])}`:d2?`${d2[3]}-${pad(M.indexOf(d2[2])+1)}-${pad(d2[1])}`:'';
  const s=sc2(p.score),pen=sc2(p.penaltyscore);out.push({path:path.filter(Boolean),date,h:link(p.team1),a:link(p.team2),hc:nat(p.team1),ac:nat(p.team2),s,aet:!!(p.aet&&/yes|y|1/i.test(p.aet))||/a\.e\.t|aet/i.test(p.score||''),pen,stadium:link(p.stadium)?.d||'',raw:[p.team1,p.score,p.team2]})}
 return out}
export {clean};
