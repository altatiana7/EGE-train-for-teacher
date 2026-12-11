/* Education · порядок страниц.
   1. Все слова, глаголы и связки — карточками Quizlet: одна карточка на экране, переворот по клику.
   2. На странице два-три упражнения; чтение 11 стоит отдельно, чтобы текст читался целиком.
   3. Повторы убраны: слово остаётся в одном упражнении урока. */
(function(){
'use strict';
const L=window.LESSONS||{};

/* ---------- наборы карточек ---------- */
const STUDY_ROUTINES=[
 ['revise','повторять материал','Before the exam, we need to revise the main topics.'],
 ['take notes','записывать, конспектировать','Our teacher asked us to take notes during the lecture.'],
 ['set a deadline','установить срок','You should set a deadline for each stage of the project.'],
 ['develop skills','развивать навыки','Working with a partner can help you develop new skills.'],
 ['feedback','обратная связь, отзыв','The tutor gave us useful feedback on our essays.'],
 ['make progress','делать успехи','It takes time to make progress in a foreign language.'],
 ['submit an assignment','сдать задание','The students had to submit their assignments by Friday.'],
 ['improve pronunciation','улучшить произношение','I want to improve my pronunciation before the oral exam.'],
 ['use words in context','использовать слова в контексте','To remember new words, try to use them in context.'],
 ['take part in','принимать участие в','Our class will take part in a science competition.']
];
const DO_MAKE=[
 ['do an assignment','выполнять задание','We have to do three written assignments this term.'],
 ['do an exam','сдавать экзамен (брит.)','Students do their exams in May.'],
 ['do homework','делать домашнее задание','She always does her homework in the evening.'],
 ['do the housework','делать работу по дому','My mum does the housework while I do the shopping.'],
 ['do the shopping','делать покупки','I usually do the shopping on Saturdays.'],
 ['do someone a favour','оказать кому-либо услугу','Could you do me a favour and check my essay?'],
 ['do sport','заниматься спортом','Teenagers should do sport at least three times a week.'],
 ['do well','хорошо справляться, преуспевать','She did well in the entrance test.'],
 ['do a course','проходить курс','He is doing a course in web design.'],
 ['make an appointment','назначить встречу','I need to make an appointment with my tutor.'],
 ['make breakfast','готовить завтрак','My dad makes breakfast for the whole family.'],
 ['make a decision','принять решение','It is hard to make a decision about the university.'],
 ['make an excuse','придумать оправдание','He made an excuse for being late.'],
 ['make friends','заводить друзей','It is easy to make friends in the first week.'],
 ['make a mistake','сделать ошибку','Check your work so that you do not make mistakes.'],
 ['make a noise','шуметь','The children were making a noise in the corridor.'],
 ['make a promise','дать обещание','She made a promise to revise every day.'],
 ['make a suggestion','внести предложение','Could I make a suggestion about the project?']
];
const PREPOSITIONS=[
 ['good at','хорошо разбираться в, быть способным к','She is good at mathematics.'],
 ['interested in','интересоваться','He is interested in history.'],
 ['responsible for','отвечать за','The teacher is responsible for the safety of the class.'],
 ['concentrate on','концентрироваться на','It is hard to concentrate on the text when the room is noisy.'],
 ['prepare for','готовиться к','We are preparing for the final exam.'],
 ['succeed in','преуспеть в, добиться успеха в','She succeeded in passing the test.'],
 ['struggle with','испытывать трудности с','Many students struggle with essay writing.'],
 ['participate in','участвовать в','Students can participate in extracurricular activities.'],
 ['graduate from','окончить (университет)','He graduated from the university last year.'],
 ['apply to','подавать заявление в','She applied to three universities.'],
 ['access to','доступ к','Students have access to the online library.'],
 ['benefit from','получать пользу от','Learners benefit from regular feedback.']
];
/* Из «Word patterns in context» осталось только то, чего нет в других упражнениях урока. */
const WORD_PATTERNS=[
 ['attendance','посещаемость','The school keeps a record of each pupil’s attendance at lessons.'],
 ['fill in an application form','заполнить заявление','To join the course, applicants need to fill in an application form.'],
 ['certificate of completion','сертификат об окончании курса','At the end of the course, you will receive a certificate of completion.'],
 ['tuition fees','плата за обучение','The university offers financial support to students who cannot afford the tuition fees.'],
 ['check your work','проверять свою работу','Students should check their work carefully before handing it in.']
];
const UNIVERSITY_WORDS=[
 ['master’s','степень магистра','After I graduate, I’d like to continue studying and do a master’s.'],
 ['lecture','лекция','Our history lecture starts at 2.30 and finishes at 4.00 this afternoon.'],
 ['resit an exam','пересдавать экзамен','Katie can’t come out tonight because she has to resit an exam tomorrow.'],
 ['degree','степень, диплом','My brother is studying for a degree in physics at university.'],
 ['notes','конспекты, записи','When I read the notes that I took in my tutorial, I couldn’t understand them!'],
 ['student loan','студенческий кредит на обучение','I can’t afford to pay for university so I’ve got a student loan.'],
 ['grades','оценки','I work very hard on my assignments and I’ve got good grades so far.'],
 ['otherwise','иначе, в противном случае','I’m lucky that I’m interested in school work, otherwise I’d go mad.'],
 ['generally','в целом, обычно','It is generally true that the darker the fruit the higher its iron content.'],
 ['although','хотя','She’ll be coming tonight, although I don’t know exactly when.'],
 ['nonetheless','тем не менее','Many marriages fail. Nonetheless, people continue to get married.'],
 ['furthermore','кроме того, более того','Mr. Brown has earned the respect of farmers everywhere. Furthermore, they know they can trust him.'],
 ['whereas','тогда как, в то время как','It was inspired by working with a lot of different artists whereas in the past there was no one significant.'],
 ['therefore','поэтому, следовательно','Several members have not replied for over three years and their names have therefore been removed from the mailing list.'],
 ['besides','кроме того','During these meals we discuss not only cooking, but books and culture and much besides.']
];
/* Четвёртый элемент — корень слова. */
const WORD_FORMATION=[
 ['independent','независимый','You learn to be independent when you stop living with your parents.','DEPEND'],
 ['continuous','непрерывный, текущий','One way of checking a student’s progress at university is by continuous assessment.','CONTINUE'],
 ['assignments','задания','Students have to do assignments for each of the subjects they study at university.','ASSIGN'],
 ['tutorial','семинар с тьютором','A tutorial is a type of class at university.','TUTOR'],
 ['activity','занятие, вид деятельности','When they aren’t at lectures, students can choose to do an extracurricular activity.','ACTIVE'],
 ['residence','проживание','When they aren’t at lectures, students live in a hall of residence.','RESIDENT'],
 ['education','образование','Education is a major concern for voters.','EDUCATE'],
 ['failure','неудача, провал','The experiment ended in failure because we used the wrong equipment.','FAIL'],
 ['attentive','внимательный','The hotel staff are friendly and attentive.','ATTEND'],
 ['intensity','интенсивность, напряжённость','He was watching her with an intensity that was unnerving.','INTENSE'],
 ['reasonable','разумный, приемлемый','I’ll come back when you’re in a more reasonable mood.','REASON'],
 ['scholarship','стипендия','The talented student received a scholarship to cover her tuition fees.','SCHOLAR'],
 ['misunderstood','неправильно понятый','Rodman claims that he is misunderstood, and that the media have always portrayed him unfairly.','UNDERSTAND'],
 ['literacy','грамотность','The evening course aims to improve digital literacy among older learners.','LITERATE'],
 ['studious','прилежный, усидчивый','Our new classmate is extremely studious and spends hours in the library.','STUDY'],
 ['thoughtless','бестактный, невдумчивый','It was thoughtless of him to interrupt a classmate during her presentation.','THINK'],
 ['unreasonably','неоправданно, чрезмерно','He was exposed to the risk of unreasonably high prices.','REASON'],
 ['failings','недостатки, слабости','He had his failings, but he was basically a good man.','FAIL']
];
/* Мини-тест: виден перевод и предложение с пропуском, английская фраза скрыта до клика. */
const MINI_TEST=[
 ['pay attention to','обращать внимание на','During the demonstration, Mia was paying attention to every step.',{blank:'paying attention to'}],
 ['take a break','сделать перерыв','After an hour of revision, it is sensible to take a break.',{blank:'take a break'}],
 ['make a suggestion','внести предложение','May I make a suggestion about how we could improve our group presentation?',{blank:'make a suggestion'}],
 ['express an opinion','высказать мнение','In our debate, everyone was encouraged to express an opinion on the new school rules.',{blank:'express an opinion'}],
 ['fail an exam','провалить экзамен','Jane failed her Maths exam, but she passed Chemistry.',{blank:'failed her Maths exam'}],
 ['make up my mind','принять решение','I have not made up my mind about which optional subject to choose.',{blank:'made up my mind'}],
 ['teach someone a lesson','преподать урок','Missing the coursework deadline really taught me a lesson — I now use a planner.',{blank:'taught me a lesson'}],
 ['sail through','легко пройти','You can’t expect to just sail through without doing any work.',{blank:'sail through'}],
 ['drop out','бросить (учёбу)','Adam dropped out of school when he was 16.',{blank:'dropped out'}],
 ['keep up with','не отставать от','He had to hurry to keep up with her.',{blank:'keep up with'}],
 ['deal with','справляться, иметь дело с','She’s used to dealing with difficult customers.',{blank:'dealing with'}],
 ['think over','обдумать','I’ll think it over and give you an answer next week.',{blank:'think it over'}],
 ['pass an exam','сдать экзамен','You must get at least 60 marks to pass the final exam.',{blank:'pass the final exam'}],
 ['make an effort','приложить усилие','The students made an effort to finish their research before the deadline.',{blank:'made an effort'}],
 ['reach a conclusion','прийти к выводу','After comparing the results, the students reached a conclusion about their experiment.',{blank:'reached a conclusion'}]
];

/* Аргументы за и против школьной формы: карточки с переводом вместо вкладок. */
const UNIFORMS=[
 ['promote equality','способствовать равенству','Uniforms reduce visible differences in clothing and brands.'],
 ['create a sense of belonging','создавать чувство общности','A uniform helps students feel part of a school community.'],
 ['encourage discipline','воспитывать дисциплину','A shared dress code supports discipline and expectations.'],
 ['save time','экономить время','A uniform reduces the time spent choosing clothes.'],
 ['reduce fashion pressure','снижать давление моды','Uniforms discourage competition over expensive brands.'],
 ['limit self-expression','ограничивать самовыражение','Strict rules restrict students’ clothing choices.'],
 ['create expenses','создавать расходы','Special uniforms may be costly for families.'],
 ['cause discomfort','вызывать дискомфорт','Some clothing may be unsuitable for the weather or activities.'],
 ['fail to solve bullying','не решать проблему травли','Identical clothing does not eliminate discrimination.'],
 ['reduce choice','уменьшать выбор','Strict rules may leave students feeling unheard.'],
 ['argument → explanation → example','аргумент → объяснение → пример','Uniforms may promote equality. When students follow the same dress code, differences in clothing brands are less noticeable.']
];
/* Описания фотографий (Устное 4): у каждого задания второй пример на той же странице. */
const PHOTO_PROJECTS=[
 ['edu-2',{kind:'speak',type:'speak4',mech:'Photo project',ege:'Устное 4',title:'Learning English',note:'второй пример · 2 фото · 2,5 минуты',img:'img/edu-photos-english.jpg',
  task:'You and your friend are doing a school project “Learning English”. Leave a voice message explaining your choice of the photos. In 2.5 minutes be ready to:',
  plan:['explain the choice of the illustrations by briefly describing them and noting the differences','mention the advantages (1–2) of the two ways of learning English','mention the disadvantages (1–2) of the two ways of learning English','express your opinion: which way of learning English you prefer and why'],
  phrases:['you can study at your own pace','lessons fit your timetable','you can practise speaking with classmates','a teacher explains things face to face','the Internet connection may fail','it is harder to stay focused at home'],
  keys:'<b>Suggested answer</b><p>Hi Dima, it’s Masha. I’ve found two suitable pictures for our project “Learning English”. I’d like to tell you about the pictures and what I think about the ways of learning English. I guess we should take these illustrations because both of them show teenagers who are learning English. In the first picture, I can see a girl sitting at her desk at home. She is having an online lesson, and there is a teacher on the laptop screen. In the second picture, there are three students in a classroom. They are talking to their teacher, who is standing near the whiteboard. The difference between the pictures is in the place of the lessons: the girl is studying online at home, while the students are having a face-to-face lesson at school. There are some advantages of both ways of learning English. Online lessons are flexible, and you can study at your own pace. In a classroom, you can practise speaking with classmates, and the teacher can explain difficult things face to face. However, both ways also have some disadvantages. The Internet connection may fail, and it is harder to stay focused at home. As for classroom lessons, they are not always convenient because you have to follow a fixed timetable. Personally, I prefer online lessons because they fit my schedule, and I can revise the material later. That’s all for now. Call me back in the evening to discuss the project. Bye.</p>'}],
 ['edu-5',{kind:'speak',type:'speak4',mech:'Photo project',ege:'Устное 4',title:'Reading for pleasure',note:'второй пример · 2 фото · 2,5 минуты',img:'img/edu-photos-reading.jpg',
  task:'You and your friend are doing a school project “Reading for pleasure”. Leave a voice message explaining your choice of the photos. In 2.5 minutes be ready to:',
  plan:['explain the choice of the illustrations by briefly describing them and noting the differences','mention the advantages (1–2) of the two ways of reading','mention the disadvantages (1–2) of the two ways of reading','express your opinion: which way of reading you prefer and why'],
  phrases:['paper books are pleasant to hold','they do not need a battery','one device can hold hundreds of books','you can read anywhere','paper books are heavy','the battery may run out'],
  keys:'<b>Suggested answer</b><p>Hi Sveta, it’s Masha. I’ve found two suitable pictures for our project “Reading for pleasure”. I’d like to tell you about the pictures and what I think about the ways of reading. I guess we should take these illustrations because both of them show teenagers who are reading. In the first picture, I can see a boy sitting on a sofa by the window. He is reading a thick paper book. In the second picture, there is a girl on a bus. She is reading an e-book on a tablet. The difference between the pictures is in what the teenagers are reading: a paper book or an electronic book. There are some advantages of both ways of reading. Paper books are pleasant to hold, and they do not need a battery. An e-book is light, and one device can hold hundreds of books, so you can read anywhere. However, both ways also have some disadvantages. Paper books are heavy, and they take a lot of space at home. As for e-books, the battery may run out, and some people find it tiring to read from a screen. Personally, I prefer paper books because I like the smell of a new book and I can make notes in the margins. That’s all for now. Call me back in the evening to discuss the project. Bye.</p>'}]
];

/* ---------- замена упражнений на карточки ---------- */
const find=(lesson,title)=>lesson.acts.findIndex(a=>a.title===title);
function toCards(lesson,title,items,extra){
 const i=find(lesson,title);if(i<0)return;
 const act=Object.assign({},lesson.acts[i],{kind:'vocab',type:'cards',mech:'Flashcards',shuffle:false,items:items},extra||{});
 ['render','timer','root','cols','panel'].forEach(key=>delete act[key]);
 lesson.acts[i]=act;
}
function drop(lesson,title){const i=find(lesson,title);if(i>=0)lesson.acts.splice(i,1);}

if(L['edu-1']){
 toCards(L['edu-1'],'Study routines · Collocations',STUDY_ROUTINES,{note:'10 сочетаний · авторская практика'});
 /* Speed Game «Gerund or infinitive» открывается внутри «Remembering for exams», отдельной панелью не стоит. */
 const game=find(L['edu-1'],'Gerund or infinitive'),wf=find(L['edu-1'],'Remembering for exams');
 if(game>=0&&wf>=0){
  const g=L['edu-1'].acts[game];
  L['edu-1'].acts[wf].game={kind:g.kind,type:'kahoot',mech:g.mech,title:g.title,timer:g.timer,pred:g.pred,items:g.items};
  L['edu-1'].acts.splice(game,1);
 }
}
if(L['edu-2']){
 /* «Choose the correct word» повторяет Confusing words и Phrasal verbs, «Prepositions» и
    «Word patterns in context» — Phrasal verbs. Остаётся один список без повторов. */
 toCards(L['edu-2'],'Choose the word · Prepositions',PREPOSITIONS.concat(WORD_PATTERNS),{title:'Prepositions & word patterns',note:'TOPIC CORE · PDF 105–106 · 12 предлогов + 5 сочетаний'});
 toCards(L['edu-2'],'Do or make?',DO_MAKE,{note:'18 выражений · PDF 105'});
 drop(L['edu-2'],'Education · Word patterns in context');
 toCards(L['edu-2'],'School uniforms · Pros & Cons',UNIFORMS,{note:'11 карточек · TOPIC CORE · PDF 108–109',pred:'Should school uniforms be compulsory? Choose one argument for and one against. Explain each in your own words.',predLabel:'Task',keys:'<b>Example</b><p>Uniforms may promote equality. When students follow the same dress code, differences in clothing brands are less noticeable. For instance, teenagers may feel less pressure to buy expensive clothes.</p>'});
}
if(L['edu-4']){
 toCards(L['edu-4'],'University words · linking words',UNIVERSITY_WORDS,{note:'15 слов и связок'});
 toCards(L['edu-4'],'Word formation · sentences',WORD_FORMATION,{note:'18 слов · корень → слово'});
 const essay=find(L['edu-4'],'Essay 38 · which sentence is right?');
 if(essay>=0)L['edu-4'].acts[essay].panel='quiz';
}
if(L['edu-6']){
 toCards(L['edu-6'],'Mini-test · Education',MINI_TEST,{quiz:true,note:'15 фраз · перевод виден, английская фраза скрыта'});
}

/* ---------- вторые примеры описания фотографий ---------- */
PHOTO_PROJECTS.forEach(([id,act])=>{const lesson=L[id];if(lesson&&!lesson.acts.some(a=>a.title===act.title))lesson.acts.push(act);});

/* ---------- страницы: 2–3 упражнения на каждой ---------- */
function setPages(id,defs){
 const lesson=L[id];if(!lesson)return;
 lesson.pages=defs.map(d=>({
  title:d.title,
  widths:d.widths,
  tools:(d.tools||[]).map(([title,label])=>{const i=find(lesson,title);return i>=0?{i,label}:null}).filter(Boolean),
  cols:d.cols.map(col=>col.map(title=>find(lesson,title)).filter(i=>i>=0))
 })).filter(page=>page.cols.some(col=>col.length));
}
setPages('edu-1',[
 {title:'Topic vocabulary · Study routines · Interview',cols:[['Topic vocabulary'],['Study routines · Collocations'],['Interview · Education']],widths:[1,1,1.15]},
 {title:'Reading 11 · Singing can help',cols:[['Singing can help when learning a foreign language']]},
 {title:'Listening 3–9 · Word formation · Speed Game',cols:[['First weeks at university'],['Remembering for exams']],widths:[1.4,1]}
]);
setPages('edu-2',[
 {title:'Phrasal verbs · Confusing words · School uniforms',cols:[['Phrasal verbs'],['Confusing words · Education'],['School uniforms · Pros & Cons']],widths:[1.1,1.1,1]},
 {title:'Устное 2 · Three teachers',cols:[['Study with us anywhere at any time!'],['German Language Courses for Teenagers'],['Three teachers']],widths:[1,1,1.3]},
 {title:'Grammar & Vocabulary',cols:[['Further Education · College life'],['Do or make?'],['Prepositions & word patterns']]},
 {title:'Exam Preparation in Russia · Savants',cols:[['Exam Preparation in Russia'],['Savants']]},
 {title:'Photo project · Taking notes · Learning English',cols:[['Taking notes for learning'],['Learning English']]}
]);
setPages('edu-3',[
 {title:'Word families · Interview',cols:[['Word families'],['Interview · Learning habits']]},
 {title:'Grammar 19–24 · Word formation 25–29',cols:[['Science in ancient Rome'],['Ancient Corinth · Languages in the USA'],['Auckland University · Libraries']]}
]);
setPages('edu-4',[
 {title:'Phrases and collocations · Устное 2',cols:[['Phrases and collocations'],['Prepare for Cambridge exams with us!']]},
 {title:'Reading 10 · Grammar',cols:[['Distance learning'],['Grammar · Education in context']]},
 {title:'University words · Word formation',cols:[['University words · linking words'],['Word formation · sentences']]},
 {title:'Essay 38 · Interview',cols:[['Essay 38 · which sentence is right?'],['Interview · Studying in Russia']]}
]);
setPages('edu-5',[
 {title:'Speaking toolkit · Reading aloud',cols:[['Speaking toolkit · Learning methods'],['Education in Russia']]},
 {title:'Устное 2 · Устное 3 · Build a comparison',cols:[['Summer Science Workshops'],['Interview · Future of education'],['Build a comparison · Study methods']],widths:[1,1.25,1],tools:[['Тренировка по ошибкам СтатГрада','Тренировка по ошибкам']]},
 {title:'Photo project · Studying · Reading for pleasure',cols:[['Studying'],['Reading for pleasure']]}
]);
setPages('edu-6',[
 {title:'Письмо 37 · Тренажёр',cols:[['Learning strategies · ответ Милы'],['Письмо 37 по тренажёру','Cheatsheet · Education']],widths:[1.5,1]},
 {title:'Mini-test · Essay plan',cols:[['Mini-test · Education'],['Essay plan · повтор']]}
]);
})();
