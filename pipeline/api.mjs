// نتائج الموسم من خدمة النتائج المباشرة (raw/api)، بأسماء فرقنا. مطابقة الأسماء هي نفسها المستعملة في الموقع
import fs from 'node:fs';import vm from 'node:vm';
const IX={teams:{}},ctx={window:{},document:{addEventListener(){},getElementById(){return null}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync('site/live.js','utf8'),ctx);const LV=ctx.window.mkLive({ix:()=>IX});
export function season(k,T){const f=`raw/api/${k}.txt`;if(!fs.existsSync(f))return null;const [head,...L]=fs.readFileSync(f,'utf8').trim().split('\n');for(const t of T)(IX.teams[t]??={in:[]}).in.push(k);
 const miss=new Set(),id=n=>{const t=LV.find(k,n);if(!t)miss.add(n);return t},ms=[];for(const l of L){const [d,h,a,s,x,y]=l.split('|');const H=id(h),A=id(a);if(!H||!A||H===A)continue;ms.push({d:d.slice(0,10),t:d,h:H,a:A,s,hg:s==='finished'&&x!==''?+x:null,ag:s==='finished'&&y!==''?+y:null})}
 return{at:head.split(' ').at(-1),ms,miss:[...miss]}}

// يدمج نتائج الخدمة مع ويكيبيديا. الخدمة أولًا، وويكيبيديا تكمل ما لا تذكره الخدمة أصلًا
export function merge(k,T,wiki,single,now=Date.now()){const S=season(k,T);if(!S)return null;const warn=[],K=(h,a)=>single?[h,a].sort().join('|'):h+'|'+a,by=new Map();
 const rank=m=>(m.hg!=null?4:0)+(m.s==='not_started'?2:0)+(/T00:00/.test(m.t)?0:1);for(const m of S.ms){const q=K(m.h,m.a),o=by.get(q);if(!o||rank(m)>rank(o))by.set(q,m)}
 const fin=[...by.values()].filter(m=>m.hg!=null),same=(m,w)=>m.h===w.h?m.hg===w.hg&&m.ag===w.ag:m.hg===w.ag&&m.ag===w.hg;let both=0,diff=0;
 for(const w of wiki){const m=by.get(K(w.h,w.a));if(m?.hg!=null){both++;if(!same(m,w)){diff++;warn.push(`${k}: ${w.h} ${w.hg}-${w.ag} ${w.a} في ويكيبيديا، و${m.hg}-${m.ag} في الخدمة`)}}}
 // اختلاف كثير أو أسماء مجهولة يعني خللًا في الخدمة: نتركها ونبقى على ويكيبيديا
 if(diff>Math.max(3,both*.04)||S.miss.length>2||fin.length<wiki.length*.8)return{ms:null,fx:[],warn:[`${k}: تُركت الخدمة (اختلاف ${diff} من ${both}، أسماء ناقصة ${S.miss.join('، ')||0}، منتهية ${fin.length})`]};
 if(S.miss.length)warn.push(`${k}: أسماء بلا مطابقة ${S.miss.join('، ')}`);
 const fresh=now-Date.parse(S.at)<3*864e5,ms=fin.map(({h,a,hg,ag})=>({h,a,hg,ag}));let add=0;
 for(const w of wiki){const m=by.get(K(w.h,w.a));if(m?.hg!=null)continue;if(m&&fresh&&Date.parse(m.t)>now-3*36e5){warn.push(`${k}: ${w.h} ${w.hg}-${w.ag} ${w.a} لم تُلعب بعد حسب الخدمة، حُذفت`);continue}ms.push({h:w.h,a:w.a,hg:w.hg,ag:w.ag});add++}
 return{ms,fx:[...by.values()].filter(m=>m.s!=='postponed').map(m=>({h:m.h,a:m.a,d:m.d})),at:S.at,add,warn}}
