/* Projections only. A score correction replaces its news item without a write or a second award. */
window.SMPL_ELITE_STATS = (() => {
  const S = window.SMPL_STATS;
  const final = (m) => ['APPROVED', 'WALKOVER'].includes(m.status);
  function news(model) {
    const seen = new Set();
    return model.matches
      .slice()
      .reverse()
      .filter((m) => {
        if (!m.id || seen.has(m.id)) return false;
        seen.add(m.id);
        return final(m);
      });
  }
  function profile(state, p, model = S.competition(state, p.leagueId)) {
    const r = S.record(model.matches, p.id);
    const tier = window.SMPL_RANKS.getTierForXp(window.SMPL_RANKS.getPlayerXp(p, state));
    const past = (S.dossier(state, p)?.seasonRecords || [])
      .filter((y) => !y.inProgress && +y.seasonNumber < +state.season)
      .sort((a, b) => a.seasonNumber - b.seasonNumber);
    const titles = past.filter((y) => y.leagueId === 'L1' && +y.pos === 1 && +y.M > 0).length;
    const sum = (k) => past.reduce((total, row) => total + Math.max(0, +row[k] || 0), 0);
    const worst = r.games.filter((g) => g.ga > g.gf).sort((a, b) => b.ga - b.gf - (a.ga - a.gf))[0];
    const winsByTwo = r.games.filter((g) => g.gf - g.ga >= 2);
    const dominant = winsByTwo.some((g) =>
      winsByTwo.some((h) => h.other === g.other && h.m.homeId !== g.m.homeId),
    );
    const awards = [
      ['Pierwsza krew', 'Wygrany mecz', r.wins + sum('W'), 1, 0],
      ['Nie do zatrzymania', 'Wygrane z rzędu w sezonie', r.bestRun, 5, 3],
      ['Niezwyciężony', 'Mecze bez porażki z rzędu w sezonie', r.longest, 10, 4],
      ['Snajper', 'Bramki w karierze', r.goals + sum('BZ'), 100, 2],
      ['Mur', 'Czyste konta w sezonie', r.shutouts, 10, 2],
      [
        'Dominator',
        'Wygrane 2:0 u siebie i na wyjeździe z tym samym rywalem',
        dominant ? 2 : winsByTwo.length ? 1 : 0,
        2,
        3,
      ],
      ['Weteran', 'Mecze w karierze', r.games.length + sum('M'), 100, 2],
      ['Mistrz', 'Zakończone sezony na szczycie L1', titles, 1, 4],
      ['Kolekcjoner', 'Trofea w gablocie', p.trophies?.length || 0, 10, 1],
      ['Legenda SMPL', 'Mistrzostwa L1', titles, 3, 5],
    ].map(([title, hint, value, goal, rarity]) => ({
      title,
      hint,
      value,
      goal,
      rarity,
      earned: value >= goal,
    }));
    return { p, r, model, past, tier, awards, worst, row: model.rows.get(p.id) };
  }
  function timeline(state, model, id) {
    const rounds = [...new Set(news(model).map((m) => +m.round))].sort((a, b) => a - b);
    return rounds.flatMap((round) => {
      const matches = state.matches.filter(
        (m) => m.leagueId === model.league && final(m) && +m.round <= round,
      );
      const row = window.SMPL_ENGINE.calculateStandings({ ...state, matches }, model.league).find(
        (p) => p.playerId === id,
      );
      return row?.M ? [{ round, pos: row.position, points: row.PKT }] : [];
    });
  }
  function readiness(state) {
    const active = state.players.filter(
      (p) => p.active !== false && !p.isBye && !window.SMPL_ENGINE.isPlaceholderPlayer(p),
    );
    const leagues = window.SMPL_DB.getActiveLeagueIds(state);
    const ids = active.map((p) => p.id);
    const nicks = active.map((p) => S.fold(p.nick).trim()).filter(Boolean);
    const errors = [],
      small = [];
    for (const l of leagues) {
      const team = active.filter((p) => p.leagueId === l);
      if (team.length < 2) small.push(l);
      const games = state.matches.filter((m) => m.leagueId === l && !m.isByeWalkover);
      const pairs = new Set(games.map((m) => JSON.stringify([m.homeId, m.awayId])));
      if (
        team.length < 2 ||
        games.length !== pairs.size ||
        team.some((p) => team.some((q) => p !== q && !pairs.has(JSON.stringify([p.id, q.id]))))
      )
        errors.push(l);
    }
    const missing = active.filter((p) => !leagues.includes(p.leagueId)).length;
    const disputes = (state.competitions?.matchDisputes || []).filter((d) => d.status === 'PENDING').length;
    const tests = [
      ['Konta aktywne', !!ids.length && ids.every(Boolean), ids.length, 'recruitment'],
      ['Przydział do lig', !missing, missing + ' poza ligami', 'recruitment'],
      [
        'Unikalne ID i loginy',
        new Set(ids).size === ids.length && new Set(nicks).size === nicks.length,
        '',
        'recruitment',
      ],
      ['Minimum dwóch graczy w lidze', !!leagues.length && !small.length, small.join(', '), 'recruitment'],
      ['Pary dom i wyjazd', !!leagues.length && !errors.length, errors.join(', '), 'schedule'],
      ['Otwarte sprawy VAR', !disputes, disputes, 'tribunal'],
      [
        'Archiwum i gabloty',
        !!S.champions(state).length && active.every((p) => !p.trophies || Array.isArray(p.trophies)),
        '',
        'overview',
      ],
    ];
    return { tests, percent: Math.round((100 * tests.filter((t) => t[1]).length) / tests.length) };
  }
  return { profile, news, readiness, timeline, final };
})();
