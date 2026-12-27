/* Программа ЕГЭ · Арина · движок интерактивных уроков (Teacher).
   Урок = экран с плитками-блоками; блок открывается по нажатию, назад — кнопкой «Урок».
   Ничего не сохраняется: урок всегда открывается с начала. */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ICON={
 home:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 7.5 8 2l6 5.5M3.5 6.5V14h9V6.5"/></svg>',
 back:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 3 5 8l5 5"/></svg>',
 restart:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2.5 8a5.5 5.5 0 1 0 1.7-4M2.5 2.5v3h3"/></svg>',
 expand:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 2h5v5M7 14H2V9M14 2 9 7M2 14l5-5"/></svg>',
 say:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M2.5 6v4H5l3.5 3V3L5 6z"/><path d="M11 5.6a3.4 3.4 0 0 1 0 4.8M12.9 3.9a6 6 0 0 1 0 8.2"/></svg>'
};
const KIND={warm:'Warm-up',listen:'Listening',vocab:'Vocabulary',gram:'Grammar',read:'Reading',write:'Writing',speak:'Speaking'};
let L,cur=-1,timers=[],standalone=false,replay=null,scope=null,speechScope=null,panelScopes=[];const isEduLesson=l=>!!l?.eduWorkspace||/#edu$/.test(l?.backHref||'');const isEdu=()=>isEduLesson(L);const eduGroup=l=>isEduLesson(l)?pairedLanguageActivities(l.acts):null;
const pad2=n=>String(n).padStart(2,'0');
/* Speaking 2 + 3: four direct questions followed by their interview share one screen. */
function speakingPair(l){const acts=l?.acts||[];for(let i=0;i<acts.length-1;i++){const a=acts[i],b=acts[i+1];if(a.type==='speak2'&&b.type==='interview'&&!a.render&&!b.render)return {left:a,right:b,indices:[i,i+1]};}return null;}
function steps(l){if(l.pages)return pageEntries(l);const g=eduGroup(l),s=speakingPair(l);return l.acts.map((a,i)=>({a,i})).filter(({i})=>!g||!g.indices.includes(i)||i===Math.min(...g.indices)).filter(({i})=>!s||!s.indices.includes(i)||i===s.indices[0]).map((st,j)=>{const pair=!!s&&s.indices.includes(st.i);return {...st,pair,n:s?(pair?s.indices.map(k=>pad2(k+1)).join('–'):pad2(st.i+1)):pad2(j+1),short:s?(pair?s.indices.map(k=>k+1).join('–'):String(st.i+1)):String(j+1)};});}
function groupLabel(l,i){if(l.pages)return l.pages[i]?.title||'';const g=eduGroup(l),s=speakingPair(l);return g&&g.indices.includes(i)?'Grammar & Vocabulary':s&&s.indices.includes(i)?s.left.title+' + '+s.right.title:l.acts[i].title;}
function updateMini(){const st=steps(L);$('#mini').innerHTML=st.map(({a,i,short,pair})=>`<button class="k-${a.kind}${pair?' wide':''}" title="${esc(groupLabel(L,i))}" data-i="${i}">${short}</button>`).join('');Array.from(document.querySelectorAll('#mini button')).forEach(b=>b.onclick=()=>open(+b.dataset.i));}
function selectEducationLesson(id){const next=L.eduWorkspace?.[id];if(!next||next===L)return;clearLayouts();clearT();unbig();L=next;cur=-1;document.title=L.title+' · Arina EGE - Teacher';$('.pTitle').innerHTML=esc(L.title)+' <span>· '+esc(L.sub||'')+'</span>';$('#programBack').href=L.backHref;const u=new URL(location.href);u.searchParams.set('id',id);history.replaceState(null,'',u.href);updateMini();}
function workspaceHTML(){const entries=Object.entries(L.eduWorkspace);return `<div class="edu-workspace-head"><div><h1>${esc(L.topicTitle||'Education and learning')}</h1></div><nav class="sessions">${entries.map(([key,l],i)=>`<button class="pBtn" data-session="${i}" aria-pressed="${l===L}">Lesson ${i+1}</button>`).join('')}</nav></div><div class="edu-workspace">${entries.map(([id,l])=>{const g=eduGroup(l),st=steps(l);return `<section class="edu-lesson-column${l===L?' active':''}"><header><b>${esc(l.title.replace('Education · ',''))}</b><small>${esc(l.sub||'')}</small></header><div class="edu-activity-list">${st.map(({a,i,n,pair,count})=>{const paired=g&&g.indices.includes(i);return `<button type="button" class="edu-activity k-${a.kind}" data-edu-id="${esc(id)}" data-edu-i="${i}" title="${esc(l.pages?a.note:paired?'Грамматика и лексика на одном экране':pair?'Устное 2 и 3 на одном экране':a.note||a.title)}"><span class="edu-activity-number">${n}</span><span class="edu-activity-title">${esc(groupLabel(l,i))}</span><small>${esc(l.pages?'':paired?'GRAM / LEX':pair?'SPEAK 2–3':a.ege||KIND[a.kind])}</small></button>`;}).join('')}</div>${l.footer?`<details class="edu-homework"><summary>Домашнее задание</summary><p>${l.footer}</p></details>`:''}</section>`;}).join('')}</div>`;}

/* Timers, speech and audio belong to the panel that started them; without a panel everything is global. */
function scoped(fn){const s=scope;return()=>{const prev=scope;scope=s;try{fn()}finally{scope=prev}}}
function clearT(){
 const s=scope;
 try{if(!s||speechScope===s)speechSynthesis.cancel()}catch(e){}
 (s?[s.timers]:[timers,...panelScopes.map(p=>p.timers)]).forEach(list=>list.forEach(t=>{clearInterval(t);clearTimeout(t)}));
 if(s)s.timers.length=0;else{timers=[];panelScopes.forEach(p=>p.timers.length=0)}
 $$('audio',s?s.panel:document).forEach(a=>a.pause());
 if(window.__au&&(!s||window.__au.__panel===s.panel))window.__au.pause();
}
function every(fn,ms){const s=scope,t=setInterval(scoped(fn),ms);(s?s.timers:timers).push(t);return t}
function after(fn,ms){const s=scope,t=setTimeout(scoped(fn),ms);(s?s.timers:timers).push(t);return t}
function fmt(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}

/* ---------- page ---------- */
window.renderLesson=function(lesson){
 L=lesson;document.body.classList.add('teacher-program-lesson');document.body.classList.toggle('education-lesson',isEdu());document.title=L.title+' · Arina EGE - Teacher';
 document.body.innerHTML=`<header class="pTop"><span class="pTag">Teacher</span><div class="pTitle">${esc(L.title)} <span>· ${esc(L.sub||'')}</span></div><div class="mini" id="mini"></div><span class="sp"></span>
 <button class="pBtn" id="lessonHome" style="display:none">${ICON.back} ${L.eduWorkspace?'Уроки':'Урок'}</button><a class="pBtn" id="programBack" href="${esc(L.backHref||'index.html')}">${ICON.home} Программа</a>${isEdu()?'<a class="pBtn edu-hub" href="../index.html">Home</a>':''}</header>
 <main class="pMain" id="main"></main><div class="shade" id="shade"></div>`;
 $('#lessonHome').onclick=home;$('#shade').onclick=unbig;
 updateMini();
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open],.core-workspace')){if(document.body.classList.contains('bigOn'))unbig();else if(cur>-1)home()}});
 const task=(L.activeEducation||L.groups)&&location.hash.match(/^#task-([123])$/);
 if(task)openPage(Number(task[1])-1);
 else if((L.activeEducation||L.groups)&&location.hash==="#lessons")home();else if(L.eduWorkspace)openPage(L.activeEducation&&location.hash==='#grammar'?Math.max(0,L.acts.findIndex(a=>a.type==='combined')):0);else home();scrollTo(0,0);
};
function educationList(){
 $('.pTitle').textContent=L.groups?L.topicTitle:'Education and learning';
 $('#main').innerHTML='<div class="courseList">'+Object.entries(L.eduWorkspace).map(([id,l],index)=>{
   const name=esc(l.title.split(' · ').slice(2).join(' · '));
   const groups=l.groups||l.pages.slice(0,l.total).map(page=>{
    const a=l.acts[page.cols[0][0]];
    return [a.label,a.minutes];
   });
   const tasks=groups.map(([label,mins],i)=>{
    const a=l.acts[l.pages[i].cols[0][0]];
    return `<button class="courseTask k-${a.kind}" data-edu-id="${esc(id)}" data-edu-i="${i}"><strong>${esc(label)}</strong><small>${mins} мин</small></button>`;
   }).join('');
   return `<section class="courseRow" aria-label="${name}"><header><b>${index+1}</b><div><h2>${name}</h2><small>${esc(l.sub)}</small></div></header><div class="courseTasks">${tasks}</div>${l.footer?`<details><summary>Домашнее задание</summary><div>${l.footer}</div></details>`:''}</section>`;
 }).join('')+'</div>';
 $$('[data-edu-id]').forEach(b=>b.onclick=()=>{
  selectEducationLesson(b.dataset.eduId);
  $('.pTitle').innerHTML=esc(L.title)+' <span>· '+esc(L.sub)+'</span>';
  history.replaceState(null,'',location.pathname+location.search);
  openPage(+b.dataset.eduI);
 });
 history.replaceState(null,'',location.pathname+location.search+'#lessons');
 scrollTo(0,0);
}
function home(){
 clearLayouts();clearT();unbig();cur=-1;standalone=false;$('#lessonHome').style.display='none';$('#mini').style.display='none';
 if(L.activeEducation||L.groups)return educationList();
 if(L.eduWorkspace){$('#main').innerHTML=workspaceHTML();
 $$('.edu-lesson-column').forEach((col,n)=>{
  const lesson=Object.values(L.eduWorkspace)[n],used=new Set();
  $$('.edu-activity',col).forEach(b=>{
   const a=lesson.acts[lesson.pages[+b.dataset.eduI].cols[0][0]],label=sectionName(a);
   if(lesson.total){const i=+b.dataset.eduI;if(i>=lesson.total){b.remove();return}$('.edu-activity-title',b).textContent=a.label+' · '+a.minutes+' мин';return}if(used.has(label)){b.remove();return}
   used.add(label);$('.edu-activity-title',b).textContent=label;$('.edu-activity-number',b).textContent=pad2(used.size);
  });
 });
 const tabs=[...document.querySelectorAll('[data-session]')];
 tabs.forEach((tab,i)=>tab.onclick=()=>{
  tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===tab)));
  document.querySelectorAll('.edu-lesson-column').forEach((col,k)=>col.classList.toggle('active',i===k));
  selectEducationLesson(Object.keys(L.eduWorkspace)[i]);
 });
 Array.from(document.querySelectorAll('[data-edu-id]')).forEach(b=>b.onclick=()=>{selectEducationLesson(b.dataset.eduId);open(+b.dataset.eduI)});scrollTo(0,0);return;}
 $('#main').innerHTML=`<div class="lHead"><h1>${esc(L.head||L.title)}</h1><p>${esc(L.goal||'')}</p></div>
 <div class="tiles">${steps(L).map(({a,i,n,pair,count})=>`<button class="tile k-${a.kind}${a.optional?' opt':''}${pair?' pair':''}" data-i="${i}"><span class="mech">${isEdu()?n+' · ':''}${esc(KIND[a.kind]||'')}${a.mech&&a.mech!==KIND[a.kind]?' · '+esc(a.mech):''}</span><b>${esc(groupLabel(L,i))}</b><small>${esc(pair?'Устное 2 и 3 на одном экране · модели ответов':eduGroup(L)?.indices.includes(i)?'Две независимые панели · грамматика и лексика':a.note||'')}</small>${L.pages?`<span class="n">${count} упр.</span>`:pair?'<span class="n">Устное 2–3</span>':a.ege?`<span class="n">${esc(a.ege)}</span>`:''}</button>`).join('')}</div>
 ${L.footer?(isEdu()?`<details class="edu-homework"><summary>Домашнее задание и материалы</summary><p class="lNote">${L.footer}</p></details>`:`<p class="lNote">${L.footer}</p>`):''}`;
 $$('.tile').forEach(t=>t.onclick=()=>open(+t.dataset.i));
}
function open(i,solo=false){
 if(L.pages){openPage(i);return}
 clearLayouts();clearT();unbig();standalone=solo;const g=eduGroup(L),sp=solo?null:speakingPair(L),st=steps(L);if(g&&!solo&&g.indices.includes(i))i=Math.min(...g.indices);if(sp&&sp.indices.includes(i))i=sp.indices[0];const pos=st.findIndex(x=>x.i===i);cur=i;const a=L.acts[i];if(!a)return;const keysHtml=sp&&sp.indices.includes(i)?a.keys||sp.right.keys:a.keys;
 $('#lessonHome').style.display='';$('#mini').style.display='';
 Array.from(document.querySelectorAll('#mini button')).forEach(b=>b.classList.toggle('on',+b.dataset.i===(st[pos]?.i??i)));
 $('#main').innerHTML=`<section class="act k-${a.kind}" id="act"><div class="aHead"><span class="mech">${esc(a.mech||KIND[a.kind])}</span>${a.ege?`<span class="ege">${esc(a.ege)}</span>`:''}<h2>${esc(a.title)}</h2><span class="sp"></span><span class="cnt" id="cnt"></span>
 ${isEdu()?`<button class="pBtn edu-step" id="eduPrev" ${pos<=0?'disabled':''} title="Предыдущее упражнение">←</button><button class="pBtn edu-step" id="eduNext" ${pos>=st.length-1?'disabled':''} title="Следующее упражнение">→</button>`:''}<button class="iconBtn" id="restart" title="Сначала">${ICON.restart}</button><button class="iconBtn" id="big" title="Развернуть / свернуть">${ICON.expand}</button></div>
 ${a.pred?`<div class="pred"><i>${esc(a.predLabel||'Prediction')}</i><span>${esc(a.pred)}</span></div>`:''}<div id="body"></div>
 ${keysHtml?`<div style="margin-top:10px"><button class="keysBtn" id="keysBtn">Ключи</button><div class="keys" id="keys">${keysHtml}</div></div>`:''}</section>`;
 $('#restart').onclick=()=>open(i,solo);$('#big').onclick=toggleBig;if(isEdu()){$('#eduPrev').onclick=()=>{if(pos>0)open(st[pos-1].i)};$('#eduNext').onclick=()=>{if(pos<st.length-1)open(st[pos+1].i)}}
 if(keysHtml)$('#keysBtn').onclick=()=>$('#keys').classList.toggle('on');
 const group=solo?null:pairedLanguageActivities(L.acts);
 if(sp&&sp.indices.includes(i)){renderSpeakingCombo(sp,$('#body'));}
 else if(group&&group.indices.includes(i)){renderLanguagePair(group,i,$('#body'));if(isEdu()){const game=group.left.find(({a})=>a.timer);if(game){const b=document.createElement('button');b.className='pBtn';b.textContent='Speed Game';b.onclick=()=>open(game.i,true);$('.aHead .sp').before(b);}}}else if(isEdu()||!renderSpeakingPair(a,i,$('#body'))){const f=a.render||TYPES[a.type];if(f)f(a,$('#body'));else $('#body').textContent='Тип задания не найден: '+a.type;}
 if(solo&&isEdu()&&g){const b=document.createElement('button');b.className='pBtn';b.textContent='Грамматика + лексика';b.onclick=()=>open(i);$('.aHead .sp').before(b);}
 if(keysHtml)bindKeys($('#keysBtn'),$('#keys'));
 scrollTo(0,0);
}
function toggleBig(){const act=$('#act');const on=act.classList.toggle('big');document.body.classList.toggle('bigOn',on)}
function unbig(){const act=$('#act');if(act)act.classList.remove('big');document.body.classList.remove('bigOn')}
const setCnt=t=>{const c=(scope&&scope.count)||document.querySelector('#cnt');if(c)c.innerHTML=t};

/* ---------- Education pages: two or three activity panels share every screen ---------- */
const plural=(n,forms)=>{const m=n%100;if(m>10&&m<20)return forms[2];const k=n%10;return k===1?forms[0]:k>1&&k<5?forms[1]:forms[2]};
function pageEntries(l){
 return l.pages.map((page,p)=>{
  const acts=page.cols.flat().map(i=>l.acts[i]).filter(Boolean),first=acts[0]||{};
  return {a:{kind:first.kind||'warm',title:page.title,mech:acts.length+' '+plural(acts.length,['упражнение','упражнения','упражнений']),note:acts.map(a=>a.title).join(' · '),ege:'',optional:false},i:p,n:pad2(p+1),short:String(p+1),page:p,count:acts.length};
 });
}
function bindKeys(button,keys){
 if(!button||!keys)return;
 button.onclick=()=>{const dialog=document.createElement('dialog');dialog.className='lesson-keys-dialog';dialog.innerHTML='<form method="dialog"><button class="pBtn">Закрыть</button></form><h3>Ключи для учителя</h3>'+keys.innerHTML;document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal()};
}
function panelHTML(a,i){
 return `<section class="edu-panel k-${a.kind}" data-act="${i}"><header class="edu-panel-head"><span class="mech">${esc(a.mech||KIND[a.kind])}</span>${a.ege?`<span class="ege">${esc(a.ege)}</span>`:''}<h3>${esc(a.title)}</h3>${a.optional?'<span class="edu-optional">если останется время</span>':''}<span class="sp"></span><span class="cnt edu-panel-cnt"></span>${a.keys?'<button class="keysBtn" type="button">Ключи</button>':''}</header>
 ${a.pred?`<div class="pred"><i>${esc(a.predLabel||'Prediction')}</i><span>${esc(a.pred)}</span></div>`:''}<div class="edu-panel-body"></div>${a.keys?`<div class="keys" hidden>${a.keys}</div>`:''}</section>`;
}
function renderPanel(a,panel){
 if(!a||!panel)return;
 const body=$('.edu-panel-body',panel),count=$('.edu-panel-cnt',panel),index=+panel.dataset.act;
 const s=panel.__scope||(panel.__scope={panel,count,timers:[]});
 if(!panelScopes.includes(s))panelScopes.push(s);
 ['click','input','change','keydown','focusin','pointerdown'].forEach(type=>panel.addEventListener(type,()=>{scope=s},true));
 scope=s;
 try{
  if(["headings","gapmatch"].includes(a.type))educationReading(a,body);
  else if(!a.render&&['fipi','kahoot','sort'].includes(a.type)&&a.panel!=='quiz'){
   const pane=taskSheetPane([{a,i:index}],KIND[a.kind],{current:index,pager:!!L.eduWorkspace,title:false});
   body.replaceChildren(pane);
   if(!L.eduWorkspace&&a.type==='kahoot'&&a.timer)attachSpeedGame(pane,a);
  }else{
   const f=a.render||TYPES[a.type];
   if(f)f(a,body);else body.textContent='Тип задания не найден: '+a.type;
  }
 }finally{scope=null}
 bindKeys($('.keysBtn',panel),$('.keys',panel));
}
function attachSpeedGame(pane,a){
 const top=$('.language-pane-top',pane),sheet=$('.language-sheet',pane),footer=$('.language-footer',pane);
 const game=document.createElement('div'),play=document.createElement('button'),back=document.createElement('button');
 game.className='language-game';game.hidden=true;
 play.type=back.type='button';play.className='pBtn';play.textContent='Speed Game';
 back.className='pBtn';back.textContent='← К списку';back.hidden=true;
 const start=()=>{replay=()=>TYPES.kahoot(a,game);replay()};
 play.onclick=()=>{top.hidden=true;sheet.hidden=true;footer.hidden=true;game.hidden=false;back.hidden=false;start()};
 back.onclick=()=>{replay=null;clearT();game.replaceChildren();game.hidden=true;back.hidden=true;top.hidden=false;sheet.hidden=false;footer.hidden=false};
 top.append(play);top.hidden=false;pane.append(game,back);
 layoutClosers.push(()=>{replay=null});
}
function sectionName(a){
 if(a.pairedDecks)return "Vocabulary & Collocations";
 return ({review:'Check-in',cards:a.quiz?'Vocabulary review':'Vocabulary',gapmatch:'Reading 11',headings:'Reading 10',speak2:'Speaking 2',speak4:'Speaking 4',image:'Speaking 1',interview:'Speaking 3',listen:a.ege?'Listening 3–9':'Listening',fipi:a.ege==='19–24'?'Grammar 19–24':'Word formation',kahoot:a.title.includes('Writing')?'Writing 38':'Grammar',topicCoreExam:'Vocabulary 30–36',match:'Speaking practice',sequence:'Writing 38',errorhunt:'Email practice',link:'Email 37'})[a.type]||a.title
}
function legacyStudyPage(p){
 const pages=L.pages,act=n=>L.acts[pages[n].cols[0][0]];
 const groups=new Map();
 pages.forEach((v,n)=>{
  const label=sectionName(act(n));
  if(!groups.has(label))groups.set(label,[]);
  groups.get(label).push(n);
 });
 const current=sectionName(act(p)),set=groups.get(current),a=act(p);
 const order=[...groups.values()].map(ns=>ns[0]),pos=order.indexOf(set[0]);
 const ids=Object.keys(L.eduWorkspace),lesson=ids.findIndex(id=>L.eduWorkspace[id]===L);
 const menu=[...groups].map(([label,ns])=>`<button data-jump="${ns[0]}" class="${current===label?'selected':''}">${label}</button>${label===current&&a.type==='cards'&&ns.length>1?ns.map(n=>`<button data-jump="${n}" class="subset ${p===n?'chosen':''}">${esc(act(n).title.replace('Study routines · Collocations','Collocations').replace('Confusing words · Education','Confusing words').replace('School uniforms · Pros & Cons','School uniforms').replace('Collocations · Do or make?','Do or make?').replace('Prepositions & word patterns','Word patterns').replace('Vocabulary · University words and linking words','University words'))}</button>`).join(''):''}`).join('');
 const variants=set.length>1?`<select id="subtask" aria-label="Выберите задание">${set.map(n=>`<option value="${n}" ${n===p?'selected':''}>${esc(act(n).title)}</option>`).join('')}</select>`:'';
 const tools=pages.flatMap(page=>page.tools||[]).map(t=>{const link=L.acts[t.i]?.links?.[0];return link?`<a href="${esc(link[1])}" target="_blank" rel="noopener">${esc(t.label||link[0])}</a>`:''}).join('');
 $('#main').innerHTML=`<div class="study"><nav class="rail"><select id="session" aria-label="Урок">${ids.map((id,n)=>`<option value="${id}" ${lesson===n?'selected':''}>Lesson ${n+1}</option>`).join('')}</select>
 <div class="railList">${menu}</div><select id="smallNav" aria-label="Раздел">${[...groups].map(([label,ns])=>`<option value="${ns[0]}" ${label===current?'selected':''}>${label}</option>`).join('')}</select>
 ${tools}${L.footer?'<button id="assignment">Homework</button>':''}</nav>
 <div class="desk"><header class="studyTitle"><b>${current}</b>${variants||'<span>'+esc(a.type==='review'?a.review[0]+' · 2 мин':a.title)+'</span>'}
 <div class="utilities"></div><button class="iconBtn" id="restart" title="Начать заново">${ICON.restart}</button></header>
 <div id="body" class="edu-page"><div class="edu-col">${panelHTML(a,pages[p].cols[0][0])}</div></div>
 <div class="steps"><button class="pBtn" id="eduPrev" ${pos?'':'disabled'}>← Back</button><span>${pos+1} / ${order.length}</span><button class="pBtn" id="eduNext">${pos===order.length-1?(lesson===ids.length-1?'Уроки':'Lesson '+(lesson+2)):'Next →'}</button></div></div></div>`;
 $('#lessonHome').style.display='';$('#mini').style.display='none';
 const change=id=>{selectEducationLesson(id);openPage(0)};
 $('#session').onchange=e=>change(e.target.value);
 $$('.rail [data-jump]').forEach(b=>b.onclick=()=>openPage(+b.dataset.jump));
 for(const x of $$('#subtask,#smallNav'))x.onchange=()=>openPage(+x.value);
 $('#eduPrev').onclick=()=>openPage(order[pos-1]);
 $('#eduNext').onclick=()=>pos<order.length-1?openPage(order[pos+1]):ids[lesson+1]?change(ids[lesson+1]):home();
 $('#restart').onclick=()=>openPage(p);
 finishStudyPage(a);
}
function studyPage(p){
 if(!L.total)return legacyStudyPage(p);
 const pages=L.pages,act=n=>L.acts[pages[n].cols[0][0]];
 const ids=Object.keys(L.eduWorkspace),lesson=ids.findIndex(id=>L.eduWorkspace[id]===L);
 const a=act(p),count=L.total,extra=p>=count;
 const items=pages.map((_,n)=>act(n));
 const menu=items.slice(0,count).map((v,n)=>`<button data-jump="${n}" class="${p===n?'selected':''}" ${p===n?'aria-current="step"':''}><span>${esc(v.label)}</span><small>${v.minutes}′</small></button>`).join('');
 const tools=pages.flatMap(page=>page.tools||[]).map(t=>{const link=L.acts[t.i]?.links?.[0];return link?`<a href="${esc(link[1])}" target="_blank" rel="noopener">${esc(t.label||link[0])}</a>`:''}).join('');
 $('#main').innerHTML=`<div class="study routes"><nav class="rail"><select id="session" aria-label="Урок">${ids.map((id,n)=>`<option value="${id}" ${lesson===n?'selected':''}>Lesson ${n+1} · 60 мин</option>`).join('')}</select>
 <div class="railList">${menu}</div><select id="smallNav" aria-label="Раздел">${items.slice(0,count).map((v,n)=>`<option value="${n}" ${p===n?'selected':''}>${esc(v.label)} · ${v.minutes}′</option>`).join('')}</select>
 <select id="extraSet" aria-label="Дополнительные задания"><option value="">Дополнительно</option>${items.slice(count).map((v,n)=>`<option value="${n+count}" ${p===n+count?'selected':''}>${esc(v.title)}</option>`).join('')}</select>
 ${tools}${L.footer?'<button id="assignment">Homework</button>':''}</nav>
 <div class="desk"><header class="studyTitle"><b>${extra?'Практика':esc(a.label)}</b><span>${esc(a.type==='review'?a.review[1]:a.title)}</span>
 <div class="utilities"></div><button class="iconBtn" id="restart" title="Начать заново">${ICON.restart}</button></header>
 <div id="body" class="edu-page"><div class="edu-col">${panelHTML(a,p)}</div></div>
 <div class="steps"><button class="pBtn" id="eduPrev" ${p?'':'disabled'}>${extra?'← К уроку':'← Back'}</button><span>${extra?'Дополнительное задание':(p+1)+' / '+count+' · '+a.minutes+' мин'}</span><button class="pBtn" id="eduNext">${extra||p===count-1?'Уроки':'Next →'}</button></div></div></div>`;
 $('#lessonHome').style.display='';$('#mini').style.display='none';
 if(!extra)L.returnTo=p;
 $('#session').onchange=e=>{selectEducationLesson(e.target.value);openPage(0)};
 $$('.rail [data-jump]').forEach(b=>b.onclick=()=>openPage(+b.dataset.jump));
 for(const x of $$('#extraSet,#smallNav'))x.onchange=()=>openPage(x.value===''?L.returnTo||0:+x.value);
 $('#eduPrev').onclick=()=>openPage(extra?L.returnTo||0:p-1);
 $('#eduNext').onclick=()=>extra||p===count-1?home():openPage(p+1);
 $('#restart').onclick=()=>{if(a.reset)a.reset();if(a.type==='combined')a.parts.forEach(v=>delete v.draft);openPage(p)};
 if(a.intro){
  const box=document.createElement('aside');box.className='topicIntro';
  a.intro.render(a.intro,box);$('.edu-col').prepend(box);
 }
 finishStudyPage(a);
 if(L.activeEducation&&!extra&&p>0)window.eduExtend(lesson,p,$('.steps'));
}
function finishStudyPage(a){
 function info(label,html){
  const b=document.createElement('button');b.className='pBtn';b.textContent=label;
  b.onclick=()=>{const d=document.createElement('dialog');d.className='studyInfo';d.innerHTML='<form method="dialog"><button class="pBtn">Закрыть</button></form>'+html;document.body.append(d);d.onclose=()=>d.remove();d.showModal()};
  $('.utilities').append(b);return b
 }
 if($('#assignment'))$('#assignment').replaceWith(info('Homework',L.footer));
 if(a.pred){info(a.type==='listen'?'Инструкция':'Разминка',esc(a.pred));$('.pred').remove()}
 if(a.type==='gapmatch'||a.type==='headings')info('Как выполнить', 'Нажмите букву в тексте или в бланке. Выберите подходящий вариант. Используйте каждую цифру один раз. Один вариант лишний.');
 if(a.type==='starter'){
   const host=$('.edu-panel-body');
   window.activeEdu(host,a.lessonIndex,(tabs,right)=>{
   const boxes=a.decks.map((deck,i)=>{
    const box=document.createElement('div');right.append(box);educationCards(deck,box,'start'+i+'-');box.hidden=!!i;
    if(a.decks.length>1){
     const b=document.createElement('button');b.className='pBtn';b.textContent=i?'Collocations':'Vocabulary';b.setAttribute('aria-pressed',String(!i));tabs.append(b);
     b.onclick=()=>{boxes.forEach((v,k)=>v.hidden=k!==i);[...tabs.children].forEach((v,k)=>v.setAttribute('aria-pressed',String(k===i)))};
    }
    return box
   });
   });
 }else if(a.type==='oralPair'){
   renderSpeakingCombo(a,$('.edu-panel-body'));
 }else if(a.type==='combined'){
   const host=$('.edu-panel-body');host.classList.add('duo','examDuo');
   if(!a.parts[1].extended)host.classList.add('longGrammar');
   if(a.parts[0].texts[0].title==='Further Education')host.classList.add('collegeGrammar');
   host.closest('.study').classList.add('examStudy');
   $('.steps').append($('.utilities'),$('#restart'));
   info('Инструкция','<p><b>19–24.</b> Прочитайте текст. Преобразуйте, если необходимо, слова, напечатанные заглавными буквами, так, чтобы они грамматически соответствовали содержанию текста. Заполните пропуски полученными словами.</p><p><b>25–29.</b> Прочитайте текст. Образуйте от слов, напечатанных заглавными буквами, однокоренные слова так, чтобы они грамматически и лексически соответствовали содержанию текста. Заполните пропуски полученными словами.</p>');
   a.parts.forEach((part,i)=>{
    const pane=taskSheetPane([{a:part,i}],i?'25–29 · Word formation':'19–24 · Grammar',{heading:true,joined:true,exam:i?'25–29':'19–24',pager:false,draft:part.draft??={}});
    host.append(pane);
   });
 }else renderPanel(a,$('.edu-panel'));
 if(a.writing){const link=document.createElement('a');link.className='pBtn writingOpen';link.href=a.writing.links[0][1];link.target='_blank';link.rel='noopener';link.textContent='Написать письмо';$('.utilities').append(link)}
 if(a.type==='speak4'&&$('.sp4 .chips')){
  const phrases=$('.sp4 .chips');info('Фразы',phrases.outerHTML);phrases.remove();
 }
 if(a.type==='image'&&a.img.includes('edu-exp-reading')){
  const text=document.createElement('article');text.className='aloud';
  text.innerHTML='<p>Education plays a vital role in the lives of teenagers in Russia. The education system focuses on providing a comprehensive and well-rounded education to prepare them for the future. Teenagers attend secondary schools, where they study a wide range of subjects, including mathematics, sciences, languages, social sciences, and humanities. With a strong emphasis on academic achievement, students are encouraged to excel in their studies.</p><p>In addition to academics, extracurricular activities are an important part of the educational experience for teenagers in Russia. They have access to various clubs, sports teams, and creative outlets, which help them develop their talents and interests. Furthermore, there is an increasing emphasis on digital literacy and technology integration in education. Teenagers are exposed to modern tools and resources to enhance their learning experience. The Russian government also focuses on providing equal opportunities for education. Scholarships and financial aid programs are available to help students from disadvantaged backgrounds access quality education.</p>';
  $('.imgAct img').replaceWith(text);
  const pager=document.createElement('div');pager.className='turns';$('.imgAct .side').append(pager);textPages(text,pager);
  info('Инструкция','Imagine that you are preparing a project with your friend. You have found some interesting material for the presentation and you want to read this text aloud to your friend. You have 1.5 minutes to read the text silently, then be ready to read it out aloud. You will not have more than 1.5 minutes to read it.');
 }
 $('.utilities').append(...$$('.edu-panel-head .keysBtn,.edu-panel-head .cnt'));
 $('.edu-panel-head').remove();
 scrollTo(0,0);
}
// Lay out fixed-height reading pages. Keep the actual answer nodes between page changes.
function textPages(area,bar){
 const prev=document.createElement('button'),next=document.createElement('button'),num=document.createElement('span');
 prev.textContent='‹';next.textContent='›';prev.setAttribute('aria-label','Предыдущая часть текста');next.setAttribute('aria-label','Следующая часть текста');
 bar.append(prev,num,next);
 const units=[];
 for(const p of [...area.children]){
  const group=document.createElement('span');group.className='para';
  for(const node of [...p.childNodes]){
   if(node.nodeType===3){
    const words=node.textContent.match(/\s*\S+\s*/g)||[];
    for(let i=0;i<words.length;i+=7){
     const x=document.createElement('span');x.textContent=words.slice(i,i+7).join('');group.append(x);units.push(x)
    }
   }else{group.append(node);units.push(node)}
  }
  p.replaceWith(group)
 }
 let index=0,starts=[0];
 function show(n){
  index=Math.max(0,Math.min(n,starts.length-1));
  units.forEach((u,i)=>u.hidden=i<starts[index]||i>=(starts[index+1]??units.length));
  prev.disabled=index===0;next.disabled=index===starts.length-1;num.textContent=(index+1)+' / '+starts.length;
  area.scrollTop=0;
 }
 function measure(){
  if(!area.isConnected||!area.clientHeight)return;
  const keep=starts[index];starts=[0];units.forEach(u=>u.hidden=true);
  units.forEach((u,i)=>{
   u.hidden=false;
   if(area.scrollHeight>area.clientHeight+1&&i>starts.at(-1)){
    for(let j=starts.at(-1);j<i;j++)units[j].hidden=true;
    starts.push(i)
   }
  });
  show(starts.findLastIndex(x=>x<=keep))
 }
 prev.onclick=()=>show(index-1);next.onclick=()=>show(index+1);
 const ro=new ResizeObserver(measure);ro.observe(area);layoutClosers.push(()=>ro.disconnect());measure();
 return node=>show(starts.findLastIndex(x=>x<=units.indexOf(node)));
}
function openPage(p){
 clearLayouts();clearT();unbig();standalone=false;replay=null;cur=p;
 if(L.eduWorkspace)return studyPage(p);
 const pages=L.pages,page=pages[p];if(!page)return;
 $('#lessonHome').style.display='';$('#mini').style.display='';
 $$('#mini button').forEach(b=>b.classList.toggle('on',+b.dataset.i===p));
 const template=page.widths&&page.widths.length===page.cols.length?page.widths.map(w=>'minmax(0,'+w+'fr)').join(' '):page.cols.map(()=>'minmax(0,1fr)').join(' ');
 const tools=(page.tools||[]).map(({i,label})=>{const a=L.acts[i],link=a&&a.links&&a.links[0];return link?`<a class="pBtn edu-tool" href="${esc(link[1])}" target="_blank" rel="noopener" title="${esc(a.title)}">${esc(label||a.title)}</a>`:''}).join('');
 $('#main').innerHTML=`<section class="act edu-page-act" id="act"><div class="aHead"><span class="mech">Страница ${p+1} / ${pages.length}</span><h2>${esc(page.title)}</h2><span class="sp"></span>${tools}
 <button class="pBtn edu-step" id="eduPrev" ${p<=0?'disabled':''} title="Предыдущая страница">←</button><button class="pBtn edu-step" id="eduNext" ${p>=pages.length-1?'disabled':''} title="Следующая страница">→</button><button class="iconBtn" id="restart" title="Сначала">${ICON.restart}</button><button class="iconBtn" id="big" title="Развернуть / свернуть">${ICON.expand}</button></div>
 <div class="edu-page" id="body" style="grid-template-columns:${template}">${page.cols.map(col=>`<div class="edu-col">${col.map(i=>panelHTML(L.acts[i],i)).join('')}</div>`).join('')}</div></section>`;
 $('#restart').onclick=()=>openPage(p);$('#big').onclick=toggleBig;
 $('#eduPrev').onclick=()=>{if(p>0)openPage(p-1)};$('#eduNext').onclick=()=>{if(p<pages.length-1)openPage(p+1)};
 page.cols.forEach(col=>col.forEach(i=>renderPanel(L.acts[i],$(`.edu-panel[data-act="${i}"]`))));
 scrollTo(0,0);
}

/* ---------- types ---------- */
const TYPES={};

function educationCards(a,el,prefix=''){
 if(a.pairedDecks){
  el.innerHTML='<div class="pairedDecks"></div>';
  for(const [i,deck] of a.pairedDecks.entries()){
   const box=document.createElement('section');
   box.innerHTML='<h3>'+(i?'Collocations':'Topic vocabulary')+'</h3><div></div>';
   el.firstChild.append(box);
   educationCards(deck,box.lastChild,'deck'+i+'-');
  }
  return;
 }
 let i=0,back=false,deck=a.items.slice();
 el.innerHTML=`<div class="deck"><div class="deckBar"><b id="qn"></b><button class="pBtn" id="mix">Перемешать</button><button class="pBtn" id="qsay">Listen</button></div>
 <progress class="cardProgress" max="${deck.length}" value="1"></progress><button class="face" id="qc"><small></small><strong></strong><span></span></button>
 <div class="deckBar"><button class="pBtn" id="qp" aria-label="Назад">←</button><button class="pBtn" id="qflip">Перевернуть</button><button class="pBtn" id="qx" aria-label="Далее">→</button></div></div>`;
 if(prefix)for(const node of el.querySelectorAll('[id]'))node.id=prefix+node.id;
 const find=s=>el.querySelector(s.replace('#','#'+prefix)),face=find('#qc');
 function show(flip=false){
  back=flip;
  const [word,meaning,example='',extra]=deck[i];
  const prompt=a.quiz?meaning:word;
  face.classList.toggle('reverse',back);
  face.querySelector('small').textContent=back?'Ответ':a.quiz?'Вспомните выражение':'English';
  face.querySelector('strong').textContent=back?(a.quiz?word:meaning):prompt;
  face.querySelector('span').textContent=back?example+(typeof extra==='string'?' · '+extra:''):a.quiz&&extra?.blank?example.replace(extra.blank,'_____'):'';
  find('.cardProgress').value=i+1;find('#qn').textContent=(i+1)+' / '+deck.length;
  find('#qsay').disabled=!!a.quiz&&!back;
 }
 find('#qsay').onclick=()=>say(deck[i][0]);
 face.onclick=find('#qflip').onclick=()=>show(!back);
 find('#qp').onclick=()=>{i=(i+deck.length-1)%deck.length;show()};
 find('#qx').onclick=()=>{i=(i+1)%deck.length;show()};
 find('#mix').onclick=()=>{deck=shuf(deck);i=0;show()};
 show();
}

function educationReading(a,el){
 const headings=a.type==='headings',keys=Object.keys(a.key),options=headings?a.heads:a.parts;
 const letters='ABCDEFG',answers=keys.map(()=>0);
 const slot=k=>'<button class="blank" data-index="'+k+'">'+letters[k]+'</button>';
 const passage=headings?a.texts.map((x,k)=>'<p>'+slot(k)+' '+esc(x.text)+'</p>'):
 a.text.map(t=>'<p>'+esc(t).replace(/\[([A-G1-9])\]/g,(_,g)=>slot(keys.indexOf(g)))+'</p>').join('');
 el.innerHTML=`<div class="reader ${headings?'':'reader-full'}"><article lang="en">${headings?passage.join(''):passage}</article>
 <${headings?'dialog':'aside'} class="${headings?'pick':'inline-options'}">${headings?'<form method="dialog"><button class="pBtn">Закрыть</button></form>':''}<strong></strong><b>${headings?'Заголовки':'Фрагменты'} · один лишний</b>
 ${options.map((x,n)=>'<button class="choice"><b>'+(n+1)+'</b><span>'+esc(x)+'</span></button>').join('')}</${headings?'dialog':'aside'}>
 <footer>${headings?`<button class="pBtn choose">Варианты 1–${options.length}</button>`:''}${keys.map((_,k)=>slot(k)).join('')}<button class="pBtn grade">Проверить</button><button class="pBtn reset">Сбросить</button><output></output><div class="turns"></div></footer></div>`;
 const slots=[...el.querySelectorAll('.blank')],buttons=[...el.querySelectorAll('.choice')],status=el.querySelector('output');
 const dialog=el.querySelector('.pick,.inline-options'),jump=headings?textPages(el.querySelector('article'),el.querySelector('.turns')):()=>{};
 let active=0,checked=false;
 function choose(){
  jump(slots[active]);dialog.querySelector('strong').textContent=letters[active]+' · ';
  if(headings)dialog.showModal();
 }
 if(headings)el.querySelector('.choose').onclick=choose;
 function paint(){
  slots.forEach(b=>{
   const k=+b.dataset.index,n=answers[k];
   b.textContent=letters[k]+(n?' · '+n:' __');
   b.classList.toggle('current',active===k);
   b.classList.toggle('right',checked&&n===a.key[keys[k]]);
   b.classList.toggle('wrong',checked&&n!==a.key[keys[k]]);
  });
  buttons.forEach((b,j)=>{
   const k=answers.indexOf(j+1);
   b.querySelector('b').textContent=(j+1)+(k<0?'':' · '+letters[k]);
   b.classList.toggle('taken',k>=0);
  });
  if(!headings)dialog.querySelector('strong').textContent=letters[active]+' · ';
  status.textContent=checked?'Верно '+answers.filter((n,k)=>a.key[keys[k]]===n).length+' / '+keys.length:'';
 }
 slots.forEach(b=>b.onclick=()=>{
  active=+b.dataset.index;paint();
  choose();
 });
 buttons.forEach((b,j)=>b.onclick=()=>{
  checked=false;
  if(headings)dialog.close();const old=answers.indexOf(j+1);
  if(old>=0)answers[old]=0;
  answers[active]=old===active?0:j+1;
  if(answers[active]&&answers.includes(0)){
   do{active=(active+1)%keys.length}while(answers[active]);
   jump(slots[active]);
  }
  paint();
 });
 el.querySelector('.grade').onclick=()=>{
  if(answers.includes(0)){active=answers.indexOf(0);paint();status.textContent='Заполните '+letters[active];return}
  checked=true;paint();
 };
 el.querySelector('.reset').onclick=()=>{answers.fill(0);active=0;checked=false;paint();jump(null)};
 paint();
 if(!headings)dialog.querySelector("strong").textContent=letters[active]+" · ";
}
/* Quizlet cards: items [front, back, example] */
TYPES.cards=function(a,el){
 const $=(s,r)=>(r||el).querySelector(s),$$=(s,r)=>[...(r||el).querySelectorAll(s)];
 if(isEdu()){educationCards(a,el);return;}
 let i=0;const it=a.shuffle===false?a.items:shuf(a.items);
 el.innerHTML=`<div class="qz"><div><div class="qzCard" id="qc"><div class="qzIn"><div class="qzF" id="qf"></div><div class="qzB" id="qb"></div></div></div>
 <div class="row qzRow"><button class="pBtn" id="qp">←</button><span class="cnt" id="qn"></span><button class="pBtn" id="qflip">Перевернуть</button><button class="pBtn" id="qsay">Listen</button><button class="pBtn" id="qx">→</button></div></div></div>`;
 const show=()=>{const x=it[i];$('#qc').classList.remove('flip');$('#qf').textContent=x[0];$('#qb').innerHTML=esc(x[1])+(x[2]?`<small>${esc(x[2])}</small>`:'');$('#qn').textContent=(i+1)+' / '+it.length;setCnt('')};
 $('#qc').onclick=()=>$('#qc').classList.toggle('flip');$('#qflip').onclick=()=>$('#qc').classList.toggle('flip');
 $('#qp').onclick=()=>{i=(i-1+it.length)%it.length;show()};$('#qx').onclick=()=>{i=(i+1)%it.length;show()};
 $('#qsay').onclick=()=>say(it[i][0]);
 show();
};
function say(t){try{const S=window.speechSynthesis;if(!S)return;speechScope=scope;S.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=.9;
 const v=S.getVoices().filter(v=>/en-GB/i.test(v.lang));u.voice=v.find(v=>/Natural|Online|Google UK/i.test(v.name))||v[0]||null;S.speak(u)}catch(e){}}
/* Interview: one card at a time, question only sounds; text on the back; 40 s ring */
TYPES.interview=function(a,el){
 const $=(s,r)=>(r||el).querySelector(s),$$=(s,r)=>[...(r||el).querySelectorAll(s)];
 let v=0,q=0,left=40,run=null;const V=a.variants;
 el.innerHTML=`<div class="iv"><div><div class="ring" id="ring"><div><span><b id="sec">40</b><small>секунд</small></span></div></div></div>
 <div><div class="ivCard${V.some(v=>v.qs.some(q=>q.model))?' has-model':''}" id="ivc"><div class="qzIn"><div class="ivF" id="ivFront"><span>Question</span><b id="qnum">1</b><span id="vname"></span></div><div class="ivB" id="ivBack" aria-hidden="true"><div class="ivQuestion" id="qtext"></div><div class="ivModel" id="ivModel" hidden><span>Sample answer</span><p id="ivAnswer"></p></div></div></div></div>
 <div class="ctl"><select id="vsel">${V.map((x,k)=>`<option value="${k}">${esc(x.name)}</option>`).join('')}</select><select id="qsel"></select>
 <button id="intro">Intro</button><button class="main" id="play">Play</button><button id="pauseIv" type="button" disabled>Pause</button><button id="replay">Replay</button><button id="stop">Stop</button></div>
 <div class="ctl"><button id="prev">← Назад</button><button id="flip">Перевернуть карточку</button><button id="next">Вперёд →</button></div></div></div>`;
 const au=new Audio(), pauseIv=$('#pauseIv');let utterance=null, speechRun=0;const stopSpeech=()=>{speechRun++;utterance=null;try{window.speechSynthesis?.cancel()}catch{}};layoutClosers.push(()=>{stopSpeech();au.pause()});
 const syncPause=()=>{if(utterance){pauseIv.disabled=false;return}pauseIv.disabled=!au.getAttribute('src')||au.ended;pauseIv.textContent=pauseIv.disabled||!au.paused?'Pause':'Resume';};
 au.addEventListener('play',syncPause);au.addEventListener('pause',syncPause);
 pauseIv.onclick=()=>{if(utterance){const s=window.speechSynthesis;if(s.paused){s.resume();pauseIv.textContent='Pause'}else{s.pause();pauseIv.textContent='Resume'}return}if(au.paused)au.play().catch(()=>{});else au.pause();};
 const ring=p=>{$('#ring').style.setProperty('--p',p)};
 const stopT=()=>{if(run){clearInterval(run);run=null}};
 const startT=()=>{stopT();left=40;$('#sec').textContent=40;ring(100);const t0=Date.now();run=every(()=>{left=40-(Date.now()-t0)/1000;$('#sec').textContent=Math.max(0,Math.ceil(left));ring(Math.max(0,left/40*100));if(left<=0)stopT()},100)};
 const fillSel=()=>{$('#qsel').innerHTML=V[v].qs.map((x,k)=>`<option value="${k}">Вопрос ${k+1}</option>`).join('')};
 const resetFlip=()=>{const card=$('#ivc');card.classList.remove('flip');$('#ivFront').setAttribute('aria-hidden','false');$('#ivBack').setAttribute('aria-hidden','true');$('#flip').setAttribute('aria-pressed','false');$('#flip').textContent='Перевернуть карточку'};
 const show=()=>{stopSpeech();stopT();au.pause();au.removeAttribute('src');au.load();syncPause();resetFlip();$('#qnum').textContent=q+1;$('#vname').textContent=V[v].name;$('#qtext').textContent=V[v].qs[q].text;$('#ivAnswer').textContent=V[v].qs[q].model||'';$('#ivModel').hidden=!V[v].qs[q].model;$('#qsel').value=q;$('#sec').textContent=40;ring(100);setCnt((q+1)+' / '+V[v].qs.length)};
 const play=(src,words)=>{stopSpeech();au.pause();if(src){au.src=src;au.currentTime=0;au.play().catch(()=>{});return}au.removeAttribute('src');au.load();const s=window.speechSynthesis;if(!s||!window.SpeechSynthesisUtterance){$('#vname').textContent='Audio unavailable on this device';return}const runId=speechRun;const u=new SpeechSynthesisUtterance(words);u.lang='en-GB';u.rate=.88;const voices=s.getVoices();const voice=voices.find(v=>v.lang==='en-GB'&&/Daniel|George|Ryan|Thomas/i.test(v.name))||voices.find(v=>v.lang==='en-GB');if(voice)u.voice=voice;utterance=u;pauseIv.disabled=false;pauseIv.textContent='Pause';u.onend=()=>{if(runId!==speechRun)return;utterance=null;syncPause();if(au.dataset.q==='1')startT()};u.onerror=()=>{if(runId!==speechRun)return;utterance=null;syncPause();$('#vname').textContent='Speech unavailable — try Play again'};s.speak(u)};
 au.onended=()=>{syncPause();if(au.dataset.q==='1')startT()};
 const playQuestion=()=>{resetFlip();au.dataset.q='1';stopT();$('#sec').textContent=40;ring(100);const question=V[v].qs[q];play(question.audio||(!window.speechSynthesis?question.sourceAudio:null),question.text)};
 $('#play').onclick=playQuestion;
 $('#replay').onclick=playQuestion;
 $('#intro').onclick=()=>{au.dataset.q='0';stopT();play(V[v].intro,'You are going to give an interview. Answer five questions. You have forty seconds to answer each question.')};
 $('#stop').onclick=()=>{stopSpeech();au.pause();au.removeAttribute('src');au.load();syncPause();stopT();$('#sec').textContent=40;ring(100);};
 $('#flip').onclick=()=>{const flipped=$('#ivc').classList.toggle('flip');$('#ivFront').setAttribute('aria-hidden',String(flipped));$('#ivBack').setAttribute('aria-hidden',String(!flipped));$('#flip').setAttribute('aria-pressed',String(flipped));$('#flip').textContent=flipped?'Скрыть ответ':'Перевернуть карточку'};
 $('#prev').onclick=()=>{if(q>0){q--;show()}};$('#next').onclick=()=>{if(q<V[v].qs.length-1){q++;show()}};
 $('#vsel').onchange=e=>{v=+e.target.value;q=0;fillSel();show()};$('#qsel').onchange=e=>{q=+e.target.value;show()};
 au.__panel=el.closest('.edu-panel');window.__au=au;fillSel();show();
};


let layoutClosers=[];
function clearLayouts(){scope=null;for(const close of layoutClosers)close();layoutClosers=[];panelScopes=[];}
function pagerFor(sheet, slot, items, sticky){
 const nav=document.createElement('div');nav.className='compact-pager';nav.hidden=true;
 const prev=document.createElement('button'),next=document.createElement('button'),label=document.createElement('span');
 prev.type=next.type='button';prev.textContent='←';next.textContent='→';prev.setAttribute('aria-label','Предыдущая часть');next.setAttribute('aria-label','Следующая часть');
 nav.append(prev,label,next);slot.append(nav);
 let pages=[],at=0;
 function paint(){items.forEach((item,i)=>item.hidden=!pages[at]?.includes(i));nav.hidden=pages.length<2;prev.disabled=at===0;next.disabled=at>=pages.length-1;label.textContent=(at+1)+' / '+pages.length;sheet.scrollTop=0;}
 function measure(){
  if(!sheet.isConnected)return;
  const keep=pages[at]?.[0]??0;at=0;
  if(!window.matchMedia('(min-width:761px)').matches||sheet.clientHeight<45){pages=[items.map((_,i)=>i)];paint();return;}
  items.forEach(el=>el.hidden=true);pages=[[]];
  items.forEach((el,i)=>{
   let current=pages[pages.length-1];el.hidden=false;
   if(sheet.scrollHeight>sheet.clientHeight+1&&current.length){current.forEach(n=>items[n].hidden=true);current=[];pages.push(current);}
   current.push(i);
  });
  const retained=pages.findIndex(p=>p.includes(keep));if(retained>=0)at=retained;paint();
 }
 prev.onclick=()=>{if(at>0){at--;paint();}};next.onclick=()=>{if(at+1<pages.length){at++;paint();}};
 const ro=new ResizeObserver(measure);ro.observe(sheet);
 let raf=requestAnimationFrame(measure);
 const close=()=>{cancelAnimationFrame(raf);ro.disconnect();nav.remove();};
 layoutClosers.push(close);
 return {measure,close};
}
function renderSpeakingPair(a,i,host){
 if(a.type!=='cards'&&a.type!=='interview')return false;
 const nearest=type=>L.acts.map((x,k)=>({x,k})).filter(o=>o.x.type===type&&!o.x.render).sort((a,b)=>Math.abs(a.k-i)-Math.abs(b.k-i))[0];
 const cards=a.type==='cards'?a:nearest('cards')?.x, interview=a.type==='interview'?a:nearest('interview')?.x;
 if(!cards||!interview||cards.render||interview.render)return false;
 $('.aHead h2').textContent='Topic Vocabulary · Interview';
 $('.aHead .mech').textContent='Speaking';
 host.innerHTML='<div class="master-speaking"><section class="master-panel"><h3>'+esc(cards.title)+'</h3><div id="master-vocab"></div></section><section class="master-panel"><h3>'+esc(interview.title)+'</h3><p class="master-statement"><b>Task:</b> Listen and answer each question. You have 40 seconds per answer. Give two or three sentences.</p><div id="master-interview"></div></section></div>';
 TYPES.cards(cards,$('#master-vocab'));
 TYPES.interview(interview,$('#master-interview'));
 return true;
}
/* Speaking 2 + 3: four questions and the interview share one screen, each with its model answers. */
function renderSpeakingCombo(pair,host){
 const {left,right}=pair;
 if($('.aHead h2'))$('.aHead h2').textContent=left.title+' + '+right.title;
 if($('.aHead .mech'))$('.aHead .mech').textContent='Speaking 2–3';
 const badge=$('.aHead .ege');if(badge)badge.textContent='Устное 2–3';
 host.innerHTML='<div class="master-speaking speaking-combo"><section class="master-panel"><h3>'+esc(left.title)+'</h3><div id="comboQuestions"></div></section><section class="master-panel"><h3>'+esc(right.title)+'</h3><p class="master-statement"><b>Task:</b> Listen and answer each question. You have 40 seconds per answer. Give two or three sentences.</p><div id="comboInterview"></div></section></div>';
 TYPES.speak2(left,$('#comboQuestions'));
 TYPES.interview(right,$('#comboInterview'));
}
/* Kahoot: one question at a time, options in 2 columns. items {q (with ___), a, d[], x?, root?} */
TYPES.kahoot=function(a,el){
 const $=(s,r)=>(r||el).querySelector(s),$$=(s,r)=>[...(r||el).querySelectorAll(s)];
 const items=(a.shuffle===false?a.items:shuf(a.items)).map(x=>Object.assign({},x,{o:shuf([x.a].concat(x.d))}));
 let i=0,score=0;const ans=[];
 el.innerHTML=`<div id="kq"><div class="qbox"><div class="qtext" id="qt"></div>${a.root?'<div class="root" id="qr"></div>':''}</div>${a.timer?'<div class="timer"><i id="tb"></i></div>':''}
 <div class="opts" id="ops"></div><div class="expl" id="ex"></div><div class="qnav"><button id="pv">←</button><button class="main" id="nx">Next question →</button></div></div><div id="kd"></div>`;
 const fill=(x,w,bad)=>{$('#qt').innerHTML=esc(x.q).replace('___',`<span class="gap${bad?' bad':''}">${w?esc(w):'&nbsp;'}</span>`)};
 function show(){
  clearT();const x=items[i],st=ans[i];setCnt(`<span class="sc">★ ${score}</span> · ${i+1} / ${items.length}`);
  if(a.root)$('#qr').textContent=x.root;fill(x,st?x.a:'');
  $('#ops').innerHTML=x.o.map((o,k)=>`<button class="opt" data-k="${k}"><span class="l">${'ABCD'[k]}</span>${esc(o)}</button>`).join('');
  $('#ex').classList.toggle('on',!!(st&&x.x));$('#ex').textContent=x.x||'';
  $('#pv').disabled=i===0;$('#nx').textContent=i===items.length-1?'See result':'Next question →';
  $$('#ops .opt').forEach(b=>{const o=x.o[+b.dataset.k];if(st){b.disabled=true;if(o===x.a)b.classList.add('ok');else if(o===st)b.classList.add('no')}else b.onclick=()=>answer(o)});
  if(a.timer&&!st){const T=a.timer*1000,t0=Date.now();every(()=>{const p=1-(Date.now()-t0)/T;$('#tb').style.width=Math.max(0,p*100)+'%';if(p<=0)answer('—')},60)}else if(a.timer)$('#tb').style.width='0%';
 }
 function answer(o){if(ans[i])return;clearT();ans[i]=o;if(o===items[i].a)score++;show()}
 function result(){
  clearT();$('#kq').style.display='none';const wrong=items.map((x,k)=>({x,o:ans[k]})).filter(r=>r.o!==r.x.a);
  $('#kd').innerHTML=`<div class="done"><h3>Result</h3><b class="big">${score} / ${items.length}</b>${wrong.length?`<ul>${wrong.map(r=>`<li>${esc(r.x.q).replace('___',r.o&&r.o!=='—'?`<s>${esc(r.o)}</s> `:'')} <em>${esc(r.x.a)}</em></li>`).join('')}</ul>`:'<p>Без ошибок.</p>'}
  <div class="qnav"><button class="main" id="again">Play again</button></div></div>`;$('#again').onclick=()=>{if(replay)replay();else open(cur,standalone)};
 }
 $('#pv').onclick=()=>{if(i>0){i--;show()}};$('#nx').onclick=()=>{if(i<items.length-1){i++;show()}else result()};
 show();
};

/* FIPI continuous text: texts [{title, items:[[sentence with ___, ROOT, answer]]}] ; gap opens on click */
TYPES.fipi=function(a,el){
 const $=(s,r)=>(r||el).querySelector(s),$$=(s,r)=>[...(r||el).querySelectorAll(s)];
 let t=0;const T=a.texts.map(x=>x.src?fromBank(x.src,x.title,x.first):x);
 const drafts=T.map(()=>Object.create(null));
 const normalize=v=>String(v??'').toUpperCase().replace(/\s+/g,'').replace(/[’‘]/g,"'");
 el.innerHTML='<div class="fTabs" id="ft"></div><div id="fb" class="program-fipi-screen"></div><div class="qnav program-fipi-footer"><span id="fresult" role="status"></span><button class="main" id="fcheck">Проверить задание</button></div>';
 if(a.keys){const keys=document.querySelector('#keysBtn');if(keys)keys.parentElement.hidden=true;}
 $('#ft').innerHTML=T.length>1?T.map((x,k)=>`<button data-k="${k}">${esc(x.title)}</button>`).join(''):'';
 $('#ft').hidden=T.length<2;
 $$('#ft button').forEach(b=>b.onclick=()=>{t=+b.dataset.k;show()});
 function show(){
  $$('#ft button').forEach(b=>b.classList.toggle('on',+b.dataset.k===t));
  const x=T[t];let n=x.first||a.first||19;
  const rows=x.items.map((r,i)=>{
   const [before,...rest]=r[0].split('___');
   const number=r[1]?n++:'';
   const control=rest.length&&r[1]?EgeWritten.el('input','program-fipi-input'):null;
   if(control){
    control.type='text';control.autocomplete='off';control.spellcheck=false;control.setAttribute('aria-label','Ответ '+number);
    control.value=drafts[t][i]||'';control.dataset.item=i;
    control.oninput=()=>{drafts[t][i]=control.value;control.classList.remove('ok','bad');$('#fresult').textContent='';};
   }
   return {number,before,after:rest.join('___'),base:r[1]?'('+r[1]+')':'',control};
  });
  const task=a.ege==='25–29'||(x.first||a.first||19)>=25?'25–29':'19–24';
  $('#fb').replaceChildren(EgeWritten.render(task,{title:x.title,rows,paragraphSize:3}));
  $('#fresult').textContent='';
  setCnt(T.length>1?(t+1)+' / '+T.length:'');
 }
 $('#fcheck').onclick=()=>{
  const inputs=$$('#fb .program-fipi-input');let correct=0,filled=0;
  inputs.forEach(input=>{
   const answer=T[t].items[Number(input.dataset.item)][2];
   const value=normalize(input.value);if(value)filled++;
   const ok=value!==''&&normalize(answer)===value;
   if(ok)correct++;
   input.classList.toggle('ok',ok);input.classList.toggle('bad',!ok&&value!=='');
  });
  $('#fresult').textContent='Верно: '+correct+' / '+inputs.length+(filled<inputs.length?' · Заполнено: '+filled+' / '+inputs.length:'');
 };
 show();
};

/* MASTER: grammar and vocabulary in two independent panels on one screen. */
function pairedLanguageActivities(acts){
 const entries=acts.map((a,i)=>({a,i})).filter(({a})=>['gram','vocab'].includes(a.kind)&&['fipi','kahoot','sort'].includes(a.type));
 let left=entries.filter(({a})=>a.kind==='gram'),right=entries.filter(({a})=>a.kind==='vocab');
 if(!left.length){left=right.filter(({a})=>a.ege==='25–29');right=right.filter(({a})=>a.ege!=='25–29');}
 if(!left.length||!right.length)return null;
 return {left,right,indices:[...left,...right].map(x=>x.i)};
}
function renderLanguagePair(group,current,host){
 const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;};
 const aHead=$('.aHead h2');aHead.textContent='Грамматика и лексика';
 const mech=$('.aHead .mech');if(mech)mech.textContent='ЕГЭ';
 const badge=$('.aHead .ege');if(badge)badge.hidden=true;
 const pred=$('.pred');if(pred)pred.hidden=true;
 const keys=$('#keysBtn');if(keys)keys.parentElement.hidden=true;
 const wrap=node('div','language-pair');
 wrap.append(taskSheetPane(group.left,group.left.every(v=>v.a.kind==='vocab')?'Словообразование':'Грамматика',{current,heading:true}),taskSheetPane(group.right,'Лексика и словообразование',{current,heading:true}));
 host.replaceChildren(wrap);setCnt('');
}
/* One scrollable sheet with every answer visible: FIPI texts, gap sentences, sorting. */
function taskSheetPane(entries,label,opts={}){
 const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;};
 const norm=v=>String(v??'').toUpperCase().replace(/\s+/g,'').replace(/[’‘]/g,"'");
 const pane=node('section','language-pane'),top=node('div','language-pane-top'),heading=node('strong','',label),tabs=node('div','language-tabs'),sheet=node('div','language-sheet'),footer=node('div','language-footer'),status=node('span','language-status'),check=node('button','language-check','Проверить раздел');
 check.type='button';status.setAttribute('role','status');top.append(heading,tabs);footer.append(status,check);pane.append(top,sheet,footer);
 const variants=entries.flatMap(({a,i})=>a.type==='fipi'?a.texts.map((x,j)=>({a,i,j,x:x.src?fromBank(x.src,x.title,x.first):x})):[{a,i,j:0}]);
 const drafts=variants.map(()=>opts.draft||Object.create(null));const choices=variants.map(v=>v.a.type==='kahoot'?v.a.items.map(q=>shuf([q.a,...q.d])):null);
 const many=!opts.joined&&variants.length>1;
 let active=Math.max(0,variants.findIndex(v=>v.i===opts.current)),controls=[],pager=null;
 function render(){
  if(pager){pager.close();pager=null;}const v=variants[active],a=v.a,d=drafts[active];controls=[];sheet.replaceChildren();status.textContent='';
  [...tabs.children].forEach((b,k)=>{b.classList.toggle('on',k===active);b.setAttribute('aria-pressed',String(k===active));});
  const title=node('h3','',v.x?.title||a.title);if(many&&opts.title!==false)sheet.append(title);
  function field(key,number,answer,options){
   const e=node(options?'select':'input','language-input');e.setAttribute('aria-label','Ответ '+number);
   if(options)e.append(new Option('…',''),...options.map(s=>new Option(s,s)));
   else{e.type='text';e.autocomplete='off';e.spellcheck=false;}
   e.value=d[key]||'';e.addEventListener('input',()=>{d[key]=e.value;e.classList.remove('ok','bad');status.textContent='';});
   e.addEventListener('change',()=>{d[key]=e.value;e.classList.remove('ok','bad');status.textContent='';});
   controls.push({e,answer});return e;
  }
  function gap(number,key,answer,base,options){
   const g=node('span','language-gap');g.append(node('b','language-number',number),field(key,number,answer,options));
   if(base)g.append(node('b','language-base','('+base+')'));return g;
  }
  if(opts.exam){
   const rows=[];
   let n=extended?1:opts.exam==='19–24'?19:25;
   heading.textContent=extended?'Word formation · 9 пропусков':label;
   for(const x of extended?[a.extended]:a.texts){
    x.items.forEach(([sentence,base,answer],idx)=>{
     const [before,after='']=sentence.split('___');
     const control=base?field(x.title+':'+idx,n,answer):null;
     rows.push({before,after,base,heading:idx?'':x.title,control,number:control?n++:''});
    });
   }
   sheet.append(EgeWritten.render(opts.exam,{rows,paragraphSize:100}));
  }else if(opts.joined&&a.type==='fipi'){
   let offset=0;
   for(const x of a.texts){
    let n=x.first,p;
    x.items.forEach((r,j)=>{
     if(j%2===0){p=node('p','language-paragraph');sheet.append(p);if(!j)p.append(node('strong','passTitle',x.title))}else p.append(' ');
     const [before,...rest]=r[0].split('___');p.append(before);
     if(rest.length&&r[1])p.append(gap(n++,offset++,r[2],r[1]));
     p.append(rest.join('___'));
    });
   }
  }else if(a.type==='fipi'){
   let n=v.x.first||a.first||(a.ege==='25–29'?25:19),p;
   v.x.items.forEach((r,j)=>{
    if(j%3===0){p=node('p','language-paragraph');sheet.append(p);}else p.append(' ');
    const [before,...rest]=r[0].split('___');p.append(before);
    if(rest.length&&r[1])p.append(gap(n++,j,r[2],r[1]));
    else if(rest.length)p.append('___');
    p.append(rest.join('___'));
   });
  }else if(a.type==='kahoot'){
   a.items.forEach((q,j)=>{
    const p=node('p','language-question'),[before,...rest]=q.q.split('___'),num=j+1;
    p.append(node('b','language-number',num),' '+before);
    const input=field(j,num,q.a,q.root?null:choices[active][j]);p.append(input);
    if(q.root)p.append(node('b','language-base','('+q.root+')'));
    if(rest.length)p.append(rest.join('___'));sheet.append(p);
   });
  }else if(a.type==='sort'){
   a.items.forEach((q,j)=>{const p=node('p','language-question');p.append(node('b','language-number',j+1),' ',field(j,j+1,a.cols[q[1]],a.cols),' '+q[0]);sheet.append(p);});
  }
  sheet.scrollTop=0;
  if(opts.pager!==false)pager=pagerFor(sheet,footer,[...sheet.children].filter(el=>el!==title),title);
 }
 variants.forEach((v,k)=>{const b=node('button','',v.x?.title||v.a.title);b.type='button';b.onclick=()=>{active=k;render();};tabs.append(b);});
 let extended=false;
 if(opts.exam&&entries[0].a.extended){
  const toggle=node('button','pBtn','Все 9');
  toggle.onclick=()=>{extended=!extended;toggle.textContent=extended?'ЕГЭ · 5':'Все 9';render()};
  top.append(toggle);
 }
 tabs.hidden=!many;heading.hidden=!opts.heading;top.hidden=!many&&!opts.heading;
 check.onclick=()=>{let correct=0,filled=0;controls.forEach(({e,answer})=>{const val=norm(e.value),ok=!!val&&[answer].flat().some(correct=>val===norm(correct));if(val)filled++;if(ok)correct++;e.classList.toggle('ok',ok);e.classList.toggle('bad',!!val&&!ok);});status.textContent='Верно: '+correct+' / '+controls.length+(filled<controls.length?' · заполнено '+filled:'');};
 render();return pane;
}

function fromBank(sec,title,first){
 const B=window.FIPI_EXAM&&window.FIPI_EXAM[sec];const x=B&&B.find(y=>y.title===title);
 if(!x)return {title:title+' (не найден)',items:[]};
 return {title:x.title.split(' / ')[0]+(x.title.includes(' / ')?' / '+x.title.split(' / ')[1]:''),first:first,items:x.q.map(r=>[r[0],r[1],fixCase(r[2])])};
}
function fixCase(s){return String(s).replace(/^(arespoken|isspoken|wasbuilt|werebuilt)$/i,m=>m)}

/* Gap match: text with [A]..; parts []; key {A:n} */
TYPES.gapmatch=function(a,el){
 const $=(s,r)=>(r||el).querySelector(s),$$=(s,r)=>[...(r||el).querySelectorAll(s)];
 let sel=null,done=0;const N=Object.keys(a.key).length;
 el.innerHTML='<div class="master-reading"><section class="master-panel"><h3>'+esc(a.textTitle||'Reading')+'</h3><div class="master-passage read" id="gt"></div><div class="reading-footer"></div></section><section class="master-panel"><h3>Варианты ответа</h3><div id="gp" class="master-part-list"></div></section></div>';
 const passage=$('#gt'), choiceList=$('#gp');
 a.text.forEach(p=>{const el=document.createElement('p');el.innerHTML=esc(p).replace(/\[([A-G1-9])\]/g,(_,g)=>'<button type="button" class="gbtn slot" data-g="'+g+'">'+g+'</button>');passage.append(el);});
 a.parts.forEach((part,k)=>{const b=document.createElement('button');b.type='button';b.className='part';b.dataset.n=k+1;b.innerHTML='<b class="pn">'+esc(a.partLabels?a.partLabels[k]:k+1)+'</b>'+esc(part);choiceList.append(b);});
 const readPager=el.closest('.edu-panel')?null:pagerFor(passage,$('.reading-footer'),[...passage.children]);
 const cnt=()=>setCnt(done+' / '+N);cnt();
 $$('#gt .slot').forEach(s=>s.onclick=()=>{if(s.classList.contains('fill'))return;$$('#gt .slot').forEach(x=>x.classList.remove('sel','on'));s.classList.add('sel','on');sel=s});
 $$('#gp .part').forEach(b=>b.onclick=()=>{
  if(!sel){const first=$$('#gt .slot').find(s=>!s.classList.contains('fill')&&!s.closest('[hidden]'));if(first){first.classList.add('sel','on');sel=first}else return}
  const g=sel.dataset.g,n=+b.dataset.n;
  if(a.key[g]===n){sel.classList.remove('sel','on');sel.classList.add('fill','ok');sel.textContent=a.parts[n-1];b.classList.add('used');sel=null;done++;cnt();if(readPager)readPager.measure()}
  else{b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}
 });
};

/* Listening: audio + kahoot questions with explanation */

function renderEducationListening(a,host){
 const $=(s,r)=>(r||host).querySelector(s),$$=(s,r)=>[...(r||host).querySelectorAll(s)];
 const items=a.items.map(x=>({x,options:shuf([x.a,...x.d])})),answers=items.map(()=>null);
 const first=a.ege==='3–9'?3:1;
 host.innerHTML='<div class="master-listen edu-listen"><div class="master-player"><button class="pBtn" id="eduAudioPlay" type="button">Play</button><span id="eduAudioTime">0:00 / 0:00</span><input id="eduAudioSeek" type="range" min="0" max="1" step="0.05" value="0" aria-label="Положение записи" disabled><button id="eduAudioStart" class="pBtn" type="button">С начала</button><audio id="eduAudioTrack" preload="metadata"></audio></div><div class="edu-listen-grid" id="eduListenGrid"></div><div class="edu-listen-bottom"><button id="eduListenCheck" class="pBtn" type="button">Проверить ответы</button><button id="eduListenReset" class="pBtn" type="button">Сбросить ответы</button><span id="eduListenScore" role="status"></span></div></div>';
 const audio=$('#eduAudioTrack'),seek=$('#eduAudioSeek'),play=$('#eduAudioPlay'),status=$('#eduListenScore');
 audio.src=a.audio;
 function update(){if(!audio.isConnected)return;const valid=Number.isFinite(audio.duration)&&audio.duration>0;seek.disabled=!valid;seek.max=valid?audio.duration:1;seek.value=audio.currentTime||0;audio.parentNode.querySelector('#eduAudioTime').textContent=fmt(audio.currentTime||0)+' / '+fmt(valid?audio.duration:0);play.textContent=audio.paused?'Play':'Pause';}
 ['loadedmetadata','durationchange','timeupdate','play','pause','ended'].forEach(event=>audio.addEventListener(event,update));
 audio.addEventListener('error',()=>{if(audio.isConnected)audio.parentNode.querySelector('#eduAudioTime').textContent='Аудио недоступно'});
 play.onclick=()=>{if(audio.paused)audio.play().catch(()=>{if(audio.isConnected)audio.parentNode.querySelector('#eduAudioTime').textContent='Не удалось запустить аудио'});else audio.pause()};
 seek.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=+seek.value};
 $('#eduAudioStart').onclick=()=>{if(Number.isFinite(audio.duration))audio.currentTime=0;update()};
 const speed=document.createElement('select');
 speed.setAttribute('aria-label','Скорость воспроизведения');
 for(const n of [.75,1,1.25])speed.add(new Option(n+'×',n,n===1,n===1));
 speed.onchange=()=>audio.playbackRate=+speed.value;
 audio.before(speed);
 const grid=$('#eduListenGrid');
 grid.innerHTML=items.map(({x,options},i)=>`<section class="edu-listen-question"><div><b>${first+i}.</b> ${esc(x.q)}</div>
 ${options.map((o,j)=>`<label><input type="radio" name="listen${i}" value="${j}"> ${j+1}) ${esc(o)}</label>`).join('')}
 <details hidden><summary>Разбор ответа</summary><p></p></details></section>`).join('');
 const rows=[...grid.children];
 grid.classList.toggle('seven',rows.length===7);
 const desk=host.closest('.desk');
 if(desk){
  const toolbar=desk.querySelector('.studyTitle');
  toolbar.insertBefore($('.master-player'),toolbar.querySelector('.utilities'));
  desk.querySelector('.steps span').replaceWith($('.edu-listen-bottom'));
 }
 const review=document.createElement('button');
 review.type='button';review.className='pBtn';review.textContent='Разбор';review.hidden=true;status.before(review);
 review.onclick=()=>{
  const dialog=document.createElement('dialog');dialog.className='studyInfo listenReview';
  dialog.innerHTML='<form method="dialog"><button class="pBtn">Закрыть</button></form><h3>Разбор ответов</h3>';
  rows.forEach((row,i)=>{
   const p=document.createElement('p');p.textContent=(first+i)+'. '+row.querySelector('details p').textContent;
   p.className=row.classList.contains('right')?'correct':'error';dialog.append(p);
  });
  document.body.append(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal();
 };
 function progress(){setCnt(answers.filter(x=>x!==null).length+' / '+items.length)}
 function clearReview(){
  rows.forEach(row=>{row.classList.remove('right','wrong');row.classList.remove('missing')});
  review.hidden=true;status.textContent='';
 }
 rows.forEach((row,i)=>row.onchange=e=>{answers[i]=+e.target.value;clearReview();progress()});
 $('#eduListenCheck',desk||host).onclick=()=>{
  if(answers.includes(null)){rows[answers.indexOf(null)].classList.add('missing');status.textContent='Выберите ответ на вопрос '+(first+answers.indexOf(null));return}
  let correct=0;
  rows.forEach((row,i)=>{
   const item=items[i],ok=item.options[answers[i]]===item.x.a;
   if(ok)correct++;
   row.classList.add(ok?'right':'wrong');review.hidden=false;
   const d=row.querySelector('details');d.hidden=true;d.open=false;
   d.querySelector('p').textContent=(ok?'✓ ':'✗ ')+item.x.a+' '+(item.x.x||'');
  });
  status.textContent='Верно '+correct+' / '+items.length;
 };
 $('#eduListenReset',desk||host).onclick=()=>{answers.fill(null);grid.querySelectorAll('input').forEach(f=>f.checked=false);clearReview();progress()};
 layoutClosers.push(()=>{audio.pause()});
 progress();
}

TYPES.listen=function(a,host){
 const $=(s,r)=>(r||host).querySelector(s),$$=(s,r)=>[...(r||host).querySelectorAll(s)];
 if(isEdu()){renderEducationListening(a,host);return;}
 const items=a.items.map(x=>({x,options:shuf([x.a,...x.d])})),answers=items.map(()=>null);
 let index=0,checked=false;
 host.innerHTML='<div class="master-listen"><div class="master-player"><button class="pBtn" id="audioPlay" type="button">Play</button><span id="audioTime">00:00 / 00:00</span><input id="audioSeek" type="range" min="0" max="1" step="0.05" value="0" aria-label="Положение записи" disabled><button id="audioStart" class="pBtn" type="button">С начала</button><audio id="masterTrack" preload="metadata"></audio></div><div class="master-listen-tabs" id="masterListenNav"></div><section class="master-panel"><h3 id="masterQuestion"></h3><div id="masterOptions" class="master-options"></div><p id="masterAudioFeedback" role="status"></p><div class="master-listen-footer"><button id="masterCheck" class="pBtn" type="button">Проверить ответы</button><button id="masterNext" class="pBtn" type="button">Следующий вопрос →</button></div></section></div>';
 const audio=$('#masterTrack'),seek=$('#audioSeek'),play=$('#audioPlay');audio.src=a.audio;
 function update(){const valid=Number.isFinite(audio.duration)&&audio.duration>0;seek.disabled=!valid;seek.max=valid?audio.duration:1;seek.value=audio.currentTime||0;$('#audioTime').textContent=fmt(audio.currentTime||0)+' / '+fmt(valid?audio.duration:0);play.textContent=audio.paused?'Play':'Pause';}
 ['loadedmetadata','durationchange','timeupdate','play','pause','ended'].forEach(x=>audio.addEventListener(x,update));audio.addEventListener('error',()=>{$('#audioTime').textContent='Аудио недоступно';});
 play.onclick=()=>{if(audio.paused)audio.play().catch(()=>{$('#audioTime').textContent='Не удалось запустить аудио';});else audio.pause();};
 seek.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=+seek.value;};
 $('#audioStart').onclick=()=>{audio.currentTime=0;update();};
 function show(){
  const item=items[index];$('#masterQuestion').textContent=(index+3)+'. '+item.x.q;
  $('#masterListenNav').innerHTML=items.map((_,j)=>'<button type="button" class="pBtn '+(index===j?'on':'')+(answers[j]!==null?' filled':'')+'" data-listen-i="'+j+'" aria-pressed="'+(index===j)+'">'+(j+3)+'</button>').join('');
  $('#masterOptions').innerHTML=item.options.map((o,j)=>'<button type="button" class="master-option '+(answers[index]===j?'sel ':'')+(checked?o===item.x.a?'correct':answers[index]===j?'wrong':'':'')+'" aria-pressed="'+(answers[index]===j)+'" '+(checked?'disabled ':'')+'data-listen-opt="'+j+'"><b>'+(j+1)+'</b><span>'+esc(o)+'</span></button>').join('');
  $('#masterAudioFeedback').textContent=checked?(item.x.x||''):'';
  $('#masterCheck').disabled=checked||!answers.some(x=>x!==null);$('#masterNext').disabled=index>=items.length-1;
  setCnt(checked?items.filter((it,j)=>it.options[answers[j]]===it.x.a).length+' / '+items.length+' верно':answers.filter(x=>x!==null).length+' / '+items.length);
  $$('#masterListenNav button').forEach(b=>b.onclick=()=>{index=+b.dataset.listenI;show();});
  $$('#masterOptions button').forEach(b=>b.onclick=()=>{answers[index]=+b.dataset.listenOpt;show();});
 }
 $('#masterNext').onclick=()=>{if(index<items.length-1){index++;show();}};
 $('#masterCheck').onclick=()=>{checked=true;show();};
 show();
};

/* Error hunter: text with {wrong|right} tokens */
TYPES.errorhunt=function(a,el){
 const $=(s,r)=>(r||el).querySelector(s),$$=(s,r)=>[...(r||el).querySelectorAll(s)];
 let found=0;const parts=[];let N=0;
 const html=a.text.split(/(\{[^}]*\})/).map(seg=>{
  const m=seg.match(/^\{([^|]*)\|([^}]*)\}$/);
  if(m){N++;return `<span class="w err" data-fix="${esc(m[2])}">${esc(m[1])||'∧'}</span>`}
  return seg.split(/(\s+)/).map(w=>/\S/.test(w)?`<span class="w">${esc(w)}</span>`:w.replace(/\n/g,'<br>')).join('');
 }).join('');
 el.innerHTML=`<div class="eh" id="eh">${html}</div><div class="qnav"><button id="showAll">Показать все ошибки</button></div>`;
 const cnt=()=>setCnt(`<span class="sc">${found}</span> / ${N} ошибок`);cnt();
 const reveal=w=>{if(w.classList.contains('hit')||w.classList.contains('miss'))return;w.classList.add(w.textContent==='∧'?'hit':'miss');w.insertAdjacentHTML('afterend',`<span class="fix">${esc(w.dataset.fix)}</span>`)};
 $$('#eh .w').forEach(w=>w.onclick=()=>{if(w.classList.contains('err')){if(!w.classList.contains('miss')&&!w.classList.contains('hit')){found++;reveal(w);cnt()}}else{w.classList.remove('no');void w.offsetWidth;w.classList.add('no')}});
 $('#showAll').onclick=()=>$$('#eh .err').forEach(reveal);
};

/* Sort: one item at a time into columns */
TYPES.sort=function(a,el){
 const $=(s,r)=>(r||el).querySelector(s),$$=(s,r)=>[...(r||el).querySelectorAll(s)];
 const it=shuf(a.items);let i=0,score=0;
 el.innerHTML=`<div class="qbox"><div class="qtext" id="st" style="text-align:center"></div></div><div class="opts">${a.cols.map((c,k)=>`<button class="opt" data-k="${k}" style="justify-content:center;font-weight:700">${esc(c)}</button>`).join('')}</div>
 <div class="so">${a.cols.map((c,k)=>`<div class="col"><h4>${esc(c)}</h4><div id="sc${k}"></div></div>`).join('')}</div>`;
 const show=()=>{setCnt(`<span class="sc">★ ${score}</span> · ${Math.min(i+1,it.length)} / ${it.length}`);$('#st').textContent=i<it.length?it[i][0]:'Готово';};
 $$('.opts .opt',el).forEach(b=>b.onclick=()=>{if(i>=it.length)return;const k=+b.dataset.k,x=it[i];
  if(k===x[1]){score++;$('#sc'+k).insertAdjacentHTML('beforeend',`<span>${esc(x[0])}</span>`);i++;show()}
  else{b.classList.add('no');after(()=>b.classList.remove('no'),500);$('#sc'+x[1]).insertAdjacentHTML('beforeend',`<span style="outline:2px solid var(--no)">${esc(x[0])}</span>`);i++;show()}});
 show();
};

/* Speaking 4: photos + plan + phrases + timers */
TYPES.speak4=function(a,el){
 const $=(s,r)=>(r||el).querySelector(s),$$=(s,r)=>[...(r||el).querySelectorAll(s)];
 el.innerHTML=`<div class="sp4"><div><img src="${esc(a.img)}" alt="Photo 1 and Photo 2"><div class="tmr"><span class="clock" id="clk">2:30</span><button class="main" id="prep">Подготовка 2:30</button><button id="go">Ответ 3:00</button><button id="st">Стоп</button></div></div>
 <div><p style="font-size:16.5px;margin-bottom:8px">${esc(a.task)}</p><ul class="plan">${a.plan.map((p,k)=>`<li><b>${k+1}.</b> ${esc(p)}</li>`).join('')}</ul>${a.phrases?`<div class="chips">${a.phrases.map(p=>`<span>${esc(p)}</span>`).join('')}</div>`:''}</div></div>`;
 clock($('#clk'),{prep:150,go:180},el);
};
function clock(c,set,root){const q=s=>(root||document).querySelector(s);let run=null;const start=s=>{if(run)clearInterval(run);const t0=Date.now();c.textContent=fmt(s);run=every(()=>{const l=s-(Date.now()-t0)/1000;c.textContent=fmt(l);if(l<=0){clearInterval(run);c.style.color='var(--red)'}},200);c.style.color=''};
 q('#prep').onclick=()=>start(set.prep);q('#go').onclick=()=>start(set.go);q('#st').onclick=()=>{if(run)clearInterval(run)}}

/* Speaking 2: ad + 4 points, 20 s each, model question opens on click */
TYPES.speak2=function(a,el){
 el.innerHTML=`<div class="s2"><div>${a.img?`<img src="${esc(a.img)}" alt="advertisement">`:`<div class="qbox"><div class="qtext" style="text-align:center;font-weight:700">${esc(a.ad)}</div></div>`}<p style="font-size:15.5px;margin-top:6px">${esc(a.task)}</p></div>
 <div><div class="pts">${a.points.map((p,k)=>`<button class="pt" data-k="${k}"><b>${k+1}) ${esc(p)}</b><em>${esc(a.model[k]||'')}</em><div class="bar"><i></i></div></button>`).join('')}</div></div></div>`;
 $$('.pt',el).forEach(b=>b.onclick=()=>{
  if(b.classList.contains('on')){b.classList.add('show');return}
  $$('.pt',el).forEach(x=>x.classList.remove('on'));clearT();b.classList.add('on');const bar=$('i',b),t0=Date.now();
  every(()=>{const p=(Date.now()-t0)/20000;bar.style.width=Math.min(100,p*100)+'%'},100);
 });
};

/* Headings (reading 10): heads [], texts [{label,text}], key {A:n} */
TYPES.headings=function(a,el){
 const $=(s,r)=>(r||el).querySelector(s),$$=(s,r)=>[...(r||el).querySelectorAll(s)];
 let t=0,score=0;const got={};
 el.innerHTML=`<div class="hdTabs" id="ht">${a.texts.map((x,k)=>`<button data-k="${k}">${esc(x.label)}</button>`).join('')}</div>
 <div class="hd"><div class="hdText" id="hx"></div><div class="hdList" id="hl">${a.heads.map((h,k)=>`<button class="part" data-n="${k+1}"><span class="pn">${k+1}</span>${esc(h)}</button>`).join('')}</div></div>`;
 const show=()=>{const x=a.texts[t];$$('#ht button').forEach(b=>{const k=+b.dataset.k;b.classList.toggle('on',k===t);b.classList.toggle('ok',!!got[a.texts[k].label])});
  $('#hx').innerHTML=`<span class="lab">${esc(x.label)}</span><div>${esc(x.text)}</div>${got[x.label]?`<div class="got">${got[x.label]}. ${esc(a.heads[got[x.label]-1])}</div>`:''}`;setCnt(`<span class="sc">${Object.keys(got).length}</span> / ${a.texts.length}`)};
 $$('#ht button').forEach(b=>b.onclick=()=>{t=+b.dataset.k;show()});
 $$('#hl .part').forEach(b=>b.onclick=()=>{const x=a.texts[t],n=+b.dataset.n;if(got[x.label])return;
  if(a.key[x.label]===n){got[x.label]=n;b.classList.add('used');show();const nx=a.texts.findIndex(y=>!got[y.label]);if(nx>-1)after(()=>{t=nx;show()},700)}
  else{b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}});
 show();
};

/* Image (EXPERT page) with optional timers & audio */
TYPES.image=function(a,el){
 const $=(s,r)=>(r||el).querySelector(s),$$=(s,r)=>[...(r||el).querySelectorAll(s)];
 el.innerHTML=`<div class="imgAct"><img src="${esc(a.img)}" alt="${esc(a.title)}"><div class="side">${a.audio?`<div class="player" style="flex-direction:column;align-items:stretch"><span>${esc(a.audioLabel||'Audio')}</span><audio controls preload="metadata" src="${esc(a.audio)}"></audio></div>`:''}
 ${a.timers?`<div class="box"><div class="tmr" style="margin:0;flex-wrap:wrap"><span class="clock" id="clk">${fmt(a.timers[0])}</span><button class="main" id="prep">${esc(a.tl?a.tl[0]:'Подготовка')}</button><button id="go">${esc(a.tl?a.tl[1]:'Ответ')}</button><button id="st">Стоп</button></div></div>`:''}
 ${a.side?`<div class="box">${a.side}</div>`:''}</div></div>`;
 if(a.timers)clock($('#clk'),{prep:a.timers[0],go:a.timers[1]},el);
};

/* Sequence: put items in order */
TYPES.sequence=function(a,el){
 let next=0;const pool=shuf(a.items.map((x,i)=>i));
 el.innerHTML=`<div class="ord"><div class="slots">${a.items.map((x,i)=>`<div class="oslot" data-i="${i}"><span class="num">${i+1} · ${esc(x[0])}</span><span class="t"></span></div>`).join('')}</div>
 <div class="pool">${pool.map(i=>`<button class="chip" data-i="${i}">${esc(a.items[i][1])}</button>`).join('')}</div></div>`;
 const cnt=()=>setCnt(next+' / '+a.items.length);cnt();
 $$('.chip',el).forEach(c=>c.onclick=()=>{if(+c.dataset.i===next){const s=$(`.oslot[data-i="${next}"]`,el);s.classList.add('fill');$('.t',s).textContent=c.textContent;c.classList.add('used');next++;cnt()}else{c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake')}});
};

/* Match pairs: left -> right */
TYPES.match=function(a,el){
 let sel=null,done=0;const R=shuf(a.pairs.map((p,i)=>i));
 el.innerHTML=`<div class="mt"><div class="colm">${a.pairs.map((p,i)=>`<button class="mi l" data-i="${i}">${esc(p[0])}</button>`).join('')}</div><div class="colm">${R.map(i=>`<button class="mi r" data-i="${i}">${esc(a.pairs[i][1])}</button>`).join('')}</div></div>`;
 const cnt=()=>setCnt(done+' / '+a.pairs.length);cnt();
 $$('.mi.l',el).forEach(b=>b.onclick=()=>{if(b.classList.contains('pair'))return;$$('.mi.l',el).forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=b});
 $$('.mi.r',el).forEach(b=>b.onclick=()=>{if(!sel||b.classList.contains('pair'))return;if(b.dataset.i===sel.dataset.i){b.classList.add('pair');sel.classList.remove('sel');sel.classList.add('pair');sel=null;done++;cnt()}else{b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}});
};

/* Link to another trainer on the site */
TYPES.link=function(a,el){
 el.innerHTML=`<div class="linkAct"><p>${a.text||''}</p>${a.links.map(l=>`<a href="${esc(l[1])}" ${l[2]?'target="_blank" rel="noopener"':''}>${esc(l[0])}</a>`).join('')}</div>`;
};
})();
