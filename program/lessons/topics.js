/* Topic routes use only existing bank texts, recording numbers and TOPIC CORE chapters.
   Indices for written tasks are zero-based. Oral bank numbers are printed IDs. */
(()=>{
'use strict';
const map={
 work:['FJ',[6,9,3,17,25],[2,7,26,60,45],4,8,9,1,11,16,19,33,13,23,'Which matters more in a first job: the pay or the experience?'],
 food:['D',[0,32,11,5,6],[4,33,18,28,2],8,20,16,15,14,48,13,32,4,20,'What makes a healthy habit easy to stick to?'],
 hobby:['I',[19,22,29,21,0],[10,12,15,9,4],6,13,14,25,12,10,3,5,19,3,'Would you rather compete or play just for fun?'],
 money:['G',[23,5,20,24,19],[0,21,30,16,10],10,15,24,22,41,36,1,28,6,11,'When is a discount actually a waste of money?'],
 people:['ABC',[8,25,17,12,23],[6,8,11,13,0],23,3,5,13,19,1,24,26,2,25,'What can friends teach you that family cannot?'],
 media:['M',[14,24,12,10,8],[35,55,31,45,6],7,23,32,17,7,4,11,34,7,14,'Where would you check a surprising news story?'],
 science:['N',[34,30,13,16,14],[1,60,7,27,35],3,2,30,21,26,33,16,35,29,30,'Which invention would you miss most for a week?'],
 russia:['PQ',[35,26,31,15,34],[5,14,23,3,1],22,7,4,3,30,8,7,20,28,26,'What would you show a visitor in your region first?'],
 env:['LO',[1,16,28,7,35],[54,22,25,17,5],5,27,28,7,3,35,12,15,8,21,'Which change would have the biggest effect on your town?'],
 travel:['K',[27,33,7,28,1],[29,20,19,16,54],0,1,26,19,45,6,23,30,12,9,'What can go wrong on a trip that is planned too carefully?']
};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const button=(s,c='')=>'<button type="button" class="pBtn '+c+'">'+esc(s)+'</button>';
function custom(label,title,minutes,render,kind='warm'){return {label,title,minutes,kind,render,type:'topic'};}
function sheet(x,first){
 const texts=[];
 x.q.forEach((r,k)=>{
  if(!k||r[3])texts.push({title:r[3]||x.title.split(' / ')[0],first:first+k,items:[]});
  texts.at(-1).items.push(r);
 });
 return {kind:first===19?'gram':'vocab',type:'fipi',texts};
}
function reading(x,ten){
 const key=Object.fromEntries(x.a.map((v,i)=>['ABCDEFG'[i],v]));
 return ten?{type:'headings',label:'Reading 10',title:'Match the headings',kind:'read',texts:x.t.map(text=>({text})),heads:x.h,key,minutes:19}:
 {type:'gapmatch',label:'Reading 11',title:x.title,kind:'read',text:x.p.map(s=>s.replace(/\{\{([A-F])\}\}/g,'[$1]')),parts:x.parts,key,minutes:17};
}
function speak(n,task,minutes){
 const x=(task===2?FIPI_BANK2:FIPI_BANK4).find(x=>x.n===n);
 const shared={minutes,kind:'speak',label:'Speaking '+task,type:'speak'+task,img:'../fipi/img/bank'+task+'-'+pad(n)+'.jpg'};
 return task===2?{...shared,title:x.title,task:x.intro+' Ask four direct questions. Select a point to start the 20-second timer.',points:x.points,model:[]}:
 {...shared,title:x.theme,task:'Leave a voice message for your friend about the project “'+x.project+'”.',plan:['Describe both pictures and explain why you chose them. Mention the differences.','Discuss the advantages of '+x.kind+'.','Discuss the disadvantages of '+x.kind+'.','Give your opinion: '+x.pref+'.']};
}
function interview(n,minutes){
 const x=FIPI_INTERVIEWS.find(y=>y.n===n);
 return custom('Speaking 3',x.theme,minutes,(a,el)=>{
  el.innerHTML='<div class="topicBox"><h2>'+esc(x.theme)+'</h2><p>Listen to the interviewer. Give a full answer during each pause.</p><audio controls preload="metadata" src="../fipi/audio/iv'+pad(n)+'.mp3"></audio><output></output>'+button('С начала','again')+'<p>Отметьте ответы, в которых вы дали объяснение или пример.</p>'+x.q.map((_,k)=>'<label><input type="checkbox"> Question '+(k+1)+'</label>').join('')+'</div>';
  const audio=el.querySelector('audio');
  audio.onerror=()=>el.querySelector('output').textContent='Запись недоступна. Проверьте подключение.';
  el.querySelector('.again').onclick=()=>{audio.currentTime=0;audio.play().catch(()=>audio.onerror())};
 },'speak');
}
function words(x){
 const saved={};
 return {...custom('Use of English',x.title+' · 30–36',18,(a,el)=>{
  el.innerHTML='<div class="topicBox">'+x.p.map(p=>'<p>'+esc(p).replace(/\{\{(3[0-6])\}\}/g,(_,n)=>'<b>'+n+'</b> <select aria-label="Ответ '+n+'"><option value="">…</option>'+x.o[n-30].map((o,i)=>'<option value="'+(i+1)+'">'+esc(o)+'</option>').join('')+'</select>')+'</p>').join('')+button('Проверить','primary')+'<output></output></div>';
  const fields=[...el.querySelectorAll('select')],out=el.querySelector('output');
  fields.forEach((f,i)=>{f.value=saved[i]||'';f.onchange=()=>{saved[i]=f.value;f.className='';out.textContent=''}});
  el.querySelector('button').onclick=()=>{let score=0;fields.forEach((f,i)=>{const ok=+f.value===x.a[i];score+=Number(ok);f.className=ok?'ok':f.value?'bad':''});out.textContent='Верно '+score+' / '+fields.length};
 },'vocab'),reset:()=>Object.keys(saved).forEach(k=>delete saved[k])};
}
function longRead(x){
 return custom('Reading 12–18',x.title,0,(a,el)=>{
  const answers=[];
  el.innerHTML='<div class="lessonSplit"><section>'+x.p.map(p=>'<p>'+esc(p)+'</p>').join('')+'</section><section></section></div>';
  const box=el.lastElementChild.lastElementChild;
  function show(i){
   const q=x.q[i];
   box.innerHTML='<h2>'+(12+i)+' · '+esc(q.q)+'</h2>'+q.o.map((s,k)=>'<label><input name="answer" type="radio" value="'+(k+1)+'" '+(answers[i]===k+1?'checked':'')+'> '+esc(s)+'</label>').join('')+button('←','prev')+button('→','next')+button('Проверить','primary')+'<output></output>';
   box.querySelectorAll('input').forEach(e=>e.onchange=()=>{answers[i]=+e.value;box.querySelector('output').textContent=''});
   const [prev,next,check]=box.querySelectorAll('button');prev.disabled=i===0;next.disabled=i===x.q.length-1;
   prev.onclick=()=>show(i-1);next.onclick=()=>show(i+1);
   check.onclick=()=>box.querySelector('output').textContent=x.a.map((v,k)=>(12+k)+(answers[k]===v?' ✓':answers[k]?' ×':' —')).join('  ');
  }show(0);
 },'read');
}
function writing(b,c){
 const email=b.write==='37',key='program-writing-v1-'+b.id;
 return custom('Writing '+b.write,email?'Email draft':'Essay outline & comparison',28,(a,el)=>{
  el.innerHTML='<div class="lessonSplit"><section><h2>'+esc(b.title)+'</h2><p>'+(email?'Откройте условие письма. Выделите вопросы друга и тему своих вопросов.':'Откройте материалы по теме. Составьте план эссе и напишите абзац со сравнением данных.')+'</p>'+button('TOPIC CORE · Writing','primary')+(email?' <a class="pBtn" target="_blank" rel="noopener" href="../letters37/index.html">Письма 37 ↗</a>':'')+'<h3>Self-check</h3>'+(email?['I answered all three questions.','I asked three relevant questions.','I checked the greeting, closing and word count.']:['I identified the topic and source of the data.','I compared figures and commented on the difference.','I linked the problem to a possible solution.']).map(s=>'<label><input type="checkbox"> '+s+'</label>').join('')+'</section><section><textarea aria-label="Черновик" placeholder="Write here…"></textarea><output></output>'+button('Скачать текст','save')+'</section></div>';
  el.querySelector('.primary').onclick=()=>openArinaTopicCore(c,5);
  const t=el.querySelector('textarea'),out=el.querySelector('output');
  try{t.value=localStorage.getItem(key)||''}catch{}
  t.oninput=()=>{out.textContent=(t.value.trim()?t.value.trim().split(/\s+/).length:0)+' words';try{localStorage.setItem(key,t.value);out.textContent+=' · сохранено в браузере'}catch{out.textContent+=' · скачайте черновик'}};
  t.oninput();el.querySelector('.save').onclick=()=>{const link=document.createElement('a');link.download=b.id+'-'+b.write+'.txt';link.href=URL.createObjectURL(new Blob([t.value],{type:'text/plain'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)};
 },'write');
}
window.startTopic=(b,id)=>{
 const [letters,g,w,r10,r11,v,r12,q,q2,iv,iv2,ph,ph2,prompt]=map[b.id],X=FIPI_EXAM,ws={};
 b.lessons.forEach((l,j)=>{
  const c=letters[j%letters.length],deck=CORE_VOCAB[c],acts=[];
  const core=(part,caption,minutes,instruction)=>custom(caption,b.title,minutes,(a,el)=>{
   el.innerHTML='<div class="topicBox"><h2>'+esc(caption)+'</h2><p>'+esc(instruction)+'</p>'+button('Открыть TOPIC CORE','primary')+'</div>';
   el.querySelector('button').onclick=()=>openArinaTopicCore(c,part);
  });
  const welcome=[prompt,'Answer again from the opposite point of view. Give one reason.','Use three expressions from the last lesson to summarise the topic.','Give one problem and suggest a practical solution.','Give a 30-second introduction to the topic without notes.'][j];
  acts.push(custom('Warm-up',b.title,3,(a,el)=>{
   el.innerHTML='<div class="topicBox"><h2>'+esc(welcome)+'</h2>'+(j?'<p>'+esc(prompt)+'</p>':'')+'<p>Give a reason and a specific example.</p><details><summary>Language support</summary>I would say … mainly because … For instance, …</details></div>';
  }));
  if(j===2)acts.push(core(2,'Word families',7,'Find five related words. Explain what changes when a noun becomes an adjective.'));
  else if(j===3)acts.push(core(1,'Vocabulary',6,'Choose three expressions to use in your writing. Check their collocations.'));
  else if(j===4)acts.push(core(8,'Quick test',6,'Recall the expressions without looking at the translation first.'));
  else acts.push({type:'cards',kind:'vocab',items:deck,quiz:j===1&&c===letters[0],label:'Vocabulary',title:j?'Active recall':'Topic words',minutes:7});
  acts.push({kind:'gram',type:'combined',title:'19–24 · 25–29'+(j===4?' · повторение грамматики':''),parts:[sheet(X.g19[g[j]],19),sheet(X.w25[w[j]],25)],label:'Grammar + WF',minutes:[16,16,16,18,15][j]});
  if(j===0)acts.push(reading(X.r10[r10],true),speak(q,2,10));
  if(j===1)acts.push(words(X.v30[v]),interview(iv,11));
  if(j===2)acts.push(reading(X.r11[r11],false),speak(ph,4,12));
  if(j===3)acts.push(writing(b,c));
  if(j===4)acts.push(speak(q2,2,6),interview(iv2,9),speak(ph2,4,16));
  acts.push(custom('Review','Error log',5,(a,el)=>{
   el.innerHTML='<div class="topicBox"><h2>Review & retry</h2><p>'+esc(['Ask your most difficult question again. Check the word order.','Repeat two interview answers with a more precise example.','Repeat the comparison without your notes.','Read your paragraph aloud. Improve one sentence.','Repeat your weakest answer. Give a specific reason.'][j])+'</p><p>Explain one grammar choice and one word-building pattern.</p><details><summary>Грамматический фокус темы</summary>'+esc(b.grammar)+'</details><br>'+button('✓ К урокам','primary')+'</div>';
   el.querySelector('button').onclick=()=>document.getElementById('lessonHome').click();
  }));
  const total=acts.length;
  acts.push([core(0,'Reading',0,'Identify the main point of the text.'),core(3,'Use of English',0,'Check the combinations in context.'),longRead(X.r12[r12]),core(6,'Topic Break',0,'Review the vocabulary from the unit.'),core(4,'Speaking',0,'Find useful phrases to improve your answer.')][j]);
  acts.push(custom('Materials','План и источники',0,(a,el)=>{
   el.innerHTML='<div class="topicBox"><h2>'+esc(b.folder)+'</h2>'+b.sourceLessons.map(t=>'<p><b>'+esc(t.label)+'</b> · '+esc(t.plan)+'</p>').join('')+Array.from(letters,k=>button('TOPIC CORE · '+k,'core')).join('')+'</div>';
   el.querySelectorAll('button').forEach((btn,k)=>btn.onclick=()=>openArinaTopicCore(letters[k],1));
  }));
  ws[l.id]={title:b.title+' · '+l.label,topicTitle:b.title,sub:'60 мин',acts,total,pages:acts.map((a,i)=>({title:a.label,cols:[[i]],tools:[]})),eduWorkspace:ws,backHref:'index.html?lesson='+l.id+'#'+b.id};
 });
 renderLesson(ws[id]);
};
})();
