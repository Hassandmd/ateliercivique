/* Correction embarquée. La grille exprime des idées, chaque idée possède ses variantes. */
const Oral=(()=>{
const labels={right:'Correct',part:'Partiellement correct',check:'À vérifier',wrong:'Incorrect',skip:'Je ne sais pas'}
const months='- janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre'.split(' ')
const units='zero un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix sept|dix huit|dix neuf'.split(' ').slice(0,17).concat(['dix sept','dix huit','dix neuf'])
function words(n){
 if(n<20)return units[n]
 if(n>=1000)return (n>=2000?words(Math.floor(n/1000))+' ':'')+'mille'+(n%1000?' '+words(n%1000):'')
 if(n>=100)return (n>=200?units[Math.floor(n/100)]+' ':'')+'cent'+(n%100?' '+words(n%100):'')
 let k=Math.min(Math.floor(n/10),n>=80?8:6),r=n-k*10
 return ['','','vingt','trente','quarante','cinquante','soixante','','quatre vingt'][k]+(r?(k!==8&&r%10===1?' et ':' ')+units[r]:'')
}
let numbers
function initNumbers(){
 numbers=new Map()
 for(let n=0;n<2101;n++){
  let txt=words(n)
  numbers.set(txt,String(n));numbers.set(txt.replace(' et ',' '),String(n))
  if(n>=1100&&n<2000)numbers.set(units[Math.floor(n/100)]+' cent'+(n%100?' '+words(n%100):''),String(n))
 }
 numbers.set('sept mille cinq cent','7500');numbers.set('septante','70');numbers.set('nonante','90')
}
const base=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('œ','oe').replace(/(?:\b[a-z]\.\s*){2,}/g,v=>v.replace(/[.\s]/g,'')+' ').replace(/\b([a-z])\.\s?([a-z])\b/g,'$1$2')
function tokens(x){
 if(!numbers)initNumbers()
 let clean=base(x).replace(/\b(\d{4})[./-](\d\d?)[./-](\d\d?)\b/g,'$3/$2/$1')
 .replace(/\b(\d\d?)[./-](\d\d?)(?:[./-](\d{2,4}))?\b/g,(z,d,m,y)=>!+m||+m>12||+d>31?z:+d+' '+months[+m]+(y?' '+(y.length===2?'19':'')+y:''))
 .replace(/\b(\d+) *(?:er|ere|eme|e)\b/g,'$1').replace(/\b(1|7|69)[ \u202f\u00a0](\d{3})\b/g,'$1$2').replace(/\b69000\s000\b/g,'69000000').replace(/\b(vingt|cent)s\b/g,'$1').replace(/\bmil\b/g,'mille').replace(/\b0+(\d+)\b/g,'$1')
 .replace(/\bpremier(?:e)?\b/g,'1').replace(/\b([ivx]+)(?:e|eme)?\b/g,(v,r)=>({xvi:16,xiv:14,xv:15,xvii:17,iv:4,v:5,ii:2,iii:3})[r]||v)
 let arr=clean.match(/[a-z]+|\d+/g)||[],out=[]
 for(let i=0;i<arr.length;){
  let j=Math.min(arr.length,i+10)
  if(/^\d+$/.test(arr[i])){out.push(arr[i++]);continue}
  while(j>i&&!numbers.has(arr.slice(i,j).join(' ')))j--
  if(j===i){out.push(arr[i++]);continue}
  let num=numbers.get(arr.slice(i,j).join(' '))
  if(num!=='1'||j===arr.length||['an','jour','mois','million'].includes(arr[j]))out.push(num)
  i=j
 }
 return out
}
const fixed=new Set('monet manet monnet monet monet monte monet seine seine saone loire loir senat senegal rennes reims guyane guinee maire mere paris partis juin juillet mai mars or est non aucun etat roi premier droit gauche haut bas vichy france francais angleterre tours deux'.split(' '))
function nearby(a,b){
 if(a===b)return true
 if(a.length>=4&&a.replace(/s$/,'')===b.replace(/s$/,''))return true
 if(/^\d/.test(a+b)||fixed.has(a)||fixed.has(b)||a.length<5||b.length<4||Math.abs(a.length-b.length)>1)return false
 if(a.length<b.length)[a,b]=[b,a]
 let i=0;while(i<b.length&&a[i]===b[i])i++
 if(a.length>b.length)return a.slice(i+1)===b.slice(i)
 return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))
}
const grid=q=>q.free||{n:0,prompt:q.q,answer:q.key.map(k=>q.choices['abcd'.indexOf(k)]).join(' · '),groups:q.key.map(k=>[q.choices['abcd'.indexOf(k)]])}
const anti={7:'marie antoinette',39:'parlement|senat|assemblee nationale|peuple',41:'president',42:'maire',46:'premier ministre',52:'indirect',53:'president|gouvernement',57:'senateurs',61:'president',64:'region|commune',65:'region|departement',66:'president|prefet|peuple',67:'departement',69:'president de l assemblee',74:'maire',80:'mozart|bach',82:'bruxelles|berlin',83:'strasbourg',89:'angleterre',93:'indirect',94:'bruxelles',105:'code civil',133:'pompidou|mitterrand',141:'louis 15|louis 14|louis 17',153:'chirac|giscard',156:'jean monnet',168:'manet|monnet|edouard|jean|debus|renoir|picasso|claudia|monte',175:'manet|monnet|edouard|jean|debus|renoir|picasso|claudia|monte',189:'monet|ravel',190:'sculpteur',198:'guinee',214:'saone|rhone|loire',247:'18 ans',282:'commune|departement',345:'conseil d etat',354:'region|commune',355:'departement|commune',375:'conseil europeen',376:'parlement|conseil',377:'bruxelles',384:'manet|monnet|edouard|jean|renoir|cubisme|picasso|monte'}
const shortNames={80:['ludwig'],133:['charles'],144:['leon'],148:['jules'],153:['francois'],156:['jean'],171:['eugene'],189:['claude'],301:['josephine'],385:['auguste'],388:['simone','albert']}
const ordered=[8,78,149,150,151,152,163,247,281,300,329,366,367,370,381,388]
const yes=[23,62,85,116,117,235,242,263,278],no=[50,51,110,115,246,258,261,264,269,270,294,356]
const strictNeg=[23,24,29,35,50,51,55,62,98,109,110,115,116,117,124,203,229,233,235,242,246,258,261,263,264,269,270,276,278,280,294,325,348,353,356,362]
// Vérifie le sens des couples, les inversions et les faux amis connus de la question.
const contradictions={
 6:/sans limite|illimitee|absolue/,23:/autorisation|oblige.*declarer/,24:/favorise une religion|choisit une religion/,44:/mineur|etranger/,50:/^obligatoire|est obligatoire|faut voter|^oui/,51:/peut .*pas respecter|droit de ne pas|peux .*pas respecter|pas obligatoire/,57:/europeen/,62:/autorisation .*prefet|autorisation prefectorale/,66:/elu.*directement.*citoyen/,85:/presidentielles|legislatives/,101:/sans permis/,110:/doit etre declaree/,115:/^autorise|^legal/,117:/meme.*danger/,122:/titre de sejour|passeport obligatoire/,141:/louis (?!16\b)\d+/,150:/1992 .*signature en 1993|application en 1992/,151:/1914|1918/,152:/1939|1945/,163:/billets en 1999|especes en 1999|pieces en 1999/,227:/uniquement|parents/,235:/accord du conjoint|autorisation du mari/,242:/accord du conjoint|accord du mari/,245:/^seuls|uniquement/,246:/^possible|^legal/,258:/^possible|^legal/,264:/^autorise/,269:/deja coupable|presomption de culpabilite/,270:/accord du mari/,276:/peut rendre apatride/,281:/348 deputes|577 senateurs|senat (?:compte )?577/,313:/hiver/,339:/apres l infraction/,366:/1 vote en 1944|droit en 1945/,367:/obligation en 1881|gratuite en 1882/,368:/declaration en 1792/,370:/8 mai 1918|11 novembre 1945/,373:/signature/,374:/virements .*2002/,384:/expressionnisme|surrealisme|realisme/
}
// Seule la détection de recopie change pour ces quatre questions.
// Réutilisée pour vérifier les anciens verdicts si la grille actuelle ne coïncide pas.
const copiedV3={
 205:/^selon le bilan du fret maritime de 2025 quel ensemble portuaire francais arrive en tete pour le tonnage total de marchandises$/,
 266:/^que reconnait une personne en signant la charte des droits et devoirs du citoyen francais$/,
 276:/^la charte evoque la decheance de nationalite que faut il comprendre$/,
 304:/^quels secteurs figurent parmi les domaines d excellence de l economie francaise cites dans le [a-z]+$/
}
function evaluate(q,raw,v3=false){
 const {n,answer,groups,prompt}=grid(q)
 let text=base(raw)
 if(n===151||n===152)text=text.replace(/\b(39|45|14|18)\b/g,'19$1')
 if([30,81,145,164,389,371,370].includes(n))text=text.replace(/\b(\d\d?) (\d\d)(?: (\d\d|\d{4}))?\b/g,(z,d,m,y)=>d+'/'+m+(y?'/'+y:'')).replace(/\b(juin|aout|octobre|mai|novembre) (\d\d)\b/g,'$1 19$2')
 let t=tokens(text),l=t.join(' '),short=l.replace(/^(?:(?:moi |pour moi )?(?:ma reponse est|je reponds|c est|la reponse est|je pense que c est|je crois que c est|selon moi|il s agit de) )/,'')
 const verdict=(grade,reason='',missing=[])=>({grade,reason,missing})
 const wrong=msg=>verdict('wrong',msg),unclear=msg=>verdict('check',msg)
 if(!t.length)return wrong('Aucun élément reconnu.')
 if(short===tokens(answer).join(' ')||l===tokens(answer).join(' '))return verdict('right')
 const copied=v3&&copiedV3[n]?(copiedV3[n].test(short)||(n===304&&short===tokens(prompt).join(' '))):(short===tokens(prompt).join(' ')||short===tokens(q.q).join(' '))
 if(copied)return wrong('Essaie de répondre avec tes mots sans recopier la question.')
 if(/^(?:aucune idee|je (?:ne )?sais pas|je (?:ne )?sais plus|je (?:ne )?connais pas|jsp)$/.test(short))return wrong('Réessaie après avoir lu le repère.')
 if(q.choices.some((s,i)=>!q.key.includes('abcd'[i])&&(short===tokens(s).join(' ')||l===tokens(s).join(' '))))return wrong('Cette proposition correspond à un autre cas.')
 if(contradictions[n]?.test(short)&&!(n===276&&/ne peut/.test(l))&&!(no.includes(n)&&/^non\b/.test(short)&&!short.includes(' mais ')))return wrong('Cette précision change le sens de la réponse.')
 if([175,168,384].includes(n)&&/\bc m\b/.test(l))t.push('cm')
 if(anti[n]&&new RegExp('\\b('+anti[n]+')\\b').test(l))return wrong('Attention à la confusion entre deux réponses proches.')
 if(yes.includes(n)&&(/\b(non|impossible|interdit|illegal)\b/.test(l)||/ne peut pas|pas possible|pas autorise/.test(l))||no.includes(n)&&/^oui\b/.test(l))return wrong('La réponse affirme le contraire de la règle.')
 if([50,51,110,115,246,258,269,270].includes(n)&&/^(non|oui)$/.test(l))return verdict(l==='non'?'right':'wrong')
 if([168,175,384].includes(n)&&/\bclaude\b/.test(l)&&!t.includes('monet')&&!/^(?:(?:c est|je pense que c est|le peintre|il s agit de) )?claude(?: impressionni(?:sme|ste))?$/.test(l))return unclear('Le prénom seul ne permet pas de confirmer cette attribution.')
 if([133,153,156,171,175,168,189,301].includes(n)&&/\b(ou|soit)\b/.test(l))return unclear('Tu proposes plusieurs personnes.')
 if(n===204&&/^69$/.test(l))return unclear('Précise l’unité de population.')
 if(n===204&&/\b69\b/.test(l)&&/\b(millions?|m)\b/.test(l))return verdict('right')
 if([17,8,300,381,388].includes(n)&&t.includes('pas'))return wrong('Vérifie le sens de ta phrase.')
 let canon=groups.map(g=>g.map(a=>tokens(a)))
 let matches=canon.map(g=>g.map(alias=>alias.map(w=>t.findIndex(x=>nearby(w,x)))).sort((a,b)=>a.filter(x=>x<0).length-b.filter(x=>x<0).length||b.length-a.length)[0])
 let found=matches.map(a=>a.length>0&&a.every(k=>k>=0)),full=found.every(Boolean)
 let dates=canon.map(g=>g[0]).flat().filter(w=>/^\d+$/.test(w)),nums=t.filter(w=>/^\d+$/.test(w))
 let relevant=matches.some(a=>a.some(x=>x>=0))
 if(n===293&&/\b0?9[\/.-]1792\b/.test(base(raw)))return verdict('right')
 if(n===204&&/^68[,.][5-9]\s*(?:millions?|m)/.test(base(raw)))return verdict('right')
 if(n===370&&/8 mai 1918|11 novembre 1945/.test(l))return wrong('Attention aux deux commémorations.')
 if(n===381&&/\b(paris (?:le )?rhone|lyon (?:la )?seine|rhone a paris|seine a lyon)\b/.test(l))return wrong('Les deux fleuves sont intervertis.')
 if([145,164,30,81,389,371,370].includes(n)&&!full){
  let expect=canon.flat(2),keys=expect.filter(x=>months.includes(x))
  if(t.some(x=>months.includes(x)&&!keys.includes(x))||nums.some(x=>!dates.includes(x)))return wrong('Vérifie le jour, le mois et l’année.')
  if(t.some(x=>keys.includes(x))||dates.some(x=>t.includes(x)))return verdict('part','Il manque une partie de la date.')
 }
 if([12,27,30,49,56,58,59,60,71,72,78,81,86,87,111,119,125,141,142,143,145,149,150,151,152,158,160,163,164,179,206,221,222,223,239,247,248,251,252,257,281,293,333,334,366,367,368,369,370,371,382,389].includes(n)&&dates.length){
  let odd=nums.filter(x=>!dates.includes(x))
  if(odd.length&&(!full||odd.some(x=>x.length===4)||dates[0].length!==4))return wrong('Le nombre ou la date ne correspond pas au repère demandé.')
 }
 if([317,308,279].includes(n)&&/cdi (?:est |a )?(?:a )?(?:duree )?(?:determinee|temporaire)|cdd (?:est |a )?(?:a )?(?:duree )?indeterminee|\bmateriel savoir faire|immateriel edifice|prive (?:est )?neutre/.test(l))return wrong('Attention au sens de la comparaison.')
 if(n===329&&/1918.*1945|armistice.*victoire/.test(l))return wrong('Reprends la chronologie des commémorations.')
 if(!strictNeg.includes(n)&&relevant&&/\b(pas|jamais|aucun|aucune|non|contraire|faux)\b/.test(l))return /\b(?:pas|non) (?:le |la |en |de |les |du |un )?(\w+)/.test(l)&&canon.flat(2).includes(l.match(/\b(?:pas|non) (?:le |la |en |de |les |du |un )?(\w+)/)[1])?wrong('La proposition est niée.'):unclear('Le sens de la négation doit être confirmé.')
 if(full&&ordered.includes(n)){
  let pos=matches.map(a=>Math.min(...a))
  if(pos.some((x,i)=>i&&pos[i-1]>x)&&!(n===381&&/lyon.*rhone.*paris.*seine/.test(l)))return wrong('Les éléments sont présents mais leur ordre change la réponse.')
 }
 if(full&&n===375&&/conseil europeen/.test(l))return wrong('Le Conseil européen et le Conseil de l’Union sont deux institutions différentes.')
 if(full&&/\b(ou bien|peut etre|soit|je ne sais pas)\b/.test(l))return unclear('Compare les possibilités que tu évoques.')
 if(full&&([39,41,53,61,64,65,66,67,69,74,79,80,82,83,94,133,141,148,153,156,168,171,172,175,189,193,194,195,198,206,209,210,211,214,278,282,301,345,354,355,358,359,375,376,377,384,387].includes(n)||dates.length)&&t.includes('ou'))return unclear('Plusieurs réponses semblent proposées.')
 if(full&&[23,62,85,110,115,116,117,235,242,246,258,263,269,270,278].includes(n)&&/seulement|uniquement|jamais|sauf|a condition|avec accord/.test(l))return unclear('Vérifie la condition ajoutée à ta réponse.')
 if(full&&[39,41,53,61,64,65,66,67,69,74,79,80,82,83,94,133,141,148,153,156,168,171,172,175,189,193,194,195,198,206,209,210,211,214,282,301,345,354,355,358,359,376,377,387].includes(n)&&q.choices.some((s,i)=>!q.key.includes('abcd'[i])&&(' '+l+' ').includes(' '+tokens(s).join(' ')+' ')))return unclear('Deux possibilités figurent dans ta formulation.')
 if(full)return verdict('right')
 if(!n)return unclear('Question personnelle. Compare ta formulation au modèle.')
 if(found.some(Boolean))return verdict('part','Certains éléments essentiels manquent.',groups.flatMap((g,i)=>found[i]?[]:[g[0]]))
 if(shortNames[n]?.some(x=>t.includes(x))||[168,175].includes(n)&&/^(?:mon[eé]|claud|monett|c m)$/.test(l))return unclear('Identification à confirmer.')
 if(relevant&&matches.some(a=>a.length>1&&a.some(k=>k>=0&&t[k].length>3)))return verdict('part','Une partie de l’idée est présente.')
 if(t.length>=5&&groups.some(g=>g.some(a=>a.includes(' ')))&&!dates.length&&!anti[n])return unclear('La formulation ne permet pas de conclure avec certitude.')
 return wrong('Le repère attendu n’a pas été retrouvé.')
}
function assess(e,q,v3=false){
 let res=e.skip?{grade:'skip'}:evaluate(q,e.text,v3)
 e.grade=res.grade;e.ok=e.grade==='right'||e.grade==='check'&&e.self===true
 if(e.grade==='check')e.doubt=true
 e.extra=[];e.missing=[]
}
return {labels,grid,evaluate,assess,tokens}
})()
if(typeof module!=='undefined')module.exports=Oral


/* Moteur pur. Les heures sont absolues, les jours d'exercice locaux. */
const AC=(()=>{
const day=86400000, codes=['a','b','c','d'], modes={endless:'Sans limite',exam:'Conditions réelles',topic:'Classique',errors:'Questions ratées',new:'Jamais vues',smart:'Révision intelligente'}
const plain=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('œ','oe').replace(/[’']/g,' ').trim()
const unique=a=>[...new Set(a)], stamp=t=>{let d=new Date(t);return [d.getFullYear(),... [d.getMonth()+1,d.getDate()].map(x=>('0'+x).slice(-2))].join('-')}
function shuffle(a,r=Math.random){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const correct=(q,p)=>p.length===q.key.length&&q.key.every(id=>p.includes(id))
const median=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?(a[(a.length-1)>>1]+a[a.length>>1])/2:0}
const ms=(p,n)=>Math.round(p.intervals[Math.min(p.intervals.length-1,Math.max(0,n-1))]*day*p.pace)
const defaults=()=>({format:'atelier-civique-qcm/4',study:{visited:[]},cards:[],prefs:{method:'qcm',skin:'auto',text:100,motion:true,think:false,minutes:5,days:[1,2,3,4,5,6,0],date:'',pace:1,master:3,span:7,intervals:[1,3,7,14,30,60],diagnosed:false,config:{}},sessions:[],fav:[],personal:[],notes:{},reads:[]})
function blank(){return {recall:0,recallOK:0,choice:0,choiceOK:0,independent:0,shown:0,done:0,ok:0,n:0,wrong:0,fix:0,miss:0,due:0,last:0,first:0,lastDay:'',credit:0,seen:new Set(),passed:new Set(),lapses:0}}
function mastered(r,p,n){return r.n>=p.master&&r.credit-r.first>=p.span*day&&(n<2||r.passed.size>=2)}
const review=r=>r.miss>0&&r.fix<2
function status(r,p,n,t){
 if(r.cardWeak)return 'Fragile'
 if(!r.shown)return 'Jamais vue'
 if(r.unfinished)return 'À terminer'
 if(r.lost||mastered(r,p,n)&&r.due<=t)return 'À réactiver'
 if(r.doubt||review(r)||!r.n)return 'Fragile'
 return mastered(r,p,n)?'Maîtrisée':'En consolidation'
}
// A displayed question, a reading and a completed answer are separate exposures.
function credit(r,e,p,n,write=false){
 const t=e.done, was=mastered(r,p,n)
 if(e.method==='free'){r.recall++;r.recallOK+=+(e.ok&&!e.self);if(!e.ok)r.independent=0}
 else{r.choice++;r.choiceOK+=+e.ok}
 r.done++;r.unfinished=false;r.ok+=+e.ok;r.doubt=!!e.doubt
 let reason,due
 if(!e.ok){
  r.independent=0;r.wrong++;r.lapses+=+was;r.lost=was||r.lost;r.miss=t;r.fix=0;r.n=r.first=r.credit=0;r.passed.clear()
  due=t+day;reason='Erreur · nouveau contrôle dans 24 h'
 }else if(e.v===1){
  due=r.due||t+day;reason='Réponse V1 · souvenir à confirmer'
 }else if(e.doubt){
  due=Math.min(r.due>t?r.due:Infinity,t+day/2);reason='Hésitation · contrôle rapproché'
 }else if((r.miss&&t-r.miss<day)||(review(r)&&r.fix&&t-r.fixedAt<day)||r.lastDay===stamp(t)||(r.read&&t-r.read<day)||r.due>t){
  due=Math.max(r.due||t+day,r.read?r.read+day:0,r.miss?r.miss+day:0)
  reason='Réussite anticipée · contrôle différé maintenu'
 }else{
  if(review(r)){r.fix++;r.fixedAt=t}
  if(e.method==='free'&&!e.self)r.independent++
  r.n++;r.first ||=t;r.credit=t;r.lastDay=stamp(t);r.passed.add(e.id)
  if(!review(r))r.lost=false
  due=t+Math.max(review(r)?day:0,ms(p,r.n));reason='Réussite nette · palier '+r.n
 }
 // Les dates archivées survivent à un changement de cadence.
 if(write){e.due=due;e.why=reason}
 r.due=e.due||due;r.why=e.why||reason
}
function stats(D,db,now=Date.now()){
 let by=new Map(db.map(q=>[q.id,q])),questions={},concepts={},sizes={},events=[],days={},mistakes={},timeline=[],lastTheme={}
 for(let q of db){questions[q.id]=blank();concepts[q.c] ||=blank();if(!q.archived&&!q.hold)sizes[q.c]=(sizes[q.c]||0)+1}
 for(let r of D.reads)timeline.push({time:r.at,read:r.id})
 for(let s of D.sessions)for(let e of s.events)timeline.push({time:e.at,e,s})
 timeline.sort((a,b)=>a.time-b.time)
 for(let {read,time,e,s} of timeline){
  let q=by.get(read||e.id);if(!q)continue
  let c=concepts[q.c],r=questions[q.id]
  if(read){c.last=c.read=time;continue}
  let f={q,e,s,delay:c.last?time-c.last:0,first:!r.done,variant:c.done>0&&!c.seen.has(q.id),prior:mastered(c,D.prefs,sizes[q.c])}
  for(let x of [r,c]){x.shown++;x.seen.add(q.id);x.unfinished=!e.done;x.last=e.done||time}
  lastTheme[q.t]=time
  if(e.done){
   days[stamp(e.done)]=(days[stamp(e.done)]||0)+1
   events.push(f)
   for(let id of e.extra||[]){const key=q.id+'-'+e.v+'-'+id;(mistakes[key] ||= []).push(f)}
   credit(c,e,D.prefs,sizes[q.c])
   credit(r,e,D.prefs,1)
  }
 }
 for(let a of D.cards||[]){
  let r=questions[a.id];if(!r)continue
  if(!r.flash||r.flash.at<=a.at)r.flash=a
  r.repetitions=(r.repetitions||0)+1
 }
 for(let q of db){
  let r=questions[q.id],a=r.flash,f=concepts[q.c];if(!a||q.archived)continue
  if(a.level<2&&a.at>=(f.credit||0))f.cardWeak=true
  if(a.due<=now&&a.at>=(f.credit||0)&&(!f.due||a.due<f.due))f.due=a.due
 }
 for(let [k,r] of Object.entries(concepts)){r.state=status(r,D.prefs,sizes[k],now);r.overdue=!!r.due&&r.due<=now}
 return {questions,concepts,events,days,mistakes,sizes,lastTheme,by}
}
function origin(q){return q.kind==='E'?(q.form==='E'?'E':'F'):q.kind==='L'?'L':q.kind==='P'?'P':'A'}
function filter(db,st,c,D){
 return db.filter(q=>{
  const r=st.questions[q.id],f=st.concepts[q.c]
  if(q.hold||q.archived||c.ids&&!c.ids.includes(q.id))return false
  if(c.diag&&q.kind==='P')return false
  if(c.fav&&!D.fav.includes(q.id)||c.level&&q.level!==+c.level||c.themes?.length&&!c.themes.includes(q.t)||c.subs?.length&&!c.subs.includes(q.s))return false
  if(c.origin&&c.origin!==origin(q)&&!(c.origin==='O'&&q.kind==='E'))return false
  if(c.term&&!plain([q.q,q.s,q.t,q.id,q.title,q.free?.prompt,q.free?.answer,q.d,q.a,...(q.explain||[]),D.notes[q.id]].join(' ')).includes(plain(c.term)))return false
  if(c.mode==='new'&&r.shown)return false
  if(c.weak&&!['Fragile','À réactiver'].includes(f.state))return false
  if(c.onlyMiss&&!review(f))return false
  if(c.mode==='errors'&&!c.weak&&!(f.cardWeak||review(f)||f.doubt||f.lost||f.overdue))return false
  if(c.mode==='errors'&&!c.early&&!f.overdue)return false
  if(c.state==='pending'&&!r.unfinished||c.state==='late'&&!f.overdue||c.state==='bad'&&!review(f)||c.state==='weak'&&!['Fragile','À réactiver'].includes(f.state))return false
  return true
 })
}
const compare=(a,b)=>{for(let i=0;i<a.length;i++){if(a[i]!=b[i])return a[i]-b[i]}return 0}
function plan(pool,st,D,c,rand=Math.random,now=Date.now()){
 const prev=new Set(c.target?[]:(D.sessions.at(-1)?.events||[]).map(e=>e.id))
 const oldC=new Set([...prev].map(id=>st.by.get(id)?.c))
 let cand=pool.map(q=>({q,r:st.questions[q.id],f:st.concepts[q.c],tie:rand(),old:+prev.has(q.id)}))
 let left=cand.filter(x=>!x.old).length,count=Math.min(c.count,cand.length),overlap=Math.max(0,count-left)
 let out=[],reasons={},used=new Map(),themes={},apps={},last='',budgets=[left,overlap]
 let slots=c.urgent?['due','due','keep','due','fresh']:['due','fresh','due','keep','due','fresh','due','keep','fresh','due']
 let possible=unique(pool.map(q=>q.t)),parity=new Map(possible.map((t,i)=>[t,i%2]))
 while(out.length<count){
  let best=null,idx=-1,k=out.length,slot=slots[k%slots.length]
  for(let j=0;j<cand.length;j++){
   let {q,r,f,tie,old}=cand[j];if(!budgets[old])continue
   let times=themes[q.t]||0
   let due=f.overdue||f.unfinished,weak=review(f)||f.cardWeak||f.doubt||f.lost
   let group=due?'due':!f.shown&&!f.cardWeak?'fresh':'keep'
   let smart=c.mode==='smart'||c.mode==='errors',tier=slot===group?0:due?1:!f.shown?2:weak?3:4
   // Priorité aux thèmes qui n'ont aucun autre moyen d'entrer dans le test.
   let rank=[c.mode==='exam'||c.diag?times:0,c.diag?+((times%2===parity.get(q.t))!==!!q.app):0,
     +(last===q.c),+(used.has(q.c)),smart?tier:0,smart&&group!=='fresh'?+!weak:0,smart&&c.method==='free'?+(f.independent>0):0,+(oldC.has(q.c)),times,
     smart&&due?+!weak:0,smart&&group==='keep'?+!weak:0,
     used.get(q.c)??-1,+(r.shown>0),f.due||0,f.last||0,r.last||0,st.lastTheme[q.t]||0,old,tie]
   if(!best||compare(rank,best)<0){best=rank;idx=j}
  }
  let {q,r,f,old}=cand.splice(idx,1)[0];budgets[old]--
  themes[q.t]=(themes[q.t]||0)+1
  if(q.app)apps[q.t]=(apps[q.t]||0)+1
  used.set(q.c,k);last=q.c;out.push(q.id)
  reasons[q.id]=[c.target?'Révision ciblée':r.unfinished?'À terminer':review(f)?'Erreur à revoir':f.doubt?'Doute signalé':f.overdue?'Rappel arrivé à échéance':!f.shown?'Nouvelle notion':!r.shown?'Autre situation':'Entretien du souvenir',old?'retour nécessaire sur cette sélection':'',f.due>now&&f.shown?'rappel anticipé':''].filter(Boolean).join(' · ')
 }
 // Échange dans la même strate pour inclure un thème rare sans accroître le recoupement.
 if(c.mode==='exam'&&count>=possible.length)for(let t of possible.filter(t=>!themes[t])){
  const replacement=cand.find(({q,old})=>q.t===t&&out.some(id=>+prev.has(id)===old&&themes[st.by.get(id).t]>1))
  if(replacement){let i=out.findIndex(id=>+prev.has(id)===replacement.old&&themes[st.by.get(id).t]>1)
   themes[st.by.get(out[i]).t]--;out[i]=replacement.q.id;themes[t]=1;reasons[out[i]]='Diversité des thèmes'}
 }
 return {ids:out,overlap,reasons}
}
function present(s,q,think,time=Date.now(),random=Math.random){
 let e={...(s.method==='free'?{method:'free',text:''}:{}),uid:s.uid+'-'+s.events.length,id:q.id,v:q.v,order:shuffle(codes,random),pick:[],at:time,spent:0,done:0,doubt:false,visible:!think||s.mode==='exam'}
 s.events.push(e);return e
}
function validate(e,q,st,p,t){
 if(e.done||!(e.method==='free'?e.skip||e.text?.trim():e.pick.length))return false
 e.done=t
 if(e.method==='free')Oral.assess(e,q)
 else{e.ok=correct(q,e.pick);e.extra=e.pick.filter(i=>!q.key.includes(i));e.missing=q.key.filter(i=>!e.pick.includes(i))}
 let c=st.concepts[q.c]
 credit(c,e,p,st.sizes[q.c],true);return true
}
function result(s,by){
 let groups={},ok=0,total=0,answered=0
 s.plan.forEach((id,i)=>{let e=s.events[i];if(!e?.done&&s.mode!=='exam'&&!s.timed)return
 let g=groups[by.get(id).t]||={ok:0,total:0};g.total++;total++;if(e?.done){answered++;if(e.ok){g.ok++;ok++}}})
 return {ok,total,groups,answered}
}
function estimate(st,pool,min,method='qcm'){
 const time=q=>q.app?'cas':q.key.length>1?'multi':'simple'
 let med={},init=method==='free'?{simple:42,multi:60,cas:66}:{simple:30,multi:45,cas:48}
 for(let k in init)med[k]=median(st.events.filter(x=>(x.e.method||'qcm')===method&&time(x.q)===k&&x.e.spent>0).map(x=>Math.max(5,Math.min(240,x.e.spent/1000))))||init[k]
 const seconds=pool.reduce((a,q)=>a+med[time(q)],0)/Math.max(1,pool.length)||30
 return {count:Math.max(1,Math.floor(min*60/seconds)),seconds}
}
function cardDelay(r,level,p,now=Date.now()){
 let old=r?.flash,stage=old?.stage||0
 let step=level===0?0:level===1?Math.max(0,stage-1):Math.min(5,stage+(level===3?2:1))
 if(old&&old.due>now&&level>=2)step=Math.min(step,Math.max(1,stage))
 let dt=level===0?10*60000:level===1?Math.min(day,ms(p,Math.max(1,step))/2):ms(p,step)
 return {at:now,level,stage:step,due:now+dt}
}
return {cardDelay,day,codes,modes,plain,unique,stamp,shuffle,correct,median,ms,defaults,mastered,review,status,credit,stats,origin,filter,plan,present,validate,result,estimate}
})()
if(typeof module!=='undefined')module.exports=AC

const paths={endless:"M12 12C9 9 8 7 5.5 7A5 5 0 0 0 5.5 17C10 17 14 7 18.5 7A5 5 0 0 1 18.5 17C16 17 14 14 12 12",
 book:'M12 6C9 3.8 5 3.2 2 4.7V19C5 17.8 9 18.4 12 20.3 15 18.4 19 17.8 22 19V4.7C19 3.2 15 3.8 12 6V20M15.5 9.2l3-.65M15.5 12.6l3-.65',
 home:'M2.4 12h2M4.6 5.2 6 6.6M12 2v2M19.4 5.2 18 6.6M19.6 12h2M6.4 14a5.7 5.7 0 1 1 11.2 0M2.5 16.2h19M7 20h10',
 play:'M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM10 8.8v6.4l5.5-3.2zM8 2h8',
 chart:'M5 20a1.7 1.7 0 0 1-1.7-1.7v-4.6a1.7 1.7 0 1 1 3.4 0v4.6A1.7 1.7 0 0 1 5 20ZM12 20a1.7 1.7 0 0 1-1.7-1.7V9.7a1.7 1.7 0 1 1 3.4 0v8.6A1.7 1.7 0 0 1 12 20ZM19 20a1.7 1.7 0 0 1-1.7-1.7V5.7a1.7 1.7 0 1 1 3.4 0v12.6A1.7 1.7 0 0 1 19 20Z',
 cards:'m5 7 11 2a2 2 0 0 1 1.6 2.4L16 20a2 2 0 0 1-2.4 1.5l-10-2A2 2 0 0 1 2 17.1L3.5 9Q3.8 7 5 7zM7 4l10-2a2 2 0 0 1 2.5 1.6L22 14l-2 .5',
 pen:'M4 20l5-1 12-12-4-4L5 15zM14 6l4 4',gear:'M4 7h10m4 0h3m-17 10h3m4 0h10M18 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 exam:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M10 2h4M12 2v4M18 8l2-2M12 14l3-4',
 topic:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 errors:'M3 10a9 9 0 1 1 1 7M3 4v6h6M12 8v5l3 2',
 new:'M12 3v18M3 12h18M6 6l12 12M6 18 18 6',
 smart:'M3 14q7 0 9-10 1 9 9 10-7 0-9 8-2-8-9-8zM18 2v5M15.5 4.5h5',
 pin:'M19 10q0 5-7 12-7-7-7-12a7 7 0 1 1 14 0M14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 flag:'M6 21V4Q9 2 13 4T21 4V14Q17 16 13 14T6 14',
 star:'m12 2 3 6.5 7 .9-5.2 5 1.4 7-6.2-3.5-6.2 3.5 1.4-7-5.2-5 7-.9z',
 arrow:'M4 12H20M14 6l6 6-6 6',back:'M20 12H4M10 6l-6 6 6 6',right:'M9 5l7 7-7 7',
 ok:'M4 12l5 5 11-11',no:'M6 6l12 12M18 6 6 18',plus:'M4 12h16M12 4v16',dots:'M5 12h.2M12 12h.2M19 12h.2',
 doc:'M6 2h8l5 5v15H5V2zM13 2v6h6M9 12h6M9 16h6',
 target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 12l8-8',
 cal:'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4M7 14h2M12 14h2M7 17h2',
 lamp:'M9 18c0-4-4-5-4-9a7 7 0 0 1 14 0c0 4-4 5-4 9zM10 22h4M12 18v-6l-2-2m2 2 2-2',
 save:'M12 3v12M7 10l5 5 5-5M4 15v6h16v-6',cloud:'M8 18H6a4 4 0 0 1 0-8A6 6 0 0 1 18 9a5 5 0 0 1 0 10h-2M9 16l3 3 4-5'}
function icon(k,filled=false){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path '+(filled?'fill="currentColor"':'')+' d="'+paths[k]+'"/></svg>'}
const motif={'Valeurs républicaines':1,'Institutions':2,'Droits et devoirs':3,'Europe':4,'Histoire':5,'Géographie':6,'Culture':7,'Vie quotidienne':8}
const art=(id,cls='vignette')=>'<img alt="" aria-hidden="true" width="418" height="418" class="'+cls+'" src="'+IMAGES[id]+'">'
const logo=()=>'<img alt="" width="40" height="40" class="logo" src="'+IMAGES[9]+'">'

'use strict'
const {modes,day,stamp,plain,unique,median}=AC, $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const themes=unique(BANK.map(q=>q.t)), levels=['Tous les niveaux','Essentiel','Intermédiaire','Approfondi'],origins={E:'Questions directes',F:'Questions contextualisées',A:'Approfondissements',L:'Repères complémentaires',P:'Mes questions'}
const tabs=[['home','Aujourd’hui'],['play','S’entraîner'],['book','Réviser'],['chart','Progrès']]
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const btn=(a,l,c='',v='',attrs='')=>'<button type="button" class="'+c+'" data-a="'+a+'" data-v="'+esc(v)+'" '+attrs+'>'+l+'</button>'
const ib=(a,k,l,v='',on=false)=>btn(a,icon(k,on),'round'+(on?' ink':''),v,'aria-label="'+esc(l)+'"'+(a==='fav'?' aria-pressed="'+on+'"':''))
const item=(a,k,l,d='',v='',tone='')=>btn(a,(k?'<span class="tile '+tone+'">'+icon(k)+'</span>':'')+'<span class="grow">'+esc(l)+(d?'<small>'+esc(d)+'</small>':'')+'</span>'+icon('right'),'item',v)
const options=(ls,current)=>ls.map(x=>{let [v,l]=Array.isArray(x)?x:[x,x];return '<option value="'+esc(v)+'" '+(String(current)===String(v)?'selected':'')+'>'+esc(l)+'</option>'}).join('')
const select=(id,l,ls,x)=>'<label>'+l+'<select id="'+id+'">'+options(ls,x)+'</select></label>'
const check=(id,l,on=false,data='')=>'<label class="doubt"><input type="checkbox" id="'+id+'" '+(on?'checked':'')+' '+data+'>'+esc(l)+'</label>'
const plural=(n,w,s='s')=>n+' '+w+(n>1?s:''),nq=n=>plural(n,'question'),pct=(n,d)=>d?Math.round(n/d*100)+' %':'—'
const meter=(n,d)=>'<span class="meter" aria-hidden="true"><i style="width:'+Math.min(100,n/Math.max(1,d)*100)+'%"></i></span>'
const date=(t,time=false)=>new Date(t).toLocaleString('fr-FR',{day:'numeric',month:'short',year:'numeric',...(time?{hour:'2-digit',minute:'2-digit'}:{})})
const idgen=()=>Date.now()+'-'+Math.random().toString(36).slice(2)
const active=()=>D.sessions.at(-1)?.end===0?D.sessions.at(-1):null,exam=()=>active()?.mode==='exam',evt=()=>active()?.events.at(-1)
const defLib=()=>({scope:'all',themes:[],subs:[],term:'',page:0,sort:'default',state:'',origin:'',fav:false,level:0})
let D=AC.defaults(),db,by,st,legacy=new Map(OLD.map(q=>[q.id,q])),page='home',current='',lib=defLib(),range=0,replay='',from='home',returnID='',pauseTime=0,lastAction=-1000
let scrolls={},modalReturn=null,modalStack=[],capture=null,toastID,config,preview,filterList=[],targeted=[],dirty=false,notice='',docPage={},zoom=1,fac=false
let homeMinutes,focusTheme=[],dayView=stamp(Date.now())
const qOf=e=>e.v===1?(legacy.get(e.id)||by.get(e.id)):by.get(e.id)
const update=()=>{db=[...BANK,...D.personal];by=new Map(db.map(q=>[q.id,q]));st=AC.stats(D,db)}
function appearance(){
 skin(D.prefs.skin);try{localStorage.setItem('ac2-theme',D.prefs.skin)}catch{}
 root.style.fontSize=D.prefs.text+'%';root.classList.toggle('large',D.prefs.text>=130||getComputedStyle(root).fontSize.replace('px','')>21);root.classList.toggle('still',!D.prefs.motion)
}
systemTheme.addEventListener('change',()=>skin(D.prefs.skin))
function toast(msg){$('#toast').textContent=msg;clearTimeout(toastID);toastID=setTimeout(()=>$('#toast').textContent='',2900)}
function head(title,back=false){return '<div class="row">'+(back?btn('back',icon('back')+'Retour','link'):'<span class="brand">'+logo()+'Atelier civique</span>')+(page==='settings'?'':ib('settings','gear','Réglages'))+'</div><h1 tabindex="-1">'+esc(title)+(page==='home'?'<span class="dot" aria-hidden="true">.</span>':'')+'</h1>'}
const nav=()=>'<nav class="tabbar" aria-label="Navigation principale"><div class="tabs">'+tabs.map(([k,l])=>btn('go',icon(k)+l,'',k,page===k?'aria-current="page"':'')).join('')+'</div></nav>'
function panel(title,body,sub=false){
 let el=$('#sheet')
 rememberScroll();const wasOpen=el.open
 if(!el.open){logTime();modalReturn=document.activeElement;el.showModal();history.pushState({panel:true},'')}
 else if(sub)modalStack.push({nodes:[...el.childNodes],y:el.scrollTop,focus:document.activeElement})
 el.innerHTML='<header class="sheethead row"><h2 id="sheetTitle" tabindex="-1">'+esc(title)+'</h2>'+ib('close',modalStack.length?'back':'no',modalStack.length?'Retour':'Fermer')+'</header><div class="sheetbody">'+body+'</div>'
 stageSheet(wasOpen,sub);el.scrollTop=0;$('#sheetTitle').focus({preventScroll:true});pauseTime=0
}
function closeSheet(full=false,pop=false){
 let el=$('#sheet');if(!el.open)return
 rememberScroll();let studied=!!el.querySelector('.cardDesk,[data-a=finishDeck],.course')||readingChanged
 if(modalStack.length&&!full){let m=modalStack.pop();el.replaceChildren(...m.nodes);el.scrollTop=m.y;restoreLayer();m.focus?.focus({preventScroll:true});return}
 readingChanged=false;modalStack=[];el.close();el.replaceChildren();if(modalReturn?.isConnected)modalReturn.focus({preventScroll:true})
 if(!pop&&history.state?.panel)history.replaceState({page,id:current},'')
 if(studied&&!full&&['home','book','chart','catalogue'].includes(page)){
  let a=modalReturn?.dataset?.a,v=modalReturn?.dataset?.v
  update();render(scrollY);all('[data-a]').find(b=>b.dataset.a===a&&b.dataset.v===v)?.focus({preventScroll:true})
 }
 restartTime()
}
$('#sheet').oncancel=e=>{e.preventDefault();closeSheet()}
function go(p,id='',back=false){
 if(active()?.deadline&&p!=='quiz')p='quiz'
 logTime();closeSheet(true)
 scrolls[page]=scrollY;if(page!==p&&!back){if(p==='settings')returnID=current;from=page;history.pushState({page:p,id},'')}
 page=p;current=id;render(back||tabs.some(x=>x[0]===p)?scrolls[p]||0:0)
}
window.onpopstate=e=>{
 if($('#sheet').open){if(modalStack.length){closeSheet();history.pushState({panel:true},'')}else closeSheet(false,true);return}
 let t=e.state?.page||'home'
 if(active()?.deadline){if(expired())return;exitQuiz();return}
 if(page==='quiz'){go('home','',true);return}
 if(t==='quiz'&&!active()||t==='result'&&!D.sessions.some(s=>s.uid===e.state?.id&&s.end))t='home'
 go(t,e.state?.id||'',true)
}
function render(y=0){
 let previous=$('.shelf')?.scrollLeft||0,el=$('#app'),prior=el.dataset.view,oldMeter=$('.quiztop .meter i')?.style.width;el.dataset.view=page;el.className=page==='quiz'?'play':page==='chart'||page==='analysis'||page==='result'?'wide':''
 let builder={home,quiz:question,result:summary,play:training,book:library,chart:progress,settings:settingsPage,catalogue:catalogue,analysis:analysisPage}[page]||home
 let warn=notice?'<div class="brief row" role="alert">'+esc(notice)+btn('export','Exporter','link')+'</div>':''
 el.innerHTML=warn+builder()+(tabs.some(x=>x[0]===page)?nav():'')
 if(previous&&$('.shelf'))$('.shelf').scrollLeft=previous
 let bar=$('.tabbar');if(bar)moveTab(prior);if(prior!==page&&y===0)el.classList.add('landing');if(page==='quiz'&&oldMeter&&prior==='quiz'){let m=$('.quiztop .meter i');if(m&&m.style.width!==oldMeter){m.style.setProperty('--from',parseFloat(oldMeter)/parseFloat(m.style.width));m.classList.add('advance')}}if(bar)root.style.setProperty('--bar',bar.offsetHeight+'px')
 if(page==='quiz'){ticker();restartTime();document.querySelector('.question')?.focus({preventScroll:true})}
 else pauseTime=0
 scrollTo(0,y);motionPage(prior);offlineUI()
}
function reason(q){
 const r=st.concepts[q.c];return AC.review(r)?'Erreur à vérifier':r.unfinished?'Réponse à terminer':r.doubt?'Doute à lever':r.overdue?'Rappel prévu':'À découvrir'
}
const national=()=>db.filter(q=>!q.archived&&!q.hold&&q.kind!=='P')
const remaining=()=>D.prefs.date?Math.round((Date.parse(D.prefs.date)-Date.parse(stamp(Date.now())))/day):Infinity
function autoConfig(){
 let days=remaining(),minutes=homeMinutes||D.prefs.minutes
 if(days>=0&&days<=1)minutes=Math.min(minutes,3)
 let c={mode:'smart',method:D.prefs.method,themes:focusTheme,minutes,urgent:days>=0&&days<=7},pool=AC.filter(db,st,c,D)
 let {count,seconds}=AC.estimate(st,pool,minutes,D.prefs.method)
 return {...c,count:Math.min(count,pool.length),seconds}
}
function week(){
 let today=new Date(),start=new Date();start.setDate(today.getDate()-(today.getDay()+6)%7)
 let n=0,html='',q=0,cards=0;let cardDays={}
 for(let a of D.cards)cardDays[stamp(a.at)]=(cardDays[stamp(a.at)]||0)+1
 for(let i=0;i<7;i++){
  let t=stamp(start),k=cardDays[t]||0,v=st.days[t]||0;n+=+!!(v+k);q+=v;cards+=k
  html+='<span class="'+(t===stamp(today)?'today ':'')+(v+k?'hit':'')+'" aria-label="'+date(start)+' · ' +nq(v)+' · '+plural(k,'carte')+'"><span>'+['Lu','Ma','Me','Je','Ve','Sa','Di'][i]+'</span><b>'+(v+k?icon('ok'):start.getDate())+'</b></span>';start.setDate(start.getDate()+1)
 }
 return '<div class="row"><h2>Cette semaine</h2>'+btn('go','Mes progrès '+icon('right'),'link small','chart')+'</div><div class="box"><div class="week">'+html+'</div><small class="top">'+(n?plural(n,'jour')+' de pratique'+(q?' · '+nq(q):'')+(cards?' · '+plural(cards,'carte'):''):'Ta première réponse marquera ta journée.')+'</small></div>'
}
function home(){
 let s=active(),a=autoConfig(),pool=national(),due=unique(pool.filter(q=>st.concepts[q.c].overdue).map(q=>q.c)),weak=unique(pool.filter(q=>['Fragile','À réactiver'].includes(st.concepts[q.c].state)||AC.review(st.concepts[q.c])||st.concepts[q.c].doubt).map(q=>q.c)),fresh=pool.filter(q=>!st.questions[q.id].shown),days=remaining()
 let n=s?s.plan.length-s.events.length+(evt().done?0:1):a.count,mins=Math.max(1,Math.round(a.seconds*n/60))
 let text=s?s.mode==='endless'?'Question '+s.events.length+' · arrête-toi quand tu veux.':modes[s.mode]+' · question '+s.events.length+' sur '+s.plan.length:due.length?plural(due.length,'notion')+' à revoir, puis de nouveaux cas.':focusTheme.length?focusTheme.join(' · '):st.events.length?fresh.length?'Découvre de nouvelles notions entre deux rappels.':'Entretiens tes acquis avec des cas variés.':n>=8?'Un premier tour des huit thèmes, à ton rythme.':'Une courte séance pour découvrir les premiers thèmes.'
 let hero=cover(s,n,mins,text)
 let dayplan=''
 if(days>=0&&days<3650){
  let available=0,d=new Date()
  for(let i=0;i<days;i++){if(D.prefs.days.includes(d.getDay()))available++;d.setDate(d.getDate()+1)}
  dayplan='<p class="brief">Entretien '+(days?'dans '+plural(days,'jour'):'aujourd’hui')+' · '+plural(available,'jour')+' de travail prévu'+(available>1?'s':'')+'. '+(days<2?'Séance courte de rappel.':available*a.count<fresh.length+due.length?'Ton temps permet surtout de couvrir les priorités.':days<=7?'Priorité aux points fragiles.':'Continue à alterner découvertes et rappels.')+'</p>'
 }
 return head('Aujourd’hui')+'<div class="spread"><div>'+hero+dayplan+(s?'':'<div class="quick grid">'+btn('diag',icon('target')+icon('right')+'<strong>Diagnostic</strong>','quickcard')+btn('instantEndless',icon('endless')+icon('right')+'<strong>Sans limite</strong>','quickcard')+'</div>')+'</div><div class="agenda">'+homeLearn()+(st.events.length||D.cards.length?week():'')+'</div></div>'
}
function start(c){
 if(active()){panel('Séance en cours','<p>Termine ta séance pour en démarrer une autre.</p>'+btn('resume','Reprendre','primary')+btn('finish','Terminer la séance','link'),true);return}
 if(!c.count||c.count<1)return
 c.method=D.prefs.method;update();const pool=AC.filter(db,st,c,D),{ids,overlap,reasons}=AC.plan(pool,st,D,c)
 if(!ids.length){toast('Élargis ta sélection pour trouver des questions.');return}
 const now=Date.now(),s={uid:idgen(),method:c.method,start:now,end:0,mode:c.mode,plan:ids,events:[],reasons,overlap,timed:!!c.timed,deadline:c.mode==='exam'||c.timed?now+60000*c.minutes:0,reason:'',target:!!c.target,diag:!!c.diag,diagCount:c.diag?ids.length:0,...(c.mode==='endless'?{eligible:pool.map(q=>q.id),round:0}:{})}
 D.sessions.push(s);D.prefs.diagnosed=true
 AC.present(s,by.get(ids[0]),D.prefs.think);save(s);go('quiz')
 if(ids.length<c.count)toast(nq(ids.length)+' disponibles sans doublon.')
}
function clockLabel(ms){let n=Math.max(0,Math.ceil(ms/1000));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
function expired(){
 if(active()?.deadline&&Date.now()>=active().deadline){finish('expired');return true}
 return false
}
function ticker(){
 if(expired())return
 if(active()?.deadline&&$('#clock'))$('#clock').textContent=clockLabel(active().deadline-Date.now())
 if(dayView!==stamp(Date.now())&&page==='home'&&!$('#sheet').open){dayView=stamp(Date.now());update();render(scrollY)}
}
function restartTime(){pauseTime=page==='quiz'&&evt()&&!evt().done&&!document.hidden&&!$('#sheet').open?performance.now():0}
function logTime(){if(pauseTime&&evt()&&!evt().done)evt().spent+=Math.max(0,Math.round(performance.now()-pauseTime));pauseTime=0}
function exitQuiz(){
 if(active()?.deadline){panel('Terminer le test ?', '<p>Le chronomètre continue. Les questions restantes ne rapporteront aucun point.</p>'+btn('close','Continuer le test','primary')+btn('stop','Terminer et voir mon bilan','danger top'));return}
 logTime();if(active()){active().y=scrollY;save(active())}update();go('home')
}
function finish(why){
 let s=active();if(!s)return;logTime();s.end=Date.now();s.reason=why;save(s);update();replay='';go('result',s.uid);checkUpdate()
}
function next(){
 let s=active();if(!s||!evt().done||expired())return
 if(s.mode==='endless'&&s.events.length===s.plan.length){extendEndless(s)}else if(s.events.length===s.plan.length){finish('complete');return}
 AC.present(s,by.get(s.plan[s.events.length]),D.prefs.think);s.y=0;save(s);render()
}
function submit(skip=false){
 if(expired()||!active()||evt().done||(!skip&&!(evt().method==='free'?evt().text?.trim():evt().pick.length)))return
 logTime();let s=active(),e=evt(),q=qOf(e),t=Date.now()
 if(s.deadline&&t>=s.deadline)return finish('expired')
 if(skip){e.skip=true;e.text=''}
 if(!AC.validate(e,q,st,D.prefs,t))return
 lastAction=performance.now();s.y=0
 if(exam()){next();if(exam())toast('Réponse enregistrée');return}
 save(s);render();$('#verdict')?.focus({preventScroll:true})
}
function favButton(q){return ib('fav','star',D.fav.includes(q.id)?'Retirer des favoris':'Ajouter aux favoris',q.id,D.fav.includes(q.id))}
function question(){
 let s=active(),e=evt(),q=qOf(e),multi=q.key.length>1,marked=e.done&&!exam()
 let header='<div class="quiztop"><div class="row">'+ib('exit','no',exam()?'Quitter le test':'Mettre en pause')+'<strong>Question '+s.events.length+(s.mode==='endless'?' · ∞':' sur '+s.plan.length)+'</strong>'+(s.deadline?'<span id="clock" aria-live="off">'+clockLabel(s.deadline-Date.now())+'</span>':favButton(q))+'</div>'+(s.mode==='endless'?'<div class="endlessline"></div>':meter(s.events.length,s.plan.length))+'</div>'
 let prompt='<div class="eyebrow">'+esc(q.t)+'</div><h1 tabindex="-1" class="question" id="stem">'+esc(q.q)+'</h1>'
 if(marked)return header+'<div class="enter">'+feedback(q,e,true)+'</div><footer class="controls">'+(s.mode==='endless'?btn('finish','Terminer et voir mon bilan','link end'):'' )+btn('next',(s.mode!=='endless'&&s.events.length===s.plan.length?'Voir mon bilan':'Question suivante')+icon('arrow'),'primary')+'</footer>'
 if(e.method==='free')return freeQuestion(s,q,e,header)
 let name=multi?'Plusieurs réponses attendues':'Réponse unique'
 let choices='<fieldset class="choices" aria-labelledby="stem"><legend class="sr">'+name+'</legend>'+e.order.map((id,i)=>'<label class="choice"><input name="pick" '+(e.pick.includes(id)?'checked':'')+' type="'+(multi?'checkbox':'radio')+'" value="'+i+'"><span>'+esc(q.choices[AC.codes.indexOf(id)])+'</span></label>').join('')+'</fieldset>'
 let explanation=exam()?'':'<p class="small">'+esc(s.reasons?.[e.id]||'Séance importée')+(s.mode==='topic'&&s.events.length>1?' · '+s.events.filter(x=>x.ok).length+' / '+(s.events.length-1)+' réussies':'')+'</p>'
 return header+'<div class="enter">'+prompt+'<p class="small" id="instruction"><b>'+name+'</b></p>'+(e.visible?choices:'<div class="box center gap">Prends un instant pour retrouver la réponse de mémoire.</div>')+explanation+'</div><footer class="controls">'+(e.visible?'<div class="row">'+(exam()?'':check('doubt','J’hésite',e.doubt))+'<span class="sub" id="picked" aria-live="polite">'+(multi?plural(e.pick.length,'choix','')+' sur 4':'')+'</span></div>'+btn('validate','Valider ma réponse','primary','',e.pick.length?'':'disabled'):btn('reveal','Voir les propositions','primary'))+'</footer>'
}
const note=q=>'<label>Ma note privée<textarea data-note="'+esc(q.id)+'" maxlength="1800" placeholder="Un repère à retenir…">'+esc(D.notes[q.id])+'</textarea></label>'
const multiAnswer=q=>q.key.length>1
function feedback(q,e,live=false){
 if(e.method==='free')return freeFeedback(q,e,live)
 let miss=q.key.filter(k=>!e.pick.includes(k)),fail=e.pick.filter(k=>!q.key.includes(k)),tone=e.ok?'mint':fail.length?'pink':'cream'
 let verdict=e.ok?e.doubt?'Bonne réponse · doute signalé':'Bonne réponse':fail.length?'Réponse incorrecte':'Réponse incomplète'
 let cards=e.order.map(id=>{
  let i=AC.codes.indexOf(id),selected=e.pick.includes(id),ok=q.key.includes(id),label=ok?selected?'Bien choisi':multiAnswer(q)?'À sélectionner aussi':'Réponse attendue':selected?'Choix incorrect':''
  return '<div class="choice mark '+(ok?selected?'yes':'missed':selected?'no':'')+'">'+(label?icon(ok?selected?'ok':'plus':'no'):'')+'<span>'+(label?'<small>'+label+'</small>':'')+esc(q.choices[i])+'</span></div>'
 }).join('')
 let explain=fail.length?q.explain?.[AC.codes.indexOf(fail[0])]:miss.length?q.explain?.[AC.codes.indexOf(miss[0])]:q.d
 if(explain===q.a||explain?.endsWith(' '+q.a)||explain===q.a+' '+q.d)explain=q.d
 return '<div class="verdict '+tone+'" '+(live?'id="verdict" role="status" tabindex="-1"':'')+'>'+icon(e.ok?'ok':fail.length?'no':'plus')+verdict+'</div><strong>'+esc(q.q)+'</strong><div class="choices top">'+cards+'</div><p>'+esc(explain||q.d)+'</p><div class="brief gap illustrated">'+(extraArt[q.free?.n]!==undefined||relevantLesson(q)?visualFor(q,'visualHint'):art(motif[q.t]))+'<div class="eyebrow">'+icon('lamp')+'À retenir</div><p>'+esc(q.a)+'</p></div>'+learnLink(q)+'<details class="box"><summary>Comprendre chaque choix</summary>'+choiceNotes(q,e)+'<h3>Explication</h3><p>'+esc(q.d)+'</p>'+note(q)+(e.due?'<p>Rappel du '+date(e.due,true)+'</p><small>'+esc(e.why)+'</small>':'')+'</details>'
}
function summary(){
 let s=D.sessions.find(x=>x.uid===current&&x.end);if(!s)return head('Bilan',true)+btn('go','Aujourd’hui','primary','home')
 let {ok,total,answered,groups}=AC.result(s,by),failed=s.events.filter(e=>e.done&&!e.ok),missed=s.events.filter(e=>!e.done).length
 let focus=unique(s.events.filter(e=>e.done&&(!e.ok||e.doubt)).map(e=>by.get(e.id).c)).slice(0,3)
 let score='<section class="hero resultHero">'+art(1,'view')+'<div class="eyebrow">'+icon('target')+esc(s.diag?'Diagnostic':modes[s.mode])+' · '+methodName(s.method)+'</div><h2 class="score">'+ok+' / '+total+'</h2><b>'+ (total?pct(ok,total)+' de réussite':'Aucune validation')+'</b><p>'+answered+' réponse'+(answered>1?'s':'')+' validée'+(answered>1?'s':'')+'.</p>'+(s.deadline?'<p>'+(s.reason==='expired'?'Temps écoulé. ':'')+missed+' sans validation · '+(s.plan.length-s.events.length)+' jamais affichée(s).</p>':'')+'</section>'
 let takeaway=s.events.find(e=>e.done&&(!e.ok||e.doubt))||s.events.find(e=>e.done)
 let more=takeaway?'<h2>À retenir</h2><p>'+esc(qOf(takeaway).a)+'</p>':''
 let priorities=focus.length?'<h2>À reprendre</h2><div class="list">'+focus.map(c=>{let q=by.get(s.events.find(e=>by.get(e.id).c===c).id);return learnLink(q)}).join('')+'</div>':''
 let cta=failed.length?btn('retry','Revoir mes erreurs '+icon('arrow'),'primary gap',s.uid):btn('go','Retour à l’accueil','primary gap','home')
 let details='<details class="box gap"><summary>Par thème</summary><div class="box">'+Object.entries(groups).map(([k,g])=>bar(k,g.ok,g.total)).join('')+'</div></details>'
 let rel='<details class="box summaryList" '+(replay||s.mode==='exam'?'open':'')+'><summary>Relire la séance</summary><div class="segment">'+[['','Tout'],['wrong','Erreurs'],['doubt','Doutes'],['empty','Sans réponse']].map(([k,l])=>btn('review',l,replay===k?'on':'',k)).join('')+'</div><div class="list top">'+(s.plan.map((id,i)=>{
 let e=s.events[i],q=e?qOf(e):by.get(id)
 if(replay==='wrong'&&(!e?.done||e.ok)||replay==='doubt'&&!e?.doubt||replay==='empty'&&e?.done)return ''
 return item(e?.done?'detail':'one',e?.done?e.ok?'ok':'no':'play',s.method==='free'?Oral.grid(q).prompt:q.q,e?.done?(e.grade?gradeTitle(e):e.ok?'Réussie':'Erreur')+(e.doubt?' · hésitation':''):e?'À terminer':'Jamais affichée',e?.done?s.uid+'/'+i:id,e?.done?e.ok?'mint':'pink':'')
 }).join('')||'<p class="box">Aucune réponse dans ce filtre. Essaie « Tout ».</p>')+'</div></details>'
 return head('Mon bilan',true)+'<div class="two"><div>'+score+sessionBreakdown(s)+cta+(s.diag?'<p>Ce diagnostic donne une piste à confirmer, thème par thème.</p>':'')+more+priorities+'</div><div>'+details+rel+'</div></div>'+btn('go','Aujourd’hui','link gap','home')
}
function bar(label,n,total){return '<div class="gap"><div class="row"><span>'+esc(label)+'</span><strong>'+n+' / '+total+'</strong></div>'+meter(n,total)+'</div>'}


const guides={endless:'Enchaîne les questions sans chronomètre. Termine quand tu veux.',exam:'Teste ta mémoire avec un chronomètre. Correction au bilan.',topic:'Choisis tes préférences.',errors:'Revois les erreurs, les doutes et les rappels échus.',new:'Découvre uniquement des énoncés jamais affichés.',smart:'Alterne rappels, nouveautés et consolidation.'}
const format=(opts,a,x)=>'<div class="segment">'+opts.map(([k,l])=>btn(a,esc(l),'',k,'aria-pressed="'+(String(x)===String(k))+'"')).join('')+'</div>'
const shortMinutes=[3,5,10,20].map(v=>[v,v+' min'])
const int=(x,min,max)=>Math.min(max,Math.max(min,parseInt(x)||min))
const pref=(key,label,type='number',attrs='')=>'<label>'+label+'<input id="'+key+'" type="'+type+'" '+attrs+' value="'+esc(D.prefs[key])+'"></label>'

function filters(c,cls=''){
 let subs=unique(db.filter(q=>!q.archived&&(!c.themes?.length||c.themes.includes(q.t))).map(q=>q.s)).sort((a,b)=>a.localeCompare(b,'fr'))
 return '<div class="stack '+cls+'">'+
 '<details><summary>Thèmes · '+(c.themes?.length||'Tous')+'</summary>'+themes.map((x,i)=>check('theme'+i,x,c.themes?.includes(x),'data-theme="'+i+'"')).join('')+'</details><details><summary>Sous-thèmes · '+(c.subs?.length||'Tous')+'</summary>'+subs.map((x,i)=>check('sub'+i,x,c.subs?.includes(x),'data-sub="'+esc(x)+'"')).join('')+'</details>'+select('level','Difficulté',levels.map((x,i)=>[i,x]),c.level||0)+select('origin','Type de question',[['','Tous les types'],['O','Questions de base'],...Object.entries(origins)],c.origin)+check('onlyfav','Mes favoris uniquement',c.fav)+'</div>'
}
function getFilters(c){
 let val=id=>$('#'+id).value
 Object.assign(c,{themes:all('[data-theme]:checked').map(x=>themes[+x.dataset.theme]),subs:all('[data-sub]:checked').map(x=>x.dataset.sub),origin:val('origin'),level:+val('level'),fav:$('#onlyfav').checked})
}
function configure(mode,override=null,adapt=false){
 if(active()){panel('Séance en pause',btn('resume','Reprendre','primary')+btn('finish','Terminer cette séance','link'));return}
 let prior=override||D.prefs.config[mode]||{}
 config={mode,scope:'national',count:mode==='exam'?20:10,minutes:mode==='exam'?20:D.prefs.minutes,themes:[],subs:[],...prior,adapt,timed:mode!=='endless'&&mode!=='exam'&&!!prior.timed}
 let c=config
 panel(adapt?'Adapter ma séance':c.timed?'Contre la montre':c.weak?'Points faibles':c.onlyMiss?'Mes erreurs':modes[mode],methodBar()+'<div id="configure" class="stack"><p class="sub">'+(c.timed?'Le temps de lecture des corrections est inclus. Le chronomètre continue si tu quittes l’application.':c.weak?'Notions à renforcer, y compris les cartes difficiles.':c.onlyMiss?'Questions ratées encore à corriger.':guides[mode])+'</p>'+(mode==='exam'||c.timed?'<label>Chronomètre en minutes<input type="number" inputmode="numeric" id="minutes" min="1" max="240" value="'+c.minutes+'"></label>':'<b>Temps disponible</b>'+format(shortMinutes,'duration',c.byTime||adapt?c.minutes:0))+
 '<label>Nombre de questions<input type="number" inputmode="numeric" min="1" max="10000" id="count" value="'+c.count+'"></label>'+(c.timed?check('timingOff','Enlever le chronomètre',false):'')+(mode==='errors'?check('early','Anticiper un contrôle à venir',c.early):'')+
 '<div id="forecast" class="brief" aria-live="polite"></div><details class="moreFilters"><summary>Thèmes et filtres</summary>'+filters(c)+'</details>'+btn('launch','Commencer','primary')+btn('clearConfig','Réinitialiser','link')+'</div>')
 if(mode==='endless'){$('#configure .segment')?.remove();$('#configure b')?.remove();$('#count').parentNode.hidden=true;c.count=12;c.byTime=false;$('#count').value=12}
 if(adapt)c.byTime=true;forecast()
}
function forecast(){
 let c=config;getFilters(c)
 if($('#minutes'))c.minutes=int($('#minutes').value,1,240)
 if($('#early'))c.early=$('#early').checked
 let pool=AC.filter(db,st,c,D),n=pool.length,est=AC.estimate(st,pool,c.minutes,D.prefs.method)
 if(c.byTime)$('#count').value=est.count
 c.count=int($('#count').value,1,10000)
 let size=Math.min(n,c.count),min=Math.max(1,Math.round(est.seconds*size/60))
 let allPool=AC.filter(db,st,{...c,mode:'topic'},D),global=national(),seen=qs=>qs.filter(q=>st.questions[q.id].shown).length
 let next=allPool.map(q=>st.concepts[q.c].due).filter(x=>x>Date.now()).sort((a,b)=>a-b)[0]
 let empty=c.mode==='errors'?'Aucune erreur à revoir maintenant. '+(next?'Prochain contrôle le '+date(next,true)+'. Active l’anticipation pour réviser plus tôt.':'Essaie une série de découverte.'):c.mode==='new'&&allPool.length?'Tu as vu toutes les questions de cette sélection. Change de thème ou révise tes acquis.':'Aucune question. Élargis le thème, le type ou la difficulté.'
 $('#forecast').innerHTML=(size?'<strong>'+nq(size)+' · '+(c.mode==='exam'||c.timed?c.minutes+' min':'≈ '+min+' min')+'</strong><small>'+n+' questions disponibles'+(c.count>n?' · séance réduite au maximum sans doublon':'')+'</small>':empty+btn('discover','Changer de mode','link'))+(c.mode==='new'?'<small>Vues dans la sélection · '+seen(allPool)+' / '+allPool.length+'<br>Socle national · '+seen(global)+' / '+global.length+'</small>':'')
 if(c.mode==='endless'&&n)$('#forecast').textContent=n+' questions dans ta sélection. Un nouveau tour commence une fois tous les énoncés parcourus.'; all('[data-a=launch]').forEach(x=>x.disabled=!size)
}
function catalogue(){
 return subHead('Questions','book')+''+methodBar()+'<label class="sr" for="find">Rechercher un énoncé ou une notion</label><input id="find" type="search" placeholder="Rechercher une notion, un mot…" value="'+esc(lib.term)+'"><div class="row">'+btn('filters',icon('gear')+'Filtres et tri','link')+btn('editor',icon('plus')+'Créer un QCM','link')+'</div><div id="libraryList">'+libraryList()+'</div>'
}
function libraryList(){
 let a=AC.filter(db,st,lib,D),r=q=>st.questions[q.id]
 if(lib.sort==='wrong')a.sort((x,y)=>r(y).wrong-r(x).wrong)
 if(lib.sort==='old')a.sort((x,y)=>r(x).last-r(y).last)
 if(lib.sort==='lost')a.sort((x,y)=>st.concepts[y.c].lapses-st.concepts[x.c].lapses)
 if(lib.sort==='level')a.sort((x,y)=>y.level-x.level)
 if(lib.sort==='default')a.sort((x,y)=>x.t.localeCompare(y.t,'fr')||x.s.localeCompare(y.s,'fr'))
 let groups=unique(a.map(q=>q.c)),n=a.length;filterList=a.map(q=>q.id)
 lib.page=Math.min(lib.page,Math.max(0,Math.ceil(n/16)-1))
 let i=lib.page*16
 return '<p class="sub">'+nq(n)+' · '+plural(groups.length,'notion')+'</p>'+(n?btn('deckSelection',icon('cards')+'Cartes de cette sélection','tint top')+btn('selection','Réviser la sélection '+icon('arrow'),'primary gap')+'<div class="list">'+a.slice(i,i+16).map(q=>item('fiche',D.fav.includes(q.id)?'star':'book',D.prefs.method==='free'?Oral.grid(q).prompt:q.q,q.t+' · '+q.s+' · '+st.concepts[q.c].state,q.id)).join('')+'</div>'+(n>16?pager('paging',lib.page,Math.ceil(n/16)):''):'<p>Aucun résultat pour cette recherche.</p>')+btn('clearLib','Effacer les filtres','link')
}
function rerun(){lib.page=0;$('#libraryList').innerHTML=libraryList()}
function fiche(id){
 let q=by.get(id)
 if(!q||q.hold)return
 let f=st.concepts[q.c],related=db.filter(x=>x.c===q.c&&!x.hold&&!x.archived)
 D.reads.push({id,at:Date.now()});st.concepts[q.c].read=Date.now();save(null,false,true)
 let tip=q.d===q.a?q.tip||q.explain?.[q.key.length]||q.d:q.d
 panel('Fiche de révision','<div class="row"><span class="eyebrow">'+esc(q.t)+'</span>'+favButton(q)+'</div>'+lessonMedia(q)+'<h2>'+esc(q.title||q.s)+'</h2><p>'+esc(q.a)+'</p><div class="brief gap"><strong>Exemple</strong><p>'+esc(q.example||Oral.grid(q).prompt)+'</p>'+esc(q.example?(q.exampleAnswer||q.d):Oral.grid(q).answer)+'</div><h3>Pour aller plus loin</h3><p>'+esc(tip)+'</p><p class="small">'+esc(f.state)+(st.sizes[q.c]===1?' · Transfert à confirmer':'')+' · La lecture seule ne valide aucun acquis.</p>'+learnLink(q,false)+'<div class="practice">'+methodBar()+btn('family','Me tester '+icon('arrow'),'primary',id)+'</div><details><summary>Ma note</summary>'+note(q)+'</details>'+(q.kind==='P'&&!q.archived?btn('editor','Modifier ce QCM','link',id)+btn('archive','Archiver','danger',id):'')+(related.length>1?'<details><summary>Autres formulations</summary><div class="list">'+related.filter(x=>x.id!==id).map(x=>item('one','play',x.q,'Me tester',x.id)).join('')+'</div></details>':'')+'<p class="small">Une réussite moins de 24 h après cette lecture ne renforce pas le niveau durable.</p>',true)
}
const compareSets=[
 ['Bâtiments scolaires','École publique → commune. Collège → département. Lycée → région. L’État organise les programmes nationaux.',[64,65,282]],
 ['1789, 1792 et 1958','1789 marque la Déclaration des droits de l’homme et du citoyen. La Première République débute en 1792. La Constitution de la Ve République date de 1958.',[106,293,136]],
 ['1881 et 1882','La gratuité du primaire public précède l’instruction obligatoire et la laïcisation de l’enseignement public.',[134,160,148]],
 ['1944 et 1945','En 1944, les femmes obtiennent le droit de voter et de se présenter. Elles votent pour la première fois aux municipales de 1945.',[161]],
 ['1905 et 2004','Séparation des Églises et de l’État en 1905. Signes manifestant ostensiblement une appartenance religieuse à l’école, au collège et au lycée publics en 2004.',[27,31,37]],
 ['Droit et devoir','Le vote est un droit et un devoir civique. Aux élections ordinaires, un électeur qui s’abstient ne reçoit pas d’amende. Le juré convoqué doit se présenter sauf dispense reconnue.',[50,118]],
 ['Assemblée et Sénat','Les députés sont élus au suffrage direct. Les sénateurs sont élus au suffrage indirect. Les deux chambres participent au vote de la loi.',[52,53,60]],
]
function comparisons(){panel('À ne pas confondre',compareSets.map(([title,desc],i)=>'<details class="box"><summary>'+title+'</summary><p>'+desc+'</p>'+btn('compareTest','Me tester','link',i)+'</details>').join(''))}
function editor(id){
 const q=id?by.get(id):null;if(q&&q.kind!=='P')return
 panel(id?'Modifier le QCM':'Nouveau QCM','<form class="stack" id="own" data-id="'+esc(id)+'">'+select('ownTheme','Thème',themes,q?.t)+select('ownLevel','Difficulté',levels.slice(1).map((x,i)=>[i+1,x]),q?.level||1)+'<label>Énoncé<textarea required maxlength="600" name="stem">'+esc(q?.q)+'</textarea></label><p>Coche chaque bonne réponse.</p>'+AC.codes.map((k,i)=>'<div class="row"><input type="checkbox" name="key" aria-label="Choix '+(i+1)+' correct" value="'+k+'" '+(q?.key.includes(k)?'checked':'')+'><input required name="opt" aria-label="Proposition '+(i+1)+'" maxlength="450" value="'+esc(q?.choices[i])+'"></div>').join('')+'<label>Explication<textarea name="why" maxlength="1500" required>'+esc(q?.d)+'</textarea></label><p id="ownError" role="alert"></p><button class="primary">Enregistrer</button></form>',true)
}
function archive(id){
 const q=by.get(id)
 if(q?.kind!=='P'||(active()?.plan.includes(id)||active()?.eligible?.includes(id)))throw Error('Termine la séance avant de modifier cette question.')
 if(D.study.deck?.queue.includes(id))delete D.study.deck;q.archived=true;D.fav=D.fav.filter(x=>x!==id)
}
function ownSubmit(form){
 let data=new FormData(form),id=form.dataset.id
 try{
  let q=personal({q:data.get('stem').trim(),id:'P-'+idgen(),ref:by.get(id)?.ref||'Personnel',d:data.get('why').trim(),choices:data.getAll('opt').map(x=>x.trim()),key:data.getAll('key'),t:$('#ownTheme').value,level:+$('#ownLevel').value})
  if(db.some(x=>x.id!==id&&!x.archived&&plain(x.q)===plain(q.q)))throw Error('Cet énoncé existe déjà.')
  if(id){let fav=D.fav.includes(id);archive(id);if(fav)D.fav.push(q.id);if(D.notes[id])D.notes[q.id]=D.notes[id]}
  D.personal.push(q);save();update();closeSheet(true);lib={...defLib(),origin:'P'};go('catalogue');toast('Question enregistrée')
 }catch(e){$('#ownError').textContent=e.message}
}
function historyPanel(){panel('Mes séances','<div class="list">'+(D.sessions.slice().reverse().map(s=>{let r=AC.result(s,by);return item(s.end?'result':'resume',s.mode,(s.diag?'Diagnostic':modes[s.mode])+(s.target?' · ciblé':'')+' · '+methodName(s.method),date(s.start,true)+' · '+(s.end?r.ok+' / '+r.total+' · '+r.answered+' réponses':'À reprendre'),s.uid)}).join('')||'<p class="box">Commence une séance pour créer ton historique.</p>')+'</div>')}
let indices=[]
function analysisPage(){
 indices=[];let pool=db.filter(q=>!q.archived&&!q.hold&&q.kind!=='P')
 const ids=new Set(pool.map(q=>q.id)),within=x=>!range||x.e.done>=Date.now()-day*range,events=st.events.filter(x=>ids.has(x.q.id)&&within(x)),concepts=unique(pool.map(q=>q.c)),f=q=>st.concepts[q.c]
 let link=(label,items,total=null,d=null)=>{
  let i=indices.push(unique(items.map(q=>q.id)))-1
  let val=total===null?String(items.length):items.length+' / '+total
  return btn('index','<span class="grow">'+esc(label)+'<small>'+(total===0?'Données insuffisantes':esc(d||val+(total!==null?' · '+pct(items.length,total):'')))+'</small>'+(total?meter(items.length,total):'')+'</span>'+icon('right'),'item',i)
 }
 let score=(label,xs)=>{let ok=xs.filter(x=>x.e.ok).length;let h=link(label,xs.map(x=>x.q),null,xs.length?ok+' / '+xs.length+' · '+pct(ok,xs.length)+(xs.length===1?' · à confirmer':''):'Données insuffisantes');return h.replace('</small>','</small>'+meter(ok,xs.length))}
 let seen=q=>st.questions[q.id].shown,official=pool.filter(q=>q.kind==='E'),one=concepts.map(c=>pool.find(q=>q.c===c))
 let counts='<div class="list">'+link('Questions vues',pool.filter(seen),pool.length)+link('Notions rencontrées',one.filter(q=>f(q).shown),one.length)+link('Questions de base',official.filter(seen),official.length)+link('Maîtrise durable',one.filter(q=>f(q).state==='Maîtrisée'),one.length)+link('Transfert à confirmer',one.filter(q=>f(q).state==='Maîtrisée'&&st.sizes[q.c]===1))+link('Rappels échus',one.filter(q=>f(q).overdue))+'</div>'
 let groups=(field,fn=k=>k)=>unique(pool.map(q=>q[field])).sort().map(k=>score(fn(k),events.filter(x=>x.q[field]===k))).join('')
 let series=Array.from({length:6},(_,i)=>{let a=new Date();a.setHours(0,0,0,0);a.setDate(a.getDate()-(a.getDay()+6)%7-7*(5-i));let b=new Date(a);b.setDate(b.getDate()+7);let xs=events.filter(x=>x.e.done>=+a&&x.e.done<+b);return {a,xs,ok:xs.filter(x=>x.e.ok).length}})
 let curve='<svg class="curve" role="img" aria-label="Taux de réussite sur les six dernières semaines" viewBox="0 0 310 94"><path d="M5 88H305" stroke="var(--line)"/>'+series.map(({xs,ok},i)=>{let x=10+i*58,y=85-76*ok/xs.length,p=series[i-1];return xs.length?(p?.xs.length?'<path d="M'+(x-58)+' '+(85-76*p.ok/p.xs.length)+'L'+x+' '+y+'"/>':'')+'<circle cx="'+x+'" cy="'+y+'" r="4" fill="currentColor"/>':''}).join('')+'</svg>'
 let conf=Object.values(st.mistakes).map(a=>a.filter(x=>ids.has(x.q.id)&&within(x))).filter(x=>x.length).sort((a,b)=>b.length-a.length)
 let mistakes=conf.map(a=>{let x=a[0],q=qOf(x.e),falseId=x.e.extra.find(k=>a.every(y=>y.e.extra.includes(k)));return item('family','errors',q.choices[AC.codes.indexOf(falseId)]+' → '+q.key.map(k=>q.choices[AC.codes.indexOf(k)]).join(' + '),q.s+' · '+a.length+' fois · retester',q.id)}).join('')
 let metrics='<h2>Résultats</h2><div class="list">'+score('Toutes les réponses',events)+score('Premier essai',events.filter(x=>x.first))+score('Après 24 h sans exposition',events.filter(x=>x.delay>=day&&x.e.v>1))+score('Rétention à 7 jours',events.filter(x=>x.delay>=day*7&&x.e.v>1))+score('Formulation inédite',events.filter(x=>x.variant&&x.e.v>1))+link('Réussites avec hésitation',events.filter(x=>x.e.doubt&&x.e.ok).map(x=>x.q))+link('Erreurs sans hésitation signalée',events.filter(x=>!x.e.ok&&x.e.doubt===false).map(x=>x.q))+link('Oublis après maîtrise',events.filter(x=>x.prior&&!x.e.ok).map(x=>x.q))+link('Erreurs récurrentes',pool.filter(q=>events.filter(x=>x.q.id===q.id&&!x.e.ok).length>1))+'</div>'
 return subHead('En détail','chart')+'<div class="banner">'+art(8)+'<strong>Au fil des jours</strong><p>Compare tes premiers essais aux contrôles après délai.</p></div>'+'<div class="two"><div><h2>Reconnaître et restituer</h2>'+progressMethods(events,pool)+'<h2>Couverture totale</h2>'+counts+'<p class="small">Les QCM personnels restent dans ton historique. Une notion peut regrouper plusieurs formulations.</p><h2>Période d’analyse</h2>'+format([[7,'7 jours'],[30,'30 jours'],[0,'Tout']],'range',range)+metrics+'<p class="small">Les contrôles après délai exigent une période sans lecture ni nouvelle présentation de la notion. Temps actif médian · '+(events.length?Math.round(median(events.map(x=>x.e.spent))/1000)+' s':'—')+'</p></div><div><h2>Mon historique</h2><div class="list">'+item('history','time','Revoir mes séances',plural(D.sessions.length,'séance'))+item('pending','play','À terminer')+'</div><h2>Évolution</h2>'+(events.length?'<div class="box">'+curve+series.map(x=>score(date(x.a),x.xs)).join('')+'</div>':'<p>Réponds aux premières questions pour suivre ton évolution.</p>'+btn('go','Choisir une séance','tint','play'))+'<h2>Confusions observées</h2><p class="small">Choix erroné → réponse attendue. La cause reste à vérifier.</p><div class="list">'+(mistakes||'<p class="box">Aucune confusion relevée sur la période.</p>')+'</div><h2>Par thème</h2><div class="list">'+groups('t')+'</div><details class="box"><summary>Sous-thèmes</summary>'+groups('s')+'</details><details class="box"><summary>Niveaux et types de questions</summary>'+groups('level',k=>levels[k])+Object.entries(origins).map(([k,l])=>score(l,events.filter(x=>AC.origin(x.q)===k))).join('')+'</details></div></div>'
}
function settingsPage(){
 let p=D.prefs
 return head('Réglages',true)+'<h2>Apparence</h2><div class="box stack">'+format([['auto','Automatique'],['light','Clair'],['dark','Nuit']],'skin',p.skin)+'<strong>Taille du texte</strong>'+format([[100,'Standard'],[115,'Grand'],[135,'Très grand']],'text',p.text)+check('reduce','Réduire les animations',!p.motion)+check('think','Réfléchir avant de voir les choix',p.think)+'</div><h2>Mon programme</h2><div class="box stack">'+datePicker(p.date)+select('daily','Temps par jour',shortMinutes,p.minutes)+'<details><summary>Jours disponibles · '+p.days.length+'</summary>'+['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'].map((l,i)=>check('day'+i,l,p.days.includes(i),'data-day="'+i+'"')).join('')+'</details>'+btn('pace','Rythme et mémorisation '+icon('right'),'link')+'</div><h2>Mes données</h2><div class="list">'+item('export','save','Exporter en JSON','Sauvegarder sur cet appareil')+(navigator.share?item('share','arrow','Partager une copie','Via le menu de partage du système'):'')+item('import','doc','Importer une sauvegarde','Versions 1 à 4 · aperçu avant import')+item('old','errors','Rechercher ma V1 sur cet appareil')+item('rollback','time','Restaurer avant le dernier import')+item('reset','gear','Réinitialiser mes données')+'</div><h2>Hors connexion</h2><div class="box" id="offline"></div><h2>À propos</h2><img src="'+IMAGES[9]+'" alt="" class="badge-cover"><p>Atelier civique · 4.0 · 30 décembre 2026</p><p class="small">Aucun compte, aucune télémétrie. Tes réponses et tes notes restent dans ce navigateur.</p>'
}
function pacePanel(){let p=D.prefs
 panel('Rythme et mémorisation','<div class="stack">'+select('speed','Rythme',[[0.5,'Accéléré × 0,5'],[1,'Habituel'],[2,'Espacé × 2']],p.pace)+'<label>Intervalles en jours<input id="intervals" value="'+p.intervals.join(', ')+'"></label>'+pref('master','Jours de réussite distincts','number','min="2" max="15"')+pref('span','Délai minimal de maîtrise en jours','number','min="1" max="90"')+'<p class="sub">Exemple au rythme habituel. Une réussite lundi à 14 h donne un rappel mardi à 14 h, puis vendredi à 14 h après une nouvelle réussite, hors changement d’heure. Après une erreur, deux contrôles nets espacés de 24 h sont nécessaires. Une variante est requise si elle existe. Ces réglages sont pédagogiques.</p>'+check('recalc','Recalculer aussi les rappels de réussite existants')+btn('applyPace','Enregistrer','primary')+'</div>')
}
function extendEndless(s){
 update()
 const ids=s.eligible,len=ids.length,seen=s.plan.slice(Math.floor(s.plan.length/len)*len)
 const pool=ids.filter(id=>!seen.includes(id)).map(id=>by.get(id))
 const plan=AC.plan(pool,st,D,{count:Math.min(12,pool.length),mode:'smart',target:true})
 if(pool.length>1&&plan.ids[0]===s.plan.at(-1))plan.ids.push(plan.ids.shift())
 s.plan.push(...plan.ids);Object.assign(s.reasons,plan.reasons);s.round=Math.floor((s.plan.length-1)/len)
}
function diagnostic(){
 if(active()){configure('topic');return}
 let t=AC.estimate(st,national(),5,D.prefs.method).seconds
 panel('Diagnostic',methodBar()+'<div class="banner">'+art(4)+'<strong>Les huit thèmes</strong><p>Choisis un format pour situer tes points forts et les notions à revoir.</p></div><div class="list">'+[['Court',8,'target'],['Moyen',16,'topic'],['Complet',40,'book']].map(([title,count,k])=>item('diagRun',k,title+' · '+count+' questions',count/8+' par thème · ≈ '+Math.round(count*t/60)+' min',count,k==='topic'?'cream':'mint')).join('')+'</div><p class="small gap">Le format complet approfondit chaque thème. Les résultats restent des pistes à confirmer après quelques jours.</p>'+btn('startNow','Passer et commencer ma séance','link'))
}

// Une transaction par changement, un enregistrement par séance. Contrôle optimiste entre onglets.
let idb,rev=0,queue=Promise.resolve(),blocked=false,memoryCopy=null
const request=r=>new Promise((yes,no)=>{r.onsuccess=()=>yes(r.result);r.onerror=()=>no(r.error)})
const complete=t=>new Promise((yes,no)=>{t.oncomplete=yes;t.onabort=t.onerror=()=>no(t.error||Error('Transaction annulée'))})
const clone=x=>JSON.parse(JSON.stringify(x))
async function openDB(){
 const r=indexedDB.open('atelier.civique.v2',2)
 r.onupgradeneeded=()=>{for(const k of ['meta','sessions','reads','backup'])if(!r.result.objectStoreNames.contains(k))r.result.createObjectStore(k)}
 idb=await request(r);idb.onversionchange=()=>{idb.close();warning('Version modifiée. Recharge après export.')}
 let t=idb.transaction(['meta','sessions','reads'],'readwrite'),meta=t.objectStore('meta'),end=complete(t)
 meta.put(1,'probe');meta.delete('probe')
 let [m,a,b,v]=await Promise.all([request(meta.get('data')),request(t.objectStore('sessions').getAll()),request(t.objectStore('reads').getAll()),request(meta.get('revision')),end])
 rev=v||0
 if(m)D={...AC.defaults(),...m,format:AC.defaults().format,prefs:{...AC.defaults().prefs,...m.prefs},sessions:a.sort((x,y)=>x.start-y.start),reads:b.sort((x,y)=>x.at-y.at)}
}
function warning(s){
 notice=s;blocked=true
 if(!$('#warning'))$('#app').insertAdjacentHTML('afterbegin','<div id="warning" class="brief" role="alert">'+esc(s)+btn('export','Exporter en JSON','link')+'</div>')
}
function save(s=null,replace=false,read=false,backup=null){
 if(!idb||blocked){if(replace)memoryCopy=backup;return Promise.resolve(!idb||!blocked)}
 const record=s&&clone(s),lastReads=read&&clone(Array.isArray(read)?read:[D.reads.at(-1)]),snap=replace?clone(D):null
 let data
 if(!s||replace||s.events.length===1){const {sessions,reads,...rest}=D;data=clone(rest)}
 queue=queue.then(async()=>{
  if(blocked)return false
  let t=idb.transaction(['meta','sessions','reads','backup'],'readwrite'),end=complete(t),m=t.objectStore('meta'),a=t.objectStore('sessions'),b=t.objectStore('reads')
  const v=await request(m.get('revision'))
  if((v||0)!==rev){t.abort();await end.catch(()=>{});warning('Un autre onglet a enregistré des changements. Copie tes réponses puis recharge cette page.');return false}
  if(replace){a.clear();b.clear();for(const x of snap.sessions)a.put(x,x.uid);for(const x of snap.reads)b.put(x,x.at+'-'+x.id)
   if(backup)t.objectStore('backup').put(backup,'before');else t.objectStore('backup').clear()}
  if(data)m.put(data,'data')
  if(record)a.put(record,record.uid)
  if(lastReads)for(let r of lastReads)b.put(r,r.at+'-'+r.id)
  m.put(rev+1,'revision');await end;rev++;return true
 }).catch(()=>{warning('Sauvegarde locale interrompue. Vérifie l’espace libre et exporte ta progression.');return false})
 return queue
}
function must(x,reason='Données incompatibles ou incomplètes'){if(!x)throw Error(reason)}
const string=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n
const num=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b
const time=t=>num(t,0,8640000000000000)
const list=(a,test,max=100000)=>Array.isArray(a)&&a.length<=max&&unique(a).length===a.length&&a.every(test)
function personal(q){
 must(q&&/^P-[a-zA-Z0-9-]{5,80}$/.test(q.id)&&string(q.q,600)&&string(q.d,1500)&&string(q.ref,300)&&num(q.level,1,3)&&themes.includes(q.t),'Vérifie le thème et le texte du QCM.')
 must(list(q.choices,x=>string(x,450),4)&&q.choices.length===4&&unique(q.choices.map(v=>v.trim().toLowerCase())).length===4&&list(q.key,k=>AC.codes.includes(k),3)&&q.key.length,'Indique quatre choix distincts et une à trois bonnes réponses.')
 return {id:q.id,q:q.q,t:q.t,s:'Mes QCM',a:string(q.a,1500)?q.a:q.key.map(k=>q.choices[AC.codes.indexOf(k)]).join(' · '),d:q.d,level:q.level,doc:'personal',kind:'P',original:'',c:q.id,choices:q.choices.slice(),key:q.key.slice(),ref:q.ref,archived:!!q.archived,v:2,title:'Mes QCM'}
}
function prefsOf(p){
 let base=AC.defaults().prefs
 must(p&&['auto','light','dark'].includes(p.skin)&&[100,115,135].includes(p.text)&&[.5,1,2].includes(p.pace)&&[3,5,10,20].includes(p.minutes))
 must(num(p.master,2,15)&&num(p.span,1,90)&&Array.isArray(p.intervals)&&p.intervals.length===6&&p.intervals.every(x=>num(x,1,365))&&list(p.days,x=>num(x,0,6),7))
 must(['motion','think','diagnosed'].every(k=>typeof p[k]==='boolean')&&(p.date===''||typeof p.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(p.date)&&stamp(new Date(p.date+'T12:00'))===p.date))
 for(let k in base)if(k!=='config'&&k!=='method')base[k]=p[k]
 base.method=p.method==='free'?'free':'qcm'
 for(let [k,c] of Object.entries(p.config||{})){
  must(Object.hasOwn(modes,k)&&c.mode===k&&['all','national'].includes(c.scope)&&num(c.count,1,10000)&&num(c.minutes,1,240)&&list(c.themes,x=>themes.includes(x))&&list(c.subs,x=>string(x,140))&&num(c.level,0,3)&&['','E','F','L','P','A','O'].includes(c.origin))
  base.config[k]={mode:k,minutes:c.minutes,count:c.count,scope:c.scope,themes:c.themes,subs:c.subs,level:c.level,origin:c.origin,fav:!!c.fav,byTime:!!c.byTime,early:!!c.early,weak:!!c.weak,onlyMiss:!!c.onlyMiss,timed:!!c.timed&&k!=='exam'&&k!=='endless'}
 }
 return base
}
function parseData(raw){
 const x=typeof raw==='string'?JSON.parse(raw):raw,out=AC.defaults(),v1=x?.format==='atelier-civique-qcm/1'
 must(v1||x?.format==='atelier-civique-qcm/2'||x?.format==='atelier-civique-qcm/3'||x?.format===out.format,'Version de sauvegarde inconnue.')
 const convert=(a,old)=>{must(list(a,k=>old?num(k,0,3):AC.codes.includes(k),4));return old?a.map(i=>AC.codes[i]):a}
 let index=new Map((v1?OLD:BANK).map(q=>[q.id,q]))
 must(Array.isArray(x.personal||[])&&Array.isArray(x.sessions))
 for(let q of x.personal||[]){must(!index.has(q.id));let item=personal({...q,key:convert(q.key,v1)});index.set(q.id,item);out.personal.push(item)}
 const known=k=>index.has(k)
 must(list(x.fav,known));out.fav=x.fav
 for(let [k,v] of Object.entries(x.notes||{})){must(known(k)&&typeof v==='string'&&v.length<=1800);out.notes[k]=v}
 if(v1){
  must(['auto','light','dark'].includes(x.skin));out.prefs.skin=x.skin
  if(x.prefs){must([.5,1,2].includes(x.prefs.pace));out.prefs.pace=x.prefs.pace;out.prefs.motion=x.prefs.motion!==false;out.prefs.text=x.prefs.size>16?115:100}
 }else{out.prefs=prefsOf(x.prefs);must(Array.isArray(x.reads));let keys=new Set()
  for(let r of x.reads){let k=r.at+'-'+r.id;must(known(r.id)&&time(r.at)&&r.at>0&&!keys.has(k));keys.add(k);out.reads.push({id:r.id,at:r.at})}}
 must(Array.isArray(x.cards||[]))
 let cardKeys=new Set()
 for(let a of x.cards||[]){
  let key=a.at+'-'+a.id
  must(known(a.id)&&time(a.at)&&time(a.due)&&a.due>a.at&&num(a.level,0,3)&&num(a.stage,0,5)&&!cardKeys.has(key))
  cardKeys.add(key);out.cards.push({id:a.id,at:a.at,level:a.level,stage:a.stage,due:a.due})
 }
 out.cards.sort((a,b)=>a.at-b.at)
 let uids=new Set(),last=0
 for(let [i,s] of x.sessions.entries()){
  let uid=v1?'v1-'+s.start+'-'+s.plan[0]:s.uid
  must(typeof uid==='string'&&/^[a-zA-Z0-9-]{1,140}$/.test(uid)&&!uids.has(uid),'Identifiant de séance en double ou invalide.');uids.add(uid)
  must(Object.hasOwn(modes,s.mode)&&time(s.start)&&s.start>0&&s.start>=last&&time(s.end)&&(!s.end?i===x.sessions.length-1:s.end>=s.start)&&['','expired','stop','complete'].includes(s.reason)&&!!s.end===!!s.reason)
  must(time(s.deadline)&&(s.mode==='exam'||s.timed===true&&s.mode!=='endless'?s.deadline>s.start:!s.deadline)&&(s.mode==='endless'?Array.isArray(s.plan)&&s.plan.every(known)&&list(s.eligible,known)&&s.eligible.length>0&&s.plan.every(k=>s.eligible.includes(k)):list(s.plan,known))&&s.plan.length&&Array.isArray(s.events)&&s.events.length&&s.events.length<=s.plan.length)
  last=s.start;let cursor=s.start
  let clean={uid,timed:!!s.timed,method:s.method==='free'?'free':'qcm',mode:s.mode,start:s.start,end:s.end,deadline:s.deadline,reason:s.reason,plan:s.plan,events:[],diag:!!s.diag,target:!!s.target,reasons:{},y:num(s.y,0,1e7)?s.y:0}
  if(s.mode==='endless'){
   clean.eligible=s.eligible;clean.round=Math.floor((s.plan.length-1)/s.eligible.length)
   for(let j=0;j<s.plan.length;j+=s.eligible.length)must(list(s.plan.slice(j,j+s.eligible.length),known))
  }
  if(s.diag)clean.diagCount=s.plan.length
  for(let id of s.plan){if(string(s.reasons?.[id],300))clean.reasons[id]=s.reasons[id]}
  for(let [j,e] of s.events.entries()){
   const v=v1?1:e.v,q=(v===1?legacy.get(e.id):null)||index.get(e.id)
   must([1,2].includes(v)&&q&&e.id===s.plan[j]&&time(e.at)&&e.at>=cursor&&time(e.done)&&(!s.end||Math.max(e.done,e.at)<=s.end)&&(!e.done?j===s.events.length-1:e.done>=e.at)&&time(e.spent??0))
   if(!v1)must(e.uid===uid+'-'+j&&(typeof e.doubt==='boolean'||v===1&&e.doubt===null)&&typeof e.visible==='boolean')
   let pick=convert(e.pick,v1),order=convert(e.order,v1)
   const free=clean.method==='free'
   must(!free||(!v1&&v===2&&e.method==='free'&&typeof e.text==='string'&&e.text.length<=1500&&!pick.length&&(!e.done||e.skip===true||e.text.trim().length)))
   must(order.length===4&&(free||!e.done||pick.length)&&(pick.length<=1||q.key.length>1))
   let a={id:e.id,uid:uid+'-'+j,v,at:e.at,done:e.done,spent:e.spent||0,order,pick,doubt:v1?null:e.doubt,visible:v1||e.visible}
   if(free){a.method='free';a.text=e.text;if(e.skip)a.skip=true;if(typeof e.self==='boolean')a.self=e.self}
   if(e.done){
    if(free){
     let v4={...a}
     Oral.assess(v4,q)
     if(e.grade===v4.grade)Object.assign(a,v4)
     else Oral.assess(a,q,true)
     must(e.grade===a.grade&&(a.self===undefined||a.grade==='check'))
    }else{
    a.ok=AC.correct(q,pick);a.extra=pick.filter(k=>!q.key.includes(k));a.missing=q.key.filter(k=>!pick.includes(k))}
    if(!v1){must(e.ok===a.ok&&JSON.stringify(e.extra)===JSON.stringify(a.extra)&&JSON.stringify(e.missing)===JSON.stringify(a.missing),'Le corrigé enregistré est incohérent.')
     if(e.due!==undefined){must(time(e.due)&&string(e.why,250));a.due=e.due;a.why=e.why}else must(v===1)}
   }
   clean.events.push(a);cursor=e.done||e.at
  }
  must(s.reason!=='complete'||s.events.length===s.plan.length&&s.events.at(-1).done)
  out.sessions.push(clean)
 }
 if(x.study&&typeof lessons!=='undefined'){
  const study=x.study,has=id=>lessons.some(l=>l.id===id)
  out.study.visited=list(study.visited,has)?study.visited:[]
  if(has(study.last))Object.assign(out.study,{last:study.last,y:num(study.y,0,1e6)?study.y:0,opened:list(study.opened,i=>num(i,0,1000))?study.opened:[]})
  let d=study.deck
  if(d&&list(d.queue,k=>known(k)&&!index.get(k).archived)&&d.queue.length&&num(d.index,0,d.queue.length-1)&&list(d.rated,k=>d.queue.includes(k)&&out.cards.some(c=>c.id===k))){
   out.study.deck={queue:d.queue,index:d.index,back:!!d.back,rated:d.rated}
  }
 }
 return out
}
function merge(a,b){
 let x=clone(a)
 for(let field of ['sessions','personal','reads','cards']){
  let key=y=>y.uid||(['reads','cards'].includes(field)?y.at+'-'+y.id:y.id)
  let seen=new Map(x[field].map(y=>[key(y),y]))
  for(let y of b[field]){let z=seen.get(key(y));if(z){must(JSON.stringify(z)===JSON.stringify(y)||field==='reads','Deux versions différentes du même élément. Choisis une seule sauvegarde.')}else x[field].push(y)}
 }
 x.sessions.sort((a,b)=>a.start-b.start)
 x.fav=unique([...x.fav,...b.fav]);x.notes={...b.notes,...x.notes}
 if(!a.sessions.length)x.prefs=b.prefs
 if(x.study&&b.study)x.study={...b.study,...x.study,visited:unique([...x.study.visited,...b.study.visited])}
 return parseData(x)
}
function previewData(raw,rollback=false){
 try{preview=parseData(raw)
 let n=preview.sessions.filter(s=>!D.sessions.some(x=>x.uid===s.uid)).length
 panel('Vérifier la sauvegarde','<p>'+plural(preview.sessions.length,'séance')+' dont '+n+' à ajouter · '+plural(preview.fav.length,'favori')+' · '+preview.personal.length+' QCM personnels · '+plural(preview.cards.length,'évaluation de carte')+' · '+plural(Object.keys(preview.notes).length,'note')+'</p>'+(preview.sessions.some(s=>s.events.some(e=>e.v===1))?'<p>La V1 conserve son ordre et ses réponses. Le doute et les anciennes lectures sont inconnus. La maîtrise reste à confirmer.</p>':'')+(!rollback?btn('merge','Fusionner sans doublon','primary'):'')+btn('replace','Remplacer ma progression','danger gap')+'<p class="small">Une copie de retour est conservée. En fusion, tes notes actuelles sont prioritaires.</p>')
 }catch{panel('Import impossible','<p>Fichier invalide, incompatible ou incohérent. Aucune donnée modifiée.</p>'+btn('import','Choisir un fichier','primary'))}
}
async function replaceAll(data,backup=true){
 let before=D
 try{D=parseData(data);if(!await save(null,true,false,backup?before:null))throw Error('Écriture refusée. La base précédente reste intacte.')
 update();appearance();scrolls={};lib=defLib();clearViews();closeSheet(true);go(active()?'quiz':'home');ticker();toast('Données chargées.')}
 catch(err){D=before;update();panel('Opération annulée',esc(err.message))}
}
async function exportData(share){
 logTime();restartTime()
 const file=new File([JSON.stringify(D)],'Atelier-civique-'+stamp(Date.now())+'.json',{type:'application/json'})
 if(share&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(err){if(err.name==='AbortError')return}}
 let a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
let swReg,cacheState={core:false,docs:0,msg:''}
function offlineUI(){
 let el=$('#offline');if(!el)return
 if(standalone)el.innerHTML='<p>Questions, fiches et cartes intégrées à cette version.</p>'
 else el.innerHTML='<p>'+(cacheState.core?'Disponible hors connexion':cacheState.msg?'Accès hors ligne à vérifier':'Préparation des exercices…')+'</p><small>'+esc(cacheState.msg)+'</small>'+btn('verify','Vérifier le téléchargement','link')+(swReg?.waiting&&!active()?btn('applyUpdate','Installer la mise à jour','primary'):'')
 el.innerHTML+='<small>Stockage · '+(blocked?'mode temporaire, export conseillé':'base locale')+'. Sauvegarde un fichier JSON avant de changer de navigateur.</small>'
}
function verify(){
 const worker=swReg?.active
 if(worker){worker.postMessage('check');return}
 if(!standalone&&!swReg?.installing)offline()
}
function checkUpdate(){if(swReg?.waiting&&!active())toast('Une mise à jour est prête dans Réglages.')}
let registering=false,watched=false
async function offline(){
 if(standalone||registering)return
 registering=true
 try{
  if(!watched){
   navigator.serviceWorker.addEventListener('message',e=>{
    if(e.source?.scriptURL!==new URL('./sw.js',location.href).href||typeof e.data?.core!=='boolean')return
    cacheState=e.data;offlineUI()
   })
   watched=true
  }
  swReg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  const watch=()=>{
   const w=swReg.installing
   if(!w)return
   w.addEventListener('statechange',()=>{
    if(w.state==='redundant'&&!swReg.active&&!cacheState.msg){cacheState.msg='Installation interrompue. Vérifie ta connexion et l’espace disponible.';offlineUI()}
    if(w.state==='activated')w.postMessage('check')
    if(w.state==='installed'){checkUpdate();offlineUI()}
   })
  }
  swReg.onupdatefound=watch;watch()
  if(swReg.active)verify()
  checkUpdate()
  setTimeout(()=>{if(!cacheState.core&&!cacheState.msg){cacheState.msg='Le contrôle prend du temps. Reste connecté et relance-le si besoin.';offlineUI()}},18000)
 }catch{cacheState.msg='Cache indisponible. Vérifie la connexion HTTPS, puis recharge la page.';offlineUI()}
 finally{registering=false}
}

const presidents=[['Charles de Gaulle','1959 – 1969','Premier président de la Ve. Réforme du suffrage présidentiel en 1962, premier scrutin direct en 1965.'],['Georges Pompidou','1969 – 1974','Succède à de Gaulle. Son mandat s’achève à son décès.'],['Valéry Giscard d’Estaing','1974 – 1981','Majorité à 18 ans en 1974. Loi portée par Simone Veil en 1975.'],['François Mitterrand','1981 – 1995','Abolition de la peine de mort en 1981. Deux septennats.'],['Jacques Chirac','1995 – 2007','Le passage au quinquennat est approuvé en 2000. Un mandat de sept ans puis un de cinq ans.'],['Nicolas Sarkozy','2007 – 2012','Le premier élu après les deux mandats de Jacques Chirac.'],['François Hollande','2012 – 2017','Le mariage est ouvert aux couples de même sexe en 2013.'],['Emmanuel Macron','Depuis 2017','Élu en 2017 puis réélu en 2022.']]
const chronology=[
 ['1789','Révolution et Déclaration','La prise de la Bastille le 14 juillet précède la Déclaration des droits de l’homme et du citoyen du 26 août.'],
 ['1792','Première République','La monarchie est abolie en septembre. Distingue la rupture de 1789 et le changement de régime en 1792.'],
 ['1804','Du Code civil à l’Empire','Le Code civil est promulgué en mars, avant le sacre de Napoléon Ier.'],
 ['1848','Deuxième République','Abolition définitive de l’esclavage dans les colonies françaises et suffrage universel masculin.'],
 ['1870','Troisième République','La défaite de Sedan précède la proclamation de la République.'],
 ['1881 → 1882','Les lois scolaires','D’abord la gratuité de l’enseignement primaire public, puis l’instruction obligatoire et la laïcité de cet enseignement.'],
 ['1905','Séparation des Églises et de l’État','Le 9 décembre. Retiens ensemble liberté de conscience et neutralité de la puissance publique.'],
 ['1914 → 1918','Première Guerre mondiale','Le 11 novembre 1918 marque l’armistice.'],
 ['1939 → 1945','Seconde Guerre mondiale','Appel du 18 juin 1940, libération de Paris le 25 août 1944, victoire en Europe le 8 mai 1945.'],
 ['1944 → 1945','Le vote des Françaises','Droit de voter et de se présenter accordé en 1944. Premier vote aux municipales en 1945.'],
 ['1958 → 1959','Cinquième République','La Constitution date du 4 octobre 1958. De Gaulle prend ses fonctions de président en janvier 1959.'],
 ['1962 → 1965','Le président au suffrage direct','La réforme précède de trois ans sa première application.'],
 ['1974 → 1975','Deux évolutions sociales','Majorité à 18 ans en 1974, loi Veil sur l’IVG en 1975.'],
 ['1981','Abolition de la peine de mort','Robert Badinter porte la réforme sous la présidence de François Mitterrand.']]
const facts=rows=>'<div class="factgrid">'+rows.map(([t,d])=>'<div><b>'+t+'</b><p>'+d+'</p></div>').join('')+'</div>'
const timeline=(arr,portraits=false)=>'<div class="timeline">'+arr.map(([k,d,x],i)=>'<details><summary>'+(portraits?photo(i+22,k,'face',true):'')+'<span><b>'+(portraits?d:k)+'</b>'+(portraits?k:d)+'</span></summary><p>'+x+'</p></details>').join('')+'</div>'
const places=[['Paris',78,8,'Île-de-France · La Seine traverse la capitale.'],['Lyon',68,58,'Auvergne-Rhône-Alpes · La Saône rejoint le Rhône.'],['Rennes',25,38,'Bretagne · À l’ouest de Paris.'],['Strasbourg',86,34,'Grand Est · Siège du Parlement européen, près du Rhin.'],['Marseille',74,77,'Provence-Alpes-Côte d’Azur · Port méditerranéen.'],['Ajaccio',84,88,'Corse · Sur la côte occidentale de l’île.'],['Guyane',9,75,'Amérique du Sud · Frontières avec le Brésil et le Suriname.'],['La Réunion',10,86,'Océan Indien · À l’est de Madagascar, avec le piton de la Fournaise.']]
function mapBody(i){
 let [name,x,y,desc]=places[i]
 return '<div class="map">'+photo(30,'Carte administrative de la France, avec les territoires ultramarins en cartouches.')+'<i style="left:'+x+'%;top:'+y+'%"></i></div><div class="brief" aria-live="polite"><b>'+name+'</b><p>'+desc+'</p></div>'
}
function diagram(list){return '<div class="flow">'+list.map((x,i)=>i%2?'<small>↓ '+x+'</small>':'<b>'+x+'</b>').join('')+'</div>'}

// L’index est compilé et validé par atlas.py avant le chargement de l’application.
const lessonMap=new Map(lessons.map(l=>[l.id,l]))
const lessonFor=q=>lessonMap.get(q.lesson)
const relevantLesson=q=>!!lessonFor(q)
const extraArt={1:48,13:20,14:11,33:50,53:12,57:12,59:12,129:65,68:55,82:59,86:31,93:56,132:37,133:22,134:33,135:15,138:34,143:37,145:69,148:33,149:22,150:57,153:25,156:69,160:33,161:18,164:69,167:32,172:38,173:66,178:48,179:10,181:35,188:73,189:76,191:39,192:40,197:43,202:43,208:43,193:30,209:30,210:30,211:30,214:10,381:30,231:46,237:92,252:19,291:36,298:22,300:22,306:43,309:41,326:90,330:39,334:24,335:34,344:41,366:18,367:33,369:22,385:73,387:38,392:19}
const pictureFor=q=>extraArt[q.free?.n]??lessonFor(q)?.art
const visualFor=(q,cls='scene')=>{
 let n=q.free?.n
 if([80,81,90,91,92].includes(n))return '<span class="'+cls+' pictogram">'+flagEU()+'</span>'
 if([8,10,11].includes(n))return '<span class="'+cls+' pictogram"><span class="tricolor" aria-label="Bleu blanc rouge" role="img"></span></span>'
 let id=pictureFor(q)
 return id==null?'':photo(id,'',cls,true)
}
const shot=(img,label,note='')=>'<figure class="frame">'+photo(img,label)+'<figcaption><b>'+esc(label)+'</b>'+(note?'<small>'+esc(note)+'</small>':'')+'</figcaption></figure>'
const learnLink=(q,exact=true)=>{
 const l=lessonFor(q)
 if(!l)return exact?item('fiche','book',q.title||q.s,'Revoir ma question',q.id):''
 return item('explain','book',l.name,l.parts[q.section]?.title||'Ouvrir la fiche',q.id)
}
function lessonMedia(q){
 let l=lessonFor(q);if(!l)return ''
 return '<div class="snippet">'+visualFor(q)+'<div><div class="kicker">'+esc(l.parts[q.section]?.title||l.name)+'</div><p>'+esc(q.tip||l.tip)+'</p></div></div>'
}
function flagEU(){
 return '<svg class="flagEU" role="img" aria-label="Douze étoiles dorées sur fond bleu" viewBox="0 0 270 180">'+Array.from({length:12},(_,i)=>'<path fill="#fc0" transform="translate('+(135+60*Math.sin(i*Math.PI/6))+' '+(90-60*Math.cos(i*Math.PI/6))+')" d="M0 -10 L5.878 8.09 -9.511 -3.09 9.511 -3.09 -5.878 8.09Z"/>').join('')+'</svg>'
}
const steps=arr=>'<div class="ribbon">'+arr.map(([k,v])=>'<div><b>'+esc(k)+'</b><small>'+esc(v)+'</small></div>').join('')+'</div>'
const mapStudy=()=>'<div class="wrap places">'+places.map(([name],i)=>btn('pinMap',name,'',i,'aria-pressed="'+(i===0)+'"')).join('')+'</div><div id="mapFocus">'+mapBody(0)+'</div>'+btn('zoomMap','Agrandir la carte '+icon('plus'),'link',30)
function visuals(id){
 switch(id){
 case 'symbol':return '<div class="tricolor" role="img" aria-label="Bleu à la hampe, puis blanc et rouge"></div>'
 case 'anthem':return shot(15,'14 juillet','Le feu d’artifice célèbre la fête nationale.')
 case 'pres':return timeline(presidents,true)+'<small>Années de prise et de fin de fonctions, hors intérims.</small>'
 case 'dates':return shot(37,'Napoléon Ier','Du Code civil au sacre, en 1804.')+'<details><summary>Frise de 1789 à 1981</summary>'+timeline(chronology)+'</details>'
 case 'republics':return shot(33,'Jules Ferry','Gratuité en 1881, instruction obligatoire en 1882.')
 case 'kings':return shot(36,'Jeanne d’Arc','De la levée du siège d’Orléans au sacre de Charles VII en 1429.')
 case 'wars':return steps([['1914–1918','11 novembre'],['1939–1945','8 mai en Europe']])
 case 'institutions':return diagram(['Les électeurs','élisent directement','Le président de la République','nomme','Le Premier ministre','dirige l’action du','Gouvernement'])
 case 'parliament':return steps([['577','Députés · 5 ans'],['348','Sénateurs · 6 ans']])+shot(12,'Palais Bourbon','Siège de l’Assemblée nationale.')
 case 'local':return diagram(['Les électeurs','élisent','Le conseil municipal','élit','Le maire'])
 case 'school':return steps([['École','Commune'],['Collège','Département'],['Lycée','Région']])
 case 'map':return mapStudy()
 case 'regions':return steps([['13','Métropole'],['+ 5','Outre-mer'],['18','Régions']])+btn('zoomMap','Explorer la carte '+icon('plus'),'tint',30)
 case 'islands':return shot(43,'Le piton de la Fournaise','Sur l’île de La Réunion.')+btn('zoomMap','Situer les îles '+icon('plus'),'tint',30)
 case 'guyane':return btn('zoomMap','Situer la Guyane '+icon('plus'),'tint',30)
 case 'letters':return shot(32,'Victor Hugo','Les Misérables · Jean Valjean')+shot(35,'Molière','Dramaturge et comédien')
 case 'creators':return shot(73,'Le Penseur','Le bronze d’Auguste Rodin.')
 case 'eubadge':return flagEU()+btn('zoomMap','Explorer les pays '+icon('plus'),'tint',31)
 case 'eu':return timeline([['1951','Paris','Le traité fonde la CECA.'],['1957','Rome','Création de la Communauté économique européenne.'],['1992 → 1993','Maastricht','Signature, puis entrée en vigueur du traité sur l’Union européenne.'],['1999 → 2002','L’euro','La monnaie précède les pièces et billets.']])+btn('zoomMap','Retrouver les six fondateurs '+icon('right'),'link',31)
 case 'eulegis':return diagram(['La Commission','propose généralement un texte au','Parlement européen et au Conseil de l’Union','qui adoptent ensemble','La législation en procédure ordinaire'])
 case 'laicite':return steps([['Agent','Neutralité en service'],['Usager','Liberté de conviction']])
 case 'health':return diagram(['Carte Vitale','transmission','Assurance maladie','selon le contrat','Complémentaire santé'])
 case 'places':return shot(39,'Orsay','Une ancienne gare à Paris.')+shot(40,'Le Mont-Saint-Michel','Une abbaye normande.')+shot(41,'Avignon','Le palais des Papes.')
 case 'help':return steps([['15','Samu'],['17','Police ou gendarmerie']])
 case 'change':return steps([['1944','Droit de vote'],['1945','Premier vote']])
 case 'vote':return steps([['18 ans','Majorité'],['Isoloir','Secret'],['Urne','Dépôt du vote']])
 case 'citizen':return steps([['16 ans','Recensement'],['18 ans','Majorité'],['23 ans','Jury d’assises']])
 case 'job':return shot(92,'Les métiers évoluent','Aujourd’hui, le Code du travail et les accords collectifs encadrent les conditions de travail.')
 case 'world':return steps([['5 permanents','En bleu'],['10 élus','En doré']])+diagram(['Conseil de sécurité','cinq membres permanents','Chine, États-Unis, France, Royaume-Uni et Russie'])
 case 'resist':return steps([['1940','Appel du 18 Juin'],['1944','Libération de Paris']])
 case 'constitution':return steps([['Vote','Parlement'],['Promulgation','Président'],['Publication','Journal officiel']])
 default:return ''
 }
}
function zoomMap(n){
 panel(n===30?'France et outre-mer':'Union européenne','<div class="row">'+btn('mapScale','Réduire','link','-1','disabled')+ '<span id="zoomVal" aria-live="polite">100 %</span>'+btn('mapScale','Agrandir','link','1')+'</div><div class="zoomBox" tabindex="0">'+photo(n,n===30?'Régions et départements':'Pays européens','mapFull',true)+'</div>'+(n===31?'<p>Les six fondateurs sont la France, l’Italie, l’Allemagne, la Belgique, les Pays-Bas et le Luxembourg.</p>':''),true)
}
const pager=(a,i,n)=>'<div class="pager">'+btn(a,icon('back')+'<span>Préc.</span>','link','-1','aria-label="Précédent" '+(!i?'disabled':''))+'<span>'+(i+1)+' / '+n+'</span>'+btn(a,'<span>Suite</span>'+icon('arrow'),'link','1','aria-label="Suivant" '+(i>=n-1?'disabled':''))+'</div>'
const lessonIDs=l=>l.items.map(i=>BANK[i-1].id)
const readCards=ids=>{
 const seen=new Set(),at=Date.now(),batch=[]
 for(let id of ids){const q=by.get(id);if(!q||seen.has(q.c))continue;seen.add(q.c);batch.push({at,id});st.concepts[q.c].read=at}
 D.reads.push(...batch);save(null,false,batch)
}
const copyReading=()=>{let article=$('.course');if(!article)return false
 let p=D.study,y=Math.round(Math.max(0,$('#sheet').scrollTop)),opened=all('.course details').flatMap((a,i)=>a.open?[i]:[])
 if(p.last===article.dataset.id&&p.y===y&&String(p.opened)===String(opened))return false
 Object.assign(p,{last:article.dataset.id,y,opened});return true
}
let readingChanged=false,readingTimer
function rememberScroll(){clearTimeout(readingTimer);if(copyReading())save()}
$('#sheet').addEventListener('scroll',()=>{if($('.course')){clearTimeout(readingTimer);readingTimer=setTimeout(rememberScroll,280)}},{passive:true})
function exactFact(q){
 const main=unique([q.a,q.d].filter(Boolean))
 let extras=unique((q.explain||[]).filter(x=>x&&!main.includes(x)&&x!==q.a+' '+q.d))
 return '<div class="factLine" id="f-'+q.free.n+'"><b>'+esc(q.free.answer)+'</b>'+(main.filter(s=>plain(s).replace(/[.!]$/,'')!==plain(q.free.answer).replace(/[.!]$/,'')).map(x=>'<p>'+esc(x)+'</p>').join(''))+(extras.length?'<details class="nuances"><summary>Points de vigilance</summary><p class="situation">'+esc(q.q)+'</p>'+extras.map(t=>{
   const option=q.explain.indexOf(t),wrong=!q.key.includes('abcd'[option])
   return '<div class="comparePoint">'+(wrong?'<small>À écarter ici · '+esc(q.choices[option])+'</small>':'')+'<p>'+esc(t)+'</p></div>'
  }).join('')+'</details>':'')+'</div>'
}
function lessonOpen(key,jump=null,resume=false,sibling=false,sequence=lessons){
 if(!sequence.some(x=>x.id===key))sequence=lessons
 const l=lessonMap.get(key);if(!l)return
 const p=D.study,oldY=resume?p.y||0:0,opened=resume?p.opened||[]:[],x=sequence.indexOf(l)
 const num=jump?.free?.n,part=l.parts.find(s=>s.nums.includes(num))
 let coverImg=['pres','eubadge'].includes(l.id)?'':photo(l.art,l.art===93?'Les quinze sièges du Conseil de sécurité. Cinq sièges bleus pour les permanents, dix dorés pour les élus.':'','articlePic'+(l.art===30?' atlasMap':l.art===93?' seats':''),true)
 let front=['pres','eubadge','map'].includes(l.id)
 let prose=l.parts.map(s=>'<section class="chapter"><h3>'+esc(s.title)+'</h3><p>'+esc(s.body)+'</p><details class="deep" '+(part===s?'open':'')+'><summary>En pratique</summary>'+s.nums.map(n=>exactFact(BANK[n-1])).join('')+'</details></section>').join('')
 let end=active()?btn('questionList','Questions associées '+icon('right'),'tint',key):'<div class="lessonTools">'+btn('lessonPractice','M’entraîner '+icon('arrow'),'primary',key)+btn('lessonDeck',icon('cards')+'Cartes','tint',key)+'</div>'+btn('questionList',nq(l.items.length)+' associée'+(l.items.length>1?'s':'')+icon('right'),'link centerLink',key)
 let focus=num?'<div class="exactBanner"><span class="kicker">'+esc(part?.title||l.name)+'</span><p>'+esc(jump.a)+'</p>'+btn('locate','Voir le détail '+icon('right'),'link',num)+'</div>':''
 let visual=visuals(key)
 panel(l.name,'<article class="course" data-id="'+key+'"><div class="kicker">'+esc(l.t)+'</div>'+focus+'<div class="opener">'+coverImg+'<p>'+esc(l.lead)+'</p></div>'+(front?visual:'')+prose+(!front?visual:'')+'<aside class="memory"><div class="kicker">À toi de le dire</div>'+esc(l.tip)+'</aside>'+end+ (sequence.length>1?pager('lessonMove',x,sequence.length):'')+'</article>',$('#sheet').open&&!sibling)
 $('.course').sequence=sequence
 if(resume){all('.course details').forEach((el,i)=>el.open=opened.includes(i));$('#sheet').scrollTop=oldY}
 readingChanged=true;p.visited=unique([...p.visited,key]);copyReading();readCards(lessonIDs(l))
}
function practiceSettings(l){
 let n=Math.min(5,l.items.length)
 panel('Sur cette fiche','<div class="practice"><strong>'+esc(l.name)+'</strong>'+methodBar()+btn('lessonTest','Commencer · '+nq(n)+icon('arrow'),'primary',l.id)+btn('questionList','Choisir une question','link',l.id)+'</div>',true)
}
function relatedList(l){
 panel('Questions associées','<div class="list">'+l.items.map(n=>{const q=BANK[n-1];return item('fiche',null,q.free.prompt,'',q.id)}).join('')+'</div>',true)
}

function choiceNotes(q,e){
 const notes=new Map()
 for(let k of e.order){
  let j=AC.codes.indexOf(k),d=q.explain?.[j]||q.d
  if(d===q.a+' '+q.d)d=q.d
  let label=(q.key.includes(k)?'Juste · ':'À écarter · ')+q.choices[j]
  if(!notes.has(d))notes.set(d,[])
  notes.get(d).push(label)
 }
 return [...notes.entries()].map(([d,items])=>'<div class="explainBlock">'+items.map(x=>'<div>'+esc(x)+'</div>').join('')+'<p>'+esc(d)+'</p></div>').join('')
}
let draftTimeout
const methodName=m=>m==='free'?'Réponses libres':'QCM'
const photo=(i,alt='',cls='scene',eager=false)=>'<img src="'+IMAGES[i]+'" alt="'+esc(alt)+'" class="'+cls+'" data-pic="'+i+'" decoding="async" '+(eager?'fetchpriority="high"':'loading="lazy"')+'>'
function methodBar(help=false){
 if(active())return '<p class="small">Séance en cours · '+methodName(active().method)+'</p>'
 let opt=[['qcm','QCM','topic'],['free','Réponses libres','pen']]
 return '<div class="method"><div class="segment" role="group" aria-label="Format de réponse">'+opt.map(([k,l,i])=>btn('method',icon(i)+l,'',k,'aria-pressed="'+(k===D.prefs.method)+'"')).join('')+'</div>'+(help?'<p class="small">'+(D.prefs.method==='free'?'Dis la réponse à voix haute, puis saisis les idées clés. Tu peux aussi utiliser la dictée du clavier.':'Choisis parmi quatre propositions. Active la réflexion avant affichage dans les réglages.')+'</p>':'')+'</div>'
}
function moveTab(prior){
 const ns=$('.tabs'),n=tabs.findIndex(x=>x[0]===page),old=tabs.findIndex(x=>x[0]===prior)
 ns.style.setProperty('--pos',n);ns.style.setProperty('--prev',old>=0?old:n)
 if(old!==n)ns.classList.add('moving')
}
function datePicker(value){
 return '<div class="sched"><label for="date">Entretien facultatif</label><div class="dater"><div class="datebox">'+icon('cal')+'<span aria-hidden="true" id="dateText">'+(value?date(value+'T12:00'):'Choisir une date')+'</span><input type="date" id="date" value="'+esc(value)+'"></div>'+btn('clearDate',icon('no'),'round','', 'aria-label="Supprimer la date" '+(value?'':'hidden'))+'</div></div>'
}
function refreshDate(){
 let val=D.prefs.date;$('#dateText').textContent=val?date(val+'T12:00'):'Choisir une date'
 $('[data-a=clearDate]').hidden=!val
}
function cover(s,n,mins,text){
 let name=s?.mode==='endless'?'Sans limite':s&&!n?'Ton bilan':nq(n)
 return '<section class="dayCover"><div class="landscape">'+photo(10,'','scenery',true)+'<div class="lead"><div class="kicker">'+(s?'En cours · '+methodName(s.method):'Séance du jour')+'</div><h2>'+name+'</h2><b class="icontext">'+icon('time')+(s?.mode==='endless'?'À ton rythme':n?'Environ '+mins+' min':'Dernière correction')+'</b></div></div><div class="below">'+(s?'':methodBar())+'<div class="startrow">'+btn(s?'resume':'startNow',(s?'Reprendre':'Commencer')+icon('arrow'),'primary')+(s?btn('finish','Terminer','link'):btn('adapt',icon('gear')+'Adapter','link'))+'</div></div></section>'+(s||st.events.length||focusTheme.length?'<p class="small dailytext">'+esc(text)+'</p>':'')
}
function freeQuestion(s,q,e,header){
 return header+'<div class="enter"><div class="eyebrow">'+icon('pen')+esc(q.t)+'</div><h1 tabindex="-1" class="question" id="stem">'+esc(Oral.grid(q).prompt)+'</h1><label for="oralInput"><b>Ta réponse</b></label><textarea rows="4" id="oralInput" maxlength="1500" aria-describedby="hint" autocomplete="off" placeholder="Avec tes propres mots…">'+esc(e.text)+'</textarea><p id="hint" class="small">Tu peux dicter au clavier. Quelques mots suffisent si le sens est précis.</p>'+(exam()?'':'<p class="small">'+esc(s.reasons?.[e.id])+'</p>')+'</div><footer class="controls"><div class="row">'+(exam()?'<span></span>':check('doubt','J’hésite',e.doubt))+btn('skip','Je ne sais pas','link end')+'</div>'+btn('validate',exam()?'Enregistrer ma réponse':'Valider ma réponse','primary','',e.text?.trim()?'':'disabled')+'</footer>'
}
function gradeTitle(e){return e.grade==='check'&&e.self!==undefined?(e.self?'Correct · autoévalué':'À revoir · autoévalué'):Oral.labels[e.grade]}
function freeFeedback(q,e,live=false){
 const r=e.skip?{}:Oral.evaluate(q,e.text),g=Oral.grid(q),why=[...new Set([q.d,q.tip||q.a].filter(x=>x&&x!==g.answer))]
 const reason=r.grade!==e.grade&&!e.skip?Oral.evaluate(q,e.text,true).reason:r.reason
 const tone=e.ok?'mint':e.grade==='part'||e.grade==='check'?'cream':'pink'
 let self=e.grade==='check'&&e.self===undefined?'<section class="box gap"><strong>Avais-tu cette idée en tête ?</strong><p class="small">Ta réponse reste à confirmer tant que tu ne l’as pas évaluée. Une autoévaluation ne valide pas la maîtrise.</p><div class="grid">'+btn('known','Oui, je savais','tint',e.uid)+btn('unknown','Non, à revoir','secondary',e.uid)+'</div></section>':''
 return '<div class="verdict '+tone+'" '+(live?'id="verdict" role="status" tabindex="-1"':'')+'>'+icon(e.ok?'ok':tone==='cream'?'lamp':'no')+gradeTitle(e)+'</div><strong>'+esc(g.prompt)+'</strong><div class="written box"><div class="kicker">Ta réponse</div><p class="note">'+esc(e.skip?'Je ne sais pas':e.text)+'</p>'+(reason&&e.self===undefined?'<small>'+esc(reason)+'</small>':'')+'<hr><div class="kicker">Réponse attendue</div><p><strong>'+esc(g.answer)+'</strong></p></div>'+self+(why.length?'<h3>Pour comprendre</h3><p>'+esc(why[0])+'</p>':'')+lessonMedia(q)+(why.length>1&&(!lessonMedia(q)||why[1]!==q.tip)?'<div class="brief gap"><div class="eyebrow">'+icon('lamp')+'À retenir</div><p>'+esc(why[1])+'</p></div>':'')+learnLink(q)+'<details class="box"><summary>Ma note</summary>'+note(q)+'<small>Formulation d’entraînement · correction locale indicative.</small></details>'+(e.due?'<p class="small">Rappel le '+date(e.due,true)+' · '+esc(e.why)+'</p>':'')
}
function resolveAmbiguity(uid,b){
 let s=D.sessions.find(x=>x.events.some(e=>e.uid===uid)),e=s?.events.find(x=>x.uid===uid)
 if(!e||e.grade!=='check'||e.self!==undefined)return
 e.self=b;e.ok=b;e.doubt=true;e.why=b?'Autoévaluation · à confirmer sans aide':'À reprendre après comparaison';e.due=e.done+(b?day/2:day)
 save(s);update()
 if($('#sheet').open){
  let q=qOf(e);panel('Correction',freeFeedback(q,e)+methodBar()+btn('one','Retenter','primary',q.id))
  if(page==='result')render(scrollY)
 }else render(0)
}
function sessionBreakdown(s){
 if(s.method!=='free')return ''
 let a=s.events.filter(e=>e.done),pending=a.filter(e=>e.grade==='check'&&e.self===undefined)
 return '<div class="box gap"><b>Restitution sans choix</b><div class="pieces">'+Object.entries(Oral.labels).map(([k,l])=>{let n=a.filter(e=>e.grade===k&&e.self===undefined).length;return n?'<span>'+l+' · '+n+'</span>':''}).join('')+'</div>'+(a.some(e=>e.self!==undefined)?'<p class="small">Autoévaluations positives · '+a.filter(e=>e.self).length+' sur '+a.filter(e=>e.self!==undefined).length+'</p>':'')+(pending.length?'<small>Le score est provisoire. Ouvre les réponses à vérifier pour les évaluer.</small>'+btn('detail','Vérifier la première '+icon('right'),'link',s.uid+'/'+s.events.indexOf(pending[0])):'')+'</div>'
}
function progressMethods(events,pool){
 let q=events.filter(x=>x.e.method!=='free'),r=events.filter(x=>x.e.method==='free')
 let cardIDs=new Set(D.cards.map(a=>a.id)),num=pool.filter(x=>cardIDs.has(x.id)).length
 let controlled=unique(pool.filter(x=>st.concepts[x.c].state==='Maîtrisée'&&st.concepts[x.c].independent>=2).map(x=>x.c))
 return '<div class="box forms">'+bar('QCM réussis',q.filter(x=>x.e.ok).length,q.length)+bar('Restituées sans aide',r.filter(x=>x.e.ok&&!x.e.self&&!x.e.doubt).length,r.length)+bar('Cartes déjà évaluées',num,pool.length)+'<p class="small">Sur la période, '+r.filter(x=>x.e.grade==='part').length+' réponses partielles et '+r.filter(x=>x.e.self===true).length+' correctes par autoévaluation. Les cartes et la maîtrise couvrent tout l’historique.</p><strong>'+plural(controlled.length,'notion')+' en restitution durable</strong><small>Maîtrise dans le temps et au moins deux restitutions libres nettes espacées.</small>'+btn('recallFocus','Passer du QCM au rappel libre '+icon('right'),'link')+'</div>'
}
function extraAction(a,v,b){
 switch(a){
  case 'method':
   if(active()){toast('Le format reste fixe pendant une séance.');return true}
   D.prefs.method=v;save()
   if($('#configure')){all('[data-a=method]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===v));forecast()}
   else if($('#sheet').open&&$('[data-a=diagRun]'))diagnostic()
   else{render(scrollY);all('[data-a=method]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===v))}
   break
  case 'recallFocus':{
   if(active()){toast('Reprends ou termine la séance en cours.');break}
   D.prefs.method='free';save()
   let ids=national().filter(q=>st.concepts[q.c].choiceOK&&st.concepts[q.c].independent<2).map(q=>q.id)
   if(ids.length)targetedRun(ids);else configure('smart',{});break}
  case 'clearDate':$('#date').value='';D.prefs.date='';refreshDate();save();$('#date').focus();break
  case 'skip':if(evt()&&!evt().done)submit(true);break
  case 'known':case 'unknown':resolveAmbiguity(v,a==='known');break
  default:return false
 }
 return true
}
// Le clavier virtuel peut réduire le viewport visuel sans modifier le viewport de mise en page.
function keyboard(){
 let el=document.activeElement,writing=el?.matches('textarea,input:not([type=date],[type=checkbox],[type=radio],[type=file])')
 let vv=window.visualViewport
 root.classList.toggle('writing',!!writing)
 if(vv)root.style.setProperty('--keyboard',Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px')
 if(writing&&vv&&el.getBoundingClientRect().bottom>vv.height+vv.offsetTop-20)el.scrollIntoView({block:'center',behavior:'instant'})
}
window.visualViewport?.addEventListener('resize',keyboard)
document.addEventListener('focusin',()=>requestAnimationFrame(keyboard))
document.addEventListener('focusout',()=>requestAnimationFrame(keyboard))


// Une décision par niveau. Les préférences avancées restent dans le panneau.
let trainingMode='smart',focusScope='',bookTab='read',searchTerm='',subject='',onlyWeak=false,trendMode='all'
const clearViews=()=>{trainingMode='smart';focusScope=subject=searchTerm='';bookTab='read';onlyWeak=false;deck=null;trendMode='all'}
const subHead=(name,p)=>'<div class="row">'+btn('go',icon('back')+(p==='book'?'Réviser':'Progrès'),'link',p)+ib('settings','gear','Réglages')+'</div><h1>'+name+'</h1>'
const iconRow=(a,i,t,v='',attr='')=>btn(a,icon(i)+'<span class="grow">'+esc(t)+'</span>'+icon('right'),'slim',v,attr)
const weakQ=q=>{const f=st.concepts[q.c];return ['Fragile','À réactiver'].includes(f.state)||AC.review(f)||f.doubt||f.cardWeak}
const lessonWeak=l=>l.items.some(n=>weakQ(BANK[n-1]))
const shortList=l=>l.items.map(i=>BANK[i-1])
const illustration=(l,act='lesson',detail='',val=l.id)=>btn(act,photo(l.art,'','thumb')+'<span class="grow">'+esc(l.name)+(detail?'<small>'+esc(detail)+'</small>':'')+'</span>'+icon('right'),'item illustratedRow',val)
function homeLearn(){
 let due=deckDue(),last=st.events.findLast(x=>weakQ(x.q)&&lessonFor(x.q)),read=lessonMap.get(D.study.last),x=last?lessonFor(last.q):read||lessons.find(l=>!D.study.visited.includes(l.id))||lessons[0]
 let reminder=D.study.deck
 return '<h2>'+(last?'À consolider':read?'Reprendre':'Le carnet')+'</h2><div class="list">'+illustration(x,last?'explain':read?'resumeReading':'lesson',last?'Revoir cette notion':read?'Continuer la lecture':'Fiche illustrée',last?.q.id||x.id)+iconRow(reminder?'resumeDeck':'deck','cards',reminder?'Reprendre les cartes':due?plural(due,'carte')+' à revoir':'Cartes mémoire','today')+'</div>'
}
function quickSetup(){
 let mode=trainingMode
 return {mode,scope:'all',count:mode==='exam'?20:mode==='endless'?12:10,minutes:mode==='exam'?20:D.prefs.minutes,themes:focusScope?[focusScope]:[],subs:[],origin:'',level:0,fav:false,method:D.prefs.method}
}
function training(){
 let s=active(),q=s&&by.get(evt().id)
 if(s)return head('S’entraîner')+'<section class="studyHero resume">'+photo(pictureFor(q)??21,'','scenery',true)+'<div class="lead"><div class="kicker">En cours</div><h2>'+methodName(s.method)+'</h2><p>'+esc(q.t)+' · Question '+s.events.length+'</p>'+btn('resume','Reprendre '+icon('arrow'),'primary')+'</div></section>'+btn('finish','Terminer cette séance','link centerLink')
 let c=quickSetup(),pool=AC.filter(db,st,c,D),n=Math.min(c.count,pool.length),end=c.mode==='endless',examMode=c.mode==='exam'
 let list=[['smart','play','Classique'],['endless','endless','Sans limite'],['exam','exam','Conditions réelles']]
 let weak=pool.filter(weakQ),late=pool.filter(q=>st.concepts[q.c].overdue)
 let hint=examMode?'20 min · Correction au bilan':end?'Une question à la fois, à ton rythme.':nq(n)+' · Environ '+Math.max(1,Math.round(n*AC.estimate(st,pool,5,c.method).seconds/60))+' min'
 return head('S’entraîner')+'<section class="prep">'+methodBar()+btn('topics',art(focusScope?motif[focusScope]:0,'tinyArt')+'<span class="grow">'+esc(focusScope||'Tous les thèmes')+'</span>'+icon('right'),'scope')+'<div role="group" aria-label="Format de séance" class="types">'+list.map(([k,i,l])=>btn('styleMode',icon(i)+'<span>'+l+'</span>','',k,'aria-pressed="'+(k===c.mode)+'"')).join('')+'</div><div class="row caption"><span>'+hint+'</span>'+btn('tweak',icon('gear')+'<span>Options</span>','link configureBtn','','aria-label="Personnaliser la séance"')+'</div>'+btn('instant','Commencer'+(examMode?' · '+nq(n):'')+icon('arrow'),'primary')+'</section><div class="links group4">'+(weak.length?iconRow('boost','lamp',plural(unique(weak.map(q=>q.c)).length,'notion')+' à renforcer'):late.length?iconRow('rush','errors','Faire mes rappels'):iconRow('diag','target','Diagnostic'))+iconRow('paths','topic','Autres entraînements')+'</div>'
}
function moreTraining(){
 panel('Autres entraînements','<div class="list">'+[['diag','target','Diagnostic'],['timed','time','Contre la montre'],['mode','new','Questions inédites','new'],['missed','errors','Mes erreurs'],['weak','lamp','Points faibles'],['due','cal','Rappels du jour'],['favorites','star','Favoris'],['pending','play','À terminer'],['mode','topic','Séance par thème','topic'],['mode','smart','Révision intelligente','smart']].map(x=>iconRow(...x)).join('')+'</div>')
}
function chooseSubject(action,selected,all=true){
 panel('Thèmes','<div class="list">'+(all?['',...themes]:themes).map(x=>btn(action,art(motif[x]||0,'tinyArt')+'<span class="grow">'+esc(x||'Tous les thèmes')+'</span>'+((x===selected)?icon('ok'):icon('right')),'item',x,'aria-pressed="'+(x===selected)+'"')).join('')+'</div>')
}
let searchable,shownLessons=[]
function shelfList(){
 if(!searchable)searchable=new Map(lessons.map(l=>[l,plain([l.name,l.lead,l.tip,l.t,...l.parts.flatMap(p=>[p.title,p.body]),...shortList(l).flatMap(q=>[q.t,q.q,q.s,q.title,q.a,q.d,q.free.prompt,q.free.answer,...q.explain]),...(l.id==='pres'?presidents.flat():l.id==='dates'?chronology.flat():l.id==='map'?places.flat():[])].join(' '))]))
 let words=plain(searchTerm).split(/\s+/).filter(Boolean)
 let a=lessons.filter(l=>(!subject||l.t===subject||shortList(l).some(q=>q.t===subject))&&(!onlyWeak||lessonWeak(l))&&words.every(w=>searchable.get(l).includes(w)))
 if(words.length)a.sort((x,y)=>Number(plain(y.name).includes(plain(searchTerm)))-Number(plain(x.name).includes(plain(searchTerm))))
 shownLessons=a
 let old=lessonMap.get(D.study.last),first=!subject&&!words.length&&!onlyWeak
 let cont=first&&old?'<div class="list resumeRead">'+illustration(old,'resumeReading','Reprendre ma lecture')+'</div>':''
 if(!a.length)return '<p class="brief">Aucune fiche pour cette sélection.</p>'+btn('resetShelf','Voir toutes les fiches','link')
 if(first){
  const read=D.study.visited.length
  let picks=lessons.filter(l=>l!==old).sort((a,b)=>+lessonWeak(b)-+lessonWeak(a)||+D.study.visited.includes(a.id)-+D.study.visited.includes(b.id))
  const used=new Set()
  picks=picks.filter(l=>!used.has(l.t)&&used.add(l.t))
  return cont+'<div class="row"><h2>'+(picks.some(lessonWeak)?'Pour toi':'À découvrir')+'</h2>'+btn('allLessons','Tout voir '+icon('right'),'link small')+'</div><div class="shelf">'+picks.map(l=>btn('lesson',photo(l.art)+'<b>'+esc(l.name)+'</b>','booklet',l.id)).join('')+'</div><div class="row"><h2>Thèmes</h2><small>'+read+' / '+lessons.length+' consultées</small></div><div class="subjectGrid">'+themes.map(t=>{let group=lessons.filter(l=>l.t===t),n=group.filter(l=>D.study.visited.includes(l.id)).length;return btn('setSubject',art(motif[t],'tinyArt')+'<span class="grow">'+esc(t)+(n?meter(n,group.length):'')+'</span>'+icon('right'),'slim',t)}).join('')+'</div>'
 }
 return '<div class="row"><h2>'+plural(a.length,'fiche')+'</h2>'+btn('resetShelf','Tout effacer','link')+'</div><div class="list">'+a.map(l=>illustration(l,'lesson',lessonWeak(l)?'À renforcer':D.study.visited.includes(l.id)?'Déjà lue':l.t)).join('')+'</div>'
}
function refreshShelf(){
 if(!$('#shelfContent'))return
 $('#shelfContent').innerHTML=shelfList()
 $('#shelfContent').classList.toggle('match',!!searchTerm)
}
function library(){
 const reading=bookTab==='read'
 return head('Réviser')+'<div class="segment split" role="group" aria-label="Réviser">'+[['read','book','Comprendre'],['memory','cards','Mémoriser']].map(([k,i,l])=>btn('bookTab',icon(i)+l,'',k,'aria-pressed="'+(k===bookTab)+'"')).join('')+'</div><section id="bookview">'+(reading?'<div class="tools4"><label class="sr" for="searchAtlas">Chercher dans les fiches</label><input id="searchAtlas" placeholder="Chercher une notion…" type="search" value="'+esc(searchTerm)+'">'+ib('refine','gear','Filtrer les fiches','',!!subject||onlyWeak)+'</div>'+(onlyWeak||subject?btn('resetShelf',icon('no')+esc([subject,onlyWeak?'À renforcer':''].filter(Boolean).join(' · ')),'link'):'')+'<div id="shelfContent">'+shelfList()+'</div><div class="secondaryLinks">'+iconRow('comparisons','lamp','À ne pas confondre')+iconRow('openBank','topic','Toutes les questions')+'</div>':memoryShelf())+'</section>'
}
function refine(){
 panel('Filtrer les fiches','<div class="stack">'+select('atlasTheme','Thème',[['','Tous les thèmes'],...themes],subject)+check('weakCheckbox','À renforcer uniquement',onlyWeak)+btn('filterStudy','Afficher les fiches','primary')+btn('resetShelf','Effacer les filtres','link')+'</div>')
}
function overview(){
 const pool=national(),seen=new Set(),a=pool.filter(q=>!seen.has(q.c)&&seen.add(q.c))
 const got=a.filter(q=>st.concepts[q.c].state==='Maîtrisée'),weak=a.filter(weakQ),working=a.filter(q=>st.concepts[q.c].shown||st.concepts[q.c].cardWeak)
 return {a,got,weak,working}
}
function progress(){
 const {a,got,weak,working}=overview(),ratio=got.length/a.length,exposed=working.length/a.length
 const circ=(v,c,off=0)=>'<circle cx="60" cy="60" r="51" pathLength="100" stroke="'+c+'" stroke-dasharray="'+v*100+' 100" stroke-dashoffset="'+off+'"/>'
 let ring='<svg aria-hidden="true" class="gauge" viewBox="0 0 120 120">'+circ(1,'var(--line)')+circ(exposed,'var(--accent)')+circ(ratio,'var(--good)')+'</svg>'
 if(!st.events.length&&!D.cards.length&&!active())return head('Progrès')+'<section class="studyHero warmup">'+photo(71,'','scenery',true)+'<div class="lead"><div class="kicker">Point de départ</div><h2>Où en es-tu ?</h2><p>Un diagnostic sur les huit thèmes.</p>'+btn('diag','Me situer '+icon('arrow'),'primary')+'</div></section><div class="row"><h2>Mes notions</h2>'+ib('meaning','lamp','Comprendre mes indicateurs')+'</div><div class="list">'+iconRow('progressList','book','Explorer les thèmes','all')+iconRow('go','chart','Statistiques détaillées','analysis')+'</div>'
 const title=!working.length?'Premier repère':ratio>=.85?'Bases solides':ratio>=.5?'En bonne voie':working.length>0.25*a.length?'Consolidation':'Découverte'
 let advice=active()?['resume','Reprendre ma séance']:weak.length?['boostAll','Revoir mes points faibles']:deckDue()?['reviewDue','Réviser mes cartes']:!working.length?['diag','Faire le diagnostic']:a.some(q=>st.concepts[q.c].choiceOK&&!st.concepts[q.c].independent)?['recallFocus','Répondre sans les choix']:['startNow','Séance du jour']
 return head('Progrès')+'<div class="stats4"><div><section class="box summary4"><div class="prepLine"><div class="ring">'+ring+'<strong>'+Math.round(100*ratio)+'<small>%</small></strong></div><div><h2>'+title+'</h2><span>'+got.length+' / '+a.length+' notions maîtrisées</span>'+btn('progressList',weak.length?plural(weak.length,'notion')+' à renforcer':'Voir mes acquis','link',weak.length?'weak':'all')+'</div></div>'+btn(advice[0],advice[1]+icon('arrow'),'primary')+'</section><div class="row"><h2>Évolution</h2>'+ib('meaning','lamp','Comprendre mes indicateurs')+'</div><section class="box trend">'+format([['all','Tout'],['qcm','QCM'],['free','Libre'],['cards','Cartes']],'trend',trendMode)+'<div id="trend" aria-live="polite">'+trend()+'</div></section></div><div><div class="row"><h2>Par thème</h2><small>Maîtrise</small></div><div class="themeBars">'+themes.map(t=>{
 let items=themeConcepts(t),n=items.filter(q=>st.concepts[q.c].state==='Maîtrisée').length,w=items.filter(weakQ).length
 return btn('themeView','<span class="grow"><span class="row">'+esc(t)+'<span>'+n+' / '+items.length+'</span></span>'+meter(n,items.length)+'</span>'+icon('right'),'slim',t,w?'aria-label="'+esc(t)+', '+n+' maîtrisées sur '+items.length+', '+w+' à renforcer"':'')
 }).join('')+'</div><div class="secondaryLinks">'+iconRow('history','time','Mes séances')+iconRow('go','chart','Statistiques détaillées','analysis')+'</div></div></div>'
}
function trend(){
 let points=trendMode==='cards'?D.cards.filter(a=>by.get(a.id)?.kind!=='P').map(a=>[a.at,a.level>=2]):st.events.filter(x=>x.q.kind!=='P'&&(trendMode==='all'||(x.e.method||'qcm')===trendMode)).map(x=>[x.e.done,x.e.ok&&!(x.e.method==='free'&&(x.e.self||x.e.doubt))])
 let periods=Array.from({length:6},(_,i)=>{let end=new Date();end.setHours(0,0,0,0);end.setDate(end.getDate()+1-7*(5-i));let start=new Date(end);start.setDate(start.getDate()-7);let xs=points.filter(([t])=>t>=+start&&t<+end),ok=xs.filter(x=>x[1]).length;return {n:xs.length,ok,rate:xs.length?Math.round(ok*100/xs.length):null,date:start.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}})
 let last=periods[5],prev=periods[4],diff=last.rate-prev.rate
 if(!periods.some(p=>p.n))return '<p class="small gap">Aucune '+(trendMode==='cards'?'carte évaluée':'réponse')+' ces six dernières semaines.</p>'+btn(trendMode==='cards'?'reviewDue':trendMode==='free'?'recallFocus':'go','Commencer '+icon('arrow'),'link','play')
 return '<div class="change"><strong>'+(last.n?last.rate+' %':'—')+'</strong><span>'+(trendMode==='cards'?'Cartes bien mémorisées':trendMode==='free'?'Restitution sans aide':trendMode==='all'?'Réussite aux questions':'Réussite en QCM')+' · 7 jours</span></div><small>'+(prev.n&&last.n?(diff>0?'+':'')+diff+' pt par rapport aux 7 jours précédents':last.n?last.ok+' sur '+last.n+' cette semaine':'Aucune activité cette semaine')+'</small><div class="spark">'+periods.map(p=>'<div class="stick"><small>'+(p.n?p.rate+' %':'—')+'</small><div><i style="height:'+(p.rate||0)+'%"></i></div><small>'+p.date+'</small></div>').join('')+'</div>'
}
const themeConcepts=t=>[...new Map(national().filter(q=>q.t===t).map(q=>[q.c,q])).values()]
function themeView(t){
 let qs=themeConcepts(t),groups=[['Maîtrisées',q=>st.concepts[q.c].state==='Maîtrisée'],['À renforcer',weakQ],['À découvrir',q=>!st.concepts[q.c].shown&&!weakQ(q)],['En cours',q=>st.concepts[q.c].shown&&!weakQ(q)&&st.concepts[q.c].state!=='Maîtrisée']]
 panel(t,btn('practiceTheme','Travailler ce thème '+icon('arrow'),'primary',t)+groups.map(([name,filter])=>{
 let a=qs.filter(filter);if(!a.length)return ''
 return '<details class="gap"><summary>'+name+' · '+a.length+'</summary>'+a.map(q=>item('explain','book',q.free.prompt,lessonFor(q).name,q.id)).join('')+'</details>'
 }).join(''))
}
function action4(a,v,b){
 switch(a){
 case 'go':if(v==='book'&&page==='catalogue'){bookTab='read';go('book');break}return false
 case 'styleMode':trainingMode=v;render(scrollY);keepSelected(a,v);break
 case 'topics':chooseSubject('chooseTheme',focusScope);break
 case 'chooseTheme':focusScope=v;closeSheet(true);render(scrollY);break
 case 'instant':start(quickSetup());break
 case 'instantEndless':start({mode:'endless',count:12});break
 case 'boost':case 'boostAll':case 'rush':start({mode:'smart',themes:a==='boostAll'||!focusScope?[]:[focusScope],state:a==='rush'?'late':'weak',count:Math.min(8,AC.filter(db,st,{themes:a==='boostAll'||!focusScope?[]:[focusScope],state:a==='rush'?'late':'weak'},D).length)});break
 case 'paths':moreTraining();break
 case 'tweak':configure(trainingMode,quickSetup());break
 case 'bookTab':bookTab=v;render(0);keepSelected(a,v);animateIn($('#bookview'));break
 case 'setSubject':subject=v;render(0);break
 case 'refine':refine();break
 case 'filterStudy':subject=$('#atlasTheme').value;onlyWeak=$('#weakCheckbox').checked;closeSheet(true);render(0);break
 case 'resetShelf':subject=searchTerm='';onlyWeak=false;closeSheet(true);render(0);break
 case 'allLessons':panel('Toutes les fiches',themes.map(t=>'<h3>'+esc(t)+'</h3><div class="list">'+lessons.filter(l=>l.t===t).map(l=>illustration(l)).join('')+'</div>').join(''));break
 case 'openBank':lib=defLib();go('catalogue');break
 case 'resumeReading':lessonOpen(D.study.last,null,true);break
 case 'lesson':lessonOpen(v,null,false,false,!$('#sheet').open&&page==='book'&&(subject||searchTerm.trim()||onlyWeak)?shownLessons:lessons);break
 case 'lessonMove':{let el=$('.course'),l=lessonMap.get(el.dataset.id),group=el.sequence||lessons,next=group[group.indexOf(l)+Number(v)];if(next)lessonOpen(next.id,null,false,true,group);break}
 case 'lessonPractice':practiceSettings(lessonMap.get(v));break
 case 'questionList':relatedList(lessonMap.get(v));break
 case 'lessonTest':targetedRun(lessonIDs(lessonMap.get(v)),5);break
 case 'explain':{let q=by.get(v);if(q?.lesson)lessonOpen(q.lesson,q);else fiche(v);break}
 case 'locate':{let f=$('#f-'+v);if(f){f.closest('details').open=true;f.scrollIntoView({block:'start'});animateIn(f)}break}
 case 'zoomMap':zoomMap(+v);break
 case 'mapScale':{let img=$('.mapFull'),n=Math.max(1,Math.min(4,parseInt($('#zoomVal').textContent)/100+Number(v)));img.style.width=n*100+'%';$('#zoomVal').textContent=n*100+' %';all('[data-a=mapScale]').forEach(x=>x.disabled=n===1&&x.dataset.v==='-1'||n===4&&x.dataset.v==='1');break}
 case 'pinMap':$('#mapFocus').innerHTML=mapBody(+v);all('[data-a=pinMap]').forEach(x=>x.setAttribute('aria-pressed',x===b));animateIn($('#mapFocus i'));break
 case 'trend':trendMode=v;all('[data-a=trend]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#trend').innerHTML=trend();drawCharts();break
 case 'meaning':panel('Comment lire tes progrès ?','<h3>Maîtrise dans le temps</h3><p>Une notion demande au moins '+D.prefs.master+' réussites espacées sur '+plural(D.prefs.span,'jour')+' minimum, avec des formulations différentes quand elles existent. Lire ou retourner une carte ne suffit pas. Le pourcentage indique la part des notions maîtrisées.</p><h3>Sur six semaines</h3><p>Chaque barre regroupe sept jours. « Tout » réunit QCM et réponses libres. Une réponse libre hésitante ou autoévaluée ne compte pas comme un rappel autonome. Les cartes reflètent tes deux meilleures appréciations. Un tiret indique une période sans activité.</p><p>Les questions personnelles restent dans ton historique.</p>');break
 case 'themeView':themeView(v);break
 case 'practiceTheme':start({mode:'smart',count:8,themes:[v]});break
 case 'progressList':{let {a,weak,working,got}=overview()
 panel('Mes acquis',[['À renforcer',weak],['Maîtrisées',got],['En cours',working.filter(q=>!got.includes(q)&&!weak.includes(q))],['À découvrir',a.filter(q=>!working.includes(q))]].map(([label,qs],i)=>qs.length?'<details '+(!i?'open':'')+'><summary>'+label+' · '+qs.length+'</summary>'+unique(qs.map(q=>q.lesson)).map(k=>illustration(lessonMap.get(k),'explain',plural(qs.filter(q=>q.lesson===k).length,'notion'),qs.find(q=>q.lesson===k).id)).join('')+'</details>':'').join(''));break}
 case 'method':if($('#sheet').open&&!active()&&!$('#configure')&&!$('[data-a=diagRun]')){
  D.prefs.method=v;save();all('[data-a=method]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===v));pulse(b);break
 }return false
 default:return deckAction(a,v,b)
 }
 return true
}

let deck=null,gesture=null,pendingDeck=null,deckBusy=false,deckFilter=null,deckPreview=[],cardEpoch=0
const ratings=['À revoir','Difficile','Bien mémorisé','Parfaitement maîtrisé']
const lag=ms=>ms<3600000?Math.round(ms/60000)+' min':ms<day?Math.round(ms/3600000)+' h':new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1}).format(ms/day)+' j'
const deckDue=()=>db.filter(q=>!q.archived&&!q.hold&&st.questions[q.id]?.flash?.due<=Date.now()).length
const deckTypes={today:'Révisions du jour',bad:'À renforcer',new:'Nouvelles cartes',hard:'Cartes difficiles',all:'Révision générale',fav:'Mes favoris',due:'Rappels échus'}
function chooseCards(mode='today',theme='',count=10,ids=null,level=0,order='auto'){
 const now=Date.now(),filter=ids&&new Set(ids)
 let found=[]
 for(let q of db){
  if(q.archived||q.hold||filter&&!filter.has(q.id)||theme&&theme!==q.t||level&&level!==q.level)continue
  let r=st.questions[q.id],f=st.concepts[q.c],a=r.flash,due=a?.due<=now,weak=weakQ(q),hard=a?.level<2
  if(mode==='new'&&a||mode==='bad'&&!weak||mode==='hard'&&!hard||mode==='fav'&&!D.fav.includes(q.id)||mode==='due'&&!due||mode==='today'&&a&&!due)continue
  const rank=due?0:weak?1:f.overdue?2:!a?3:4
  found.push({q,rank,due:a?.due||0,level:a?.level??4})
 }
 let xs=AC.shuffle(found)
 if(order!=='random')xs.sort((a,b)=>(order==='hard'?a.level-b.level:0)||a.rank-b.rank||a.due-b.due)
 const used=new Set(),first=[],more=[]
 for(let x of xs){(used.has(x.q.c)&&x.rank!==0?more:first).push(x.q.id);used.add(x.q.c)}
 return [...first,...more].slice(0,count||Infinity)
}
function memoryShelf(){
 let d=D.study.deck,due=deckDue(),now=chooseCards('today'),a=d?'resumeDeck':'deck',v=now.length?'today':'all'
 let n=d?d.queue.length-d.rated.length:now.length||chooseCards('all').length
 let title=d?'Reprendre':now.length?'Aujourd’hui':'Révision libre'
 const hero='<div class="studyHero stackCover">'+photo(21,'','scenery',true)+'<div class="lead"><div class="kicker">Cartes mémoire</div><h2>'+title+'</h2><p>'+plural(n,'carte')+(d?n>1?' restantes':' restante':due?' · '+Math.min(due,n)+' à revoir':'')+'</p>'+btn(a,(d?'Continuer':'Commencer')+icon('arrow'),'primary',v)+'</div></div>'
 let groups=[...(d?[['today','cal']]:[]),['bad','lamp'],['new','new'],['hard','errors'],['all','cards'],['fav','star']]
 let seen=db.filter(q=>!q.archived&&!q.hold&&st.questions[q.id].flash).length
 return hero+'<div class="row"><h2>Autres séries</h2>'+'</div><div class="list">'+groups.map(([k,i])=>{let available=chooseCards(k,'',1).length;return available?iconRow('deck',i,deckTypes[k],k):''}).join('')+iconRow('deckTopics','topic','Par thème')+'</div>'+btn('deckOptions',icon('gear')+'Personnaliser une série','link centerLink')+(seen?'<small class="center">'+plural(seen,'carte')+' déjà évaluée'+(seen>1?'s':'')+'</small>':'')
}
function deckOptions(ids=null){
 deckFilter=ids
 panel('Ma série','<div class="stack" id="deckFilters">'+select('dt','Thème',[['','Tous les thèmes'],...themes],'')+select('ds','Cartes',Object.entries(deckTypes),ids?'all':'today')+select('dn','Quantité',[[5,'5 cartes'],[10,'10 cartes'],[20,'20 cartes'],[40,'40 cartes'],[0,'Toutes']],10)+select('dl','Difficulté',levels.map((x,i)=>[i,x]),0)+select('do','Ordre',[['auto','Priorités et diversité'],['hard','Difficulté en priorité'],['random','Aléatoire']],'auto')+'<small id="df" aria-live="polite"></small>'+btn('deckRun','Commencer','primary')+'</div>')
 deckForecast()
}
function deckForecast(){
 deckPreview=chooseCards($('#ds').value,$('#dt').value,+$('#dn').value,deckFilter,+$('#dl').value,$('#do').value)
 $('#df').textContent=deckPreview.length?plural(deckPreview.length,'carte')+' dans la série.':'Aucune carte disponible. Change la sélection.'
 $('[data-a=deckRun]').disabled=!deckPreview.length
}
function change4(b){if(b.closest('#deckFilters')){deckForecast();return true}return false}
function rememberDeck(){
 D.study.deck={index:deck.index,back:deck.back,queue:deck.queue.slice(),rated:[...deck.rated]}
}
function beginDeck(ids,force=false){
 if(!ids?.length){toast('Aucune carte disponible dans cette sélection.');return}
 if(!force&&D.study.deck){
  pendingDeck=ids
  panel('Une série est en pause','<div class="stack"><p>Les cartes déjà évaluées restent enregistrées.</p>'+btn('resumeDeck','Reprendre la série','primary')+btn('freshDeck','Commencer la nouvelle série','tint')+'</div>',true);return
 }
 deck={index:0,back:false,rated:new Set(),queue:ids};rememberDeck();save();openDeck()
}
function openDeck(){
 cardEpoch++;deckBusy=false;gesture=null;modalStack=[]
 panel('Cartes mémoire','<article class="cardDesk"><div class="row"><b id="cardIndex" aria-live="polite"></b><span id="star"></span></div><div id="advancement">'+meter(0,deck.queue.length)+'</div><div id="cardArea"></div><div id="ratezone"></div><div id="cardNav"></div><div id="footCard"></div></article>')
 showCard(0)
}
function showCard(direction=1){
 const d=deck,q=by.get(d.queue[d.index]),r=st.questions[q.id],n=d.queue.length,g=Oral.grid(q)
 const hint=visualFor(q,'cardArt')
 const cue='<span class="turnCue">'+icon('errors')+'Voir la réponse</span>'
 const back='<span class="plane reverse"><span class="kicker">Réponse</span><strong>'+esc(g.answer)+'</strong><span class="backDetail">'+hint+'<span>'+esc(q.d)+'</span></span><span class="turnCue">'+icon('errors')+'Revoir le recto</span></span>'
 const front='<span class="plane front"><span class="kicker">'+esc(q.t)+'</span><span class="frontText">'+esc(g.prompt)+'</span>'+cue+'</span>'
 $('#star').innerHTML=favButton(q)
 $('#cardIndex').textContent='Carte '+(d.index+1)+' / '+n
 $('#advancement i').style.width=(d.rated.size/n*100)+'%'
 $('#cardArea').innerHTML='<div class="turntable" data-stack="'+Math.min(2,n-d.index-1)+'"><div id="touch">'+btn('flip','<span class="plate">'+front+back+'</span>','flipBtn','','aria-pressed="'+d.back+'"')+'</div></div>'
 $('#cardNav').innerHTML='<div class="pager">'+btn('cardPrev',icon('back')+'<span>Préc.</span>','link','','aria-label="Carte précédente" '+(!d.index?'disabled':''))+btn('deckEnd','Bilan','link')+btn('cardNext','<span>Suite</span>'+icon('arrow'),'link','','aria-label="Carte suivante" '+(d.index===n-1?'disabled':''))+'</div>'
 $('#footCard').innerHTML='<small class="center">'+(r.flash?ratings[r.flash.level]+' · rappel le '+date(r.flash.due,true):'Première découverte')+'</small>'
 revealFace(false)
 $('#sheet').scrollTop=0
 const distance=direction*48
 motion($('#touch'),[{opacity:.4,transform:'translate3d('+distance+'px,10px,0) rotate('+(direction*3)+'deg) scale(.96)'},{opacity:1,transform:'none'}],direction?320:230,spring)
 if(direction)$('.flipBtn').focus({preventScroll:true})
}
function revealFace(switched){
 const d=deck,q=by.get(d.queue[d.index]),r=st.questions[q.id],on=d.back
 const button=$('.flipBtn')
 button.setAttribute('aria-pressed',String(on))
 button.setAttribute('aria-label',on?'Revoir la question. '+Oral.grid(q).answer+'. '+q.d:'Voir la réponse. '+Oral.grid(q).prompt)
 const front=$('.front'),back=$('.reverse')
 front.inert=on;back.inert=!on;front.setAttribute('aria-hidden',String(on));back.setAttribute('aria-hidden',String(!on))
 if(switched){rememberDeck();if(on)readCards([q.id]);else save()}
 $('#ratezone').innerHTML=on?(d.rated.has(q.id)?'<p class="brief">'+ratings[r.flash.level]+' · déjà évaluée</p>':'<div class="ratings" role="group" aria-label="Comment t’en es-tu souvenu ?">'+ratings.map((x,i)=>{const a=AC.cardDelay(r,i,D.prefs);return btn('rating',x+'<small>'+lag(a.due-a.at)+'</small>','g'+i,i)}).join('')+'</div>')+btn(q.lesson?'explain':'fiche',icon('book')+'Relire la notion','link centerLink',q.id):''
 if(on&&switched){cascade(all('#ratezone .ratings button'),90);motion($('.cardArt'),[{opacity:.15,transform:'scale(.89)'},{opacity:1,transform:'none'}],290,spring,165)}
}
function advanceDeck(finish=false){
 const d=deck
 if(!finish&&d.rated.size<d.queue.length){
  let x=d.queue.findIndex((id,i)=>i>d.index&&!d.rated.has(id))
  d.index=x>=0?x:d.queue.findIndex(id=>!d.rated.has(id))
  d.back=false;rememberDeck();save();showCard(1);return
 }
 let cards=[...d.rated].map(k=>st.questions[k].flash).sort((a,b)=>a.due-b.due)
 let weak=cards.filter(a=>a.level<2).map(a=>a.id),full=cards.length===d.queue.length
 if(full){delete D.study.deck;save()}
 panel('Bilan des cartes','<section class="deckReport"><div class="seal">'+icon(full?'ok':'cards')+'</div><h2>'+cards.length+' / '+d.queue.length+' évaluées</h2>'+meter(cards.length,d.queue.length)+(cards.length?ratings.map((l,i)=>bar(l,cards.filter(x=>x.level===i).length,cards.length)).join('')+'<p class="sub">Prochain rappel · '+date(cards[0].due,true)+'</p>':'<p>Retourne une carte pour évaluer ton souvenir.</p>')+'<div class="stack gap">'+(!full?btn('continueCards','Continuer la série','primary'):weak.length?btn('difficultCards','Revoir les cartes difficiles','primary'):btn('newDeck','Nouvelle série','primary'))+btn('finishDeck',full?'Terminer':'Reprendre plus tard','tint')+'</div></section>')
 celebrate($('.seal'))
}
function turnCard(dx=0,i=null){
 if(deckBusy||!$('.cardDesk'))return
 let d=deck,delta=dx<0?1:-1,id=d.queue[d.index],rating=i!==null
 if(!rating&&(d.index+delta<0||d.index+delta>=d.queue.length)){recenter();return}
 if(rating){
  if(!d.back||d.rated.has(id))return
  let a={id,...AC.cardDelay(st.questions[id],i,D.prefs)}
  d.rated.add(id);D.cards.push(a);rememberDeck()
  if(d.rated.size===d.queue.length)delete D.study.deck
  save();update();$('#advancement i').style.width=(d.rated.size/d.queue.length*100)+'%'
 }
 const epoch=++cardEpoch,node=$('#touch'),x=rating?[-100,-64,74,115][i]:Math.sign(dx)*Math.min(440,innerWidth)
 const y=rating?[30,9,-30,-70][i]:12
 deckBusy=true
 let exit=motion(node,[{transform:node.style.transform||'none',opacity:1},{transform:'translate3d('+x+'px,'+y+'px,0) rotate('+(Math.sign(x)*(rating?10:15))+'deg) scale('+(rating?.83:.96)+')',opacity:0}],rating?210:180,'cubic-bezier(.36,.03,.69,.78)')
 function apply(){
  if(epoch!==cardEpoch)return
  deckBusy=false
  if(!node.isConnected||d!==deck)return
  if(rating)advanceDeck()
  else{d.index+=delta;d.back=false;rememberDeck();save();showCard(delta)}
 }
 if(exit){
  // L’onglet peut passer en arrière-plan au moment de la note.
  let done=false
  const settleCard=()=>{if(!done){done=true;apply()}}
  exit.finished.then(settleCard,settleCard);setTimeout(settleCard,350)
 }else apply()
}
function recenter(){
 let el=$('#touch');if(!el)return
 let old=el.style.transform;el.style.transform=''
 if(old)motion(el,[{transform:old},{transform:'none'}],300,spring)
}
function deckAction(a,v,b){
 if(deckBusy&&$('.cardDesk')&&a!=='close')return true
 switch(a){
  case 'deck':case 'reviewDue':{let kind=a==='reviewDue'?'today':v||'today',ids=chooseCards(kind);beginDeck(!ids.length&&kind==='today'?chooseCards('all'):ids);break}
  case 'deckTopics':chooseSubject('deckTheme',null,false);break
  case 'deckTheme':beginDeck(chooseCards('all',v));break
  case 'deckOptions':deckOptions();break
  case 'resumeDeck':if(D.study.deck){deck={...D.study.deck,rated:new Set(D.study.deck.rated)};openDeck()}break
  case 'freshDeck':beginDeck(pendingDeck,true);break
  case 'lessonDeck':beginDeck(chooseCards('all','',10,lessonIDs(lessonMap.get(v))));break
  case 'deckSelection':deckOptions(filterList);break
  case 'deckRun':beginDeck(deckPreview);break
  case 'flip':deck.back=!deck.back;revealFace(true);break
  case 'rating':turnCard(0,+v);break
  case 'cardNext':turnCard(-1);break
  case 'cardPrev':turnCard(1);break
  case 'deckEnd':advanceDeck(true);break
  case 'continueCards':{let i=deck.queue.findIndex((id,k)=>k>=deck.index&&!deck.rated.has(id));deck.index=i<0?deck.queue.findIndex(id=>!deck.rated.has(id)):i;deck.back=false;rememberDeck();save();openDeck();break}
  case 'difficultCards':beginDeck([...deck.rated].filter(k=>st.questions[k].flash.level<2),true);break
  case 'newDeck':beginDeck(chooseCards('today').length?chooseCards('today'):chooseCards('all'),true);break
  case 'finishDeck':closeSheet(true);update();render(scrollY);break
  default:return false
 }
 return true
}
document.addEventListener('keydown',e=>{
 if(!$('.cardDesk')||e.altKey||e.ctrlKey||e.metaKey||deckBusy)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turnCard(e.key==='ArrowRight'?-1:1)}
 if(deck.back&&/^[1-4]$/.test(e.key))turnCard(0,Number(e.key)-1)
})
let skipTap=0
document.addEventListener('click',e=>{if(e.detail!==0&&performance.now()<skipTap&&e.target.closest('#touch')){e.preventDefault();e.stopImmediatePropagation()}},true)
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||deckBusy)return
 const el=e.target.closest('.flipBtn')
 if(!el)return
 skipTap=0;gesture={el,x:e.clientX,y:e.clientY,id:e.pointerId,t:performance.now()}
 el.setPointerCapture?.(e.pointerId)
})
document.addEventListener('pointermove',e=>{
 let s=gesture;if(!s||s.id!==e.pointerId)return
 const x=e.clientX-s.x,y=e.clientY-s.y
 if(!s.drag&&Math.hypot(x,y)<7)return
 if(!s.drag&&Math.abs(y)>Math.abs(x)){gesture=null;return}
 s.drag=true
 const edge=x>0?deck.index===0:deck.index===deck.queue.length-1
 let dx=x*(edge?.19:1)
 if(!reduced()&&$('#touch'))$('#touch').style.transform='translate3d('+dx+'px,'+Math.max(-24,Math.min(24,y*.2))+'px,0) rotate('+Math.max(-12,Math.min(12,dx/15))+'deg)'
})
document.addEventListener('pointercancel',()=>{if(gesture?.drag)recenter();gesture=null})
document.addEventListener('pointerup',e=>{
 const s=gesture
 if(!s||s.id!==e.pointerId)return
 gesture=null
 let x=e.clientX-s.x,y=e.clientY-s.y
 if(!s.drag&&Math.abs(x)<12)return
 skipTap=performance.now()+360
 if(Math.abs(x)>Math.abs(y)*1.15&&(Math.abs(x)>Math.min(70,s.el.offsetWidth*.18)||Math.abs(x)>26&&Math.abs(x)/(performance.now()-s.t)>.55))turnCard(x)
 else recenter()
})


// Une grammaire commune pour l’arrivée, le retour, le geste et la confirmation.
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)'),reduced=()=>!D.prefs.motion||lowMotion.matches
const spring='cubic-bezier(.18,.83,.31,1.12)',settle='cubic-bezier(.2,.8,.2,1)'
const running=new Set()
function motion(el,frames,duration=260,easing=settle,delay=0){
 if(!el?.animate||reduced())return null
 const a=el.animate(frames,{duration,easing,delay,fill:'backwards'})
 running.add(a);a.finished.then(()=>running.delete(a),()=>running.delete(a))
 return a
}
lowMotion.addEventListener('change',()=>{if(reduced())for(let a of running)a.finish()})
function animateIn(el,d=0,x=0){return motion(el,[{opacity:.22,transform:'translate3d('+x+'px,7px,0)'},{opacity:1,transform:'none'}],235,settle,d)}
function cascade(nodes,delay=0){nodes.slice(0,7).forEach((el,i)=>animateIn(el,delay+Math.min(i*29,145)))}
function pulse(el){motion(el,[{transform:'scale(.95)'},{transform:'scale(1.02)',offset:.67},{transform:'none'}],210,spring)}
function keepSelected(a,v){
 let el=all('[data-a='+a+']').find(x=>x.dataset.v===v)
 el?.focus({preventScroll:true});pulse(el?.querySelector('svg')||el)
}
function drawCharts(){
 motion($('.gauge'),[{opacity:.4,transform:'rotate(-116deg) scale(.93)'},{opacity:1,transform:'rotate(-90deg) scale(1)'}],460,spring)
 all('.gauge circle').slice(1).forEach(e=>motion(e,[{strokeDasharray:'0 100'},{strokeDasharray:e.getAttribute('stroke-dasharray')}],640))
 all('.stick i,.themeBars .meter i,.deckReport .meter i').forEach((e,i)=>motion(e,[{transform:e.closest('.stick')?'scaleY(.04)':'scaleX(.04)'},{transform:'none'}],430,settle,Math.min(i,8)*28))
}
function celebrate(el){
 if(!el)return
 motion(el,[{opacity:.2,transform:'scale(.77) rotate(-8deg)'},{opacity:1,transform:'none'}],420,spring)
 if(reduced())return
 let host=el.closest('.deckReport,.resultHero')||el
 for(let i=0;i<8;i++){
  let ray=document.createElement('i');ray.setAttribute('aria-hidden','true');ray.className='ray'
  host.append(ray);ray.style.left=(el.offsetLeft+el.offsetWidth/2)+'px';ray.style.top=(el.offsetTop+el.offsetHeight/2)+'px'
  let a=motion(ray,[{transform:'rotate('+45*i+'deg) translateY(36px) scale(.3)',opacity:0},{opacity:1,offset:.32},{transform:'rotate('+45*i+'deg) translateY(66px)',opacity:0}],490,settle,80)
  if(a)a.finished.then(()=>ray.remove(),()=>ray.remove());else ray.remove()
 }
}
function motionPage(prior){
 if(prior!==page){
  const before=tabs.findIndex(x=>x[0]===prior),after=tabs.findIndex(x=>x[0]===page)
  for(const el of all('#app>.prep,#app>.split,#bookview,#app>.stats4,#app>.dayCover'))animateIn(el,15,before>=0&&after>=0?Math.sign(after-before)*12:0)
  cascade(all('.group4>button,.themeBars>button,.secondaryLinks>button'))
  if(page==='result')celebrate($('.score'))
 }
 if(page==='chart')drawCharts()
 if(page==='quiz'){
  const ok=$('.verdict.mint'),bad=$('.verdict.pink')
  if(ok)pulse(ok.querySelector('svg'))
  if(bad)motion(bad,[{transform:'translateX(-4px)'},{transform:'translateX(3px)'},{transform:'none'}],230)
  else if(!$('#verdict'))cascade(all('.choice'))
 }
}
let closing=null
function stageSheet(wasOpen,sub){
 if(closing){let a=closing;closing=null;a.cancel()}
 let el=$('.sheetbody')
 if(wasOpen)animateIn(el,0,sub?23:9)
 if($('.deckReport'))drawCharts()
 cascade(all('.sheetbody>.list>.slim,.sheetbody>.practice>button'))
}
function restoreLayer(){all('#sheet [data-a=method]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===D.prefs.method));animateIn($('.sheetbody'),0,-14);if($('.course'))rememberScroll()}
function dismissPanel(){
 if(closing)return
 let nested=modalStack.length>0,el=$(nested?'.sheetbody':'#sheet')
 closing=motion(el,[{opacity:1,transform:'none'},{opacity:.1,transform:nested?'translateX(20px)':'translateY(25px)'}],135,'ease-in')
 if(!closing){closeSheet();return}
 let a=closing;a.finished.then(()=>{if(a===closing){closing=null;closeSheet()}},()=>{if(a===closing)closing=null})
}
$('#sheet').oncancel=e=>{e.preventDefault();dismissPanel()}
document.addEventListener('toggle',e=>{
 if(e.target.matches?.('details[open]')){cascade([...e.target.children].slice(1,4));if(e.target.closest('.course'))rememberScroll()}
},true)
document.addEventListener('change',e=>{if(e.target.name==='pick'&&e.target.checked)pulse(e.target.closest('.choice'))})
document.addEventListener('click',e=>{const b=e.target.closest('button:not(:disabled)');if(b?.matches('.segment button,.round,.link,.slim'))pulse(b.querySelector('svg')||b)},true)


function targetedRun(ids,count=10){
 start({mode:'topic',count:Math.min(count,ids.length),ids:unique(ids),target:true})
}
function byFamily(id){return db.filter(q=>q.c===by.get(id)?.c&&!q.archived&&!q.hold).map(q=>q.id)}
function confirmPanel(title,text,action,v='',label='Confirmer'){panel(title,'<p>'+esc(text)+'</p>'+btn(action,label,'danger gap',v)+btn('close','Annuler','secondary'),true)}
function handle(a,v,b){
 if(expired())return
 if(exam()&&!['exit','close','stop','validate','skip','export'].includes(a))return
 if(action4(a,v,b)||extraAction(a,v,b))return
 switch(a){
 case 'go':update();go(v);break
 case 'back':go(page==='settings'&&from!=='settings'&&from!=='quiz'?from:'home',returnID,true);break
 case 'settings':go('settings');break
 case 'close':dismissPanel();break
 case 'startNow':start(autoConfig());break
 case 'adapt':configure('smart',autoConfig(),true);break
 case 'diag':diagnostic();break
 case 'diagRun':start({mode:'topic',count:+v,diag:true,ids:national().map(q=>q.id)});break
 case 'resume':{let y=active()?.y||0;if(active()){go('quiz');scrollTo(0,y)}break}
 case 'exit':exitQuiz();break
 case 'finish':confirmPanel('Terminer la séance ?','Les réponses validées seront conservées. Tu pourras reprendre les questions sans réponse.','stop','','Voir le bilan');break
 case 'stop':finish('stop');break
 case 'reveal':evt().visible=true;save(active());render();break
 case 'fav':if(D.fav.includes(v))D.fav=D.fav.filter(x=>x!==v);else D.fav.push(v)
  b.outerHTML=favButton(by.get(v));save();if($('#libraryList'))rerun();break
 case 'validate':submit();break
 case 'next':next();break
 case 'review':replay=v;render(scrollY);break
 case 'retry':targetedRun(D.sessions.find(x=>x.uid===v).events.filter(x=>x.done&&!x.ok).map(e=>e.id),10000);break
 case 'result':replay='';go('result',v);break
 case 'detail':{let [uid,i]=v.split('/'),e=D.sessions.find(x=>x.uid===uid).events[+i];if(e.done){let q=qOf(e);D.reads.push({id:q.id,at:Date.now()});save(null,false,true);panel('Correction',feedback(q,e)+methodBar()+btn('one','Retenter','primary',q.id))}break}
 case 'mode':configure(v);break
 case 'timed':configure('topic',{timed:true,count:10,minutes:10});break
 case 'general':configure('topic',{});break
 case 'discover':closeSheet(true);go('play');break

 case 'favorites':configure('topic',{scope:'all',fav:true});break
 case 'due':configure('errors',{scope:'national'});break
 case 'weak':configure('errors',{scope:'national',early:true,weak:true});break
 case 'missed':configure('errors',{scope:'national',early:true,onlyMiss:true});break
 case 'duration':config.byTime=true;config.minutes=+v;all('[data-a=duration]').forEach(x=>x.setAttribute('aria-pressed',x===b));forecast();break
 case 'clearConfig':configure(config.mode,{});break
 case 'launch':forecast();if(!config.timed&&!config.weak&&!config.onlyMiss)D.prefs.config[config.mode]={...config,adapt:false};start(config);break
 case 'filters':panel('Filtres et tri',filters(lib)+'<div class="stack top">'+select('state','Suivi',[['','Tous les états'],['pending','À terminer'],['weak','Fragiles ou à réactiver'],['bad','Erreurs à corriger'],['late','Rappels échus']],lib.state)+select('sort','Trier par',[['default','Thème et chapitre'],['wrong','Erreurs'],['lost','Oublis'],['old','Plus anciennes révisions'],['level','Difficulté']],lib.sort)+btn('applyFilters','Voir les résultats','primary')+btn('clearLib','Effacer les filtres','link')+'</div>');break
 case 'applyFilters':getFilters(lib);lib.state=$('#state').value;lib.sort=$('#sort').value;delete lib.ids;closeSheet(true);rerun();break
 case 'clearLib':lib=defLib();closeSheet(true);render();break
 case 'paging':lib.page+=+v;$('#libraryList').innerHTML=libraryList();$('#find').scrollIntoView();break
 case 'pending':lib={...defLib(),state:'pending'};go('catalogue');break
 case 'selection':targetedRun(filterList);break
 case 'index':lib={...defLib(),ids:indices[+v]};go('catalogue');break
 case 'one':targetedRun([v]);break
 case 'family':targetedRun(byFamily(v),1);break
 case 'fiche':fiche(v);break
 case 'comparisons':comparisons();break
 case 'compareTest':targetedRun(compareSets[+v][2].flatMap(n=>byFamily(BANK[n-1].id)),4);break
 case 'editor':editor(v);break
 case 'archive':confirmPanel('Archiver cette question ?','Les anciennes tentatives resteront consultables.','yesArchive',v,'Archiver');break
 case 'yesArchive':archive(v);update();save();closeSheet(true);render();break
 case 'history':historyPanel();break
 case 'range':range=+v;render(scrollY);break

 case 'skin':case 'text':D.prefs[a]=a==='text'?+v:v;appearance();save();render(scrollY);$('[data-a='+a+'][aria-pressed=true]')?.focus({preventScroll:true});break
 case 'pace':pacePanel();break
 case 'applyPace':{
 let values=$('#intervals').value.split(',').map(Number)
 if(values.length!==6||!values.every(x=>num(x,1,365))){$('#intervals').setCustomValidity('Indique six nombres entiers de 1 à 365.');$('#intervals').reportValidity();return}
 Object.assign(D.prefs,{intervals:values,span:int($('#span').value,1,90),master:int($('#master').value,2,15),pace:+$('#speed').value})
 let recalc=$('#recalc').checked
 if(recalc){for(let q of db){let f=st.concepts[q.c],e=st.events.findLast(x=>x.q.c===q.c)?.e;if(e?.v===2&&e.ok&&!e.doubt&&f.credit===e.done){e.due=e.done+Math.max(AC.review(f)?day:0,AC.ms(D.prefs,f.n));e.why='Rythme modifié sur demande'}}}
 save(null,recalc,false,recalc?null:undefined);update();closeSheet(true);toast('Rythme enregistré');break}
 case 'export':case 'share':exportData(a==='share');break
 case 'import':$('#importer').click();break
 case 'old':{let raw=localStorage.getItem('atelier-civique.qcm.1');if(raw)previewData(raw);else panel('Ancienne version','<p>Aucune V1 visible depuis ce navigateur. Exporte un fichier JSON dans l’ancienne application, puis importe-le ici.</p>'+btn('import','Importer le fichier','primary'));break}
 case 'rollback':queue.then(async()=>{let b=idb?await request(idb.transaction('backup').objectStore('backup').get('before')):memoryCopy;if(b)previewData(b,true);else panel('Copie de retour','Aucun import à annuler.')});break
 case 'merge':replaceAll(merge(parseData(D),preview));break
 case 'replace':confirmPanel('Remplacer les données ?','Ta progression actuelle sera remplacée par cette sauvegarde.','replaceOK','','Remplacer');break
 case 'replaceOK':replaceAll(preview);break
 case 'reset':panel('Réinitialiser','<div class="list">'+[['sessions','Séances et mémorisation'],['notes','Notes privées'],['fav','Favoris'],['all','Toutes les données de cette version']].map(([k,l])=>item('resetAsk','errors',l,'',k)).join('')+'</div>');break
 case 'resetAsk':confirmPanel('Effacer cette sélection ?','Cette opération efface la sélection et la copie de retour. Exporte un fichier avant de continuer.','resetOK',v,'Effacer');break
 case 'resetOK':{let x=clone(D);if(v==='all')x=AC.defaults();else if(v==='sessions'){x.sessions=[];x.reads=[];x.cards=[];x.study={visited:[]};x.prefs.diagnosed=false}else x[v]=v==='notes'?{}:[];replaceAll(x,false);break}
 case 'verify':verify();navigator.storage?.persist?.().catch(()=>{});break
 case 'applyUpdate':if(!active()&&swReg?.waiting){navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});swReg.waiting.postMessage('activate')}break
 }
}
document.addEventListener('click',ev=>{
 let b=ev.target.closest('[data-a]');if(!b||b.disabled)return
 if(b.dataset.a==='next'&&ev.detail>0&&performance.now()-lastAction<350)return
 try{handle(b.dataset.a,b.dataset.v||'',b)}catch(err){console.error(err);if($('#sheet').open)panel('Action impossible',esc(err.message),true);else toast(err.message)}
})
document.addEventListener('change',ev=>{
 let b=ev.target;if(expired())return
 if(change4(b))return
 if(b.name==='pick'&&active()&&!evt().done){
  let e=evt();e.pick=all('input[name=pick]:checked').map(el=>e.order[+el.value])
  $('[data-a=validate]').disabled=!e.pick.length
  if(b.type==='checkbox')$('#picked').textContent=e.pick.length+' choix sur 4'
  logTime();restartTime();save(active());return
 }
 if(b.id==='doubt'&&evt()){evt().doubt=b.checked;save(active());return}
 if(b.id==='timingOff'){forecast();configure(config.mode,{...config,timed:false});return}
 if(b.closest('#configure')){forecast();return}
 if(b.id==='importer'&&b.files.length){let f=b.files[0];b.value='';if(f.size>100000000){panel('Fichier trop lourd','Choisis une sauvegarde JSON de moins de 100 Mo.');return}f.text().then(x=>previewData(x)).catch(()=>panel('Lecture impossible','Essaie une autre sauvegarde.'));return}
 if(page==='settings'&&!$('#sheet').open){
 let p=D.prefs
 if(b.id==='daily')p.minutes=+b.value
 if(b.id==='date'){p.date=b.value;refreshDate()}
 if(b.id==='reduce')p.motion=!b.checked
 if(b.id==='think')p.think=b.checked
 if(b.hasAttribute('data-day')){p.days=all('[data-day]:checked').map(x=>+x.dataset.day);b.closest('details').querySelector('summary').textContent='Jours disponibles · '+p.days.length}
 appearance();save()
 }
})
document.addEventListener('input',ev=>{
 let b=ev.target
 if(b.id==='oralInput'&&evt()&&!evt().done){evt().text=b.value;$('[data-a=validate]').disabled=!b.value.trim();clearTimeout(draftTimeout);draftTimeout=setTimeout(checkpoint,450)}
 if(b.id==='searchAtlas'){searchTerm=b.value;refreshShelf()}
 if(b.id==='find'){lib.term=b.value;rerun()}
 if(b.id==='count'||b.id==='minutes'){config.byTime=false;all('[data-a=duration]').forEach(x=>x.setAttribute('aria-pressed','false'));forecast()}
 if(b.id==='intervals')b.setCustomValidity('')
 if(b.dataset.note){D.notes[b.dataset.note]=b.value;save()}
})
document.addEventListener('submit',ev=>{ev.preventDefault();if(ev.target.id==='own')ownSubmit(ev.target)})
document.addEventListener('toggle',ev=>{if(ev.target.closest?.('#sheet')&&ev.target.open&&ev.target.querySelector('[data-a=compareTest]')){let i=ev.target.querySelector('[data-a=compareTest]').dataset.v;for(let n of compareSets[+i][2]){D.reads.push({at:Date.now(),id:BANK[n-1].id});save(null,false,true)}}},true)
function checkpoint(){rememberScroll();if(page==='quiz'&&active()){logTime();active().y=Math.round(scrollY);save(active())}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint();else{ticker();restartTime();verify()}})
addEventListener('pagehide',checkpoint);addEventListener('pageshow',()=>{if(st){ticker();restartTime()}})
async function init(){
 try{await openDB()}catch{idb=null;warning('Stockage indisponible. Exporte ta progression avant de fermer.')}
 update();appearance();page=active()?'quiz':'home';history.replaceState({page},'')
 render(active()?.y||0);ticker();setInterval(ticker,350);setInterval(()=>{if(!document.hidden&&pauseTime){checkpoint();restartTime()}},12000)
 offline()
}
init().catch(err=>{$('#app').textContent='Ouverture impossible. Recharge la page. '+err.message})

