// محرك التوقع في «تكتيكو بالعربي»: بواسون هرمي + مونت كارلو. يعمل في المتصفح وفي خط التحديث.
(function(root){
const P={rho:0.65,sigA:0.25,sigD:0.22,promoA:-0.22,promoD:-0.22,sigP:0.25,mu:0.24,home:0.18,sigM:0.12,sigH:0.08,dc:-0.05};
function rng(seed){let s=seed>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function chol(A,n){const L=Array.from({length:n},()=>new Float64Array(n));for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let s=A[i][j];const a=L[i],b=L[j];for(let k=0;k<j;k++)s-=a[k]*b[k];a[j]=i===j?Math.sqrt(s):s/b[j]}return L}
function fwd(L,b,n){const y=new Float64Array(n);for(let i=0;i<n;i++){let s=b[i];for(let k=0;k<i;k++)s-=L[i][k]*y[k];y[i]=s/L[i][i]}return y}
function back(L,y,n){const x=new Float64Array(n);for(let i=n-1;i>=0;i--){let s=y[i];for(let k=i+1;k<n;k++)s-=L[k][i]*x[k];x[i]=s/L[i][i]}return x}
// حل عام: terms = [[[فهرس,معامل]...], أهداف, وزن, عدد مباريات]
function solve(N,m0,pr,terms){let x=Float64Array.from(m0),L;for(let it=0;it<14;it++){const g=new Float64Array(N),H=Array.from({length:N},()=>new Float64Array(N));
  for(let i=0;i<N;i++){g[i]=-(x[i]-m0[i])*pr[i];H[i][i]=pr[i]}
  for(const [id,y,w,n] of terms){let e=0;for(const [k,s] of id)e+=s*x[k];const l=n*Math.exp(e);for(const [k,s] of id){g[k]+=w*s*(y-l);for(const [q,z] of id)H[k][q]+=w*s*z*l}}
  L=chol(H,N);const d=back(L,fwd(L,g,N),N);let mx=0;for(let i=0;i<N;i++){x[i]+=d[i];mx=Math.max(mx,Math.abs(d[i]))}if(mx<1e-7)break}return{x,L}}
// دوري واحد. agg: مباريات لُعبت ولم تصل نتائجها التفصيلية [{t,n,gf,ga}]
function fit(teams,ms,prior,p,agg){p=Object.assign({},P,p);const n=teams.length,N=2*n+2,ix={};teams.forEach((t,i)=>ix[t]=i);const m0=new Float64Array(N),pr=new Float64Array(N);
 teams.forEach((t,i)=>{const q=prior[t];m0[i]=q.a;m0[n+i]=q.d;pr[i]=1/(q.sa*q.sa);pr[n+i]=1/(q.sd*q.sd)});m0[2*n]=p.mu;pr[2*n]=1/p.sigM**2;m0[2*n+1]=p.home;pr[2*n+1]=1/p.sigH**2;
 const T=[];for(const m of ms){const h=ix[m.h],a=ix[m.a],w=m.w||1;T.push([[[h,1],[n+a,-1],[2*n,1],[2*n+1,1]],m.hg,w,1],[[[a,1],[n+h,-1],[2*n,1]],m.ag,w,1])}
 for(const g of agg||[]){const i=ix[g.t];if(g.n>0){T.push([[[i,1],[2*n,1],[2*n+1,.5]],Math.max(0,g.gf),1,g.n],[[[n+i,-1],[2*n,1],[2*n+1,.5]],Math.max(0,g.ga),1,g.n])}}
 const s=solve(N,m0,pr,T);return{teams,ix,n,x:s.x,L:s.L,p}}
function flat(teams,s){const o={};for(const t of teams)o[t]={a:0,d:0,sa:s||.35,sd:s||.35};return o}
function priorsFrom(teams,f,p){p=Object.assign({},P,p);const o={};let ma=0,md=0;if(f)for(let i=0;i<f.n;i++){ma+=f.x[i]/f.n;md+=f.x[f.n+i]/f.n}
 for(const t of teams){const i=f?f.ix[t]:undefined;o[t]=i===undefined?{a:p.promoA,d:p.promoD,sa:p.sigP,sd:p.sigP}:{a:p.rho*(f.x[i]-ma),d:p.rho*(f.x[f.n+i]-md),sa:p.sigA,sd:p.sigD}}return o}
// مجموعة بطولات مترابطة: قوة النادي = قوة بلده + فرق النادي عن بلده
function pool(teams,ctry,ms,o){o=Object.assign({sT:.32,sC:.3,mu:.25,home:.2},o);const n=teams.length,cs=[...new Set(teams.map(t=>ctry[t]))],c=cs.length,N=2*n+c+2,ix={},cx={};teams.forEach((t,i)=>ix[t]=i);cs.forEach((t,i)=>cx[t]=2*n+i);
 const m0=new Float64Array(N),pr=new Float64Array(N).fill(1/o.sT**2);for(let i=0;i<c;i++)pr[2*n+i]=1/o.sC**2;m0[N-2]=o.mu;pr[N-2]=100;m0[N-1]=o.home;pr[N-1]=150;const T=[];
 for(const m of ms){const h=ix[m.h],a=ix[m.a],ch=cx[ctry[m.h]],ca=cx[ctry[m.a]],w=m.w||1,dom=ch===ca;const H=[[h,1],[n+a,-1],[N-2,1]],A=[[a,1],[n+h,-1],[N-2,1]];if(!dom){H.push([ch,1],[ca,-1]);A.push([ca,1],[ch,-1])}if(!m.neu)H.push([N-1,1]);T.push([H,m.hg,w,1],[A,m.ag,w,1])}
 const s=solve(N,m0,pr,T),r={},sd=(v)=>{const y=fwd(s.L,v,N);let q=0;for(const z of y)q+=z*z;return Math.sqrt(q)};
 const rate=t=>{if(r[t])return r[t];const i=ix[t],k=cx[ctry[t]],va=new Float64Array(N),vd=new Float64Array(N);va[i]=1;va[k]=1;vd[n+i]=1;vd[k]=1;return r[t]={a:s.x[i]+s.x[k],d:s.x[n+i]+s.x[k],sa:sd(va),sd:sd(vd)}};
 return{rate,mu:s.x[N-2],home:s.x[N-1],country:Object.fromEntries(cs.map(k=>[k,s.x[cx[k]]])),has:t=>ix[t]!==undefined}}
function lam(x,n,h,a){return[Math.exp(x[2*n]+x[2*n+1]+x[h]-x[n+a]),Math.exp(x[2*n]+x[a]-x[n+h])]}
function pois(l){const o=[Math.exp(-l)];for(let i=1;i<=10;i++)o.push(o[i-1]*l/i);return o}
function wdl(lh,la,dc){dc=dc===undefined?P.dc:dc;const A=pois(lh),B=pois(la);let w=0,d=0,l=0,best=0,sc=[0,0],o25=0,bt=0;for(let i=0;i<=10;i++)for(let j=0;j<=10;j++){let q=A[i]*B[j];
 if(i<2&&j<2)q*=i==0&&j==0?1-lh*la*dc:i==0?1+(j==1?lh*dc:0):j==0?1+la*dc:1-dc;if(i>j)w+=q;else if(i<j)l+=q;else d+=q;if(i+j>2)o25+=q;if(i&&j)bt+=q;if(q>best){best=q;sc=[i,j]}}const s=w+d+l;return{w:w/s,d:d/s,l:l/s,score:sc,o25:o25/s,btts:bt/s}}
function gauss(r){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283185307*r())}
function dr(l,r){const u=r();let p=Math.exp(-l),c=p,k=0;while(u>c&&k<12){k++;p*=l/k;c+=p}return k}
function shuffle(a,r){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// ترتيب: نقاط ثم مواجهات مباشرة (h2h) أو فارق أهداف (gd)
function rank(n,pts,gf,ga,res,r,gd,sub){const o=(sub||[...Array(n).keys()]).slice().sort((a,b)=>pts[b]-pts[a]);for(let i=0;i<o.length;){let j=i+1;while(j<o.length&&pts[o[j]]===pts[o[i]])j++;
  if(j-i>1){const g=o.slice(i,j),k=new Map();let full=!gd;if(full)for(const t of g)for(const u of g)if(u!==t&&res[(t*n+u)*2]<0&&res[(u*n+t)*2]<0)full=false;
   for(const t of g){let hp=0,hd=0,hf=0;if(full)for(const u of g)if(u!==t){const A=(t*n+u)*2,B=(u*n+t)*2;if(res[A]>=0){const f=res[A],c=res[A+1];hp+=f>c?3:f===c?1:0;hd+=f-c;hf+=f}if(res[B]>=0){const f=res[B+1],c=res[B];hp+=f>c?3:f===c?1:0;hd+=f-c;hf+=f}}k.set(t,[hp,hd,hf,gf[t]-ga[t],gf[t],r()])}
   g.sort((a,b)=>{const x=k.get(a),y=k.get(b);for(let q=0;q<6;q++)if(y[q]!==x[q])return y[q]-x[q];return 0});for(let q=0;q<g.length;q++)o[i+q]=g[q]}i=j}return o}
// مباريات لُعبت دون أن تُنشر في المصفوفة: نختار عشوائيًا ما يطابق عدد مباريات كل فريق
function hide(rem,def,r){let best=rem,left=1e9;for(let t=0;t<8;t++){const e=def.slice();const out=[],pool=shuffle(rem.slice(),r).sort((x,y)=>(e[y[0]]+e[y[1]])-(e[x[0]]+e[x[1]]));for(const m of pool)if(e[m[0]]>0&&e[m[1]]>0){e[m[0]]--;e[m[1]]--}else out.push(m);const s=e.reduce((a,b)=>a+Math.max(0,b),0);if(s<left){left=s;best=out}if(!s)break}return best}
function shifts(f,adj){const n=f.n,aa=new Float64Array(n),dd=new Float64Array(n);for(const t in adj||{}){const i=f.ix[t];if(i===undefined)continue;aa[i]=Math.log(1+(adj[t].a||0));dd[i]=-Math.log(1-(adj[t].d||0))}return[aa,dd]}
/* الدوري: o={single, gd, base:{t:{pts,gf,ga,p}}, split:{top,ch}, S, seed, adj, fix:{'h|a':[hg,ag]}} */
function league(f,ms,o){const n=f.n,N=2*n+2,S=o.S||10000,r=rng(o.seed||7),r2=rng((o.seed||7)+999),res0=new Int8Array(n*n*2).fill(-1),pts0=new Int16Array(n),gf0=new Int16Array(n),ga0=new Int16Array(n),pl=new Int16Array(n);
 const put=(m,cnt)=>{const h=f.ix[m.h],a=f.ix[m.a];res0[(h*n+a)*2]=m.hg;res0[(h*n+a)*2+1]=m.ag;if(cnt){gf0[h]+=m.hg;ga0[h]+=m.ag;gf0[a]+=m.ag;ga0[a]+=m.hg;pl[h]++;pl[a]++;if(m.hg>m.ag)pts0[h]+=3;else if(m.hg<m.ag)pts0[a]+=3;else{pts0[h]++;pts0[a]++}}};
 for(const m of ms)put(m,1);const def=new Array(n).fill(0);let hasDef=false;
 if(o.base)for(const t in o.base){const i=f.ix[t],b=o.base[t];def[i]=Math.max(0,b.p-pl[i]);if(def[i])hasDef=true;pts0[i]=b.pts;gf0[i]=b.gf;ga0[i]=b.ga;pl[i]=b.p}
 const fixd=o.fix||{};for(const k in fixd){const [h,a]=k.split('|');if(f.ix[h]===undefined||f.ix[a]===undefined||res0[(f.ix[h]*n+f.ix[a])*2]>=0)continue;put({h,a,hg:fixd[k][0],ag:fixd[k][1]},1)}
 let rem=[];for(let h=0;h<n;h++)for(let a=0;a<n;a++)if(h!==a&&res0[(h*n+a)*2]<0&&!(o.single&&(a<h||res0[(a*n+h)*2]>=0)))rem.push([h,a]);
 const [aa,dd]=shifts(f,o.adj),pos=Array.from({length:n},()=>new Float64Array(n)),sum=new Float64Array(n),all=Array.from({length:n},()=>new Int16Array(S)),cut=new Float64Array(n),z=new Float64Array(N),hv=o.single?.5:1;let R=rem;
 // متابعة فريق: مركزه حسب رصيده النهائي، وحسب نتيجة كل مباراة من مباريات الجولة القادمة
 const tk=o.track&&f.ix[o.track.t]!==undefined?{i:f.ix[o.track.t],by:{},ms:(o.track.ms||[]).map(k=>{const [h,a]=k.split('|');return{k,q:(f.ix[h]*n+f.ix[a])*2,c:[0,1,2].map(()=>new Float64Array(n+1))}})}:null;
 for(let s=0;s<S;s++){if(hasDef&&s%25===0)R=hide(rem,def,r2);for(let i=0;i<N;i++)z[i]=gauss(r);const e=back(f.L,z,N),x=new Float64Array(N);for(let i=0;i<N;i++)x[i]=f.x[i]+e[i];for(let i=0;i<n;i++){x[i]+=aa[i];x[n+i]+=dd[i]}
  const pts=pts0.slice(),gf=gf0.slice(),ga=ga0.slice(),res=res0.slice();
  const play=(h,a,q)=>{const lh=Math.exp(x[2*n]+x[2*n+1]*q+x[h]-x[n+a]),la=Math.exp(x[2*n]+x[2*n+1]*(1-q)*(q<1?1:0)+x[a]-x[n+h]),i=dr(lh,r),j=dr(la,r);gf[h]+=i;ga[h]+=j;gf[a]+=j;ga[a]+=i;if(i>j)pts[h]+=3;else if(i<j)pts[a]+=3;else{pts[h]++;pts[a]++}return[i,j]};
  for(const [h,a] of R){const q=play(h,a,hv),k=(h*n+a)*2;res[k]=q[0];res[k+1]=q[1]}
  let O=rank(n,pts,gf,ga,res,r2,o.gd);
  if(o.split){const top=O.slice(0,o.split.top),bot=O.slice(o.split.top);if(s===0||1)for(const i of top)cut0[i]=(cut0[i]||0)+1;for(const g of[top,bot])for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++)play(g[i],g[j],.5);O=[...rank(n,pts,gf,ga,res,r2,true,top),...rank(n,pts,gf,ga,res,r2,true,bot)]}
  for(let q=0;q<n;q++)pos[O[q]][q]++;for(let i=0;i<n;i++){sum[i]+=pts[i];all[i][s]=pts[i]}for(let q=0;q<n;q++)cut[q]+=pts[O[q]];
  if(tk){const w=O.indexOf(tk.i);(tk.by[pts[tk.i]]??=new Float64Array(n))[w]++;for(const m of tk.ms){const i=res[m.q],j=res[m.q+1];if(i<0)continue;const c=m.c[i>j?0:i===j?1:2];c[w]++;c[n]++}}}
 const out={};f.teams.forEach((t,i)=>{const p=Array.from(pos[i],v=>v/S),v=all[i].sort();let c=0,mr=0,lo=0,hi=0,med=0;p.forEach((q,k)=>{const b=c;c+=q;mr+=q*(k+1);if(b<.1&&c>=.1)lo=k+1;if(b<.5&&c>=.5)med=k+1;if(b<.9&&c>=.9)hi=k+1});
  out[t]={pos:p,pts:sum[i]/S,lo:v[Math.floor(S*.1)],hi:v[Math.floor(S*.9)],now:pts0[i],p:pl[i],gf:gf0[i],ga:ga0[i],mr,rlo:lo,rhi:hi||n,med,...(o.split?{top:(cut0[i]||0)/S}:{})}});if(o.split)for(const k in cut0)delete cut0[k];
 return{teams:out,cut:Array.from(cut,c=>c/S),left:rem.length-Math.round(def.reduce((a,b)=>a+b,0)/2),...(tk?{track:{by:Object.fromEntries(Object.entries(tk.by).map(([k,v])=>[k,Array.from(v)])),ms:tk.ms.map(m=>({k:m.k,c:m.c.map(v=>Array.from(v))}))}}:{})}}
const cut0={};
/* البطولات. spec: {type, teams:[{id,a,d,sa,sd,reg,host}], mu, home, matches:[{h,a,hg,ag,g,neu}], groups:{A:[ids]}, ko:{R16:[{x,y,legs:[{h,a,hg,ag}],w}]}, hosts, thirds} */
function cup(sp,o){o=o||{};const S=o.S||10000,r=rng(o.seed||11),T=sp.teams,n=T.length,ix={};T.forEach((t,i)=>ix[t.id]=i);const st=sp.stages,cnt=T.map(()=>Object.fromEntries(st.map(k=>[k,0]))),posn=T.map(()=>new Float64Array(sp.size||n)),sum=new Float64Array(n);
 const [aa,dd]=shifts({n,ix},o.adj);const a=new Float64Array(n),d=new Float64Array(n);const mu=sp.mu,ho=sp.home;
 const res0=new Int8Array(n*n*2).fill(-1),pts0=new Int16Array(n),gf0=new Int16Array(n),ga0=new Int16Array(n),pl=new Int16Array(n),rem=[];const fx=o.fix||{};
 for(const m of sp.matches){const h=ix[m.h],w=ix[m.a];if(h===undefined||w===undefined)continue;let hg=m.hg,ag=m.ag;const F=fx[m.h+'|'+m.a];if(hg==null&&F){hg=F[0];ag=F[1]}if(hg==null){rem.push([h,w,m.neu?0:1]);continue}res0[(h*n+w)*2]=hg;res0[(h*n+w)*2+1]=ag;gf0[h]+=hg;ga0[h]+=ag;gf0[w]+=ag;ga0[w]+=hg;pl[h]++;pl[w]++;if(hg>ag)pts0[h]+=3;else if(hg<ag)pts0[w]+=3;else{pts0[h]++;pts0[w]++}}
 const G=sp.groups?Object.entries(sp.groups).map(([k,v])=>[k,v.map(t=>ix[t])]):null,KO=sp.ko||{};
 const known=k=>KO[k]&&KO[k].length;
 const goals=(h,w,hm,k)=>[dr(Math.exp(mu+(hm?ho:0)+a[h]-d[w])*(k||1),r),dr(Math.exp(mu+a[w]-d[h])*(k||1),r)];
 const hostOf=(x,y)=>T[x].host?[x,y,1]:T[y].host?[y,x,1]:[x,y,0];
 const one=(x,y)=>{const [h,w,k]=hostOf(x,y);let [i,j]=goals(h,w,k);if(i===j){const e=goals(h,w,k,.33);i+=e[0];j+=e[1]}return i>j?h:i<j?w:(r()<.5?h:w)};
 const two=(x,y,L)=>{ // x يستضيف الذهاب وy الإياب
  let sx=0,sy=0;const l1=L&&L[0],l2=L&&L[1];const A=l1&&l1.hg!=null?(ix[l1.h]===x?[l1.hg,l1.ag]:[l1.ag,l1.hg]):goals(x,y,1);sx+=A[0];sy+=A[1];const B=l2&&l2.hg!=null?(ix[l2.h]===y?[l2.hg,l2.ag]:[l2.ag,l2.hg]):goals(y,x,1);sy+=B[0];sx+=B[1];if(sx===sy){const e=goals(y,x,1,.33);sy+=e[0];sx+=e[1]}return sx>sy?x:sx<sy?y:(r()<.5?x:y)};
 // جولة إقصائية: تستخدم المواجهات المعلنة إن اكتملت، وإلا فالمواجهات الناتجة من المحاكاة
 const round=(key,pairs,legs)=>{const K=KO[key];if(K&&K.length===pairs.length)pairs=K.map((k,i)=>({x:ix[k.x],y:ix[k.y],L:k.legs,w:k.w?ix[k.w]:undefined}));
  return pairs.map(p=>{const g=p.L&&p.L[0];const w=p.w!==undefined?p.w:legs===2?two(p.x,p.y,p.L):(g&&g.hg!=null&&g.hg!==g.ag?ix[g.hg>g.ag?g.h:g.a]:one(p.x,p.y));return{w,slot:p.slot,x:p.x,y:p.y}})};
 // بعد دور معلن تُقرأ بقية الطريق من ترتيب الشجرة، وإلا فمن القاعدة أو قرعة عشوائية
 const next=(prev,W,def)=>known(prev)&&KO.seq?W.reduce((l,w,i)=>(i%2?l[l.length-1].y=w.w:l.push({x:w.w}),l),[]):def();
 const pr=(x,y,slot)=>({x,y,slot});const mark=(k,l)=>{for(const i of l)cnt[i][k]++};
 for(let s=0;s<S;s++){for(let i=0;i<n;i++){a[i]=T[i].a+T[i].sa*gauss(r)+aa[i];d[i]=T[i].d+T[i].sd*gauss(r)+dd[i]}
  const pts=pts0.slice(),gf=gf0.slice(),ga=ga0.slice(),res=res0.slice();for(const [h,w,k] of rem){const [i,j]=goals(h,w,k);const q=(h*n+w)*2;res[q]=i;res[q+1]=j;gf[h]+=i;ga[h]+=j;gf[w]+=j;ga[w]+=i;if(i>j)pts[h]+=3;else if(i<j)pts[w]+=3;else{pts[h]++;pts[w]++}}
  for(let i=0;i<n;i++)sum[i]+=pts[i];const rk=(sub,gd)=>{const O=rank(n,pts,gf,ga,res,r,gd,sub);O.forEach((t,q)=>posn[t][q]++);return O};
  let F=null;
  if(sp.type==='league36'){const O=rk(null,true);mark('top8',O.slice(0,8));mark('po',O.slice(0,24));
   // الملحق: 9/10×23/24، 11/12×21/22، 13/14×19/20، 15/16×17/18
   const po=[];for(let q=0;q<4;q++){const hi=shuffle([O[8+2*q],O[9+2*q]],r),lo=shuffle([O[22-2*q],O[23-2*q]],r);po.push(pr(lo[0],hi[0],3-q),pr(lo[1],hi[1],3-q))}
   const W=round('PO',po,2);if(known('PO')){const at={};O.forEach((t,i)=>at[t]=i);for(const w of W)w.slot=3-((Math.min(at[w.x],at[w.y])-8)>>1)}
   let r16;if(known('R16'))r16=KO.R16.map(()=>pr(0,0));else if(known('PO')&&KO.seeds)r16=W.map((w,i)=>pr(w.w,ix[KO.seeds[i]]));else{r16=[];const by=[[],[],[],[]];for(const w of W)by[w.slot].push(w.w);for(let q=0;q<4;q++){const hi=shuffle([O[2*q],O[2*q+1]],r);for(let z=0;z<2;z++)r16.push(pr(by[q][z],hi[z]))}}
   const R=round('R16',r16,2);for(const w of R)mark('r16',[w.x,w.y]);mark('qf',R.map(w=>w.w));const m=R.map(w=>w.w);
   const Q=round('QF',(known('R16')||known('PO')&&KO.seeds)&&KO.seq?R.reduce((l,w,i)=>(i%2?l[l.length-1].y=w.w:l.push({x:w.w}),l),[]):[pr(m[6],m[0]),pr(m[4],m[2]),pr(m[7],m[1]),pr(m[5],m[3])],2);mark('sf',Q.map(w=>w.w));const q=Q.map(w=>w.w);
   F=round('SF',[pr(q[0],q[1]),pr(q[2],q[3])],2).map(w=>w.w)}
  else if(sp.type==='acle'){const reg={};for(const g of['W','E']){const O=rk(T.map((t,i)=>i).filter(i=>T[i].reg===g),true);reg[g]=O.slice(0,8)}mark('r16',[...reg.W,...reg.E]);
   const ps=[];for(const g of['W','E'])for(let q=0;q<4;q++)ps.push(pr(reg[g][7-q],reg[g][q]));const RR=round('R16',ps,2),R=RR.map(w=>w.w);mark('qf',R);const QQ=round('QF',next('R16',RR,()=>{const w=shuffle(R.filter(i=>T[i].reg==='W'),r),e=shuffle(R.filter(i=>T[i].reg==='E'),r);return w.map((x,i)=>pr(x,e[i]))}),1),Q=QQ.map(w=>w.w);mark('sf',Q);F=round('SF',next('QF',QQ,()=>{const z=shuffle(Q.slice(),r);return[pr(z[0],z[1]),pr(z[2],z[3])]}),1).map(w=>w.w)}
  else if(sp.type==='groups'){const win=[],ru=[];for(const [k,l] of G){const O=rk(l,false);win.push([O[0],k]);ru.push([O[1],k]);}mark('q',[...win,...ru].map(x=>x[0]));
   const draw=(W,U)=>{for(let t=0;t<200;t++){shuffle(U,r);if(W.every((w,i)=>w[1]!==U[i][1]))break}return W.map((w,i)=>pr(U[i][0],w[0]))};let c;
   if(sp.regions){const ps=[];for(const g of sp.regions)ps.push(...draw(win.filter(x=>g.includes(x[1])),ru.filter(x=>g.includes(x[1]))));const RR=round('R16',ps,2),R=RR.map(w=>w.w);mark('qf',R);const QQ=round('QF',next('R16',RR,()=>{const qs=[];for(const g of['W','E']){const l=shuffle(R.filter(i=>T[i].reg===g),r);for(let i=0;i+1<l.length;i+=2)qs.push(pr(l[i],l[i+1]))}return qs}),2),Q=QQ.map(w=>w.w);mark('sf',Q);F=round('SF',next('R16',QQ,()=>['W','E'].map(g=>Q.filter(i=>T[i].reg===g)).map(l=>pr(...shuffle(l,r)))),2).map(w=>w.w)}
   else{const QQ=round('QF',draw(win,ru),2),Q=QQ.map(w=>w.w);mark('sf',Q);F=round('SF',next('QF',QQ,()=>{const z=shuffle(Q.slice(),r);return[pr(z[0],z[1]),pr(z[2],z[3])]}),2).map(w=>w.w)}}
  else if(sp.type==='asiancup'){const g={},th=[];for(const [k,l] of G){const O=rk(l,false);g[k]=O;th.push([O[2],k,pts[O[2]],gf[O[2]]-ga[O[2]],gf[O[2]],r()])}th.sort((x,y)=>y[2]-x[2]||y[3]-x[3]||y[4]-x[4]||y[5]-x[5]);const b=th.slice(0,4),key=b.map(x=>x[1]).sort().join(''),tb=sp.thirds[key],t3=q=>g[tb[q]][2];
   const A=(k,p)=>g[k][p];mark('q',[...Object.values(g).flatMap(l=>[l[0],l[1]]),...b.map(x=>x[0])]);
   const R=round('R16',[pr(A('A',1),A('C',1)),pr(A('B',0),t3(1)),pr(A('D',0),t3(3)),pr(A('A',0),t3(0)),pr(A('F',0),A('E',1)),pr(A('B',1),A('F',1)),pr(A('E',0),A('D',1)),pr(A('C',0),t3(2))],1).map(w=>w.w);mark('qf',R);
   const Q=round('QF',[pr(R[1],R[4]),pr(R[0],R[2]),pr(R[7],R[6]),pr(R[3],R[5])],1).map(w=>w.w);mark('sf',Q);F=round('SF',[pr(Q[1],Q[0]),pr(Q[2],Q[3])],1).map(w=>w.w)}
  else if(sp.type==='quali'){for(const [k,l] of G){const O=rk(l,false);const h=O.filter(i=>T[i].host);const q=h.length?[...h,...O.filter(i=>!T[i].host).slice(0,Math.max(0,2-h.length))]:O.slice(0,2);mark('q',q);mark('first',[O[0]])}}
  if(F){mark('f',F);const w=round('F',[pr(F[0],F[1])],sp.finalLegs||1)[0].w;cnt[w].win++}}
 const out={};T.forEach((t,i)=>{out[t.id]={pr:Object.fromEntries(st.map(k=>[k,cnt[i][k]/S])),pos:Array.from(posn[i],v=>v/S),pts:sum[i]/S,now:pts0[i],p:pl[i],gf:gf0[i],ga:ga0[i]}});return{teams:out,left:rem.length}}
const api={P,fit,flat,priorsFrom,pool,lam,wdl,league,cup,rank,rng};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.FM=api;
if(typeof WorkerGlobalScope!=='undefined'&&root instanceof WorkerGlobalScope)root.onmessage=e=>{const q=e.data;try{let out;if(q.kind==='league'){const f=fit(q.teams,q.ms,q.prior,q.p,q.agg);out=league(f,q.ms,q.o)}else out=cup(q.sp,q.o);root.postMessage({id:q.id,out})}catch(x){root.postMessage({id:q.id,err:String(x&&x.message||x)})}};
})(typeof self!=='undefined'?self:globalThis);
