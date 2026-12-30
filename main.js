/* Moteur pur. Les heures sont absolues, les jours d'exercice locaux. */
const AC=(()=>{
const day=86400000, codes=['a','b','c','d'], modes={endless:'Sans limite',exam:'Conditions réelles',topic:'Par thématique',errors:'Questions ratées',new:'Jamais vues',smart:'Révision intelligente'}
const plain=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('œ','oe').replace(/[’']/g,' ').trim()
const unique=a=>[...new Set(a)], stamp=t=>{let d=new Date(t);return [d.getFullYear(),... [d.getMonth()+1,d.getDate()].map(x=>('0'+x).slice(-2))].join('-')}
function shuffle(a,r=Math.random){a=a.slice();for(let i=a.length-1;i;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const correct=(q,p)=>p.length===q.key.length&&q.key.every(id=>p.includes(id))
const median=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?(a[(a.length-1)>>1]+a[a.length>>1])/2:0}
const ms=(p,n)=>Math.round(p.intervals[Math.min(p.intervals.length-1,Math.max(0,n-1))]*day*p.pace)
const defaults=()=>({format:'atelier-civique-qcm/2',prefs:{skin:'auto',text:100,motion:true,think:false,minutes:5,days:[1,2,3,4,5,6,0],date:'',pace:1,master:3,span:7,intervals:[1,3,7,14,30,60],diagnosed:false,config:{}},sessions:[],fav:[],personal:[],notes:{},reads:[]})
function blank(){return {shown:0,done:0,ok:0,n:0,wrong:0,fix:0,miss:0,due:0,last:0,first:0,lastDay:'',credit:0,seen:new Set(),passed:new Set(),lapses:0}}
function mastered(r,p,n){return r.n>=p.master&&r.credit-r.first>=p.span*day&&(n<2||r.passed.size>=2)}
const review=r=>r.miss>0&&r.fix<2
function status(r,p,n,t){
 if(!r.shown)return 'Jamais vue'
 if(r.unfinished)return 'À terminer'
 if(r.lost||mastered(r,p,n)&&r.due<=t)return 'À réactiver'
 if(r.doubt||review(r)||!r.n)return 'Fragile'
 return mastered(r,p,n)?'Maîtrisée':'En consolidation'
}
// A displayed question, a reading and a completed answer are separate exposures.
function credit(r,e,p,n,write=false){
 const t=e.done, was=mastered(r,p,n)
 r.done++;r.unfinished=false;r.ok+=+e.ok;r.doubt=!!e.doubt
 let reason,due
 if(!e.ok){
  r.wrong++;r.lapses+=+was;r.lost=was||r.lost;r.miss=t;r.fix=0;r.n=r.first=r.credit=0;r.passed.clear()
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
 for(let [k,r] of Object.entries(concepts)){r.state=status(r,D.prefs,sizes[k],now);r.overdue=!!r.due&&r.due<=now}
 return {questions,concepts,events,days,mistakes,sizes,lastTheme,by}
}
function origin(q){return q.kind==='E'?(q.q===q.original?'E':'F'):q.kind==='L'?'L':q.kind==='P'?'P':'A'}
function filter(db,st,c,D){
 return db.filter(q=>{
  const r=st.questions[q.id],f=st.concepts[q.c]
  if(q.hold||q.archived||c.ids&&!c.ids.includes(q.id))return false
  if(c.diag&&q.kind==='P')return false
  if(c.fav&&!D.fav.includes(q.id)||c.level&&q.level!==+c.level||c.themes?.length&&!c.themes.includes(q.t)||c.subs?.length&&!c.subs.includes(q.s))return false
  if(c.origin&&c.origin!==origin(q)&&!(c.origin==='O'&&q.kind==='E'))return false
  if(c.term&&!plain([q.q,q.s,q.t,q.id,q.title,D.notes[q.id]].join(' ')).includes(plain(c.term)))return false
  if(c.mode==='new'&&r.shown)return false
  if(c.mode==='errors'&&!(review(f)||f.doubt||f.lost||f.overdue))return false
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
   let due=f.overdue||f.unfinished,weak=review(f)||f.doubt||f.lost
   let group=due?'due':!f.shown?'fresh':'keep'
   let smart=c.mode==='smart'||c.mode==='errors',tier=slot===group?0:due?1:!f.shown?2:weak?3:4
   // Priorité aux thèmes qui n'ont aucun autre moyen d'entrer dans le test.
   let rank=[c.mode==='exam'||c.diag?times:0,c.diag?+((times%2===parity.get(q.t))!==!!q.app):0,
     +(last===q.c),+(used.has(q.c)),smart?tier:0,+(oldC.has(q.c)),times,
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
 let e={uid:s.uid+'-'+s.events.length,id:q.id,v:q.v,order:shuffle(codes,random),pick:[],at:time,spent:0,done:0,doubt:false,visible:!think||s.mode==='exam'}
 s.events.push(e);return e
}
function validate(e,q,st,p,t){
 if(e.done||!e.pick.length)return false
 e.done=t;e.ok=correct(q,e.pick);e.extra=e.pick.filter(i=>!q.key.includes(i));e.missing=q.key.filter(i=>!e.pick.includes(i))
 let c=st.concepts[q.c]
 credit(c,e,p,st.sizes[q.c],true);return true
}
function result(s,by){
 let groups={},ok=0,total=0,answered=0
 s.plan.forEach((id,i)=>{let e=s.events[i];if(!e?.done&&s.mode!=='exam')return
 let g=groups[by.get(id).t]||={ok:0,total:0};g.total++;total++;if(e?.done){answered++;if(e.ok){g.ok++;ok++}}})
 return {ok,total,groups,answered}
}
function estimate(st,pool,min){
 const time=q=>q.app?'cas':q.key.length>1?'multi':'simple'
 let med={},init={simple:30,multi:45,cas:48}
 for(let k in init)med[k]=median(st.events.filter(x=>time(x.q)===k&&x.e.spent>0).map(x=>Math.max(5,Math.min(240,x.e.spent/1000))))||init[k]
 const seconds=pool.reduce((a,q)=>a+med[time(q)],0)/Math.max(1,pool.length)||30
 return {count:Math.max(1,Math.floor(min*60/seconds)),seconds}
}
return {day,codes,modes,plain,unique,stamp,shuffle,correct,median,ms,defaults,mastered,review,status,credit,stats,origin,filter,plan,present,validate,result,estimate}
})()
if(typeof module!=='undefined')module.exports=AC

const paths={endless:"M12 12C9 9 8 7 5.5 7A5 5 0 0 0 5.5 17C10 17 14 7 18.5 7A5 5 0 0 1 18.5 17C16 17 14 14 12 12",
 book:'M2 5Q7 4 12 7Q17 4 22 5V19Q17 18 12 21Q7 18 2 19Z M7 17L12 7L17 17M9 14H15',
 home:'M3 10 12 3 21 10V20H15V14H9V20H3Z',play:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 8l6 4-6 4z',
 chart:'M4 20v-6h3v6zM11 20V9h3v11zM18 20V4h3v16z',gear:'M4 7h10m4 0h3m-17 10h3m4 0h10M18 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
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
const themes=unique(BANK.map(q=>q.t)), levels=['Tous les niveaux','Essentiel','Intermédiaire','Approfondi'],origins={E:'Liste officielle',F:'Énoncé officiel précisé',A:'QCM créé pour réviser',L:'Question du livret',P:'QCM personnel'}
const docNames={livret:'Livret du citoyen',charte:'Charte des droits et devoirs',examen:'Liste officielle'}
const tabs=[['home','Aujourd’hui'],['play','S’entraîner'],['book','Fiches'],['chart','Progrès']]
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
 if(!el.open){logTime();modalReturn=document.activeElement;el.showModal();history.pushState({panel:true},'')}
 else if(sub)modalStack.push({nodes:[...el.childNodes],y:el.scrollTop,focus:document.activeElement})
 el.innerHTML='<header class="sheethead row"><h2 id="sheetTitle" tabindex="-1">'+esc(title)+'</h2>'+ib('close',modalStack.length?'back':'no',modalStack.length?'Retour':'Fermer')+'</header><div class="sheetbody">'+body+'</div>'
 el.scrollTop=0;$('#sheetTitle').focus({preventScroll:true});pauseTime=0
}
function closeSheet(full=false,pop=false){
 let el=$('#sheet');if(!el.open)return
 if(modalStack.length&&!full){let m=modalStack.pop();el.replaceChildren(...m.nodes);el.scrollTop=m.y;m.focus?.focus({preventScroll:true});return}
 modalStack=[];el.close();el.replaceChildren();if(modalReturn?.isConnected)modalReturn.focus({preventScroll:true})
 if(!pop&&history.state?.panel)history.replaceState({page},'')
 restartTime()
}
$('#sheet').oncancel=e=>{e.preventDefault();closeSheet()}
function go(p,id='',back=false){
 if(exam()&&p!=='quiz')p='quiz'
 logTime();closeSheet(true)
 scrolls[page]=scrollY;if(page!==p&&!back){if(p==='settings')returnID=current;from=page;history.pushState({page:p,id},'')}
 page=p;current=id;render(back||tabs.some(x=>x[0]===p)?scrolls[p]||0:0)
}
window.onpopstate=e=>{
 if($('#sheet').open){closeSheet(true,true);return}
 let t=e.state?.page||'home'
 if(exam()){if(expired())return;exitQuiz();return}
 if(page==='quiz'){go('home','',true);return}
 if(t==='quiz'&&!active()||t==='result'&&!D.sessions.some(s=>s.uid===e.state?.id&&s.end))t='home'
 go(t,e.state?.id||'',true)
}
function render(y=0){
 let el=$('#app'),prior=el.dataset.view,oldMeter=$('.quiztop .meter i')?.style.width;el.dataset.view=page;el.className=page==='quiz'?'play':page==='chart'||page==='result'?'wide':''
 let builder={home,quiz:question,result:summary,play:training,book:library,chart:progress,settings:settingsPage}[page]||home
 let warn=notice?'<div class="brief row" role="alert">'+esc(notice)+btn('export','Exporter','link')+'</div>':''
 el.innerHTML=warn+builder()+(tabs.some(x=>x[0]===page)?nav():'')
 let bar=$('.tabbar');if(prior!==page&&y===0)el.classList.add('landing');if(page==='quiz'&&oldMeter&&prior==='quiz'){let m=$('.quiztop .meter i');if(m&&m.style.width!==oldMeter){m.style.setProperty('--from',parseFloat(oldMeter)/parseFloat(m.style.width));m.classList.add('advance')}}if(bar)root.style.setProperty('--bar',bar.offsetHeight+'px')
 if(page==='quiz'){ticker();restartTime();document.querySelector('.question')?.focus({preventScroll:true})}
 else pauseTime=0
 scrollTo(0,y);offlineUI()
}
function reason(q){
 const r=st.concepts[q.c];return AC.review(r)?'Erreur à vérifier':r.unfinished?'Réponse à terminer':r.doubt?'Doute à lever':r.overdue?'Rappel prévu':'À découvrir'
}
const national=()=>db.filter(q=>!q.archived&&!q.hold&&q.kind!=='P')
const remaining=()=>D.prefs.date?Math.round((Date.parse(D.prefs.date)-Date.parse(stamp(Date.now())))/day):Infinity
function autoConfig(){
 let days=remaining(),minutes=homeMinutes||D.prefs.minutes
 if(days>=0&&days<=1)minutes=Math.min(minutes,3)
 let c={mode:'smart',themes:focusTheme,minutes,urgent:days>=0&&days<=7},pool=AC.filter(db,st,c,D)
 let {count,seconds}=AC.estimate(st,pool,minutes)
 return {...c,count:Math.min(count,pool.length),seconds}
}
function week(){
 let today=new Date(),start=new Date();start.setDate(today.getDate()-(today.getDay()+6)%7)
 let n=0,html='',q=0
 for(let i=0;i<7;i++){
  let t=stamp(start),v=st.days[t]||0;n+=+!!v;q+=v
  html+='<span class="'+(t===stamp(today)?'today ':'')+(v?'hit':'')+'" aria-label="'+date(start)+' · '+nq(v)+'"><span>'+['Lu','Ma','Me','Je','Ve','Sa','Di'][i]+'</span><b>'+(v?icon('ok'):start.getDate())+'</b></span>';start.setDate(start.getDate()+1)
 }
 return '<div class="row"><h2>Cette semaine</h2>'+btn('go','Mes progrès '+icon('right'),'link small','chart')+'</div><div class="box"><div class="week">'+html+'</div><small class="top">'+(n?plural(n,'jour')+' de pratique · '+nq(q):'Ta première réponse marquera ta journée.')+'</small></div>'
}
function home(){
 let s=active(),a=autoConfig(),pool=national(),due=unique(pool.filter(q=>st.concepts[q.c].overdue).map(q=>q.c)),weak=unique(pool.filter(q=>AC.review(st.concepts[q.c])||st.concepts[q.c].doubt).map(q=>q.c)),fresh=pool.filter(q=>!st.questions[q.id].shown),days=remaining()
 let n=s?s.plan.length-s.events.length+(evt().done?0:1):a.count,mins=Math.max(1,Math.round(a.seconds*n/60))
 let text=s?s.mode==='endless'?'Question '+s.events.length+' · arrête-toi quand tu veux.':modes[s.mode]+' · question '+s.events.length+' sur '+s.plan.length:due.length?plural(due.length,'notion')+' à revoir, puis de nouveaux cas.':focusTheme.length?focusTheme.join(' · '):st.events.length?fresh.length?'Découvre de nouvelles notions entre deux rappels.':'Entretiens tes acquis avec des cas variés.':n>=8?'Un premier tour des huit thèmes, à ton rythme.':'Une courte séance pour découvrir les premiers thèmes.'
 let hero='<section class="hero journal"><div class="orbit" aria-hidden="true"><i></i><i></i><i></i></div>'+art(0,'view')+'<div class="copy"><div class="eyebrow">'+(s?'Séance en cours':'Séance du jour')+'</div><h2>'+(s?.mode==='endless'?'Sans limite':s&&!n?'Ton bilan':nq(n))+'</h2><strong class="icontext">'+icon('time')+(s?.mode==='endless'?'À ton rythme':n?'≈ '+mins+' min':'Dernière correction')+'</strong><p class="sub">'+esc(text)+'</p></div>'+btn(s?'resume':'startNow',(s?'Reprendre':'Commencer ma séance')+icon('arrow'),'primary')+(s?btn('finish','Terminer la séance','adjust'):btn('adapt',icon('gear')+'Adapter','adjust'))+'</section>'
 let next=Object.values(st.concepts).filter(f=>f.due>Date.now()).sort((a,b)=>a.due-b.due)[0]
 let why='<p class="small">'+(!st.events.length?'Durée estimée au premier lancement.': 'Durée indicative selon tes temps de réponse.')+'</p>'
 let dayplan=''
 if(days>=0&&days<3650){
  let available=0,d=new Date()
  for(let i=0;i<days;i++){if(D.prefs.days.includes(d.getDay()))available++;d.setDate(d.getDate()+1)}
  dayplan='<p class="brief">Entretien '+(days?'dans '+plural(days,'jour'):'aujourd’hui')+' · '+plural(available,'jour')+' de travail prévu'+(available>1?'s':'')+'. '+(days<2?'Séance courte de rappel.':available*a.count<fresh.length+due.length?'Ton temps permet surtout de couvrir les priorités.':days<=7?'Priorité aux points fragiles.':'Continue à alterner découvertes et rappels.')+'</p>'
 }
 let list='<h2>Mes priorités</h2><div class="list">'+item('due','errors',due.length?plural(due.length,'rappel')+' à faire':'Aucun rappel en attente',due.length?'Vérifie ce que tu as retenu.':next?'Prochain rappel le '+date(next.due,true):'Après ta séance, les rappels apparaîtront ici.','','cream')+item('weak','lamp',weak.length?plural(weak.length,'notion')+' à renforcer':'Mes points faibles',weak.length?'Erreurs et réponses hésitantes':'Retrouve tes erreurs et tes doutes.')+'</div>'
 return head('Aujourd’hui')+'<div class="spread"><div>'+hero+dayplan+(s?'':'<div class="quick grid">'+btn('diag',icon('target')+icon('right')+'<strong>Diagnostic</strong><small>3 formats</small>','quickcard')+btn('mode',icon('endless')+icon('right')+'<strong>Sans limite</strong><small>À ton rythme</small>','quickcard','endless')+'</div>')+ '</div><div class="agenda">'+list+week()+why+(st.events.length?'<div class="list">'+item('history','time','Historique de mes séances')+'</div>':'')+'</div></div>'
}
function start(c){
 if(active()){toast('Reprends ou termine d’abord la séance en cours.');return}
 if(!c.count||c.count<1)return
 update();const pool=AC.filter(db,st,c,D),{ids,overlap,reasons}=AC.plan(pool,st,D,c)
 if(!ids.length){toast('Élargis ta sélection pour trouver des questions.');return}
 const now=Date.now(),s={uid:idgen(),start:now,end:0,mode:c.mode,plan:ids,events:[],reasons,overlap,deadline:c.mode==='exam'?now+60000*c.minutes:0,reason:'',target:!!c.target,diag:!!c.diag,diagCount:c.diag?ids.length:0,...(c.mode==='endless'?{eligible:pool.map(q=>q.id),round:0}:{})}
 D.sessions.push(s);D.prefs.diagnosed=true
 AC.present(s,by.get(ids[0]),D.prefs.think);save(s);go('quiz')
 if(ids.length<c.count)toast(nq(ids.length)+' disponibles sans doublon.')
}
function clockLabel(ms){let n=Math.max(0,Math.ceil(ms/1000));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
function expired(){
 if(exam()&&Date.now()>=active().deadline){finish('expired');return true}
 return false
}
function ticker(){
 if(expired())return
 if(exam()&&$('#clock'))$('#clock').textContent=clockLabel(active().deadline-Date.now())
 if(dayView!==stamp(Date.now())&&page==='home'&&!$('#sheet').open){dayView=stamp(Date.now());update();render(scrollY)}
}
function restartTime(){pauseTime=page==='quiz'&&evt()&&!evt().done&&!document.hidden&&!$('#sheet').open?performance.now():0}
function logTime(){if(pauseTime&&evt()&&!evt().done)evt().spent+=Math.max(0,Math.round(performance.now()-pauseTime));pauseTime=0}
function exitQuiz(){
 if(exam()){panel('Terminer le test ?', '<p>Les réponses non validées compteront pour zéro. Le chronomètre continue.</p>'+btn('close','Continuer le test','primary')+btn('stop','Terminer et voir mon bilan','danger top'));return}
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
function submit(){
 if(expired()||!active()||evt().done||!evt().pick.length)return
 logTime();let s=active(),e=evt(),q=qOf(e),t=Date.now()
 if(s.deadline&&t>=s.deadline)return finish('expired')
 if(!AC.validate(e,q,st,D.prefs,t))return
 lastAction=performance.now();s.y=0
 if(exam()){next();if(exam())toast('Réponse enregistrée');return}
 save(s);render();$('#verdict')?.focus({preventScroll:true})
}
function favButton(q){return ib('fav','star',D.fav.includes(q.id)?'Retirer des favoris':'Ajouter aux favoris',q.id,D.fav.includes(q.id))}
function question(){
 let s=active(),e=evt(),q=qOf(e),multi=q.key.length>1,marked=e.done&&!exam()
 let header='<div class="quiztop"><div class="row">'+ib('exit','no',exam()?'Quitter le test':'Mettre en pause')+'<strong>Question '+s.events.length+(s.mode==='endless'?' · ∞':' sur '+s.plan.length)+'</strong>'+(exam()?'<span id="clock" aria-live="off">'+clockLabel(s.deadline-Date.now())+'</span>':favButton(q))+'</div>'+(s.mode==='endless'?'<div class="endlessline"></div>':meter(s.events.length,s.plan.length))+'</div>'
 let prompt='<div class="eyebrow">'+esc(q.t)+'</div><h1 tabindex="-1" class="question" id="stem">'+esc(q.q)+'</h1>'
 if(marked)return header+'<div class="enter">'+feedback(q,e,true)+'</div><footer class="controls">'+(s.mode==='endless'?btn('finish','Terminer et voir mon bilan','link end'):'' )+btn('next',(s.mode!=='endless'&&s.events.length===s.plan.length?'Voir mon bilan':'Question suivante')+icon('arrow'),'primary')+'</footer>'
 let name=multi?'Plusieurs réponses attendues':'Réponse unique'
 let choices='<fieldset class="choices" aria-labelledby="stem"><legend class="sr">'+name+'</legend>'+e.order.map((id,i)=>'<label class="choice"><input name="pick" '+(e.pick.includes(id)?'checked':'')+' type="'+(multi?'checkbox':'radio')+'" value="'+i+'"><span>'+esc(q.choices[AC.codes.indexOf(id)])+'</span></label>').join('')+'</fieldset>'
 let explanation=exam()?'':'<p class="small">'+esc(s.reasons?.[e.id]||'Séance importée')+(s.mode==='topic'&&s.events.length>1?' · '+s.events.filter(x=>x.ok).length+' / '+(s.events.length-1)+' réussies':'')+'</p>'
 return header+'<div class="enter">'+prompt+'<p class="small" id="instruction"><b>'+name+'</b> · '+(multi?'Sélectionne toutes les bonnes réponses.':'Choisis une proposition pour valider.')+'</p>'+(e.visible?choices:'<div class="box center gap">Prends un instant pour retrouver la réponse de mémoire.</div>')+explanation+'</div><footer class="controls">'+(e.visible?'<div class="row">'+(exam()?'':check('doubt','J’hésite',e.doubt))+'<span class="sub" id="picked" aria-live="polite">'+(multi?plural(e.pick.length,'choix','')+' sur 4':'')+'</span></div>'+btn('validate','Valider ma réponse','primary','',e.pick.length?'':'disabled'):btn('reveal','Voir les propositions','primary'))+'</footer>'
}
function source(q){
 let d=q.doc,k=d==='charte'?'charte':'livret',n=q.lp
 return '<div class="small">'+esc(origins[AC.origin(q)])+' · '+esc(q.id)+'</div>'+(q.kind==='E'?btn('read','Énoncé · '+esc(q.ref),'link','examen/'+q.p)+'<small>Choix et corrigé pédagogiques.</small>':'')+(q.kind==='P'?'<p>'+esc(q.ref)+'</p>':(q.url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(q.url)+'">'+esc(q.source)+' ↗</a>':'')+(n?btn('read',icon('doc')+(q.url?'Repère · ':'')+docNames[k]+' · p. '+n,'link',k+'/'+n):'')+'<div class="small">'+(q.v===1?'Version d’origine.':q.checked?q.url?'Source consultée le 29 décembre 2026.':'Repère dans les documents intégrés · 29 décembre 2026.':'Repère documentaire de la version initiale.')+'</div>')
}
const note=q=>'<label>Ma note privée<textarea data-note="'+esc(q.id)+'" maxlength="1800" placeholder="Un repère à retenir…">'+esc(D.notes[q.id])+'</textarea></label>'
const multiAnswer=q=>q.key.length>1
function feedback(q,e,live=false){
 let miss=q.key.filter(k=>!e.pick.includes(k)),fail=e.pick.filter(k=>!q.key.includes(k)),tone=e.ok?'mint':fail.length?'pink':'cream'
 let verdict=e.ok?e.doubt?'Bonne réponse · doute signalé':'Bonne réponse':fail.length?'Réponse incorrecte':'Réponse incomplète'
 let cards=e.order.map(id=>{
  let i=AC.codes.indexOf(id),selected=e.pick.includes(id),ok=q.key.includes(id),label=ok?selected?'Bien choisi':multiAnswer(q)?'À sélectionner aussi':'Réponse attendue':selected?'Choix incorrect':''
  return '<div class="choice mark '+(ok?selected?'yes':'missed':selected?'no':'')+'">'+(label?icon(ok?selected?'ok':'plus':'no'):'')+'<span>'+(label?'<small>'+label+'</small>':'')+esc(q.choices[i])+'</span></div>'
 }).join('')
 let explain=fail.length?q.explain?.[AC.codes.indexOf(fail[0])]:miss.length?q.explain?.[AC.codes.indexOf(miss[0])]:q.d
 if(explain===q.a||explain?.endsWith(' '+q.a)||explain===q.a+' '+q.d)explain=q.d
 return '<div class="verdict '+tone+'" '+(live?'id="verdict" role="status" tabindex="-1"':'')+'>'+icon(e.ok?'ok':fail.length?'no':'plus')+verdict+'</div><strong>'+esc(q.q)+'</strong><div class="choices top">'+cards+'</div><p>'+esc(explain||q.d)+'</p><div class="brief gap illustrated">'+art(motif[q.t])+'<div class="eyebrow">'+icon('lamp')+'À retenir</div><p>'+esc(q.a)+'</p></div>'+source(q)+'<details class="box"><summary>Comprendre chaque choix</summary>'+e.order.map(id=>{let i=AC.codes.indexOf(id);return '<h3>'+esc(q.choices[i])+'</h3><p>'+esc(q.explain?.[i]||q.d)+'</p>'}).join('')+(q.original&&q.original!==q.q?'<h3>Énoncé d’origine</h3><p>'+esc(q.original)+'</p>':'')+'<h3>Repère documentaire</h3><p>'+esc(q.d)+'</p>'+note(q)+(e.due?'<p>Rappel du '+date(e.due,true)+'</p><small>'+esc(e.why)+'</small>':'')+'</details>'
}
function summary(){
 let s=D.sessions.find(x=>x.uid===current&&x.end);if(!s)return head('Bilan',true)+btn('go','Aujourd’hui','primary','home')
 let {ok,total,answered,groups}=AC.result(s,by),failed=s.events.filter(e=>e.done&&!e.ok),missed=s.events.filter(e=>!e.done).length
 let focus=unique(s.events.filter(e=>e.done&&(!e.ok||e.doubt)).map(e=>by.get(e.id).c)).slice(0,3)
 let score='<section class="hero resultHero">'+art(1,'view')+'<div class="eyebrow">'+icon('target')+esc(s.diag?'Diagnostic':modes[s.mode])+'</div><h2 class="score">'+ok+' / '+total+'</h2><b>'+ (total?pct(ok,total)+' de réussite':'Aucune validation')+'</b><p>'+answered+' validée'+(answered>1?'s':'')+' · '+pct(ok,answered)+' sur les réponses validées.</p>'+(s.mode==='exam'?'<p>'+(s.reason==='expired'?'Temps écoulé. ':'')+missed+' sans validation · '+(s.plan.length-s.events.length)+' jamais affichée(s).</p>':'')+'</section>'
 let takeaway=s.events.find(e=>e.done&&(!e.ok||e.doubt))||s.events.find(e=>e.done)
 let more=takeaway?'<h2>À retenir</h2><p>'+esc(qOf(takeaway).a)+'</p>':''
 let priorities=focus.length?'<h2>À reprendre</h2><div class="list">'+focus.map(c=>{let q=by.get(s.events.find(e=>by.get(e.id).c===c).id);return item('fiche','book',q.title||q.s,st.concepts[c].due?'Rappel le '+date(st.concepts[c].due,true):'À revoir',q.id)}).join('')+'</div>':''
 let cta=failed.length?btn('retry','Revoir mes erreurs '+icon('arrow'),'primary gap',s.uid):btn('go','Retour à l’accueil','primary gap','home')
 let details='<h2>Par thème</h2><div class="box">'+Object.entries(groups).map(([k,g])=>bar(k,g.ok,g.total)).join('')+'</div>'
 let rel='<h2>Relire la séance</h2><div class="segment">'+[['','Tout'],['wrong','Erreurs'],['doubt','Doutes'],['empty','Sans réponse']].map(([k,l])=>btn('review',l,replay===k?'on':'',k)).join('')+'</div><div class="list top">'+(s.plan.map((id,i)=>{
 let e=s.events[i],q=e?qOf(e):by.get(id)
 if(replay==='wrong'&&(!e?.done||e.ok)||replay==='doubt'&&!e?.doubt||replay==='empty'&&e?.done)return ''
 return item(e?.done?'detail':'one',e?.done?e.ok?'ok':'no':'play',q.q,e?.done?(e.ok?'Réussie':'Erreur')+(e.doubt?' · hésitation':''):e?'À terminer':'Jamais affichée',e?.done?s.uid+'/'+i:id,e?.done?e.ok?'mint':'pink':'')
 }).join('')||'<p class="box">Aucune réponse dans ce filtre. Essaie « Tout ».</p>')+'</div>'
 return head('Mon bilan',true)+'<div class="two"><div>'+score+cta+(s.diag?'<p>Ce diagnostic donne une piste à confirmer, thème par thème.</p>':'')+more+priorities+'</div><div>'+details+rel+'</div></div>'+btn('go','Aujourd’hui','link gap','home')
}
function bar(label,n,total){return '<div class="gap"><div class="row"><span>'+esc(label)+'</span><strong>'+n+' / '+total+'</strong></div>'+meter(n,total)+'</div>'}


const guides={endless:'Enchaîne les questions sans chronomètre. Termine quand tu veux.',exam:'Teste ta mémoire avec un chronomètre. Correction au bilan.',topic:'Choisis les thèmes, la difficulté et la provenance.',errors:'Revois les erreurs, les doutes et les rappels échus.',new:'Découvre uniquement des énoncés jamais affichés.',smart:'Alterne rappels, nouveautés et consolidation.'}
const format=(opts,a,x)=>'<div class="segment">'+opts.map(([k,l])=>btn(a,esc(l),'',k,'aria-pressed="'+(String(x)===String(k))+'"')).join('')+'</div>'
const shortMinutes=[3,5,10,20].map(v=>[v,v+' min'])
const int=(x,min,max)=>Math.min(max,Math.max(min,parseInt(x)||min))
const pref=(key,label,type='number',attrs='')=>'<label>'+label+'<input id="'+key+'" type="'+type+'" '+attrs+' value="'+esc(D.prefs[key])+'"></label>'

function training(){
 return head('S’entraîner')+'<div class="banner">'+art(4)+'<strong>Choisis ta séance</strong><p>Six façons de réviser, avec tes propres réglages.</p></div>'+(active()?'<div class="box gap">Séance en pause'+btn('resume','Reprendre','primary top')+btn('finish','Terminer','link')+'</div>':'')+'<div class="list modes">'+Object.keys(modes).map(k=>item('mode',k,modes[k],guides[k]+' '+AC.filter(db,st,{mode:k},D).length+' QCM.',k,k==='errors'?'cream':k==='smart'?'mint':'')).join('')+'</div><h2>Parcours ciblés</h2><div class="list">'+item('favorites','star','Mes favoris',nq(D.fav.length))+item('diag','target','Diagnostic','Court · Moyen · Complet')+item('pending','play','À terminer','Reprendre un énoncé vu sans validation')+'</div><p class="small gap">Les tests mesurent ta mémorisation. L’entretien d’assimilation est un échange oral.</p>'
}
function filters(c,cls=''){
 let subs=unique(db.filter(q=>!q.archived&&(!c.themes?.length||c.themes.includes(q.t))).map(q=>q.s)).sort((a,b)=>a.localeCompare(b,'fr'))
 return '<div class="stack '+cls+'">'+
 '<details><summary>Thèmes · '+(c.themes?.length||'Tous')+'</summary>'+themes.map((x,i)=>check('theme'+i,x,c.themes?.includes(x),'data-theme="'+i+'"')).join('')+'</details><details><summary>Sous-thèmes · '+(c.subs?.length||'Tous')+'</summary>'+subs.map((x,i)=>check('sub'+i,x,c.subs?.includes(x),'data-sub="'+esc(x)+'"')).join('')+'</details>'+select('level','Difficulté',levels.map((x,i)=>[i,x]),c.level||0)+select('origin','Origine',[['','Toutes les origines'],['O','Tous les énoncés officiels'],...Object.entries(origins)],c.origin)+check('onlyfav','Mes favoris uniquement',c.fav)+'</div>'
}
function getFilters(c){
 let val=id=>$('#'+id).value
 Object.assign(c,{themes:all('[data-theme]:checked').map(x=>themes[+x.dataset.theme]),subs:all('[data-sub]:checked').map(x=>x.dataset.sub),origin:val('origin'),level:+val('level'),fav:$('#onlyfav').checked})
}
function configure(mode,override=null,adapt=false){
 if(active()){panel('Séance en pause',btn('resume','Reprendre','primary')+btn('finish','Terminer cette séance','link'));return}
 let prior=override||D.prefs.config[mode]||{}
 config={mode,scope:'national',count:mode==='exam'?20:10,minutes:mode==='exam'?20:D.prefs.minutes,themes:[],subs:[],...prior,adapt}
 let c=config
 panel(adapt?'Adapter ma séance':modes[mode],'<div id="configure" class="stack"><p class="sub">'+guides[mode]+'</p>'+(mode==='exam'?'<label>Chronomètre en minutes<input type="number" inputmode="numeric" id="minutes" min="1" max="240" value="'+c.minutes+'"></label>':'<b>Temps disponible</b>'+format(shortMinutes,'duration',c.byTime||adapt?c.minutes:0))+
 '<label>Nombre de questions<input type="number" inputmode="numeric" min="1" max="10000" id="count" value="'+c.count+'"></label>'+(mode==='errors'?check('early','Anticiper un contrôle à venir',c.early):'')+
 '<div id="forecast" class="brief" aria-live="polite"></div><button type="button" class="primary" data-a="launch">Démarrer la séance</button>'+filters(c)+btn('clearConfig','Élargir à tout le parcours national','link')+'</div>')
 if(mode==='endless'){$('#configure .segment')?.remove();$('#configure b')?.remove();$('#count').parentNode.hidden=true;c.count=12;c.byTime=false;$('#count').value=12}
 if(adapt)c.byTime=true;forecast()
}
function forecast(){
 let c=config;getFilters(c)
 if($('#minutes'))c.minutes=int($('#minutes').value,1,240)
 if($('#early'))c.early=$('#early').checked
 let pool=AC.filter(db,st,c,D),n=pool.length,est=AC.estimate(st,pool,c.minutes)
 if(c.byTime)$('#count').value=est.count
 c.count=int($('#count').value,1,10000)
 let size=Math.min(n,c.count),min=Math.max(1,Math.round(est.seconds*size/60))
 let allPool=AC.filter(db,st,{...c,mode:'topic'},D),global=national(),seen=qs=>qs.filter(q=>st.questions[q.id].shown).length
 let next=allPool.map(q=>st.concepts[q.c].due).filter(x=>x>Date.now()).sort((a,b)=>a-b)[0]
 let empty=c.mode==='errors'?'Aucune erreur à revoir maintenant. '+(next?'Prochain contrôle le '+date(next,true)+'. Active l’anticipation pour réviser plus tôt.':'Essaie une série de découverte.'):c.mode==='new'&&allPool.length?'Tu as vu toutes les questions de cette sélection. Change de thème ou révise tes acquis.':'Aucun QCM. Élargis le thème, l’origine ou la difficulté.'
 $('#forecast').innerHTML=(size?'<strong>'+nq(size)+' · '+(c.mode==='exam'?c.minutes+' min':'≈ '+min+' min')+'</strong><small>'+n+' QCM disponibles'+(c.count>n?' · séance réduite au maximum sans doublon':'')+'</small>':empty+btn('discover','Changer de mode','link'))+(c.mode==='new'?'<small>Vues dans la sélection · '+seen(allPool)+' / '+allPool.length+'<br>Socle national · '+seen(global)+' / '+global.length+'</small>':'')
 if(c.mode==='endless'&&n)$('#forecast').textContent=n+' QCM dans ta sélection. Un nouveau tour commence une fois tous les énoncés parcourus.'; $('[data-a=launch]').disabled=!size
}
function library(){
 return head('Fiches')+'<div class="banner">'+art(5)+'<strong>Le carnet de révision</strong><p>Des repères par notion et les textes pour les vérifier.</p></div>'+'<div class="list">'+item('docs','doc','Documents de référence','Livret, Charte et liste officielle · 97 pages')+item('comparisons','topic','À ne pas confondre','Dates, institutions et situations voisines')+'</div><h2>Mes révisions</h2><label class="sr" for="find">Rechercher un énoncé ou une notion</label><input id="find" type="search" placeholder="Rechercher une notion, un mot…" value="'+esc(lib.term)+'"><div class="row">'+btn('filters',icon('gear')+'Filtres et tri','link')+btn('editor',icon('plus')+'Créer un QCM','link')+'</div><div id="libraryList">'+libraryList()+'</div>'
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
 return '<p class="sub">'+nq(n)+' · '+plural(groups.length,'notion')+'</p>'+(n?btn('selection','Réviser la sélection '+icon('arrow'),'primary gap')+'<div class="list">'+a.slice(i,i+16).map(q=>item('fiche',D.fav.includes(q.id)?'star':'book',q.q,q.t+' · '+q.s+' · '+st.concepts[q.c].state,q.id)).join('')+'</div><div class="row gap">'+btn('paging',icon('back')+'Avant','link','-1',i?'':'disabled')+'<span>'+ (lib.page+1)+' / '+Math.ceil(n/16)+'</span>'+btn('paging','Suite'+icon('arrow'),'link','1',i+16>=n?'disabled':'')+'</div>':'<p>Aucun résultat pour cette recherche.</p>')+btn('clearLib','Effacer les filtres','link')
}
function rerun(){lib.page=0;$('#libraryList').innerHTML=libraryList()}
function fiche(id){
 let q=by.get(id)
 if(!q||q.hold)return
 let f=st.concepts[q.c],related=db.filter(x=>x.c===q.c&&!x.hold&&!x.archived)
 D.reads.push({id,at:Date.now()});st.concepts[q.c].read=Date.now();save(null,false,true)
 let tip=q.tip||q.explain?.[q.key.length]||q.d
 panel('Fiche de révision','<div class="row"><span class="eyebrow">'+esc(q.t)+'</span>'+favButton(q)+'</div>'+art(motif[q.t],'feature')+'<h2>'+esc(q.title||q.s)+'</h2><p>'+esc(q.a)+'</p><div class="brief gap"><strong>Exemple</strong><p>'+esc(q.example||q.q)+'</p>'+esc(q.example?(q.exampleAnswer||q.d):q.key.map(k=>q.choices[AC.codes.indexOf(k)]).join(' · '))+'</div><h3>Piège fréquent</h3><p>'+esc(tip)+'</p><p class="small">'+esc(f.state)+(st.sizes[q.c]===1?' · Transfert à confirmer':'')+' · La lecture seule ne valide aucun acquis.</p>'+btn('family','Me tester '+icon('arrow'),'primary gap',id)+source(q)+'<details><summary>Ma note</summary>'+note(q)+'</details>'+(q.kind==='P'&&!q.archived?btn('editor','Modifier ce QCM','link',id)+btn('archive','Archiver','danger',id):'')+(related.length>1?'<h3>Autres formulations</h3><div class="list">'+related.filter(x=>x.id!==id).map(x=>item('one','play',x.q,'Me tester',x.id)).join('')+'</div>':'')+'<p class="small">Une réussite moins de 24 h après cette lecture ne renforce pas le niveau durable.</p>',true)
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
function reader(key){
 let [doc,p]=key.split('/'),total={livret:83,charte:3,examen:11}[doc],i=int(p||docPage[doc],1,total)
 let name=doc+'-'+('0'+i).slice(-2),src='./docs/'+name+'.webp'
 if(standalone&&fac){
  const block=$('#pictures').textContent,begin=block.indexOf('"'+doc+'":[')
  let pos=begin;for(let j=0;j<i;j++)pos=block.indexOf('data:image/',pos+1)
  src=block.slice(pos,block.indexOf('"',pos)).replaceAll('\\/','/')
 }
 let nums=Array.from({length:total},(_,j)=>{let key=doc+'-'+('0'+(j+1)).slice(-2);return [j+1,(j+1)+' · '+(HEADINGS[key]||docNames[doc])]})
 let openNew=!$("#reader")
 const related=BANK.filter(q=>q.lp===i&&(q.doc==='charte'?'charte':'livret')===doc)
 const revision=related.length?'<details class="guide"><summary>Repères de révision · '+related.length+'</summary>'+related.map(q=>'<p><b>'+esc(q.id)+'</b> · '+esc(q.a)+'</p>').join('')+'</details>':''
 const structured=doc==='examen'||doc==='livret'&&[18,21,38,69].includes(i)
 const label=doc==='examen'?'Énoncés d’origine classés par ligne. La page originale conserve la présentation du ministère.':structured?'Synthèse de lecture. Consulte la page originale pour le détail du schéma.':'Texte reconnu automatiquement. Accents, colonnes et chiffres parfois incertains. Vérifie la page originale pour les cartes et les tableaux.'
 docPage[doc]=i
 panel(docNames[doc],'<div id="reader" data-doc="'+doc+'">'+select('pageNo','Sommaire · page '+i+' sur '+total,nums,i)+'<div class="row gap">'+btn('pageStep',icon('back'),'round',-1,i===1?'disabled aria-label="Précédente"':'aria-label="Précédente"')+btn('fac',fac?'Lecture texte':'Page originale','link')+btn('pageStep',icon('arrow'),'round',1,i===total?'disabled aria-label="Suivante"':'aria-label="Suivante"')+'</div>'+(fac?'<div class="row">'+btn('zoom','−','round',-1,'aria-label="Réduire"')+'<span>'+Math.round(zoom*100)+' %</span>'+btn('zoom','+','round',1,'aria-label="Agrandir"')+'</div><div class="scan"><img alt="Page '+i+'" style="width:'+zoom*100+'%" src="'+src+'"></div>':'<p class="small">'+label+'</p>'+revision+'<div class="ocr box">'+esc(TEXTS[name]||'Page illustrée. Consulte la page originale.')+'</div>')+'</div>',openNew)
 $('#reader img')?.addEventListener('error',()=>$('.scan').textContent='Page indisponible. Reprends le téléchargement dans Réglages.')
}
function editor(id){
 const q=id?by.get(id):null;if(q&&q.kind!=='P')return
 panel(id?'Modifier le QCM':'Nouveau QCM','<form class="stack" id="own" data-id="'+esc(id)+'">'+select('ownTheme','Thème',themes,q?.t)+select('ownLevel','Difficulté',levels.slice(1).map((x,i)=>[i+1,x]),q?.level||1)+'<label>Énoncé<textarea required maxlength="600" name="stem">'+esc(q?.q)+'</textarea></label><p>Coche chaque bonne réponse.</p>'+AC.codes.map((k,i)=>'<div class="row"><input type="checkbox" name="key" aria-label="Choix '+(i+1)+' correct" value="'+k+'" '+(q?.key.includes(k)?'checked':'')+'><input required name="opt" aria-label="Proposition '+(i+1)+'" maxlength="450" value="'+esc(q?.choices[i])+'"></div>').join('')+'<label>Explication<textarea name="why" maxlength="1500" required>'+esc(q?.d)+'</textarea></label><label>Source<input required maxlength="300" name="ref" value="'+esc(q?.ref)+'"></label><p id="ownError" role="alert"></p><button class="primary">Enregistrer</button></form>',true)
}
function archive(id){
 const q=by.get(id)
 if(q?.kind!=='P'||(active()?.plan.includes(id)||active()?.eligible?.includes(id)))throw Error('Termine la séance avant de modifier cette question.')
 q.archived=true;D.fav=D.fav.filter(x=>x!==id)
}
function ownSubmit(form){
 let data=new FormData(form),id=form.dataset.id
 try{
  let q=personal({q:data.get('stem').trim(),id:'P-'+idgen(),ref:data.get('ref').trim(),d:data.get('why').trim(),choices:data.getAll('opt').map(x=>x.trim()),key:data.getAll('key'),t:$('#ownTheme').value,level:+$('#ownLevel').value})
  if(db.some(x=>x.id!==id&&!x.archived&&plain(x.q)===plain(q.q)))throw Error('Cet énoncé existe déjà.')
  if(id){let fav=D.fav.includes(id);archive(id);if(fav)D.fav.push(q.id);if(D.notes[id])D.notes[q.id]=D.notes[id]}
  D.personal.push(q);save();update();closeSheet(true);lib={...defLib(),origin:'P'};go('book');toast('Question enregistrée')
 }catch(e){$('#ownError').textContent=e.message}
}
function historyPanel(){panel('Mes séances','<div class="list">'+(D.sessions.slice().reverse().map(s=>{let r=AC.result(s,by);return item(s.end?'result':'resume',s.mode,(s.diag?'Diagnostic':modes[s.mode])+(s.target?' · ciblé':''),date(s.start,true)+' · '+(s.end?r.ok+' / '+r.total+' · '+r.answered+' réponses':'À reprendre'),s.uid)}).join('')||'<p class="box">Commence une séance pour créer ton historique.</p>')+'</div>')}
let indices=[]
function progress(){
 indices=[];let pool=db.filter(q=>!q.archived&&!q.hold&&q.kind!=='P')
 const ids=new Set(pool.map(q=>q.id)),within=x=>!range||x.e.done>=Date.now()-day*range,events=st.events.filter(x=>ids.has(x.q.id)&&within(x)),concepts=unique(pool.map(q=>q.c)),f=q=>st.concepts[q.c]
 let link=(label,items,total=null,d=null)=>{
  let i=indices.push(unique(items.map(q=>q.id)))-1
  let val=total===null?String(items.length):items.length+' / '+total
  return btn('index','<span class="grow">'+esc(label)+'<small>'+(total===0?'Données insuffisantes':esc(d||val+(total!==null?' · '+pct(items.length,total):'')))+'</small>'+(total?meter(items.length,total):'')+'</span>'+icon('right'),'item',i)
 }
 let score=(label,xs)=>{let ok=xs.filter(x=>x.e.ok).length;let h=link(label,xs.map(x=>x.q),null,xs.length?ok+' / '+xs.length+' · '+pct(ok,xs.length)+(xs.length===1?' · à confirmer':''):'Données insuffisantes');return h.replace('</small>','</small>'+meter(ok,xs.length))}
 let seen=q=>st.questions[q.id].shown,official=pool.filter(q=>q.kind==='E'),one=concepts.map(c=>pool.find(q=>q.c===c))
 let counts='<div class="list">'+link('Questions vues',pool.filter(seen),pool.length)+link('Notions rencontrées',one.filter(q=>f(q).shown),one.length)+link('Énoncés officiels distincts',official.filter(seen),official.length)+link('Maîtrise durable',one.filter(q=>f(q).state==='Maîtrisée'),one.length)+link('Transfert à confirmer',one.filter(q=>f(q).state==='Maîtrisée'&&st.sizes[q.c]===1))+link('Rappels échus',one.filter(q=>f(q).overdue))+'</div>'
 let groups=(field,fn=k=>k)=>unique(pool.map(q=>q[field])).sort().map(k=>score(fn(k),events.filter(x=>x.q[field]===k))).join('')
 let series=Array.from({length:6},(_,i)=>{let a=new Date();a.setHours(0,0,0,0);a.setDate(a.getDate()-(a.getDay()+6)%7-7*(5-i));let b=new Date(a);b.setDate(b.getDate()+7);let xs=events.filter(x=>x.e.done>=+a&&x.e.done<+b);return {a,xs,ok:xs.filter(x=>x.e.ok).length}})
 let curve='<svg class="curve" role="img" aria-label="Taux de réussite sur les six dernières semaines" viewBox="0 0 310 94"><path d="M5 88H305" stroke="var(--line)"/>'+series.map(({xs,ok},i)=>{let x=10+i*58,y=85-76*ok/xs.length,p=series[i-1];return xs.length?(p?.xs.length?'<path d="M'+(x-58)+' '+(85-76*p.ok/p.xs.length)+'L'+x+' '+y+'"/>':'')+'<circle cx="'+x+'" cy="'+y+'" r="4" fill="currentColor"/>':''}).join('')+'</svg>'
 let conf=Object.values(st.mistakes).map(a=>a.filter(x=>ids.has(x.q.id)&&within(x))).filter(x=>x.length).sort((a,b)=>b.length-a.length)
 let mistakes=conf.map(a=>{let x=a[0],q=qOf(x.e),falseId=x.e.extra.find(k=>a.every(y=>y.e.extra.includes(k)));return item('family','errors',q.choices[AC.codes.indexOf(falseId)]+' → '+q.key.map(k=>q.choices[AC.codes.indexOf(k)]).join(' + '),q.s+' · '+a.length+' fois · retester',q.id)}).join('')
 let metrics='<h2>Résultats</h2><div class="list">'+score('Toutes les réponses',events)+score('Premier essai',events.filter(x=>x.first))+score('Après 24 h sans exposition',events.filter(x=>x.delay>=day&&x.e.v>1))+score('Rétention à 7 jours',events.filter(x=>x.delay>=day*7&&x.e.v>1))+score('Formulation inédite',events.filter(x=>x.variant&&x.e.v>1))+link('Réussites avec hésitation',events.filter(x=>x.e.doubt&&x.e.ok).map(x=>x.q))+link('Erreurs sans hésitation signalée',events.filter(x=>!x.e.ok&&x.e.doubt===false).map(x=>x.q))+link('Oublis après maîtrise',events.filter(x=>x.prior&&!x.e.ok).map(x=>x.q))+link('Erreurs récurrentes',pool.filter(q=>events.filter(x=>x.q.id===q.id&&!x.e.ok).length>1))+'</div>'
 return head('Progrès')+'<div class="banner">'+art(8)+'<strong>Au fil des jours</strong><p>Compare tes premiers essais aux contrôles après délai.</p></div>'+'<div class="two"><div><h2>Couverture totale</h2>'+counts+'<p class="small">Les QCM personnels restent dans ton historique. Une notion peut regrouper plusieurs formulations.</p><h2>Période d’analyse</h2>'+format([[7,'7 jours'],[30,'30 jours'],[0,'Tout']],'range',range)+metrics+'<p class="small">Les contrôles après délai exigent une période sans lecture ni nouvelle présentation de la notion. Temps actif médian · '+(events.length?Math.round(median(events.map(x=>x.e.spent))/1000)+' s':'—')+'</p></div><div><h2>Mon historique</h2><div class="list">'+item('history','time','Revoir mes séances',plural(D.sessions.length,'séance'))+item('pending','play','À terminer')+'</div><h2>Évolution</h2>'+(events.length?'<div class="box">'+curve+series.map(x=>score(date(x.a),x.xs)).join('')+'</div>':'<p>Réponds aux premières questions pour suivre ton évolution.</p>'+btn('go','Choisir une séance','tint','play'))+'<h2>Confusions observées</h2><p class="small">Choix erroné → réponse attendue. La cause reste à vérifier.</p><div class="list">'+(mistakes||'<p class="box">Aucune confusion relevée sur la période.</p>')+'</div><h2>Par thème</h2><div class="list">'+groups('t')+'</div><details class="box"><summary>Sous-thèmes</summary>'+groups('s')+'</details><details class="box"><summary>Niveaux et origines</summary>'+groups('level',k=>levels[k])+Object.entries(origins).map(([k,l])=>score(l,events.filter(x=>AC.origin(x.q)===k))).join('')+'</details></div></div>'
}
function settingsPage(){
 let p=D.prefs
 return head('Réglages',true)+'<h2>Apparence</h2><div class="box stack">'+format([['auto','Automatique'],['light','Clair'],['dark','Nuit']],'skin',p.skin)+'<strong>Taille du texte</strong>'+format([[100,'Standard'],[115,'Grand'],[135,'Très grand']],'text',p.text)+check('reduce','Réduire les animations',!p.motion)+check('think','Réfléchir avant de voir les choix',p.think)+'</div><h2>Mon programme</h2><div class="box stack">'+pref('date','Entretien facultatif','date')+select('daily','Temps par jour',shortMinutes,p.minutes)+'<details><summary>Jours disponibles · '+p.days.length+'</summary>'+['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'].map((l,i)=>check('day'+i,l,p.days.includes(i),'data-day="'+i+'"')).join('')+'</details>'+btn('pace','Rythme et mémorisation '+icon('right'),'link')+'</div><h2>Mes données</h2><div class="list">'+item('export','save','Exporter en JSON','Sauvegarder sur cet appareil')+(navigator.share?item('share','arrow','Partager une copie','Via le menu de partage du système'):'')+item('import','doc','Importer une sauvegarde','Versions 1 et 2 · aperçu avant import')+item('old','errors','Rechercher ma V1 sur cet appareil')+item('rollback','time','Restaurer avant le dernier import')+item('reset','gear','Réinitialiser mes données')+'</div><h2>Hors connexion</h2><div class="box" id="offline"></div><h2>À propos</h2><img src="'+IMAGES[9]+'" alt="" class="badge-cover"><p>Atelier civique · 2.0 · 29 décembre 2026</p><p class="small">Aucun compte, aucune télémétrie. Tes réponses et tes notes restent dans ce navigateur. Les liens de référence s’ouvrent uniquement à ta demande. Les propositions et les corrigés sont pédagogiques.</p><p class="small">Livret intégré de mai 2026. Le ministère signale une édition de juillet 2026. Les pages du lecteur conservent la numérotation de mai.</p><a href="https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/livret-du-citoyen.html" target="_blank" rel="noopener noreferrer">Consulter la publication du ministère ↗</a>'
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
 let t=AC.estimate(st,national(),5).seconds
 panel('Diagnostic','<div class="banner">'+art(4)+'<strong>Les huit thèmes</strong><p>Choisis un format pour situer tes points forts et les notions à revoir.</p></div><div class="list">'+[['Court',8,'target'],['Moyen',16,'topic'],['Complet',40,'book']].map(([title,count,k])=>item('diagRun',k,title+' · '+count+' QCM',count/8+' par thème · ≈ '+Math.round(count*t/60)+' min',count,k==='topic'?'cream':'mint')).join('')+'</div><p class="small gap">Le format complet approfondit chaque thème. Les résultats restent des pistes à confirmer après quelques jours.</p>'+btn('startNow','Passer et commencer ma séance','link'))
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
 if(m)D={...m,sessions:a.sort((x,y)=>x.start-y.start),reads:b.sort((x,y)=>x.at-y.at)}
}
function warning(s){
 notice=s;blocked=true
 if(!$('#warning'))$('#app').insertAdjacentHTML('afterbegin','<div id="warning" class="brief" role="alert">'+esc(s)+btn('export','Exporter en JSON','link')+'</div>')
}
function save(s=null,replace=false,read=false,backup=null){
 if(!idb||blocked){if(replace)memoryCopy=backup;return Promise.resolve(!idb||!blocked)}
 const record=s&&clone(s),lastRead=read&&clone(D.reads.at(-1)),snap=replace?clone(D):null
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
  if(lastRead)b.put(lastRead,lastRead.at+'-'+lastRead.id)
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
 for(let k in base)if(k!=='config')base[k]=p[k]
 for(let [k,c] of Object.entries(p.config||{})){
  must(Object.hasOwn(modes,k)&&c.mode===k&&['all','national'].includes(c.scope)&&num(c.count,1,10000)&&num(c.minutes,1,240)&&list(c.themes,x=>themes.includes(x))&&list(c.subs,x=>string(x,140))&&num(c.level,0,3)&&['','E','F','L','P','A','O'].includes(c.origin))
  base.config[k]={mode:k,minutes:c.minutes,count:c.count,scope:c.scope,themes:c.themes,subs:c.subs,level:c.level,origin:c.origin,fav:!!c.fav,byTime:!!c.byTime,early:!!c.early}
 }
 return base
}
function parseData(raw){
 const x=typeof raw==='string'?JSON.parse(raw):raw,out=AC.defaults(),v1=x?.format==='atelier-civique-qcm/1'
 must(v1||x?.format===out.format,'Version de sauvegarde inconnue.')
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
 let uids=new Set(),last=0
 for(let [i,s] of x.sessions.entries()){
  let uid=v1?'v1-'+s.start+'-'+s.plan[0]:s.uid
  must(typeof uid==='string'&&/^[a-zA-Z0-9-]{1,140}$/.test(uid)&&!uids.has(uid),'Identifiant de séance en double ou invalide.');uids.add(uid)
  must(Object.hasOwn(modes,s.mode)&&time(s.start)&&s.start>0&&s.start>=last&&time(s.end)&&(!s.end?i===x.sessions.length-1:s.end>=s.start)&&['','expired','stop','complete'].includes(s.reason)&&!!s.end===!!s.reason)
  must(time(s.deadline)&&(s.mode==='exam'?s.deadline>s.start:!s.deadline)&&(s.mode==='endless'?Array.isArray(s.plan)&&s.plan.every(known)&&list(s.eligible,known)&&s.eligible.length>0&&s.plan.every(k=>s.eligible.includes(k)):list(s.plan,known))&&s.plan.length&&Array.isArray(s.events)&&s.events.length&&s.events.length<=s.plan.length)
  last=s.start;let cursor=s.start
  let clean={uid,mode:s.mode,start:s.start,end:s.end,deadline:s.deadline,reason:s.reason,plan:s.plan,events:[],diag:!!s.diag,target:!!s.target,reasons:{},y:num(s.y,0,1e7)?s.y:0}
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
   must(order.length===4&&(!e.done||pick.length)&&(pick.length<=1||q.key.length>1))
   let a={id:e.id,uid:uid+'-'+j,v,at:e.at,done:e.done,spent:e.spent||0,order,pick,doubt:v1?null:e.doubt,visible:v1||e.visible}
   if(e.done){
    a.ok=AC.correct(q,pick);a.extra=pick.filter(k=>!q.key.includes(k));a.missing=q.key.filter(k=>!pick.includes(k))
    if(!v1){must(e.ok===a.ok&&JSON.stringify(e.extra)===JSON.stringify(a.extra)&&JSON.stringify(e.missing)===JSON.stringify(a.missing),'Le corrigé enregistré est incohérent.')
     if(e.due!==undefined){must(time(e.due)&&string(e.why,250));a.due=e.due;a.why=e.why}else must(v===1)}
   }
   clean.events.push(a);cursor=e.done||e.at
  }
  must(s.reason!=='complete'||s.events.length===s.plan.length&&s.events.at(-1).done)
  out.sessions.push(clean)
 }
 return out
}
function merge(a,b){
 let x=clone(a)
 for(let field of ['sessions','personal','reads']){
  let key=y=>y.uid||(field==='reads'?y.at+'-'+y.id:y.id)
  let seen=new Map(x[field].map(y=>[key(y),y]))
  for(let y of b[field]){let z=seen.get(key(y));if(z){must(JSON.stringify(z)===JSON.stringify(y)||field==='reads','Deux versions différentes du même élément. Choisis une seule sauvegarde.')}else x[field].push(y)}
 }
 x.sessions.sort((a,b)=>a.start-b.start)
 x.fav=unique([...x.fav,...b.fav]);x.notes={...b.notes,...x.notes}
 if(!a.sessions.length)x.prefs=b.prefs
 return parseData(x)
}
function previewData(raw,rollback=false){
 try{preview=parseData(raw)
 let n=preview.sessions.filter(s=>!D.sessions.some(x=>x.uid===s.uid)).length
 panel('Vérifier la sauvegarde','<p>'+plural(preview.sessions.length,'séance')+' dont '+n+' à ajouter · '+plural(preview.fav.length,'favori')+' · '+preview.personal.length+' QCM personnels · '+plural(Object.keys(preview.notes).length,'note')+'</p>'+(preview.sessions.some(s=>s.events.some(e=>e.v===1))?'<p>La V1 conserve son ordre et ses réponses. Le doute et les anciennes lectures sont inconnus. La maîtrise reste à confirmer.</p>':'')+(!rollback?btn('merge','Fusionner sans doublon','primary'):'')+btn('replace','Remplacer ma progression','danger gap')+'<p class="small">Une copie de retour est conservée. En fusion, tes notes actuelles sont prioritaires.</p>')
 }catch{panel('Import impossible','<p>Fichier invalide, incompatible ou incohérent. Aucune donnée modifiée.</p>'+btn('import','Choisir un fichier','primary'))}
}
async function replaceAll(data,backup=true){
 let before=D
 try{D=parseData(data);if(!await save(null,true,false,backup?before:null))throw Error('Écriture refusée. La base précédente reste intacte.')
 update();appearance();scrolls={};lib=defLib();closeSheet(true);go(active()?'quiz':'home');ticker();toast('Données chargées.')}
 catch(err){D=before;update();panel('Opération annulée',esc(err.message))}
}
async function exportData(share){
 logTime();restartTime()
 const file=new File([JSON.stringify(D)],'Atelier-civique-'+stamp(Date.now())+'.json',{type:'application/json'})
 if(share&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(err){if(err.name==='AbortError')return}}
 let a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
let swReg,cacheState={core:false,docs:0,msg:''},imagesVerified=false
function offlineUI(){
 let el=$('#offline');if(!el)return
 if(standalone){
  if(!imagesVerified){let raw=$('#pictures')?.textContent||'';imagesVerified=raw.split('data:image/webp;base64,').length===98}
  el.innerHTML='<p>QCM intégrés · '+BANK.length+'</p><p>'+(imagesVerified?'97 pages intégrées au fichier HTML.':'Documents incomplets.')+'</p>'
 }else el.innerHTML='<p>'+(cacheState.core?'QCM disponibles hors ligne':cacheState.msg?'QCM hors ligne à vérifier':'Préparation des QCM…')+'</p><p>'+(cacheState.docs===97?'Documents disponibles hors ligne':'Documents · '+cacheState.docs+' / 97')+'</p><small>'+esc(cacheState.msg)+'</small>'+btn('verify','Vérifier et reprendre','link')+(swReg?.waiting&&!active()?btn('applyUpdate','Installer la mise à jour','primary'):'')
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

function targetedRun(ids,count=10){
 start({mode:'topic',count:Math.min(count,ids.length),ids:unique(ids),target:true})
}
function byFamily(id){return db.filter(q=>q.c===by.get(id)?.c&&!q.archived&&!q.hold).map(q=>q.id)}
function confirmPanel(title,text,action,v='',label='Confirmer'){panel(title,'<p>'+esc(text)+'</p>'+btn(action,label,'danger gap',v)+btn('close','Annuler','secondary'),true)}
function handle(a,v,b){
 if(expired())return
 if(exam()&&!['exit','close','stop','validate','export'].includes(a))return
 switch(a){
 case 'go':update();go(v);break
 case 'back':go(page==='settings'&&from!=='settings'&&from!=='quiz'?from:'home',returnID,true);break
 case 'settings':go('settings');break
 case 'close':closeSheet();break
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
 case 'detail':{let [uid,i]=v.split('/'),e=D.sessions.find(x=>x.uid===uid).events[+i];if(e.done){let q=qOf(e);D.reads.push({id:q.id,at:Date.now()});save(null,false,true);panel('Correction',feedback(q,e)+btn('one','Retenter','primary',q.id))}break}
 case 'mode':configure(v);break
 case 'discover':closeSheet(true);go('play');break

 case 'favorites':configure('topic',{scope:'all',fav:true});break
 case 'due':configure('errors',{scope:'national'});break
 case 'weak':configure('errors',{scope:'national',early:true});break
 case 'duration':config.byTime=true;config.minutes=+v;all('[data-a=duration]').forEach(x=>x.setAttribute('aria-pressed',x===b));forecast();break
 case 'clearConfig':configure(config.mode,{});break
 case 'launch':forecast();D.prefs.config[config.mode]={...config,adapt:false};start(config);break
 case 'filters':panel('Filtres et tri',filters(lib)+'<div class="stack top">'+select('state','Suivi',[['','Tous les états'],['pending','À terminer'],['weak','Fragiles ou à réactiver'],['bad','Erreurs à corriger'],['late','Rappels échus']],lib.state)+select('sort','Trier par',[['default','Thème et chapitre'],['wrong','Erreurs'],['lost','Oublis'],['old','Plus anciennes révisions'],['level','Difficulté']],lib.sort)+btn('applyFilters','Voir les résultats','primary')+btn('clearLib','Effacer les filtres','link')+'</div>');break
 case 'applyFilters':getFilters(lib);lib.state=$('#state').value;lib.sort=$('#sort').value;delete lib.ids;closeSheet(true);rerun();break
 case 'clearLib':lib=defLib();closeSheet(true);render();break
 case 'paging':lib.page+=+v;$('#libraryList').innerHTML=libraryList();$('#find').scrollIntoView();break
 case 'pending':lib={...defLib(),state:'pending'};go('book');break
 case 'selection':targetedRun(filterList);break
 case 'index':lib={...defLib(),ids:indices[+v]};go('book');break
 case 'one':targetedRun([v]);break
 case 'family':targetedRun(byFamily(v),1);break
 case 'fiche':fiche(v);break
 case 'comparisons':comparisons();break
 case 'compareTest':targetedRun(compareSets[+v][2].flatMap(n=>byFamily(BANK[n-1].id)),4);break
 case 'docs':panel('Documents','<div class="list">'+Object.entries(docNames).map(([k,l],i)=>item('read','doc',l,[83,3,11][i]+' pages'+(i===0?' · mai 2026':''),k)).join('')+'</div>');break
 case 'read':zoom=1;fac=false;reader(v);break
 case 'pageStep':{let k=$('#reader').dataset.doc;reader(k+'/'+(docPage[k]+Number(v)));break}
 case 'fac':fac=!fac;reader($('#reader').dataset.doc);break
 case 'zoom':zoom=Math.max(1,Math.min(4,zoom+v*.5));reader($('#reader').dataset.doc);break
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
 case 'resetOK':{let x=clone(D);if(v==='all')x=AC.defaults();else if(v==='sessions'){x.sessions=[];x.reads=[];x.prefs.diagnosed=false}else x[v]=v==='notes'?{}:[];replaceAll(x,false);break}
 case 'verify':verify();navigator.storage?.persist?.().catch(()=>{});break
 case 'applyUpdate':if(!active()&&swReg?.waiting){navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});swReg.waiting.postMessage('activate')}break
 }
}
document.addEventListener('click',ev=>{
 let b=ev.target.closest('[data-a]');if(!b||b.disabled)return
 if(b.dataset.a==='next'&&ev.detail>0&&performance.now()-lastAction<350)return
 try{handle(b.dataset.a,b.dataset.v||'',b)}catch(err){if($('#sheet').open)panel('Action impossible',esc(err.message),true);else toast(err.message)}
})
document.addEventListener('change',ev=>{
 let b=ev.target;if(expired())return
 if(b.name==='pick'&&active()&&!evt().done){
  let e=evt();e.pick=all('input[name=pick]:checked').map(el=>e.order[+el.value])
  $('[data-a=validate]').disabled=!e.pick.length
  if(b.type==='checkbox')$('#picked').textContent=e.pick.length+' choix sur 4'
  logTime();restartTime();save(active());return
 }
 if(b.id==='doubt'&&evt()){evt().doubt=b.checked;save(active());return}
 if(b.closest('#configure')){forecast();return}
 if(b.id==='pageNo'){reader($('#reader').dataset.doc+'/'+b.value);return}
 if(b.id==='importer'&&b.files.length){let f=b.files[0];b.value='';if(f.size>100000000){panel('Fichier trop lourd','Choisis une sauvegarde JSON de moins de 100 Mo.');return}f.text().then(x=>previewData(x)).catch(()=>panel('Lecture impossible','Essaie une autre sauvegarde.'));return}
 if(page==='settings'&&!$('#sheet').open){
 let p=D.prefs
 if(b.id==='daily')p.minutes=+b.value
 if(b.id==='date')p.date=b.value
 if(b.id==='reduce')p.motion=!b.checked
 if(b.id==='think')p.think=b.checked
 if(b.hasAttribute('data-day')){p.days=all('[data-day]:checked').map(x=>+x.dataset.day);b.closest('details').querySelector('summary').textContent='Jours disponibles · '+p.days.length}
 appearance();save()
 }
})
document.addEventListener('input',ev=>{
 let b=ev.target
 if(b.id==='find'){lib.term=b.value;rerun()}
 if(b.id==='count'||b.id==='minutes'){config.byTime=false;all('[data-a=duration]').forEach(x=>x.setAttribute('aria-pressed','false'));forecast()}
 if(b.id==='intervals')b.setCustomValidity('')
 if(b.dataset.note){D.notes[b.dataset.note]=b.value;save()}
})
document.addEventListener('submit',ev=>{ev.preventDefault();if(ev.target.id==='own')ownSubmit(ev.target)})
document.addEventListener('toggle',ev=>{if(ev.target.closest?.('#sheet')&&ev.target.open&&ev.target.querySelector('[data-a=compareTest]')){let i=ev.target.querySelector('[data-a=compareTest]').dataset.v;for(let n of compareSets[+i][2]){D.reads.push({at:Date.now(),id:BANK[n-1].id});save(null,false,true)}}},true)
document.addEventListener('toggle',ev=>{
 const el=ev.target
 if(!el.matches?.('details.guide')||!el.open)return
 const doc=$('#reader')?.dataset.doc,seen=new Set()
 for(const q of BANK.filter(q=>q.lp===docPage[doc]&&(q.doc==='charte'?'charte':'livret')===doc)){
  if(seen.has(q.c))continue
  seen.add(q.c);D.reads.push({at:Date.now(),id:q.id});save(null,false,true)
 }
},true)
function checkpoint(){if(page==='quiz'&&active()){logTime();active().y=Math.round(scrollY);save(active())}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint();else{ticker();restartTime();verify()}})
addEventListener('pagehide',checkpoint);addEventListener('pageshow',()=>{if(st){ticker();restartTime()}})
async function init(){
 try{await openDB()}catch{idb=null;warning('Stockage indisponible. Exporte ta progression avant de fermer.')}
 update();appearance();page=active()?'quiz':'home';history.replaceState({page},'')
 render(active()?.y||0);ticker();setInterval(ticker,350);setInterval(()=>{if(!document.hidden&&pauseTime){checkpoint();restartTime()}},12000)
 offline()
}
init().catch(err=>{$('#app').textContent='Ouverture impossible. Recharge la page. '+err.message})

