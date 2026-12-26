// إحصاءات الزوار (Google Analytics). لا يُحمّل شيء ولا تُحفظ ملفات ارتباط قبل موافقة الزائر.
(()=>{const ID='G-FYXNGJ9JR7';if(!ID)return;
const K='tk.stats',get=()=>{try{return localStorage.getItem(K)}catch{return null}},set=v=>{try{localStorage.setItem(K,v)}catch{}};
let on=false,cur=null,sent=null;window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
const loc=h=>location.origin+'/'+(h&&h!=='home'?encodeURIComponent(h):'');
const hit=()=>{if(!on||cur===null||cur===sent||cur==='admin'||cur==='login')return;const p={page_location:loc(cur),page_title:document.title};if(sent!==null)p.page_referrer=loc(sent);gtag('set',p);gtag('event','page_view',p);sent=cur};
const start=()=>{window['ga-disable-'+ID]=false;if(!on){on=true;if(!document.getElementById('gt')){gtag('js',new Date());gtag('config',ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});const s=document.createElement('script');s.id='gt';s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.append(s)}}hit()};
const stop=()=>{window['ga-disable-'+ID]=true;on=false;for(const c of document.cookie.split(';')){const n=c.split('=')[0].trim();if(n==='_ga'||n.startsWith('_ga_'))for(const d of['','; domain='+location.hostname,'; domain=.'+location.hostname])document.cookie=n+'=; path=/; max-age=0'+d}};
const ask=()=>{if(document.getElementById('ck'))return;const b=document.createElement('section');b.id='ck';b.setAttribute('aria-label','إحصاءات الزوار');b.innerHTML='<p>نستخدم Google Analytics لنعرف عدد الزوار ودولهم والصفحات التي تهمّهم. هل تسمح بحفظ ملفات ارتباط لهذا الغرض؟</p><div><button class="btn sm" data-ck="y">أوافق</button><button class="btn sm" data-ck="n">لا أوافق</button></div>';
 b.onclick=e=>{const v=e.target.dataset.ck;if(!v)return;set(v);b.remove();v==='y'?start():stop()};document.body.append(b)};
document.addEventListener('click',e=>{const t=e.target.closest('[data-reel],[data-stats]');if(!t)return;if(t.hasAttribute('data-stats'))return ask();if(on)gtag('event','reel_open',{reel:t.dataset.reel||'latest'})});
window.TKS={page(h){cur=h||'home';const v=get();if(cur==='admin'||cur==='login')return;v==='y'?start():v==='n'||ask()},link:' <button class="link" data-stats>إعدادات الإحصاءات</button>'}})();
