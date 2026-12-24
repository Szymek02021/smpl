window.SMPL_ELITE = (() => {
  'use strict';
  const E = window.SMPL_ELITE_STATS,
    S = window.SMPL_STATS;
  const esc = (x) => window.SMPL_VIEWS.escapeHtml(String(x ?? ''));
  const name = (p) => p?.name || p?.nick || 'Gracz';
  const db = () => window.SMPL_DB;
  const app = () => window.SMPL_APP;
  const button = (act, text, ref = '', cls = '') =>
    `<button type="button" class="${cls}" data-elite="${act}" data-ref="${esc(ref)}">${esc(text)}</button>`;
  const tag = (text) => `<span class="e-tag">${esc(text)}</span>`;
  const numbers = (rows) =>
    `<div class="e-numbers">${rows.map(([t, v]) => `<div><b>${esc(v)}</b>${esc(t)}</div>`).join('')}</div>`;
  const short = (state, id) => state.leagues?.[id]?.shortName || id;
  const form = (r) =>
    `<span class="e-form" aria-label="Forma od najstarszego meczu">${(r.recent.length ? r.recent : [{ result: '–' }]).map((g) => `<i data-f="${g.result}">${g.result}</i>`).join('')}</span>`;
  const ranks = ['Zwykłe', 'Niepospolite', 'Rzadkie', 'Epickie', 'Legendarne', 'Elitarne'];
  const allowed = (m, session) =>
    db().isStrictAdminSession(session) ||
    (session.isPlayerAuthenticated &&
      !session.isGuest &&
      [m.homeId, m.awayId].includes(session.activePlayerId));
  function avatar(p) {
    const src = /^(https?:\/\/|data:image\/|\.?\/?img\/)/i.test(p?.avatar || '')
      ? p.avatar
      : 'img/elite91.svg';
    return `<img src="${esc(src)}" alt="" class="e-face" referrerpolicy="no-referrer">`;
  }
  function card(state, d) {
    const { p, tier: t, r, row } = d;
    return `<article class="e-hero">
   <div class="e-stripe">${tag('SMPL / ELITE EDITION')}<span>S${esc(state.season)} · ${esc(short(state, p.leagueId))}</span></div>
   <div class="e-identity">${avatar(p)}<div><h2>${esc(name(p))}</h2><p>${esc(p.nick ? '@' + p.nick + '  ·  ' : '')}${esc(t.tier.name)}</p>${form(r)}</div></div>
   <div class="e-stripe"><strong>POZIOM ${t.index + 1}</strong><span>${t.xp}${t.next ? ' / ' + t.next.minXp : ''} XP</span></div>
   <progress max="100" value="${t.progress}" aria-label="Postęp poziomu"></progress>
   ${numbers([
     ['Miejsce', row?.M ? '#' + row.position : '–'],
     ['Punkty', row?.PKT ?? '–'],
     ['Trofea', p.trophies?.length || 0],
   ])}</article>`;
  }
  function bulletin(model) {
    const rows = E.news(model);
    return `<div class="e-sheet"><div class="e-stripe"><h3>Wyniki ligi</h3>${tag('Oficjalne')}</div>${
      rows.length
        ? rows
            .slice(0, 6)
            .map(
              (m) =>
                `<button class="e-result" data-elite="match" data-ref="${esc(m.id)}"><small>K${esc(m.round)}${m.status === 'WALKOVER' ? ' · WO' : ''}</small><span>${esc(name(model.players.get(m.homeId)))}</span><b>${esc(m.homeScore)} : ${esc(m.awayScore)}</b><span>${esc(name(model.players.get(m.awayId)))}</span></button>`,
            )
            .join('')
        : '<p>Tu pojawią się zatwierdzone wyniki.</p>'
    }${button('tab', 'Pełny terminarz →', 'schedule')}</div>`;
  }
  function arena(state, session, league) {
    const p = S.ownPlayer(state, session);
    const model = S.competition(state, p?.leagueId && p.leagueId !== 'POOL' ? p.leagueId : league);
    const d = p ? E.profile(state, p, model) : null;
    const next =
      p && model.matches.find((m) => m.status === 'SCHEDULED' && [m.homeId, m.awayId].includes(p.id));
    const rival = next && model.players.get(next.homeId === p.id ? next.awayId : next.homeId);
    const pending =
      p && model.matches.filter((m) => m.status === 'PENDING' && [m.homeId, m.awayId].includes(p.id));
    const issue = state.competitions?.newsletter?.current;
    const wc = state.weeklyConfig;
    const deadline =
      next && wc?.deadlineDate && Math.ceil(next.round / (wc.roundsPerWeek || 4)) === Number(wc.currentWeek)
        ? db().getActiveDeadlineInfo(state, next.leagueId, next.round)
        : null;
    const urgent =
      deadline &&
      !deadline.isPassed &&
      deadline.deadlineEpochMs - Date.now() <= 86400000 &&
      window.SMPL_ALERTS.allows('MATCH');
    const awards = d?.awards.filter((a) => a.earned) || [];
    return `<section class="elite e-grid">
   <div class="e-stack">${d ? card(state, d) : `<article class="e-hero">${tag('SMPL / ELITE EDITION')}<div class="e-identity"><img src="img/elite91.svg" alt="" class="e-face"><h2>Arena ligi</h2></div>${button('tab', 'Tabela ligi', 'standings', 'e-primary')}</article>`}
   ${p ? `<div class="e-actions">${button('tab', 'Moja kariera', 'profile', 'e-primary')}${button('studio', 'Studio grafik', p.id)}${button('prefs', 'Alerty')}</div>` : ''}
   <article class="e-sheet e-game">${tag(next ? 'Następny mecz / K' + next.round : 'Centrum meczowe')}
   ${pending?.length ? button('match', 'W weryfikacji · ' + pending.length + ' →', pending[0].id) : ''}
   ${urgent ? `<p>Do końca terminu mniej niż doba · ${esc(deadline.deadlineDate)} o ${esc(deadline.deadlineTime)} (Warszawa)</p>` : ''}${rival ? `<h3>${esc(name(p))} <em>VS</em> ${esc(name(rival))}</h3><div class="e-actions">${button('match', 'Porównaj', next.id)}${button('submit', 'Zgłoś wynik', next.id, 'e-primary')}</div>` : `<h3>${p ? 'Brak kolejnego spotkania' : 'Terminarz i wyniki'}</h3><p>Sprawdź terminarz i komunikaty organizatora.</p>${button('tab', 'Otwórz mecze', 'schedule')}`}</article>
   ${d ? `<article class="e-sheet e-ai">${tag('Vanessa / analiza')}<p>${esc(S.analyse('Moja forma', state, session)?.answer)}</p><div class="e-actions">${button('ask', 'Moja forma z 10 meczów')}${button('ask', 'Mój rywal')}${button('ask', 'Ile brakuje mi do podium?')}</div></article>` : ''}</div>
   <div class="e-stack">${bulletin(model)}
   ${d ? `<article class="e-sheet">${tag('Odznaki / ' + awards.length + ' z ' + d.awards.length)}<h3>${esc(awards.at(-1)?.title || 'Twoje wyzwania')}</h3>${button('tab', 'Zobacz osiągnięcia', 'profile')}</article>` : ''}
   <article class="e-sheet">${tag('Redakcja SMPL')}<h3>${esc(issue?.title || 'Magazyn ligowy')}</h3>${issue ? `<p>${esc(issue.content)}</p>` : ''}${button('tab', 'Raport kolejki', 'magazine')}</article>
   ${db().isStrictAdminSession(session) ? button('studio', 'Studio ligi', '', 'e-primary') : ''}</div></section>`;
  }
  function line(data, label, invert = false) {
    if (!data.length) return `<p>${esc(label)} · brak danych</p>`;
    const values = data.map((x) => +x[1]),
      min = Math.min(...values, 0),
      max = Math.max(...values, 1);
    const pts = values.map((v, i) => [
      10 + (300 * i) / Math.max(1, values.length - 1),
      10 + 68 * (invert ? (v - min) / (max - min) : (max - v) / (max - min)),
    ]);
    return `<details class="e-chart"><summary>${esc(label)} <b>${values.at(-1)}</b></summary><p>${data.map(([l, v]) => esc(l) + ' · ' + esc(v)).join('  /  ')}</p></details>
    <svg viewBox="0 0 320 88" aria-hidden="true"><path d="M5 10H315M5 44H315M5 78H315" stroke="#394361" stroke-dasharray="3 5"/><polyline fill="none" stroke="currentColor" stroke-width="2.5" points="${pts.join(' ')}"/>${pts.map(([x, y]) => `<circle fill="currentColor" cx="${x}" cy="${y}" r="3"/>`).join('')}</svg>`;
  }
  function period(r, n) {
    const games = r.games.slice(-n);
    if (!games.length) return '<p>Brak zatwierdzonych meczów z gry.</p>';
    return `<div class="e-bars">${games.map((g) => `<div><span>${esc(g.gf)}<i style="height:${Math.min(g.gf * 19 + 2, 58)}px"></i></span><span>${esc(g.ga)}<i style="height:${Math.min(g.ga * 19 + 2, 58)}px"></i></span><b>${g.result}</b></div>`).join('')}</div><p>Gole zdobyte / stracone · od najstarszego meczu</p>${numbers(['Z', 'R', 'P'].map((k, i) => [['Wygrane', 'Remisy', 'Porażki'][i], games.filter((g) => g.result === k).length]))}`;
  }
  function radar(model, a, b) {
    if (!a || !b) return '<p>Brak rywala do porównania.</p>';
    const stats = [a, b].map((p) => S.record(model.matches, p.id));
    const h = stats[0].games.filter((g) => g.other === b.id);
    const metrics = ['Wygrane', 'Bez porażki', 'Czyste konta', 'Mecze z golem', 'Forma'];
    const series = stats.map((r) =>
      [r.wins, r.wins + r.draws, r.shutouts, r.games.filter((g) => g.gf > 0).length]
        .map((v) => Math.round((100 * v) / (r.games.length || 1)))
        .concat(Math.round((100 * r.points) / (3 * r.recent.length || 1))),
    );
    const point = (v, i) =>
      [
        100 + v * 0.85 * Math.sin((i * Math.PI * 2) / 5),
        96 - v * 0.85 * Math.cos((i * Math.PI * 2) / 5),
      ].join(',');
    const poly = (row, c) =>
      `<polygon stroke="${c}" stroke-width="2" fill="${c}" fill-opacity=".16" points="${row.map(point).join(' ')}"/>`;
    return `<p>${esc(name(a))} / ${esc(name(b))} · H2H w sezonie</p>${h.length ? numbers(['Z', 'R', 'P'].map((k, i) => [['Wygrane', 'Remisy', 'Porażki'][i], h.filter((g) => g.result === k).length])) : '<p>Bez bezpośrednich spotkań z gry.</p>'}
   ${
     stats.every((r) => r.games.length)
       ? `<div class="e-radar"><svg viewBox="0 0 200 180" aria-hidden="true">${[100, 66, 33]
           .map((n) =>
             poly(
               metrics.map(() => n),
               '#394563',
             ),
           )
           .join(
             '',
           )}${poly(series[0], '#42edff')}${poly(series[1], '#ca87ff')}</svg><div>${metrics.map((l, i) => `<p>${l}<br><b>${series[0][i]}%</b> / <em>${series[1][i]}%</em></p>`).join('')}</div></div>`
       : '<p>Radar pojawi się po rozegraniu spotkań przez obu graczy.</p>'
   }`;
  }
  function career(state, session) {
    const p = S.ownPlayer(state, session);
    if (!p?.leagueId || p.leagueId === 'POOL') return '';
    const d = E.profile(state, p),
      { r, model, past } = d;
    const history = E.timeline(state, model, p.id);
    const rivals = [...model.players.values()].filter((q) => q.id !== p.id && q.active !== false);
    const score = (g) => (g ? g.gf + ':' + g.ga + ' · ' + name(model.players.get(g.other)) : '–');
    return `<section class="elite e-stack">${card(state, d)}
   <div class="e-actions">${button('studio', 'Stwórz grafikę', p.id, 'e-primary')}${button('ask', 'Moje rekordy')}${button('prefs', 'Alerty')}</div>
   <div class="e-grid"><div class="e-sheet"><div class="e-stripe"><h3>Forma</h3><select id="e-period" aria-label="Ostatnie mecze">${[5, 10, 20].map((n) => `<option value="${n}">${n} meczów</option>`).join('')}</select></div>
   <div id="e-games">${period(r, 5)}</div><p>Najwyższe zwycięstwo · ${esc(score(r.biggest))}<br>Najwyższa porażka · ${esc(score(d.worst))}</p>
   ${line(
     history.map((x) => ['K' + x.round, x.points]),
     'Punkty po kolejkach',
   )}
   ${line(
     history.map((x) => ['K' + x.round, x.pos]),
     'Miejsce po kolejkach',
     true,
   )}
   <small>Rekonstrukcja według kolejki i aktualnych kar.</small>
   ${line(
     past.map((x) => ['S' + x.seasonNumber, x.PKT]),
     'Punkty w poprzednich sezonach',
   )}</div>
   <div class="e-sheet"><h3>Porównaj rywali</h3><select id="e-rival" aria-label="Rywal">${rivals.map((q) => `<option value="${esc(q.id)}">${esc(name(q))}</option>`).join('')}</select><div id="e-compare">${radar(model, p, rivals[0])}</div></div></div>
   <div class="e-sheet"><h3>Odznaki ELITE</h3><p>Postęp według potwierdzonych danych. Serie liczymy w bieżącym sezonie bez walkowerów.</p><div class="e-badges">${d.awards.map((a, i) => `<button data-elite="award" data-ref="${i}" class="${a.earned ? 'earned' : ''}"><small>${ranks[a.rarity]} · ${Math.min(a.value, a.goal)}/${a.goal}</small><strong>${a.title}</strong>${a.hint}</button>`).join('')}</div></div></section>`;
  }
  function close() {
    document.querySelectorAll('dialog.e-dialog[open]').forEach((el) => {
      el.close();
      el.remove();
    });
  }
  function dialog(title, html) {
    close();
    const el = document.createElement('dialog');
    el.className = 'elite e-dialog';
    el.setAttribute('aria-label', title);
    el.innerHTML = `<div class="e-stripe">${tag(title)}${button('close', 'Zamknij')}</div>${html}`;
    el.addEventListener('close', () => el.remove(), { once: true });
    document.body.append(el);
    el.showModal();
    return el;
  }
  function match(state, session, id) {
    const game = state.matches.find((m) => m.id === id);
    if (!game) return;
    const model = S.competition(state, game.leagueId),
      m = model.matches.find((g) => g.id === id);
    if (!m) return app().showToast('Brak dostępnych danych spotkania.', 'warning');
    const a = model.players.get(m.homeId),
      b = model.players.get(m.awayId);
    const recap = (p) => {
      const r = S.record(model.matches, p.id),
        row = model.rows.get(p.id);
      return `<div>${avatar(p)}<strong>${esc(name(p))}</strong>${form(r)}<p>${row?.M ? '#' + row.position + ' · ' + row.PKT + ' pkt' : 'Bez pozycji'}</p></div>`;
    };
    const done = E.final(m),
      can = allowed(m, session);
    const status = {
      SCHEDULED: 'Do rozegrania',
      PENDING: 'W weryfikacji',
      APPROVED: 'Zatwierdzony',
      WALKOVER: 'Walkower',
    }[m.status];
    const summary = [a, b]
      .map((p) => {
        const r = S.record(model.matches, p.id);
        return (
          name(p) +
          ' — ' +
          (r.recent.length
            ? r.points + ' z ' + 3 * r.recent.length + ' pkt z ostatnich spotkań'
            : 'brak meczów z gry')
        );
      })
      .join('. ');
    dialog(
      short(state, m.leagueId) + ' / K' + m.round,
      `<div class="e-game e-sheet"><div class="e-versus">${recap(a)}<em>${done ? esc(m.homeScore) + ':' + esc(m.awayScore) : 'VS'}</em>${recap(b)}</div><h3>${status}</h3>
   <div class="e-actions">${can && m.status === 'SCHEDULED' ? button('submit', 'Zgłoś wynik', id, 'e-primary') : ''}${can ? button('poster', 'Plakat', id) + button('var', 'Spór / VAR', id) : ''}</div></div>
   <div class="e-sheet e-ai">${tag('Vanessa / ' + (done ? 'podsumowanie' : 'zapowiedź'))}<p>${esc(summary)}.</p></div>${radar(model, a, b)}`,
    );
  }
  function award(state, session, index, level = false) {
    const p = S.ownPlayer(state, session);
    if (!p) return;
    const d = E.profile(state, p),
      a = d.awards[index];
    if (!a && !level) return;
    dialog(
      level ? 'Nowy poziom' : ranks[a.rarity],
      `<div class="e-celebrate"><img src="img/elite91.svg" alt=""><h2>${level ? esc(d.tier.tier.name) : a.title}</h2><p>${level ? 'Poziom ' + (d.tier.index + 1) : a.hint + ' · ' + Math.min(a.value, a.goal) + ' / ' + a.goal}</p>${level || a.earned ? button('share-award', 'Stwórz grafikę', level ? '' : a.title, 'e-primary') : 'Jeszcze przed Tobą'}</div>`,
    );
  }
  function celebrate(state, session) {
    const p = S.ownPlayer(state, session);
    if (
      !p ||
      !p.leagueId ||
      p.leagueId === 'POOL' ||
      document.hidden ||
      document.querySelector('dialog[open]')
    )
      return;
    const key = 'smpl.elite.badges.' + state.season + '.' + p.id;
    const { tier, awards } = E.profile(state, p);
    try {
      const old = JSON.parse(localStorage.getItem(key));
      const seen = new Set(old?.seen || []);
      const fresh = awards.findIndex((a) => a.earned && !seen.has(a.title));
      awards.filter((a) => a.earned).forEach((a) => seen.add(a.title));
      localStorage.setItem(
        key,
        JSON.stringify({ seen: [...seen], level: Math.max(tier.index, old?.level || 0) }),
      );
      if (old && (fresh >= 0 || tier.index > old.level) && window.SMPL_ALERTS.allows('PRIZE'))
        award(state, session, fresh, fresh < 0);
    } catch {}
  }
  function desk(state, league) {
    const { tests, percent } = E.readiness(state);
    return `<section class="elite e-sheet"><div class="e-stripe"><h3>Gotowość sezonu</h3>${tag(percent + '%')}</div><progress value="${percent}" max="100" aria-label="Gotowość sezonu"></progress>
   <p>Kontrola danych · bez zmiany daty i statusu rozgrywek. Procent oznacza udział zaliczonych kontroli.</p>
   <div class="e-badges">${tests.map(([label, ok, n, tab]) => button('admin', (ok ? '✓ ' : '! ') + label + (n !== '' ? ' · ' + n : ''), tab, ok ? 'earned' : 'check')).join('')}</div>
   <div class="e-actions">${button('audit', 'Dziennik administracji')}${button('studio', 'Studio ligi', '', 'e-primary')}${button('draft', 'Raport do akceptacji', league)}</div></section>`;
  }
  async function audit() {
    const el = dialog('Dziennik administracji', '<p>Wczytywanie…</p>');
    const res = await db()
      .fetchEliteAudit()
      .catch(() => null);
    if (!el.open || !db().isStrictAdminSession(db().getSession())) return;
    if (!res?.ok) {
      el.querySelector('p').textContent =
        'Nie można odczytać dziennika. Sprawdź sesję administracyjną i połączenie.';
      return;
    }
    const state = db().getState();
    const actions = {
      sync: 'Synchronizacja',
      admin_set_season_window: 'Okno zapisów',
      admin_set_countdown: 'Odliczanie',
      admin_set_maintenance: 'Przerwa techniczna',
      admin_release_round: 'Publikacja kolejki',
      admin_set_round_extension: 'Termin kolejki',
      admin_resolve_unplayed: 'Rozstrzygnięcie zaległości',
      admin_approve_pool: 'Akceptacja konta',
      player_profile_update: 'Profil',
      competition_action: 'Rozgrywki',
      snapshot_restore: 'Przywrócenie kopii',
      webhooks_save: 'Integracje',
      ai_config_save: 'Konfiguracja AI',
      master_grant_admin: 'Uprawnienia',
      admin_manual_register: 'Rejestracja ręczna',
      admin_set_s55_summary_visibility: 'Widoczność podsumowania',
    };
    const rows = res.events.map((r) => {
      const actor = state.admins?.find((a) => a.id === r.actor);
      const [group, id] = r.target.split(' / ');
      const m = group === 'matches' && state.matches.find((m) => m.id === id);
      const target = m
        ? 'K' +
          m.round +
          ' · ' +
          [m.homeId, m.awayId].map((pid) => name(state.players.find((p) => p.id === pid))).join(' – ') +
          ' · ' +
          id
        : r.target;
      return {
        ...r,
        actor: actor?.name ? actor.name + ' (' + r.actor + ')' : r.actor,
        action: actions[r.action] || r.action,
        target,
      };
    });
    el.querySelector('p').outerHTML =
      `<input type="search" aria-label="Szukaj w historii" placeholder="Administrator, obiekt, data"><select aria-label="Typ działania"><option value="">Wszystkie operacje</option>${[...new Set(rows.map((r) => r.action))].map((a) => `<option>${esc(a)}</option>`).join('')}</select><button id="e-csv">Pobierz CSV</button><div id="e-log"></div>`;
    const results = () =>
      rows.filter(
        (r) =>
          (!el.querySelector('select').value || el.querySelector('select').value === r.action) &&
          S.fold(Object.values(r).join(' ')).includes(S.fold(el.querySelector('input').value)),
      );
    const paint = () =>
      (el.querySelector('#e-log').innerHTML =
        results()
          .map(
            (r) =>
              `<article class="e-sheet"><strong>${esc(r.action)} · ${esc(r.target)}</strong><p>${esc(r.before)} → ${esc(r.after)} ${esc(r.reason)}<br>${esc(r.actor)} · ${esc(r.time)} · ${esc(r.result)}</p></article>`,
          )
          .join('') || '<p>Brak wpisów.</p>');
    el.oninput = paint;
    paint();
    el.querySelector('#e-csv').onclick = () => {
      if (!db().isStrictAdminSession(db().getSession())) return;
      const quote = (v) =>
        '"' +
        String(v ?? '')
          .replace(/^([\s]*[=+@-])/, "'$1")
          .replaceAll('"', '""') +
        '"';
      const csv = [
        'Data;Administrator;Operacja;Obiekt;Przed;Po;Powód;Wynik',
        ...results().map((r) =>
          [r.time, r.actor, r.action, r.target, r.before, r.after, r.reason, r.result].map(quote).join(';'),
        ),
      ].join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv' }));
      a.download = 'smpl-dziennik.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    };
  }
  function draft(title, body, ai = false) {
    const session = db().getSession();
    if (!db().isStrictAdminSession(session)) return;
    const el = dialog(
      'Redakcja / szkic',
      `<form><label>Tytuł<input required maxlength="120" name="title" value="${esc(title)}"></label><label>Treść<textarea rows="12" required maxlength="6000" name="content">${esc(body)}</textarea></label><p>Zamknięcie odrzuci szkic.</p><button class="e-primary">Zatwierdź i opublikuj w SMPL</button></form>`,
    );
    el.querySelector('form').onsubmit = (event) => {
      event.preventDefault();
      if (!db().isStrictAdminSession(db().getSession()) || session.adminId !== db().getSession().adminId)
        return close();
      if (app().adminPublishNewsletter(event, ai)) close();
    };
  }
  let studioLoading;
  async function studio(opts) {
    if (!window.SMPL_POSTER) {
      studioLoading ||= new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'js/elite-studio.js?v=91';
        script.onload = resolve;
        script.onerror = reject;
        document.head.append(script);
      });
      try {
        await studioLoading;
      } catch {
        studioLoading = null;
        app().showToast('Nie udało się otworzyć studia.', 'error');
        return;
      }
    }
    window.SMPL_POSTER.open(opts, dialog);
  }
  document.addEventListener('change', (event) => {
    if (!['e-rival', 'e-period'].includes(event.target.id)) return;
    const state = db().getState(),
      p = S.ownPlayer(state, db().getSession());
    if (!p) return;
    const model = S.competition(state, p.leagueId);
    if (event.target.id === 'e-period')
      document.querySelector('#e-games').innerHTML = period(
        S.record(model.matches, p.id),
        Number(event.target.value),
      );
    else
      document.querySelector('#e-compare').innerHTML = radar(model, p, model.players.get(event.target.value));
  });
  document.addEventListener(
    'click',
    (event) => {
      const b = event.target.closest('[data-elite]');
      if (!b) return;
      if (b.closest('#smpl-notif-center-root')) app().closeNotificationsCenterModal();
      const state = db().getState(),
        session = db().getSession(),
        id = b.dataset.ref;
      const m = state.matches.find((m) => m.id === id);
      const admin = db().isStrictAdminSession(session);
      switch (b.dataset.elite) {
        case 'tab':
          app().switchTab(id);
          break;
        case 'ask':
          app().askAiQuickPrompt(b.textContent);
          break;
        case 'match':
          match(state, session, id);
          break;
        case 'close':
          close();
          break;
        case 'submit':
          if (m?.status === 'SCHEDULED' && allowed(m, session)) {
            close();
            app().prefillMatchSubmission(id);
          }
          break;
        case 'var':
          if (m && allowed(m, session)) {
            close();
            app().openMatchDisputeModal(id);
          }
          break;
        case 'award':
          award(state, session, +id);
          break;
        case 'share-award':
          studio({ award: id });
          break;
        case 'studio':
          studio({ player: id });
          break;
        case 'poster':
          studio({ match: id });
          break;
        case 'prefs':
          window.SMPL_ALERTS.settings(dialog);
          break;
        case 'admin':
          if (admin) app().setAdminSubTab(id);
          break;
        case 'audit':
          if (admin) audit();
          break;
        case 'draft':
          if (admin) {
            const model = S.competition(state, id);
            const round = E.news(model)[0]?.round;
            if (!round) return app().showToast('Brak wyników w tej lidze.', 'warning');
            const report = S.roundReport(model, round);
            draft(short(state, id) + ' · Kolejka ' + round, [report.summary, ...report.lines].join('\n'));
          }
          break;
      }
    },
    true,
  );
  return { arena, career, desk, draft, close, celebrate, bulletin };
})();
