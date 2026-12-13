const periodReference = (() => {
  const escape = value => String(value).replace(/[&<>"']/g, ch =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[ch]);
  const { figures, documents, original } = periodResources;
  const found = (entry, ids) => !ids || entry.topics.some(id => ids.includes(id));
  const figureCard = (entry, index) =>
    '<figure class="period-figure"><button type="button" data-period-figure="' + index +
    '"><img src="' + escape(entry.thumb) + '" loading="lazy" decoding="async" alt="">' +
    '<span>' + escape(entry.title) + '</span></button></figure>';

  function tables(ids) {
    const cards = figures.map((entry, index) => found(entry, ids) ? figureCard(entry, index) : '').join('');
    return cards ? '<section class="period-reference"><h3>Оригиналы таблиц и схем</h3>' +
      '<div class="period-thumbnails">' + cards + '</div></section>' : '';
  }

  function documentCards(ids) {
    const cards = documents.map((entry, index) => found(entry, ids) ?
      '<article class="period-document"><h4>' + escape(entry.title) + '</h4><p>' + escape(entry.guide) +
      '</p><button type="button" data-period-document="' + index + '">Читать документ</button></article>' : '').join('');
    return cards ? '<section class="period-reference"><h3>Исторические документы</h3>' + cards + '</section>' : '';
  }

  const viewer = document.createElement('dialog');
  viewer.className = 'period-reader';
  viewer.setAttribute('aria-labelledby', 'period-reader-title');
  viewer.innerHTML = '<header><h2 id="period-reader-title"></h2><form method="dialog">' +
    '<button autofocus>Закрыть ×</button></form></header><div class="period-reader-content" tabindex="0"></div>';
  document.body.append(viewer);

  function open(title, body) {
    viewer.querySelector('h2').textContent = title;
    const content = viewer.querySelector('.period-reader-content');
    content.replaceChildren(body);
    viewer.showModal();
    content.scrollTop = 0;
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-period-figure') || button.hasAttribute('data-period-original')) {
      const entry = button.hasAttribute('data-period-original') ? original : figures[Number(button.dataset.periodFigure)];
      const figure = document.createElement('figure');
      const image = new Image();
      image.src = entry.image;
      image.alt = entry.title;
      const link = document.createElement('a');
      link.textContent = 'Открыть в исходном размере ↗';
      link.href = entry.file || entry.image;
      link.target = '_blank';
      link.rel = 'noopener';
      figure.append(image, link);
      open(entry.title, figure);
    } else if (button.hasAttribute('data-period-document')) {
      const entry = documents[Number(button.dataset.periodDocument)];
      const text = document.createElement('div');
      text.className = 'period-document-text';
      text.textContent = entry.text;
      open(entry.title, text);
    }
  });

  return {
    tables, documentCards,
    originalButton: original ? '<button type="button" data-period-original>Показать оригинал</button>' : ''
  };
})();
