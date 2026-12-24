/* Same rules in the page and in the background worker, per installation. */
self.SMPL_ALERTS = (() => {
  const key = 'smpl.elite.alerts',
    cacheKey = './__smpl_elite_alerts';
  const labels = {
    matches: 'Mecze i kolejki',
    chat: 'Czat i wiadomości',
    var: 'Spory i kary',
    prize: 'Trofea i poziomy',
    news: 'Ogłoszenia',
  };
  function category(type) {
    if (/^DM|CHAT|MESSAGE|MENTION/i.test(type)) return 'chat';
    if (/VAR|DISPUTE|PENALTY|TRIBUNAL/i.test(type)) return 'var';
    if (/PRIZE|TOTW|TROPHY|AWARD|GIFT|LEVEL/i.test(type)) return 'prize';
    return /MATCH|ROUND|WALKOVER|SCHEDULE|PEND/i.test(type) ? 'matches' : 'news';
  }
  function load() {
    try {
      return JSON.parse(localStorage.getItem(key)) || {};
    } catch {
      return {};
    }
  }
  function allows(type, pref = load(), now = new Date()) {
    const t = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    const { from, to } = pref;
    const quiet = from && to && (from < to ? t >= from && t < to : t >= from || t < to);
    return pref[category(type)] !== false && !(pref.quiet && from !== to && quiet);
  }
  async function pushAllowed(type) {
    try {
      const cached = await (await caches.open('smpl-prefs-v1')).match(cacheKey);
      return allows(type, cached ? await cached.json() : {});
    } catch {
      return true;
    }
  }
  function settings(dialog) {
    const prefs = load();
    const el = dialog(
      'Alerty na tym urządzeniu',
      `<form>${Object.entries({ ...labels, quiet: 'Godziny ciszy' })
        .map(
          ([id, label]) =>
            `<label><input name="pref-${id}" type="checkbox" ${(id === 'quiet' ? prefs.quiet : prefs[id] !== false) ? 'checked' : ''}>${label}</label>`,
        )
        .join(
          '',
        )}<div class="e-tools"><label>Od<input type="time" required name="from"></label><label>Do<input type="time" required name="to"></label></div><p>Wyciszenie zachowuje wpisy w centrum powiadomień. Jednakowe godziny wyłączają ciszę.</p><button class="e-primary">Zapisz ustawienia</button></form>`,
    );
    const f = el.querySelector('form');
    f.elements.from.value = prefs.from || '22:00';
    f.elements.to.value = prefs.to || '07:00';
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      const data = { from: f.elements.from.value, to: f.elements.to.value };
      for (const id of [...Object.keys(labels), 'quiet']) data[id] = f.elements['pref-' + id].checked;
      const json = JSON.stringify(data);
      try {
        localStorage.setItem(key, json);
        await (await caches.open('smpl-prefs-v1')).put(cacheKey, new Response(json));
        el.close();
      } catch {
        el.querySelector('p').textContent = 'Nie można zapisać wszystkich preferencji na urządzeniu.';
      }
    };
  }
  function prioritize(items) {
    const seen = new Set();
    const rank = (n) =>
      (n.read ? 10 : 0) + ['var', 'matches', 'chat', 'prize', 'news'].indexOf(category(n.type));
    return (Array.isArray(items) ? items : [])
      .filter((n) => {
        if (!n || (n.id && seen.has(n.id))) return false;
        seen.add(n.id);
        return true;
      })
      .sort((a, b) => rank(a) - rank(b));
  }
  return { settings, allows, pushAllowed, category, prioritize, label: (type) => labels[category(type)] };
})();
