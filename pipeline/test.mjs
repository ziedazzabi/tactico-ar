// فحوص تمنع نشر أرقام مكسورة
import fs from 'node:fs';const D='site/data/',j=f=>JSON.parse(fs.readFileSync(D+f+'.json')),ix=j('index'),bad=[];const ok=(c,m)=>{if(!c)bad.push(m)};
ok(ix.comps.length>=20,'عدد المسابقات '+ix.comps.length);for(const c of ix.comps){const o=j(c.id),T=o.teams,near=(a,b,e,m)=>ok(Math.abs(a-b)<e,`${c.id} ${m}: ${a} بدل ${b}`);ok(T.every(t=>ix.teams[t]?.n&&ix.teams[t].s),c.id+' فريق بلا اسم');
 if(o.type==='league'){for(let q=0;q<T.length;q++)near(T.reduce((s,t)=>s+o.fc[t].pos[q],0),1,.02,'مجموع المركز '+(q+1));for(const t of T){near(o.fc[t].pos.reduce((a,b)=>a+b,0),1,.02,'مجموع '+t);ok(o.fc[t].pts>=o.fc[t].now-.1,`${c.id} نقاط ${t}`)}ok(o.played<=o.total,'مباريات '+c.id)}
 else if(o.fc[T[0]].pr.win!==undefined)near(T.reduce((s,t)=>s+o.fc[t].pr.win,0),1,.02,'مجموع اللقب');else near(T.reduce((s,t)=>s+o.fc[t].pr.q,0),24,.1,'مجموع المتأهلين');
 for(const k in o.pred){const p=o.pred[k];ok(Math.abs(p[0]+p[1]+p[2]-1)<.01&&p.every(Number.isFinite),`${c.id} احتمال ${k}`)}}
const s=new Set(Object.values(ix.teams).map(t=>t.s));ok(s.size===Object.keys(ix.teams).length,'روابط مكررة');ok(ix.acc.br<ix.acc.b0,'النموذج أسوأ من التوقع الشائع');
// اللعبة والسجل: كل احتمال سليم، وكل توقع في السجل سابق لمباراته
const sum=p=>Math.abs(p[0]+p[1]+p[2]-1)<.011;const g=j('game');ok(g.rounds.length>0,'لا جولات في اللعبة');ok(new Set(g.rounds.map(r=>r.id)).size===g.rounds.length,'جولة مكررة');for(const r of g.rounds){ok(r.ms.length>=1&&r.ms.length<=10,'عدد مباريات الجولة '+r.id);ok(new Set(r.ms.map(m=>m.k)).size===r.ms.length,'مباراة مكررة '+r.id);for(const m of r.ms)ok(ix.teams[m.h]&&ix.teams[m.a]&&sum(m.p)&&Number.isFinite(Date.parse(m.t))&&(!m.r||m.r.every(Number.isInteger)),'مباراة لعبة '+m.k)}
for(const x of j('log'))ok(sum(x.p)&&x.s.length===2&&(!x.t||!x.u||Date.parse(x.u)<=Date.parse(x.t)),'سجل '+x.m+' '+x.d);for(const x of j('week').shock)ok(sum(x.p),'مفاجأة '+x.m);
if(bad.length){console.error('فشل:\n'+bad.slice(0,30).join('\n'));process.exit(1)}console.log(`سليم: ${ix.comps.length} مسابقة، ${Object.keys(ix.teams).length} فريقًا`);
