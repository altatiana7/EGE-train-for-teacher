(() => {
  const partLabels = ['Чтение и идеи', 'Лексика', 'Семьи слов', 'Лексическая практика', 'Говорение', 'Письмо', 'Topic Break', 'Ключи'];
  const manifestURL = new URL('.', document.currentScript.src);
  const chapters = new Map();
  const element = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const button = (label, action, className) => {
    const node = element('button', label, className);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  };
  function loadChapter(id) {
    if (!chapters.has(id)) {
      const request = fetch(new URL(id + '.gz', manifestURL)).then(response => {
        if (!response.ok || !response.body) throw new Error('Chapter unavailable');
        return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
      });
      chapters.set(id, request);
      request.catch(() => chapters.delete(id));
    }
    return chapters.get(id);
  }

  function bindAnswer(control, key) {
    try { control.value = localStorage.getItem(key) || ''; } catch {}
    control.addEventListener('input', () => {
      try { localStorage.setItem(key, control.value); } catch {}
    });
  }

  function formattedText(source, key, withFields) {
    const body = element('div', '', 'core-source');
    let blank = 0;
    for (const paragraph of source.split(/\n\s*\n/)) {
      if (/^(?:\s*_{8,}\s*)+$/.test(paragraph)) continue;
      const lines = paragraph.split('\n');
      const block = element('div', '', 'core-paragraph');
      body.append(block);
      for (const line of lines) {
        const row = element('div', '', 'core-line');
        block.append(row);
        if (/^\s*(?:\d{1,2}[.)]|[A-H][.)])\s+/.test(line)) row.classList.add('core-task-line');
        else if (/^\s*(?:TASK|EXERCISE|PRACTICE|MISSION|VOCABULARY|READING|SPEAKING|WRITING)\b/i.test(line) || (/^[A-Z][A-Z\s&–—:-]{5,90}$/.test(line.trim()))) row.classList.add('core-heading-line');
        const columns = line.trim().split(/ {3,}/);
        if (columns.length > 1) row.classList.add('core-columns');
        for (const column of columns) {
          const cell = element('span');
          row.append(cell);
          const parts = withFields ? column.split(/(_{3,})/) : [column];
          for (const part of parts) {
            if (withFields && /^_{3,}$/.test(part)) {
              const input = element('input', '', 'core-gap');
              input.autocomplete = 'off';
              input.lang = 'en';
              input.setAttribute('aria-label', 'Ответ ' + (blank + 1));
              bindAnswer(input, key + ':gap:' + blank++);
              cell.append(input);
            } else {
              cell.append(document.createTextNode(part));
            }
          }
        }
      }
    }
    return body;
  }

  function responseBox(key, writing) {
    const box = element('label', '', 'core-response');
    const bar = element('span', 'Ответы и черновик');
    const words = element('span');
    const field = element('textarea');
    field.rows = writing ? 10 : 4;
    field.lang = 'en';
    field.placeholder = 'Напиши ответы по номерам или набери полный текст';
    bindAnswer(field, key + ':draft');
    const count = () => {
      words.textContent = 'Слов: ' + (field.value.trim().match(/\S+/g) || []).length;
    };
    field.addEventListener('input', count);
    count();
    bar.append(words);
    box.append(bar, field);
    return box;
  }

  function addMaterial(container, items, chapter, part, keyMode = false) {
    for (const [page, source, images] of items) {
      const card = element('article', '', 'core-material');
      const key = 'arina-topic-core:' + chapter + ':' + page;
      if (images.length) {
        const gallery = element('div', '', 'core-gallery');
        images.forEach((pic, index) => {
          const img = element('img');
          img.src = 'data:image/jpeg;base64,' + pic;
          img.alt = 'Иллюстрация к материалу ' + (index + 1);
          img.loading = 'lazy';
          gallery.append(img);
        });
        card.append(gallery);
      }
      card.append(formattedText(source, key, !keyMode));
      if (!keyMode && (part === 5 || /(?:\bTASK\b|\bEXERCISE\b|\bPRACTICE\b|MISSION|\n\s*1[.)]\s)/i.test(source))) {
        card.append(responseBox(key, part === 5));
      }
      container.append(card);
    }
  }

  const shuffle = values => {
    const items = [...values];
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  };

  function showQuiz(container, pairs) {
    container.replaceChildren();
    if (!Array.isArray(pairs) || !pairs.length) { container.append(element('p','Нет слов для тренировки.')); return; }
    const deck = shuffle(pairs);
    let index = 0;
    let score = 0;
    function next() {
      container.replaceChildren();
      if (index >= deck.length) {
        container.append(element('p', 'Результат: ' + score + ' / ' + deck.length, 'core-result'));
        container.append(button('Повторить', () => showQuiz(container, pairs)));
        return;
      }
      const [term, answer] = deck[index];
      const distractors = shuffle(deck.filter(([name, ru]) => name !== term && ru !== answer));
      const options = shuffle([answer, ...new Set(distractors.map(([, ru]) => ru))].slice(0, 4));
      const actions = element('div', '', 'core-choices');
      const status = element('p');
      status.setAttribute('role', 'status');
      const advance = button('Дальше', () => { index++; next(); });
      advance.disabled = true;
      options.forEach(option => {
        actions.append(button(option, event => {
          if (option === answer) score++;
          status.textContent = option === answer ? 'Верно' : 'Неверно. Повтори слово после завершения теста.';
          for (const child of actions.children) {
            child.disabled = true;
            if (option === answer && child.textContent === answer) child.classList.add('core-correct');
          }
          event.currentTarget.setAttribute('aria-pressed', 'true');
          advance.disabled = false;
          advance.focus();
        }));
      });
      container.append(element('p', (index + 1) + ' / ' + deck.length),
        element('h3', term), actions, status, advance);
    }
    next();
  }


  const workspaceStyle = "\nbody.core-workspace-open{margin:0!important;background:#E7EEE8!important;color:#104536}\nbody.core-workspace-open>header:not(.core-workspace),body.core-workspace-open>.wrap{display:none!important}\n.core-workspace{min-height:100dvh;background:#E7EEE8;color:#104536;font:17px/1.48 system-ui,sans-serif}\n.core-workspace *{box-sizing:border-box}\n.core-workspace .core-bar{position:sticky;top:0;z-index:5;min-height:54px;padding:8px clamp(10px,2vw,24px);background:#FDFCF8;gap:12px}\n.core-workspace .core-bar h2{flex:1;font-size:clamp(18px,2.1vw,25px)}\n.core-workspace .core-layout{display:grid;grid-template-columns: minmax(170px,220px) minmax(0,1fr);gap:14px;max-width:1540px;margin:auto;padding:14px 18px;align-items:start}\n.core-workspace .core-tabs{display:grid;gap:6px;position:sticky;top:68px;border:0;padding:8px;background:#FDFCF8;border-radius:12px;align-content:start}\n.core-workspace button{border:1px solid #CDE1D6;border-radius:8px;background:#FDFCF8;color:#17634D;padding:8px 12px;font:650 15px/1.35 system-ui;cursor:pointer}\n.core-workspace button:hover:not(:disabled){background:#CDE1D6}\n.core-workspace button[aria-pressed=true],.core-workspace .core-primary{background:#17634D;color:#fff;border-color:#17634D}\n.core-workspace button:disabled{opacity:.45;cursor:default}\n.core-workspace button:focus-visible,.core-workspace input:focus-visible,.core-workspace textarea:focus-visible{outline:2px solid #C29B49;outline-offset:2px}\n.core-workspace .core-tabs button{text-align:left}\n.core-workspace .core-content{overflow:visible;min-width:0;padding:0}\n.core-workspace .core-section-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin-bottom:10px}\n.core-workspace .core-section-head h3{margin:0;font-size:clamp(22px,2.8vw,32px);line-height:1.15}\n.core-workspace .core-muted{font-size:14px;color:#49675b}\n.core-workspace .core-material{background:#FDFCF8;border:1px solid #CDE1D6;border-radius:12px;padding:clamp(12px,2vw,24px);margin:0 0 10px}\n.core-workspace .core-source{font:400 clamp(17px,1.45vw,22px)/1.52 system-ui}\n.core-workspace .core-paragraph{margin:0 0 13px}\n.core-workspace .core-line{min-height:0;margin:3px 0}\n.core-workspace .core-task-line{padding:9px 12px;background:#EDF3EE;border-left:3px solid #C29B49;border-radius:6px;margin:6px 0}\n.core-workspace .core-heading-line{font-weight:750;color:#17634D;margin:16px 0 7px;font-size:1.08em}\n.core-workspace .core-gap{background:#fff;min-width:90px}\n.core-workspace .core-paging{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0 14px;flex-wrap:wrap}\n.core-workspace .core-paging span{font-size:14px;color:#49675b}\n.core-workspace .core-card{display:grid;place-items:center;min-height:245px;width:min(760px,100%);margin:12px auto;text-align:center;padding:24px!important;font-size:clamp(24px,3vw,40px)!important;background:#FDFCF8!important;color:#104536!important;border:1px solid #CDE1D6!important}\n.core-workspace .core-card-tools{display:flex;justify-content:center;flex-wrap:wrap;gap:8px}\n.core-workspace .core-choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}\n.core-workspace button.core-correct{background:#d9efdf;color:#174e30}\n.core-workspace .core-keys{margin-top:12px}\n.core-workspace .core-keys>summary{cursor:pointer}\n@media(max-width:750px){.core-workspace .core-layout{display:block;padding:8px}.core-workspace .core-tabs{position:static;display:flex;overflow-x:auto;flex-wrap:nowrap;margin-bottom:10px}.core-workspace .core-tabs button{white-space:nowrap;flex:none}.core-workspace .core-choices{grid-template-columns:1fr}.core-workspace .core-card{min-height:190px}.core-workspace .core-bar{gap:6px}.core-workspace .core-bar h2{font-size:17px}}\n";
  let activeClose = null;
  function showCards(container, pairs) {
    container.replaceChildren();
    if (!Array.isArray(pairs) || !pairs.length) {
      container.append(element('p','Карточки для этой главы пока не подготовлены.')); return;
    }
    let deck = [...pairs], index = 0, flipped = false;
    const count = element('p','','core-muted');
    const card = button('', () => { flipped = !flipped; paint(); }, 'core-card');
    const prev = button('← Назад', () => { index--; flipped=false; paint(); });
    const advance = button('Дальше →', () => { index++; flipped=false; paint(); });
    const audio = button('🔊 Озвучить', () => {
      if (!('speechSynthesis' in window)) { audio.textContent='Озвучка недоступна'; return; }
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(deck[index][0]);
      utterance.lang='en-GB'; utterance.rate=.9;
      const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase()==='en-gb');
      if(voice)utterance.voice=voice;
      speechSynthesis.speak(utterance);
    });
    const flip = button('Перевернуть', () => { flipped=!flipped; paint(); }, 'core-primary');
    const mix = button('Перемешать', () => {deck=shuffle(deck);index=0;flipped=false;paint();});
    const tools = element('div','','core-card-tools');
    tools.append(prev,audio,flip,advance,mix);
    function paint(){
      count.textContent='Карточка '+(index+1)+' / '+deck.length+' · '+(flipped?'Перевод':'English');
      card.textContent=deck[index][flipped?1:0];
      prev.disabled=index===0;advance.disabled=index===deck.length-1;
    }
    container.append(count,card,tools);paint();
  }
  async function open(chapter, requestedPart) {
    if(activeClose)activeClose();
    if(!document.getElementById('core-workspace-style')){
      const style=element('style',workspaceStyle);style.id='core-workspace-style';document.head.append(style);
    }
    const originalScroll=window.scrollY, trigger=document.activeElement;
    const screen=element('main','','core-workspace');
    const bar=element('header','','core-bar');
    const heading=element('h2','TOPIC CORE');
    const back=button('← Программа',close);
    const tabs=element('nav','','core-tabs');tabs.setAttribute('aria-label','Разделы темы');
    const content=element('section','','core-content');content.setAttribute('aria-live','polite');
    const layout=element('div','','core-layout');layout.append(tabs,content);
    bar.append(back,heading);screen.append(bar,layout);
    function close(){
      if(!screen.isConnected)return;
      if('speechSynthesis' in window)speechSynthesis.cancel();
      screen.remove();document.body.classList.remove('core-workspace-open');
      document.removeEventListener('keydown',onKey);
      activeClose=null;window.scrollTo(0,originalScroll);
      if(trigger&&trigger.isConnected)trigger.focus({preventScroll:true});
    }
    function onKey(e){if(e.key==='Escape')close();}
    activeClose=close;document.addEventListener('keydown',onKey);
    document.body.append(screen);document.body.classList.add('core-workspace-open');window.scrollTo(0,0);
    content.append(element('p','Загружаю материалы…'));
    back.focus({preventScroll:true});
    try {
      const data=await loadChapter(chapter);
      if(!screen.isConnected)return;
      heading.textContent=data.title+' · TOPIC CORE';
      const pairs=window.CORE_VOCAB?.[chapter]||[];
      const sections=partLabels.map((label,part)=>[label,part]).filter(([,part])=>data.sections[part]?.length&&part!==7);
      if(pairs.length)sections.splice(Math.min(2,sections.length),0,['Карточки Quizlet',10],['Тест по лексике',8]);
      if(data.sections[7]?.length)sections.push(['Ключи · учителю',7]);
      if(data.notes?.length)sections.push(['От автора · учителю',9]);
      const pageState=new Map();
      function render(part){
        if('speechSynthesis' in window)speechSynthesis.cancel();
        for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(Number(tab.dataset.part)===part));
        content.replaceChildren();window.scrollTo(0,0);
        const title=element('div','','core-section-head');
        title.append(element('h3',sections.find(([,p])=>p===part)?.[0]||'Материалы'),element('span','Teacher · '+data.title,'core-muted'));
        content.append(title);
        if(part===8||part===10){
          const activity=element('div','','core-material');content.append(activity);
          if(part===8)showQuiz(activity,pairs);else showCards(activity,pairs);
          return;
        }
        const items=part===9?data.notes:data.sections[part];
        if(!items?.length){content.append(element('p','В этом разделе нет материалов.'));return;}
        const page=Math.min(pageState.get(part)||0,items.length-1);
        function go(n){pageState.set(part,n);render(part);}
        const paging=()=>{const nav=element('div','','core-paging');
          const previous=button('← Предыдущая',()=>go(page-1));
          const next=button('Следующая →',()=>go(page+1),'core-primary');
          previous.disabled=page===0;next.disabled=page===items.length-1;
          nav.append(previous,element('span','Материал '+(page+1)+' / '+items.length),next);return nav;};
        if(items.length>1)content.append(paging());
        addMaterial(content,[items[page]],chapter,part,part===7||part===9);
        if(items.length>1)content.append(paging());
        if(part<7&&data.sections[7]?.length){
          const keys=element('details','','core-material core-keys');
          keys.append(element('summary','Ключи и ответы · для преподавателя'));
          keys.addEventListener('toggle',()=>{if(keys.open&&keys.children.length===1)keys.append(button('Открыть раздел ключей',()=>render(7)));});
          content.append(keys);
        }
      }
      for(const [label,part] of sections){const tab=button(label,()=>render(part));tab.dataset.part=part;tabs.append(tab);}
      if(sections.length)render(sections.some(([,part])=>part===requestedPart)?requestedPart:sections[0][1]);
      else content.replaceChildren(element('p','Нет доступных материалов.'));
    }catch(error){
      if(!screen.isConnected)return;
      content.replaceChildren(element('p','Не удалось загрузить материалы темы.'),button('Повторить',()=>{close();open(chapter,requestedPart);}));
    }
  }
  window.openArinaTopicCore = open;
})();