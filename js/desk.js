/* Administrative navigation. The existing dashboard enforces access and owns all mutations. */
window.SMPL_DESK = (() => {
  'use strict';
  const e = v => window.SMPL_VIEWS.escapeHtml(String(v ?? ''));
  const fold = window.SMPL_STATS.fold;
  const section = [
    ['overview','Przegląd'],['moderation','Wyniki'],['recruitment','Zapisy i gracze'],
    ['schedule','Terminarz'],['tribunal','Spory VAR'],['blacklist','Czarna lista'],
    ['ai_vanessa','Vanessa'],['changelog','Historia zmian'],['settings','Ustawienia']
  ];
  const owner = [
    ['master_studio','Studio ligi'],['master_ranks','Rangi'],['admins_approval','Administratorzy'],
    ['master_leagues','Ligi i klany'],['master_backup','Kopie i baza']
  ];
  function header(state,session,master,tab,warning,counts) {
    const {action,icon} = window.SMPL_SEASON;
    const groups = [['Zarządzanie ligą',section],...(master ? [['Właściciel',owner]] : [])];
    const label = groups.flatMap(([,items])=>items).find(([id])=>id===tab)?.[1] || 'Panel';
    const jobs = [
      ['moderation','Po terminie',counts.overdue,true],
      ['tribunal','Spory VAR',counts.disputes,true],
      ['moderation','Wyniki',counts.matches],
      ['pending','Zapisy',counts.regs],
      ['passwords','Reset hasła',counts.passwords],
      ['ai_vanessa','Pytania',counts.questions],
      ...(master ? [['admins_approval','Dostępy',counts.admins]] : [])
    ].sort((a,b)=>Number(!!b[2])-Number(!!a[2]));
    const any = jobs.some(j=>j[2]);
    const cfg = window.SMPL_DB.getSeasonCountdownConfig?.(state);
    const date = state.portalSettings?.seasonCountdown?.targetDate;
    const countdown = !cfg?.enabled ? 'Odliczanie wyłączone' :
      window.SMPL_STATS.publishedDate(state,cfg) ? 'Odliczanie do '+date.split('-').reverse().join('.')+' · '+cfg.targetTime : 'Sprawdź datę odliczania';
    return `<section class="s90 s90-desk s90-stack" aria-label="Centrum administracji">
      <header class="s90-cover s90-controlroom">
        <div class="s90-kicker">${master?'WŁAŚCICIEL':'ADMINISTRATOR'} &nbsp;/&nbsp; SEZON ${e(state.season)}</div>
        <h2>Centrum ligi</h2>
        <p>${e(session.adminName || (master?'Właściciel':'Administrator'))} &nbsp;·&nbsp; ${e(countdown)}</p>
        <div class="s90-actions">${action('intro','Podgląd otwarcia','play')}
        <button type="button" class="s90-btn" onclick="SMPL_APP.handleAdminLogout()">Wyloguj</button></div>
      </header>
      ${warning ? '<p class="s90-warn" role="alert">Brak aktywnego tokena zapisu na serwerze. Wyloguj się i zaloguj ponownie hasłem administratora, aby zapisywać zmiany.</p>' : ''}
      <div class="s90-panel">
        <div class="s90-top"><h3>${any ? 'Do załatwienia' : 'Wszystko na bieżąco'}</h3>
        <span class="s90-note">Wszystkie ligi</span></div>
        <div class="s90-jobs">${jobs.map(([id,text,n,urgent])=>`<button type="button" data-desk="${id}" class="${n ? urgent ? 'urgent' : 'waiting' : ''}">
          <strong>${n}</strong>${e(text)}${icon('arrow')}</button>`).join('')}</div>
      </div>
      <nav class="s90-panel" aria-label="Sekcje administratora">
        <label class="s90-control s90-picker">Przejdź do sekcji<select id="desk-selector">${groups.map(([group,items])=>`<optgroup label="${group}">
          ${items.map(([id,title])=>`<option value="${id}"${tab===id?' selected':''}>${title}</option>`).join('')}</optgroup>`).join('')}</select></label>
        ${groups.map(([group,items])=>`<div class="s90-navset"><span class="s90-kicker">${group}</span>
          <div class="s90-actions">${items.map(([id,title])=>`<button type="button" class="s90-btn" data-desk="${id}" aria-current="${id===tab?'page':'false'}">${title}</button>`).join('')}</div></div>`).join('')}
      </nav>
      <div class="s90-top" id="admin-workspace" tabindex="-1"><h3>${e(label)}</h3>
        <button class="s90-btn" type="button" data-desk="top">Wróć do menu ↑</button></div>
    </section>`;
  }
  function filters() {
    return `<section class="s90 s90-panel s90-filters" aria-label="Filtry wyników">
      <div class="s90-actions">
      <label class="s90-control">Znajdź zgłoszenie<input id="queue-find" type="search" placeholder="Nazwisko, nick, liga lub K2" autocomplete="off"></label>
      <label class="s90-control">Rodzaj zgłoszenia<select id="queue-kind">
        <option value="">Wszystkie</option><option value="missing">Brakuje zrzutu</option>
        <option value="pair">Dwumecze do sprawdzenia</option><option value="waiting">Czekają na rewanż</option>
        <option value="ready">Ze zrzutami</option></select></label>
      <button class="s90-btn" type="button" data-desk="reset">Wyczyść</button></div>
      <p class="s90-note" id="queue-status" role="status">Dwumecz z dwoma zgłoszeniami jest na jednej karcie.</p></section>`;
  }
  function attrs(m,other,players,league) {
    const both = other?.status==='PENDING';
    const legs = both ? [m,other] : [m];
    const hasImages = legs.every(leg=>String(leg.screenshot || '').trim().length>=20);
    const words = [league,m.leagueId,...legs.map(leg=>'K'+leg.round),
      ...[m.homeId,m.awayId].flatMap(id=>[players[id]?.name,players[id]?.nick])];
    return `data-queue-card="${e(fold(words.join(' ')))}" data-kind="${hasImages?'ready':'missing'} ${both?'pair':other?.status==='SCHEDULED'?'waiting':''}"`;
  }
  function filter(reset=false) {
    const input = document.getElementById('queue-find');
    const select = document.getElementById('queue-kind');
    if (!input || !select) return;
    if (reset) input.value = select.value = '';
    const words = fold(input.value).split(/\s+/).filter(Boolean);
    const active = Boolean(words.length || select.value);
    const cards = document.querySelectorAll('[data-queue-card]');
    let shown = 0;
    for (const card of cards) {
      const match = words.every(word=>/^k\d+$/.test(word) ? card.dataset.queueCard.split(' ').includes(word) : card.dataset.queueCard.includes(word));
      card.hidden = !match || !card.dataset.kind.includes(select.value);
      if (!card.hidden) shown++;
    }
    const bulk = document.getElementById('queue-bulk');
    if (bulk) bulk.disabled = active;
    document.getElementById('queue-status').textContent =
      (shown ? `Widoczne karty: ${shown} z ${cards.length}.` : 'Brak pasujących zgłoszeń.')+
      (active && bulk ? ' Wyczyść filtry, aby odblokować zatwierdzanie zbiorcze.' : '');
  }
  function go(id) {
    const db = window.SMPL_DB;
    const session = db.getSession();
    if (!db.isStrictAdminSession(session)) return;
    if (id==='reset') { filter(true); return; }
    if (id==='top') { document.querySelector('.s90-desk nav')?.scrollIntoView({block:'center'}); return; }
    if (['pending','passwords'].includes(id)) window.SMPL_APP.setAdminRecruitmentSubTab(id);
    else if (section.some(item=>item[0]===id) ||
      (session.adminRole==='MASTER_ADMIN' && owner.some(item=>item[0]===id))) window.SMPL_APP.setAdminSubTab(id);
    else return;
    const workspace = document.getElementById('admin-workspace');
    workspace?.focus({preventScroll:true});
    workspace?.scrollIntoView({block:'start'});
  }
  document.addEventListener('click',ev=>{
    const button = ev.target.closest('[data-desk]');
    if (button) go(button.dataset.desk);
  });
  document.addEventListener('input',ev=>{ if (ev.target.id==='queue-find') filter(); });
  document.addEventListener('change',ev=>{
    if (ev.target.id==='queue-kind') filter();
    if (ev.target.id==='desk-selector') go(ev.target.value);
  });
  return {header,attrs,filters};
})();
