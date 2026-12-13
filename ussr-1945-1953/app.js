'use strict';

const $ = id => document.getElementById(id);
const main = $('main');
const config = typeof periodConfig === 'undefined' ? {
  key: 'historyAtlas1945-1953',
  scheme: 'scheme.webp',
  schemeSize: [1750, 1238],
  schemeAlt: 'Исходная схема СССР в 1945–1953 гг.',
} : periodConfig;
const asset = file => (config.assets || 'assets/') + file;
const letters = 'АБВГ';
const key = config.key;
let selectedGroup = '';
let activeTopic = null;
let studied = new Set();

try {
  const saved = localStorage.getItem(key);
  studied = new Set(JSON.parse(saved || '[]'));
  if (!localStorage.getItem(key + '-merged') && config.progressSources) {
    for (const source of config.progressSources) {
      for (const id of JSON.parse(localStorage.getItem(source.key) || '[]')) studied.add(id + source.offset);
    }
    localStorage.setItem(key, JSON.stringify([...studied]));
    localStorage.setItem(key + '-merged', '1');
  }
} catch {
  // The atlas remains usable when browser storage is unavailable.
}

const index = new Map(topics.map(topic => [topic[0], topic]));
const reference = typeof periodReference === 'undefined' ? null : periodReference;
const sections = {
  scheme: [config.scheme ? 'Исходная схема' : 'Схема периода', renderScheme],
  chapters: ['Большие темы', renderChapters],
  dates: ['Хронология', () => renderReference('Хронология', ['Дата', 'Событие'], dates)],
  people: ['Персоналии', () => renderReference('Персоналии', ['Имя', 'Роль в событиях'], people)],
  terms: ['Словарь', () => renderReference('Словарь', ['Термин', 'Значение'], terms)],
  ...(reference ? {
    tables: ['Обобщающие таблицы', () => { main.innerHTML = '<h2>Обобщающие таблицы</h2>' + reference.tables(); }],
    documents: ['Документы', () => { main.innerHTML = '<h2>Документы</h2>' + reference.documentCards(); }]
  } : {}),
  maps: ['Карты', () => renderMaterials('Исторические карты', 'maps')],
  gallery: ['Визуальный архив', () => renderMaterials('Визуальный архив', 'gallery')],
  practice: ['Задания ЕГЭ', renderPractice],
};

function show(section) {
  for (const button of $('nav').querySelectorAll('button')) {
    const active = button.dataset.section === section;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', active);
  }
  sections[section][1]();
}

function topicButton(topic) {
  const [id, group, date, title] = topic;
  return `<button data-topic="${id}" style="--tone:${groups[group][1]}"><strong>${id}. ${title}</strong><small>${date}</small></button>`;
}

function renderScheme() {
  const buttons = Object.entries(groups).map(([id, [label, tone]]) =>
    `<button data-group="${id}" style="--tone:${tone}" aria-pressed="${selectedGroup === id}" class="${selectedGroup === id ? 'active' : ''}">${label}</button>`
  ).join('');
  const visible = topics.filter(topic => !selectedGroup || topic[1] === selectedGroup);
  const points = visible.filter(topic => topic[4] != null).map(([id, group, , title, x, y, , , marker = id]) => {
    const left = 100 * x / config.schemeSize[0];
    const top = 100 * y / config.schemeSize[1];
    return `<button class="hot ${studied.has(id) ? 'done' : ''}" data-topic="${id}" title="${title}" aria-label="${marker}. ${title}" style="left:${left}%;top:${top}%;--tone:${groups[group][1]}">${marker}</button>`;
  }).join('');
  const scheme = config.scheme
    ? `<div class="scroll"><div class="scheme"><img src="${asset(config.scheme)}" alt="${config.schemeAlt}"><span>${points}</span></div></div>`
    : '';
  const instructions = config.scheme
    ? 'Откройте отмеченный пункт на схеме или тему в списке. '
    : 'Выберите направление или откройте тему из списка.';
  const hint = `<p class="muted">${instructions}${config.schemeNote ? ' ' + config.schemeNote : ''}</p>`;
  const decorated = reference && config.scheme;
  main.innerHTML = `${decorated ? '' : '<h2>' + sections.scheme[0] + '</h2>' + hint}
    <div class="legend"><button data-group="" aria-pressed="${!selectedGroup}" class="${selectedGroup ? '' : 'active'}">Все темы</button>${buttons}</div>
    ${scheme}
    ${decorated ? '<h2 id="period-scheme-topics">Список тем</h2>' + hint : ''}
    <div class="links"><strong id="progress">Изучено ${studied.size} из ${topics.length}</strong></div>
    ${config.scheme ? `<div class="topic-list">${visible.map(topicButton).join('')}</div>` :
      Object.entries(groups).filter(([id]) => !selectedGroup || selectedGroup === id).map(([id, [label]]) =>
        `<section class="chapter"><h3>${label}</h3><div class="topic-list">${visible.filter(topic => topic[1] === id).map(topicButton).join('')}</div></section>`
      ).join('')}`;
  if (decorated) reference.decorateScheme(main);
}

function renderChapters() {
  main.innerHTML = '<h2>Большие темы</h2>' + chapters.map(([title, guide, ids], i) => {
    if (!reference) {
      return `<section class="chapter"><h3>${title}</h3><p>${guide}</p><div class="topic-list">${ids.map(id => topicButton(index.get(id))).join('')}</div></section>`;
    }
    const parts = chapterAnalysis[i];
    const events = ids.map(id => {
      const [, , date, name, , , description] = index.get(id);
      return `<li><strong>${date} · ${name}</strong><p>${description}</p></li>`;
    }).join('');
    return `<details class="chapter"${i === 0 ? ' open' : ''}><summary><strong>${title}</strong></summary>
      <p>${guide}</p><h4>Причины и предпосылки</h4><p>${parts[0]}</p>
      <h4>Ход событий</h4><ol>${events}</ol>
      <h4>Последствия</h4><p>${parts[1]}</p>
      ${reference.tables(ids)}
      <div class="topic-list">${ids.map(id => topicButton(index.get(id))).join('')}</div></details>`;
  }).join('');
}

function renderReference(title, headings, rows) {
  const body = rows.map(([first, second, id]) => `<tr><td>${first}</td><td>${id ?
    `<button class="text-link" data-topic="${id}">${second}</button>` : second}</td></tr>`).join('');
  main.innerHTML = `<h2>${title}</h2><table><thead><tr>${headings.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>`;
}

function materialFigure(material, forExercise = false) {
  const [, title, file, , attribution] = material;
  const alt = forExercise ? 'Иллюстрация к заданию' : title;
  return `<figure><button data-image="${file}" ${forExercise ? 'data-exercise="true"' : ''} aria-label="Увеличить изображение"><img src="${asset(file)}" alt="${alt}"></button><figcaption>${attribution}</figcaption></figure>`;
}

function renderMaterials(title, kind) {
  const entries = materials.filter(material => material[0] === kind);
  main.innerHTML = `<h2>${title}</h2><div class="figure-grid">${entries.map(m =>
    `<figure><h3>${m[1]}</h3><button data-image="${m[2]}" aria-label="Увеличить изображение"><img src="${asset(m[2])}" alt="${m[1]}"></button>
    <figcaption>${m[3]} <a href="${m[5]}" target="_blank" rel="noopener">${m[4]}</a></figcaption></figure>`
  ).join('')}</div>`;
}

function openTopic(id) {
  activeTopic = id;
  const [, group, date, title, , , description, takeaway] = index.get(id);
  const images = materials.filter(material => material[6] === id);
  const position = topics.findIndex(topic => topic[0] === id);
  const previous = topics[position - 1];
  const next = topics[position + 1];
  $('detail').innerHTML = `<p class="muted">Пункт ${id} · ${groups[group][0]}</p><h2>${title}</h2>
    <p><strong>${date}</strong></p><p>${description}</p><p>${takeaway}</p>
    ${images.map(image => materialFigure(image)).join('')}
    ${reference ? reference.tables([id]) + reference.documentCards([id]) : ''}
    <div class="actions">${questions.some(question => question.topics.includes(id)) ? `<button data-practice="${id}">Задания по теме</button>` : ''}<button data-study aria-pressed="${studied.has(id)}">${studied.has(id) ? '✓ Изучено' : 'Отметить как изученное'}</button>
    <button data-topic="${previous?.[0] ?? ''}" ${previous ? '' : 'disabled'}>← Предыдущая тема</button>
    <button data-topic="${next?.[0] ?? ''}" ${next ? '' : 'disabled'}>Следующая тема →</button></div>`;
  if (!$('topic').open) $('topic').showModal();
  $('topic').scrollTop = 0;
}

function openImage(file, exercise) {
  const [, title, , , attribution, link] = materials.find(material => material[2] === file);
  const caption = exercise ? attribution : `<a href="${link}" target="_blank" rel="noopener">${attribution}</a>`;
  $('image-detail').innerHTML = `<img src="${asset(file)}" alt="${exercise ? 'Иллюстрация к заданию' : title}"><p class="muted">${caption}</p>`;
  $('viewer').showModal();
}

function optionList(items, lettered = false) {
  return `<ol${lettered ? ' class="lettered"' : ''}>${items.map((item, i) => lettered ? `<li>${letters[i]}) ${item}</li>` : `<li>${item}</li>`).join('')}</ol>`;
}

function renderPractice(topicId = null) {
  const title = '<h2>Задания ЕГЭ по истории</h2><p>Формат ЕГЭ 2027 года</p>';
  if (!questions.length) {
    main.innerHTML = title + '<p>Подбор заданий для этого периода отложен.</p>';
    return;
  }
  let previousSource = null;
  const taskList = questions.map((question, i) => {
    if (topicId && !question.topics.includes(topicId)) return '';
    const n = i + 1;
    const showSource = question.source && (!question.sourceGroup || previousSource !== question.sourceGroup);
    previousSource = question.sourceGroup;
    const source = question.atlas
      ? 'Тематическое задание атласа в формате ЕГЭ 2027.'
      : `Артасов, 2027. Вариант ${question.variant}, № ${question.number}${question.page ? `, с. ${question.page}` : ''}${question.keyPage ? `, ответы: с. ${question.keyPage}` : ''}.`;
    const field = question.long
      ? `<textarea id="answer-${n}" rows="4"></textarea>`
      : `<input id="answer-${n}" type="text" autocomplete="off" ${question.options ? 'inputmode="numeric"' : ''}>`;
    const table = question.table
      ? `<table><thead><tr><th>Географический объект</th><th>Событие</th><th>Время</th></tr></thead><tbody>${question.table.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table>`
      : '';
    const options = question.left
      ? `<div class="matching"><div><h3>Первый столбец</h3>${optionList(question.left, true)}</div><div><h3>Второй столбец</h3>${optionList(question.options)}</div></div>`
      : question.options ? optionList(question.options) : '';
    return `<article class="question"><h3>${question.variant ? `Вариант ${question.variant}, ` : ''}№ ${question.number} · ${question.type}</h3>
      ${showSource ? `<blockquote>${question.source.split('\n\n').map(paragraph => `<p>${paragraph}</p>`).join('')}</blockquote>` : ''}
      <p>${question.prompt}</p>${table}${options}
      <details class="task-source"><summary>Источник для преподавателя</summary><p>${source}</p></details>
      ${question.material ? materialFigure(materials.find(m => m[2] === question.material), true) : ''}
      <form data-question="${i}"><label for="answer-${n}">Ответ</label>${field}
      <div class="actions">${question.long ? '' : '<button type="submit" class="primary">Проверить ответ</button>'}
        <button type="button" data-reveal>${question.long ? 'Правильный ответ и критерии' : 'Правильный ответ'}</button><button type="reset">Очистить</button></div>
      <div class="result" aria-live="polite"></div></form></article>`;
  }).join('');
  const choices = topics.map(([id, , , name]) =>
    `<option value="${id}" ${id === topicId ? 'selected' : ''}>${name}</option>`).join('');
  main.innerHTML = `<div id="practice-title">${title}
    <label class="practice-filter">Тема <select id="practice-topic"><option value="">Все темы</option>${choices}</select></label>
    ${taskList ? '<button class="print-control" data-print>Печать A4</button>' : '<p>В подборке нет подтверждённых заданий по этой теме.</p>'}
    </div>${taskList}`;
  $('practice-topic').onchange = event => renderPractice(Number(event.target.value) || null);
}

function normalize(text) {
  return text.toLowerCase().replace(/ё/g, 'е').replace(/[^а-я0-9]/g, '');
}

function showAnswer(form, check = false) {
  const question = questions[Number(form.dataset.question)];
  const result = form.querySelector('.result');
  const input = form.querySelector('input, textarea');
  let status = question.long ? 'Пример ответа' : 'Правильный ответ';
  if (check) {
    if (!input.value.trim()) {
      result.textContent = 'Сначала введите ответ.';
      input.focus();
      return;
    }
    const candidate = normalize(input.value);
    const correct = [question.answer, ...(question.aliases || [])].some(answer => {
      const expected = normalize(answer);
      return question.unordered
        ? [...candidate].sort().join('') === expected
        : candidate === expected;
    });
    result.textContent = correct ? 'Верно.' : 'Проверьте ответ.';
    return;
  }
  result.textContent = `${status}. ${question.answer}${question.explain ? ` ${question.explain}` : ''}`;
}

$('nav').innerHTML = Object.entries(sections).map(([id, [label]]) =>
  `<button data-section="${id}">${label}</button>`
).join('');

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { section, topic, group, image, exercise, study, reveal, print, practice } = button.dataset;
  if (section) show(section);
  if (practice) {
    $('topic').close();
    show('practice');
    renderPractice(Number(practice));
    $('practice-topic').focus();
  }
  if (topic) openTopic(Number(topic));
  if (group !== undefined) {
    selectedGroup = group;
    renderScheme();
    main.querySelector(`[data-group="${group}"]`).focus();
  }
  if (image) openImage(image, exercise === 'true');
  if (study !== undefined) {
    if (studied.has(activeTopic)) studied.delete(activeTopic);
    else studied.add(activeTopic);
    const done = studied.has(activeTopic);
    try { localStorage.setItem(key, JSON.stringify([...studied])); } catch {}
    button.setAttribute('aria-pressed', done);
    button.textContent = done ? '✓ Изучено' : 'Отметить как изученное';
    if ($('progress')) {
      $('progress').textContent = `Изучено ${studied.size} из ${topics.length}`;
      main.querySelector(`.hot[data-topic="${activeTopic}"]`)?.classList.toggle('done', done);
    }
  }
  if (reveal !== undefined) showAnswer(button.form);
  if (print !== undefined) window.print();
});

main.addEventListener('submit', event => {
  const form = event.target;
  if (!form.matches('[data-question]')) return;
  event.preventDefault();
  showAnswer(form, true);
});

main.addEventListener('reset', event => {
  event.target.querySelector('.result').textContent = '';
});

show('scheme');
