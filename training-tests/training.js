const params = new URLSearchParams(location.search);
const variant = params.get('variant') === '952' ? '952' : '951';
const storageKey = 'atlas-training-' + variant;
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
const form = document.querySelector('#test');
const summary = document.querySelector('#summary');
const viewer = document.querySelector('#source');
const enlarged = document.querySelector('#enlarged');
const buttons = document.querySelectorAll('[data-variant]');
for (const tab of buttons) {
  if (tab.dataset.variant === variant) tab.setAttribute('aria-current', 'page');
}

function answerField(n) {
  const numeric = [1, 2, 3, 4, 5, 6, 7, 12].includes(n);
  const label = '<label for="answer-' + n + '">Ответ на № ' + n + '</label>';
  const attrs = 'name="' + n + '" id="answer-' + n + '" autocomplete="off"';
  const field = n <= 12
    ? '<input type="text" ' + attrs + (numeric ? ' inputmode="numeric"' : '') + '>'
    : '<textarea ' + attrs + ' rows="4"></textarea>';
  const button = '<button type="button" data-check="' + n + '">' +
    (n <= 12 ? 'Проверить' : 'Сверить с образцом') + '</button>';
  return '<div class="answer">' + label + field + button +
    '<p role="status" id="result-' + n + '" hidden></p></div>';
}

document.querySelector('#tasks').innerHTML = variants[variant].map(({numbers, images}) => {
  const first = numbers[0];
  const last = numbers.at(-1);
  const range = first === last ? '№ ' + first : '№ ' + first + '–' + last;
  const heading = first === 1 ? '<h2>Часть 1</h2>' : first === 13 ? '<h2>Часть 2</h2>' : '';
  return heading + '<section class="task-group"><h3>' + range + '</h3><div class="conditions">' +
    images.map((image, i) => '<button type="button" data-image="' + image + '" aria-label="Увеличить условия ' +
      range + ', лист ' + (i + 1) + '"><img alt="Условия ' + range + ', лист ' + (i + 1) +
      '" loading="lazy" src="assets/' + image + '"></button>').join('') +
    '</div><div class="answers">' + numbers.map(answerField).join('') + '</div></section>';
}).join('');

for (const input of form.querySelectorAll('input, textarea')) {
  input.value = typeof saved[input.name] === 'string' ? saved[input.name] : '';
}

function normalize(value, unordered) {
  const cleaned = value.normalize('NFKC').toLowerCase().replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N}]/gu, '');
  return unordered ? [...cleaned].sort().join('') : cleaned;
}

function checkAnswer(n) {
  const input = form.elements.namedItem(String(n));
  const result = document.querySelector('#result-' + n);
  const key = answerKeys[variant][n - 1];
  result.hidden = false;
  delete result.dataset.state;
  if (n > 12) {
    result.textContent = 'Образец для самопроверки. ' + key;
    return 'review';
  }
  if (!input.value.trim()) {
    result.textContent = 'Введите ответ.';
    return 'empty';
  }
  const expected = Array.isArray(key) ? key : [key];
  const unordered = n === 6 || n === 12;
  const actual = normalize(input.value, unordered);
  const correct = expected.some(answer => normalize(answer, unordered) === actual);
  result.dataset.state = correct ? 'correct' : 'incorrect';
  result.textContent = correct ? 'Верно.' : 'Проверьте ответ. Ключ — ' + expected[0] + '.';
  return result.dataset.state;
}

form.addEventListener('input', ({target}) => {
  saved[target.name] = target.value;
  try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch {}
  document.querySelector('#result-' + target.name).hidden = true;
  summary.textContent = '';
});

form.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.check) checkAnswer(Number(button.dataset.check));
  if (button.dataset.image) {
    enlarged.src = 'assets/' + button.dataset.image;
    enlarged.alt = button.querySelector('img').alt;
    viewer.showModal();
    viewer.querySelector('div').scrollTo(0, 0);
  }
});

form.addEventListener('submit', event => {
  event.preventDefault();
  if (document.activeElement?.matches('input')) {
    checkAnswer(Number(document.activeElement.name));
    return;
  }
  const results = Array.from({length: 12}, (_, i) => checkAnswer(i + 1));
  summary.textContent = 'Верно: ' + results.filter(x => x === 'correct').length +
    ' из 12. Без ответа: ' + results.filter(x => x === 'empty').length + '.';
});
