// مصادر البيانات: ويكيبيديا الإنجليزية (النتائج، CC BY-SA) وopenfootball (المواعيد، ملكية عامة) وmartj42 (نتائج المنتخبات)
export const SEASON=2026; // موسم 2026–27
const s=y=>`${y}–${String(y+1).slice(2)}`;
export const LEAGUES={eng:'Premier League',esp:'La Liga',ita:'Serie A',ger:'Bundesliga',fra:'Ligue 1',por:'Primeira Liga',ned:'Eredivisie',tur:'Süper Lig',
 ksa:'Saudi Pro League',uae:'UAE Pro League',qat:'Qatar Stars League',egy:'Egyptian Premier League',mar:'Botola Pro',tun:'Tunisian Ligue Professionnelle 1',alg:'Algerian Ligue Professionnelle 1'};
export const leagueTitle=(k,y)=>`${s(y)} ${LEAGUES[k]}`;
// صفحات البطولات القارية حسب الموسم
const CONT={ucl_lp:'UEFA Champions League league phase',ucl_ko:'UEFA Champions League knockout phase',uel_lp:'UEFA Europa League league phase',uel_ko:'UEFA Europa League knockout phase',uecl_lp:'UEFA Conference League league phase',uecl_ko:'UEFA Conference League knockout phase',
 acle_ls:'AFC Champions League Elite league stage',acle_ko:'AFC Champions League Elite knockout stage',acl2_gs:'AFC Champions League Two group stage',acl2_ko:'AFC Champions League Two knockout stage',
 cafcl_gs:'CAF Champions League group stage',cafcl_ko:'CAF Champions League knockout stage',cafcc_gs:'CAF Confederation Cup group stage',cafcc_ko:'CAF Confederation Cup knockout stage',
 ucl:'UEFA Champions League',uel:'UEFA Europa League',acle:'AFC Champions League Elite',acl2:'AFC Champions League Two',cafcl:'CAF Champions League',cafcc:'CAF Confederation Cup'};
export function pages(){const o={};for(const k in LEAGUES)for(const y of[SEASON,SEASON-1]){o[`${k}.${y}`]=leagueTitle(k,y);if(!['eng','uae','qat','egy','tun','alg','por','ned','tur'].includes(k))o[`${k}_t.${y}`]=`Template:${leagueTitle(k,y).replace('Botola Pro','Botola')} table`}
 for(const k in CONT)for(const y of[SEASON,SEASON-1,SEASON-2])o[`${k}.${y}`]=`${s(y)} ${CONT[k]}`;
 o.asiancup='2027 AFC Asian Cup';o.asiancup_ko='2027 AFC Asian Cup knockout stage';o.afcon='2027 Africa Cup of Nations';o.afcon_q='2027 Africa Cup of Nations qualification';return o}
export const OPENFOOTBALL={eng:'en.1',esp:'es.1',ita:'it.1',ger:'de.1',fra:'fr.1',por:'pt.1',ned:'nl.1'};
