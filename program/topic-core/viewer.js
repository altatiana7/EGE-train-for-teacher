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
          status.textContent = option === answer ? 'Верно' : 'Верный перевод: ' + answer;
          for (const child of actions.children) {
            child.disabled = true;
            if (child.textContent === answer) child.classList.add('core-correct');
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

  async function open(chapter, requestedPart) {
    const dialog = element('dialog', '', 'core-dialog');
    const bar = element('header', '', 'core-bar');
    const heading = element('h2', 'TOPIC CORE');
    heading.id = 'core-dialog-title';
    dialog.setAttribute('aria-labelledby', heading.id);
    bar.append(button('← Программа', () => dialog.close()), heading);
    const tabs = element('nav', '', 'core-tabs');
    tabs.setAttribute('aria-label', 'Разделы темы');
    const content = element('div', '', 'core-content');
    content.append(element('p', 'Загружаю материалы…'));
    dialog.append(bar, tabs, content);
    dialog.addEventListener('close', () => dialog.remove(), {once: true});
    document.body.append(dialog);
    dialog.showModal();
    try {
      const data = await loadChapter(chapter);
      if (!dialog.open) return;
      heading.textContent = data.title;
      function render(part) {
        for (const tab of tabs.children) {
          tab.setAttribute('aria-pressed', String(Number(tab.dataset.part) === part));
        }
        content.replaceChildren();
        content.scrollTop = 0;
        if (part === 8) { showQuiz(content, window.CORE_VOCAB[chapter]); return; }
        addMaterial(content, part === 9 ? data.notes : data.sections[part], chapter, part, part === 7 || part === 9);
        if (part < 7 && data.sections[7].length) {
          const keys = element('details', '', 'core-material core-keys');
          keys.append(element('summary', 'Открыть ключи главы'));
          keys.addEventListener('toggle', () => {
            if (keys.open && keys.children.length === 1) addMaterial(keys, data.sections[7], chapter, 7, true);
          });
          content.append(keys);
        }
      }
      const sections = partLabels.map((label, part) => [label, part])
        .filter(([, part]) => data.sections[part].length);
      sections.push(['Тренировка лексики', 8]);
      if (data.notes.length) sections.push(['От автора', 9]);
      for (const [label, part] of sections) {
        const tab = button(label, () => render(part));
        tab.dataset.part = part;
        tabs.append(tab);
      }
      render(sections.some(([, part]) => part === requestedPart) ? requestedPart : 0);
    } catch {
      content.replaceChildren(element('p', 'Не удалось загрузить материалы темы.'));
      content.append(button('Повторить', () => { dialog.close(); open(chapter, requestedPart); }));
    }
  }
  window.openArinaTopicCore = open;
})();
