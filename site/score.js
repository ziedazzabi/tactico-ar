// قواعد نقاط «تحدَّ تكتيكو»: ملف واحد يستعمله المتصفح والخادم، فلا يختلف الحساب
(root=>{const res=(x,y)=>x>y?'h':x===y?'d':'a',IX={h:0,d:1,a:2};
// pick=[h|d|a, أهداف صاحب الأرض أو null, أهداف الضيف أو null]
const pts=(pick,m)=>{if(!m.r||!pick)return null;const R=res(...m.r);if(pick[0]!==R)return 0;let p=3;if(m.p[IX[R]]<.25)p+=2;if(pick[1]!=null&&pick[1]===m.r[0]&&pick[2]===m.r[1])p+=2;return p};
const bot=m=>{const q=m.p.slice(0,3);return['hda'[q.indexOf(Math.max(...q))],m.s[0],m.s[1]]};
const total=(picks,ms)=>{let p=0,x=0,n=0;for(const m of ms){const k=picks?.[m.k];if(!k)continue;const v=pts(k,m);if(v==null)continue;n++;p+=v;if(k[1]!=null&&m.r[0]===k[1]&&m.r[1]===k[2])x++}return{p,x,n}};
const botTotal=ms=>total(Object.fromEntries(ms.map(m=>[m.k,bot(m)])),ms);
const okPick=v=>Array.isArray(v)&&v.length===3&&'hda'.includes(v[0])&&v[0].length===1&&(v[1]==null&&v[2]==null||Number.isInteger(v[1])&&Number.isInteger(v[2])&&v[1]>=0&&v[1]<=15&&v[2]>=0&&v[2]<=15&&res(v[1],v[2])===v[0]);
root.TKG={res,pts,bot,total,botTotal,okPick}})(globalThis);
