const civilWarMapSets = [
  {
    image: '257987.webp',
    source: 62430,
    credit: 'СтатГрад, 1 апреля 2026 г., ИС2510501',
    keywords: 'Гражданская война Деникин поход на Москву',
    questions: [
      ['Какую войну изображает схема?', ['Гражданская война', 'Гражданская']],
      ['Назовите командующего войсками, чьи действия в легенде отмечены цифрой 1.', ['Деникин']],
      ['В сентябре белые начали общее наступление. Продвигаясь от Белгорода на север, они заняли ______ и продолжили движение на Орёл. Восстановите название города по карте.', ['Курск']],
      ['Выберите верные утверждения о карте.', ['234'], [
        'Показанные боевые действия относятся к 1920 г.',
        'Цифрой 2 отмечен Киев.',
        'Город под цифрой 3 был столицей Советской Украины.',
        'На схеме показаны боевые действия в районе Севска.',
        'Отмеченная в легенде «Вольная территория» относится к восстанию Антонова.',
        'В состав обозначенной «Вольной территории» входил Елизаветград.'
      ]]
    ]
  },
  {
    image: '7037.webp',
    source: 2568,
    credit: 'Решу ЕГЭ',
    keywords: 'Гражданская война Врангель Крым советско-польская война',
    questions: [
      ['Определите, события какой войны показаны на схеме.', ['Гражданская война', 'Гражданская']],
      ['Назовите белого генерала, руководившего боевыми действиями против Советской России на юге.', ['Врангель']],
      ['В ноябре, после наступления Красной армии в Крыму, войска белых и беженцы покинули полуостров на судах и направились к турецким берегам. Через какое море проходил этот путь? Найдите его по карте.', ['Чёрное', 'Чёрное море']],
      ['Выберите верные утверждения о событиях на схеме.', ['136'], [
        'Схема относится к заключительному этапу Гражданской войны в европейской части России.',
        'Государства Антанты поддерживали Красную армию.',
        'К показанному периоду относится форсирование Сиваша.',
        'Противником Красной армии на западном направлении были войска Юденича.',
        'Показанная война завершилась Брестским миром.',
        'Красными войсками на юге командовал Фрунзе.'
      ]]
    ]
  },
  {
    image: '22629.webp',
    source: 8734,
    credit: 'Решу ЕГЭ',
    keywords: 'Гражданская война Крым Перекоп Перекопско-Чонгарская операция Фрунзе',
    questions: [
      ['Кто командовал Южным фронтом Красной армии в показанной операции? Укажите фамилию.', ['Фрунзе', 'Михаил Фрунзе']],
      ['Как называются укрепления под цифрой 1 на схеме?', ['Перекоп', 'Перекопские укрепления']],
      ['Когда Красная армия заняла Крым, белые части и гражданские беженцы эвакуировались к берегам Турции. По карте определите, через какое море они прошли.', ['Чёрное', 'Чёрное море']],
      ['Выберите верные утверждения о показанной операции.', ['234'], [
        'Операция проходила в 1919 г.',
        'В этом же году шла советско-польская война.',
        'Операция стала последним крупным сражением Гражданской войны в европейской части России.',
        'После поражения белые эвакуировались в Константинополь и другие иностранные порты Чёрного моря.',
        'Командующего белыми захватили и казнили.',
        'В год операции был образован СССР.'
      ]]
    ]
  },
  {
    image: '8753.webp',
    source: 3933,
    credit: 'Решу ЕГЭ, карта из варианта ЕГЭ 2013 г.',
    keywords: 'Гражданская война поход Деникина на Москву',
    questions: [
      ['Кто возглавлял белые войска, дошедшие до линии, отмеченной цифрой 2? Укажите фамилию.', ['Деникин']],
      ['Восстановите пропуск: «Показанные на схеме события произошли в тысяча девятьсот ______ году». Запишите слово.', ['девятнадцатом']],
      ['Белые овладели Курском, Севском и городом ______, но дальнейшее продвижение на север остановилось. Найдите пропущенный город на схеме.', ['Орёл']],
      ['Выберите верные утверждения о наступлении на схеме.', ['125'], [
        'Войска Махно наносили удары по тылам белых.',
        'После поражения командующий белыми войсками покинул Россию.',
        'Большевики в этот период проводили НЭП.',
        'Главнокомандующий наступавшими белыми носил титул Верховного правителя России.',
        'Страны Антанты снабжали эти белогвардейские войска оружием и боеприпасами.',
        'Сразу после показанных событий белые заняли Тулу.'
      ]]
    ]
  }
];

function renderCivilWarMapSets(root, query) {
  const sets = civilWarMapSets.filter(set => set.keywords.toLowerCase().includes(query));
  root.innerHTML = sets.length ? '<h3>№ 9–12 · Работа с картой</h3>' + sets.map((set) => {
    const src = 'assets/exam-maps/' + set.image;
    const number = civilWarMapSets.indexOf(set) + 1;
    return '<article class="exam-map-set"><header><h4>Комплект ' + number +
      '</h4><a href="https://hist-ege.sdamgia.ru/problem?id=' + set.source +
      '" target="_blank" rel="noopener">' + esc(set.credit) + '</a></header>' +
      '<div class="exam-map-layout"><figure class="exam-map-figure">' +
      '<button type="button" class="exam-map-preview" data-map-preview="' + src + '">' +
      '<img src="' + src + '" alt="Карта к заданиям № 9–12, комплект ' + number +
      '" loading="lazy"><span>Увеличить карту</span></button></figure><div>' +
      set.questions.map(([prompt, , choices], i) => '<form class="exam-map-question" data-map-source="' + set.source +
        '" data-map-question="' + i + '"><h5>№ ' + (9+i) + '</h5><p class="art-question">' +
        esc(prompt) + '</p>' + (choices ? '<ol>' + choices.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>' : '') +
        '<input class="art-input" aria-label="Ответ на задание № ' + (9+i) + '" autocomplete="off"' +
        (choices ? ' inputmode="numeric"' : '') + '>' +
        '<div class="art-actions"><button>Проверить ответ</button>' +
        '<button type="button" data-map-reveal>Правильный ответ</button>' +
        '<button type="reset">Очистить</button>' +
        '<button type="button" class="exam-map-return" data-map-preview="' + src + '">Карта</button></div>' +
        '<p class="art-result" role="status"></p></form>').join('') +
      '</div></div></article>';
  }).join('') : '';
  for (const button of root.querySelectorAll('[data-map-preview]')) {
    button.onclick = () => {
      const dialog = document.getElementById('mapLarge');
      const image = document.getElementById('mapLargeImage');
      image.src = button.dataset.mapPreview;
      image.style.cssText = 'display:block;width:max(100%, 950px);height:auto';
      image.parentElement.scrollTo(0, 0);
      dialog.showModal();
    };
  }
  const normalize = value => value.toLowerCase().replace(/ё/g, 'е').replace(/[^а-я0-9]/g, '');
  for (const form of root.querySelectorAll('form')) {
    const [, answers, choices] = sets.find(set => set.source === Number(form.dataset.mapSource))
      .questions[Number(form.dataset.mapQuestion)];
    const result = form.querySelector('[role="status"]');
    const compare = value => choices ? [...normalize(value)].sort().join('') : normalize(value);
    form.onsubmit = event => {
      event.preventDefault();
      const answer = compare(form.querySelector('input').value);
      const correct = answers.some(expected => compare(expected) === answer);
      result.dataset.mapResult = !answer ? '' : correct ? 'correct' : 'wrong';
      result.textContent = !answer ? 'Введите ответ.' : correct ? 'Верно.' : 'Проверьте ответ.';
    };
    form.onreset = () => {
      result.dataset.mapResult = '';
      result.textContent = '';
    };
    form.querySelector('[data-map-reveal]').onclick = () => {
      result.dataset.mapResult = '';
      result.textContent = 'Ответ: ' + answers[0];
    };
  }
  return sets.length;
}
