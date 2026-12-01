const task8Pages = [8, 17, 27, 37, 46, 56, 64, 74, 83, 92, 102, 112, 121, 130, 139,
  148, 158, 167, 176, 186, 196, 205, 214, 223, 233, 243, 252, 262, 271, 280];
const task8Answers = [
  'Рокоссовский', 'сорок втором', 'Шпагин', 'Ленинград / Ленинграда', 'сорок пятом',
  'Сталинградская', 'Яковлев', 'сорок первом', 'сорок четвёртом', 'лётчик / военный лётчик',
  'сорок третьем', 'сорок пятом', 'сорок четвёртом', 'сорок третьем', 'сорок четвёртого',
  'сорок втором', 'август', 'сорок пятом', 'зима', 'сорок четвёртом',
  'сорок третьем', 'Ватутин', 'Жуков', 'Багратион', 'сорок втором',
  'сорок пятом', 'Югославия', 'май', 'апрель', 'сорок третьего'
];
let task8Variant = 1;
let examMode = '8';
const task8Storage = 'ussr3945-artasov-task8-v1';

function getTask8Progress() {
  try {
    return JSON.parse(localStorage.getItem(task8Storage)) || {};
  } catch {
    return {};
  }
}

function normalizeTask8(value) {
  return value.toLowerCase().replace(/ё/g, 'е').replace(/[^а-я0-9]/g, '');
}

function renderExam(root) {
  root.innerHTML = '<div class="ege-nav" role="group" aria-label="Тип задания ЕГЭ">' +
    ['8', '17'].map(number => '<button data-exam="' + number + '" aria-pressed="' +
      (examMode === number) + '" class="' + (examMode === number ? 'active' : '') + '">№ ' +
      number + (number === '8' ? ' · Изображения' : ' · Письменные источники') + '</button>').join('') +
    '</div><div id="examContent"></div>';
  root.querySelectorAll('[data-exam]').forEach(button => button.onclick = () => {
    examMode = button.dataset.exam;
    renderExam(root);
    root.querySelector('[aria-pressed="true"]').focus();
  });
  const content = root.querySelector('#examContent');
  if (examMode === '8') renderTask8(content);
  else artRender(content);
}

function renderTask8(root) {
  const variant = task8Variant;
  const page = task8Pages[variant - 1];
  const expected = task8Answers[variant - 1];
  const progress = getTask8Progress();
  const saved = progress[variant];
  const image = 'assets/task8/variant-' + variant + '.webp';
  const file = page <= 200 ? '1CVuMX4XWvIarls1vVWk4JE_zinray3pk' : '1g4mNBVYwQsIPrWEmogxN0M1zuzprJvcj';
  const source = 'https://drive.google.com/file/d/' + file + '/view#page=' + (page <= 200 ? page : page - 200);
  root.innerHTML = '<div class="ege-intro"><h2>Задания ЕГЭ</h2>' +
    '<p>Артасов, 2026 · Задание № 8 · Великая Отечественная война</p>' +
    '<p id="task8Progress" class="muted"></p><div class="ege-nav" role="group" aria-label="Выберите вариант">' +
    task8Pages.map((_, i) => '<button data-task8-variant="' + (i + 1) + '" aria-pressed="' +
      (variant === i + 1) + '" class="' + (variant === i + 1 ? 'active ' : '') +
      (progress[i + 1]?.correct ? 'completed' : '') + '" aria-label="Вариант ' + (i + 1) + '">' +
      (i + 1) + '</button>').join('') + '</div></div>' +
    '<section class="ege-task"><small>Задание № 8 · Вариант ' + variant + ' из 30 · 1 балл</small>' +
    '<figure style="margin:14px 0"><a href="' + image + '" target="_blank" rel="noopener">' +
    '<img class="source-img" style="max-width:min(100%,760px)" src="' + image +
    '" alt="Изображение и условие задания № 8, вариант ' + variant + '"></a></figure>' +
    '<form id="task8Form"><label for="task8Answer">Краткий ответ</label> ' +
    '<input id="task8Answer" autocomplete="off" value="' + esc(saved?.answer || '') + '">' +
    '<div class="actions"><button type="submit">Проверить ответ</button>' +
    '<button type="button" id="task8Reveal" aria-expanded="false">Показать ответ</button></div>' +
    '<p id="task8Result" role="status">' + (saved ? (saved.correct ? 'Верно.' : 'Проверьте ответ.') : '') + '</p>' +
    '<p id="task8Key" class="ege-key" hidden>Ответ: ' + esc(expected) + '</p></form>' +
    '<p class="muted"><a href="' + source + '" target="_blank" rel="noopener">Страница ' + page +
    ' полного PDF сборника</a></p></section>';
  function updateProgress() {
    root.querySelector('#task8Progress').textContent = 'Решено верно: ' +
      Object.values(progress).filter(item => item.correct).length + ' из 30.';
  }
  updateProgress();
  root.querySelectorAll('[data-task8-variant]').forEach(button => button.onclick = () => {
    task8Variant = Number(button.dataset.task8Variant);
    renderTask8(root);
    root.querySelector('[data-task8-variant][aria-pressed="true"]').focus();
  });
  root.querySelector('#task8Form').onsubmit = event => {
    event.preventDefault();
    const answer = root.querySelector('#task8Answer').value.trim();
    const result = root.querySelector('#task8Result');
    if (!normalizeTask8(answer)) {
      result.textContent = 'Введите ответ.';
      return;
    }
    const correct = expected.split('/').some(value => normalizeTask8(value) === normalizeTask8(answer));
    progress[variant] = {answer, correct};
    try { localStorage.setItem(task8Storage, JSON.stringify(progress)); } catch {}
    result.textContent = correct ? 'Верно.' : 'Проверьте ответ.';
    root.querySelector('[data-task8-variant][aria-pressed="true"]').classList.toggle('completed', correct);
    updateProgress();
  };
  root.querySelector('#task8Reveal').onclick = event => {
    const key = root.querySelector('#task8Key');
    key.hidden = !key.hidden;
    event.currentTarget.setAttribute('aria-expanded', String(!key.hidden));
    event.currentTarget.textContent = key.hidden ? 'Показать ответ' : 'Скрыть ответ';
  };
}
