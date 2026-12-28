// ما بعد التوقع: سجل «أصبنا أم أخطأنا؟»، ملخص الأسبوع، وجولات «تحدَّ تكتيكو»
import fs from 'node:fs';import {season} from './api.mjs';
const rd=(f,d)=>fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):d,wr=(f,o)=>fs.writeFileSync(f,JSON.stringify(o)),D='site/data',H=36e5,DAY=24*H;
const API=['eng','esp','ita','ger','fra','por','ned','tur','uae','ksa','qat','egy'];
const res=(x,y)=>x>y?0:x===y?1:2,top=p=>p.indexOf(Math.max(...p.slice(0,3)));
// موعد كل مباراة ونتيجتها كما في الخدمة، بمفتاح: مسابقة|صاحب الأرض|الضيف
export function kicks(J){const K=new Map();for(const c of API){const S=J[c]&&season(c,J[c].teams);if(!S)continue;for(const m of S.ms){const k=`${c}|${m.h}|${m.a}`,o=K.get(k),r=(m.hg!=null?4:0)+(m.s==='not_started'?2:0)+(/T00:00/.test(m.t)?0:1);if(!o||r>o.r)K.set(k,{t:Date.parse(m.t),hg:m.hg,ag:m.ag,s:m.s,r})}}return K}
// أرجح نتيجة رقمية تنتهي بالفائز نفسه الذي نتوقعه
export function likely(p){const [,,,x,y]=p,o=top(p),po=l=>{const a=[Math.exp(-l)];for(let i=1;i<8;i++)a.push(a[i-1]*l/i);return a},A=po(x),B=po(y);let b=0,s=[0,0];for(let i=0;i<8;i++)for(let j=0;j<8;j++)if(res(i,j)===o&&A[i]*B[j]>b){b=A[i]*B[j];s=[i,j]}return s}
// التوقع الذي كان منشورًا قبل الصافرة هو وحده الذي يدخل السجل
export function record(J,K,now,pre,log){const seen=new Set(log.map(x=>x.c+'|'+x.m));
 for(const c in J){const j=J[c];for(const m of j.ms){const k=`${c}|${m[0]}|${m[1]}`;if(m[2]==null||!pre[k]||seen.has(k))continue;const q=pre[k];log.push({c,m:m[0]+'|'+m[1],s:[m[2],m[3]],p:q.p,d:new Date(q.t).toISOString().slice(0,10),v:q.u.slice(0,10),u:q.u,t:new Date(q.t).toISOString()});seen.add(k);delete pre[k]}
  for(const [h,a,d] of j.next||[]){const k=`${c}|${h}|${a}`,p=j.pred[h+'|'+a],x=K.get(k);if(!p)continue;
   // البطولات القارية لها تاريخ بلا ساعة: نعدّ الظهر العالمي أول وقت ممكن للصافرة
   const t=x?.t||(d?Date.parse(d+'T12:00:00Z'):0);if(t>now&&t<now+12*DAY)pre[k]={p,t,u:new Date(now).toISOString()}}}
 for(const k in pre)if(pre[k].t<now-20*DAY)delete pre[k];log.sort((a,b)=>(a.t||a.d)<(b.t||b.d)?-1:1);return log}
export function week(J,log,now){const from=now-7*DAY,L=log.filter(x=>Date.parse(x.t||x.d)>=from),sh=L.map(x=>({...x,q:x.p[res(...x.s)]})).sort((a,b)=>a.q-b.q);const up=[];
 for(const c in J){const j=J[c],h=j.hist||[];if(j.type!=='league'||h.length<2)continue;const last=h.at(-1),old=h.filter(x=>Date.parse(x.d)>=from-DAY)[0];if(!old||old.d===last.d)continue;for(const t of j.teams){const a=old.v[t],b=last.v[t];if(a&&b)up.push({c,t,a:a[0],b:b[0],pa:a[1],pb:b[1],d:old.d})}}
 const mv=up.map(x=>({...x,z:x.b-x.a})).sort((a,b)=>b.z-a.z);
 return{at:new Date(now).toISOString(),n:L.length,hit:L.filter(x=>top(x.p)===res(...x.s)).length,shock:sh.filter(x=>x.q<.34).slice(0,5),up:mv.filter(x=>x.z>=.01).slice(0,3),dn:mv.filter(x=>x.z<=-.01).slice(-3).reverse()}}
// جولات اللعبة: من الخميس 4 فجرًا إلى الخميس التالي بتوقيت الإمارات، 10 مباريات، ولا تتغير القائمة بعد فتحها
const Q=[['eng',4],['uae',3],['ksa',3]],FIRST='2026-12-31',thu=t=>{const d=new Date(t),b=(d.getUTCDay()+3)%7;return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-b)};
export function game(J,K,now,G){G=G||{rounds:[]};const mk=st=>{const id=new Date(st).toISOString().slice(0,10);if(G.rounds.some(r=>r.id===id))return;const pool=[];
  for(const [k,x] of K){if(x.hg!=null||x.t<Math.max(st,now+3*H)||x.t>=st+7*DAY||/^x/.test(k))continue;const [c,h,a]=k.split('|'),j=J[c],p=j.pred[h+'|'+a];if(!p)continue;const n=j.teams.length,imp=1-(j.fc[h].mr+j.fc[a].mr-2)/(2*n-2),close=1-Math.abs(p[0]-p[2]);pool.push({k,c,h,a,t:x.t,p,w:imp+.75*close+(x.t<st+4*DAY?.6:0)})}
  pool.sort((a,b)=>b.w-a.w);const out=[],take=(l,n)=>{for(const m of l){if(out.length>=10||n<=0)break;if(!out.includes(m)){out.push(m);n--}}};
  for(const [c,n] of Q)take(pool.filter(m=>m.c===c),n);take(pool.filter(m=>Q.some(q=>q[0]===m.c)),10);if(out.length<6)take(pool,10);if(out.length<5)return;
  G.rounds.push({id,...(id<FIRST?{warm:1}:{}),to:new Date(Math.max(...out.map(m=>m.t))).toISOString(),ms:out.sort((a,b)=>a.t-b.t||(a.k<b.k?-1:1)).map(({k,c,h,a,t,p})=>({k,c,h,a,t:new Date(t).toISOString(),p,s:likely(p)}))})};
 const cur=thu(now);mk(cur);if(now>=cur+3.5*DAY)mk(cur+7*DAY);
 for(const r of G.rounds){if(r.done)continue;for(const m of r.ms){const x=K.get(m.k),j=J[m.c].ms.find(q=>q[0]===m.h&&q[1]===m.a&&q[2]!=null);if(m.r||m.v)continue;if(x?.hg!=null)m.r=[x.hg,x.ag];else if(j)m.r=[j[2],j[3]];else if(x){if(x.t>Date.parse(r.id)+10*DAY)m.v=1;else if(Date.parse(m.t)>now)m.t=new Date(x.t).toISOString()}if(!m.r&&!m.v&&now>Date.parse(r.id)+13*DAY)m.v=1}
  if(r.ms.every(m=>m.r||m.v))r.done=1}
 G.rounds.sort((a,b)=>a.id<b.id?-1:1);G.updated=new Date(now).toISOString();return G}
export function extras(idx,now=Date.now()){const J={};for(const c of idx.comps)J[c.id]=rd(`${D}/${c.id}.json`);const K=kicks(J),pre=rd('raw/pre.json',{}),log=record(J,K,now,pre,rd(`${D}/log.json`,[]));if(log.length>4000)log.splice(0,log.length-4000);
 wr('raw/pre.json',pre);wr(`${D}/log.json`,log);wr(`${D}/week.json`,week(J,log,now));const G=game(J,K,now,rd(`${D}/game.json`,null));wr(`${D}/game.json`,G);console.log(`السجل ${log.length}، توقعات محفوظة قبل اللعب ${Object.keys(pre).length}، جولات اللعبة ${G.rounds.map(r=>r.id+':'+r.ms.length).join(' ')}`)}
