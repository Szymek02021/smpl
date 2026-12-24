/* SMPL 90 – league magazine, championship archive, player career and celebrations. */
window.SMPL_SEASON = (() => {
  'use strict';
  const stats = window.SMPL_STATS;
  const e = v => window.SMPL_VIEWS.escapeHtml(String(v ?? ''));
  const name = p => p?.name || p?.nick || 'Gracz';
  const label = (state,id) => state.leagues?.[id]?.shortName || id;
  const editions = new Map();
  const icons = {
    press:'M5 4h16v14a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V8h3m0-4v14M9 8h8M9 12h8M9 16h4',
    cup:'M7 3h10v6a5 5 0 1 1-10 0V3ZM7 5H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4m-5 3v6m-5 1h10',
    play:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM10 8l6 4-6 4Z',
    copy:'M9 9h11v12H9zM5 16H3V3h12v2',
    chart:'M4 20V4m0 16h17M8 15l4-5 3 2 5-7',
    arrow:'M4 12h16m-6-6 6 6-6 6',
    star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
    chat:'M3 4h18v13H9l-6 5ZM8 9h8M8 12h5',
    check:'M4 13l5 5L20 6'
  };
  const icon = key => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
  const action = (act,title,symbol,ref='',primary=false) =>
    `<button type="button" class="s90-btn${primary?' s90-hot':''}" data-s90="${act}" data-ref="${e(ref)}">${symbol?icon(symbol):''}${e(title)}</button>`;
  const metrics = items => `<dl class="s90-metrics">${items.map(([title,n])=>`<div><dt>${e(title)}</dt><dd>${e(n ?? '–')}</dd></div>`).join('')}</dl>`;
  const feedback = (text,id='') => `<p role="status" class="s90-note" id="${id}">${e(text)}</p>`;
  function form(games) {
    const titles = {Z:'Zwycięstwo',R:'Remis',P:'Porażka'};
    return `<span class="s90-form">${games.length ? games.map(g=>`<span class="s90-${g.result}" aria-label="${titles[g.result]} ${g.gf}:${g.ga}" title="${titles[g.result]} ${g.gf}:${g.ga}">${g.result}</span>`).join(''):'Bez wyników'}</span>`;
  }
  function shortcuts() {
    return `<nav class="s90 s90-rail" aria-label="Strefa kibica">
      ${action('tab','Magazyn','press','magazine')}
      ${action('tab','Galeria sław','cup','legends')}
      ${action('intro','Otwarcie','play')}</nav>`;
  }

  function spotlight(model,report) {
    const m = report.feature;
    if (!m) return '';
    const done = m.status === 'APPROVED';
    const a = m.homeId, b = m.awayId;
    const played = model.matches.filter(x=>x.status==='APPROVED' && +x.round < +m.round);
    const home = stats.record(played,a), away = stats.record(played,b);
    const prior = home.games.filter(g=>g.other===b);
    const side = (id,r) => {
      const row = model.rows.get(id);
      return `<div class="s90-side"><strong>${e(name(model.players.get(id)))}</strong>
        <span>${row?.M ? `${e(row.position)}. miejsce · ${e(row.PKT)} pkt` : 'Przed pierwszym meczem'}</span>${form(r.recent)}</div>`;
    };
    const h2h = ['Z','R','P'].map(k=>prior.filter(g=>g.result===k).length);
    return `<section class="s90-panel s90-duel">
      <div class="s90-top"><h3>${done ? 'Mecz kolejki' : 'Zapowiedź kolejki'}</h3>
      <span class="s90-tag">${e(m.legNumber === 2 ? 'Rewanż' : 'Hit kolejki')}</span></div>
      <div class="s90-pair">${side(a,home)}<b>${done ? e(m.homeScore+':'+m.awayScore) : 'VS'}</b>${side(b,away)}</div>
      <div class="s90-centre"><p>${prior.length ? `Bezpośrednie mecze przed tą kolejką · ${h2h[0]} wygr. gospodarzy, ${h2h[1]} rem., ${h2h[2]} wygr. gości` :
      'Brak wcześniejszych wyników tej pary w sezonie'}</p><p class="s90-note">Aktualna tabela i ostatnie mecze z wcześniejszych kolejek, bez walkowerów. Z – wygrana, R – remis, P – porażka.</p>
      ${action('compare','Porównaj zawodników','chart',m.id,true)}</div></section>`;
  }

  function magazine(state,league) {
    const model = stats.competition(state,league);
    const rounds = [...new Set(model.matches.map(m=>+m.round))];
    const key = state.season+'/'+league;
    const latest = model.matches.filter(m=>['APPROVED','WALKOVER'].includes(m.status)).at(-1)?.round;
    const current = rounds.includes(editions.get(key)) ? editions.get(key) : Number(latest || rounds[0]);
    const report = stats.roundReport(model,current);
    const stage = report.complete ? 'Podsumowanie' : report.results.length || report.pending ? 'W trakcie' : 'Zapowiedź';
    const leagueName = label(state,league);
    const lines = [`SMPL • ${leagueName} • Sezon ${state.season} • Kolejka ${current}`,report.summary,...report.lines];
    const person = id=>e(name(model.players.get(id)));
    return `<article class="s90 s90-stack" data-issue="${e(league)}">
      <header class="s90-cover s90-press"><div class="s90-kicker">SMPL &nbsp;/&nbsp; ${e(leagueName)} &nbsp;·&nbsp; SEZON ${e(state.season)}</div>
      <h2>Magazyn<br>ligowy</h2>${action('intro','Prezentacja sezonu','play')}</header>
      ${rounds.length ? `<section class="s90-panel">
        <div class="s90-top"><div><span class="s90-kicker">${stage}</span><h3>Wydanie nr ${current}</h3></div>
        <label class="s90-control">Kolejka<select id="issue-round">${rounds.map(n=>`<option value="${n}"${n===current?' selected':''}>Kolejka ${n}</option>`).join('')}</select></label></div>
        ${metrics([['Rozstrzygnięte',report.results.length+' / '+report.all.length],['Gole z gry',report.goals],['W weryfikacji',report.pending],['Do rozegrania',report.left]])}
        <p>${e(report.summary)}</p>
        ${report.results.length ? `<div class="s90-top">${action('copy','Kopiuj podsumowanie','copy')}<span role="status" id="issue-status"></span></div>
           <textarea rows="6" hidden id="issue-text" readonly aria-label="Tekst podsumowania">${e(lines.join('\n'))}</textarea>` : ''}
        </section>${spotlight(model,report)}
        <section class="s90-panel"><div class="s90-top"><h3>Wszystkie spotkania</h3>${action('tab','Terminarz','arrow','schedule')}</div>
        <ul class="s90-scores">${report.all.map(m=>`<li><span>${person(m.homeId)}</span>
        <strong>${m.status==='PENDING' ? 'W weryfikacji' : m.status==='SCHEDULED' ? 'VS' : `${e(m.homeScore)} : ${e(m.awayScore)}${m.status==='WALKOVER'?' · WO':''}`}</strong>
        <span>${person(m.awayId)}</span></li>`).join('')}</ul></section>` :
        `<section class="s90-panel"><h3>Czekamy na terminarz</h3><p>Gdy pojawią się pary, zobaczysz tu zapowiedź meczu kolejki. Zatwierdzone wyniki uzupełnią wydanie o gole i podsumowanie.</p>
          ${action('tab','Poznaj mistrzów','cup','legends',true)}</section>`}
      </article>`;
  }

  function legends(state) {
    const list = stats.champions(state);
    const leaders = new Map();
    for (const row of list) {
      const key = stats.fold(row.name);
      const entry = leaders.get(key) || {name:row.name,years:[]};
      entry.years.push(row.number);
      leaders.set(key,entry);
    }
    const ranking = [...leaders.values()].sort((a,b)=>b.years.length-a.years.length || b.years[0]-a.years[0]);
    const best = ranking[0]?.years.length;
    return `<article class="s90 s90-stack">
      <header class="s90-cover s90-museum"><div class="s90-kicker">SMPL &nbsp;/&nbsp; MISTRZOWIE L1</div>
      <h2>Galeria<br>sław</h2>
      <p>Sezony z mistrzem · ${list.length}</p></header>
      ${list.length ? `<section class="s90-panel"><h3>Najwięcej tytułów</h3>
        <div class="s90-records">${ranking.filter(r=>r.years.length===best).map(r=>`<button type="button" data-s90="history" data-ref="${e(r.name)}">
        <span class="s90-seal">${icon('cup')} × ${best}</span><strong>${e(r.name)}</strong><small>${r.years.map(n=>'S'+n).join(' · ')}</small>${icon('arrow')}</button>`).join('')}</div>
        </section><section class="s90-panel"><div class="s90-top"><h3>Poczet mistrzów</h3>${action('tab','Archiwum','arrow','archive')}</div>
        <label class="s90-control">Znajdź mistrza lub sezon<input type="search" id="legends-find" placeholder="Nazwisko lub numer sezonu" autocomplete="off"></label>
        ${feedback('Liczba sezonów · '+list.length,'legends-count')}
        <div class="s90-years">${list.map(r=>`<button type="button" data-s90="history" data-ref="${e(r.name)}" data-season="${r.number}">
          <span class="s90-seal">S${r.number}</span><span><strong>${e(r.name)}</strong>
          <small>${e(r.PKT)} pkt · mecze ${e(r.M)} · wygrane ${e(r.W)}</small></span>${icon('arrow')}</button>`).join('')}</div></section>` :
        `<section class="s90-panel"><h3>Brak zakończonych sezonów</h3>${action('tab','Otwórz archiwum','arrow','archive')}</section>`}
      </article>`;
  }

  function career(state,session) {
    const p = stats.ownPlayer(state,session);
    if (!p?.leagueId) return '';
    const model = stats.competition(state,p.leagueId);
    const r = stats.record(model.matches,p.id);
    const history = stats.dossier(state,p);
    const past = (history?.seasonRecords || []).filter(s=>!s.inProgress && +s.seasonNumber < +state.season)
      .sort((a,b)=>b.seasonNumber-a.seasonNumber);
    const prizes = stats.medals(state,p,r).reverse();
    return `<section class="s90 s90-panel s90-career">
      <div class="s90-top"><div><span class="s90-kicker">${e(label(state,p.leagueId))} · SEZON ${e(state.season)}</span>
      <h3>Moja kariera</h3></div>${form(r.recent)}</div>
      ${r.games.length ? `${metrics([['Seria bez porażki',r.longest],['Wygrane z rzędu',r.bestRun],['Czyste konta',r.shutouts],['Gole',r.goals]])}
        ${r.biggest?`<p>Najwyższa wygrana <strong>${r.biggest.gf}:${r.biggest.ga}</strong> · ${e(name(model.players.get(r.biggest.other)))} · kolejka ${e(r.biggest.m.round)}</p>`:''}
        <p class="s90-note">Rekordy sezonu oraz forma z maksymalnie pięciu ostatnich meczów według kolejki. Liczą się zatwierdzone wyniki z gry.</p>` :
        '<p>Po pierwszym zatwierdzonym spotkaniu zobaczysz tu swoje rekordy i formę.</p>'}
      <div class="s90-actions">${action('ask','Vanessa · moja forma','chat','Moja forma',true)}${action('ask','Mój rywal','chart','Mój rywal')}</div>
      ${prizes.length ? `<details><summary>Moje osiągnięcia · ${prizes.length}</summary><div class="s90-awards">${prizes.map(t=>action('medal',t.title,'star',t.id)).join('')}</div></details>` : ''}
      ${past.length ? `<details><summary>Poprzednie sezony · ${past.length}</summary>
        ${past.map(s=>`<div class="s90-past"><strong>S${e(s.seasonNumber)} · ${e(s.leagueLabel || s.leagueId)}</strong><span>${e(s.pos)}. miejsce · ${e(s.PKT)} pkt</span></div>`).join('')}
        ${action('history','Pełna historia','arrow',history.name || p.name)}</details>`:''}
      </section>`;
  }

  // The introduction is a local presentation. It never advances the season or its timer.
  const trophy = `<svg class="s90-trophy" viewBox="0 0 240 240" aria-hidden="true">
    <defs>
      <linearGradient id="sm90g"><stop stop-color="#ab5104"/><stop offset=".18" stop-color="#ffbc28"/><stop offset=".32" stop-color="#ffed95"/><stop offset=".45" stop-color="#fffadf"/><stop offset=".65" stop-color="#ffbe30"/><stop offset=".88" stop-color="#a34900"/><stop offset="1" stop-color="#ffd578"/></linearGradient>
      <linearGradient id="sm90b" x2="0" y2="1"><stop stop-color="#ffcb52"/><stop offset=".5" stop-color="#db8e16"/><stop offset="1" stop-color="#974100"/></linearGradient>
    </defs>
    <g fill="none" stroke="url(#sm90g)" stroke-width="9"><path d="M66 54C-8 22 32 123 99 118M174 54c74-32 34 69-33 64"/></g>
    <path d="M43 48Q24 96 37 166l13-17 10 5Q39 91 56 48ZM184 48q17 43-4 106l10-5 13 17q13-70-6-118Z" fill="#db183b"/>
    <path d="M43 48Q24 96 37 166l7-9Q32 92 50 48ZM190 48q18 48 6 109l7 9q13-70-6-118Z" fill="white"/>
    <g fill="url(#sm90g)" stroke="#ffdb6c" stroke-width="1">
      <path d="M62 36H178Q177 114 137 134Q114 160 157 181H83Q126 160 103 134Q63 114 62 36Z"/>
      <rect x="57" y="29" width="126" height="12" rx="6"/><rect x="96" y="132" width="48" height="8" rx="4"/>
      <rect x="81" y="178" width="78" height="9" rx="3"/><rect x="68" y="209" width="104" height="6" rx="3"/>
    </g><path fill="#101c33" stroke="#fdd17a" d="M78 187h84l6 22H72Z"/><rect x="100" y="192" width="40" height="12" rx="2" fill="url(#sm90g)"/>
    <path d="m120 57 8 16 19 3-14 14 3 19-16-9-16 9 3-19-14-14 19-3Z" fill="url(#sm90b)" stroke="#ffefb9" stroke-width="2"/>
    <path class="s90-flash" fill="#ffffec" d="M80 10l5 22 20 4-20 4-5 22-4-22-21-4 21-4Z"/>
    </svg>`;
  function show(state,prize) {
    if (document.querySelector('dialog[open]')) return;
    const modal = document.createElement('dialog');
    modal.className = 's90 s90-show';
    modal.setAttribute('aria-labelledby','s90-title');
    modal.setAttribute('aria-describedby','s90-caption');
    modal.innerHTML = `<div class="s90-stage"><div aria-hidden="true" class="s90-beams"></div>
      <button type="button" class="s90-skip" data-s90="close" autofocus>${prize?'Zamknij':'Pomiń'} ×</button>
      <div class="s90-kicker">SCORE MATCH POLSKA</div>${trophy}
      <h2 id="s90-title">${prize?e(prize.title):'SEZON '+e(state.season)}</h2>
      <p id="s90-caption">${prize?e(prize.caption):'Jedna liga. Wiele historii. Kto sięgnie po puchar?'}</p>
      ${action('close',prize?'Super, gram dalej':'Wróć do ligi','arrow','',true)}</div>`;
    document.body.append(modal);
    const before = document.activeElement;
    modal.addEventListener('close',()=>{ modal.remove(); if (before?.isConnected) before.focus({preventScroll:true}); },{once:true});
    if (modal.showModal) modal.showModal();
    else modal.setAttribute('open','');
  }
  function honors(state,session) {
    const p = stats.ownPlayer(state,session);
    return p?.leagueId ? stats.medals(state,p,stats.record(stats.competition(state,p.leagueId).matches,p.id)) : [];
  }
  function celebrate(state,session) {
    const p = stats.ownPlayer(state,session);
    if (!p?.leagueId || session.isAdminAuthenticated || document.querySelector('dialog[open]') ||
      document.hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
    const key = 'smpl_celebrated_v90_'+state.season+'_'+p.id;
    try {
      const shown = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
      const prizes = honors(state,session);
      const fresh = prizes.filter(t=>!shown.has(t.id));
      const opening = !shown.has('intro') && stats.competition(state,p.leagueId,[]).matches.some(m=>m.status==='APPROVED');
      if (!fresh.length && !opening) return;
      if (opening) shown.add('intro');
      fresh.forEach(t=>shown.add(t.id));
      localStorage.setItem(key,JSON.stringify([...shown]));
      // One celebration per visit to the table. All earned awards stay replayable on the profile.
      show(state,fresh.at(-1));
    } catch (_) { /* Disabled local preferences: leave playback manual. */ }
  }

  async function copyIssue() {
    const box = document.getElementById('issue-text');
    const status = document.getElementById('issue-status');
    if (!box || !status) return;
    try {
      await navigator.clipboard.writeText(box.value);
      status.textContent = 'Skopiowano podsumowanie';
    } catch (_) {
      box.hidden = false;
      box.focus(); box.select();
      status.textContent = 'Skopiuj zaznaczony tekst';
    }
  }

  document.addEventListener('click',ev=>{
    const button = ev.target.closest('[data-s90]');
    if (!button) return;
    const {s90,ref} = button.dataset;
    const app = window.SMPL_APP;
    switch(s90) {
      case 'tab': app.switchTab(ref); break;
      case 'history': app.openArchivePlayerCareer(ref); break;
      case 'compare': app.compareFixture(ref); break;
      case 'ask': app.askAiQuickPrompt(ref); break;
      case 'copy': copyIssue(); break;
      case 'intro': show(window.SMPL_DB.getState()); break;
      case 'medal': {
        const state = window.SMPL_DB.getState();
        const prize = honors(state,window.SMPL_DB.getSession()).find(t=>t.id===ref);
        if (prize) show(state,prize);
        break;
      }
      case 'close': {
        const dialog = button.closest('dialog.s90-show');
        if (dialog?.close) dialog.close(); else dialog?.remove();
        break;
      }
    }
  });
  document.addEventListener('change',ev=>{
    if (ev.target.id !== 'issue-round') return;
    const article = ev.target.closest('[data-issue]');
    const state = window.SMPL_DB.getState();
    const league = article.dataset.issue;
    editions.set(state.season+'/'+league,Number(ev.target.value));
    article.outerHTML = magazine(state,league);
    document.getElementById('issue-round')?.focus({preventScroll:true});
  });
  document.addEventListener('input',ev=>{
    if (ev.target.id !== 'legends-find') return;
    const terms = stats.fold(ev.target.value).split(/\s+/);
    let shown = 0;
    for (const card of document.querySelectorAll('.s90-years [data-season]')) {
      const key = stats.fold(card.dataset.ref);
      card.hidden = !terms.every(word=>/^(?:s)?\d+$/.test(word) ?
        card.dataset.season===word.replace(/^s/,'') : (key+' sezon').includes(word));
      if (!card.hidden) shown++;
    }
    document.getElementById('legends-count').textContent = shown ? 'Liczba sezonów · '+shown : 'Brak wyników. Spróbuj innego nazwiska lub sezonu.';
  });
  return {magazine,legends,career,shortcuts,celebrate,action,icon};
})();
