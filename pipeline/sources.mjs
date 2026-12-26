// مصادر البيانات: ESPN (نتائج ومواعيد) وويكيبيديا (الدوريات العربية ومراحل البطولات)
export const SEASON=2026; // موسم 2026–27
export const ESPN={
 leagues:['eng.1','esp.1','ita.1','ger.1','fra.1','por.1','ned.1','tur.1','ksa.1'],
 cont:['uefa.champions','uefa.europa','uefa.europa.conf','afc.champions','afc.cup','caf.champions','caf.confed'],
 pool:['bel.1','gre.1','sco.1','aut.1','den.1','nor.1','jpn.1','chn.1','aus.1','rsa.1'],
 nat:['afc.asian.cup','caf.nations','caf.nations_qual'],
};
const s=(a,b)=>`${a}–${String(b).slice(2)}`;
export const WIKI_LEAGUES={
 uae:'UAE Pro League',egy:'Egyptian Premier League',qat:'Qatar Stars League',mar:'Botola Pro',tun:'Tunisian Ligue Professionnelle 1',alg:'Algerian Ligue Professionnelle 1',ksa:'Saudi Pro League'};
export const wikiTitle=(k,y)=>`${s(y,y+1)} ${WIKI_LEAGUES[k]}`;
export const WIKI_PAGES={
 acle:`${s(2026,2027)} AFC Champions League Elite`,acle_ls:`${s(2026,2027)} AFC Champions League Elite league stage`,acle_ko:`${s(2026,2027)} AFC Champions League Elite knockout stage`,
 cafcl:`${s(2026,2027)} CAF Champions League`,cafcl_gs:`${s(2026,2027)} CAF Champions League group stage`,cafcl_ko:`${s(2026,2027)} CAF Champions League knockout stage`,
 ucl:`${s(2026,2027)} UEFA Champions League`,ucl_lp:`${s(2026,2027)} UEFA Champions League league phase`,ucl_ko:`${s(2026,2027)} UEFA Champions League knockout phase`,
 uel:`${s(2026,2027)} UEFA Europa League`,uel_lp:`${s(2026,2027)} UEFA Europa League league phase`,
 asiancup:'2027 AFC Asian Cup',asiancup_ko:'2027 AFC Asian Cup knockout stage',afcon:'2027 Africa Cup of Nations',afcon_q:'2027 Africa Cup of Nations qualification'};
