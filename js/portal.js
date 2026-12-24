// Display preferences only. No account or league data is read or written here.
(() => {
  'use strict';
  const root = document.documentElement;
  const dialog = document.getElementById('league-menu');
  const nav = document.getElementById('main-tabs-nav');
  const view = document.getElementById('app-main-view');
  if (!nav || !view || !dialog) return;

  const media = window.matchMedia('(max-width: 899px)');
  const key = 'smpl_table_layout_v1';
  let preference;
  try { preference = localStorage.getItem(key); } catch (_) {}
  function updateTable() {
    const mode = ['full', 'short'].includes(preference) ? preference : media.matches ? 'short' : 'full';
    root.dataset.tableLayout = mode;
    view.querySelectorAll('.table-options [data-layout]').forEach(button => {
      button.setAttribute('aria-pressed', String(mode === button.dataset.layout));
    });
  }
  view.addEventListener('click', event => {
    const choice = event.target.closest('.table-options [data-layout]');
    if (!choice) return;
    preference = choice.dataset.layout;
    try { localStorage.setItem(key, preference); } catch (_) {}
    updateTable();
    const scroll = view.querySelector('.standings-scroll');
    if (scroll) scroll.scrollLeft = 0;
  });
  updateTable();
  new MutationObserver(updateTable).observe(view, { childList: true });
  media.addEventListener?.('change', updateTable);

  const normalize = s => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  view.addEventListener('input', event => {
    if (event.target.id !== 'league-find') return;
    const words = normalize(event.target.value.trim()).split(/\s+/);
    const rows = view.querySelectorAll('#league-table tbody tr.zone-row');
    let shown = 0;
    for (const row of rows) {
      const phrase = normalize(row.cells[2].textContent);
      row.hidden = !words.every(word => phrase.includes(word));
      if (!row.hidden) shown++;
    }
    view.querySelector('#league-empty').hidden = !rows.length || shown > 0;
  });

  if (typeof dialog.showModal !== 'function') return;
  root.classList.add('has-league-menu');
  const field = dialog.querySelector('input');
  const list = dialog.querySelector('.menu-list');
  const empty = dialog.querySelector('[role="status"]');
  const aliases = {
    magazine: 'podsumowanie kolejka prasa hit sezon', legends: 'mistrzowie tytuły historia',
    schedule: 'mecze kolejki wyniki', standings: 'punkty ranking', profile: 'trofea gracz',
    cleansheets: 'żelazna kurtyna bramkarze', archive: 'historia sezony all-time',
    register: 'rejestracja', submit: 'zgłoś wynik wyniki', goldenball: 'głosowanie',
    competitions: 'turnieje typowanie', updates: 'nowości zmiany'
  };
  function filter() {
    const words = normalize(field.value.trim()).split(/\s+/);
    let count = 0;
    for (const button of list.children) {
      const phrase = normalize(button.textContent + ' ' + (aliases[button.dataset.section] || ''));
      button.hidden = !words.every(word => phrase.includes(word));
      if (!button.hidden) count++;
    }
    empty.hidden = count > 0;
  }
  function populate() {
    list.replaceChildren();
    nav.querySelectorAll('button[data-tab]').forEach(source => {
      const item = document.createElement('button');
      item.type = 'button';
      item.dataset.section = source.dataset.tab;
      item.setAttribute('aria-current', source.getAttribute('aria-current'));
      const icon = source.querySelector('svg');
      if (icon) item.append(icon.cloneNode(true));
      item.append(source.querySelector('span')?.textContent || source.textContent.trim());
      item.addEventListener('click', () => {
        if (!source.isConnected || document.body.classList.contains('smpl-gate-locked')) return;
        dialog.close();
        source.click();
      });
      list.append(item);
    });
    filter();
  }
  document.addEventListener('click', event => {
    if (!event.target.closest('.open-league-menu')) return;
    field.value = '';
    populate();
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.querySelector('[data-close-menu]').addEventListener('click', () => dialog.close());
  field.addEventListener('input', filter);
  field.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      list.querySelector('button:not([hidden])')?.click();
    }
  });
  new MutationObserver(() => {
    if (dialog.open) populate();
  }).observe(nav, {childList: true});
  new MutationObserver(() => {
    if (dialog.open && document.body.classList.contains('smpl-gate-locked')) dialog.close();
  }).observe(document.body, {attributes: true, attributeFilter: ['class']});
})();

// Keep fixture IDs out of inline handlers and reuse existing application actions.
document.getElementById('app-main-view')?.addEventListener('click', event => {
  const card = event.target.closest('[data-open-card]');
  if (card) return window.SMPL_APP.openPlayerProfileTab(card.dataset.openCard);
  const button = event.target.closest('button[data-centre]');
  const panel = button?.closest('.match-centre');
  if (!panel) return;
  const {fixture} = panel.dataset;
  const app = window.SMPL_APP;
  switch (button.dataset.centre) {
    case 'compare': app.compareFixture(fixture); break;
    case 'score': app.prefillMatchSubmission(fixture); break;
    case 'plan': app.openMatchProposalModal(fixture); break;
    case 'schedule': app.showFixtures(panel.dataset.mine === 'true'); break;
    case 'archive': app.switchTab('archive'); break;
  }
});
