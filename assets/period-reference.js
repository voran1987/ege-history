const periodReference = (() => {
  const escape = value => String(value).replace(/[&<>"']/g, ch =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[ch]);
  const { figures, documents, original } = periodResources;
  let schemeView = 'interactive';
  // Edges and row boundaries are percentages of each interactive scan.
  // Two heights mark rows whose top or bottom edge is slightly tilted.
  const schemeRows = {
    '1921–1939': [2.8, 97.2, [
      ['foreign', 10.8, [37.4, 35.8]],
      ['domestic', [37.4, 35.8], [62.5, 61.3]],
      ['years', [62.5, 61.3], [65.5, 64.2]],
      ['economy', [65.5, 64.2], [80.8, 79.4]],
      ['culture', [80.8, 79.4], 96.5]
    ]],
    '1945–1953': [1.8, 98.5, [
      ['years', [6.7, 5.6], [11.4, 10.8]],
      ['foreign', [11.4, 10.8], 51.3],
      ['domestic', 51.3, 66],
      ['economy', 66, [85.5, 85.9]],
      ['culture', [85.5, 85.9], 97.5]
    ]],
    '1953–1964': [0.8, 99.3, [
      ['years', 7.1, 12.1], ['foreign', 12.1, 38.5], ['domestic', 38.5, 61.8],
      ['economy', 61.8, 79.1], ['culture', 79.1, 95.7]
    ]],
    '1964–1985': [2.1, 99.1, [
      ['years', 9.2, 14], ['foreign', 14, 40.1], ['domestic', 40.1, 62.4],
      ['economy', 62.4, 82.1], ['culture', 82.1, 97.6]
    ]],
    '1985–1991': [4.1, 97.3, [
      ['years', 9.2, 13.8], ['foreign', 13.8, [35.1, 34.2]],
      ['domestic', [35.1, 34.2], [67.2, 69.5]],
      ['economy', [67.2, 69.5], [80.7, 81.6]], ['culture', [80.7, 81.6], 95.5]
    ]],
    // The scan ends in 2007. The list also includes topics from 2008.
    '1992–2008': [1.2, 98.8, [
      ['years', 6.7, [13.8, 14.7]], ['foreign', [13.8, 14.7], 27.1],
      ['domestic', 27.1, 71.2], ['economy', 71.2, 84.9], ['culture', 84.9, 97.5]
    ]]
  };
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

  function decorateScheme(root) {
    const frame = root.querySelector('.scroll, .mapscroll');
    const interactive = frame?.querySelector('.scheme, .map');
    if (!interactive || !original) return;

    const section = document.createElement('section');
    section.className = 'period-scheme';
    section.setAttribute('aria-labelledby', 'period-scheme-title');
    section.innerHTML = '<div class="period-scheme-toolbar">' +
      '<h2 id="period-scheme-title">Исходная схема · ' + escape(original.period) + '</h2>' +
      '<div class="period-scheme-actions"><button type="button" data-scheme-original aria-controls="period-scheme-image">Показать оригинал</button>' +
      (original.redrawn ? '<button type="button" data-scheme-redrawn aria-controls="period-scheme-image">Показать перерисовку</button>' : '') +
      '<a href="#period-scheme-topics">К списку тем ↓</a></div></div>';
    frame.before(section);
    section.append(frame);
    frame.id = 'period-scheme-image';

    const layout = schemeRows[original.period];
    if (layout) {
      const [left, right, rows] = layout;
      const colors = document.createElement('div');
      colors.className = 'period-scheme-colors';
      colors.setAttribute('aria-hidden', 'true');
      for (const [name, top, bottom] of rows) {
        const [topLeft, topRight] = Array.isArray(top) ? top : [top, top];
        const [bottomLeft, bottomRight] = Array.isArray(bottom) ? bottom : [bottom, bottom];
        const color = document.createElement('span');
        color.className = 'period-scheme-' + name;
        color.style.clipPath = `polygon(${left}% ${topLeft}%, ${right}% ${topRight}%, ${right}% ${bottomRight}%, ${left}% ${bottomLeft}%)`;
        colors.append(color);
      }
      interactive.querySelector('img').after(colors);
    }

    const scan = document.createElement('img');
    scan.className = 'period-scheme-scan';
    scan.alt = 'Оригинал схемы · ' + original.period;
    frame.append(scan);
    const redrawn = document.createElement('div');
    redrawn.className = 'period-scheme-redrawn';
    const redrawnImage = new Image();
    redrawnImage.alt = 'Перерисованная схема · ' + original.period;
    redrawn.append(redrawnImage);
    const corrections = {
      '1921–1939': ['east-label', 'ВОСТОК'],
      '1953–1964': ['thaw-marker', '28']
    };
    const correction = corrections[original.period];
    if (correction) {
      const marker = document.createElement('span');
      marker.className = 'period-scheme-' + correction[0];
      marker.textContent = correction[1];
      marker.setAttribute('aria-hidden', 'true');
      redrawn.append(marker);
    }
    if (original.redrawn) frame.append(redrawn);

    const originalToggle = section.querySelector('[data-scheme-original]');
    const redrawnToggle = section.querySelector('[data-scheme-redrawn]');
    function updateView() {
      scan.hidden = schemeView !== 'original';
      redrawn.hidden = schemeView !== 'redrawn';
      interactive.hidden = schemeView !== 'interactive';
      if (!scan.hidden && !scan.hasAttribute('src')) scan.src = original.image;
      if (!redrawn.hidden && !redrawnImage.hasAttribute('src')) redrawnImage.src = original.redrawn;
      originalToggle.textContent = scan.hidden ? 'Показать оригинал' : 'Показать цветную схему';
      if (redrawnToggle) {
        redrawnToggle.textContent = redrawn.hidden ? 'Показать перерисовку' : 'Вернуться к интерактивной схеме';
      }
    }
    originalToggle.onclick = () => {
      schemeView = scan.hidden ? 'original' : 'interactive';
      updateView();
    };
    if (redrawnToggle) {
      redrawnToggle.onclick = () => {
        schemeView = redrawn.hidden ? 'redrawn' : 'interactive';
        updateView();
      };
    }
    updateView();

    const topics = root.querySelector('#period-scheme-topics');
    const legend = root.querySelector('.legend');
    if (topics && legend) {
      topics.after(legend);
      legend.setAttribute('role', 'group');
      legend.setAttribute('aria-label', 'Разделы схемы');
    }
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
    if (button.hasAttribute('data-period-figure')) {
      const entry = figures[Number(button.dataset.periodFigure)];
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

  return { tables, documentCards, decorateScheme };
})();
