/* On-demand canvas. No remote avatar downloads, no automatic posting. */
window.SMPL_POSTER = (() => {
  const S = window.SMPL_STATS,
    E = window.SMPL_ELITE_STATS,
    db = window.SMPL_DB;
  const name = (p) => p?.name || p?.nick || 'Gracz';
  const formats = [
    [1080, 1080],
    [1080, 1350],
    [1080, 1920],
    [1920, 1080],
  ];
  const templates = {
    player: 'Karta zawodnika',
    record: 'Rekord osobisty',
    award: 'Osiągnięcie',
    duel: 'Porównanie',
    match: 'Zapowiedź / wynik',
    season: 'Podsumowanie sezonu',
    table: 'Tabela ligi',
    round: 'Raport kolejki',
    star: 'Zawodnik kolejki',
    champ: 'Mistrzostwo',
    up: 'Awans',
    down: 'Spadek',
    notice: 'Komunikat administracji',
  };
  const options = (select, list, value) => {
    select.replaceChildren(...list.map(([id, text]) => new Option(text, id)));
    if (list.some((x) => x[0] === value)) select.value = value;
  };
  function open(opts, dialog) {
    const state = db.getState(),
      session = db.getSession(),
      admin = db.isStrictAdminSession(session),
      own = S.ownPlayer(state, session);
    if (!admin && !own) return;
    const el = dialog(
      'SMPL / Media Studio',
      `<div class="e-tools">${[
        ['player', 'Zawodnik'],
        ['type', 'Szablon'],
        ['match', 'Spotkanie'],
        ['badge', 'Odznaka'],
        ['format', 'Format'],
        ['theme', 'Kolory'],
      ]
        .map(([id, t]) => `<label>${t}<select id="poster-${id}"></select></label>`)
        .join('')}</div>
    <label>Podpis<input maxlength="84" placeholder="Opcjonalny opis"></label>
    <canvas aria-label="Podgląd grafiki"></canvas><p role="status"></p><div class="e-actions"><button class="e-primary" id="poster-save">Pobierz PNG</button><button id="poster-share">Udostępnij</button></div>`,
    );
    const $ = (id) => el.querySelector('#poster-' + id);
    const canvas = el.querySelector('canvas'),
      status = el.querySelector('p'),
      caption = el.querySelector('input');
    const players = admin
      ? state.players.filter(
          (p) =>
            !p.isBye &&
            !window.SMPL_ENGINE.isPlaceholderPlayer(p) &&
            p.leagueId !== 'POOL' &&
            p.active !== false,
        )
      : [own];
    const requested = state.matches.find((m) => m.id === opts.match);
    options(
      $('player'),
      players.map((p) => [p.id, name(p) + ' · ' + p.leagueId]),
      opts.player || requested?.homeId,
    );
    $('player').parentElement.hidden = !admin;
    options(
      $('type'),
      Object.entries(templates).slice(0, admin ? undefined : 6),
      opts.match ? 'match' : opts.award ? 'award' : 'player',
    );
    options(
      $('format'),
      formats.map(([w, h], i) => [i, w + ' × ' + h]),
    );
    options($('theme'), [
      ['#56f6ff', 'Neon'],
      ['#ffda78', 'Złoto'],
      ['#df97ff', 'Fiolet'],
    ]);
    const logo = new Image(),
      stadium = new Image(),
      portrait = new Image();
    logo.src = 'img/elite91.svg';
    stadium.src = 'img/arena89.webp';
    let d,
      games = [],
      badges = [];
    function update() {
      const p = players.find((p) => p.id === $('player').value);
      if (!p) return;
      d = E.profile(state, p);
      portrait.removeAttribute('src');
      if (/^data:image\/(?:png|jpeg|webp);base64,/i.test(p.avatar || '')) portrait.src = p.avatar;
      games = d.model.matches.filter((m) => [m.homeId, m.awayId].includes(p.id));
      options(
        $('match'),
        games.map((m) => [
          m.id,
          'K' +
            m.round +
            ' · ' +
            name(d.model.players.get(m.homeId)) +
            ' – ' +
            name(d.model.players.get(m.awayId)),
        ]),
        opts.match,
      );
      badges = d.awards.filter((a) => a.earned);
      options(
        $('badge'),
        badges.map((a) => [a.title, a.title]),
        opts.award,
      );
    }
    function contents(type) {
      const { p, model, r, tier, row } = d;
      const m = games.find((x) => x.id === $('match').value);
      const league = state.leagues[p.leagueId]?.shortName || p.leagueId;
      const stats = `${r.wins} Z   /   ${r.draws} R   /   ${r.losses} P`;
      const head = name(p),
        sub = templates[type];
      if (type === 'award') return badges.length && [sub, $('badge').value, head];
      if (type === 'record')
        return r.games.length && [sub, head, `${r.longest} bez porażki   /   ${r.shutouts} czystych kont`];
      if (type === 'season')
        return row?.M && [sub, head, `${row.PKT} pkt   /   ${row.M} meczów   /   ${row.BZ}:${row.BS}`];
      if (['match', 'duel'].includes(type)) {
        if (!m) return;
        const a = model.players.get(m.homeId),
          b = model.players.get(m.awayId);
        const h = S.record(model.matches, a.id).games.filter((g) => g.other === b.id);
        if (type === 'duel')
          return [
            'H2H / ' + league,
            name(a) + ' vs ' + name(b),
            h.length
              ? ['Z', 'R', 'P'].map((k) => h.filter((g) => g.result === k).length).join('   /   ') +
                '   Z–R–P'
              : 'Pierwsze spotkanie sezonu',
          ];
        return [
          'Kolejka ' + m.round + ' / ' + league,
          E.final(m) ? m.homeScore + ' : ' + m.awayScore + (m.status === 'WALKOVER' ? ' WO' : '') : 'VS',
          name(a) + '   /   ' + name(b),
        ];
      }
      if (!admin && type !== 'player') return;
      if (type === 'table') {
        const start = Math.floor(Math.max(0, model.standings.indexOf(row)) / 6) * 6;
        return [
          sub + ' / ' + (start + 1) + '–' + Math.min(start + 6, model.standings.length),
          league,
          ...model.standings
            .slice(start, start + 6)
            .map(
              (x) => x.position + '.  ' + name(model.players.get(x.playerId)) + '    /    ' + x.PKT + ' pkt',
            ),
        ];
      }
      if (type === 'round') {
        const round = E.news(model)[0]?.round;
        if (!round) return;
        const report = S.roundReport(model, round);
        return [
          league,
          'Kolejka ' + round,
          report.results.length +
            ' z ' +
            report.all.length +
            ' wyników   /   ' +
            report.goals +
            ' goli z gry',
        ];
      }
      if (type === 'notice') return [sub, 'SMPL', league];
      if (['star', 'champ', 'up', 'down'].includes(type)) return [sub, head, league];
      return [league, head, 'POZ. ' + (tier.index + 1) + '   /   ' + tier.xp + ' XP   /   ' + stats];
    }
    function paint() {
      const type = $('type').value;
      $('match').parentElement.hidden = !['match', 'duel'].includes(type);
      $('badge').parentElement.hidden = type !== 'award';
      const lines = d && contents(type);
      canvas.hidden = $('save').disabled = $('share').disabled = !lines;
      status.textContent = lines
        ? admin && ['star', 'champ', 'up', 'down', 'notice'].includes(type)
          ? 'Szablon ręczny. Sprawdź treść przed udostępnieniem.'
          : ''
        : 'Brak danych dla tego szablonu.';
      if (!lines) return;
      const [w, h] = formats[+$('format').value],
        c = canvas.getContext('2d'),
        accent = $('theme').value;
      canvas.width = w;
      canvas.height = h;
      const grad = c.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#10173b');
      grad.addColorStop(0.52, '#03081b');
      grad.addColorStop(1, '#461470');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      if (stadium.naturalWidth) {
        c.globalAlpha = 0.4;
        c.drawImage(stadium, (w - h * 3) / 2, 0, h * 3, h);
        c.globalAlpha = 1;
      }
      c.strokeStyle = accent;
      c.lineWidth = 4;
      c.strokeRect(40, 40, w - 80, h - 80);
      for (let i = 0; i < 5; i++) {
        c.fillStyle = accent;
        c.save();
        c.translate(70 + i * 26, 66);
        c.transform(1, 0, -0.4, 1, 0, 0);
        c.fillRect(0, 0, 14, 44);
        c.restore();
      }
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      function write(str, y, size, color = '#fff') {
        do {
          c.font = '900 ' + size + 'px Arial, sans-serif';
          size -= 2;
        } while (c.measureText(str).width > w - 172 && size > 26);
        c.fillStyle = color;
        c.fillText(str, w / 2, y, w - 172);
      }
      const photo =
        portrait.naturalWidth && ['player', 'record', 'season', 'award'].includes(type) ? portrait : logo;
      if (photo.naturalWidth) {
        c.save();
        c.beginPath();
        c.arc(w / 2, h * 0.075 + 106, 100, 0, Math.PI * 2);
        c.clip();
        const size = Math.min(photo.naturalWidth, photo.naturalHeight);
        c.drawImage(
          photo,
          (photo.naturalWidth - size) / 2,
          (photo.naturalHeight - size) / 2,
          size,
          size,
          w / 2 - 100,
          h * 0.075 + 6,
          200,
          200,
        );
        if (photo === portrait) c.stroke();
        c.restore();
      }
      write(lines[0].toUpperCase(), h * 0.3, 44, accent);
      write(lines[1], h * 0.414, lines.length > 3 ? 74 : 125);
      lines
        .slice(2)
        .forEach((l, i) =>
          write(l, h * (lines.length > 3 ? 0.505 + i * 0.052 : 0.56), lines.length > 3 ? 42 : 52),
        );
      const txt = caption.value.trim();
      const split =
        txt.length > 40 ? (txt.lastIndexOf(' ', 44) > 18 ? txt.lastIndexOf(' ', 44) : 42) : txt.length;
      write(txt.slice(0, split), h * 0.82, 36);
      write(txt.slice(split).trim(), h * 0.862, 36);
      write('SMPL    /    ELITE EDITION    •    S' + state.season, h * 0.923, 32, accent);
    }
    update();
    paint();
    logo.onload = portrait.onload = stadium.onload = paint;
    el.oninput = (e) => {
      if (e.target === $('player')) update();
      paint();
    };
    const download = (blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'SMPL-Elite.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    };
    function exportFile(share) {
      const now = db.getSession();
      if (
        !el.open ||
        canvas.hidden ||
        (admin ? !db.isStrictAdminSession(now) : S.ownPlayer(db.getState(), now)?.id !== d.p.id)
      )
        return;
      canvas.toBlob(async (blob) => {
        if (!blob) {
          status.textContent = 'Nie udało się utworzyć pliku.';
          return;
        }
        if (share) {
          try {
            const files = [new File([blob], 'SMPL-Elite.png', { type: 'image/png' })];
            if (navigator.canShare?.({ files })) {
              await navigator.share({ files });
              return;
            }
          } catch (err) {
            if (err.name === 'AbortError') return;
          }
          status.textContent = 'Udostępnianie niedostępne. Zapisuję PNG.';
        }
        download(blob);
      });
    }
    $('save').onclick = () => exportFile(false);
    $('share').onclick = () => exportFile(true);
    el.addEventListener(
      'close',
      () => {
        canvas.width = canvas.height = 1;
        logo.onload = portrait.onload = stadium.onload = null;
      },
      { once: true },
    );
  }
  return { open };
})();
