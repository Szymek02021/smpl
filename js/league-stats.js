/* SMPL: read-only projections. Official positions and points always come from the league engine. */
window.SMPL_STATS = (() => {
  'use strict';
  const engine = window.SMPL_ENGINE;
  const eligible = p => !!p && !p.isBye && !engine.isPlaceholderPlayer(p);
  const ownPlayer = (state, session) => session?.isPlayerAuthenticated && !session.isGuest
    ? state.players.find(p => p.id === session.activePlayerId && p.active !== false && eligible(p)) : null;
  const order = (a,b) => a.round - b.round || (a.legNumber || 1) - (b.legNumber || 1) ||
    String(a.id).localeCompare(String(b.id));
  const pair = (m,id) => m.homeId === id || m.awayId === id;
  const final = m => ['APPROVED','WALKOVER'].includes(m.status) &&
    [m.homeScore,m.awayScore].every(v => v != null && v !== '' && Number.isInteger(+v) && +v >= 0);
  const fold = text => String(text || '').toLowerCase().replace(/ł/g,'l').normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'').trim();

  function competition(state, league, table) {
    const players = new Map(state.players.filter(p=>eligible(p) && p.leagueId===league).map(p => [p.id,p]));
    const standings = (table || engine.calculateStandings(state,league)).filter(r => players.has(r.playerId));
    const rows = new Map(standings.map(r => [r.playerId,r]));
    const matches = state.matches.filter(m => m.leagueId === league && !m.isByeWalkover &&
      players.has(m.homeId) && players.has(m.awayId) && m.homeId !== m.awayId &&
      +m.round > 0 && (final(m) || ['SCHEDULED','PENDING'].includes(m.status))).sort(order);
    return { league, players, rows, standings, matches };
  }

  function record(matches,id) {
    // Byes and administrative scores cannot set sporting records.
    const played = matches.filter(m => m.status === 'APPROVED' && final(m) && !m.isByeWalkover && pair(m,id)).sort(order);
    let wins = 0, draws = 0, goals = 0, conceded = 0, shutouts = 0;
    let unbeaten = 0, longest = 0, run = 0, bestRun = 0, biggest = null;
    const games = played.map(m => {
      const home = m.homeId === id;
      const gf = Number(home ? m.homeScore : m.awayScore);
      const ga = Number(home ? m.awayScore : m.homeScore);
      const result = gf > ga ? 'Z' : gf === ga ? 'R' : 'P';
      const game = {m,gf,ga,result,other:home ? m.awayId : m.homeId};
      wins += +(gf > ga);
      draws += +(gf === ga);
      goals += gf;
      conceded += ga;
      shutouts += +(ga === 0);
      unbeaten = gf >= ga ? unbeaten+1 : 0;
      run = gf > ga ? run+1 : 0;
      longest = Math.max(longest,unbeaten);
      bestRun = Math.max(bestRun,run);
      if (gf > ga && (!biggest || gf-ga > biggest.gf-biggest.ga)) biggest = game;
      return game;
    });
    const recent = games.slice(-5);
    const points = recent.reduce((a,g) => a + (g.gf > g.ga ? 3 : g.gf === g.ga ? 1 : 0),0);
    return {games, recent, points, wins, draws, losses:games.length-wins-draws, goals, conceded,
      shutouts, unbeaten, longest, bestRun, biggest};
  }

  function roundReport(model, number) {
    const all = model.matches.filter(m => +m.round === +number);
    const results = all.filter(final);
    const played = results.filter(m => m.status === 'APPROVED');
    const goals = played.reduce((sum,m) => sum + Number(m.homeScore) + Number(m.awayScore),0);
    const outstanding = all.filter(m => m.status === 'SCHEDULED');
    const pending = all.filter(m => m.status === 'PENDING').length;
    const names = id => model.players.get(id)?.name || model.players.get(id)?.nick || 'Gracz';
    const score = m => `${names(m.homeId)} ${m.homeScore}:${m.awayScore} ${names(m.awayId)}${m.status==='WALKOVER'?' (WO)':''}`;
    const best = played.slice().sort((a,b) => (+b.homeScore + +b.awayScore) - (+a.homeScore + +a.awayScore))[0];
    const complete = all.length > 0 && results.length === all.length;
    const text = [];
    if (!all.length) text.push('Terminarz tej kolejki nie został jeszcze opublikowany.');
    else if (!results.length) text.push('Czekamy na pierwsze zatwierdzone wyniki.');
    else {
      text.push(complete ? 'Kolejka zamknięta.' : `Znamy już wyniki ${results.length} z ${all.length} spotkań.`);
      if (best && goals) {
        const draws=played.filter(m=>+m.homeScore===+m.awayScore).length;
        const maxGoals=+best.homeScore + +best.awayScore;
        const ties=played.filter(m=>+m.homeScore + +m.awayScore===maxGoals);
        if (played.length===1) text.push(`Wynik z boiska — ${score(best)}.`);
        else if (ties.length===1) text.push(`Najwięcej goli padło w spotkaniu ${score(best)}.`);
        else if (maxGoals===1) text.push('Żaden mecz nie przyniósł więcej niż jednej bramki.');
        else {
          const unit = [2,3,4].includes(maxGoals%10) && ![12,13,14].includes(maxGoals%100) ? 'gole' : 'goli';
          text.push(`W ${ties.length} spotkaniach padło po ${maxGoals} ${unit}. To najwięcej w tej kolejce.`);
        }
        text.push(`Gole z gry — ${goals}. Remisy — ${draws}.`);
      }
      if (played.length && !goals) text.push('Wszystkie rozegrane spotkania zakończyły się bez bramek.');
      if (played.length !== results.length) text.push(`Walkowery: ${results.length-played.length}.`);
    }
    if (pending) text.push(`Wyniki w weryfikacji: ${pending}.`);
    // Pick a close, high-ranked pairing. At kickoff tie-break with schedule order, not invented form.
    const pool = outstanding.length ? outstanding : played;
    const rating = m => {
      const a = model.rows.get(m.homeId), b = model.rows.get(m.awayId);
      if (!a?.M || !b?.M) return Number.MAX_SAFE_INTEGER;
      return Math.abs(a.PKT-b.PKT)*2 + a.position + b.position;
    };
    const feature = pool.slice().sort((a,b) => rating(a)-rating(b) || order(a,b))[0];
    return {number,all,results,played,goals,pending,complete,feature,summary:text.join(' '),
      lines:results.map(score), left:outstanding.length};
  }

  function champions(state) {
    const seasons = state.historicalSeasons?.length ? state.historicalSeasons : window.SMPL_ARCHIVE_DATA?.HISTORICAL_SEASONS || [];
    const bySeason = new Map();
    for (const season of seasons) {
      const number = +season.seasonNumber;
      if (!number || season.inProgress || number > Number(state.season) || bySeason.has(number)) continue;
      const rows = season.leagues?.L1;
      if (!Array.isArray(rows)) continue;
      const champion = rows.find(row => +row.pos === 1 && +row.M > 0 && row.name && eligible(row));
      if (champion) bySeason.set(number,{number,...champion});
    }
    return [...bySeason.values()].sort((a,b)=>b.number-a.number);
  }

  function dossier(state,player) {
    const key = player.historicalArchiveName || player.name;
    return engine.findArchiveDossierByName(state,key,player.name);
  }

  function medals(state,player,stats) {
    const items = [];
    const add = (id,title,caption) => items.push({id,title,caption});
    if (stats.games.length) add('debut','Debiut w sezonie','Pierwszy zatwierdzony mecz');
    if (stats.wins) add('win','Pierwsze zwycięstwo','Pierwsze trzy punkty z gry');
    if (stats.shutouts) add('clean','Czyste konto','Spotkanie bez straconej bramki');
    if (stats.bestRun >= 3) add('triple','Hat-trick zwycięstw','Trzy wygrane z rzędu');
    for (const n of [10,25,50,100]) {
      if (stats.goals >= n) add('goals-'+n,`${n} goli`,'Bramki w bieżącym sezonie');
    }
    // Never infer a title/promotion from a provisional table position.
    for (const t of (Array.isArray(player.trophies) ? player.trophies : []).slice().reverse()) {
      if (!t?.title || /^(TR_HIST_|ARCH_)/.test(t.id || '')) continue;
      const season = String(t.season ?? '').match(/^(?:S(?:ezon)?\s*)?(\d+)$/i);
      if (season && (+season[1] === +state.season ||
          (+season[1] === +state.season-1 && String(t.id).startsWith('TR_ARCH_S'+season[1]+'_')))) {
        add('trophy-'+(t.id || t.title),t.title,'Wyróżnienie ligowe · Sezon '+season[1]);
      }
    }
    if (Array.isArray(player.notifications) && player.notifications.some(n=>
      n?.id==='NOTIF_ROLL_'+state.season+'_'+player.id && /AWANS przed Sezonem/.test(n.text))) {
      add('promotion','Awans do wyższej ligi','Sezon '+state.season+' · '+(state.leagues?.[player.leagueId]?.shortName || player.leagueId));
    }
    return items;
  }

  function analyse(question,state,session) {
    const q = fold(question);
    const type = /podium/.test(q) && /punkt|braku|strat/.test(q) ? 'podium'
      : /najgorsz.*bilans|najtrudniejsz.*rywal/.test(q) ? 'worst'
      : /moj(?:a|ej|e|ą)? (?:ostatni\w* )?form|jak (?:mi idzie|gram)|analizuj.*form|jaka mam forme/.test(q) ? 'form'
      : /moj\w* rekord|rekordy osobiste|moj\w* seri/.test(q) ? 'records'
      : /moj\w* (?:najblizsz\w* |nastepn\w* )?(?:rywal|przeciwnik)|z kim gram|kto jest moim rywalem|analizuj.*rywal/.test(q) ? 'rival' : '';
    if (!type) return null;
    const player = ownPlayer(state,session);
    const reply = (title,answer) => ({title,answer,personal:true,matched:true,confidence:100,related:[]});
    if (!player?.leagueId) return reply('Twoje statystyki','Analiza jest dostępna po zalogowaniu na konto zawodnika przypisanego do ligi.');
    const model = competition(state,player.leagueId);
    const stats = record(model.matches,player.id);
    const n = /20|dwudziest/.test(q) ? 20 : /10|dziesi/.test(q) ? 10 : 5;
    const recent = stats.games.slice(-n);
    const line = recent.map(g=>g.result).join(' · ');
    const title = `${player.nick || player.name} · sezon ${state.season}`;
    if (type === 'podium') {
      const me=model.rows.get(player.id), third=model.standings[2];
      if (!third || !me?.M) return reply(title,'Brak danych do porównania z podium.');
      return reply(title,me.position<=3 ? 'Jesteś na podium!' : 'Do wyniku trzeciego miejsca brakuje Ci '+Math.max(0,third.PKT-me.PKT)+' pkt. Przy remisie decydują zasady klasyfikacji.');
    }
    if (type === 'worst' && recent.length) {
      const rivals = [...new Set(stats.games.map(g=>g.other))].map(id=>{
        const games=stats.games.filter(g=>g.other===id);
        return {id,balance:games.filter(g=>g.result==='Z').length-games.filter(g=>g.result==='P').length};
      }).sort((a,b)=>a.balance-b.balance);
      const tied = rivals.filter(x=>x.balance===rivals[0].balance);
      return reply(title,'Najniższy bilans w tym sezonie (wygrane minus porażki): '+tied.map(x=>model.players.get(x.id).name).join(', ')+' · '+tied[0].balance+'. Archiwum tabel nie daje pełnej historii spotkań.');
    }
    if (type === 'rival') {
      const next = model.matches.find(m=>m.status === 'SCHEDULED' && pair(m,player.id));
      if (!next) return reply(title,'W terminarzu nie ma teraz kolejnego spotkania do rozegrania.');
      const rival = model.players.get(next.homeId === player.id ? next.awayId : next.homeId);
      const other = record(model.matches,rival.id);
      const head = stats.games.filter(g=>g.other === rival.id);
      return reply(title,`Kolejka ${next.round} · ${rival.name || rival.nick}.\n`+
        (other.games.length ? `Forma rywala: ${other.recent.map(g=>g.result).join(' · ')}. Punkty z gry: ${other.points}/${3*other.recent.length}.` : 'Rywal nie ma jeszcze zatwierdzonych spotkań.')+
        (head.length ? `\nTwój bilans z tym rywalem w sezonie (Z–R–P): ${['Z','R','P'].map(k=>head.filter(g=>g.result===k).length).join('–')}.` : '\nW tym sezonie nie macie jeszcze zatwierdzonego meczu z gry.'));
    }
    if (!recent.length) return reply(title,'Po pierwszym zatwierdzonym meczu pokażę Ci formę i rekordy. Walkowery pomijam.');
    if (type === 'records') return reply(title,`Najdłuższa seria bez porażki: ${stats.longest}. Wygrane z rzędu: ${stats.bestRun}. Czyste konta: ${stats.shutouts}.`+
      (stats.biggest ? `\nNajwyższa wygrana: ${stats.biggest.gf}:${stats.biggest.ga} z ${model.players.get(stats.biggest.other).name} (kolejka ${stats.biggest.m.round}).` : ''));
    const gf = recent.reduce((a,g)=>a+g.gf,0), ga = recent.reduce((a,g)=>a+g.ga,0);
    const hint = !ga ? 'W tym okresie nie tracisz bramek.' : gf < ga ? 'Tracisz więcej goli, niż strzelasz. Przyjrzyj się stratom piłki po własnych atakach.' : 'Bilans bramek jest na plusie lub równy. Porównaj też formę kolejnego rywala.';
    return reply(title,`Ostatnie mecze według kolejki: ${line}. Punkty z gry: ${recent.reduce((sum,g)=>sum+(g.result==='Z'?3:g.result==='R'?1:0),0)}/${recent.length*3}. Bramki: ${gf}:${ga}.\n${hint}`);
  }
  // The old S56 countdown and the spreadsheet estimate were superseded by
  // the postponement. Keep the saved settings intact for the organizers.
  function publishedDate(state,cfg) {
    const date=state.portalSettings?.seasonCountdown?.targetDate;
    if (!date || date!==cfg?.targetDate) return false;
    const season=Number(cfg.season || state.season);
    if (season < Number(state.season)) return false;
    return season!==56 || date>'2026-12-23';
  }
  return {publishedDate,competition, record, roundReport, champions, ownPlayer, dossier, medals, analyse, fold};
})();
