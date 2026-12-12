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
    ? '<input type="text" ' + attrs + ' placeholder="Введите ответ"' + (numeric ? ' inputmode="numeric"' : '') + '>'
    : '<textarea ' + attrs + ' rows="4" placeholder="Запишите развёрнутый ответ"></textarea>';
  const check = n <= 12 ? '<button type="button" data-check="' + n + '">Проверить ответ</button>' : '';
  const show = '<button type="button" data-show="' + n + '">' +
    (n <= 12 ? 'Правильный ответ' : 'Правильный ответ и критерии') + '</button>';
  const reset = '<button type="button" data-clear="' + n + '">Очистить</button>';
  return '<div class="answer">' + label + field + '<div class="answer-actions">' +
    check + show + reset + '</div><div role="status" id="result-' + n + '" class="answer-result" hidden></div>';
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
  if (!input.value.trim()) {
    result.textContent = 'Введите ответ.';
    return 'empty';
  }
  const expected = Array.isArray(key) ? key : [key];
  const unordered = n === 6 || n === 12;
  const actual = normalize(input.value, unordered);
  const correct = expected.some(answer => normalize(answer, unordered) === actual);
  result.dataset.state = correct ? 'correct' : 'incorrect';
  result.textContent = correct ? 'Верно.' : 'Проверьте ответ.';
  return result.dataset.state;
}

const reviewCriteria = {
  13: 'Сверьте все три запрошенных элемента. Имена и даты должны соответствовать условию.',
  14: 'Проверьте, что ответы на все три вопроса основаны на данном отрывке и содержат нужные сведения.',
  15: 'Проверьте оба элемента ответа. Каждый должен соответствовать указанному периоду и событию.',
  16: 'Сверьте ответ и обоснование. Обоснование должно опираться на конкретную деталь изображения.',
  17: 'Сверьте номер изображения и второй элемент ответа, который требуется в условии.',
  18: 'Сверьте год, имя военачальника и объяснение из отрывка.',
  19: 'Сверьте пункты а, б и в. В каждом нужна конкретная причина или предпосылка, указанная в задании.',
  20: 'Ответьте на оба вопроса. В каждом ответе нужна конкретная историческая связь или факт.',
  21: 'Проверьте тезис и два самостоятельных обоснования. В каждом используйте факты, требуемые в условии.',
  22: 'Проверьте, что каждый из двух аргументов подтверждает тезис и опирается на свои исторические факты.'
};

function showAnswer(n) {
  const result = document.querySelector('#result-' + n);
  const key = answerKeys[variant][n - 1];
  delete result.dataset.state;
  const heading = document.createElement('strong');
  heading.textContent = n <= 12 ? 'Правильный ответ' : 'Образец ответа';
  const content = document.createElement('p');
  content.textContent = Array.isArray(key) ? key[0] : key;
  result.replaceChildren(heading, content);
  if (n > 12) {
    const criteria = document.createElement('strong');
    criteria.textContent = 'Критерии для самопроверки';
    const guide = document.createElement('p');
    guide.textContent = reviewCriteria[n];
    result.append(criteria, guide);
  }
  result.hidden = false;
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
  if (button.dataset.show) showAnswer(Number(button.dataset.show));
  if (button.dataset.clear) {
    const input = form.elements.namedItem(button.dataset.clear);
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  }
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
