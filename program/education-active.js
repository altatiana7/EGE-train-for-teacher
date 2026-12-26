(()=>{
'use strict';
const banks=[
`I must ___ my assignment online. (сдать работу)|submit/hand in/turn in
I need 60% to ___ the exam. (сдать успешно)|pass
We have two days to ___ for the test. (повторить материал)|revise
During lectures I ___ notes by hand.|take/make
Could you give me ___ on my draft? (обратная связь)|feedback
Our tutor will ___ a deadline tomorrow. (установить)|set
I have to ___ my final exam on Monday. (сдавать)|take/sit
How can I ___ my pronunciation? (улучшить)|improve
Short daily sessions help me ___ progress.|make
We practise new words ___ context.|in
I’ve [done] progress since September.|made
My tutor [learns] me how to plan essays.|teaches
I received useful [feedbacks] on my work.|feedback
I want to take part [at] the debate.|in
I avoided [to check] my messages in class.|checking
I need [revising] for my maths test.|to revise
She earned a [grade] in law after three years at university. (диплом)|degree
He put a lot of [efforts] into this essay. (усилия как процесс)|effort
I’ve decided [studying] abroad next year.|to study
We finally [arrived] our goal of reading a book a week.|reached/achieved`,
`I signed ___ for a course in coding.|up
Please hand ___ the report by noon. (сдать)|in
I can’t keep up ___ the rest of the class.|with
I’ll look ___ the term in a dictionary.|up
We went ___ our notes before the test. (повторили)|over
Don’t put ___ revision until Sunday. (откладывать)|off
I was ill and now need to catch ___ on my reading.|up
She dropped out ___ college last year.|of
It finally dawned ___ me why I was wrong.|on
We carried ___ a survey on campus.|out
I need to brush [off] on my French.|up
I fell [back] with my coursework. (отстал)|behind
Let’s work [up] how much the course costs. (вычислим)|out
Please cross [away] the wrong word.|out
I can’t deal [to] this problem on my own.|with
I need time to think the offer [throughout].|over/through
We set [up] to find out why students leave. (задались целью)|out
She sailed [across] the entrance exam.|through
What exactly are you getting [to]? (намекаешь)|at
Please get on [to] your homework. (продолжай)|with`,
`Digital ___ is essential at work. (LITERATE)|literacy
There has been a steady ___ in my marks. (IMPROVE)|improvement
We found a practical ___ to the problem. (SOLVE)|solution
The trip was both fun and ___. (EDUCATE)|educational
He won a ___ to study abroad. (SCHOLAR)|scholarship
Her ___ performance has improved. (ACADEMY)|academic
Regular ___ is required. (ATTEND)|attendance
We need a deeper ___ of the text. (UNDERSTAND)|understanding
That sounds like a ___ request. (REASON)|reasonable
We took an ___ language course. (INTENSE)|intensive
The experiment ended in [fail].|failure
Critical [think] is a useful skill.|thinking
The course offers a [certify] of completion.|certificate
Higher [educate] can be expensive.|education
The task was [reason] easy. (довольно)|reasonably
Her explanation was easy to [understanding].|understand
This puzzle is hard to [solution].|solve
The new timetable helped us [improvement] our results.|improve
The number of [study] in our class doubled. (учащихся)|students
The school expects everyone to [attendance] regularly.|attend`,
`Apply today. ___, you may miss the deadline. (иначе)|otherwise
She took out a student ___ to cover tuition fees.|loan
He is studying for a ___ degree after his bachelor’s. (магистра)|master’s
We took detailed ___ during the lecture.|notes
My ___ improved from Cs to As. (оценки)|grades/marks
___ the task was hard, we finished it. (хотя)|although/though/even though
I failed in June, so I’ll ___ the exam in September. (пересдать)|resit/retake
The course is free. ___, all materials are provided. (кроме того)|furthermore/moreover/besides/in addition
I prefer lectures, ___ my sister likes seminars. (тогда как)|whereas/while
The lab was closed. ___, we postponed the test. (поэтому)|therefore/consequently/as a result
[Despite] the course was expensive, I enrolled.|although/though/even though
In [additional], we had weekly tutorials.|addition
We succeeded because [for] our careful preparation.|of
[Although] the high cost, she applied.|despite
On the [another] hand, lectures can be tiring.|other
I stayed home [because of] I was ill.|because/as/since
She took notes so [what] she could revise later.|that
In [generally], students prefer shorter classes.|general
The exam was tough. [None the less], I passed. (одно слово)|nonetheless
[Beside] studying law, he works part-time. (помимо)|besides`,
`I plan my week to manage my ___. (нагрузка)|workload
A tutor can give me immediate ___. (обратная связь)|feedback
Group projects let us exchange ___ with peers.|ideas
I find it hard to stay focused ___ a task.|on
A tutor can tailor lessons ___ my needs.|to
Lab classes give us hands-___ experience.|on
Videos let me learn at my own ___.|pace
I take responsibility ___ my learning.|for
Presentations build my ___ in speaking. (уверенность)|confidence
I benefit ___ face-to-face interaction.|from
I learn [in] my own pace.|at
A tutor can help me [overcoming] learning difficulties.|overcome/to overcome
We exchange ideas [by] our classmates.|with
I want to develop [independently] learning skills.|independent
My tutor gives me [an immediate feedback].|immediate feedback
I gain hands-on [experiences] in the lab. (практический опыт)|experience
Online courses allow me [study] from home.|to study
Working in pairs makes me [to feel] more confident.|feel
One drawback [for] studying alone is isolation.|of
I prefer group work [than] individual study.|to`
];
const talk=[
['Plan a week of revision. Use “set a deadline” and “make progress”.','Explain the difference between taking and passing an exam. Give an example.','You got a low mark. Ask for feedback and explain your next step.','Describe a skill you improved. What did you change? Give evidence.','Convince a friend to learn words in context. Give an example and a reason.'],
['You missed a week. Explain how you will catch up and hand in your work.','Persuade a friend not to drop out. Offer two ways to deal with the problem.','Which task do you put off? Explain how you get on with it.','Choose a course to sign up for. What skill will you brush up on?','Explain how to carry out a survey. What do you want to work out?'],
['Describe an improvement. Use “improve” and “improvement”.','Should attendance be compulsory? Give a reason and an exception.','What makes a scholarship useful? Give an academic and a personal reason.','Explain a difficulty and propose a solution. Use “solve” as well.','Describe an educational activity that developed your critical thinking.'],
['Compare lectures and tutorials using “whereas”. Add an example.','Recommend a course despite a drawback. Start with “Although”.','Warn a friend about a deadline using “otherwise”. Offer help.','Give two reasons to apply for a grant. Link them with “Furthermore”.','Explain why you would resit an exam. Use “therefore” to state a consequence.'],
['Compare a recorded lesson and a live class. Mention pace and feedback.','Give a benefit of group work and explain when it disappears. Use “peers”.','Describe a drawback of studying alone. Suggest how to stay focused.','Choose a practical course. Explain how hands-on experience builds confidence.','Give a short voice message comparing two study methods. Include a drawback of each and a justified preference.']
];
const samples=[
['I set a deadline for each chapter. I check my progress with a short quiz on Friday.','I took the exam in June but didn’t pass it. I needed five more marks.','Could you give me feedback on my introduction? I’ll rewrite it before I submit the essay.','I improved my pronunciation by recording myself. Now my classmates understand me the first time.','Learn “meet a deadline” as a phrase. You’ll know which verb to use when you write an email.'],
['I’ll borrow your notes to catch up on maths. Then I can hand in my project on time.','Before you drop out, talk to your tutor. You could also join a study group to deal with difficult tasks.','I put off writing essays because the first paragraph is hard. A quick outline helps me get on with the task.','I’d sign up for a conversation club to brush up on my French before travelling.','We could carry out a survey of first-year students. I’d like to work out why some miss lectures.'],
['I used short quizzes to improve my spelling. The biggest improvement was in my use of double letters.','Regular attendance matters in practical classes because you need equipment. A recorded lecture could be optional.','A scholarship can cover the cost of academic books. It also gives you time to relax instead of working late.','I couldn’t solve equations under pressure. My solution was to practise with a timer.','An educational debate made me question my sources. Comparing conflicting reports developed my critical thinking.'],
['Lectures introduce ideas, whereas tutorials let us test them. For example, we can discuss a real case.','Although the course is expensive, I recommend it because the tutor checks every draft.','Submit your form today. Otherwise, you may miss the deadline. I can check it for you.','A grant would cover my fees. Furthermore, I could afford the books I need.','I need a higher grade to study medicine. Therefore, I’ve decided to resit the exam.'],
['A recording lets me learn at my own pace, whereas a live class gives me immediate feedback.','I can exchange ideas with my peers. However, that benefit disappears if one person dominates the discussion.','When I work alone, I often check my phone. I leave it in another room to stay focused.','I’d choose a photography workshop. Hands-on experience would build my confidence because I could try different settings myself.','Hi, Alex. Studying alone lets me work at my own pace, but I miss feedback. Group work gives me new ideas, although discussions can be distracting. I prefer a group because my classmates spot mistakes I miss.']
];
const norm=s=>s.toLowerCase().trim().replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/[.!?]$/,'');
window.activeEdu=(host,j,drawCards)=>{
 const rows=banks[j].split('\n').map(l=>l.split('|')),values=rows.map(()=>''),checked=new Set(),spoken=new Set(),missed=new Set();
 let page=0,mode=0,question=0,repeat=null;
 host.innerHTML='<div class="workbench"><section class="drills"><div class="drillbar"><button>Пропуски · 10</button><button>Ошибки · 10</button><button>Повтор</button></div><div class="drillset"></div></section><section class="support"><div class="switcher"><button>Карточки</button><button>Говорение · 5</button></div><div class="cardsHere"><div class="starterTabs"></div><div class="starterDeck"></div></div><div class="speakHere" hidden></div></section></div>';
 const find=s=>host.querySelector(s),all=s=>[...host.querySelectorAll(s)],box=find('.drillset'),oral=find('.speakHere');
 drawCards(find('.starterTabs'),find('.starterDeck'));
 function side(k){find('.cardsHere').hidden=!!k;oral.hidden=!k;all('.switcher button').forEach((b,i)=>b.classList.toggle('on',i===k))}
 all('.switcher button').forEach((b,i)=>b.onclick=()=>side(i));side(0);
 function speak(){
 oral.innerHTML='<div class="oralNav"><button aria-label="Предыдущая ситуация">←</button><b>'+(question+1)+' / 5</b><button aria-label="Следующая ситуация">→</button></div><p>'+talk[j][question]+'</p><details><summary>Пример ответа</summary>'+samples[j][question]+'</details><button class="said">'+(spoken.has(question)?'✓ Ответ дан':'Ответила')+' · '+spoken.size+'/5</button>';
 const move=d=>{question=(question+d+5)%5;speak()};
 oral.querySelector('button').onclick=()=>move(-1);oral.querySelectorAll('button')[1].onclick=()=>move(1);
 find('.said').onclick=()=>{if(spoken.has(question))spoken.delete(question);else spoken.add(question);speak()};
 }
 speak();
 const good=i=>rows[i][1].split('/').some(v=>norm(v)===norm(values[i]));
 const errors=()=>[...missed];
 const score=()=>[...checked].filter(good).length;
 function show(){
 const ids=mode===2?repeat:Array.from({length:10},(_,i)=>mode*10+i);
 const part=ids.slice(page*5,page*5+5);
 all('.drillbar button').forEach((b,i)=>{b.classList.toggle('on',i===mode);if(i===2)b.textContent='Повтор · '+errors().length});
 box.innerHTML='<div class="guide">'+(mode===0?'Впиши пропущенное слово или выражение.':mode===1?'Замени выделенную часть правильной формой.':'Вспомни правильный вариант без подсказки.')+'</div>'+
 part.map(i=>'<label class="drillrow"><span><b>'+(i%10+1)+'.</b> '+rows[i][0].replace(/\[(.*?)\]/,'<mark>$1</mark>')+'</span><input autocomplete="off" spellcheck="false" aria-label="Ответ '+(i+1)+'" data-i="'+i+'"></label>').join('')+
 (!ids.length?'<p>Ошибок для повтора пока нет. Проверь ответы в первых двух разделах.</p>':'<div class="barActions"><button class="verify">Проверить</button><button class="reveal">Ключи</button><button class="prevSet" aria-label="Назад">←</button><span>'+(page+1)+'/'+Math.ceil(ids.length/5)+'</span><button class="nextSet" aria-label="Дальше">→</button><output aria-live="polite"></output></div><div class="keyList" hidden></div>');
 if(!ids.length)return;
 const inputs=all('.drillrow input');
 function paint(){
 inputs.forEach(x=>{const i=+x.dataset.i;x.className=checked.has(i)?good(i)?'yes':'no':'';x.setAttribute('aria-invalid',String(x.className==='no'))});
 find('output').textContent=score()+' / 20 верно';
 all('.drillbar button')[2].textContent='Повтор · '+errors().length;
 }
 inputs.forEach((x,k)=>{const i=part[k];x.value=values[i];x.oninput=()=>{values[i]=x.value;checked.delete(i);find('.keyList').hidden=true;paint()};x.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(inputs[k+1])inputs[k+1].focus();else find('.verify').click()}}});
 find('.verify').onclick=()=>{part.forEach(i=>{checked.add(i);if(good(i))missed.delete(i);else missed.add(i)});paint();find('.keyList').hidden=true};
 find('.reveal').onclick=()=>{const out=find('.keyList');out.innerText=part.every(i=>checked.has(i))?part.map(i=>(i%10+1)+'. '+rows[i][1].split('/').join(' / ')).join('  ·  '):'Сначала проверь ответы.';out.hidden=!out.hidden};
 find('.prevSet').disabled=!page&&mode===0;find('.prevSet').onclick=()=>{if(page)page--;else{mode--;page=1}show()};
 find('.nextSet').onclick=()=>{if((page+1)*5<ids.length)page++;else if(mode===0){mode=1;page=0}else{side(1);return}show()};
 if(mode!==0&&(page+1)*5>=ids.length)find('.nextSet').textContent='Speak →';
 paint();
 }
 all('.drillbar button').forEach((b,i)=>b.onclick=()=>{if(i===2){repeat=errors();repeat.forEach(k=>{values[k]='';checked.delete(k)});}mode=i;page=0;show()});show();
};
const follow=[
[['Explain the form','Choose three gaps. For each, name the word that controls the verb form. Change the verb before the gap so that the ending must change.','I avoid checking my phone. → I plan to check my phone. Avoid takes -ing. Plan takes a to-infinitive.'],['Use a word family','Choose two derived words from the passage. Write a new sentence for each, then change the part of speech.','The method is effective. → We used the method effectively.'],['Teach it back','Explain why “I stopped revising” and “I stopped to revise” describe different actions. Give a personal example.','I stopped revising at ten means I finished. I stopped to revise means I interrupted another activity to study.']],
[['Find the evidence','For gaps A–C, quote a clue on each side. Explain the link in your own words.','For B, look at the verb help and the word recall. Check whether the missing words can connect them grammatically.'],['Reconstruct the experiment','Close the text. Reconstruct the participants, language, three methods, duration and outcome. Then verify the details.','Sixty adults studied Hungarian for fifteen minutes. They repeated spoken, rhythmic or sung phrases. The singing group scored highest.'],['Challenge the claim','A friend says singing always works for everyone. Give two limits of the study and propose a fair test for your class.','The study involved adults and one language. I would compare two similar groups using the same words and the same amount of time.']],
[['Prove your choice','Replay the first part. Note a phrase that rules out a wrong option for questions 3–5. Explain each choice.','Wanting to stand on her own two feet suggests independence. It does not tell us how far away the university was.'],['Paraphrase','Listen again. Describe how Leanne saved money and used lectures without repeating the wording of the options.','She shared books and bought things second-hand. Lectures gave her an overview before she read more.'],['Give advice','Make a first-week survival guide. Give three tips based on the interview and one tip of your own.','Give people a chance, share expensive books and plan your study time. I would also join a club.']],
[['Compare','Describe the two methods in one sentence with whereas. Explain why the contrast fits the project.','One learner writes by hand, whereas the other uses a device. The pictures illustrate two ways of recording information.'],['Develop arguments','Give a benefit and a drawback for each method. Explain the consequence of each point.','Handwriting helps me select key ideas, but I may miss details. Typing is fast, but notifications distract me.'],['Second attempt','Record a full voice message. Listen for vague adjectives, replace two of them and repeat the weakest part.','Instead of “It is good”, say “It lets me reorganise my notes before a test.”']],
[['Spot the signal','Choose three grammar gaps and identify the clues that determine tense, number or comparison. Explain why another form fails.','If the sentence refers to a finished period in the past, explain why a present form would change the meaning.'],['Build families','Use the roots from the second text. Make three word families and label each part of speech.','educate → education → educational. The school organises educational trips.'],['Rewrite','Rewrite three ideas from either text, changing the word class without changing the meaning.','The results improved significantly. → There was a significant improvement in the results.']],
[['Defend your choices','For 30–32, copy the complete word combinations. Explain why the closest distractor does not fit.','We take practice tests. We can make a study plan, but we do not normally make a test when we are the students taking it.'],['Rebuild the text','Close the text and reconstruct the advice in four sentences. Include keep, fall, set and put.','Keep to a routine so you don’t fall behind. Set realistic goals. Don’t put off difficult tasks. Check what you remember.'],['Apply it','A classmate studies for hours but forgets everything. Design a three-day plan with a measurable goal and explain how to check it.','On Monday learn ten phrases. On Tuesday recall them without notes. On Wednesday use them in an interview and check which ones were missing.']],
[['Diagnose','Find three different types of mistakes in the email. Quote each error, correct it and explain the rule.','“Nice hearing” becomes “nice to hear” in this greeting. Use an infinitive after nice here.'],['Answer Mary','Write three answers about how you learn vocabulary, how long it takes and which device you use. Add one concrete detail to each.','I save words in sets of ten. I spend about fifteen minutes reviewing them after dinner. I use my phone because I can practise on the bus.'],['Ask and edit','Write three direct questions about the new computer. Check the auxiliary, subject and main verb in each. Then write the complete email using the trainer.','How much did it cost? What do you use it for? How much memory does it have?']],
[['Report figures','Use textbooks 40%, online practice 30% and group revision 15%. Write two factual sentences without giving your opinion.','Textbooks are the most popular of these three options at 40%. Online practice accounts for 30%, while group revision accounts for 15%.'],['Compare and comment','Compare online practice and group revision in two ways. Add one plausible explanation without presenting it as a fact.','Online practice is twice as popular as group revision, a difference of 15 percentage points. This may be because online tasks are easier to schedule.'],['Solve a problem','Describe one specific revision problem, propose a practical solution and justify your preferred method in a closing sentence.','Students may spend too long on familiar material. A short diagnostic quiz can identify weak areas. I prefer online practice because I can check my mistakes immediately.']],
[['Ask directly','Turn each of the four prompts into a complete question. Check auxiliary verbs and word order.','Where are the workshops held? Is equipment provided? What is the maximum group size? Are there any discounts for schools?'],['Expand','Choose two interview questions. Answer each with a point, a reason and a personal example.','I prefer practical lessons because I remember what I do. For instance, I still recall an experiment we did last year.'],['Repair','Listen to your answer again. Replace two vague words and give the answer a second time without reading.','“It is interesting” → “It gives me a chance to test my own ideas.”']],
[['Choose evidence','Identify one visible detail in each photo. Explain how each one supports the project without guessing what the people feel.','Use “The first picture illustrates … because …” and “The other picture shows a different approach …”.'],['Balance the argument','Give one advantage and one drawback for each method. Add a consequence to all four points.','Studying alone lets me choose my pace, but I can get stuck. Working with others gives me feedback, but discussions can take longer.'],['Improve your message','Give the whole voice message. Check the contrast, both drawbacks and your preference. Repeat the weakest two sentences using whereas and because.','I prefer working with a partner because we can spot each other’s mistakes, whereas on my own I sometimes overlook them.']]
];
window.eduExtend=(j,k,bar)=>{
 const tasks=follow[j*2+k-1],drafts=['','',''];let n=0;
 const b=document.createElement('button');b.className='pBtn';b.textContent='Практика +3';bar.append(b);
 b.onclick=()=>{
 const d=document.createElement('dialog');d.className='studyInfo plusTraining';document.body.append(d);
 function draw(){
 d.innerHTML='<div class="oralNav"><b>'+(n+1)+' / 3 · '+tasks[n][0]+'</b><button class="pBtn">К заданию</button></div><p>'+tasks[n][1]+'</p><textarea aria-label="Черновик" placeholder="Ответ или опорные слова"></textarea><details><summary>Пример / опора</summary>'+tasks[n][2]+'</details><div class="oralNav"><button class="pBtn">← Назад</button><button class="pBtn">Дальше →</button></div>';
 const [close,prev,next]=d.querySelectorAll('button'),x=d.querySelector('textarea');x.value=drafts[n];x.oninput=()=>drafts[n]=x.value;close.onclick=()=>d.close();prev.disabled=n===0;prev.onclick=()=>{n--;draw()};if(n===2)next.textContent='Завершить';next.onclick=()=>{if(n===2){n=0;d.close()}else{n++;draw()}};
 }draw();d.onclose=()=>d.remove();d.showModal()
 }
};
})();
