function studyImageCard(item, links, enlarged) {
  const title = esc(item.title);
  const image = '<img loading="lazy" decoding="async" src="' + esc(item.image) +
    '" alt="' + title + '" style="display:block;width:100%;height:auto">';
  const visual = enlarged
    ? '<button type="button" class="visual-open" data-visual="' + esc(item.image) +
      '" data-caption="' + title + '" aria-label="Увеличить: ' + title + '">' + image + '</button>'
    : '<a href="' + esc(item.image) + '" target="_blank" rel="noopener" aria-label="Увеличить: ' +
      title + '">' + image + '</a>';
  const source = item.source ? ' · <a href="' + esc(item.source) +
    '" target="_blank" rel="noopener">Источник</a>' : '';
  return '<article class="ref"><h3>' + title + '</h3>' + visual + '<p>' +
    esc(item.context) + source + '</p>' + (links ? links(item.topics) : '') + '</article>';
}

function studyGallery(items, links, enlarged) {
  return '<div class="art-grid">' +
    items.map(item => studyImageCard(item, links, enlarged)).join('') + '</div>';
}

function studyExplanation(items) {
  return items.map(item => '<section class="ref"><h3>' + esc(item.title) + '</h3><p>' +
    esc(item.text) + '</p></section>').join('');
}

function studyTopicContent(number, enlarged = false) {
  const onTopic = item => item.topics.includes(number);
  const illustrations = [...studyMaps, ...studyArt].filter(onTopic);
  return studyExplanation(studyNotes.filter(onTopic)) + (illustrations.length
    ? '<h3>Карты и иллюстрации по теме</h3>' + studyGallery(illustrations, null, enlarged) : '');
}
