// End-to-end contract against disposable data only. No external API or production files.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os'),
  net = require('node:net');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const sleep = require('node:timers/promises').setTimeout;
for (const backend of ['server.js', 'api.php'])
  test(backend + ' — zatwierdzenie, korekta, historia i zgodność v90.1', async (t) => {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'smpl-elite-test-'));
    const file = path.join(cwd, 'data/smpl-db.json');
    fs.mkdirSync(path.dirname(file));
    const admin = {
      id: 'a',
      username: 'demo',
      password: 'only-fixture',
      role: 'MASTER_ADMIN',
      status: 'APPROVED',
    };
    const players = ['p1', 'p2'].map((id) => ({
      id,
      leagueId: 'L1',
      name: id,
      active: true,
      trophies: [{ id: 'star' }],
      historicalStats: { total: 91 },
    }));
    const state = {
      season: 56,
      adminTest: true,
      players,
      admins: [admin],
      matches: [
        {
          id: 'final',
          leagueId: 'L1',
          homeId: 'p1',
          awayId: 'p2',
          round: 1,
          status: 'PENDING',
          homeScore: 2,
          awayScore: 0,
        },
      ],
      leagues: { L1: { enabled: true } },
      portalSettings: { seasonCountdown: { enabled: false, targetDate: '2026-12-23' } },
      historicalSeasons: [{ seasonNumber: 55 }],
      competitions: { newsletter: { current: null, archive: [] } },
    };
    const original = JSON.stringify(state);
    fs.writeFileSync(file, original);
    const node = backend === 'server.js';
    fs.writeFileSync(
      path.join(cwd, backend),
      fs
        .readFileSync(backend, 'utf8')
        .replace('server.listen(PORT, ()', 'server.listen(PORT, "127.0.0.1", ()'),
    );
    const socket = net.createServer().listen(0, '127.0.0.1');
    await once(socket, 'listening');
    const port = socket.address().port;
    await new Promise((resolve) => socket.close(resolve));
    const server = spawn(node ? process.execPath : 'php', node ? [backend] : ['-S', '127.0.0.1:' + port], {
      cwd,
      env: {
        PATH: process.env.PATH,
        LD_LIBRARY_PATH: process.env.LD_LIBRARY_PATH || '',
        PHPRC: process.env.PHPRC || '',
        PORT: String(port),
      },
    });
    t.after(async () => {
      if (server.pid && server.exitCode === null) {
        server.kill();
        await once(server, 'exit');
      }
      fs.rmSync(cwd, { recursive: true, force: true });
    });
    let stderr = '';
    server.stderr.on('data', (d) => (stderr += d));
    const request = async (action, body, token) => {
      const response = await fetch('http://127.0.0.1:' + port + '/api.php?action=' + action, {
        method: body ? 'POST' : 'GET',
        headers: { 'Content-Type': 'application/json', ...(token ? { 'X-SMPL-Admin-Token': token } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      return { status: response.status, json: await response.json() };
    };
    for (let i = 0; i < 60; i++) {
      try {
        await request('health');
        break;
      } catch (err) {
        if (i === 59) throw Error(stderr + err);
        await sleep(50);
      }
    }
    assert.equal((await request('elite_audit')).status, 403);
    const { token } = (await request('admin_auth', { login: admin.username, password: admin.password })).json;
    assert(token);
    const history = async () => (await request('elite_audit', null, token)).json.events;
    assert.deepEqual(await history(), []);
    assert.equal(fs.readFileSync(file, 'utf8'), original);
    for (const [status, score] of [
      ['APPROVED', 2],
      ['APPROVED', 1],
      ['SCHEDULED', null],
      ['WALKOVER', 2],
    ]) {
      const current = JSON.parse(fs.readFileSync(file, 'utf8'));
      Object.assign(current.matches[0], { status, homeScore: score, awayScore: score === null ? null : 0 });
      const result = await request('', current, token);
      assert(result.json.ok, JSON.stringify(result.json).slice(0, 200));
      const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
      for (const key of ['players', 'admins', 'season', 'historicalSeasons', 'portalSettings'])
        assert.deepEqual(saved[key], state[key]);
      const events = await history();
      assert.equal(events[0].target, 'matches / final');
      assert(events[0].after.includes(status));
      assert(!JSON.stringify(events).includes(admin.password));
    }
    assert.equal((await history()).length, 4);
    const approved = JSON.parse(fs.readFileSync(file, 'utf8'));
    approved.competitions.newsletter.current = { id: 'news1', title: 'Gazeta', content: 'Raport' };
    assert.equal((await request('', approved, token)).status, 200);
    const same = fs.readFileSync(file, 'utf8');
    assert.equal(JSON.parse(same).competitions.newsletter.current.title, 'Gazeta');
    await Promise.all(Array.from({ length: 5 }, () => history()));
    assert.equal(fs.readFileSync(file, 'utf8'), same);
    assert(!JSON.stringify(await history()).includes('Raport'));
    assert(!/warning:|fatal error/i.test(stderr), stderr);
  });
