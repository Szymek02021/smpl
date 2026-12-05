/**
 * SCORE MATCH LIGA (OFICJALNA POLSKA LIGA SCORE! MATCH — WSZYSTKIE SEZONY)
 * Gotowy Serwer Node.js (Zero-Dependency — nie wymaga instalacji żadnych paczek!)
 * Obsługuje zarówno pliki statyczne jak i wspólną bazę danych w data/smpl-db.json
 */

const http = require('http');
const https = require('https');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const PORT = process.env.PORT || 8080;
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DB_FILE = path.join(DATA_DIR, 'smpl-db.json');
const BACKUP_FILE = path.join(DATA_DIR, 'smpl-db.backup.json');
const TOKEN_FILE = path.join(DATA_DIR, '.smpl-admin-tokens.json');
const AI_SECRETS_FILE = path.join(DATA_DIR, '.smpl-ai-secrets.json');
const AI_RATELIMIT_FILE = path.join(DATA_DIR, '.smpl-ai-ratelimit.json');
const WEBHOOKS_FILE = path.join(DATA_DIR, '.smpl-webhooks.json');
const SNAPSHOTS_DIR = path.join(DATA_DIR, 'snapshots');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8'
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=()',
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  'X-SMPL-Shield': 'Cloudflare-WAF-v79'
};

function sendJson(res, statusCode, payload, extraHeaders) {
  const body = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const headers = Object.assign({
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept, X-SMPL-Admin-Token, X-SMPL-Player-Token, X-SMPL-CF-Shield, X-SMPL-Test-Shield',
    'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0'
  }, SECURITY_HEADERS, extraHeaders || {});
  const reqRef = res && res._smplReq;
  const acceptEnc = reqRef && reqRef.headers ? String(reqRef.headers['accept-encoding'] || '') : '';
  if (body.length > 1024 && acceptEnc.indexOf('gzip') !== -1) {
    try {
      const gz = zlib.gzipSync(Buffer.from(body, 'utf8'));
      headers['Content-Encoding'] = 'gzip';
      headers['Vary'] = 'Accept-Encoding';
      res.writeHead(statusCode, headers);
      return res.end(gz);
    } catch (_gzErr) {}
  }
  res.writeHead(statusCode, headers);
  res.end(body);
}

// ============================================================================
// TARCZA ANTY-DDOS / CLOUDFLARE CIDR / BRUTE-FORCE / FETCH METADATA (v79)
// ============================================================================
const CF_IPV4_CIDRS = [
  '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22',
  '141.101.64.0/18', '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20',
  '197.234.240.0/22', '198.41.128.0/17', '162.158.0.0/15', '104.16.0.0/13',
  '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22'
];
const CF_IPV6_CIDRS = [
  '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32',
  '2405:8100::/32', '2a06:98c0::/29', '2c0f:f248::/32'
];

function ipv4ToInt(ip) {
  const m = String(ip || '').trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  let val = 0;
  for (let i = 1; i <= 4; i++) {
    const oct = Number(m[i]);
    if (oct < 0 || oct > 255) return null;
    val = ((val << 8) | oct) >>> 0;
  }
  return val;
}

function expandIpv6ToBigInt(ip) {
  let clean = String(ip || '').trim().toLowerCase();
  if (!clean || clean.indexOf(':') === -1) return null;
  const halves = clean.split('::');
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const missing = halves.length === 2 ? (8 - (left.length + right.length)) : 0;
  if (missing < 0 || (halves.length === 1 && left.length !== 8)) return null;
  const full = left.concat(Array(missing).fill('0'), right);
  let res = 0n;
  for (const part of full) {
    if (!/^[0-9a-f]{1,4}$/.test(part)) return null;
    res = (res << 16n) | BigInt(parseInt(part, 16));
  }
  return res;
}

function isCloudflareIp(ip) {
  let clean = String(ip || '').trim();
  if (clean.toLowerCase().startsWith('::ffff:')) clean = clean.slice(7);
  if (clean.indexOf('.') !== -1) {
    const ipNum = ipv4ToInt(clean);
    if (ipNum === null) return false;
    for (const cidr of CF_IPV4_CIDRS) {
      const [sub, bitsStr] = cidr.split('/');
      const subNum = ipv4ToInt(sub);
      const bits = Number(bitsStr);
      const mask = bits === 0 ? 0 : ((0xffffffff << (32 - bits)) >>> 0);
      if (subNum !== null && ((ipNum & mask) === (subNum & mask))) return true;
    }
    return false;
  }
  if (clean.indexOf(':') !== -1) {
    const ipBig = expandIpv6ToBigInt(clean);
    if (ipBig === null) return false;
    for (const cidr of CF_IPV6_CIDRS) {
      const [sub, bitsStr] = cidr.split('/');
      const subBig = expandIpv6ToBigInt(sub);
      const bits = BigInt(bitsStr);
      const shift = 128n - bits;
      if (subBig !== null && ((ipBig >> shift) === (subBig >> shift))) return true;
    }
  }
  return false;
}

function verifyCfShieldHeader(req) {
  const provided = req && req.headers ? String(req.headers['x-smpl-cf-shield'] || '').trim() : '';
  if (!provided) return false;
  let expected = String(process.env.SMPL_CF_SHIELD_SECRET || '').trim();
  if (!expected) {
    const secPath = path.join(DATA_DIR, '.smpl-cf-shield.json');
    if (fs.existsSync(secPath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(secPath, 'utf8'));
        if (parsed && parsed.secret) expected = String(parsed.secret).trim();
      } catch (_e) {}
    }
  }
  if (!expected) return false;
  const h1 = crypto.createHash('sha256').update(expected).digest();
  const h2 = crypto.createHash('sha256').update(provided).digest();
  return crypto.timingSafeEqual(h1, h2);
}

function getCloudflareContext(req) {
  if (req && req._smplCfCtx) return req._smplCfCtx;
  const remoteAddr = req && req.socket && req.socket.remoteAddress ? String(req.socket.remoteAddress).trim() : 'UNKNOWN';
  const shieldValid = verifyCfShieldHeader(req);
  const behindCf = isCloudflareIp(remoteAddr) || shieldValid;
  let realIp = remoteAddr;
  const cfConnIp = req && req.headers ? String(req.headers['cf-connecting-ip'] || '').trim() : '';
  if (behindCf && cfConnIp && (ipv4ToInt(cfConnIp) !== null || expandIpv6ToBigInt(cfConnIp) !== null)) {
    realIp = cfConnIp;
  }
  const ctx = {
    ip: realIp || 'UNKNOWN',
    remoteAddr,
    behindCloudflare: behindCf,
    edgeWorkerVerified: shieldValid,
    cfRay: req && req.headers ? String(req.headers['cf-ray'] || '').trim() : '',
    cfCountry: req && req.headers ? String(req.headers['cf-ipcountry'] || '').trim() : ''
  };
  if (req) req._smplCfCtx = ctx;
  return ctx;
}

function getRealClientIp(req) {
  return getCloudflareContext(req).ip;
}

function isTrustedLoopbackIp(ip) {
  let clean = String(ip || '').trim().toLowerCase();
  if (clean.startsWith('::ffff:')) clean = clean.slice(7);
  return clean === '127.0.0.1' || clean === '::1';
}

const SECURITY_RL_FILE = path.join(DATA_DIR, '.smpl-security-ratelimit.json');

function updateSecurityRlStore(mutator) {
  let store = { buckets: {}, authFails: {} };
  if (fs.existsSync(SECURITY_RL_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(SECURITY_RL_FILE, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        if (parsed.buckets && typeof parsed.buckets === 'object') store.buckets = parsed.buckets;
        if (parsed.authFails && typeof parsed.authFails === 'object') store.authFails = parsed.authFails;
      }
    } catch (_e) {}
  }
  const now = Math.floor(Date.now() / 1000);
  for (const [k, arr] of Object.entries(store.buckets)) {
    if (!Array.isArray(arr)) { delete store.buckets[k]; continue; }
    const recent = arr.filter((t) => Number(t) > now - 900);
    if (recent.length) store.buckets[k] = recent;
    else delete store.buckets[k];
  }
  for (const [k, arr] of Object.entries(store.authFails)) {
    if (!Array.isArray(arr)) { delete store.authFails[k]; continue; }
    const recent = arr.filter((t) => Number(t) > now - 300);
    if (recent.length) store.authFails[k] = recent;
    else delete store.authFails[k];
  }
  const res = mutator(store, now);
  try {
    fs.writeFileSync(SECURITY_RL_FILE, JSON.stringify(store), 'utf8');
  } catch (_wErr) {}
  return res;
}

function checkAuthLockout(req, res) {
  const clientIp = getRealClientIp(req);
  const ipKey = crypto.createHash('sha256').update(String(clientIp)).digest('hex');
  const failCount = updateSecurityRlStore((store, now) => {
    const arr = Array.isArray(store.authFails[ipKey]) ? store.authFails[ipKey].filter((t) => Number(t) > now - 300) : [];
    store.authFails[ipKey] = arr;
    return arr.length;
  });
  if (failCount >= 8) {
    sendJson(res, 429, {
      ok: false,
      error: 'Zbyt wiele nieudanych prób logowania. Adres IP tymczasowo zablokowany na 5 minut (Ochrona Brute-Force).',
      code: 'RATE_LIMITED_AUTH',
      retryAfter: 300
    }, { 'Retry-After': '300' });
    return true;
  }
  return false;
}

function recordAuthFailure(req) {
  const ipKey = crypto.createHash('sha256').update(String(getRealClientIp(req))).digest('hex');
  updateSecurityRlStore((store, now) => {
    const arr = Array.isArray(store.authFails[ipKey]) ? store.authFails[ipKey] : [];
    arr.push(now);
    store.authFails[ipKey] = arr;
  });
}

function clearAuthFailures(req) {
  const ipKey = crypto.createHash('sha256').update(String(getRealClientIp(req))).digest('hex');
  updateSecurityRlStore((store) => {
    delete store.authFails[ipKey];
  });
}

function enforceRequestShield(req, res, action) {
  const ctx = getCloudflareContext(req);
  const testShieldHdr = Boolean(req.headers && String(req.headers['x-smpl-test-shield'] || '').trim());
  const method = String(req.method || 'GET').toUpperCase();

  if (method !== 'GET' && method !== 'POST' && method !== 'HEAD') {
    sendJson(res, 405, { ok: false, error: 'Method Not Allowed' });
    return false;
  }

  if (method === 'POST') {
    const secFetchSite = String((req.headers && req.headers['sec-fetch-site']) || '').trim().toLowerCase();
    if (secFetchSite === 'cross-site') {
      const origin = String((req.headers && req.headers.origin) || '').trim();
      let originAllowed = false;
      if (origin) {
        try {
          const u = new URL(origin);
          const h = u.hostname.toLowerCase();
          if (h === 'host976694.xce.pl' || h === 'localhost' || h === '127.0.0.1' || h.endsWith('.workers.dev')) {
            originAllowed = true;
          }
        } catch (_uErr) {}
      }
      const admH = String((req.headers && req.headers['x-smpl-admin-token']) || '').trim();
      const plrH = String((req.headers && req.headers['x-smpl-player-token']) || '').trim();
      if (!originAllowed && admH.length < 16 && plrH.length < 16) {
        sendJson(res, 403, { ok: false, error: 'Odmowa dostępu (Cross-Site Resource Isolation Guard).', code: 'CROSS_SITE_BLOCKED' });
        return false;
      }
    }

    const cl = Number(req.headers && req.headers['content-length'] ? req.headers['content-length'] : 0);
    if (Number.isFinite(cl) && cl > 0) {
      if (cl > 33554432) {
        sendJson(res, 413, { ok: false, error: 'Przekroczono maksymalny rozmiar żądania (32 MB).' });
        return false;
      }
      if (['admin_auth', 'admin_logout', 'player_auth', 'ai_chat', 'push_subscribe'].includes(action) && cl > 131072) {
        sendJson(res, 413, { ok: false, error: 'Przekroczono limit rozmiaru danych uwierzytelniania/AI.' });
        return false;
      }
      if (action === 'player_register' && cl > 1048576) {
        sendJson(res, 413, { ok: false, error: 'Formularz rejestracji przekracza dopuszczalny rozmiar (1 MB).' });
        return false;
      }
    }
  }

  const isLoopbackNormal = isTrustedLoopbackIp(ctx.remoteAddr) && !testShieldHdr && !ctx.behindCloudflare;
  const globalMax = isLoopbackNormal ? 600 : 180;
  const postMax = isLoopbackNormal ? 240 : 40;
  const regMax = isLoopbackNormal ? 60 : 6;
  const hasAdminHdr = Boolean(req.headers && req.headers['x-smpl-admin-token']);
  const ipHash = crypto.createHash('sha256').update(String(ctx.ip)).digest('hex');

  const blocked = updateSecurityRlStore((store, now) => {
    const gKey = 'G_' + ipHash;
    const gRecent = (Array.isArray(store.buckets[gKey]) ? store.buckets[gKey] : []).filter((t) => Number(t) > now - 60);
    if (gRecent.length >= globalMax) return { bucket: 'GLOBAL_API', retryAfter: 30 };
    gRecent.push(now);
    store.buckets[gKey] = gRecent;

    if (method === 'POST' && !hasAdminHdr) {
      const pKey = 'P_' + ipHash;
      const pRecent = (Array.isArray(store.buckets[pKey]) ? store.buckets[pKey] : []).filter((t) => Number(t) > now - 60);
      if (pRecent.length >= postMax) return { bucket: 'PUBLIC_POST', retryAfter: 30 };
      pRecent.push(now);
      store.buckets[pKey] = pRecent;
    }

    if (method === 'POST' && action === 'player_register') {
      const rKey = 'R_' + ipHash;
      const rRecent = (Array.isArray(store.buckets[rKey]) ? store.buckets[rKey] : []).filter((t) => Number(t) > now - 900);
      if (rRecent.length >= regMax) return { bucket: 'REGISTER_POST', retryAfter: 300 };
      rRecent.push(now);
      store.buckets[rKey] = rRecent;
    }
    return null;
  });

  if (blocked) {
    sendJson(res, 429, {
      ok: false,
      error: 'Zbyt wiele zapytań w krótkim czasie (Tarcza Anty-DDoS SMPL). Odczekaj chwilę.',
      code: 'RATE_LIMITED_' + blocked.bucket,
      retryAfter: blocked.retryAfter
    }, { 'Retry-After': String(blocked.retryAfter) });
    return false;
  }
  return true;
}

function hashSecretLocal(plain) {
  const str = 'SMPL-S56-AUTH::' + String(plain == null ? '' : plain).trim();
  let h1 = 0x811c9dc5 | 0;
  let h2 = 0x9e3779b9 | 0;
  for (let round = 0; round < 3; round++) {
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = (h1 ^ ch ^ round) | 0;
      h1 = (h1 + (h1 << 1) + (h1 << 4) + (h1 << 7) + (h1 << 8) + (h1 << 24)) | 0;
      h2 = (h2 ^ ((ch + i) * 31)) | 0;
      h2 = ((h2 << 7) | (h2 >>> 25)) ^ h1;
    }
  }
  const p1 = (h1 >>> 0).toString(16);
  const p2 = (h2 >>> 0).toString(16);
  return 'smplh1$' + ('00000000' + p1).slice(-8) + ('00000000' + p2).slice(-8);
}

function verifySecretLocal(record, plainInput) {
  const clean = String(plainInput || '').trim();
  if (!clean || !record) return false;
  if (record.passwordHash && String(record.passwordHash).startsWith('smplh1$')) {
    return record.passwordHash === hashSecretLocal(clean);
  }
  if (record.passwordHash) return String(record.passwordHash) === clean;
  if (record.password) return String(record.password) === clean;
  return false;
}

function foldPlServerName(raw) {
  let s = String(raw || '').trim().toLowerCase()
    .replace(/ą/g, 'a').replace(/ć/g, 'c').replace(/ę/g, 'e').replace(/ł/g, 'l')
    .replace(/ń/g, 'n').replace(/ó/g, 'o').replace(/ś/g, 's').replace(/[źż]/g, 'z')
    .replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const aliases = {
    'piotrek sitny': 'piotr sitny',
    'maciej maciejewski': 'maciek maciejewski',
    'piort pastuszak': 'piotr pastuszak',
    'piote pastuszak': 'piotr pastuszak'
  };
  return aliases[s] || s;
}

function ensureS55FinaleSettledOnDisk() {
  if (!fs.existsSync(DB_FILE)) return;
  let raw = '';
  try { raw = fs.readFileSync(DB_FILE, 'utf8'); } catch (e) { return; }
  if (!raw || raw.length < 20 || raw.indexOf('"2026-12-05-S55-FINALE-V1"') !== -1) return;
  let db = null;
  try { db = JSON.parse(raw); } catch (e) { return; }
  if (!db || !Array.isArray(db.players)) return;

  const seasonNum = Number(db.season || 56);
  const hasMatches = Array.isArray(db.matches) && db.matches.length > 0;
  const promoToL1 = { 'patryk dzierza': true, 'tomasz falat': true, 'adrian balinski': true };
  const relegToL2 = { 'rafal warzecha': true, 'mateusz olczyk': true, 'krystian rachwalski': true };
  const s55Trophies = {
    'patryk warzybok': [
      { id: 'tr_s55_L1_1', icon: '🏆', title: 'Mistrz Ekstraklasy Score Match Liga (54 pkt)', season: 'Sezon 55', rarity: 'LEGENDARY' }
    ],
    'michal wu': [
      { id: 'tr_s55_L1_2', icon: '🥈', title: 'Wicemistrz Ekstraklasy Score Match Liga (53 pkt)', season: 'Sezon 55', rarity: 'GOLD' },
      { id: 'tr_s55_golden_boot_smpl', icon: '👟', title: 'Złoty But SMPL & Król Strzelców Ekstraklasy (39 goli • 58,5 pkt ZB)', season: 'Sezon 55', rarity: 'LEGENDARY' }
    ],
    'kacper kurczewski': [
      { id: 'tr_s55_L1_3', icon: '🥉', title: '3. Miejsce Ekstraklasy Score Match Liga (52 pkt)', season: 'Sezon 55', rarity: 'SILVER' },
      { id: 'tr_s55_bronze_boot_smpl', icon: '👟', title: 'Brązowy But SMPL (36 goli w Ekstraklasie • 54,0 pkt ZB)', season: 'Sezon 55', rarity: 'GOLD' }
    ],
    'rafal lewandowski': [
      { id: 'tr_s55_iron_curtain_l1', icon: '🧤', title: 'Złote Rękawice — Żelazna Kurtyna Ekstraklasy (12/30 CS • 40,0%)', season: 'Sezon 55', rarity: 'LEGENDARY' },
      { id: 'tr_s55_best_defense_l1', icon: '🛡️', title: 'Najlepsza Defensywa Ekstraklasy (tylko 23 stracone gole w 30 m.)', season: 'Sezon 55', rarity: 'GOLD' }
    ],
    'marcin chorobowicz': [
      { id: 'tr_s55_unbeaten_streak_l1', icon: '🔥', title: 'Seria Niepokonanego Ekstraklasy (12 meczów z rzędu bez porażki)', season: 'Sezon 55', rarity: 'GOLD' }
    ],
    'patryk dzierza': [
      { id: 'tr_s55_L2_1', icon: '🏆', title: 'Mistrz 2. Ligi Score Match Liga — Awans do Ekstraklasy (70 pkt)', season: 'Sezon 55', rarity: 'GOLD' },
      { id: 'tr_s55_iron_curtain_all', icon: '🧤', title: 'Złota Kurtyna SMPL — Rekord Czystych Kont (16/26 CS • 61,5% & 13 str. goli)', season: 'Sezon 55', rarity: 'LEGENDARY' }
    ],
    'tomasz falat': [
      { id: 'tr_s55_L2_2', icon: '🥈', title: 'Wicemistrz 2. Ligi Score Match Liga — Awans do Ekstraklasy (69 pkt)', season: 'Sezon 55', rarity: 'SILVER' },
      { id: 'tr_s55_golden_boot_l2', icon: '👟', title: 'Złoty But 2. Ligi & Rekord Strzelecki Sezonu (45 goli / 37 real. • seria 12W)', season: 'Sezon 55', rarity: 'LEGENDARY' }
    ],
    'adrian balinski': [
      { id: 'tr_s55_L2_3', icon: '🥉', title: '3. Miejsce 2. Ligi Score Match Liga — Awans do Ekstraklasy (62 pkt)', season: 'Sezon 55', rarity: 'SILVER' },
      { id: 'tr_s55_silver_gloves_l2', icon: '🧤', title: 'Srebrne Rękawice 2. Ligi (13/26 CS • 50,0% na zero)', season: 'Sezon 55', rarity: 'SILVER' }
    ]
  };
  const bonusByFold = {
    'patryk warzybok': 500, 'michal wu': 500, 'patryk dzierza': 450, 'tomasz falat': 450,
    'kacper kurczewski': 350, 'rafal lewandowski': 350, 'adrian balinski': 300, 'marcin chorobowicz': 200
  };
  if (!db.competitions || typeof db.competitions !== 'object') {
    db.competitions = { season: seasonNum, awardedHonors: {}, playerShop: { unlocks: {}, bonusCoins: {}, giftHistory: [] } };
  }
  if (!db.competitions.playerShop) db.competitions.playerShop = { unlocks: {}, bonusCoins: {}, giftHistory: [] };
  if (!db.competitions.playerShop.bonusCoins) db.competitions.playerShop.bonusCoins = {};
  if (!db.competitions.awardedHonors) db.competitions.awardedHonors = {};

  const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const movedPids = {};
  for (const pl of db.players) {
    if (!pl || pl.isPlaceholder || pl.gdprDeleted) continue;
    const fk = foldPlServerName(pl.historicalArchiveName || pl.name || '');
    if (!fk) continue;
    if (seasonNum === 56 && !hasMatches && pl.active !== false) {
      if (promoToL1[fk] && pl.leagueId !== 'L1') {
        pl.leagueId = 'L1';
        movedPids[String(pl.id)] = 'L1';
        if (!Array.isArray(pl.notifications)) pl.notifications = [];
        pl.notifications.unshift({ id: 'NOTIF_S55_PROMO_' + pl.id, time: nowStr, text: '⬆️ OFICJALNY AWANS DO EKSTRAKLASY (Sezon 56)! Gratulacje za podium 2. Ligi w zakończonym Sezonie 55!' });
      } else if (relegToL2[fk] && pl.leagueId !== 'L2') {
        pl.leagueId = 'L2';
        movedPids[String(pl.id)] = 'L2';
        if (!Array.isArray(pl.notifications)) pl.notifications = [];
        pl.notifications.unshift({ id: 'NOTIF_S55_RELEG_' + pl.id, time: nowStr, text: '⬇️ Oficjalne przeniesienie z Ekstraklasy do 2. Ligi na Sezon 56 po zakończeniu Sezonu 55.' });
      }
    }
    if (s55Trophies[fk]) {
      if (!Array.isArray(pl.trophies)) pl.trophies = [];
      const exIds = {};
      pl.trophies.forEach((t) => { if (t && t.id) exIds[String(t.id)] = true; });
      const addList = s55Trophies[fk].filter((t) => !exIds[t.id]);
      if (addList.length > 0) {
        pl.trophies = addList.concat(pl.trophies);
      }
    }
    if (bonusByFold[fk] && pl.id) {
      const pid = String(pl.id);
      db.competitions.playerShop.bonusCoins[pid] = Number(db.competitions.playerShop.bonusCoins[pid] || 0) + bonusByFold[fk];
    }
  }
  if (Object.keys(movedPids).length > 0 && Array.isArray(db.registrations)) {
    for (const rg of db.registrations) {
      if (rg && rg.assignedPlayerId && movedPids[String(rg.assignedPlayerId)]) {
        rg.assignedLeague = movedPids[String(rg.assignedPlayerId)];
      }
    }
  }
  db.competitions.awardedHonors.season55Finale = {
    completedAt: '2026-12-05',
    championL1: 'Patryk Warzybok (54 pkt)',
    championL2: 'Patryk Dzierża (70 pkt)',
    goldenBootSmpl: 'Michał Wu (39 goli L1 • 58,5 pkt ZB) & Tomasz Fałat (45 goli L2 / 37 real.)',
    ironCurtainSmpl: 'Patryk Dzierża (16/26 CS • L2) & Rafał Lewandowski (12/30 CS • L1)',
    promotedToL1: ['Patryk Dzierża', 'Tomasz Fałat', 'Adrian Baliński'],
    relegatedToL2: ['Rafał Warzecha', 'Mateusz Olczyk', 'Krystian Rachwalski']
  };
  db.s55FinaleSettlementVersion = '2026-12-05-S55-FINALE-V1';
  try {
    if (fs.statSync(DB_FILE).size > 100) fs.copyFileSync(DB_FILE, BACKUP_FILE);
    fs.writeFileSync(DB_FILE, JSON.stringify(db), 'utf8');
  } catch (e) {}
}

function readDbJson() {
  ensureS55FinaleSettledOnDisk();
  for (const cand of [DB_FILE, BACKUP_FILE]) {
    if (fs.existsSync(cand)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(cand, 'utf8'));
        if (parsed && Array.isArray(parsed.players) && Array.isArray(parsed.matches)) return parsed;
      } catch (e) {}
    }
  }
  return null;
}

function loadTokens() {
  if (!fs.existsSync(TOKEN_FILE)) return {};
  try {
    const data = JSON.parse(fs.readFileSync(TOKEN_FILE, 'utf8')) || {};
    const now = Math.floor(Date.now() / 1000);
    const out = {};
    for (const [k, v] of Object.entries(data)) {
      if (v && Number(v.expiresAt) > now) out[k] = v;
    }
    return out;
  } catch (e) {
    return {};
  }
}

function saveTokens(tokens) {
  fs.writeFileSync(TOKEN_FILE, JSON.stringify(tokens), 'utf8');
}

function validateAdminTokenHeader(req, db, bodyObj) {
  let rawToken = String(req.headers['x-smpl-admin-token'] || '').trim();
  if (!rawToken && bodyObj && typeof bodyObj === 'object' && bodyObj._adminToken) {
    rawToken = String(bodyObj._adminToken).trim();
  }
  if (!rawToken) return null;
  const tokHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const tokens = loadTokens();
  const info = tokens[tokHash];
  if (!info || (info.tokenType && info.tokenType !== 'ADMIN')) return null;
  const resolved = Object.assign({}, info);
  if (db && Array.isArray(db.admins)) {
    const adm = db.admins.find((a) => a && String(a.id) === String(info.adminId));
    if (!adm || (adm.status && adm.status !== 'APPROVED')) return null;
    if (adm.role) resolved.role = String(adm.role);
    if (adm.name) {
      resolved.adminName = String(adm.name);
      resolved.name = String(adm.name);
    } else if (resolved.adminName && !resolved.name) {
      resolved.name = String(resolved.adminName);
    }
    if (adm.username) resolved.username = String(adm.username);
  } else if (resolved.adminName && !resolved.name) {
    resolved.name = String(resolved.adminName);
  }
  return resolved;
}

function validatePlayerTokenHeader(req, bodyObj) {
  let rawToken = String(req.headers['x-smpl-player-token'] || '').trim();
  if (!rawToken && bodyObj && typeof bodyObj === 'object' && bodyObj._playerToken) {
    rawToken = String(bodyObj._playerToken).trim();
  }
  if (!rawToken) return null;
  const tokHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const tokens = loadTokens();
  const info = tokens[tokHash];
  if (!info || info.tokenType !== 'PLAYER') return null;
  return { tokHash, info, tokens };
}

function foldPlCharsLocal(s) {
  return String(s || '').trim().toLowerCase()
    .replace(/ą/g, 'a').replace(/ć/g, 'c').replace(/ę/g, 'e')
    .replace(/ł/g, 'l').replace(/ń/g, 'n').replace(/ó/g, 'o')
    .replace(/ś/g, 's').replace(/ź/g, 'z').replace(/ż/g, 'z');
}

function toCleanUsernameLocal(s) {
  const c = foldPlCharsLocal(s).replace(/\s+/g, '.').replace(/[^a-z0-9._-]/g, '').replace(/^\.+|\.+$/g, '').slice(0, 36);
  return c || ('gracz.' + String(Date.now()).slice(-4));
}

function validateImageUriLocal(raw, maxLen) {
  const s = String(raw || '').trim();
  if (!s) return { ok: true, value: '' };
  if (/^https?:\/\/[^\s"'<>]{4,1020}$/i.test(s)) return { ok: true, value: s };
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(s) && s.length <= maxLen) return { ok: true, value: s };
  if (/^data:image\/svg\+xml(;charset=utf-8|;utf8)?,/i.test(s) && s.length <= 45000) {
    const svgBody = decodeURIComponent(s.replace(/^data:image\/svg\+xml[^,]*,/i, ''));
    if (/<\s*script|javascript:|on[a-z]+\s*=|<\s*foreignObject/i.test(svgBody)) return { ok: false, error: 'Niedozwolona zawartość SVG.' };
    return { ok: true, value: s };
  }
  if (/^data:image\/svg\+xml;base64,([A-Za-z0-9+/=]+)$/i.test(s) && s.length <= 45000) {
    const b64 = s.slice(s.indexOf(',') + 1);
    let svgBody = '';
    try { svgBody = Buffer.from(b64, 'base64').toString('utf8'); } catch (e) {}
    if (!svgBody || /<\s*script|javascript:|on[a-z]+\s*=|<\s*foreignObject/i.test(svgBody)) return { ok: false, error: 'Niedozwolona zawartość SVG.' };
    return { ok: true, value: s };
  }
  return { ok: false, error: 'Nieprawidłowy format lub zbyt duży rozmiar obrazu (PNG/JPG/WebP/SVG lub HTTPS).' };
}

function isOnBlacklistLocal(db, nameFold, nickFold, fbLow) {
  const bl = db && Array.isArray(db.blacklist) ? db.blacklist : [];
  return bl.some((b) => b && (
    (nameFold && b.name && foldPlCharsLocal(b.name) === nameFold) ||
    (nickFold && b.nick && foldPlCharsLocal(b.nick) === nickFold) ||
    (fbLow && b.fbLink && String(b.fbLink).trim().toLowerCase() === fbLow)
  ));
}

function collectUsedLoginsLocal(db, includeAdmins) {
  const used = {};
  (db && Array.isArray(db.players) ? db.players : []).forEach((p) => {
    if (p && !p.isPlaceholder && p.username) used[String(p.username).trim().toLowerCase()] = true;
  });
  (db && Array.isArray(db.registrations) ? db.registrations : []).forEach((r) => {
    if (r && r.username && String(r.status || '') !== 'REJECTED') used[String(r.username).trim().toLowerCase()] = true;
  });
  if (includeAdmins) {
    (db && Array.isArray(db.admins) ? db.admins : []).forEach((a) => {
      if (a && a.username) used[String(a.username).trim().toLowerCase()] = true;
    });
  }
  return used;
}

function resolveClanPayloadLocal(db, payload, createdByName, tsMs, nowFmt) {
  if (!Array.isArray(db.clans)) db.clans = [];
  const inClanId = String(payload.clanId || '').trim();
  const newClanName = String(payload.newClanName || '').trim().slice(0, 60);
  const newClanTagRaw = String(payload.newClanTag || '').trim().slice(0, 12);
  const newClanColor = /^#[0-9A-Fa-f]{6}$/.test(String(payload.newClanColor || '')) ? String(payload.newClanColor) : '#10B981';

  let outClanId = null;
  let outClanName = '';
  let outClanTag = '';
  let outClanLogo = null;
  let createdClan = null;

  if (inClanId === '__NEW__' || (!inClanId && newClanName)) {
    if (newClanName.length < 2) return { ok: false, error: 'Podaj nazwę nowego klanu (minimum 2 znaki).' };
    const cFold = foldPlCharsLocal(newClanName);
    const existingClan = db.clans.find((c) => c && c.name && foldPlCharsLocal(c.name) === cFold);
    if (existingClan) {
      outClanId = String(existingClan.id);
      outClanName = String(existingClan.name);
      outClanTag = String(existingClan.tag || '');
      outClanLogo = existingClan.logo || null;
    } else {
      const logoRes = validateImageUriLocal(payload.newClanLogo || '', 180000);
      if (!logoRes.ok) return { ok: false, error: 'Logo klanu: ' + logoRes.error };
      let cTagClean = foldPlCharsLocal(newClanTagRaw).replace(/[^a-z0-9]/g, '').toUpperCase().slice(0, 6);
      if (cTagClean.length < 2) {
        const words = foldPlCharsLocal(newClanName).split(/\s+/).filter(Boolean);
        cTagClean = (words.length >= 2 ? words.map((w) => w.charAt(0)).join('') : foldPlCharsLocal(newClanName).replace(/[^a-z0-9]/g, '')).toUpperCase().slice(0, 6) || 'SMPL';
      }
      createdClan = {
        id: 'CLAN_' + tsMs + '_' + Math.random().toString(36).slice(2, 6).toUpperCase(),
        name: newClanName,
        tag: cTagClean,
        primaryColor: newClanColor,
        secondaryColor: '#0F172A',
        logo: logoRes.value || null,
        status: 'ACTIVE',
        createdBy: String(createdByName || 'Gracz').slice(0, 60),
        createdAt: nowFmt
      };
      db.clans.push(createdClan);
      outClanId = createdClan.id;
      outClanName = createdClan.name;
      outClanTag = createdClan.tag;
      outClanLogo = createdClan.logo;
    }
  } else if (inClanId && inClanId !== 'NONE') {
    const matchedClan = db.clans.find((c) => c && String(c.id) === inClanId);
    if (matchedClan) {
      outClanId = String(matchedClan.id);
      outClanName = String(matchedClan.name || '');
      outClanTag = String(matchedClan.tag || '');
      outClanLogo = matchedClan.logo || null;
    } else if (inClanId.indexOf('CLAN_') === 0) {
      outClanId = inClanId.slice(0, 60);
      outClanName = String(payload.clanName || '').trim().slice(0, 60);
      outClanTag = String(payload.clanTag || '').trim().slice(0, 12);
      outClanLogo = null;
    }
  }
  return { ok: true, clanId: outClanId, clanName: outClanName, clanTag: outClanTag, clanLogo: outClanLogo, createdClan };
}

function deepJsonEqLocal(a, b) {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== typeof b) return false;
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepJsonEqLocal(a[i], b[i])) return false;
    }
    return true;
  }
  if (typeof a === 'object') {
    const ka = Object.keys(a).sort();
    const kb = Object.keys(b).sort();
    if (ka.length !== kb.length) return false;
    for (let i = 0; i < ka.length; i++) {
      if (ka[i] !== kb[i] || !deepJsonEqLocal(a[ka[i]], b[kb[i]])) return false;
    }
    return true;
  }
  return false;
}

function validateCoAdminAdminsGuardLocal(prevDb, newDb, callerAdminId) {
  if (!prevDb || !Array.isArray(prevDb.admins)) return null;
  const newAdmins = newDb && Array.isArray(newDb.admins) ? newDb.admins : [];
  const prevById = {};
  const newById = {};
  prevDb.admins.forEach((a) => { if (a && a.id != null) prevById[String(a.id)] = a; });
  newAdmins.forEach((a) => { if (a && a.id != null) newById[String(a.id)] = a; });

  for (const aid of Object.keys(prevById)) {
    if (!Object.prototype.hasOwnProperty.call(newById, aid)) {
      return 'Odmowa zapisu: wyłącznie Master Admin może usuwać konta administratorów.';
    }
    const oldAdm = prevById[aid];
    const newAdm = newById[aid];
    if (deepJsonEqLocal(oldAdm, newAdm)) continue;
    if (String(aid) !== String(callerAdminId || '')) {
      return 'Odmowa zapisu: wyłącznie Master Admin (Szymon Komenda) może nadawać, zatwierdzać lub modyfikować konta innych administratorów.';
    }
    const oldRole = String(oldAdm.role || 'CO_ADMIN');
    const newRole = String(newAdm.role || 'CO_ADMIN');
    const oldStatus = String(oldAdm.status || 'APPROVED');
    const newStatus = String(newAdm.status || 'APPROVED');
    if (oldRole !== newRole || oldStatus !== newStatus) {
      return 'Odmowa zapisu: wyłącznie Master Admin może zmieniać rolę lub status administratora.';
    }
  }
  for (const aid of Object.keys(newById)) {
    if (!Object.prototype.hasOwnProperty.call(prevById, aid)) {
      const nAdm = newById[aid];
      const st = String(nAdm.status || '');
      const role = String(nAdm.role || '');
      if (st !== 'PENDING' || role === 'MASTER_ADMIN') {
        return 'Odmowa zapisu: wyłącznie Master Admin może nadawać nowym osobom uprawnienia administratora.';
      }
    }
  }
  const prevSup = prevDb && prevDb.portalSettings && Object.prototype.hasOwnProperty.call(prevDb.portalSettings, 'supportConfig')
    ? prevDb.portalSettings.supportConfig
    : null;
  const newSup = newDb && newDb.portalSettings && Object.prototype.hasOwnProperty.call(newDb.portalSettings, 'supportConfig')
    ? newDb.portalSettings.supportConfig
    : null;
  if (!deepJsonEqLocal(prevSup, newSup)) {
    return 'Odmowa zapisu: wyłącznie Master Admin (Szymon Komenda) może edytować linki i ustawienia zakładki Wsparcia (Donate).';
  }
  const prevBonusCoins = (prevDb && prevDb.competitions && prevDb.competitions.playerShop && prevDb.competitions.playerShop.bonusCoins && typeof prevDb.competitions.playerShop.bonusCoins === 'object')
    ? prevDb.competitions.playerShop.bonusCoins
    : {};
  const newBonusCoins = (newDb && newDb.competitions && newDb.competitions.playerShop && newDb.competitions.playerShop.bonusCoins && typeof newDb.competitions.playerShop.bonusCoins === 'object')
    ? newDb.competitions.playerShop.bonusCoins
    : {};
  if (!deepJsonEqLocal(prevBonusCoins, newBonusCoins)) {
    return 'Odmowa zapisu: wyłącznie Master Admin (Szymon Komenda) może przyznawać lub zmieniać bonusowe SMPL Coins.';
  }
  const prevCustomRanks = (prevDb && Array.isArray(prevDb.customRanks)) ? prevDb.customRanks : [];
  const newCustomRanks = (newDb && Array.isArray(newDb.customRanks)) ? newDb.customRanks : [];
  if (!deepJsonEqLocal(prevCustomRanks, newCustomRanks)) {
    return 'Odmowa zapisu: wyłącznie Master Admin (Szymon Komenda) może tworzyć, edytować lub usuwać własne rangi specjalne.';
  }
  const prevPs = (prevDb && prevDb.portalSettings && typeof prevDb.portalSettings === 'object' && !Array.isArray(prevDb.portalSettings)) ? prevDb.portalSettings : {};
  const newPs = (newDb && newDb.portalSettings && typeof newDb.portalSettings === 'object' && !Array.isArray(newDb.portalSettings)) ? newDb.portalSettings : {};
  for (const brandKey of ['heroBadge', 'heroTitle', 'heroSubtitle', 'announcementText', 'announcementActive']) {
    const pb = Object.prototype.hasOwnProperty.call(prevPs, brandKey) ? prevPs[brandKey] : null;
    const nb = Object.prototype.hasOwnProperty.call(newPs, brandKey) ? newPs[brandKey] : null;
    if (!deepJsonEqLocal(pb, nb)) {
      return `Odmowa zapisu: wyłącznie Master Admin (Szymon Komenda) może zmieniać główny banner i pasek ogłoszeń portalu (${brandKey}).`;
    }
  }
  const prevClans = (prevDb && Array.isArray(prevDb.clans)) ? prevDb.clans : [];
  const newClans = (newDb && Array.isArray(newDb.clans)) ? newDb.clans : [];
  const prevClansMap = {};
  const newClansMap = {};
  prevClans.forEach((c) => { if (c && c.id != null) prevClansMap[String(c.id)] = c; });
  newClans.forEach((c) => { if (c && c.id != null) newClansMap[String(c.id)] = c; });
  for (const cid of Object.keys(prevClansMap)) {
    if (!Object.prototype.hasOwnProperty.call(newClansMap, cid) || !deepJsonEqLocal(prevClansMap[cid], newClansMap[cid])) {
      return 'Odmowa zapisu: wyłącznie Master Admin (Szymon Komenda) może edytować lub usuwać istniejące klany.';
    }
  }
  return null;
}

function validateGeminiModel(m) {
  const clean = String(m || '').trim();
  if (clean && /^[a-zA-Z0-9._-]{3,80}$/.test(clean)) return clean;
  return 'gemini-3.5-flash-lite';
}

function maskSecret(s) {
  const str = String(s || '').trim();
  if (!str) return '';
  if (str.length <= 10) return '*'.repeat(str.length);
  return str.slice(0, 5) + '...' + str.slice(-4);
}

function readAiSecrets() {
  const defaults = {
    apiKey: '',
    model: 'gemini-3.5-flash-lite',
    enabled: true,
    customPersona: '',
    temperature: 0.7,
    updatedAt: null,
    updatedBy: null,
    lastTestOk: null,
    lastTestAt: null,
    lastTestError: null
  };
  if (!fs.existsSync(AI_SECRETS_FILE)) return defaults;
  try {
    return Object.assign(defaults, JSON.parse(fs.readFileSync(AI_SECRETS_FILE, 'utf8')) || {});
  } catch (e) {
    return defaults;
  }
}

function saveAiSecrets(cfg) {
  fs.writeFileSync(AI_SECRETS_FILE, JSON.stringify(cfg, null, 2), 'utf8');
}

function resolveGeminiKey(cfg) {
  const envKey = String(process.env.SMPL_GEMINI_API_KEY || '').trim();
  if (envKey) return { key: envKey, fromEnv: true };
  return { key: String((cfg && cfg.apiKey) || '').trim(), fromEnv: false };
}

function extractGeminiError(statusCode, rawBody) {
  let msg = '';
  try {
    const parsed = JSON.parse(rawBody || '{}');
    if (parsed && parsed.error && parsed.error.message) msg = String(parsed.error.message).trim();
  } catch (e) {}
  if (statusCode === 400 && /API_KEY/i.test(msg)) return 'Klucz Google Gemini API jest nieprawidłowy (sprawdź w aistudio.google.com).';
  if (statusCode === 401 || statusCode === 403) return 'Brak autoryzacji Gemini API.' + (msg ? ' [' + msg + ']' : '');
  if (statusCode === 404) return 'Wybrany model Gemini niedostępny.' + (msg ? ' [' + msg + ']' : '');
  if (statusCode === 429) return 'Przekroczono limit zapytań lub kwotę Gemini API (429).';
  if (statusCode >= 500) return 'Serwery Google Gemini chwilowo przeciążone (' + statusCode + ').';
  return msg ? 'Błąd Gemini API (' + statusCode + '): ' + msg : 'Nieoczekiwana odpowiedź Gemini API (HTTP ' + statusCode + ').';
}

function callGeminiGenerate(apiKey, model, systemPrompt, contents, temperature = 0.7, maxTokens = 1200) {
  return new Promise((resolve) => {
    const safeModel = validateGeminiModel(model);
    const isGemini3 = /^gemini-3/i.test(safeModel);
    const genCfg = {
      maxOutputTokens: Math.max(128, Math.min(2048, Number(maxTokens) || 1200))
    };
    if (isGemini3) {
      genCfg.thinkingConfig = { thinkingLevel: 'low' };
    } else {
      genCfg.temperature = Math.max(0, Math.min(1.5, Number(temperature) || 0.7));
      genCfg.topP = 0.92;
    }
    const bodyStr = JSON.stringify({
      systemInstruction: { parts: [{ text: String(systemPrompt) }] },
      contents: contents,
      generationConfig: genCfg
    });
    const startMs = Date.now();
    const req = https.request(
      {
        hostname: 'generativelanguage.googleapis.com',
        path: '/v1beta/models/' + encodeURIComponent(safeModel) + ':generateContent',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Accept': 'application/json',
          'x-goog-api-key': String(apiKey || ''),
          'Content-Length': Buffer.byteLength(bodyStr)
        },
        timeout: 10000
      },
      (resp) => {
        let raw = '';
        resp.on('data', (c) => { raw += c.toString('utf8'); });
        resp.on('end', () => {
          const latencyMs = Date.now() - startMs;
          const code = resp.statusCode || 0;
          if (code < 200 || code >= 300) {
            return resolve({ ok: false, status: code, latencyMs, error: extractGeminiError(code, raw) });
          }
          try {
            const parsed = JSON.parse(raw);
            const parts = parsed && parsed.candidates && parsed.candidates[0] && parsed.candidates[0].content && parsed.candidates[0].content.parts;
            const text = Array.isArray(parts) ? parts.filter((p) => p && !p.thought && p.text).map((p) => p.text).join('\n').trim() : '';
            if (!text) return resolve({ ok: false, status: code, latencyMs, error: 'Pusta odpowiedź Gemini.' });
            return resolve({ ok: true, status: code, model: safeModel, latencyMs, answer: text });
          } catch (e) {
            return resolve({ ok: false, status: code, latencyMs, error: 'Nieprawidłowy JSON z Gemini.' });
          }
        });
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error('Timeout połączenia z Gemini API'));
    });
    req.on('error', (err) => {
      resolve({ ok: false, status: 0, latencyMs: Date.now() - startMs, error: 'Błąd połączenia HTTPS z Gemini: ' + err.message });
    });
    req.write(bodyStr);
    req.end();
  });
}

async function callGeminiChatWithFallback(apiKey, primaryModel, systemPrompt, contents, temperature = 0.7, maxTokens = 1024) {
  const candidates = [validateGeminiModel(primaryModel), 'gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-2.5-flash'];
  const tried = new Set();
  let lastRes = { ok: false, status: 0, latencyMs: 0, error: 'Brak odpowiedzi Gemini API.' };
  for (const cand of candidates) {
    if (!cand || tried.has(cand)) continue;
    tried.add(cand);
    const resG = await callGeminiGenerate(apiKey, cand, systemPrompt, contents, temperature, maxTokens);
    if (resG && resG.ok) return resG;
    lastRes = resG || lastRes;
    const st = Number((resG && resG.status) || 0);
    if (st === 400 || st === 401 || st === 403) break;
  }
  return lastRes;
}

function buildServerLeagueSnapshot(db) {
  if (!db) return '';
  const lines = [];
  const weekly = db.weeklyConfig || {};
  const seasonLbl = db.season ? `Sezon ${db.season}` : 'Sezon SMPL';
  const dlDateSnap = weekly.deadlineDate || 'Czwartek';
  const dlTimeSnap = weekly.deadlineTime || '23:59';
  lines.push(`AKTUALNY SEZON (serwer): ${seasonLbl} | Tydzień: ${weekly.currentWeek || '?'} | Koniec kolejki: zawsze Czwartek 23:59 (bieżący termin: ${dlDateSnap} ${dlTimeSnap})`);
  if (Array.isArray(weekly.extensions) && weekly.extensions.length > 0) {
    const extParts = weekly.extensions
      .filter((ex) => ex && ex.enabled)
      .map((ex) => `${ex.scopeLabel || 'Kolejka'} przedłużono do ${ex.extendedUntilDate || ''} ${ex.extendedUntilTime || '23:59'} (${ex.reason || ''})`);
    if (extParts.length) lines.push(`AKTYWNE PRZEDŁUŻENIA KOLEJEK: ${extParts.join(' | ')}`);
  }
  const activeLeagues = {};
  if (db.leagues && typeof db.leagues === 'object') {
    for (const [lid, lObj] of Object.entries(db.leagues)) {
      if (!lObj) continue;
      const isEnabled = lObj.enabled !== undefined ? Boolean(lObj.enabled) : (lid !== 'L3');
      if (isEnabled) activeLeagues[lid] = lObj.name || lid;
    }
  }
  if (!Object.keys(activeLeagues).length) {
    activeLeagues.L1 = 'Ekstraklasa';
    activeLeagues.L2 = '2. Liga';
  }
  if (Array.isArray(db.players)) {
    const counts = {};
    for (const lid of Object.keys(activeLeagues)) counts[lid] = 0;
    db.players.forEach((p) => { if (p && counts[p.leagueId] !== undefined) counts[p.leagueId]++; });
    lines.push('Aktywne ligi i liczba graczy: ' + Object.entries(counts).map(([k, v]) => `${k}=${v}`).join(', '));
  }
  if (Array.isArray(db.clans) && db.clans.length > 0) {
    const clanParts = db.clans.slice(0, 24).map((c) => {
      if (!c || !c.name) return '';
      return (c.tag ? `[${c.tag}] ` : '') + String(c.name);
    }).filter(Boolean);
    if (clanParts.length) {
      lines.push(`Oficjalne klany Score! Match w bazie (${clanParts.length}): ${clanParts.join(', ')}`);
    }
  }
  if (Array.isArray(db.aiKnowledge) && db.aiKnowledge.length > 0) {
    lines.push('OFICJALNA WIEDZA NAUCZONA PRZEZ ADMINÓW SMPL:');
    db.aiKnowledge.slice(0, 20).forEach((kb) => {
      if (kb && kb.title && kb.answer) lines.push(`- ${kb.title}: ${kb.answer}`);
    });
  }
  const ps = db.portalSettings && typeof db.portalSettings === 'object' ? db.portalSettings : {};
  lines.push(`Okno przycisku Dołącz/Opuść ligę: ${ps.seasonJoinOpen ? 'OTWARTE' : 'ZAMKNIĘTE'}`);
  if (Array.isArray(db.admins)) {
    const admLabels = db.admins
      .filter((a) => a && a.name && (!a.status || a.status === 'APPROVED'))
      .map((a) => `${a.name}${a.role === 'MASTER_ADMIN' ? ' [MASTER]' : ' [ADMIN]'}`);
    if (admLabels.length) lines.push(`Zatwierdzeni Administratorzy SMPL: ${admLabels.join(', ')}`);
  }
  return lines.join('\n');
}

function checkAiRateLimit(req, isAdmin) {
  const ip = getRealClientIp(req);
  const aTok = req && req.headers ? String(req.headers['x-smpl-admin-token'] || '').trim() : '';
  const pTok = req && req.headers ? String(req.headers['x-smpl-player-token'] || '').trim() : '';
  const subTag = aTok
    ? '_ADM_' + crypto.createHash('sha256').update(aTok).digest('hex').slice(0, 12)
    : (pTok ? '_PLR_' + crypto.createHash('sha256').update(pTok).digest('hex').slice(0, 12) : '_USR');
  const key = crypto.createHash('sha256').update(ip + subTag).digest('hex');
  const now = Math.floor(Date.now() / 1000);
  const maxReq = isAdmin ? 120 : 60;
  let store = {};
  if (fs.existsSync(AI_RATELIMIT_FILE)) {
    try { store = JSON.parse(fs.readFileSync(AI_RATELIMIT_FILE, 'utf8')) || {}; } catch (e) {}
  }
  const clean = {};
  for (const [k, list] of Object.entries(store)) {
    if (Array.isArray(list)) {
      const recent = list.filter((t) => Number(t) > now - 300);
      if (recent.length) clean[k] = recent;
    }
  }
  const mine = clean[key] || [];
  if (mine.length >= maxReq) return false;
  mine.push(now);
  clean[key] = mine;
  try { fs.writeFileSync(AI_RATELIMIT_FILE, JSON.stringify(clean), 'utf8'); } catch (e) {}
  return true;
}

function countRealPlayersLocal(dbObj) {
  if (!dbObj || !Array.isArray(dbObj.players)) return 0;
  return dbObj.players.filter((p) => p && !p.isPlaceholder && !p.gdprDeleted).length;
}

function saveDailySnapshotLocal(rawJson) {
  try {
    if (!rawJson || rawJson.length < 50) return;
    if (!fs.existsSync(SNAPSHOTS_DIR)) fs.mkdirSync(SNAPSHOTS_DIR, { recursive: true });
    const now = new Date();
    const dStr = now.toISOString().slice(0, 10);
    const fname = `smpl-db-${dStr}.json`;
    const fpath = path.join(SNAPSHOTS_DIR, fname);
    let shouldWriteDaily = true;
    if (fs.existsSync(fpath)) {
      try {
        const existingRaw = fs.readFileSync(fpath, 'utf8');
        const oldReal = countRealPlayersLocal(JSON.parse(existingRaw));
        const newReal = countRealPlayersLocal(JSON.parse(rawJson));
        if (oldReal > newReal) {
          const pad2 = (n) => String(n).padStart(2, '0');
          const safeTag = `${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
          const safePath = path.join(SNAPSHOTS_DIR, `smpl-db-${dStr}-safe-${safeTag}.json`);
          const existingSafe = fs.readdirSync(SNAPSHOTS_DIR).filter((f) => f.startsWith(`smpl-db-${dStr}-safe-`));
          const sameSizeExists = existingSafe.some((sf) => fs.statSync(path.join(SNAPSHOTS_DIR, sf)).size === Buffer.byteLength(existingRaw, 'utf8'));
          if (!sameSizeExists) fs.writeFileSync(safePath, existingRaw, 'utf8');
          shouldWriteDaily = false;
        }
      } catch (e) {}
    }
    if (shouldWriteDaily) {
      fs.writeFileSync(fpath, rawJson, 'utf8');
    }
    const files = fs.readdirSync(SNAPSHOTS_DIR).filter((f) => /^smpl-db-[A-Za-z0-9_-]+\.json$/.test(f) && !f.includes('before-full-repair')).sort();
    if (files.length > 24) {
      files.slice(0, files.length - 24).forEach((oldF) => {
        try { fs.unlinkSync(path.join(SNAPSHOTS_DIR, oldF)); } catch (e) {}
      });
    }
  } catch (e) {}
}

function readWebhooksConfigLocal() {
  const def = {
    enabled: false,
    discordPublicUrl: '',
    discordAdminUrl: '',
    telegramBotToken: '',
    telegramChatId: '',
    events: {
      matchApproved: true,
      matchSubmitted: true,
      newRegistration: true,
      roundReleased: true,
      tribunalVerdict: true,
      puskasOrGb: true,
      disputeSubmitted: true
    },
    updatedAt: null,
    updatedBy: null
  };
  if (!fs.existsSync(WEBHOOKS_FILE)) return def;
  try {
    const p = JSON.parse(fs.readFileSync(WEBHOOKS_FILE, 'utf8'));
    if (p && typeof p === 'object') {
      return Object.assign({}, def, p, { events: Object.assign({}, def.events, p.events || {}) });
    }
  } catch (e) {}
  return def;
}

function saveWebhooksConfigLocal(cfg) {
  fs.writeFileSync(WEBHOOKS_FILE, JSON.stringify(cfg, null, 2), 'utf8');
}

function postJsonHttpsShort(urlStr, payloadObj, timeoutMs = 2500) {
  return new Promise((resolve) => {
    try {
      const u = new URL(urlStr);
      if (u.protocol !== 'https:') return resolve({ ok: false, error: 'HTTPS required' });
      const dataStr = JSON.stringify(payloadObj);
      const req = https.request({
        hostname: u.hostname,
        port: u.port || 443,
        path: u.pathname + (u.search || ''),
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Length': Buffer.byteLength(dataStr),
          'User-Agent': 'SMPL-Liga-Portal/56'
        },
        timeout: timeoutMs
      }, (resp) => {
        resp.on('data', () => {});
        resp.on('end', () => resolve({ ok: resp.statusCode >= 200 && resp.statusCode < 300, code: resp.statusCode || 0 }));
      });
      req.on('timeout', () => { req.destroy(); resolve({ ok: false, error: 'timeout' }); });
      req.on('error', (err) => resolve({ ok: false, error: err.message }));
      req.write(dataStr);
      req.end();
    } catch (e) {
      resolve({ ok: false, error: e.message });
    }
  });
}

async function dispatchWebhooksLocal(eventKey, title, message, adminChannelOnly = false) {
  const cfg = readWebhooksConfigLocal();
  if (!cfg.enabled) return { ok: false, skipped: true };
  if (eventKey !== 'TEST' && eventKey !== 'BROADCAST' && cfg.events && cfg.events[eventKey] === false) {
    return { ok: false, skipped: true };
  }
  const embed = {
    embeds: [{
      title: String(title || '').slice(0, 180),
      description: String(message || '').slice(0, 1400),
      color: adminChannelOnly ? 15158332 : 16098851,
      footer: { text: 'Score! Match Liga Polska • SMPL Portal' }
    }]
  };
  let sent = 0;
  const errors = [];
  const dUrls = [];
  if (adminChannelOnly && cfg.discordAdminUrl) dUrls.push(cfg.discordAdminUrl);
  else if (!adminChannelOnly && cfg.discordPublicUrl) dUrls.push(cfg.discordPublicUrl);
  else if (eventKey === 'TEST' && cfg.discordAdminUrl) dUrls.push(cfg.discordAdminUrl);

  for (const u of dUrls) {
    const r = await postJsonHttpsShort(u, embed, 2500);
    if (r.ok) sent++; else errors.push('Discord: ' + (r.error || r.code));
  }
  if (!adminChannelOnly && cfg.telegramBotToken && cfg.telegramChatId) {
    const tgUrl = `https://api.telegram.org/bot${encodeURIComponent(cfg.telegramBotToken)}/sendMessage`;
    const rTg = await postJsonHttpsShort(tgUrl, {
      chat_id: String(cfg.telegramChatId),
      text: `${title}\n\n${message}`,
      disable_web_page_preview: true
    }, 2500);
    if (rTg.ok) sent++; else errors.push('Telegram: ' + (rTg.error || rTg.code));
  }
  return { ok: sent > 0, sent, errors };
}

const VAPID_FILE = path.join(DATA_DIR, '.smpl-vapid.json');
const PUSH_SUBS_FILE = path.join(DATA_DIR, '.smpl-push-subs.json');

function b64uEnc(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function b64uDec(str) {
  const s = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  const pad = s.length % 4;
  return Buffer.from(pad ? s + '='.repeat(4 - pad) : s, 'base64');
}

function getOrCreateVapidKeysLocal() {
  try {
    if (fs.existsSync(VAPID_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(VAPID_FILE, 'utf8'));
      if (parsed && parsed.publicKey && parsed.privatePem) return parsed;
    }
    const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
    const jwkPub = publicKey.export({ format: 'jwk' });
    const xBuf = b64uDec(jwkPub.x);
    const yBuf = b64uDec(jwkPub.y);
    const pad32 = (b) => (b.length >= 32 ? b.slice(-32) : Buffer.concat([Buffer.alloc(32 - b.length, 0), b]));
    const pubRaw = Buffer.concat([Buffer.from([0x04]), pad32(xBuf), pad32(yBuf)]);
    const privPem = privateKey.export({ type: 'pkcs8', format: 'pem' });
    const out = {
      subject: 'mailto:kontakt@scorematchliga.pl',
      publicKey: b64uEnc(pubRaw),
      privatePem: String(privPem),
      createdAt: new Date().toISOString()
    };
    fs.writeFileSync(VAPID_FILE, JSON.stringify(out, null, 2), 'utf8');
    return out;
  } catch (e) {
    return null;
  }
}

function readPushSubsLocal() {
  try {
    if (!fs.existsSync(PUSH_SUBS_FILE)) return {};
    const parsed = JSON.parse(fs.readFileSync(PUSH_SUBS_FILE, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}

function savePushSubsLocal(subs) {
  try {
    const obj = subs && typeof subs === 'object' ? subs : {};
    const keys = Object.keys(obj);
    if (keys.length > 400) {
      keys.slice(0, keys.length - 400).forEach((k) => { delete obj[k]; });
    }
    fs.writeFileSync(PUSH_SUBS_FILE, JSON.stringify(obj), 'utf8');
  } catch (e) {}
}

function derSigToRs64Local(der) {
  if (!Buffer.isBuffer(der) || der.length < 8 || der[0] !== 0x30) return Buffer.alloc(0);
  let pos = (der[1] & 0x80) ? 2 + (der[1] & 0x7f) : 2;
  if (pos + 2 >= der.length || der[pos] !== 0x02) return Buffer.alloc(0);
  const rLen = der[pos + 1];
  let r = der.slice(pos + 2, pos + 2 + rLen);
  pos += 2 + rLen;
  if (pos + 2 >= der.length || der[pos] !== 0x02) return Buffer.alloc(0);
  const sLen = der[pos + 1];
  let s = der.slice(pos + 2, pos + 2 + sLen);
  while (r.length > 32 && r[0] === 0) r = r.slice(1);
  while (s.length > 32 && s[0] === 0) s = s.slice(1);
  const pad32 = (b) => (b.length >= 32 ? b.slice(-32) : Buffer.concat([Buffer.alloc(32 - b.length, 0), b]));
  return Buffer.concat([pad32(r), pad32(s)]);
}

function buildVapidAuthHeaderLocal(endpoint, vapid) {
  try {
    const u = new URL(endpoint);
    const aud = `${u.protocol}//${u.host}`;
    const hdr = b64uEnc(Buffer.from('{"typ":"JWT","alg":"ES256"}', 'utf8'));
    const claims = b64uEnc(Buffer.from(JSON.stringify({
      aud,
      exp: Math.floor(Date.now() / 1000) + 43200,
      sub: vapid.subject || 'mailto:kontakt@scorematchliga.pl'
    }), 'utf8'));
    const signingInput = `${hdr}.${claims}`;
    const signer = crypto.createSign('SHA256');
    signer.update(signingInput);
    const der = signer.sign(vapid.privatePem);
    const rs64 = derSigToRs64Local(der);
    if (rs64.length !== 64) return '';
    return `vapid t=${signingInput}.${b64uEnc(rs64)}, k=${vapid.publicKey}`;
  } catch (e) {
    return '';
  }
}

function encryptWebPushAes128GcmLocal(payloadJson, p256dhB64, authB64) {
  try {
    const uaPub = b64uDec(p256dhB64);
    const authSecret = b64uDec(authB64);
    if (uaPub.length !== 65 || uaPub[0] !== 0x04 || authSecret.length !== 16) return Buffer.alloc(0);
    const ecdh = crypto.createECDH('prime256v1');
    ecdh.generateKeys();
    const asPub = ecdh.getPublicKey(null, 'uncompressed');
    const shared = ecdh.computeSecret(uaPub);
    const salt = crypto.randomBytes(16);
    const prkKey = crypto.createHmac('sha256', authSecret).update(shared).digest();
    const keyInfo = Buffer.concat([Buffer.from('WebPush: info\x00', 'utf8'), uaPub, asPub, Buffer.from([1])]);
    const ikm = crypto.createHmac('sha256', prkKey).update(keyInfo).digest();
    const prk = crypto.createHmac('sha256', salt).update(ikm).digest();
    const cek = crypto.createHmac('sha256', prk).update(Buffer.from('Content-Encoding: aes128gcm\x00\x01', 'utf8')).digest().slice(0, 16);
    const nonce = crypto.createHmac('sha256', prk).update(Buffer.from('Content-Encoding: nonce\x00\x01', 'utf8')).digest().slice(0, 12);
    const cipher = crypto.createCipheriv('aes-128-gcm', cek, nonce);
    const ct = Buffer.concat([cipher.update(Buffer.concat([Buffer.from(payloadJson, 'utf8'), Buffer.from([2])])), cipher.final()]);
    const tag = cipher.getAuthTag();
    const rsBuf = Buffer.alloc(4);
    rsBuf.writeUInt32BE(4096, 0);
    return Buffer.concat([salt, rsBuf, Buffer.from([65]), asPub, ct, tag]);
  } catch (e) {
    return Buffer.alloc(0);
  }
}

function sendSingleWebPushRequestLocal(endpoint, bodyBuf, authHeader, timeoutMs = 4500) {
  return new Promise((resolve) => {
    try {
      const u = new URL(endpoint);
      const transport = u.protocol === 'http:' ? http : https;
      const req = transport.request({
        hostname: u.hostname,
        port: u.port || (u.protocol === 'http:' ? 80 : 443),
        path: u.pathname + u.search,
        method: 'POST',
        timeout: timeoutMs,
        headers: {
          'Authorization': authHeader,
          'Content-Encoding': 'aes128gcm',
          'Content-Type': 'application/octet-stream',
          'Content-Length': bodyBuf.length,
          'TTL': '86400',
          'Urgency': 'high'
        }
      }, (resp) => {
        let out = '';
        resp.on('data', (c) => { out += c; });
        resp.on('end', () => resolve({ ok: resp.statusCode >= 200 && resp.statusCode < 300, code: resp.statusCode || 0, body: out }));
      });
      req.on('timeout', () => { req.destroy(); resolve({ ok: false, code: 0, error: 'timeout' }); });
      req.on('error', (err) => resolve({ ok: false, code: 0, error: err.message }));
      req.write(bodyBuf);
      req.end();
    } catch (e) {
      resolve({ ok: false, code: 0, error: e.message });
    }
  });
}

async function sendWebPushBatchLocal(items) {
  const vapid = getOrCreateVapidKeysLocal();
  if (!vapid || !Array.isArray(items) || items.length === 0) {
    return { ok: false, sent: 0, failed: 0, httpCodes: [], errors: ['VAPID unavailable'] };
  }
  const subsAll = readPushSubsLocal();
  let subsDirty = false;
  let sent = 0;
  let failed = 0;
  const httpCodes = [];
  const errors = [];

  await Promise.all(items.map(async (it) => {
    if (!it || !it.sub || !it.sub.endpoint || !it.sub.keys) return;
    let payloadStr = JSON.stringify(it.payload || {});
    if (payloadStr.length > 3200 && it.payload && it.payload.body) {
      payloadStr = JSON.stringify(Object.assign({}, it.payload, { body: String(it.payload.body).slice(0, 140) }));
    }
    const enc = encryptWebPushAes128GcmLocal(payloadStr, it.sub.keys.p256dh, it.sub.keys.auth);
    const authHdr = buildVapidAuthHeaderLocal(it.sub.endpoint, vapid);
    if (!enc.length || !authHdr) {
      failed++;
      errors.push('Encrypt/VAPID sign failed');
      return;
    }
    const r = await sendSingleWebPushRequestLocal(it.sub.endpoint, enc, authHdr);
    httpCodes.push(r.code || 0);
    if (r.ok) sent++;
    else {
      failed++;
      errors.push(`HTTP ${r.code || 0}${r.error ? ': ' + r.error : ''}`);
      if ((r.code === 404 || r.code === 410) && it.hash && subsAll[it.hash]) {
        delete subsAll[it.hash];
        subsDirty = true;
      }
    }
  }));
  if (subsDirty) savePushSubsLocal(subsAll);
  return { ok: sent > 0, sent, failed, httpCodes, errors };
}

function dispatchWebPushDiffLocal(prevDb, newDb, excludeActorPlayerId = '') {
  if (!newDb || typeof newDb !== 'object') return;
  const subs = readPushSubsLocal();
  const keys = Object.keys(subs);
  if (!keys.length) return;
  const activeSubs = {};
  const byPlayer = {};
  const adminSubs = {};
  keys.forEach((hKey) => {
    const s = subs[hKey];
    if (!s || !s.endpoint || s.muted) return;
    activeSubs[hKey] = s;
    if (s.playerId) {
      const pid = String(s.playerId);
      if (!byPlayer[pid]) byPlayer[pid] = {};
      byPlayer[pid][hKey] = s;
    }
    if (s.isAdmin) adminSubs[hKey] = s;
  });
  if (!Object.keys(activeSubs).length) return;

  const prevNotifs = {};
  const prevPending = {};
  const prevRounds = (prevDb && prevDb.publishedRoundByLeague) || {};
  if (prevDb && Array.isArray(prevDb.players)) {
    prevDb.players.forEach((p) => {
      if (!p || !p.id) return;
      const m = {};
      if (Array.isArray(p.notifications)) p.notifications.forEach((n) => { if (n && n.id) m[String(n.id)] = true; });
      prevNotifs[String(p.id)] = m;
    });
  }
  if (prevDb && Array.isArray(prevDb.matches)) {
    prevDb.matches.forEach((m) => { if (m && m.id && m.status === 'PENDING') prevPending[String(m.id)] = true; });
  }

  const batch = [];
  const seenKey = {};
  if (Array.isArray(newDb.players)) {
    newDb.players.forEach((np) => {
      if (!np || !np.id || !byPlayer[String(np.id)] || !Array.isArray(np.notifications)) return;
      const pid = String(np.id);
      const pMap = prevNotifs[pid] || {};
      np.notifications.filter((n) => n && n.id && !pMap[String(n.id)]).slice(0, 2).forEach((nn) => {
        const nt = String(nn.type || 'INFO').toUpperCase();
        const tab = (nt === 'SHOP_GIFT' || nt === 'SHOP_QUEST') ? 'competitions'
          : (nt === 'MATCH_REJECTED' ? 'submit'
          : (['MATCH_SUBMITTED', 'MATCH_APPROVED', 'MATCH_EDITED', 'WALKOVER', 'MATCH_PROPOSAL', 'DISPUTE', 'ROUND_EXTENDED', 'ROUND_RELEASED'].includes(nt) ? 'schedule' : 'profile'));
        const ic = nn.icon && String(nn.title || '').indexOf(nn.icon) !== 0 ? (nn.icon + ' ') : '';
        const payload = { title: (ic + (nn.title || 'Powiadomienie SMPL')).slice(0, 120), body: String(nn.text || '').slice(0, 180), tag: 'smpl-n-' + nn.id, tab, url: './index.html#' + tab };
        Object.keys(byPlayer[pid]).forEach((hKey) => {
          const dk = hKey + '|' + payload.tag;
          if (!seenKey[dk]) {
            seenKey[dk] = true;
            batch.push({ hash: hKey, sub: byPlayer[pid][hKey], payload });
          }
        });
      });
    });
  }
  const newRounds = newDb.publishedRoundByLeague || {};
  Object.keys(newRounds).forEach((lgId) => {
    const nVal = Number(newRounds[lgId] || 0);
    const oVal = Number(prevRounds[lgId] || 0);
    if (nVal > oVal && nVal > 0) {
      const payload = { title: `⚽ ${lgId}: Kolejka #${nVal} wystartowała!`, body: 'Administrator puścił nową kolejkę! Umów dwumecz w Terminarzu.', tag: `smpl-round-${lgId}-${nVal}`, tab: 'schedule', url: './index.html#schedule' };
      Object.keys(activeSubs).forEach((hKey) => {
        const s = activeSubs[hKey];
        if (s.leagueId && String(s.leagueId).toUpperCase() !== lgId.toUpperCase() && !s.isAdmin) return;
        batch.push({ hash: hKey, sub: s, payload });
      });
    }
  });
  if (Object.keys(adminSubs).length && Array.isArray(newDb.matches)) {
    const newPend = newDb.matches.filter((m) => m && m.id && m.status === 'PENDING' && !prevPending[String(m.id)]);
    if (newPend.length) {
      const fm = newPend[0];
      const payload = { title: `🛡️ Nowy wynik do akceptacji (${fm.leagueId || 'LIGA'} Kol. ${fm.round || 1})`, body: `Wpłynęło ${newPend.length} zgłoszenie wyniku do moderacji.`, tag: 'smpl-adm-pend-' + Date.now(), tab: 'admin', url: './PANEL-ADMINA.html' };
      Object.keys(adminSubs).forEach((hKey) => batch.push({ hash: hKey, sub: adminSubs[hKey], payload }));
    }
  }
  if (batch.length) {
    sendWebPushBatchLocal(batch.slice(0, 60)).catch(() => {});
  }
}

function sanitizeVacationLocal(vac) {
  if (!vac || typeof vac !== 'object') return { isOnVacation: false, untilDate: '', reason: '' };
  const untilRaw = String(vac.untilDate || '').trim();
  const until = /^\d{4}-\d{2}-\d{2}$/.test(untilRaw) ? untilRaw : '';
  const reason = String(vac.reason || '').replace(/<[^>]*>/g, '').trim().slice(0, 140);
  return { isOnVacation: Boolean(vac.isOnVacation), untilDate: until, reason, updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') };
}

const SHOP_CATALOG_LOCAL = {
  frame_ice_glacial: { category: 'frame', value: 'ice_glacial', price: 420 },
  frame_neon_emerald: { category: 'frame', value: 'neon_emerald', price: 350 },
  frame_violet_galaxy: { category: 'frame', value: 'violet_galaxy', price: 680 },
  frame_holo_diamond: { category: 'frame', value: 'holo_diamond', price: 1050 },
  frame_cyber_magenta: { category: 'frame', value: 'cyber_magenta', price: 1250 },
  frame_gold_crown: { category: 'frame', value: 'gold_crown', price: 1450 },
  frame_jade_dragon: { category: 'frame', value: 'jade_dragon', price: 1800 },
  frame_crimson_inferno: { category: 'frame', value: 'crimson_inferno', price: 2350 },
  frame_obsidian_noir: { category: 'frame', value: 'obsidian_noir', price: 2600 },
  frame_champion_eclipse: { category: 'frame', value: 'champion_eclipse', price: 5000 },
  bg_emerald_pitch: { category: 'bg', value: 'emerald_pitch', price: 280 },
  bg_stadium_aura: { category: 'bg', value: 'stadium_aura', price: 380 },
  bg_sunset_derby: { category: 'bg', value: 'sunset_derby', price: 520 },
  bg_cyber_grid: { category: 'bg', value: 'cyber_grid', price: 720 },
  bg_aurora_borealis: { category: 'bg', value: 'aurora_borealis', price: 1100 },
  bg_royal_gold: { category: 'bg', value: 'royal_gold', price: 1350 },
  bg_volcano_magma: { category: 'bg', value: 'volcano_magma', price: 1900 },
  bg_holo_carbon: { category: 'bg', value: 'holo_carbon', price: 2200 },
  bg_galaxies_end: { category: 'bg', value: 'galaxies_end', price: 3800 },
  badge_sniper: { category: 'badge', value: 'sniper', price: 250 },
  badge_wall: { category: 'badge', value: 'wall', price: 360 },
  badge_clutch: { category: 'badge', value: 'clutch', price: 540 },
  badge_rocket: { category: 'badge', value: 'rocket', price: 900 },
  badge_tactician: { category: 'badge', value: 'tactician', price: 1200 },
  badge_goat_horn: { category: 'badge', value: 'goat_horn', price: 2800 },
  nick_gold_shimmer: { category: 'nickfx', value: 'gold_shimmer', price: 600 },
  nick_emerald_glow: { category: 'nickfx', value: 'emerald_glow', price: 750 },
  nick_cyber_pulse: { category: 'nickfx', value: 'cyber_pulse', price: 980 },
  nick_fire_blaze: { category: 'nickfx', value: 'fire_blaze', price: 1650 },
  nick_prism_rainbow: { category: 'nickfx', value: 'prism_rainbow', price: 3200 },
  title_preset_king: { category: 'title', value: 'KRÓL STAŁYCH FRAGMENTÓW', price: 220 },
  title_preset_wall: { category: 'title', value: 'ŁOWCA CZYSTYCH KONT', price: 320 },
  title_preset_comeback: { category: 'title', value: 'MISTRZ POWROTÓW 90+', price: 440 },
  title_custom: { category: 'title', value: 'custom', price: 850 },
  title_preset_storm: { category: 'title', value: 'CISZA PRZED BURZĄ', price: 1150 },
  title_preset_veteran: { category: 'title', value: 'LEGENDA POLSKIEJ LIGI', price: 2500 },
  sound_arcade_levelup: { category: 'sound', value: 'arcade_levelup', price: 300 },
  sound_fanfare: { category: 'sound', value: 'fanfare', price: 460 },
  sound_goal_horn: { category: 'sound', value: 'goal_horn', price: 620 },
  sound_laser_strike: { category: 'sound', value: 'laser_strike', price: 880 },
  sound_champions_anthem: { category: 'sound', value: 'champions_anthem', price: 1400 },
  sound_samurai_gong: { category: 'sound', value: 'samurai_gong', price: 2100 },
  poster_cyber_arena: { category: 'poster', value: 'cyber_arena', price: 800 },
  poster_golden_gala: { category: 'poster', value: 'golden_gala', price: 1500 },
  poster_derby_inferno: { category: 'poster', value: 'derby_inferno', price: 920 },
  poster_arctic_ucl: { category: 'poster', value: 'arctic_ucl', price: 560 },
  poster_royal_eclipse: { category: 'poster', value: 'royal_eclipse', price: 2400 },
  drop_s56_frame_frostking: { category: 'frame', value: 'drop_s56_frostking', price: 900, seasonOnly: 56 },
  drop_s56_bg_starfall: { category: 'bg', value: 'drop_s56_starfall', price: 720, seasonOnly: 56 },
  drop_s56_badge_pioneer: { category: 'badge', value: 's56_pioneer', price: 550, seasonOnly: 56 },
  drop_s56_title_founder: { category: 'title', value: 'Legenda Startu S56', price: 480, seasonOnly: 56 }
};

function ensureShopUnlockLocal(db, pid) {
  if (!db.competitions.playerShop || typeof db.competitions.playerShop !== 'object') {
    db.competitions.playerShop = { unlocks: {}, bonusCoins: {}, giftHistory: [] };
  }
  if (!db.competitions.playerShop.unlocks) db.competitions.playerShop.unlocks = {};
  if (!Array.isArray(db.competitions.playerShop.giftHistory)) db.competitions.playerShop.giftHistory = [];
  if (!db.competitions.playerShop.unlocks[pid]) {
    db.competitions.playerShop.unlocks[pid] = {
      frame: 'default', bgStyle: 'default', profileBadge: 'default', nickEffect: 'default', posterTheme: 'default',
      customTitle: '', joinSound: 'default', unlockedItems: [], spentCoins: 0, claimedQuests: [], questCoins: 0, giftCoinsReceived: 0, carryoverCoins: 0
    };
  }
  const u = db.competitions.playerShop.unlocks[pid];
  if (!Array.isArray(u.unlockedItems)) u.unlockedItems = [];
  if (!Array.isArray(u.claimedQuests)) u.claimedQuests = [];
  if (u.carryoverCoins === undefined) u.carryoverCoins = 0;
  return u;
}

function computeWeeklyQuestsLocal(db, playerId) {
  const season = Number(db.season || 56);
  const week = Math.max(1, Number((db.weeklyConfig && db.weeklyConfig.currentWeek) || 1));
  const stepW = Math.max(0, week - 1);
  let played = 0; let wins = 0; let cs = 0; let woLost = 0;
  (db.matches || []).forEach((m) => {
    if (!m) return;
    const h = String(m.homeId || ''); const a = String(m.awayId || '');
    if (h !== playerId && a !== playerId) return;
    const hs = Number(m.homeScore || 0); const as = Number(m.awayScore || 0);
    const myG = h === playerId ? hs : as; const opG = h === playerId ? as : hs;
    if (m.status === 'APPROVED') { played++; if (myG > opG) wins++; if (opG === 0) cs++; }
    else if (m.status === 'WALKOVER') { if (myG < opG) woLost++; }
  });
  const comp = db.competitions || {};
  const typerCount = (comp.typerPredictions || []).filter((pr) => pr && String(pr.voterPlayerId || '') === playerId).length;
  let fanCount = 0;
  Object.keys(comp.fanPolls || {}).forEach((mid) => {
    const fp = comp.fanPolls[mid];
    if (!fp) return;
    if ((Array.isArray(fp.homeVotes) && fp.homeVotes.includes(playerId)) ||
        (Array.isArray(fp.awayVotes) && fp.awayVotes.includes(playerId)) ||
        (Array.isArray(fp.drawVotes) && fp.drawVotes.includes(playerId))) fanCount++;
  });
  const typerFan = typerCount + fanCount;
  return {
    q_match_opener: { title: 'Pierwszy Gwizdek', reward: 8, done: played >= (1 + stepW * 2), periodKey: `S${season}_W${week}:q_match_opener` },
    q_two_matches: { title: 'Aktywny Ligowiec', reward: 15, done: played >= (2 + stepW * 2) && woLost === 0, periodKey: `S${season}_W${week}:q_two_matches` },
    q_clean_sheet: { title: 'Mur Bramkarza', reward: 14, done: cs >= (1 + stepW), periodKey: `S${season}_W${week}:q_clean_sheet` },
    q_fan_typer: { title: 'Analityk Trybun', reward: 6, done: typerFan >= (1 + stepW * 2), periodKey: `S${season}_W${week}:q_fan_typer` },
    q_three_wins: { title: 'Seria Mistrza', reward: 22, done: wins >= (3 + stepW * 2), periodKey: `S${season}_W${week}:q_three_wins` }
  };
}

function computePlayerCoinsLocal(db, playerId) {
  if (!playerId || !db) return 0;
  let coins = 0; let played = 0; let cs = 0; let woLost = 0;
  const byId = {};
  (db.matches || []).forEach((m) => {
    if (!m) return;
    if (m.id) byId[String(m.id)] = m;
    const h = String(m.homeId || ''); const a = String(m.awayId || '');
    if (h !== playerId && a !== playerId) return;
    if (m.status === 'APPROVED') {
      played++;
      const hs = Number(m.homeScore || 0); const as = Number(m.awayScore || 0);
      if ((h === playerId && as === 0) || (a === playerId && hs === 0)) cs++;
    } else if (m.status === 'WALKOVER') {
      const hs = Number(m.homeScore || 0); const as = Number(m.awayScore || 0);
      if ((h === playerId && hs < as) || (a === playerId && as < hs)) woLost++;
    }
  });
  coins += played * 6 + cs * 5;
  if (played >= 10 && woLost === 0) coins += 35;
  const comp = db.competitions || {};
  (comp.typerPredictions || []).forEach((pr) => {
    if (!pr || String(pr.voterPlayerId || '') !== playerId) return;
    const m = byId[String(pr.matchId || '')];
    if (m && m.status === 'APPROVED') {
      const hs = Number(m.homeScore); const as = Number(m.awayScore);
      const ph = Number(pr.predHome); const pa = Number(pr.predAway);
      if (hs === ph && as === pa) coins += 12;
      else if ((hs > as && ph > pa) || (hs < as && ph < pa) || (hs === as && ph === pa)) coins += 4;
    }
  });
  if ((comp.puskasNominations || []).some((nm) => nm && String(nm.playerId || '') === playerId)) coins += 15;
  if (db.goldenBall && Array.isArray(db.goldenBall.votes)) {
    if (db.goldenBall.votes.some((vt) => vt && String(vt.voterPlayerId || '') === playerId)) coins += 10;
  }
  if (comp.playerShop && comp.playerShop.bonusCoins && comp.playerShop.bonusCoins[playerId]) {
    coins += Number(comp.playerShop.bonusCoins[playerId] || 0);
  }
  const uRec = (comp.playerShop && comp.playerShop.unlocks && comp.playerShop.unlocks[playerId]) || {};
  coins += Number(uRec.questCoins || 0) + Number(uRec.giftCoinsReceived || 0) + Number(uRec.carryoverCoins || 0);
  const spent = Number(uRec.spentCoins || 0);
  return Math.max(0, coins - spent);
}

const server = http.createServer((req, res) => {
  res._smplReq = req;
  if (req.method === 'OPTIONS') {
    return sendJson(res, 200, { ok: true });
  }

  const parsedUrl = new URL(req.url, 'http://localhost');
  const pathname = decodeURIComponent(parsedUrl.pathname);
  const action = parsedUrl.searchParams.get('action') || '';

  // Obsługa API bazy danych i Gemini (zarówno pod /api/state jak i /api.php)
  if (pathname === '/api/state' || pathname === '/api.php') {
    if (!enforceRequestShield(req, res, action)) {
      return;
    }
    if (req.method === 'GET') {
      if (action === 'security_status') {
        const cfCtx = getCloudflareContext(req);
        const proto = String((req.headers && req.headers['x-forwarded-proto']) || '').toLowerCase();
        return sendJson(res, 200, {
          ok: true,
          shieldVersion: 'v79',
          server: 'NODE_ZERO_CONFIG_SECURED',
          behindCloudflare: Boolean(cfCtx.behindCloudflare),
          edgeWorkerVerified: Boolean(cfCtx.edgeWorkerVerified),
          cfRay: cfCtx.cfRay,
          cfCountry: cfCtx.cfCountry,
          rateLimitActive: true,
          wafRulesActive: true,
          bruteForceLimit: '8 prób / 5 min',
          httpsActive: proto === 'https'
        });
      }
      if (action === 'health') {
        return sendJson(res, 200, {
          ok: true,
          server: 'NODE_ZERO_CONFIG_SECURED',
          hasDatabaseFile: fs.existsSync(DB_FILE)
        });
      }

      if (action === 'ai_status') {
        const cfg = readAiSecrets();
        const resolved = resolveGeminiKey(cfg);
        return sendJson(res, 200, {
          ok: true,
          geminiReady: Boolean(resolved.key && cfg.enabled),
          enabled: Boolean(cfg.enabled),
          model: validateGeminiModel(cfg.model)
        });
      }

      if (action === 'ai_config_get') {
        const db = readDbJson();
        if (!validateAdminTokenHeader(req, db)) {
          return sendJson(res, 403, { ok: false, error: 'Wymagana aktywna sesja Administratora z tokenem serwera.' });
        }
        const cfg = readAiSecrets();
        const resolved = resolveGeminiKey(cfg);
        return sendJson(res, 200, {
          ok: true,
          configured: Boolean(resolved.key),
          hasEnvKey: resolved.fromEnv,
          maskedKey: maskSecret(resolved.key),
          model: validateGeminiModel(cfg.model),
          enabled: Boolean(cfg.enabled),
          customPersona: cfg.customPersona || '',
          temperature: Number(cfg.temperature != null ? cfg.temperature : 0.7),
          updatedAt: cfg.updatedAt,
          updatedBy: cfg.updatedBy,
          lastTestOk: cfg.lastTestOk,
          lastTestAt: cfg.lastTestAt,
          lastTestError: cfg.lastTestError
        });
      }

      if (action === 'push_public_key') {
        const vapid = getOrCreateVapidKeysLocal();
        const sup = Boolean(vapid && vapid.publicKey);
        return sendJson(res, 200, { ok: true, supported: sup, publicKey: sup ? vapid.publicKey : '', reason: sup ? 'OK' : 'NODE_CRYPTO_UNAVAILABLE' });
      }

      if (action === 'webhooks_get') {
        const db = readDbJson();
        if (!validateAdminTokenHeader(req, db)) {
          return sendJson(res, 403, { ok: false, error: 'Wymagana aktywna sesja Administratora z tokenem serwera.' });
        }
        const wCfg = readWebhooksConfigLocal();
        return sendJson(res, 200, {
          ok: true,
          enabled: Boolean(wCfg.enabled),
          hasDiscordPublic: Boolean(wCfg.discordPublicUrl),
          hasDiscordAdmin: Boolean(wCfg.discordAdminUrl),
          hasTelegram: Boolean(wCfg.telegramBotToken && wCfg.telegramChatId),
          discordPublicMasked: maskSecret(wCfg.discordPublicUrl),
          discordAdminMasked: maskSecret(wCfg.discordAdminUrl),
          telegramTokenMasked: maskSecret(wCfg.telegramBotToken),
          telegramChatId: wCfg.telegramChatId || '',
          events: wCfg.events,
          updatedAt: wCfg.updatedAt,
          updatedBy: wCfg.updatedBy
        });
      }

      if (action === 'snapshots_list') {
        const db = readDbJson();
        if (!validateAdminTokenHeader(req, db)) {
          return sendJson(res, 403, { ok: false, error: 'Lista kopii zapasowych wymaga sesji Administratora.' });
        }
        const items = [];
        if (fs.existsSync(SNAPSHOTS_DIR)) {
          const files = fs.readdirSync(SNAPSHOTS_DIR).filter((f) => /^smpl-db-([A-Za-z0-9_-]+)\.json$/.test(f)).sort().reverse();
          files.forEach((bn) => {
            const fp = path.join(SNAPSHOTS_DIR, bn);
            const st = fs.statSync(fp);
            const mD = bn.match(/^smpl-db-([A-Za-z0-9_-]+)\.json$/);
            items.push({ name: bn, date: mD ? mD[1] : '', bytes: st.size, mtime: st.mtime.toISOString().slice(0, 16).replace('T', ' ') });
          });
        }
        return sendJson(res, 200, { ok: true, snapshots: items });
      }

      ensureS55FinaleSettledOnDisk();
      if (fs.existsSync(DB_FILE)) {
        try {
          const st = fs.statSync(DB_FILE);
          const curEtag = Math.floor(st.mtimeMs / 1000) + '-' + st.size;
          const reqEtag = parsedUrl.searchParams.get('etag') || '';
          if (reqEtag && reqEtag === curEtag && st.size > 20) {
            return sendJson(res, 200, { ok: true, unchanged: true, etag: curEtag }, { ETag: `"${curEtag}"` });
          }
          const raw = fs.readFileSync(DB_FILE, 'utf8');
          if (raw && raw.length > 20) {
            return sendJson(res, 200, raw, { ETag: `"${curEtag}"` });
          }
        } catch (e) {}
      }
      return sendJson(res, 200, { empty: true, server: 'NODE_ZERO_CONFIG_SECURED' });
    }

    if (req.method === 'POST') {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk.toString('utf8');
        if (body.length > 35 * 1024 * 1024) {
          req.destroy();
        }
      });
      req.on('end', async () => {
        if (action === 'admin_auth') {
          if (checkAuthLockout(req, res)) return;
          let creds = {};
          try { creds = JSON.parse(body || '{}'); } catch (e) {}
          const login = String(creds.login || creds.username || '').trim().toLowerCase();
          const pass = String(creds.password || '').trim();
          const db = readDbJson();
          if (!db || !Array.isArray(db.admins)) {
            return sendJson(res, 403, { ok: false, error: 'Baza nie została jeszcze zainicjalizowana.' });
          }
          const matched = db.admins.find((a) => {
            if (!a) return false;
            const u = String(a.username || '').trim().toLowerCase();
            const em = String(a.email || '').trim().toLowerCase();
            return (u && u === login) || (em && em === login);
          });
          if (!matched || !verifySecretLocal(matched, pass)) {
            recordAuthFailure(req);
            return sendJson(res, 403, { ok: false, error: 'Nieprawidłowy login lub hasło administratora.' });
          }
          if (matched.status && matched.status !== 'APPROVED') {
            recordAuthFailure(req);
            return sendJson(res, 403, { ok: false, error: 'Konto administratora nie jest zatwierdzone.' });
          }
          clearAuthFailures(req);
          const rawToken = crypto.randomBytes(24).toString('hex');
          const tokHash = crypto.createHash('sha256').update(rawToken).digest('hex');
          const tokens = loadTokens();
          const admDisplayName = matched.name || 'Admin';
          const admUsernameVal = String(matched.username || '');
          tokens[tokHash] = {
            adminId: String(matched.id),
            adminName: admDisplayName,
            name: admDisplayName,
            username: admUsernameVal,
            role: matched.role || 'CO_ADMIN',
            issuedAt: Math.floor(Date.now() / 1000),
            expiresAt: Math.floor(Date.now() / 1000) + 604800
          };
          saveTokens(tokens);
          return sendJson(res, 200, {
            ok: true,
            token: rawToken,
            adminId: String(matched.id),
            adminName: admDisplayName,
            username: admUsernameVal,
            role: matched.role || 'CO_ADMIN'
          });
        }

        if (action === 'admin_logout') {
          let logoutBody = {};
          try { logoutBody = JSON.parse(body || '{}') || {}; } catch (e) {}
          const tok = String(req.headers['x-smpl-admin-token'] || logoutBody._adminToken || logoutBody.token || '').trim();
          if (tok) {
            const tokHash = crypto.createHash('sha256').update(tok).digest('hex');
            const tokens = loadTokens();
            if (tokens[tokHash]) {
              delete tokens[tokHash];
              saveTokens(tokens);
            }
          }
          return sendJson(res, 200, { ok: true });
        }

        if (action === 'player_auth') {
          if (checkAuthLockout(req, res)) return;
          let creds = {};
          try { creds = JSON.parse(body || '{}') || {}; } catch (e) {}
          const login = String(creds.identifier || creds.login || '').trim().toLowerCase();
          const pass = String(creds.password || '').trim();
          if (!login || !pass) {
            return sendJson(res, 400, { ok: false, error: 'Podaj login/nick oraz hasło zawodnika.' });
          }
          const db = readDbJson();
          if (!db || !Array.isArray(db.players)) {
            return sendJson(res, 403, { ok: false, error: 'Baza danych nie została jeszcze zainicjalizowana.' });
          }
          let subject = (db.players || []).find((p) => p && !p.isPlaceholder && (
            (p.username && String(p.username).trim().toLowerCase() === login) ||
            (p.nick && String(p.nick).trim().toLowerCase() === login) ||
            (p.name && String(p.name).trim().toLowerCase() === login)
          )) || null;
          let subjectKind = subject ? 'PLAYER' : '';
          if (!subject && Array.isArray(db.registrations)) {
            subject = db.registrations.find((r) => r && (r.status === 'APPROVED_POOL' || r.status === 'PENDING') && (
              (r.username && String(r.username).trim().toLowerCase() === login) ||
              (r.nick && String(r.nick).trim().toLowerCase() === login) ||
              (r.name && String(r.name).trim().toLowerCase() === login)
            )) || null;
            if (subject) subjectKind = 'REG';
          }
          if (!subject || !verifySecretLocal(subject, pass)) {
            recordAuthFailure(req);
            return sendJson(res, 401, { ok: false, error: 'Nieprawidłowy login lub hasło zawodnika.' });
          }
          const sName = String(subject.name || '').trim().toLowerCase();
          const sNick = String(subject.nick || '').trim().toLowerCase();
          const isBl = Boolean(
            subject.isBlacklisted || subject.banned || subject.customRank === 'BLACKLISTED' ||
            (Array.isArray(db.blacklist) && db.blacklist.some((b) => b && (
              (b.name && String(b.name).trim().toLowerCase() === sName) ||
              (b.nick && String(b.nick).trim().toLowerCase() === sNick)
            )))
          );
          if (isBl) {
            recordAuthFailure(req);
            return sendJson(res, 403, { ok: false, error: 'Konto znajduje się na Czarnej Liście SMPL.' });
          }
          clearAuthFailures(req);
          const rawToken = crypto.randomBytes(24).toString('hex');
          const tokHash = crypto.createHash('sha256').update(rawToken).digest('hex');
          const tokens = loadTokens();
          const nowSec = Math.floor(Date.now() / 1000);
          tokens[tokHash] = {
            tokenType: 'PLAYER',
            subjectKind,
            subjectId: String(subject.id),
            username: String(subject.username || ''),
            name: String(subject.name || 'Zawodnik'),
            issuedAt: nowSec,
            expiresAt: nowSec + 1209600
          };
          saveTokens(tokens);
          return sendJson(res, 200, {
            ok: true,
            token: rawToken,
            subjectKind,
            subjectId: String(subject.id),
            name: String(subject.name || 'Zawodnik')
          });
        }

        if (action === 'player_league_membership') {
          let payload = {};
          try { payload = JSON.parse(body || '{}') || {}; } catch (e) {
            return sendJson(res, 400, { ok: false, error: 'Nieprawidłowy format JSON.' });
          }
          const pAuth = validatePlayerTokenHeader(req, payload);
          if (!pAuth) {
            return sendJson(res, 401, { ok: false, error: 'Wymagane uwierzytelnienie gracza (X-SMPL-Player-Token).' });
          }
          const db = readDbJson();
          if (!db || !Array.isArray(db.players)) {
            return sendJson(res, 400, { ok: false, error: 'Brak prawidłowej bazy danych SMPL.' });
          }
          const ps = (db.portalSettings && typeof db.portalSettings === 'object') ? db.portalSettings : {};
          if (!ps.seasonJoinOpen) {
            return sendJson(res, 403, { ok: false, error: 'Odmowa: Okno zapisów do ligi jest ZAMKNIĘTE. Poczekaj aż Administracja zatwierdzi początek sezonu.' });
          }
          const op = String(payload.op || '').trim().toLowerCase();
          const leagueId = String(payload.leagueId || '').trim().toUpperCase();
          if (op !== 'join' && op !== 'leave') {
            return sendJson(res, 400, { ok: false, error: 'Nieprawidłowa operacja (join/leave).' });
          }
          if (op === 'join') {
            if (!/^L\d{1,2}$/.test(leagueId)) {
              return sendJson(res, 400, { ok: false, error: 'Nieprawidłowy identyfikator ligi.' });
            }
            const lgMap = db.leagues || {};
            if (lgMap[leagueId] && lgMap[leagueId].enabled === false) {
              return sendJson(res, 400, { ok: false, error: 'Wybrana liga jest obecnie wyłączona.' });
            }
            if (Array.isArray(ps.seasonJoinAllowedLeagues) && ps.seasonJoinAllowedLeagues.length > 0 && !ps.seasonJoinAllowedLeagues.includes(leagueId)) {
              return sendJson(res, 403, { ok: false, error: 'Administracja otworzyła zapisy tylko dla wybranych lig.' });
            }
          }

          const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
          const pIdx = db.players.findIndex((p) => p && String(p.id) === String(pAuth.info.subjectId));
          let affectedPlayerId = '';
          if (pIdx >= 0) {
            const pl = db.players[pIdx];
            if (pl.isBlacklisted || pl.banned || pl.customRank === 'BLACKLISTED') {
              return sendJson(res, 403, { ok: false, error: 'Konto jest zbanowane na Czarnej Liście.' });
            }
            if (op === 'join') {
              pl.leagueId = leagueId;
              pl.active = true;
              pl.leftLeagueAt = null;
              pl.joinedViaButtonAt = nowStr;
            } else {
              pl.active = false;
              pl.leagueId = 'POOL';
              pl.leftLeagueAt = nowStr;
            }
            affectedPlayerId = String(pl.id);
          } else if (pAuth.info.subjectKind === 'REG' && op === 'join') {
            const regs = Array.isArray(db.registrations) ? db.registrations : [];
            const regObj = regs.find((r) => r && String(r.id) === String(pAuth.info.subjectId));
            if (!regObj) return sendJson(res, 404, { ok: false, error: 'Nie znaleziono konta rejestracji.' });
            if (regObj.status !== 'APPROVED_POOL') {
              return sendJson(res, 403, { ok: false, error: 'Konto oczekuje jeszcze na zatwierdzenie przez Administrację.' });
            }
            const nextExcelOrder = db.players
              .filter((p) => p && p.leagueId === leagueId)
              .reduce((mx, p) => Math.max(mx, Number(p.excelOrder || 0)), 0) + 1;
            const newId = 'PLR_' + Date.now() + '_' + Math.floor(Math.random() * 900 + 100);
            db.players.push({
              id: newId,
              name: String(regObj.name || 'Zawodnik'),
              nick: String(regObj.nick || 'Gracz'),
              username: String(regObj.username || ''),
              passwordHash: String(regObj.passwordHash || ''),
              fb: String(regObj.fbLink || ''),
              fbLink: String(regObj.fbLink || ''),
              leagueId,
              active: true,
              excelOrder: nextExcelOrder,
              joinedSeason: Number(db.season || 56),
              joinedViaButtonAt: nowStr,
              clanId: regObj.clanId || null,
              clanName: regObj.clanName || null,
              clanTag: regObj.clanTag || null,
              clanColor: regObj.clanColor || null,
              clanLogo: regObj.clanLogo || null,
              avatar: regObj.avatar || '',
              bio: String(regObj.bio || ''),
              playedBefore: Boolean(regObj.playedBefore),
              historicalArchiveName: regObj.linkedHistoricalName || null,
              penaltyPoints: 0,
              penaltyReason: '',
              yellowCards: 0,
              redCards: 0,
              isSuspended: false,
              customRank: null,
              trophies: [],
              notifications: [{ id: 'NOTIF_' + Date.now(), time: nowStr, text: `⚡ Dołączyłeś do ligi ${leagueId} przyciskiem startowym sezonu!` }]
            });
            regObj.status = 'ASSIGNED';
            regObj.assignedLeague = leagueId;
            regObj.assignedPlayerId = newId;
            pAuth.tokens[pAuth.tokHash].subjectKind = 'PLAYER';
            pAuth.tokens[pAuth.tokHash].subjectId = newId;
            saveTokens(pAuth.tokens);
            affectedPlayerId = newId;
          } else {
            return sendJson(res, 400, { ok: false, error: 'Brak uprawnionego profilu gracza dla tej akcji.' });
          }

          db.updatedAt = Date.now();
          const logItem = {
            id: 'LOG_' + Date.now(),
            time: nowStr,
            type: op === 'join' ? 'PLAYER_JOIN_LEAGUE' : 'PLAYER_LEAVE_LEAGUE',
            text: `${op === 'join' ? '⚡ Gracz' : '🚪 Gracz'} ${pAuth.info.name} ${op === 'join' ? `dołączył do ligi ${leagueId}` : 'opuścił ligę (okno sezonowe).'}`
          };
          if (!Array.isArray(db.activityLog)) db.activityLog = [];
          db.activityLog.unshift(logItem);
          if (db.activityLog.length > 120) db.activityLog = db.activityLog.slice(0, 120);
          if (!Array.isArray(db.logs)) db.logs = [];
          db.logs.unshift(logItem);
          if (db.logs.length > 300) db.logs = db.logs.slice(0, 300);
          if (fs.existsSync(DB_FILE) && fs.statSync(DB_FILE).size > 100) {
            try { fs.copyFileSync(DB_FILE, BACKUP_FILE); } catch (e) {}
          }
          fs.writeFileSync(DB_FILE, JSON.stringify(db), 'utf8');
          return sendJson(res, 200, { ok: true, op, leagueId, playerId: affectedPlayerId, state: db });
        }

        if (action === 'player_register') {
          const db = readDbJson();
          if (!db || !Array.isArray(db.players)) {
            return sendJson(res, 400, { ok: false, error: 'Baza danych SMPL na serwerze jest pusta lub uszkodzona.' });
          }
          let payload = {};
          try { payload = JSON.parse(body || '{}'); } catch (e) {
            return sendJson(res, 400, { ok: false, error: 'Nieprawidłowy format JSON formularza rejestracji.' });
          }
          if (!payload.acceptedRules || !payload.acceptedLegalGDPR) {
            return sendJson(res, 400, { ok: false, error: 'Musisz zaakceptować Regulamin Rozgrywek, Klauzulę Prawną / RODO oraz potwierdzić wymóg wieku 16+.' });
          }

          const cleanName = String(payload.name || '').trim().slice(0, 80);
          const cleanNick = String(payload.nick || '').trim().slice(0, 50);
          const cleanFb = String(payload.fbLink || '').trim().slice(0, 255);
          const passHash = String(payload.passwordHash || '').trim();
          if (cleanName.length < 2) return sendJson(res, 400, { ok: false, error: 'Podaj imię i nazwisko lub pseudonim (minimum 2 znaki).' });
          if (cleanNick.length < 2) return sendJson(res, 400, { ok: false, error: 'Podaj swój nick w grze Score! Match (minimum 2 znaki).' });
          if (cleanFb.length < 3) return sendJson(res, 400, { ok: false, error: 'Podaj kontakt Facebook / Messenger.' });
          if (!/^smplh1\$[a-f0-9]{8,64}$/i.test(passHash)) return sendJson(res, 400, { ok: false, error: 'Nieprawidłowy format zabezpieczenia hasła.' });

          const avRes = validateImageUriLocal(payload.avatar || '', 480000);
          if (!avRes.ok) return sendJson(res, 400, { ok: false, error: 'Awatar: ' + avRes.error });

          if (!Array.isArray(db.registrations)) db.registrations = [];
          if (!Array.isArray(db.clans)) db.clans = [];
          if (!Array.isArray(db.blacklist)) db.blacklist = [];

          const tsMs = Date.now();
          const reqIdRaw = String(payload.id || '').trim();
          const hasClientId = /^REG_[A-Za-z0-9_-]{3,60}$/.test(reqIdRaw);
          const regId = hasClientId ? reqIdRaw : ('REG_S55_' + tsMs + '_' + crypto.randomBytes(3).toString('hex'));

          if (hasClientId) {
            const existingReg = db.registrations.find((r) => r && String(r.id) === regId);
            if (existingReg) {
              return sendJson(res, 200, { ok: true, idempotent: true, registration: existingReg, clan: null, updatedAt: db.updatedAt || tsMs, state: db });
            }
          }

          const nameFold = foldPlCharsLocal(cleanName);
          const nickFold = foldPlCharsLocal(cleanNick);
          const fbLow = cleanFb.toLowerCase();
          if (isOnBlacklistLocal(db, nameFold, nickFold, fbLow)) {
            return sendJson(res, 403, { ok: false, error: '⛔ ODRAZU ODRZUCONO: Twoje dane widnieją na Czarnej Liście Score Match Ligi z dożywotnim zakazem gry!' });
          }

          const dupPlayer = db.players.find((p) => p && !p.isPlaceholder && !p.gdprDeleted && p.nick && foldPlCharsLocal(p.nick) === nickFold);
          if (dupPlayer) {
            return sendJson(res, 400, { ok: false, error: `Nick @${cleanNick} jest już przypisany do aktywnego gracza SMPL.` });
          }
          const dupPending = db.registrations.find((r) => r && r.status === 'PENDING' && r.nick && foldPlCharsLocal(r.nick) === nickFold);
          if (dupPending) {
            return sendJson(res, 400, { ok: false, error: `Zgłoszenie z nickiem @${cleanNick} już oczekuje w Panelu Admina!` });
          }

          const usedLogins = collectUsedLoginsLocal(db, false);
          const baseUser = payload.username ? toCleanUsernameLocal(payload.username) : toCleanUsernameLocal(cleanName);
          let cleanUser = baseUser;
          if (usedLogins[cleanUser]) {
            let sfx = 2;
            while (usedLogins[baseUser + '.' + sfx] && sfx < 999) sfx++;
            cleanUser = baseUser + '.' + sfx;
          }

          const cleanBio = String(payload.bio || '').replace(/\r\n|\r/g, '\n').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim().slice(0, 280);
          const cleanNotes = String(payload.notes || '').replace(/\r\n|\r/g, '\n').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim().slice(0, 500)
            || 'Konto założone przez gracza — oczekuje na dopisanie do wybranej ligi przez Administrację.';
          const prefLgRaw = String(payload.preferredLeague || 'L2').trim().toUpperCase();
          const prefLeague = /^[A-Z0-9_-]{1,12}$/.test(prefLgRaw) ? prefLgRaw : 'L2';
          const preference = String(payload.preference || '').trim().slice(0, 120) || (`Zapis do Score Match Liga (${prefLeague})`);
          const playedBefore = Boolean(payload.playedBefore);
          const linkedHist = playedBefore ? String(payload.linkedHistoricalName || '').trim().slice(0, 80) : '';
          const rulesVer = String(payload.acceptedRulesVersion || 'SMPL-REG-2026.1').trim().slice(0, 32) || 'SMPL-REG-2026.1';

          const nowFmt = new Date().toLocaleString('pl-PL', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\./g, '.');
          const clanRes = resolveClanPayloadLocal(db, payload, cleanName, tsMs, nowFmt);
          if (!clanRes.ok) return sendJson(res, 400, { ok: false, error: clanRes.error });

          const newReg = {
            id: regId,
            name: cleanName,
            nick: cleanNick,
            username: cleanUser,
            fbLink: cleanFb,
            preference,
            preferredLeague: prefLeague,
            passwordHash: passHash,
            acceptedRules: true,
            acceptedLegalGDPR: true,
            acceptedRulesVersion: rulesVer,
            acceptedAt: nowFmt,
            status: 'PENDING',
            submittedAt: nowFmt,
            notes: cleanNotes,
            avatar: avRes.value,
            bio: cleanBio,
            playedBefore,
            linkedHistoricalName: linkedHist,
            clanId: clanRes.clanId,
            clanName: clanRes.clanName,
            clanTag: clanRes.clanTag,
            clanLogo: clanRes.clanLogo
          };

          db.registrations.unshift(newReg);
          if (!Array.isArray(db.activityLog)) db.activityLog = [];
          db.activityLog.unshift({
            id: 'LOG_REG_' + tsMs,
            time: nowFmt,
            type: 'REGISTRATION',
            text: `📝 Gracz ${cleanName} (@${cleanNick}, login: ${cleanUser}) założył konto i trafił na Listę do Dopisania do Ligi (${preference}).`
          });
          if (db.activityLog.length > 120) db.activityLog = db.activityLog.slice(0, 120);
          db.updatedAt = tsMs;
          if (fs.existsSync(DB_FILE) && fs.statSync(DB_FILE).size > 100) {
            try { fs.copyFileSync(DB_FILE, BACKUP_FILE); } catch (e) {}
          }
          fs.writeFileSync(DB_FILE, JSON.stringify(db), 'utf8');
          return sendJson(res, 200, { ok: true, registration: newReg, clan: clanRes.createdClan, updatedAt: tsMs, state: db });
        }

        if (action === 'master_grant_admin') {
          let payload = {};
          try { payload = JSON.parse(body || '{}') || {}; } catch (e) {
            return sendJson(res, 400, { ok: false, error: 'Nieprawidłowy format JSON danych administratora.' });
          }
          const prevDb = readDbJson();
          const adminTokenInfo = validateAdminTokenHeader(req, prevDb, payload);
          const callerAdmObj = (adminTokenInfo && prevDb && Array.isArray(prevDb.admins))
            ? prevDb.admins.find((a) => a && String(a.id) === String(adminTokenInfo.adminId))
            : null;
          const callerRole = callerAdmObj && callerAdmObj.role ? String(callerAdmObj.role) : (adminTokenInfo ? String(adminTokenInfo.role || '') : '');
          if (!adminTokenInfo || callerRole !== 'MASTER_ADMIN') {
            return sendJson(res, 403, { ok: false, error: 'Odmowa dostępu: wyłącznie Master Admin (Szymon Komenda) może nadawać uprawnienia Administratora.' });
          }
          if (!prevDb || !Array.isArray(prevDb.players)) {
            return sendJson(res, 400, { ok: false, error: 'Baza danych SMPL na serwerze jest pusta lub uszkodzona.' });
          }
          if (!Array.isArray(prevDb.admins)) prevDb.admins = [];
          if (!Array.isArray(prevDb.registrations)) prevDb.registrations = [];

          const tsMs = Date.now();
          const reqIdRaw = String(payload.id || '').trim();
          const hasClientId = /^ADM_[A-Za-z0-9_-]{3,60}$/.test(reqIdRaw);
          const admId = hasClientId ? reqIdRaw : ('ADM_DIRECT_' + tsMs + '_' + crypto.randomBytes(3).toString('hex'));

          if (hasClientId) {
            const existingDirect = prevDb.admins.find((a) => a && String(a.id) === admId && String(a.status || '') === 'APPROVED');
            if (existingDirect) {
              return sendJson(res, 200, { ok: true, idempotent: true, admin: existingDirect, linkedPlayerId: null, updatedAt: prevDb.updatedAt || tsMs, state: prevDb });
            }
          }

          const sourcePlayerId = String(payload.sourcePlayerId || '').trim();
          const sourceRegId = String(payload.sourceRegId || '').trim();
          const linkPlayer = Object.prototype.hasOwnProperty.call(payload, 'linkPlayer') ? Boolean(payload.linkPlayer) : true;

          let srcPlayerIdx = -1;
          let srcPlayer = null;
          if (sourcePlayerId) {
            srcPlayerIdx = prevDb.players.findIndex((pl) => pl && !pl.isPlaceholder && String(pl.id) === sourcePlayerId);
            if (srcPlayerIdx < 0) return sendJson(res, 404, { ok: false, error: 'Nie znaleziono wskazanego gracza do awansu na Admina.' });
            srcPlayer = prevDb.players[srcPlayerIdx];
          }
          let srcReg = null;
          if (sourceRegId) {
            srcReg = prevDb.registrations.find((rg) => rg && String(rg.id) === sourceRegId) || null;
            if (!srcReg) return sendJson(res, 404, { ok: false, error: 'Nie znaleziono wskazanego zgłoszenia gracza.' });
          }

          const cleanName = String((payload.name && String(payload.name).trim()) || (srcPlayer && srcPlayer.name) || (srcReg && srcReg.name) || '').trim().slice(0, 80);
          if (cleanName.length < 2) return sendJson(res, 400, { ok: false, error: 'Podaj imię / nazwę nowego Administratora (minimum 2 znaki).' });

          const srcNick = (srcPlayer && srcPlayer.nick) ? String(srcPlayer.nick) : ((srcReg && srcReg.nick) ? String(srcReg.nick) : '');
          if (isOnBlacklistLocal(prevDb, foldPlCharsLocal(cleanName), foldPlCharsLocal(srcNick), '')) {
            return sendJson(res, 403, { ok: false, error: '⛔ Kandydat widnieje na Czarnej Liście SMPL i nie może otrzymać uprawnień Administratora.' });
          }

          const rawUsername = String((payload.username && String(payload.username).trim()) || (srcPlayer && srcPlayer.username) || (srcReg && srcReg.username) || toCleanUsernameLocal(cleanName)).trim().toLowerCase();
          if (!/^[a-z0-9._-]{3,40}$/.test(rawUsername)) {
            return sendJson(res, 400, { ok: false, error: 'Login administratora musi mieć 3–40 znaków (małe litery, cyfry, kropka, myślnik lub podkreślnik).' });
          }

          for (const admCheck of prevDb.admins) {
            if (!admCheck) continue;
            const chkId = String(admCheck.id || '');
            const chkUser = String(admCheck.username || '').trim().toLowerCase();
            if (chkUser === rawUsername && chkId !== admId) {
              const isMasterTarget = String(admCheck.role || '') === 'MASTER_ADMIN';
              const isSameLinkedPlayer = Boolean(srcPlayer && srcPlayer.adminId && String(srcPlayer.adminId) === chkId);
              const isReactivatable = !isMasterTarget && (String(admCheck.status || '') !== 'APPROVED' || isSameLinkedPlayer);
              if (!isReactivatable) {
                return sendJson(res, 400, { ok: false, error: `Login administratora "${rawUsername}" jest już zajęty przez aktywnego admina.` });
              }
            }
          }

          const inPassHash = String(payload.passwordHash || '').trim();
          const useExistingPass = Boolean(payload.useExistingPassword);
          let finalPassHash = '';
          if (inPassHash) {
            if (!/^smplh1\$[a-f0-9]{8,64}$/i.test(inPassHash)) {
              return sendJson(res, 400, { ok: false, error: 'Nieprawidłowy format zabezpieczenia hasła administratora.' });
            }
            finalPassHash = inPassHash;
          } else if (useExistingPass) {
            const candHash = String((srcPlayer && srcPlayer.passwordHash) || (srcReg && srcReg.passwordHash) || '').trim();
            if (/^smplh1\$[a-f0-9]{8,64}$/i.test(candHash)) finalPassHash = candHash;
          }
          if (!finalPassHash) {
            return sendJson(res, 400, { ok: false, error: 'Podaj hasło dla nowego Administratora (lub wskaż gracza posiadającego aktywne hasło).' });
          }

          const division = String(payload.division || 'Wszystkie Dywizje (Zarząd)').trim().slice(0, 80) || 'Wszystkie Dywizje (Zarząd)';
          const roleTitle = String(payload.roleTitle || ('Współadministrator — ' + division)).trim().slice(0, 100);
          const cleanFb = String((payload.fbLink && String(payload.fbLink).trim()) || (srcPlayer && srcPlayer.fbLink) || (srcReg && srcReg.fbLink) || 'https://m.me/smpl').trim().slice(0, 255);
          const cleanEmail = String((payload.email && String(payload.email).trim()) || (rawUsername + '@smpl.pl')).trim().toLowerCase().slice(0, 120);
          const rawAv = payload.avatar !== undefined ? String(payload.avatar || '') : String((srcPlayer && srcPlayer.avatar) || (srcReg && srcReg.avatar) || '');
          const avRes = validateImageUriLocal(rawAv, 480000);
          const cleanAvatar = avRes.ok ? avRes.value : '';

          const masterName = String((callerAdmObj && callerAdmObj.name) || adminTokenInfo.adminName || 'Szymon Komenda');
          const nowFmt = new Date().toLocaleString('pl-PL', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\./g, '.');

          const targetAdmIdx = prevDb.admins.findIndex((ad) => ad && (
            String(ad.id || '') === admId ||
            (String(ad.username || '').trim().toLowerCase() === rawUsername && String(ad.role || '') !== 'MASTER_ADMIN')
          ));

          let admRecord = {
            id: (targetAdmIdx >= 0 && prevDb.admins[targetAdmIdx].id) ? String(prevDb.admins[targetAdmIdx].id) : admId,
            name: cleanName,
            username: rawUsername,
            email: cleanEmail,
            fbLink: cleanFb,
            division,
            roleTitle,
            passwordHash: finalPassHash,
            role: 'CO_ADMIN',
            status: 'APPROVED',
            grantedDirectly: true,
            approvedBy: masterName,
            approvedAt: nowFmt,
            submittedAt: (targetAdmIdx >= 0 && prevDb.admins[targetAdmIdx].submittedAt) ? String(prevDb.admins[targetAdmIdx].submittedAt) : nowFmt,
            avatar: cleanAvatar
          };

          if (targetAdmIdx >= 0) {
            prevDb.admins[targetAdmIdx] = Object.assign({}, prevDb.admins[targetAdmIdx], admRecord);
            admRecord = prevDb.admins[targetAdmIdx];
          } else {
            prevDb.admins.push(admRecord);
          }

          let linkedPlayerId = null;
          if (linkPlayer && srcPlayerIdx >= 0) {
            prevDb.players[srcPlayerIdx].isAdminPlayer = true;
            prevDb.players[srcPlayerIdx].adminId = admRecord.id;
            prevDb.players[srcPlayerIdx].adminRole = 'CO_ADMIN';
            if (!Array.isArray(prevDb.players[srcPlayerIdx].notifications)) prevDb.players[srcPlayerIdx].notifications = [];
            prevDb.players[srcPlayerIdx].notifications.unshift({
              id: 'NOTIF_ADM_' + tsMs,
              time: nowFmt,
              text: `👑 Master Admin ${masterName} nadał Ci uprawnienia Administratora SMPL (login: ${rawUsername})!`
            });
            linkedPlayerId = String(prevDb.players[srcPlayerIdx].id);
          }

          if (!Array.isArray(prevDb.activityLog)) prevDb.activityLog = [];
          prevDb.activityLog.unshift({
            id: 'LOG_ADM_GRANT_' + tsMs + '_' + Math.floor(10 + Math.random() * 89),
            time: nowFmt,
            type: 'ADMIN_GRANT_DIRECT',
            text: `👑 Master Admin ${masterName} nadał uprawnienia Administratora ("TAK O") dla: ${cleanName} (@${rawUsername}, sekcja: ${division}).`
          });
          if (prevDb.activityLog.length > 120) prevDb.activityLog = prevDb.activityLog.slice(0, 120);

          prevDb.updatedAt = tsMs;
          if (fs.existsSync(DB_FILE) && fs.statSync(DB_FILE).size > 100) {
            try { fs.copyFileSync(DB_FILE, BACKUP_FILE); } catch (e) {}
          }
          fs.writeFileSync(DB_FILE, JSON.stringify(prevDb), 'utf8');
          return sendJson(res, 200, { ok: true, admin: admRecord, linkedPlayerId, updatedAt: tsMs, state: prevDb });
        }

        if (action === 'admin_manual_register') {
          let payload = {};
          try { payload = JSON.parse(body || '{}') || {}; } catch (e) {
            return sendJson(res, 400, { ok: false, error: 'Nieprawidłowy format JSON formularza konta gracza.' });
          }
          const prevDb = readDbJson();
          const adminTokenInfo = validateAdminTokenHeader(req, prevDb, payload);
          if (!adminTokenInfo) {
            return sendJson(res, 403, { ok: false, error: 'Odmowa dostępu: ręczne tworzenie kont wymaga ważnej sesji Administratora.' });
          }
          if (!prevDb || !Array.isArray(prevDb.players)) {
            return sendJson(res, 400, { ok: false, error: 'Baza danych SMPL na serwerze jest pusta lub uszkodzona.' });
          }
          if (!Array.isArray(prevDb.registrations)) prevDb.registrations = [];
          if (!Array.isArray(prevDb.clans)) prevDb.clans = [];

          const cleanName = String(payload.name || '').trim().slice(0, 80);
          const cleanNick = String(payload.nick || '').trim().slice(0, 50);
          const cleanFb = String(payload.fbLink || '').trim().slice(0, 255) || 'https://m.me/smpl';
          const passHash = String(payload.passwordHash || '').trim();
          if (cleanName.length < 2) return sendJson(res, 400, { ok: false, error: 'Podaj imię i nazwisko lub pseudonim gracza (minimum 2 znaki).' });
          if (cleanNick.length < 2) return sendJson(res, 400, { ok: false, error: 'Podaj nick gracza w grze Score! Match (minimum 2 znaki).' });
          if (!/^smplh1\$[a-f0-9]{8,64}$/i.test(passHash)) return sendJson(res, 400, { ok: false, error: 'Nieprawidłowy format zabezpieczenia hasła startowego.' });

          let targetMode = String(payload.targetMode || 'LEAGUE').trim().toUpperCase();
          const leagueId = String(payload.leagueId || 'L2').trim().toUpperCase();
          if (leagueId === 'APPROVED_POOL' || leagueId === 'POOL') targetMode = 'POOL';
          if (targetMode !== 'POOL' && targetMode !== 'LEAGUE') {
            return sendJson(res, 400, { ok: false, error: 'Nieprawidłowy tryb docelowy konta (LEAGUE lub POOL).' });
          }
          if (targetMode === 'LEAGUE' && !/^L\d{1,2}$/.test(leagueId)) {
            return sendJson(res, 400, { ok: false, error: 'Wybierz prawidłową ligę docelową lub Pulę Graczy.' });
          }

          const avRes = validateImageUriLocal(payload.avatar || '', 480000);
          if (!avRes.ok) return sendJson(res, 400, { ok: false, error: 'Awatar: ' + avRes.error });

          const tsMs = Date.now();
          const reqIdRaw = String(payload.id || '').trim();
          const hasClientId = /^[A-Za-z0-9_-]{4,64}$/.test(reqIdRaw);
          const entityId = hasClientId ? reqIdRaw : ((targetMode === 'POOL' ? 'REG_MAN_' : (leagueId + '_P_')) + tsMs + '_' + crypto.randomBytes(3).toString('hex'));

          if (hasClientId) {
            const exPl = prevDb.players.find((pl) => pl && String(pl.id || '') === entityId);
            if (exPl) return sendJson(res, 200, { ok: true, idempotent: true, mode: 'LEAGUE', player: exPl, registration: null, clan: null, updatedAt: prevDb.updatedAt || tsMs, state: prevDb });
            const exRg = prevDb.registrations.find((rg) => rg && String(rg.id || '') === entityId);
            if (exRg) return sendJson(res, 200, { ok: true, idempotent: true, mode: 'POOL', player: null, registration: exRg, clan: null, updatedAt: prevDb.updatedAt || tsMs, state: prevDb });
          }

          const nameFold = foldPlCharsLocal(cleanName);
          const nickFold = foldPlCharsLocal(cleanNick);
          if (isOnBlacklistLocal(prevDb, nameFold, nickFold, cleanFb.toLowerCase())) {
            return sendJson(res, 403, { ok: false, error: '⛔ Gracz widnieje na Czarnej Liście Score Match Ligi z dożywotnim zakazem gry.' });
          }

          const dupPlayer = prevDb.players.find((pl) => pl && !pl.isPlaceholder && !pl.gdprDeleted && pl.nick && foldPlCharsLocal(pl.nick) === nickFold);
          if (dupPlayer) return sendJson(res, 400, { ok: false, error: `Nick @${cleanNick} jest już przypisany do istniejącego gracza.` });
          const dupReg = prevDb.registrations.find((rg) => rg && (rg.status === 'PENDING' || rg.status === 'APPROVED_POOL') && rg.nick && foldPlCharsLocal(rg.nick) === nickFold);
          if (dupReg) return sendJson(res, 400, { ok: false, error: `Konto z nickiem @${cleanNick} już istnieje w kolejce/puli rejestracji.` });

          const usedLogins = collectUsedLoginsLocal(prevDb, true);
          const explicitUser = String(payload.username || '').trim().toLowerCase();
          let cleanUser = '';
          if (explicitUser) {
            if (!/^[a-z0-9._-]{3,40}$/.test(explicitUser)) {
              return sendJson(res, 400, { ok: false, error: 'Login gracza musi mieć 3–40 znaków (małe litery, cyfry, kropka, myślnik lub podkreślnik).' });
            }
            if (usedLogins[explicitUser]) {
              return sendJson(res, 400, { ok: false, error: `Login "${explicitUser}" jest już zajęty. Wpisz inny login (np. z cyfrą).` });
            }
            cleanUser = explicitUser;
          } else {
            const baseUser = toCleanUsernameLocal(cleanName);
            cleanUser = baseUser;
            if (usedLogins[cleanUser]) {
              let sfx = 2;
              while (usedLogins[baseUser + '.' + sfx] && sfx < 999) sfx++;
              cleanUser = baseUser + '.' + sfx;
            }
          }

          const admName = String(adminTokenInfo.adminName || 'Admin');
          const nowFmt = new Date().toLocaleString('pl-PL', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\./g, '.');
          const clanRes = resolveClanPayloadLocal(prevDb, payload, admName, tsMs, nowFmt);
          if (!clanRes.ok) return sendJson(res, 400, { ok: false, error: clanRes.error });

          const curSeason = Number(prevDb.season || 56);
          const linkedHist = String(payload.historicalArchiveName || '').trim().slice(0, 80);
          const cleanBio = String(payload.bio || '').replace(/\r\n|\r/g, '\n').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim().slice(0, 280);
          const histStats = (payload.historicalStats && typeof payload.historicalStats === 'object' && !Array.isArray(payload.historicalStats)) ? payload.historicalStats : null;
          const inTrophies = Array.isArray(payload.trophies) ? payload.trophies.slice(0, 40) : [];

          let outPlayer = null;
          let outReg = null;

          if (targetMode === 'POOL') {
            const prefLgRaw = String(payload.preferredLeague || 'L2').trim().toUpperCase();
            const prefLg = /^L\d{1,2}$/.test(prefLgRaw) ? prefLgRaw : 'L2';
            outReg = {
              id: entityId,
              name: cleanName,
              nick: cleanNick,
              username: cleanUser,
              fbLink: cleanFb,
              preference: `Konto utworzone ręcznie (Pula — ${prefLg})`,
              preferredLeague: prefLg,
              passwordHash: passHash,
              acceptedRules: true,
              acceptedLegalGDPR: true,
              acceptedRulesVersion: 'SMPL-REG-2026.1',
              acceptedAt: nowFmt,
              status: 'APPROVED_POOL',
              submittedAt: nowFmt,
              reviewedBy: admName,
              reviewedAt: nowFmt,
              manualCreatedBy: admName,
              notes: `Konto założone ręcznie przez Administratora ${admName} (login i hasło gotowe).`,
              avatar: avRes.value,
              bio: cleanBio,
              playedBefore: linkedHist !== '',
              linkedHistoricalName: linkedHist,
              clanId: clanRes.clanId,
              clanName: clanRes.clanName,
              clanTag: clanRes.clanTag,
              clanLogo: clanRes.clanLogo
            };
            prevDb.registrations.unshift(outReg);
          } else {
            if (!prevDb.leagues || typeof prevDb.leagues !== 'object') prevDb.leagues = {};
            if (!prevDb.leagues[leagueId]) {
              prevDb.leagues[leagueId] = { id: leagueId, name: `${leagueId} Liga SMPL`, shortName: leagueId, enabled: true, totalRounds: 15 };
            }
            const phIdx = prevDb.players.findIndex((pl) => pl && String(pl.leagueId || '') === leagueId && pl.active !== false && (pl.isPlaceholder || /^wolny los/i.test(String(pl.name || ''))));
            if (phIdx >= 0) {
              const oldPhName = String(prevDb.players[phIdx].name || 'WOLNY LOS');
              prevDb.players[phIdx].name = cleanName;
              prevDb.players[phIdx].nick = cleanNick;
              prevDb.players[phIdx].username = cleanUser;
              prevDb.players[phIdx].passwordHash = passHash;
              delete prevDb.players[phIdx].password;
              prevDb.players[phIdx].fb = cleanFb;
              prevDb.players[phIdx].fbLink = cleanFb;
              prevDb.players[phIdx].clanId = clanRes.clanId;
              prevDb.players[phIdx].clanName = clanRes.clanName;
              prevDb.players[phIdx].clanTag = clanRes.clanTag;
              prevDb.players[phIdx].clanLogo = clanRes.clanLogo;
              prevDb.players[phIdx].isPlaceholder = false;
              prevDb.players[phIdx].replacedPlaceholderName = oldPhName;
              prevDb.players[phIdx].avatar = avRes.value;
              prevDb.players[phIdx].bio = cleanBio;
              prevDb.players[phIdx].joinedSeason = curSeason;
              prevDb.players[phIdx].manualCreatedBy = admName;
              if (linkedHist) {
                prevDb.players[phIdx].historicalArchiveName = linkedHist;
                prevDb.players[phIdx].playedBefore = true;
              }
              if (histStats) prevDb.players[phIdx].historicalStats = histStats;
              if (inTrophies.length > 0) prevDb.players[phIdx].trophies = inTrophies;
              outPlayer = prevDb.players[phIdx];
            } else {
              const lgCount = prevDb.players.filter((pl) => pl && String(pl.leagueId || '') === leagueId).length;
              outPlayer = {
                id: entityId,
                name: cleanName,
                nick: cleanNick,
                username: cleanUser,
                passwordHash: passHash,
                fb: cleanFb,
                fbLink: cleanFb,
                leagueId,
                excelOrder: lgCount + 1,
                isPlaceholder: false,
                clanId: clanRes.clanId,
                clanName: clanRes.clanName,
                clanTag: clanRes.clanTag,
                clanLogo: clanRes.clanLogo,
                avatar: avRes.value,
                bio: cleanBio,
                penaltyPoints: 0,
                penaltyReason: '',
                joinedSeason: curSeason,
                manualCreatedBy: admName,
                active: true,
                trophies: inTrophies.length > 0 ? inTrophies : [],
                notifications: [{
                  id: 'NOTIF_MAN_' + tsMs,
                  time: nowFmt,
                  text: `✍️ Admin ${admName} utworzył Twoje konto i dopisał Cię do ${leagueId} (login: ${cleanUser}).`
                }]
              };
              if (linkedHist) {
                outPlayer.historicalArchiveName = linkedHist;
                outPlayer.playedBefore = true;
              }
              if (histStats) outPlayer.historicalStats = histStats;
              prevDb.players.push(outPlayer);
            }
          }

          if (!Array.isArray(prevDb.activityLog)) prevDb.activityLog = [];
          const destLabel = targetMode === 'POOL' ? 'Pula Aktywnych Kont (APPROVED_POOL)' : (`liga ${leagueId}`);
          prevDb.activityLog.unshift({
            id: 'LOG_MAN_REG_' + tsMs + '_' + Math.floor(10 + Math.random() * 89),
            time: nowFmt,
            type: 'ADMIN_MANUAL_REGISTER',
            text: `✍️ Admin ${admName} utworzył ręcznie konto gracza ${cleanName} (@${cleanNick}, login: ${cleanUser}) -> ${destLabel}.`
          });
          if (prevDb.activityLog.length > 120) prevDb.activityLog = prevDb.activityLog.slice(0, 120);

          prevDb.updatedAt = tsMs;
          if (fs.existsSync(DB_FILE) && fs.statSync(DB_FILE).size > 100) {
            try { fs.copyFileSync(DB_FILE, BACKUP_FILE); } catch (e) {}
          }
          fs.writeFileSync(DB_FILE, JSON.stringify(prevDb), 'utf8');
          return sendJson(res, 200, { ok: true, mode: targetMode, player: outPlayer, registration: outReg, clan: clanRes.createdClan, updatedAt: tsMs, state: prevDb });
        }

        if (action === 'admin_set_season_window') {
          let payload = {};
          try { payload = JSON.parse(body || '{}') || {}; } catch (e) { payload = {}; }
          const prevDb = readDbJson();
          const adminTokenInfo = validateAdminTokenHeader(req, prevDb, payload);
          if (!adminTokenInfo) {
            return sendJson(res, 401, {
              ok: false,
              code: 'ADMIN_TOKEN_EXPIRED',
              error: 'Sesja Administratora na serwerze wygasła lub brak tokena (X-SMPL-Admin-Token). Zaloguj się ponownie hasłem Admina i kliknij jeszcze raz.'
            });
          }
          if (!prevDb || !Array.isArray(prevDb.players)) {
            return sendJson(res, 400, { ok: false, error: 'Baza danych SMPL na serwerze jest pusta lub uszkodzona.' });
          }
          if (!prevDb.portalSettings || typeof prevDb.portalSettings !== 'object') {
            prevDb.portalSettings = {};
          }
          const isOpen = Boolean(payload.seasonJoinOpen || payload.isOpen);
          const phase = payload.seasonWindowPhase && String(payload.seasonWindowPhase).trim()
            ? String(payload.seasonWindowPhase).trim()
            : (isOpen ? 'OPEN' : 'ENDED');
          const admName = String(adminTokenInfo.adminName || 'Administrator');
          const nowFmt = new Date().toISOString().slice(0, 16).replace('T', ' ');
          const tsMs = Date.now();

          prevDb.portalSettings.seasonJoinOpen = isOpen;
          prevDb.portalSettings.seasonWindowPhase = phase;
          prevDb.portalSettings.seasonJoinUpdatedBy = admName;
          prevDb.portalSettings.seasonJoinUpdatedAt = nowFmt;
          if (Array.isArray(payload.allowedLeagues)) {
            prevDb.portalSettings.seasonJoinAllowedLeagues = payload.allowedLeagues
              .map((lg) => String(lg || '').trim().toUpperCase())
              .filter((lg) => /^L\d{1,2}$/.test(lg));
          } else if (!Array.isArray(prevDb.portalSettings.seasonJoinAllowedLeagues)) {
            prevDb.portalSettings.seasonJoinAllowedLeagues = [];
          }
          if (!Array.isArray(prevDb.activityLog)) prevDb.activityLog = [];
          prevDb.activityLog.unshift({
            id: 'LOG_WIN_' + tsMs + '_' + Math.floor(10 + Math.random() * 89),
            time: nowFmt,
            type: isOpen ? 'SEASON_WINDOW_OPEN' : 'SEASON_WINDOW_CLOSE',
            text: isOpen
              ? `🟢 Admin ${admName} zatwierdził POCZĄTEK SEZONU — przyciski [Dołącz do ligi / Opuść ligę] są OTWARTE dla graczy.`
              : `🔴 Admin ${admName} zatwierdził KONIEC / ZAMKNIĘCIE okna zapisów — dołączanie/opuszczanie dla graczy zostało ZABLOKOWANE.`
          });
          if (prevDb.activityLog.length > 120) prevDb.activityLog = prevDb.activityLog.slice(0, 120);
          prevDb.updatedAt = tsMs;
          if (fs.existsSync(DB_FILE) && fs.statSync(DB_FILE).size > 100) {
            try { fs.copyFileSync(DB_FILE, BACKUP_FILE); } catch (e) {}
          }
          fs.writeFileSync(DB_FILE, JSON.stringify(prevDb), 'utf8');
          return sendJson(res, 200, {
            ok: true,
            seasonJoinOpen: isOpen,
            seasonWindowPhase: phase,
            portalSettings: prevDb.portalSettings,
            updatedAt: tsMs,
            state: prevDb
          });
        }

        if (action === 'admin_set_maintenance') {
          let payload = {};
          try { payload = JSON.parse(body || '{}') || {}; } catch (e) { payload = {}; }
          const prevDb = readDbJson();
          const adminTokenInfo = validateAdminTokenHeader(req, prevDb, payload);
          if (!adminTokenInfo) {
            return sendJson(res, 401, {
              ok: false,
              code: 'ADMIN_TOKEN_EXPIRED',
              error: 'Sesja Administratora na serwerze wygasła lub brak tokena (X-SMPL-Admin-Token). Zaloguj się ponownie hasłem Admina.'
            });
          }
          if (!prevDb || !Array.isArray(prevDb.players)) {
            return sendJson(res, 400, { ok: false, error: 'Baza danych SMPL na serwerze jest pusta lub uszkodzona.' });
          }
          if (!prevDb.portalSettings || typeof prevDb.portalSettings !== 'object') prevDb.portalSettings = {};
          const prevMaint = (prevDb.portalSettings.maintenanceMode && typeof prevDb.portalSettings.maintenanceMode === 'object')
            ? prevDb.portalSettings.maintenanceMode : {};
          const enabled = Boolean(payload.enabled);
          const cleanMsg = String(Object.prototype.hasOwnProperty.call(payload, 'message') ? (payload.message || '') : (prevMaint.message || ''))
            .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim().slice(0, 400)
            || 'Trwają prace techniczne na portalu Score Match Liga. Wracamy za chwilę!';
          const admName = String(adminTokenInfo.adminName || 'Szymon Komenda');
          const nowFmt = new Date().toISOString().slice(0, 16).replace('T', ' ');
          const tsMs = Date.now();
          prevDb.portalSettings.maintenanceMode = {
            enabled,
            message: cleanMsg,
            updatedBy: admName,
            updatedAt: nowFmt
          };
          prevDb.updatedAt = tsMs;
          const logItem = {
            id: 'LOG_MAINT_' + tsMs + '_' + Math.floor(10 + Math.random() * 89),
            time: nowFmt,
            type: enabled ? 'MAINTENANCE_ENABLED' : 'MAINTENANCE_DISABLED',
            text: enabled
              ? `🔧 Admin ${admName} WŁĄCZYŁ tryb Przerwy Technicznej.`
              : `🟢 Admin ${admName} WYŁĄCZYŁ tryb Przerwy Technicznej — portal jest w pełni aktywny.`
          };
          if (!Array.isArray(prevDb.activityLog)) prevDb.activityLog = [];
          prevDb.activityLog.unshift(logItem);
          if (prevDb.activityLog.length > 120) prevDb.activityLog = prevDb.activityLog.slice(0, 120);
          if (!Array.isArray(prevDb.logs)) prevDb.logs = [];
          prevDb.logs.unshift(logItem);
          if (prevDb.logs.length > 300) prevDb.logs = prevDb.logs.slice(0, 300);
          const enc = JSON.stringify(prevDb);
          fs.writeFileSync(DB_FILE, enc, 'utf8');
          try { fs.writeFileSync(BACKUP_FILE, enc, 'utf8'); } catch (e) {}
          return sendJson(res, 200, {
            ok: true,
            maintenanceMode: prevDb.portalSettings.maintenanceMode,
            updatedAt: tsMs,
            state: prevDb
          });
        }

        if (action === 'admin_set_s55_summary_visibility') {
          let payload = {};
          try { payload = JSON.parse(body || '{}') || {}; } catch (e) { payload = {}; }
          const prevDb = readDbJson();
          const adminTokenInfo = validateAdminTokenHeader(req, prevDb, payload);
          if (!adminTokenInfo) {
            return sendJson(res, 401, {
              ok: false,
              code: 'ADMIN_TOKEN_EXPIRED',
              error: 'Tylko zalogowany Administrator może włączać lub ukrywać panel podsumowania sezonu na stronie głównej.'
            });
          }
          if (!prevDb || !Array.isArray(prevDb.players)) {
            return sendJson(res, 400, { ok: false, error: 'Baza danych SMPL na serwerze jest pusta lub uszkodzona.' });
          }
          if (!prevDb.portalSettings || typeof prevDb.portalSettings !== 'object') prevDb.portalSettings = {};
          const hidden = Boolean(payload.hidden);
          const admName = String(adminTokenInfo.adminName || 'Szymon Komenda');
          const nowFmt = new Date().toISOString().slice(0, 16).replace('T', ' ');
          const tsMs = Date.now();
          prevDb.portalSettings.s55FinaleMainHidden = hidden;
          prevDb.portalSettings.s55FinaleMainUpdatedBy = admName;
          prevDb.portalSettings.s55FinaleMainUpdatedAt = nowFmt;
          prevDb.updatedAt = tsMs;
          const logItem = {
            id: 'LOG_S55_VIS_' + tsMs + '_' + Math.floor(10 + Math.random() * 89),
            time: nowFmt,
            type: hidden ? 'S55_SUMMARY_HIDDEN' : 'S55_SUMMARY_SHOWN',
            text: hidden
              ? `🙈 Admin ${admName} UKRYŁ panel Podsumowania Sezonu 55 na stronie głównej.`
              : `👁️ Admin ${admName} WŁĄCZYŁ panel Podsumowania Sezonu 55 na stronie głównej.`
          };
          if (!Array.isArray(prevDb.activityLog)) prevDb.activityLog = [];
          prevDb.activityLog.unshift(logItem);
          if (prevDb.activityLog.length > 120) prevDb.activityLog = prevDb.activityLog.slice(0, 120);
          if (!Array.isArray(prevDb.logs)) prevDb.logs = [];
          prevDb.logs.unshift(logItem);
          if (prevDb.logs.length > 300) prevDb.logs = prevDb.logs.slice(0, 300);
          const encVis = JSON.stringify(prevDb);
          fs.writeFileSync(DB_FILE, encVis, 'utf8');
          try { fs.writeFileSync(BACKUP_FILE, encVis, 'utf8'); } catch (e) {}
          return sendJson(res, 200, {
            ok: true,
            s55FinaleMainHidden: hidden,
            updatedAt: tsMs,
            state: prevDb
          });
        }

        if (action === 'admin_set_countdown') {
          let payload = {};
          try { payload = JSON.parse(body || '{}') || {}; } catch (e) { payload = {}; }
          const prevDb = readDbJson();
          const adminTokenInfo = validateAdminTokenHeader(req, prevDb, payload);
          if (!adminTokenInfo) {
            return sendJson(res, 401, {
              ok: false,
              code: 'ADMIN_TOKEN_EXPIRED',
              error: 'Sesja Administratora na serwerze wygasła lub brak tokena (X-SMPL-Admin-Token). Zaloguj się ponownie hasłem Admina.'
            });
          }
          if (!prevDb || !Array.isArray(prevDb.players)) {
            return sendJson(res, 400, { ok: false, error: 'Baza danych SMPL na serwerze jest pusta lub uszkodzona.' });
          }
          if (!prevDb.portalSettings || typeof prevDb.portalSettings !== 'object') prevDb.portalSettings = {};
          const existingCd = (prevDb.portalSettings.seasonCountdown && typeof prevDb.portalSettings.seasonCountdown === 'object')
            ? prevDb.portalSettings.seasonCountdown : {};

          const enabled = Boolean(payload.enabled);
          let seasonNum = Number(payload.season !== undefined ? payload.season : (existingCd.season || 56));
          if (!Number.isFinite(seasonNum) || seasonNum < 1 || seasonNum > 999) seasonNum = 56;
          seasonNum = Math.round(seasonNum);

          let targetDate = String(payload.targetDate !== undefined ? payload.targetDate : (existingCd.targetDate || '2026-12-21')).trim();
          if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) targetDate = '2026-12-21';

          let targetTime = String(payload.targetTime !== undefined ? payload.targetTime : (existingCd.targetTime || '18:00')).trim();
          if (!/^\d{2}:\d{2}$/.test(targetTime)) targetTime = '18:00';

          let timeZone = String(payload.timeZone !== undefined ? payload.timeZone : (existingCd.timeZone || 'Europe/Warsaw')).trim();
          if (!/^[A-Za-z0-9_/+\-]{2,64}$/.test(timeZone)) timeZone = 'Europe/Warsaw';

          let s55EndDate = String(payload.s55EndDate !== undefined ? payload.s55EndDate : (existingCd.s55EndDate || '2026-12-06')).trim();
          if (!/^\d{4}-\d{2}-\d{2}$/.test(s55EndDate)) s55EndDate = '2026-12-06';

          let breakWeeks = Math.round(Number(payload.breakWeeks !== undefined ? payload.breakWeeks : (existingCd.breakWeeks !== undefined ? existingCd.breakWeeks : 2)));
          if (!Number.isFinite(breakWeeks) || breakWeeks < 0) breakWeeks = 0;
          if (breakWeeks > 12) breakWeeks = 12;

          let roundsPerWeek = Math.round(Number(payload.roundsPerWeek !== undefined ? payload.roundsPerWeek : (existingCd.roundsPerWeek || 4)));
          if (!Number.isFinite(roundsPerWeek) || roundsPerWeek < 1) roundsPerWeek = 4;
          if (roundsPerWeek > 15) roundsPerWeek = 15;

          const cleanStr = (rawVal, fallback, maxLen) => {
            const s = String(rawVal || '').replace(/<[^>]*>/g, '').replace(/[\r\n]+/g, ' ').replace(/[\x00-\x1F\x7F]/g, '').trim();
            return (s || fallback).slice(0, maxLen);
          };

          const title = cleanStr(
            Object.prototype.hasOwnProperty.call(payload, 'title') ? payload.title : existingCd.title,
            `WIELKI START SEZONU ${seasonNum}`,
            120
          );
          const subtitle = cleanStr(
            Object.prototype.hasOwnProperty.call(payload, 'subtitle') ? payload.subtitle : existingCd.subtitle,
            'Ekstraklasa & 2. Liga • Nowe Karty UT, Sklepik Coins i Walka o Puchar Mistrzów!',
            240
          );
          const phaseNote = cleanStr(
            Object.prototype.hasOwnProperty.call(payload, 'phaseNote') ? payload.phaseNote : existingCd.phaseNote,
            `Excel S55: Ekstraklasa 138/240 (K9–K15 ≈ 2 tyg.) + ${breakWeeks} tyg. przerwy międzysezonowej`,
            200
          );
          const ctaLabel = cleanStr(
            Object.prototype.hasOwnProperty.call(payload, 'ctaLabel') ? payload.ctaLabel : existingCd.ctaLabel,
            `📝 Zapisz się do Sezonu ${seasonNum}`,
            64
          );
          const allowedTabs = ['register', 'standings', 'schedule', 'profile', 'archive', 'shop'];
          let ctaTab = String(payload.ctaTab !== undefined ? payload.ctaTab : (existingCd.ctaTab || 'register')).trim();
          if (!allowedTabs.includes(ctaTab)) ctaTab = 'register';

          let targetIso = String(payload.targetIso || '').trim();
          if (!targetIso || targetIso.length > 40) targetIso = `${targetDate}T${targetTime}:00`;

          const admName = String(adminTokenInfo.adminName || 'Szymon Komenda');
          const nowFmt = new Date().toISOString().slice(0, 16).replace('T', ' ');
          const tsMs = Date.now();
          const wasEnabled = Boolean(existingCd.enabled);

          prevDb.portalSettings.seasonCountdown = {
            enabled,
            season: seasonNum,
            targetDate,
            targetTime,
            timeZone,
            targetIso,
            s55EndDate,
            breakWeeks,
            roundsPerWeek,
            title,
            subtitle,
            phaseNote,
            ctaLabel,
            ctaTab,
            updatedBy: admName,
            updatedAt: nowFmt
          };
          prevDb.updatedAt = tsMs;

          const logItem = {
            id: 'LOG_CD_' + tsMs + '_' + Math.floor(10 + Math.random() * 89),
            time: nowFmt,
            type: enabled ? (wasEnabled ? 'COUNTDOWN_UPDATED' : 'COUNTDOWN_STARTED') : 'COUNTDOWN_STOPPED',
            text: enabled
              ? `⏱️ Admin ${admName} ${wasEnabled ? 'ZAKTUALIZOWAŁ' : 'URUCHOMIŁ'} Wielkie Odliczanie do Sezonu ${seasonNum} (Start: ${targetDate} ${targetTime}, przerwa ${breakWeeks} tyg.).`
              : `⏹️ Admin ${admName} ZATRZYMAŁ / UKRYŁ Wielkie Odliczanie do Sezonu ${seasonNum}.`
          };
          if (!Array.isArray(prevDb.activityLog)) prevDb.activityLog = [];
          prevDb.activityLog.unshift(logItem);
          if (prevDb.activityLog.length > 120) prevDb.activityLog = prevDb.activityLog.slice(0, 120);
          if (!Array.isArray(prevDb.logs)) prevDb.logs = [];
          prevDb.logs.unshift(logItem);
          if (prevDb.logs.length > 300) prevDb.logs = prevDb.logs.slice(0, 300);

          const enc = JSON.stringify(prevDb);
          fs.writeFileSync(DB_FILE, enc, 'utf8');
          try { fs.writeFileSync(BACKUP_FILE, enc, 'utf8'); } catch (e) {}
          return sendJson(res, 200, {
            ok: true,
            seasonCountdown: prevDb.portalSettings.seasonCountdown,
            updatedAt: tsMs,
            state: prevDb
          });
        }

        if (action === 'admin_set_round_extension') {
          let payload = {};
          try { payload = JSON.parse(body || '{}') || {}; } catch (e) { payload = {}; }
          const prevDb = readDbJson();
          const adminTokenInfo = validateAdminTokenHeader(req, prevDb, payload);
          if (!adminTokenInfo) {
            return sendJson(res, 401, {
              ok: false,
              code: 'ADMIN_TOKEN_EXPIRED',
              error: 'Sesja Administratora na serwerze wygasła lub brak tokena (X-SMPL-Admin-Token). Zaloguj się ponownie hasłem Admina.'
            });
          }
          if (!prevDb || !Array.isArray(prevDb.players)) {
            return sendJson(res, 400, { ok: false, error: 'Baza danych SMPL na serwerze jest pusta lub uszkodzona.' });
          }
          if (!prevDb.weeklyConfig || typeof prevDb.weeklyConfig !== 'object') {
            prevDb.weeklyConfig = { roundsPerWeek: 4, currentWeek: 1, totalWeeks: 4 };
          }
          if (!Array.isArray(prevDb.weeklyConfig.extensions)) {
            prevDb.weeklyConfig.extensions = [];
          }

          const admName = String(adminTokenInfo.adminName || 'Szymon Komenda');
          const nowFmt = new Date().toISOString().slice(0, 16).replace('T', ' ');
          const tsMs = Date.now();
          const op = String(payload.op || 'set').trim().toLowerCase();

          if (op === 'remove' || op === 'clear') {
            const targetId = String(payload.id || '').trim();
            const removedLabels = [];
            prevDb.weeklyConfig.extensions = prevDb.weeklyConfig.extensions.filter((exItem) => {
              if (!exItem || typeof exItem !== 'object') return false;
              const exId = String(exItem.id || '');
              if (targetId === 'ALL' || (targetId !== '' && exId === targetId)) {
                removedLabels.push(String(exItem.scopeLabel || exId));
                return false;
              }
              return true;
            });
            prevDb.updatedAt = tsMs;
            const lblTxt = removedLabels.length ? removedLabels.join(', ') : (targetId === 'ALL' ? 'wszystkie kolejki' : targetId);
            const logItem = {
              id: 'LOG_EXT_CLR_' + tsMs + '_' + Math.floor(10 + Math.random() * 89),
              time: nowFmt,
              type: 'ROUND_EXTENSION_CLEARED',
              text: `⏹️ Admin ${admName} zakończył przedłużenie terminu (${lblTxt}).`
            };
            if (!Array.isArray(prevDb.activityLog)) prevDb.activityLog = [];
            prevDb.activityLog.unshift(logItem);
            if (prevDb.activityLog.length > 120) prevDb.activityLog = prevDb.activityLog.slice(0, 120);
            if (!Array.isArray(prevDb.logs)) prevDb.logs = [];
            prevDb.logs.unshift(logItem);
            if (prevDb.logs.length > 300) prevDb.logs = prevDb.logs.slice(0, 300);

            const enc = JSON.stringify(prevDb);
            fs.writeFileSync(DB_FILE, enc, 'utf8');
            try { fs.writeFileSync(BACKUP_FILE, enc, 'utf8'); } catch (e) {}
            return sendJson(res, 200, {
              ok: true,
              extensions: prevDb.weeklyConfig.extensions,
              updatedAt: tsMs,
              state: prevDb
            });
          }

          const allowedScopes = ['WEEK', 'ROUND', 'ALL_ACTIVE'];
          let scopeType = String(payload.scopeType || 'WEEK').trim().toUpperCase();
          if (!allowedScopes.includes(scopeType)) scopeType = 'WEEK';

          const rpw = Math.max(1, Number(prevDb.weeklyConfig.roundsPerWeek || 4));
          const curW = Math.max(1, Number(prevDb.weeklyConfig.currentWeek || 1));
          let weekNum = Math.round(Number(payload.weekNum !== undefined ? payload.weekNum : curW));
          if (!Number.isFinite(weekNum) || weekNum < 1 || weekNum > 60) weekNum = curW;

          let roundNum = Math.round(Number(payload.roundNum !== undefined ? payload.roundNum : ((curW - 1) * rpw + 1)));
          if (!Number.isFinite(roundNum) || roundNum < 1 || roundNum > 60) roundNum = 1;

          let leagueScope = String(payload.leagueScope || 'ALL').trim().toUpperCase();
          if (leagueScope !== 'ALL' && !/^L\d{1,2}$/.test(leagueScope)) leagueScope = 'ALL';

          const extendedUntilDate = String(payload.extendedUntilDate || '').trim();
          if (!/^\d{4}-\d{2}-\d{2}$/.test(extendedUntilDate)) {
            return sendJson(res, 400, { ok: false, error: 'Wybierz prawidłową datę nowego terminu kolejki (RRRR-MM-DD).' });
          }
          let extendedUntilTime = String(payload.extendedUntilTime || '23:59').trim();
          if (!/^\d{2}:\d{2}$/.test(extendedUntilTime)) extendedUntilTime = '23:59';

          let timeZone = String(payload.timeZone || 'Europe/Warsaw').trim();
          if (!/^[A-Za-z0-9_/+\-]{2,64}$/.test(timeZone)) timeZone = 'Europe/Warsaw';

          const allowedTags = ['HOLIDAYS', 'WEEKEND', 'TECH', 'ARREARS', 'CUSTOM'];
          let occasionTag = String(payload.occasionTag || 'HOLIDAYS').trim().toUpperCase();
          if (!allowedTags.includes(occasionTag)) occasionTag = 'CUSTOM';

          const cleanReason = (String(payload.reason || '')
            .replace(/<[^>]*>/g, '')
            .replace(/[\r\n]+/g, ' ')
            .replace(/[\x00-\x1F\x7F]/g, '')
            .trim() || 'Przedłużenie terminu kolejki ze względu na okoliczności wyjątkowe.').slice(0, 280);

          const extId = scopeType === 'WEEK'
            ? `EXT_WEEK_${weekNum}_${leagueScope}`
            : (scopeType === 'ROUND' ? `EXT_ROUND_${roundNum}_${leagueScope}` : `EXT_ALL_ACTIVE_${leagueScope}`);

          let leagueNameSuffix = 'Wszystkie ligi';
          if (leagueScope !== 'ALL') {
            leagueNameSuffix = (prevDb.leagues && prevDb.leagues[leagueScope] && prevDb.leagues[leagueScope].name)
              ? String(prevDb.leagues[leagueScope].name)
              : leagueScope;
          }
          let scopeLabel = '';
          if (scopeType === 'WEEK') {
            const rStart = (weekNum - 1) * rpw + 1;
            const rEnd = weekNum * rpw;
            scopeLabel = `Tydzień #${weekNum} (Kolejki K${rStart}–K${rEnd}) • ${leagueNameSuffix}`;
          } else if (scopeType === 'ROUND') {
            scopeLabel = `Kolejka #${roundNum} • ${leagueNameSuffix}`;
          } else {
            scopeLabel = `Wszystkie aktywne i zaległe kolejki • ${leagueNameSuffix}`;
          }

          const extRecord = {
            id: extId,
            enabled: true,
            scopeType,
            weekNum,
            roundNum,
            leagueScope,
            scopeLabel,
            occasionTag,
            reason: cleanReason,
            extendedUntilDate,
            extendedUntilTime,
            timeZone,
            updatedBy: admName,
            updatedAt: nowFmt
          };

          prevDb.weeklyConfig.extensions = [
            extRecord,
            ...prevDb.weeklyConfig.extensions.filter((ex) => ex && String(ex.id || '') !== extId)
          ].slice(0, 20);

          const notifyPlayers = Object.prototype.hasOwnProperty.call(payload, 'notifyPlayers') ? Boolean(payload.notifyPlayers) : true;
          let notifiedCount = 0;
          if (notifyPlayers) {
            prevDb.players.forEach((pl, pIdx) => {
              if (!pl || pl.isPlaceholder || pl.gdprDeleted || pl.active === false) return;
              const pLid = String(pl.leagueId || '');
              if (!pLid || pLid === 'POOL') return;
              if (leagueScope !== 'ALL' && pLid !== leagueScope) return;
              if (!Array.isArray(pl.notifications)) pl.notifications = [];
              pl.notifications.unshift({
                id: 'NOTIF_EXT_' + tsMs + '_' + pIdx,
                type: 'ROUND_EXTENDED',
                time: nowFmt,
                read: false,
                title: `⏳ Przedłużono termin: ${scopeLabel}`,
                text: `Nowy termin rozegrania meczów: ${extendedUntilDate} ${extendedUntilTime} — ${cleanReason} (Admin: ${admName})`
              });
              if (pl.notifications.length > 40) pl.notifications = pl.notifications.slice(0, 40);
              notifiedCount++;
            });
          }

          prevDb.updatedAt = tsMs;
          const logItem = {
            id: 'LOG_EXT_' + tsMs + '_' + Math.floor(10 + Math.random() * 89),
            time: nowFmt,
            type: 'ROUND_EXTENDED',
            text: `⏳ Admin ${admName} przedłużył termin (${scopeLabel}) do ${extendedUntilDate} ${extendedUntilTime} — Powód: ${cleanReason}${notifyPlayers ? ` (powiadomiono ${notifiedCount} graczy)` : ''}.`
          };
          if (!Array.isArray(prevDb.activityLog)) prevDb.activityLog = [];
          prevDb.activityLog.unshift(logItem);
          if (prevDb.activityLog.length > 120) prevDb.activityLog = prevDb.activityLog.slice(0, 120);
          if (!Array.isArray(prevDb.logs)) prevDb.logs = [];
          prevDb.logs.unshift(logItem);
          if (prevDb.logs.length > 300) prevDb.logs = prevDb.logs.slice(0, 300);

          const enc = JSON.stringify(prevDb);
          fs.writeFileSync(DB_FILE, enc, 'utf8');
          try { fs.writeFileSync(BACKUP_FILE, enc, 'utf8'); } catch (e) {}
          return sendJson(res, 200, {
            ok: true,
            extension: extRecord,
            extensions: prevDb.weeklyConfig.extensions,
            notifiedCount,
            updatedAt: tsMs,
            state: prevDb
          });
        }

        if (action === 'admin_release_round') {
          let payload = {};
          try { payload = JSON.parse(body || '{}') || {}; } catch (e) { payload = {}; }
          const prevDb = readDbJson();
          const adminTokenInfo = validateAdminTokenHeader(req, prevDb, payload);
          if (!adminTokenInfo) {
            return sendJson(res, 401, {
              ok: false,
              code: 'ADMIN_TOKEN_EXPIRED',
              error: 'Sesja Administratora na serwerze wygasła lub brak tokena (X-SMPL-Admin-Token). Zaloguj się ponownie hasłem Admina.'
            });
          }
          if (!prevDb || !Array.isArray(prevDb.players)) {
            return sendJson(res, 400, { ok: false, error: 'Baza danych SMPL na serwerze jest pusta lub uszkodzona.' });
          }
          if (!prevDb.weeklyConfig || typeof prevDb.weeklyConfig !== 'object') {
            prevDb.weeklyConfig = { roundsPerWeek: 4, currentWeek: 1, totalWeeks: 4 };
          }
          const rpw = Math.max(1, Number(prevDb.weeklyConfig.roundsPerWeek || 4));
          let maxRound = 15;
          Object.values(prevDb.leagues || {}).forEach((lObj) => {
            if (lObj && Number(lObj.totalRounds || 0) > maxRound) maxRound = Number(lObj.totalRounds);
          });
          (prevDb.matches || []).forEach((mItem) => {
            if (mItem && Number(mItem.round || 0) > maxRound) maxRound = Number(mItem.round);
          });
          const totalWeeks = Math.max(1, Math.ceil(maxRound / rpw));
          const prevWeek = Math.max(1, Number(prevDb.weeklyConfig.currentWeek || 1));
          let targetWeek = Math.round(Number(payload.weekNum !== undefined ? payload.weekNum : prevWeek));
          if (!Number.isFinite(targetWeek) || targetWeek < 1) targetWeek = 1;
          if (targetWeek > totalWeeks) targetWeek = totalWeeks;

          let targetRound = Math.round(Number(payload.roundNum !== undefined ? payload.roundNum : ((targetWeek - 1) * rpw + 1)));
          if (!Number.isFinite(targetRound) || targetRound < 1) targetRound = 1;
          if (targetRound > maxRound) targetRound = maxRound;

          const closeUpToRound = payload.closeUpToRound !== undefined
            ? Math.max(0, Math.min(maxRound, Math.round(Number(payload.closeUpToRound || 0))))
            : Math.max(0, (targetWeek - 1) * rpw);
          const prevClosed = Math.max(0, Number(prevDb.weeklyConfig.closedRoundsUpTo || 0));
          const newClosedUpTo = Math.max(prevClosed, closeUpToRound);

          let deadlineDate = String(payload.deadlineDate || '').trim();
          if (!/^\d{4}-\d{2}-\d{2}$/.test(deadlineDate)) {
            const nowD = new Date();
            const dow = nowD.getDay() === 0 ? 7 : nowD.getDay(); // 1=Mon..4=Thu..7=Sun
            let daysToThu = (4 - dow + 7) % 7;
            if (daysToThu === 0 && nowD.getHours() >= 20) daysToThu = 7;
            const thuD = new Date(nowD.getTime() + daysToThu * 86400000);
            deadlineDate = thuD.toISOString().slice(0, 10);
          }
          const deadlineTime = /^\d{2}:\d{2}$/.test(String(payload.deadlineTime || '').trim())
            ? String(payload.deadlineTime).trim()
            : '23:59';

          const admName = String(adminTokenInfo.adminName || 'Szymon Komenda');
          const nowFmt = new Date().toISOString().slice(0, 16).replace('T', ' ');
          const tsMs = Date.now();
          const isEarlyRelease = Boolean(payload.isEarlyRelease);

          prevDb.weeklyConfig.totalWeeks = totalWeeks;
          prevDb.weeklyConfig.currentWeek = targetWeek;
          prevDb.weeklyConfig.currentRoundReleased = targetRound;
          prevDb.weeklyConfig.closedRoundsUpTo = newClosedUpTo;
          prevDb.weeklyConfig.deadlineDay = 'THURSDAY';
          prevDb.weeklyConfig.deadlineDate = deadlineDate;
          prevDb.weeklyConfig.deadlineTime = deadlineTime;
          prevDb.weeklyConfig.timeZone = 'Europe/Warsaw';
          prevDb.weeklyConfig.lastReleasedBy = admName;
          prevDb.weeklyConfig.lastReleasedAt = nowFmt;

          const playersById = {};
          prevDb.players.forEach((plObj) => { if (plObj && plObj.id) playersById[String(plObj.id)] = plObj; });
          let unplayedEscalatedCount = 0;
          if (newClosedUpTo > 0 && Array.isArray(prevDb.matches)) {
            prevDb.matches.forEach((mObj) => {
              if (!mObj || mObj.status !== 'SCHEDULED' || mObj.isByeWalkover) return;
              const rndM = Number(mObj.round || 0);
              if (rndM < 1 || rndM > newClosedUpTo) return;
              const hp = playersById[String(mObj.homeId || '')];
              const ap = playersById[String(mObj.awayId || '')];
              if ((hp && hp.isPlaceholder) || (ap && ap.isPlaceholder)) return;
              mObj.escalatedToAdminAt = nowFmt;
              unplayedEscalatedCount++;
            });
          }

          const rStartW = (targetWeek - 1) * rpw + 1;
          const rEndW = Math.min(maxRound, targetWeek * rpw);
          const notifyPlayers = Object.prototype.hasOwnProperty.call(payload, 'notifyPlayers') ? Boolean(payload.notifyPlayers) : true;
          let notifiedCount = 0;
          if (notifyPlayers) {
            prevDb.players.forEach((pl, pIdx) => {
              if (!pl || pl.isPlaceholder || pl.gdprDeleted || pl.active === false) return;
              const pLid = String(pl.leagueId || '');
              if (!pLid || pLid === 'POOL') return;
              if (!Array.isArray(pl.notifications)) pl.notifications = [];
              pl.notifications.unshift({
                id: 'NOTIF_REL_' + tsMs + '_' + pIdx,
                type: 'ROUND_RELEASED',
                time: nowFmt,
                read: false,
                title: `⚽ Rusza Tydzień #${targetWeek} (Kolejki K${rStartW}–K${rEndW})!`,
                text: `${isEarlyRelease ? 'Administracja puściła nową kolejkę wcześniej! ' : 'Wystartowała nowa kolejka! '}Termin rozegrania meczów: Czwartek ${deadlineDate} godz. ${deadlineTime}.`
              });
              if (pl.notifications.length > 40) pl.notifications = pl.notifications.slice(0, 40);
              notifiedCount++;
            });
          }

          prevDb.updatedAt = tsMs;
          const escTxt = unplayedEscalatedCount > 0
            ? ` • 🚨 Przekazano ${unplayedEscalatedCount} nierozegranych meczów z K1–K${newClosedUpTo} do decyzji Adminów`
            : '';
          const logItem = {
            id: 'LOG_REL_' + tsMs + '_' + Math.floor(10 + Math.random() * 89),
            time: nowFmt,
            type: 'ROUND_RELEASED',
            text: `🚀 Admin ${admName} puścił ${isEarlyRelease ? 'WCZEŚNIEJ ' : ''}Tydzień #${targetWeek} (Kolejki K${rStartW}–K${rEndW} • koniec: Czwartek ${deadlineDate} ${deadlineTime})${escTxt}.`
          };
          if (!Array.isArray(prevDb.activityLog)) prevDb.activityLog = [];
          prevDb.activityLog.unshift(logItem);
          if (prevDb.activityLog.length > 120) prevDb.activityLog = prevDb.activityLog.slice(0, 120);
          if (!Array.isArray(prevDb.logs)) prevDb.logs = [];
          prevDb.logs.unshift(logItem);
          if (prevDb.logs.length > 300) prevDb.logs = prevDb.logs.slice(0, 300);

          const enc = JSON.stringify(prevDb);
          fs.writeFileSync(DB_FILE, enc, 'utf8');
          try { fs.writeFileSync(BACKUP_FILE, enc, 'utf8'); } catch (e) {}
          return sendJson(res, 200, {
            ok: true,
            weeklyConfig: prevDb.weeklyConfig,
            unplayedEscalatedCount,
            notifiedCount,
            updatedAt: tsMs,
            state: prevDb
          });
        }

        if (action === 'admin_resolve_unplayed') {
          let payload = {};
          try { payload = JSON.parse(body || '{}') || {}; } catch (e) { payload = {}; }
          const prevDb = readDbJson();
          const adminTokenInfo = validateAdminTokenHeader(req, prevDb, payload);
          if (!adminTokenInfo) {
            return sendJson(res, 401, {
              ok: false,
              code: 'ADMIN_TOKEN_EXPIRED',
              error: 'Sesja Administratora na serwerze wygasła lub brak tokena (X-SMPL-Admin-Token). Zaloguj się ponownie hasłem Admina.'
            });
          }
          if (!prevDb || !Array.isArray(prevDb.matches)) {
            return sendJson(res, 400, { ok: false, error: 'Baza meczów na serwerze jest pusta lub uszkodzona.' });
          }
          const matchIdSet = new Set(
            (Array.isArray(payload.matchIds) ? payload.matchIds : [])
              .map((v) => String(v || '').trim())
              .filter(Boolean)
          );
          if (matchIdSet.size === 0) {
            return sendJson(res, 400, { ok: false, error: 'Wskaż przynajmniej jeden nierozegrany mecz do rozstrzygnięcia.' });
          }

          const decision = String(payload.decision || 'BOTH_LOSE').trim().toUpperCase();
          const winnerPlayerId = String(payload.winnerPlayerId || '').trim();
          const cleanReason = (String(payload.reason || '')
            .replace(/<[^>]*>/g, '')
            .replace(/[\r\n]+/g, ' ')
            .replace(/[\x00-\x1F\x7F]/g, '')
            .trim() || 'Brak rozegrania meczu do końca kolejki (Czwartek 23:59) — decyzja Administracji SMPL.').slice(0, 260);

          const admName = String(adminTokenInfo.adminName || 'Szymon Komenda');
          const nowFmt = new Date().toISOString().slice(0, 16).replace('T', ' ');
          const tsMs = Date.now();

          const playerById = {};
          (prevDb.players || []).forEach((p) => { if (p && p.id) playerById[String(p.id)] = p; });

          let resolvedCount = 0;
          const resolvedSummaries = [];
          prevDb.matches.forEach((mObj, mi) => {
            if (!mObj || !mObj.id || !matchIdSet.has(String(mObj.id))) return;
            if (mObj.status === 'APPROVED' || (mObj.status === 'WALKOVER' && mObj.isByeWalkover)) return;
            const hId = String(mObj.homeId || '');
            const aId = String(mObj.awayId || '');
            let hs = 0;
            let as = 0;
            if (decision === 'PLAYER_WIN' && winnerPlayerId) {
              if (winnerPlayerId === hId) { hs = 2; as = 0; }
              else if (winnerPlayerId === aId) { hs = 0; as = 2; }
            } else if (decision === 'HOME_WIN') {
              hs = 2; as = 0;
            } else if (decision === 'AWAY_WIN') {
              hs = 0; as = 2;
            } else {
              hs = 0; as = 0;
            }
            mObj.homeScore = hs;
            mObj.awayScore = as;
            mObj.status = 'WALKOVER';
            mObj.isBothLoseWalkover = (hs === 0 && as === 0);
            mObj.comment = cleanReason;
            mObj.submittedBy = `${admName} (Decyzja Po Terminie)`;
            mObj.submittedAt = nowFmt;
            mObj.approvedBy = admName;
            mObj.approvedAt = nowFmt;
            resolvedCount++;

            const hName = playerById[hId] ? playerById[hId].name : hId;
            const aName = playerById[aId] ? playerById[aId].name : aId;
            const rndNum = Number(mObj.round || 0);
            resolvedSummaries.push(`K${rndNum} ${hName} ${hs}:${as} WO ${aName}`);

            [hId, aId].forEach((notifyPid) => {
              const pTarget = playerById[notifyPid];
              if (!pTarget || pTarget.isPlaceholder || pTarget.gdprDeleted) return;
              if (!Array.isArray(pTarget.notifications)) pTarget.notifications = [];
              pTarget.notifications.unshift({
                id: `NOTIF_RES_${tsMs}_${mi}_${notifyPid}`,
                type: 'WALKOVER',
                time: nowFmt,
                read: false,
                title: `⚖️ Decyzja Admina w Kolejce #${rndNum} (${hs}:${as} WO)`,
                text: `${hName} ${hs}:${as} WO ${aName} — ${cleanReason} (Admin: ${admName})`
              });
              if (pTarget.notifications.length > 40) pTarget.notifications = pTarget.notifications.slice(0, 40);
            });
          });

          if (prevDb.competitions && Array.isArray(prevDb.competitions.matchDisputes)) {
            prevDb.competitions.matchDisputes.forEach((disp) => {
              if (!disp || !disp.matchId) return;
              const dSt = String(disp.status || 'PENDING').toUpperCase();
              if (matchIdSet.has(String(disp.matchId)) && (dSt === 'OPEN' || dSt === 'PENDING')) {
                disp.status = 'RESOLVED';
                disp.resolvedBy = admName;
                disp.resolvedAt = nowFmt;
                disp.adminNote = cleanReason;
              }
            });
          }

          prevDb.updatedAt = tsMs;
          const logItem = {
            id: 'LOG_UNP_' + tsMs + '_' + Math.floor(10 + Math.random() * 89),
            time: nowFmt,
            type: 'WALKOVER',
            text: `⚖️ Admin ${admName} podjął decyzję ws. nierozegranych meczów po terminie (${resolvedSummaries.slice(0, 4).join(' | ')}) — ${cleanReason}`
          };
          if (!Array.isArray(prevDb.activityLog)) prevDb.activityLog = [];
          prevDb.activityLog.unshift(logItem);
          if (prevDb.activityLog.length > 120) prevDb.activityLog = prevDb.activityLog.slice(0, 120);
          if (!Array.isArray(prevDb.logs)) prevDb.logs = [];
          prevDb.logs.unshift(logItem);
          if (prevDb.logs.length > 300) prevDb.logs = prevDb.logs.slice(0, 300);

          const enc = JSON.stringify(prevDb);
          fs.writeFileSync(DB_FILE, enc, 'utf8');
          try { fs.writeFileSync(BACKUP_FILE, enc, 'utf8'); } catch (e) {}
          return sendJson(res, 200, {
            ok: true,
            resolvedCount,
            updatedAt: tsMs,
            state: prevDb
          });
        }

        if (action === 'admin_approve_pool') {
          let payload = {};
          try { payload = JSON.parse(body || '{}') || {}; } catch (e) { payload = {}; }
          const prevDb = readDbJson();
          const adminTokenInfo = validateAdminTokenHeader(req, prevDb, payload);
          if (!adminTokenInfo) {
            return sendJson(res, 401, {
              ok: false,
              code: 'ADMIN_TOKEN_EXPIRED',
              error: 'Sesja Administratora na serwerze wygasła lub brak tokena. Zaloguj się ponownie hasłem Admina.'
            });
          }
          if (!prevDb || !Array.isArray(prevDb.players)) {
            return sendJson(res, 400, { ok: false, error: 'Baza danych SMPL na serwerze jest pusta lub uszkodzona.' });
          }
          if (!Array.isArray(prevDb.registrations)) prevDb.registrations = [];
          const approveAll = Boolean(payload.approveAllPending);
          const regId = String(payload.regId || '').trim();
          if (!approveAll && !regId) {
            return sendJson(res, 400, { ok: false, error: 'Brak identyfikatora zgłoszenia do zatwierdzenia.' });
          }
          const admName = String(adminTokenInfo.adminName || 'Administrator');
          const nowFmt = new Date().toISOString().slice(0, 16).replace('T', ' ');
          const tsMs = Date.now();
          const approvedList = [];
          let singleRegOut = null;

          if (approveAll) {
            prevDb.registrations.forEach((rg) => {
              if (!rg || rg.status !== 'PENDING') return;
              if (isOnBlacklistLocal(prevDb, foldPlCharsLocal(rg.name || ''), foldPlCharsLocal(rg.nick || ''), String(rg.fbLink || '').trim().toLowerCase())) return;
              rg.status = 'APPROVED_POOL';
              rg.reviewedBy = admName;
              rg.reviewedAt = nowFmt;
              approvedList.push(rg);
            });
          } else {
            const targetReg = prevDb.registrations.find((rg) => rg && String(rg.id) === regId);
            if (!targetReg) {
              return sendJson(res, 404, { ok: false, error: 'Nie znaleziono zgłoszenia rekrutacyjnego na serwerze.' });
            }
            if (isOnBlacklistLocal(prevDb, foldPlCharsLocal(targetReg.name || ''), foldPlCharsLocal(targetReg.nick || ''), String(targetReg.fbLink || '').trim().toLowerCase())) {
              return sendJson(res, 403, { ok: false, error: '⛔ Gracz widnieje na Czarnej Liście SMPL i nie może zostać zatwierdzony do Puli Graczy.' });
            }
            if (targetReg.status !== 'APPROVED_POOL') {
              targetReg.status = 'APPROVED_POOL';
              targetReg.reviewedBy = admName;
              targetReg.reviewedAt = nowFmt;
            }
            singleRegOut = targetReg;
            approvedList.push(targetReg);
          }

          if (!Array.isArray(prevDb.activityLog)) prevDb.activityLog = [];
          if (approveAll) {
            prevDb.activityLog.unshift({
              id: 'LOG_POOL_ALL_' + tsMs + '_' + Math.floor(10 + Math.random() * 89),
              time: nowFmt,
              type: 'REG_APPROVED_POOL',
              text: `✅ Admin ${admName} zatwierdził oczekujące konta (${approvedList.length}) do Puli Graczy — mogą teraz kliknąć [Dołącz do ligi].`
            });
          } else if (singleRegOut) {
            prevDb.activityLog.unshift({
              id: 'LOG_POOL_' + tsMs + '_' + Math.floor(10 + Math.random() * 89),
              time: nowFmt,
              type: 'REG_APPROVED_POOL',
              text: `✅ Admin ${admName} zatwierdził konto gracza ${singleRegOut.name} (@${singleRegOut.nick}) do puli — gracz może kliknąć [Dołącz do ligi].`
            });
          }
          if (prevDb.activityLog.length > 120) prevDb.activityLog = prevDb.activityLog.slice(0, 120);
          prevDb.updatedAt = tsMs;
          if (fs.existsSync(DB_FILE) && fs.statSync(DB_FILE).size > 100) {
            try { fs.copyFileSync(DB_FILE, BACKUP_FILE); } catch (e) {}
          }
          fs.writeFileSync(DB_FILE, JSON.stringify(prevDb), 'utf8');
          return sendJson(res, 200, {
            ok: true,
            approvedCount: approvedList.length,
            registration: singleRegOut,
            registrations: prevDb.registrations,
            updatedAt: tsMs,
            state: prevDb
          });
        }

        if (action === 'player_profile_update') {
          const db = readDbJson();
          if (!db || !Array.isArray(db.players)) {
            return sendJson(res, 400, { ok: false, error: 'Brak prawidłowej bazy danych SMPL na serwerze.' });
          }
          let payload = {};
          try { payload = JSON.parse(body || '{}') || {}; } catch (e) {
            return sendJson(res, 400, { ok: false, error: 'Nieprawidłowy format JSON danych profilu.' });
          }
          const admInfo = validateAdminTokenHeader(req, db, payload);
          const pAuth = !admInfo ? validatePlayerTokenHeader(req, payload) : null;
          if (!admInfo && !pAuth) {
            return sendJson(res, 401, { ok: false, error: 'Wymagane uwierzytelnienie konta (X-SMPL-Player-Token lub X-SMPL-Admin-Token).' });
          }
          const hasAvatar = Object.prototype.hasOwnProperty.call(payload, 'avatar');
          const hasBio = Object.prototype.hasOwnProperty.call(payload, 'bio');
          const hasVacation = Object.prototype.hasOwnProperty.call(payload, 'vacation') && payload.vacation && typeof payload.vacation === 'object';
          if (!hasAvatar && !hasBio && !hasVacation) {
            return sendJson(res, 400, { ok: false, error: 'Przekaż pole avatar, bio lub vacation do aktualizacji.' });
          }

          let cleanAvatar = '';
          if (hasAvatar) {
            const rawAv = String(payload.avatar == null ? '' : payload.avatar).trim();
            if (rawAv === '') {
              cleanAvatar = '';
            } else if (/^https?:\/\/[^\s"'<>]{4,1020}$/i.test(rawAv)) {
              cleanAvatar = rawAv;
            } else if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(rawAv) && rawAv.length <= 480000) {
              cleanAvatar = rawAv;
            } else if (/^data:image\/svg\+xml(;charset=utf-8|;utf8)?,/i.test(rawAv) && rawAv.length <= 45000) {
              const svgBody = decodeURIComponent(rawAv.replace(/^data:image\/svg\+xml[^,]*,/i, ''));
              if (/<\s*script|javascript:|on[a-z]+\s*=|<\s*foreignObject/i.test(svgBody)) {
                return sendJson(res, 400, { ok: false, error: 'Niedozwolona zawartość SVG awatara.' });
              }
              cleanAvatar = rawAv;
            } else if (/^data:image\/svg\+xml;base64,([A-Za-z0-9+/=]+)$/i.test(rawAv) && rawAv.length <= 45000) {
              const m = rawAv.match(/^data:image\/svg\+xml;base64,([A-Za-z0-9+/=]+)$/i);
              const svgBody = m ? Buffer.from(m[1], 'base64').toString('utf8') : '';
              if (!svgBody || /<\s*script|javascript:|on[a-z]+\s*=|<\s*foreignObject/i.test(svgBody)) {
                return sendJson(res, 400, { ok: false, error: 'Niedozwolona zawartość SVG awatara.' });
              }
              cleanAvatar = rawAv;
            } else {
              return sendJson(res, 400, { ok: false, error: 'Nieprawidłowy format lub zbyt duży rozmiar awatara (max 450 KB, PNG/JPG/WebP/SVG lub HTTPS).' });
            }
          }

          let cleanBio = '';
          if (hasBio) {
            cleanBio = String(payload.bio == null ? '' : payload.bio)
              .replace(/\r\n?/g, '\n')
              .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
              .trim()
              .slice(0, 280);
          }

          const cleanVacation = hasVacation ? sanitizeVacationLocal(payload.vacation) : null;

          const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
          const requestedTargetId = String(payload.targetPlayerId || '').trim();
          let targetKind = '';
          let targetId = '';
          let actorName = 'Zawodnik';
          let finalAvatar = '';
          let finalBio = '';
          let finalVacation = null;

          if (!admInfo && pAuth) {
            const subId = String(pAuth.info.subjectId || '');
            if (requestedTargetId && requestedTargetId !== subId) {
              return sendJson(res, 403, { ok: false, error: 'Odmowa dostępu: możesz edytować wyłącznie własny profil, awatar i Bio.' });
            }
            const pl = db.players.find((p) => p && String(p.id) === subId);
            if (pl) {
              if (pl.isBlacklisted || pl.banned || pl.customRank === 'BLACKLISTED') {
                return sendJson(res, 403, { ok: false, error: 'Konto znajduje się na Czarnej Liście SMPL.' });
              }
              if (hasAvatar) pl.avatar = cleanAvatar;
              if (hasBio) pl.bio = cleanBio;
              if (hasVacation) pl.vacation = cleanVacation;
              pl.profileUpdatedAt = nowStr;
              targetKind = 'PLAYER';
              targetId = String(pl.id);
              actorName = String(pl.name || 'Zawodnik');
              finalAvatar = String(pl.avatar || '');
              finalBio = String(pl.bio || '');
              finalVacation = pl.vacation || null;
            } else {
              const regs = Array.isArray(db.registrations) ? db.registrations : [];
              const regObj = regs.find((r) => r && String(r.id) === subId);
              if (!regObj) {
                return sendJson(res, 404, { ok: false, error: 'Nie znaleziono konta zawodnika w bazie.' });
              }
              if (hasAvatar) regObj.avatar = cleanAvatar;
              if (hasBio) regObj.bio = cleanBio;
              if (hasVacation) regObj.vacation = cleanVacation;
              regObj.profileUpdatedAt = nowStr;
              if (regObj.assignedPlayerId) {
                const linkedPl = db.players.find((p) => p && String(p.id) === String(regObj.assignedPlayerId));
                if (linkedPl) {
                  if (hasAvatar) linkedPl.avatar = cleanAvatar;
                  if (hasBio) linkedPl.bio = cleanBio;
                  if (hasVacation) linkedPl.vacation = cleanVacation;
                  linkedPl.profileUpdatedAt = nowStr;
                }
              }
              targetKind = 'REG';
              targetId = String(regObj.id);
              actorName = String(regObj.name || 'Zawodnik');
              finalAvatar = String(regObj.avatar || '');
              finalBio = String(regObj.bio || '');
              finalVacation = regObj.vacation || null;
            }
          } else if (admInfo) {
            const admId = String(admInfo.adminId || '');
            const adminsArr = Array.isArray(db.admins) ? db.admins : [];
            const admObj = adminsArr.find((a) => a && String(a.id) === admId) || null;
            const admNameLow = admObj && admObj.name ? String(admObj.name).trim().toLowerCase() : '';
            const admUserLow = admObj && admObj.username ? String(admObj.username).trim().toLowerCase() : '';
            const pl = requestedTargetId
              ? db.players.find((p) => p && !p.isPlaceholder && !p.gdprDeleted && String(p.id) === requestedTargetId)
              : (db.players.find((p) => {
                  if (!p || p.isPlaceholder || p.gdprDeleted || p.active === false) return false;
                  const pUserLow = p.username ? String(p.username).trim().toLowerCase() : '';
                  const pNameLow = p.name ? String(p.name).trim().toLowerCase() : '';
                  return (admId && String(p.adminId || '') === admId) || (admUserLow && pUserLow === admUserLow) || (admNameLow && pNameLow === admNameLow);
                }) || db.players.find((p) => {
                  if (!p || p.isPlaceholder || p.gdprDeleted) return false;
                  const pUserLow = p.username ? String(p.username).trim().toLowerCase() : '';
                  const pNameLow = p.name ? String(p.name).trim().toLowerCase() : '';
                  return (admId && String(p.adminId || '') === admId) || (admUserLow && pUserLow === admUserLow) || (admNameLow && pNameLow === admNameLow);
                }));
            if (admObj && (!requestedTargetId || (pl && String(pl.adminId || '') === admId))) {
              if (hasAvatar) admObj.avatar = cleanAvatar;
              if (hasBio) admObj.bio = cleanBio;
              if (hasVacation) admObj.vacation = cleanVacation;
              admObj.profileUpdatedAt = nowStr;
              targetKind = 'ADMIN';
              targetId = admId;
              actorName = String(admObj.name || 'Admin');
              finalAvatar = String(admObj.avatar || '');
              finalBio = String(admObj.bio || '');
              finalVacation = admObj.vacation || null;
            }
            if (pl) {
              if (hasAvatar) pl.avatar = cleanAvatar;
              if (hasBio) pl.bio = cleanBio;
              if (hasVacation) pl.vacation = cleanVacation;
              pl.profileUpdatedAt = nowStr;
              targetKind = 'PLAYER';
              targetId = String(pl.id);
              actorName = String(pl.name || actorName);
              finalAvatar = String(pl.avatar || finalAvatar);
              finalBio = String(pl.bio || finalBio);
              finalVacation = pl.vacation || finalVacation;
            } else if (!admObj) {
              return sendJson(res, 404, { ok: false, error: 'Nie znaleziono docelowego profilu do edycji.' });
            }
          }

          db.updatedAt = Date.now();
          if (!Array.isArray(db.logs)) db.logs = [];
          db.logs.unshift({
            id: 'LOG_PROF_' + Date.now(),
            time: nowStr,
            type: 'PLAYER_PROFILE_UPDATE',
            text: `🎨 ${actorName} zaktualizował swój awatar / Bio profilu.`
          });
          if (db.logs.length > 300) db.logs = db.logs.slice(0, 300);
          if (fs.existsSync(DB_FILE) && fs.statSync(DB_FILE).size > 100) {
            try { fs.copyFileSync(DB_FILE, BACKUP_FILE); } catch (e) {}
          }
          fs.writeFileSync(DB_FILE, JSON.stringify(db), 'utf8');
          return sendJson(res, 200, {
            ok: true,
            targetKind,
            targetId,
            avatar: finalAvatar,
            bio: finalBio,
            vacation: finalVacation,
            updatedAt: nowStr,
            state: db
          });
        }

        if (action === 'competition_action') {
          const db = readDbJson();
          if (!db || !Array.isArray(db.players)) {
            return sendJson(res, 400, { ok: false, error: 'Brak prawidłowej bazy danych SMPL na serwerze.' });
          }
          const prevDbSnapForPush = JSON.parse(JSON.stringify(db));
          let payload = {};
          try { payload = JSON.parse(body || '{}'); } catch (e) {
            return sendJson(res, 400, { ok: false, error: 'Nieprawidłowy format JSON danych konkursu.' });
          }
          const adm = validateAdminTokenHeader(req, db, payload);
          const pAuth = !adm ? validatePlayerTokenHeader(req, payload) : null;
          if (!adm && !pAuth) {
            return sendJson(res, 401, { ok: false, error: 'Zaloguj się jako Zawodnik lub Administrator, aby wziąć udział w konkursie.' });
          }

          let actorId = '';
          let actorPlayerId = '';
          let actorName = 'Zawodnik';
          let actorNick = '';
          const isAdmActor = Boolean(adm);

          if (isAdmActor) {
            const admId = String(adm.adminId || 'ADM');
            actorId = 'ADM_' + admId;
            actorName = String(adm.adminName || adm.name || 'Administrator');
            const admNameLow = actorName.trim().toLowerCase();
            const admUserLow = String(adm.username || '').trim().toLowerCase();
            const linked =
              db.players.find((p) => p && !p.isPlaceholder && !p.gdprDeleted && String(p.adminId || '') === admId) ||
              db.players.find((p) => p && !p.isPlaceholder && !p.gdprDeleted && (
                (admUserLow && String(p.username || '').trim().toLowerCase() === admUserLow) ||
                (admNameLow && String(p.name || '').trim().toLowerCase() === admNameLow)
              ));
            if (linked) {
              actorPlayerId = String(linked.id);
              actorNick = String(linked.nick || '');
            }
          } else {
            const subKind = String(pAuth.info.subjectKind || 'PLAYER');
            const subId = String(pAuth.info.subjectId || '');
            const matchedP = db.players.find((p) => p && String(p.id) === subId);
            if (matchedP) {
              if (matchedP.isBlacklisted || matchedP.banned || matchedP.customRank === 'BLACKLISTED') {
                return sendJson(res, 403, { ok: false, error: 'Konto znajduje się na Czarnej Liście SMPL.' });
              }
              actorId = 'PLR_' + subId;
              actorPlayerId = subId;
              actorName = String(matchedP.name || 'Zawodnik');
              actorNick = String(matchedP.nick || '');
            } else if (subKind === 'REG' && Array.isArray(db.registrations)) {
              const matchedR = db.registrations.find((r) => r && String(r.id) === subId);
              if (!matchedR) return sendJson(res, 404, { ok: false, error: 'Nie znaleziono konta zawodnika.' });
              actorId = 'REG_' + subId;
              actorName = String(matchedR.name || 'Zawodnik');
              actorNick = String(matchedR.nick || '');
            } else {
              return sendJson(res, 404, { ok: false, error: 'Nie znaleziono profilu zawodnika.' });
            }
          }

          const sNum = Number(db.season || 56);
          if (!db.competitions || typeof db.competitions !== 'object') {
            db.competitions = {
              season: sNum,
              cup: { id: 'CUP_S' + sNum, name: 'Puchar Ligi SMPL', size: 8, status: 'NOT_STARTED', rounds: [], winnerPlayerId: null },
              typerOpen: true,
              typerPredictions: [],
              puskasOpen: true,
              puskasWinnerNominationId: null,
              puskasNominations: [],
              awardedHonors: {}
            };
          }

          const op = String(payload.op || '').trim().toLowerCase();

          const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
          let logText = '';

          if (op === 'typer_predict') {
            if (db.competitions.typerOpen === false && !isAdmActor) {
              return sendJson(res, 403, { ok: false, error: 'Typer Kolejki jest obecnie zamknięty przez Administrację.' });
            }
            const matchId = String(payload.matchId || '').trim();
            const ph = Number(payload.predHome);
            const pa = Number(payload.predAway);
            if (!matchId || !Number.isInteger(ph) || !Number.isInteger(pa) || ph < 0 || ph > 2 || pa < 0 || pa > 2 || (ph === 2 && pa === 2)) {
              return sendJson(res, 400, { ok: false, error: 'Podaj poprawny wynik typu do max 2 bramek (0–2, bez 2:2) oraz ID meczu.' });
            }
            const targetMatch = (db.matches || []).find((m) => m && String(m.id) === matchId);
            if (!targetMatch) return sendJson(res, 404, { ok: false, error: 'Nie znaleziono meczu do wytypowania.' });
            if (String(targetMatch.status || '') !== 'SCHEDULED') {
              return sendJson(res, 400, { ok: false, error: 'Mecz został już rozegrany lub oczekuje na weryfikację — typowanie zamknięte.' });
            }
            if (!Array.isArray(db.competitions.typerPredictions)) db.competitions.typerPredictions = [];
            const ex = db.competitions.typerPredictions.find((pr) => pr && String(pr.matchId) === matchId && String(pr.voterId) === actorId);
            if (ex) {
              ex.predHome = ph;
              ex.predAway = pa;
              ex.updatedAt = nowStr;
            } else {
              db.competitions.typerPredictions.push({
                id: 'TYP_' + Date.now() + '_' + Math.floor(Math.random() * 900 + 100),
                matchId,
                voterId: actorId,
                voterPlayerId: actorPlayerId || null,
                voterName: actorName,
                voterNick: actorNick,
                predHome: ph,
                predAway: pa,
                createdAt: nowStr,
                updatedAt: nowStr
              });
            }
            logText = `🔮 ${actorName} zapisał typ w Typerze Kolejki (${ph}:${pa}).`;
          } else if (op === 'puskas_nominate') {
            if (db.competitions.puskasOpen === false && !isAdmActor) {
              return sendJson(res, 403, { ok: false, error: 'Zgłoszenia do Nagrody Puskása są obecnie zamknięte.' });
            }
            const nomPlrId = String(payload.playerId || '').trim();
            const nomMatchId = String(payload.matchId || '').trim();
            const title = String(payload.title || '').replace(/<[^>]*>/g, '').trim().slice(0, 100);
            const desc = String(payload.description || '').replace(/<[^>]*>/g, '').trim().slice(0, 240);
            const clipUrl = String(payload.clipUrl || '').trim();
            if (!nomPlrId || title.length < 4) {
              return sendJson(res, 400, { ok: false, error: 'Wybierz strzelca bramki oraz wpisz tytuł gola (min. 4 znaki).' });
            }
            if (clipUrl && !/^https?:\/\/[^\s"'<>]{4,500}$/i.test(clipUrl)) {
              return sendJson(res, 400, { ok: false, error: 'Link do powtórki musi zaczynać się od https://.' });
            }
            const scorer = db.players.find((p) => p && String(p.id) === nomPlrId);
            if (!scorer) return sendJson(res, 404, { ok: false, error: 'Nie znaleziono wskazanego zawodnika.' });
            if (!Array.isArray(db.competitions.puskasNominations)) db.competitions.puskasNominations = [];
            if (db.competitions.puskasNominations.length >= 60) {
              return sendJson(res, 400, { ok: false, error: 'Osiągnięto limit 60 nominacji do Nagrody Puskása.' });
            }
            db.competitions.puskasNominations.push({
              id: 'PUS_' + Date.now() + '_' + Math.floor(Math.random() * 900 + 100),
              playerId: String(scorer.id),
              playerName: String(scorer.name || 'Zawodnik'),
              nick: String(scorer.nick || ''),
              leagueId: String(scorer.leagueId || 'L1'),
              matchId: nomMatchId,
              title,
              description: desc,
              clipUrl,
              nominatedById: actorId,
              nominatedByName: actorName,
              votes: [],
              createdAt: nowStr
            });
            logText = `🥅 ${actorName} nominował bramkę gracza ${scorer.name} do Nagrody Puskása!`;
          } else if (op === 'puskas_vote') {
            if (db.competitions.puskasOpen === false && !isAdmActor) {
              return sendJson(res, 403, { ok: false, error: 'Głosowanie w Nagrodzie Puskása jest obecnie zamknięte.' });
            }
            const nomId = String(payload.nominationId || '').trim();
            const noms = Array.isArray(db.competitions.puskasNominations) ? db.competitions.puskasNominations : [];
            const targetNom = noms.find((n) => n && String(n.id) === nomId);
            if (!targetNom) return sendJson(res, 404, { ok: false, error: 'Nie znaleziono nominacji do Nagrody Puskása.' });
            if (!isAdmActor && actorPlayerId && String(targetNom.playerId) === actorPlayerId) {
              return sendJson(res, 403, { ok: false, error: 'Nie możesz głosować na własną bramkę w Nagrodzie Puskása!' });
            }
            if (!Array.isArray(targetNom.votes)) targetNom.votes = [];
            const idx = targetNom.votes.indexOf(actorId);
            if (idx >= 0) targetNom.votes.splice(idx, 1);
            else targetNom.votes.push(actorId);
            logText = `⚽🔥 ${actorName} oddał/zmienił głos w Nagrodzie Puskása.`;
          } else if (op === 'golden_ball_vote') {
            if (!db.goldenBall || typeof db.goldenBall !== 'object') {
              db.goldenBall = { season: sNum, isOpen: true, winnerPlayerId: null, votes: [] };
            }
            if (!Array.isArray(db.goldenBall.votes)) db.goldenBall.votes = [];
            if (db.goldenBall.isOpen === false && !isAdmActor) {
              return sendJson(res, 403, { ok: false, error: 'Głosowanie w plebiscycie Złota Piłka jest aktualnie zamknięte.' });
            }
            const candidateId = String(payload.candidateId || '').trim();
            const cand = db.players.find((p) => {
              if (!p || String(p.id) !== candidateId) return false;
              const active = p.active !== false;
              const isBl = Boolean(p.isBlacklisted || p.banned || p.customRank === 'BLACKLISTED');
              const hasDiv = Boolean(p.leagueId && String(p.leagueId) !== '' && String(p.leagueId) !== 'POOL');
              return active && !p.isPlaceholder && !p.gdprDeleted && !isBl && hasDiv;
            });
            if (!cand) {
              return sendJson(res, 404, { ok: false, error: 'Nie znaleziono wybranego kandydata do Złotej Piłki.' });
            }
            const candName = String(cand.name || '');
            const actorFold = foldPlCharsLocal(actorName);
            const candFold = foldPlCharsLocal(candName);
            if ((actorPlayerId && candidateId === actorPlayerId) ||
                (!isAdmActor && !actorPlayerId && actorFold && actorFold === candFold)) {
              return sendJson(res, 403, { ok: false, error: '⛔ Nie możesz głosować na samego siebie w plebiscycie Złota Piłka!' });
            }
            const actIdFold = foldPlCharsLocal(actorId);
            const actPlrFold = foldPlCharsLocal(actorPlayerId);
            const alreadyVoted = db.goldenBall.votes.some((exV) => {
              if (!exV || typeof exV !== 'object') return false;
              const exVid = foldPlCharsLocal(exV.voterId || '');
              const exPlr = foldPlCharsLocal(exV.voterPlayerId || '');
              const exName = foldPlCharsLocal(exV.voterName || '');
              if (exVid && exVid === actIdFold) return true;
              if (actPlrFold && (exPlr === actPlrFold || exVid === ('plr_' + actPlrFold))) return true;
              if (!exVid && !exPlr && actorFold && exName === actorFold) return true;
              return false;
            });
            if (alreadyVoted) {
              return sendJson(res, 409, { ok: false, error: '⛔ Już oddałeś swój jedyny głos w tej edycji Złotej Piłki (zasada: 1 gracz = 1 głos).' });
            }
            const rawCmt = String(payload.comment || '').replace(/<[^>]*>/g, '').trim();
            const cleanCmt = (rawCmt || 'Zasłużony głos za formę w Lidze!').slice(0, 240);
            db.goldenBall.votes.push({
              id: 'GB_V_' + Date.now() + '_' + Math.floor(10 + Math.random() * 89),
              voterId: actorId,
              voterPlayerId: actorPlayerId || null,
              voterName: actorName,
              voterNick: actorNick,
              candidateId,
              candidateName: candName,
              points: 1,
              comment: cleanCmt,
              createdAt: nowStr
            });
            logText = `🏆 ${actorName} oddał swój jedyny głos (1/1) w Złotej Piłce na: ${candName}!`;
          } else if (op === 'match_propose') {
            const matchId = String(payload.matchId || '').trim();
            const slots = (Array.isArray(payload.slots) ? payload.slots : []).map((s) => String(s || '').replace(/<[^>]*>/g, '').trim().slice(0, 60)).filter(Boolean).slice(0, 4);
            const note = String(payload.note || '').replace(/<[^>]*>/g, '').trim().slice(0, 180);
            const targetMatch = (db.matches || []).find((m) => m && String(m.id) === matchId);
            if (!targetMatch) return sendJson(res, 404, { ok: false, error: 'Nie znaleziono meczu.' });
            const hId = String(targetMatch.homeId || ''); const aId = String(targetMatch.awayId || '');
            if (!isAdmActor && actorPlayerId !== hId && actorPlayerId !== aId) return sendJson(res, 403, { ok: false, error: 'Tylko uczestnicy tego meczu lub Admin mogą proponować termin.' });
            if (!slots.length) return sendJson(res, 400, { ok: false, error: 'Podaj co najmniej jeden proponowany termin meczu.' });
            const oppId = actorPlayerId === hId ? aId : hId;
            if (!Array.isArray(db.competitions.matchProposals)) db.competitions.matchProposals = [];
            const propId = 'PROP_' + Date.now() + '_' + Math.floor(10 + Math.random() * 89);
            db.competitions.matchProposals.unshift({
              id: propId, matchId, round: Number(targetMatch.round || 1), leagueId: String(targetMatch.leagueId || 'L1'),
              proposerId: actorId, proposerPlayerId: actorPlayerId || null, proposerName: actorName, targetPlayerId: oppId,
              proposedSlots: slots, chosenSlot: '', status: 'PROPOSED', note, createdAt: nowStr, respondedAt: '', respondedByName: ''
            });
            if (db.competitions.matchProposals.length > 400) db.competitions.matchProposals = db.competitions.matchProposals.slice(0, 400);
            const oppP = db.players.find((p) => p && String(p.id) === oppId);
            if (oppP) {
              if (!Array.isArray(oppP.notifications)) oppP.notifications = [];
              oppP.notifications.unshift({ id: 'NOTIF_' + propId, time: nowStr, text: `📅 ${actorName} zaproponował termin meczu (K${targetMatch.round || '?'}): ${slots.join(' / ')}` });
            }
            logText = `📅 ${actorName} zaproponował termin meczu (${slots.join(', ')}).`;
          } else if (op === 'match_respond') {
            const propId = String(payload.proposalId || '').trim();
            const decRaw = ['ACCEPT', 'RESCHEDULE', 'DECLINE'].includes(String(payload.decision || 'ACCEPT').toUpperCase()) ? String(payload.decision || 'ACCEPT').toUpperCase() : 'ACCEPT';
            let chosenSlot = String(payload.chosenSlot || '').replace(/<[^>]*>/g, '').trim().slice(0, 60);
            const note = String(payload.note || '').replace(/<[^>]*>/g, '').trim().slice(0, 180);
            const props = Array.isArray(db.competitions.matchProposals) ? db.competitions.matchProposals : [];
            const pObj = props.find((p) => p && String(p.id) === propId);
            if (!pObj) return sendJson(res, 404, { ok: false, error: 'Nie znaleziono propozycji terminu.' });
            if (!isAdmActor && actorPlayerId !== String(pObj.targetPlayerId || '') && actorPlayerId !== String(pObj.proposerPlayerId || '')) {
              return sendJson(res, 403, { ok: false, error: 'Brak uprawnień do odpowiedzi na tę propozycję terminu.' });
            }
            if (decRaw === 'ACCEPT' && !chosenSlot && Array.isArray(pObj.proposedSlots) && pObj.proposedSlots[0]) chosenSlot = String(pObj.proposedSlots[0]);
            pObj.status = decRaw === 'ACCEPT' ? 'ACCEPTED' : (decRaw === 'RESCHEDULE' ? 'RESCHEDULE' : 'DECLINED');
            pObj.chosenSlot = chosenSlot; pObj.respondedAt = nowStr; pObj.respondedByName = actorName;
            if (note) pObj.responseNote = note;
            logText = `📅 ${actorName} odpowiedział na propozycję terminu (${pObj.status}${chosenSlot ? ': ' + chosenSlot : ''}).`;
          } else if (op === 'dispute_submit') {
            const matchId = String(payload.matchId || '').trim();
            const rRaw = String(payload.reasonType || 'DISCONNECT').toUpperCase();
            const reasonType = ['DISCONNECT', 'NO_SHOW_48H', 'SCORE_DISPUTE', 'APPEAL_7D', 'OTHER'].includes(rRaw) ? rRaw : 'OTHER';
            const desc = String(payload.description || '').replace(/<[^>]*>/g, '').trim().slice(0, 420);
            if (!matchId || desc.length < 6) return sendJson(res, 400, { ok: false, error: 'Wpisz opis zgłoszenia VAR (min. 6 znaków) oraz wskaż mecz.' });
            const targetMatch = (db.matches || []).find((m) => m && String(m.id) === matchId);
            if (!targetMatch) return sendJson(res, 404, { ok: false, error: 'Nie znaleziono meczu.' });
            const cleanSs = String(payload.screenshot || '').trim();
            if (!cleanSs || cleanSs.length > 1600000 || !/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(cleanSs)) {
              return sendJson(res, 400, { ok: false, error: 'Do zgłoszenia sporu / wniosku o walkower (W.O.) wymagany jest obowiązkowy zrzut ekranu (SS) pokazujący powód (dlaczego).' });
            }
            if (!Array.isArray(db.competitions.matchDisputes)) db.competitions.matchDisputes = [];
            const hId = String(targetMatch.homeId || ''); const aId = String(targetMatch.awayId || '');
            const accusedId = actorPlayerId === hId ? aId : (actorPlayerId === aId ? hId : '');
            const dlDate = new Date(Date.now() + 48 * 3600 * 1000).toISOString().slice(0, 16).replace('T', ' ');
            db.competitions.matchDisputes.unshift({
              id: 'VAR_' + Date.now() + '_' + Math.floor(10 + Math.random() * 89),
              matchId, leagueId: String(targetMatch.leagueId || 'L1'), round: Number(targetMatch.round || 1),
              reporterId: actorId, reporterPlayerId: actorPlayerId || null, reporterName: actorName, accusedPlayerId: accusedId,
              reasonType, description: desc, screenshot: cleanSs, deadlineAt: dlDate, status: 'PENDING',
              resolutionNote: '', resolvedBy: '', resolvedAt: '', createdAt: nowStr
            });
            if (db.competitions.matchDisputes.length > 200) db.competitions.matchDisputes = db.competitions.matchDisputes.slice(0, 200);
            logText = `🚩 ${actorName} otworzył spór VAR (${reasonType}) w meczu K${targetMatch.round || '?'}.`;
          } else if (op === 'fan_poll_vote') {
            const matchId = String(payload.matchId || '').trim();
            const pick = String(payload.pick || '').toUpperCase();
            if (!matchId || !['HOME', 'DRAW', 'AWAY'].includes(pick)) return sendJson(res, 400, { ok: false, error: 'Wybierz typ kibica: HOME, DRAW lub AWAY.' });
            if (!db.competitions.fanPolls || typeof db.competitions.fanPolls !== 'object') db.competitions.fanPolls = {};
            const poll = db.competitions.fanPolls[matchId] || { homeVotes: [], drawVotes: [], awayVotes: [] };
            ['homeVotes', 'drawVotes', 'awayVotes'].forEach((vk) => {
              poll[vk] = (Array.isArray(poll[vk]) ? poll[vk] : []).filter((v) => v !== actorId);
            });
            const tk = pick === 'HOME' ? 'homeVotes' : (pick === 'AWAY' ? 'awayVotes' : 'drawVotes');
            poll[tk].push(actorId);
            db.competitions.fanPolls[matchId] = poll;
            logText = `🗳️ ${actorName} zagłosował w sondzie kibiców (${pick}).`;
          } else if (op === 'shop_buy' || op === 'shop_equip') {
            const targetPid = actorPlayerId || (isAdmActor && payload.playerId ? String(payload.playerId).trim() : '');
            if (!targetPid) return sendJson(res, 400, { ok: false, error: 'Sklepik SMPL Coins dostępny jest dla przypisanych zawodników ligi.' });
            const u = ensureShopUnlockLocal(db, targetPid);
            const itemId = String(payload.itemId || '').trim();
            if (op === 'shop_buy') {
              const itemDef = SHOP_CATALOG_LOCAL[itemId];
              if (!itemDef) return sendJson(res, 404, { ok: false, error: 'Nieznany przedmiot w Sklepiku SMPL.' });
              if (!u.unlockedItems.includes(itemId)) {
                if (itemDef.seasonOnly && Number(itemDef.seasonOnly) !== Number(sNum)) {
                  return sendJson(res, 400, { ok: false, error: `Ten limitowany drop był dostępny wyłącznie w Sezonie ${itemDef.seasonOnly}.` });
                }
                const bal = computePlayerCoinsLocal(db, targetPid);
                if (bal < itemDef.price) return sendJson(res, 400, { ok: false, error: `Za mało SMPL Coins! Potrzebujesz ${itemDef.price} (masz: ${bal}).` });
                u.unlockedItems.push(itemId);
                u.spentCoins = Number(u.spentCoins || 0) + itemDef.price;
              }
              if (itemDef.category === 'frame') u.frame = itemDef.value;
              else if (itemDef.category === 'bg') u.bgStyle = itemDef.value;
              else if (itemDef.category === 'poster') u.posterTheme = itemDef.value;
              else if (itemDef.category === 'badge') u.profileBadge = itemDef.value;
              else if (itemDef.category === 'nickfx') u.nickEffect = itemDef.value;
              else if (itemDef.category === 'sound') u.joinSound = itemDef.value;
              else if (itemDef.category === 'title') {
                if (itemDef.value !== 'custom') u.customTitle = String(itemDef.value).replace(/<[^>]*>/g, '').trim().slice(0, 28);
                else if (payload.customTitle !== undefined) u.customTitle = String(payload.customTitle || '').replace(/<[^>]*>/g, '').trim().slice(0, 28);
              }
              logText = `🪙 ${actorName} odblokował styl w Sklepiku SMPL Coins (${itemId}).`;
            } else {
              const cat = String(payload.category || '').trim(); const val = String(payload.value || 'default').slice(0, 40);
              if (cat === 'frame') u.frame = val;
              else if (cat === 'bg') u.bgStyle = val;
              else if (cat === 'poster') u.posterTheme = val;
              else if (cat === 'badge') u.profileBadge = val;
              else if (cat === 'nickfx') u.nickEffect = val;
              else if (cat === 'sound') u.joinSound = val;
              else if (cat === 'title') {
                const cleanCustom = String(payload.customTitle || '').replace(/<[^>]*>/g, '').trim().slice(0, 28);
                if (cleanCustom) u.customTitle = cleanCustom;
                else if (val && val !== 'default' && val !== 'custom') u.customTitle = val.replace(/<[^>]*>/g, '').trim().slice(0, 28);
                else u.customTitle = '';
              }
              logText = `🎨 ${actorName} zmienił kosmetyk profilu SMPL.`;
            }
            db.competitions.playerShop.unlocks[targetPid] = u;
          } else if (op === 'shop_quest_claim') {
            const targetPid = actorPlayerId || (isAdmActor && payload.playerId ? String(payload.playerId).trim() : '');
            if (!targetPid) return sendJson(res, 400, { ok: false, error: 'Wyzwania dostępne są dla przypisanych zawodników ligi.' });
            const questId = String(payload.questId || '').trim();
            const qMap = computeWeeklyQuestsLocal(db, targetPid);
            const qDef = qMap[questId];
            if (!qDef) return sendJson(res, 404, { ok: false, error: 'Nieznane wyzwanie.' });
            if (!qDef.done) return sendJson(res, 400, { ok: false, error: 'Wyzwanie nie zostało jeszcze ukończone.' });
            const u = ensureShopUnlockLocal(db, targetPid);
            if (u.claimedQuests.includes(qDef.periodKey)) {
              return sendJson(res, 409, { ok: false, error: 'Nagroda za to wyzwanie została już odebrana.' });
            }
            u.claimedQuests.push(qDef.periodKey);
            u.questCoins = Number(u.questCoins || 0) + qDef.reward;
            db.competitions.playerShop.unlocks[targetPid] = u;
            logText = `🎯 ${actorName} odebrał +${qDef.reward} Coins za wyzwanie "${qDef.title}".`;
          } else if (op === 'shop_gift') {
            const targetPid = actorPlayerId || (isAdmActor && payload.playerId ? String(payload.playerId).trim() : '');
            if (!targetPid) return sendJson(res, 400, { ok: false, error: 'Prezenty mogą wysyłać aktywni zawodnicy ligi.' });
            const toPid = String(payload.toPlayerId || '').trim();
            if (!toPid || toPid === targetPid) return sendJson(res, 400, { ok: false, error: 'Wybierz innego gracza jako odbiorcę prezentu.' });
            const recipient = (db.players || []).find((p) => p && String(p.id) === toPid);
            if (!recipient) return sendJson(res, 404, { ok: false, error: 'Nie znaleziono odbiorcy prezentu.' });
            const senderU = ensureShopUnlockLocal(db, targetPid);
            const recU = ensureShopUnlockLocal(db, toPid);
            const giftType = String(payload.giftType || 'coins') === 'item' ? 'item' : 'coins';
            const cleanNote = String(payload.note || '').replace(/<[^>]*>/g, '').trim().slice(0, 120);
            const bal = computePlayerCoinsLocal(db, targetPid);
            let giftLabel = ''; let amountOrItemId = '';
            if (giftType === 'item') {
              const gItemId = String(payload.itemId || '').trim();
              const itemDef = SHOP_CATALOG_LOCAL[gItemId];
              if (!itemDef) return sendJson(res, 404, { ok: false, error: 'Nieznany kosmetyk na prezent.' });
              if (itemDef.seasonOnly && Number(itemDef.seasonOnly) !== Number(sNum)) {
                return sendJson(res, 400, { ok: false, error: `Limitowany drop Sezonu ${itemDef.seasonOnly} jest zamknięty.` });
              }
              if (recU.unlockedItems.includes(gItemId)) return sendJson(res, 409, { ok: false, error: 'Odbiorca posiada już ten kosmetyk.' });
              if (bal < itemDef.price) return sendJson(res, 400, { ok: false, error: `Za mało SMPL Coins na ten prezent! Koszt: ${itemDef.price} (masz: ${bal}).` });
              senderU.spentCoins = Number(senderU.spentCoins || 0) + itemDef.price;
              recU.unlockedItems.push(gItemId);
              giftLabel = gItemId; amountOrItemId = gItemId;
            } else {
              const amt = Math.round(Number(payload.amount || 0));
              if (!amt || amt < 10 || amt > 500) return sendJson(res, 400, { ok: false, error: 'Kwota prezentu Coins musi wynosić od 10 do 500 monet.' });
              if (bal < amt) return sendJson(res, 400, { ok: false, error: `Za mało SMPL Coins! Potrzebujesz ${amt} (masz: ${bal}).` });
              senderU.spentCoins = Number(senderU.spentCoins || 0) + amt;
              recU.giftCoinsReceived = Number(recU.giftCoinsReceived || 0) + amt;
              giftLabel = `${amt} SMPL Coins`; amountOrItemId = amt;
            }
            const recName = String(recipient.name || 'Gracz');
            db.competitions.playerShop.giftHistory.unshift({
              id: 'GIFT_' + Date.now(), fromPlayerId: targetPid, fromName: actorName,
              toPlayerId: toPid, toName: recName, giftType, amountOrItemId, label: giftLabel, note: cleanNote, createdAt: nowStr
            });
            if (db.competitions.playerShop.giftHistory.length > 50) {
              db.competitions.playerShop.giftHistory = db.competitions.playerShop.giftHistory.slice(0, 50);
            }
            if (!Array.isArray(recipient.notifications)) recipient.notifications = [];
            recipient.notifications.unshift({
              id: 'NOTIF_GIFT_' + Date.now(),
              type: 'SHOP_GIFT',
              icon: '🎁',
              title: `Otrzymałeś prezent od ${actorName}!`,
              text: `Dostałeś prezent: ${giftLabel}${cleanNote ? '. Wiadomość: „' + cleanNote + '”' : '.'}`,
              time: nowStr,
              read: false
            });
            if (recipient.notifications.length > 50) recipient.notifications = recipient.notifications.slice(0, 50);
            logText = `🎁 ${actorName} podarował prezent dla ${recName}: ${giftLabel}.`;
          } else if (op === 'master_grant_coins') {
            if (!isAdmActor || !adm || String(adm.role || '') !== 'MASTER_ADMIN') {
              return sendJson(res, 403, { ok: false, error: '⛔ Wyłącznie Master Admin (Szymon Komenda) może przyznawać lub zerować SMPL Coins graczom!' });
            }
            const targetPid = String(payload.playerId || '').trim();
            if (!targetPid) return sendJson(res, 400, { ok: false, error: 'Wskaż zawodnika, któremu chcesz przyznać SMPL Coins.' });
            const targetPl = (db.players || []).find((p) => p && String(p.id) === targetPid);
            if (!targetPl) return sendJson(res, 404, { ok: false, error: 'Nie znaleziono wskazanego zawodnika w bazie ligi.' });
            if (!db.competitions.playerShop || typeof db.competitions.playerShop !== 'object') {
              db.competitions.playerShop = { unlocks: {}, bonusCoins: {}, giftHistory: [] };
            }
            if (!db.competitions.playerShop.bonusCoins || typeof db.competitions.playerShop.bonusCoins !== 'object' || Array.isArray(db.competitions.playerShop.bonusCoins)) {
              db.competitions.playerShop.bonusCoins = {};
            }
            if (!db.competitions.playerShop.unlocks || typeof db.competitions.playerShop.unlocks !== 'object' || Array.isArray(db.competitions.playerShop.unlocks)) {
              db.competitions.playerShop.unlocks = {};
            }
            const mode = String(payload.mode || 'add').trim().toLowerCase();
            const curBonus = Number(db.competitions.playerShop.bonusCoins[targetPid] || 0);
            const cleanReason = String(payload.reason || '').replace(/<[^>]*>/g, '').trim().slice(0, 140);
            const maxSafe = 1000000000;
            let nextBonus = curBonus;
            let appliedDelta = 0;
            if (mode === 'reset_shop') {
              nextBonus = 0;
              appliedDelta = -curBonus;
              db.competitions.playerShop.unlocks[targetPid] = {
                unlockedItems: [],
                spentCoins: 0,
                questCoins: 0,
                giftCoinsReceived: 0,
                carryoverCoins: 0,
                claimedQuests: [],
                frame: 'default',
                bgStyle: 'default',
                customTitle: '',
                joinSound: 'default',
                profileBadge: 'default',
                nickEffect: 'default',
                posterTheme: 'default'
              };
            } else if (mode === 'reset_bonus') {
              nextBonus = 0;
              appliedDelta = -curBonus;
            } else if (mode === 'set_bonus') {
              const rawSet = Math.round(Number(payload.amount || 0) || 0);
              nextBonus = Math.max(-maxSafe, Math.min(maxSafe, rawSet));
              appliedDelta = nextBonus - curBonus;
            } else {
              const rawDelta = Math.round(Number(payload.delta !== undefined ? payload.delta : payload.amount || 0) || 0);
              if (!rawDelta) return sendJson(res, 400, { ok: false, error: 'Podaj liczbę SMPL Coins różną od 0 (np. 1000 lub -500).' });
              nextBonus = Math.max(-maxSafe, Math.min(maxSafe, curBonus + rawDelta));
              appliedDelta = nextBonus - curBonus;
            }
            db.competitions.playerShop.bonusCoins[targetPid] = nextBonus;
            const newBalance = computePlayerCoinsLocal(db, targetPid);
            const targetName = String(targetPl.name || 'Gracz');
            if (appliedDelta > 0) {
              if (!Array.isArray(targetPl.notifications)) targetPl.notifications = [];
              targetPl.notifications.unshift({
                id: 'NOTIF_MCOINS_' + Date.now(),
                type: 'MASTER_COINS',
                icon: '👑',
                title: `Otrzymałeś +${appliedDelta} SMPL Coins od Master Admina!`,
                text: `Master Admin ${actorName} doładował Twoje konto w Sklepiku SMPL o +${appliedDelta} Coins (saldo: ${newBalance} Coins).${cleanReason ? ' Powód: ' + cleanReason : ''}`,
                time: nowStr,
                read: false
              });
              if (targetPl.notifications.length > 50) targetPl.notifications = targetPl.notifications.slice(0, 50);
            }
            logText = mode === 'reset_shop'
              ? `👑🗑️ Master Admin ${actorName} wyzerował cały Sklepik SMPL gracza ${targetName} (usunięto przedmioty i bonusowe Coins; nowe saldo: ${newBalance} Coins).`
              : mode === 'reset_bonus'
                ? `👑🧹 Master Admin ${actorName} wyzerował bonusowe SMPL Coins gracza ${targetName} (nowe saldo: ${newBalance} Coins).`
                : `👑🪙 Master Admin ${actorName} zmienił SMPL Coins gracza ${targetName} o ${appliedDelta >= 0 ? '+' : ''}${appliedDelta} (saldo: ${newBalance} Coins)${cleanReason ? ' [' + cleanReason + ']' : ''}.`;
          } else if (op === 'tv_clip_add') {
            const title = String(payload.title || '').replace(/<[^>]*>/g, '').trim().slice(0, 100);
            const url = String(payload.url || '').trim();
            const pName = String(payload.playerName || actorName).replace(/<[^>]*>/g, '').trim().slice(0, 60);
            const tag = String(payload.tag || 'HIGHLIGHT').replace(/<[^>]*>/g, '').trim().slice(0, 24) || 'HIGHLIGHT';
            if (title.length < 4 || !/^https?:\/\/[^\s"'<>]{6,500}$/i.test(url)) return sendJson(res, 400, { ok: false, error: 'Podaj tytuł klipu (min. 4 znaki) i poprawny link https://.' });
            if (!db.competitions.smplTV || typeof db.competitions.smplTV !== 'object') db.competitions.smplTV = { liveStream: { isLive: false }, clips: [] };
            if (!Array.isArray(db.competitions.smplTV.clips)) db.competitions.smplTV.clips = [];
            db.competitions.smplTV.clips.unshift({ id: 'TV_' + Date.now(), title, playerName: pName, url, tag, addedBy: actorName, createdAt: nowStr });
            if (db.competitions.smplTV.clips.length > 60) db.competitions.smplTV.clips = db.competitions.smplTV.clips.slice(0, 60);
            logText = `📺 ${actorName} dodał klip do SMPL TV: ${title}`;
          } else if (op === 'notif_mark_read' || op === 'notif_clear') {
            const targetPid = (isAdmActor && payload.playerId && String(payload.playerId).trim())
              ? String(payload.playerId).trim()
              : actorPlayerId;
            if (!targetPid) return sendJson(res, 400, { ok: false, error: 'Brak przypisanego profilu zawodnika dla powiadomień.' });
            const plObj = db.players.find((p) => p && String(p.id) === targetPid);
            if (!plObj) return sendJson(res, 404, { ok: false, error: 'Nie znaleziono profilu zawodnika.' });
            const curNotifs = Array.isArray(plObj.notifications) ? plObj.notifications : [];
            if (op === 'notif_mark_read') {
              const rIds = Array.isArray(payload.readIds) ? payload.readIds.map(String) : [];
              const hasFilter = rIds.length > 0;
              curNotifs.forEach((n) => {
                if (!n || typeof n !== 'object') return;
                const nid = n.id ? String(n.id) : '';
                if (!hasFilter || (nid && rIds.includes(nid))) n.read = true;
              });
              plObj.notifications = curNotifs;
            } else {
              const onlyRead = Boolean(payload.onlyRead);
              const cIds = Array.isArray(payload.clearedIds) ? payload.clearedIds.map(String) : [];
              if (onlyRead) {
                plObj.notifications = curNotifs.filter((n) => n && n.read !== true);
              } else if (cIds.length > 0) {
                plObj.notifications = curNotifs.filter((n) => {
                  if (!n) return false;
                  const nid = n.id ? String(n.id) : '';
                  const fbKey = String(n.time || '') + '|' + String(n.text || '');
                  return !(nid && cIds.includes(nid)) && !cIds.includes(fbKey);
                });
              } else {
                plObj.notifications = [];
              }
            }
            logText = '';
          } else {
            return sendJson(res, 400, { ok: false, error: 'Nieznana operacja konkursowa.' });
          }

          db.updatedAt = Date.now();
          if (logText) {
            if (!Array.isArray(db.logs)) db.logs = [];
            db.logs.unshift({ id: 'LOG_COMP_' + Date.now(), time: nowStr, type: 'COMPETITION_ACTION', text: logText });
            if (db.logs.length > 300) db.logs = db.logs.slice(0, 300);
          }
          if (fs.existsSync(DB_FILE) && fs.statSync(DB_FILE).size > 100) {
            try { fs.copyFileSync(DB_FILE, BACKUP_FILE); } catch (e) {}
          }
          const compOutStr = JSON.stringify(db);
          fs.writeFileSync(DB_FILE, compOutStr, 'utf8');
          saveDailySnapshotLocal(compOutStr);
          dispatchWebPushDiffLocal(prevDbSnapForPush, db, actorPlayerId);
          return sendJson(res, 200, { ok: true, op, competitions: db.competitions, goldenBall: db.goldenBall, state: db });
        }

        if (action === 'push_subscribe' || action === 'push_unsubscribe' || action === 'push_set_muted' || action === 'push_test') {
          const db = readDbJson();
          let b = {}; try { b = JSON.parse(body || '{}') || {}; } catch (e) {}
          const adm = db ? validateAdminTokenHeader(req, db, b) : null;
          const pAuth = !adm ? validatePlayerTokenHeader(req, b) : null;
          const subs = readPushSubsLocal();
          if (action === 'push_unsubscribe') {
            const ep = String(b.endpoint || '').trim();
            if (ep) {
              const h = crypto.createHash('sha256').update(ep).digest('hex');
              if (subs[h]) { delete subs[h]; savePushSubsLocal(subs); }
            }
            return sendJson(res, 200, { ok: true });
          }
          if (action === 'push_set_muted') {
            const ep = String(b.endpoint || '').trim();
            const mutedVal = Boolean(b.muted);
            if (ep) {
              const h = crypto.createHash('sha256').update(ep).digest('hex');
              if (subs[h]) { subs[h].muted = mutedVal; subs[h].updatedAt = new Date().toISOString(); savePushSubsLocal(subs); }
            }
            return sendJson(res, 200, { ok: true, muted: mutedVal });
          }
          if (action === 'push_subscribe') {
            const subIn = (b.subscription && typeof b.subscription === 'object') ? b.subscription : b;
            const ep = String(subIn.endpoint || '').trim();
            const p256 = String((subIn.keys && subIn.keys.p256dh) || '').trim();
            const auth = String((subIn.keys && subIn.keys.auth) || '').trim();
            if (!/^https:\/\/[^\s"'<>]{10,1200}$/i.test(ep) || b64uDec(p256).length !== 65 || b64uDec(auth).length !== 16) {
              return sendJson(res, 400, { ok: false, error: 'Nieprawidłowa subskrypcja Web Push (endpoint lub klucze P-256).' });
            }
            let verifiedPid = '';
            let verifiedAdminId = '';
            let verifiedIsAdmin = false;
            let verifiedLeagueId = '';
            if (adm) {
              verifiedIsAdmin = true;
              verifiedAdminId = String(adm.adminId || '');
              const admNameLowPush = String(adm.adminName || adm.name || '').trim().toLowerCase();
              const admUserLowPush = String(adm.username || '').trim().toLowerCase();
              const linked = db && Array.isArray(db.players)
                ? (db.players.find((p) => p && !p.isPlaceholder && !p.gdprDeleted && String(p.adminId || '') === verifiedAdminId) ||
                   db.players.find((p) => p && !p.isPlaceholder && !p.gdprDeleted && (
                     (admUserLowPush && String(p.username || '').trim().toLowerCase() === admUserLowPush) ||
                     (admNameLowPush && String(p.name || '').trim().toLowerCase() === admNameLowPush)
                   )))
                : null;
              if (linked) { verifiedPid = String(linked.id); verifiedLeagueId = String(linked.leagueId || ''); }
            } else if (pAuth && pAuth.info && String(pAuth.info.subjectKind || 'PLAYER') === 'PLAYER') {
              verifiedPid = String(pAuth.info.subjectId || '');
              const mp = db && Array.isArray(db.players) ? db.players.find((p) => p && String(p.id) === verifiedPid) : null;
              if (mp) verifiedLeagueId = String(mp.leagueId || '');
            }
            if (!verifiedLeagueId && b.leagueId && /^L\d+$/i.test(String(b.leagueId))) {
              verifiedLeagueId = String(b.leagueId).toUpperCase();
            }
            const h = crypto.createHash('sha256').update(ep).digest('hex');
            subs[h] = {
              endpoint: ep,
              keys: { p256dh: p256, auth },
              playerId: verifiedPid,
              adminId: verifiedAdminId,
              isAdmin: verifiedIsAdmin,
              leagueId: verifiedLeagueId,
              muted: Boolean(b.muted),
              isIos: Boolean(b.isIos),
              standalone: Boolean(b.standalone),
              updatedAt: new Date().toISOString()
            };
            savePushSubsLocal(subs);
            return sendJson(res, 200, { ok: true, boundPlayerId: verifiedPid, boundAdmin: verifiedIsAdmin, leagueId: verifiedLeagueId, totalSubs: Object.keys(subs).length });
          }
          const epTest = String(b.endpoint || '').trim();
          const testItems = [];
          const testPayload = { title: '🔔 Test PUSH Score Match Liga!', body: 'Super! Powiadomienia Web Push działają na Twoim telefonie nawet przy wyłączonej aplikacji.', tag: 'smpl-test-' + Date.now(), tab: 'standings', url: './index.html' };
          if (epTest) {
            const hTest = crypto.createHash('sha256').update(epTest).digest('hex');
            if (subs[hTest]) testItems.push({ hash: hTest, sub: subs[hTest], payload: testPayload });
          }
          if (!testItems.length && (adm || pAuth)) {
            const tAdm = adm ? String(adm.adminId || '') : '';
            const tPid = pAuth && pAuth.info ? String(pAuth.info.subjectId || '') : '';
            Object.keys(subs).forEach((hK) => {
              const s = subs[hK];
              if (!s) return;
              if ((tAdm && s.isAdmin) || (tPid && String(s.playerId || '') === tPid)) testItems.push({ hash: hK, sub: s, payload: testPayload });
            });
          }
          if (!testItems.length) {
            return sendJson(res, 200, { ok: false, sent: 0, error: 'Brak zapisanej subskrypcji Push dla tego urządzenia — kliknij najpierw Aktywuj PUSH.' });
          }
          const tRes = await sendWebPushBatchLocal(testItems);
          return sendJson(res, 200, tRes);
        }

        if (action === 'webhooks_save' || action === 'webhooks_test' || action === 'webhooks_broadcast') {
          const db = readDbJson();
          let b = {}; try { b = JSON.parse(body || '{}') || {}; } catch (e) {}
          const adm = validateAdminTokenHeader(req, db, b);
          if (!adm) return sendJson(res, 403, { ok: false, error: 'Zarządzanie webhookami wymaga sesji Administratora.' });
          const cfg = readWebhooksConfigLocal();
          if (action === 'webhooks_save') {
            if (b.enabled !== undefined) cfg.enabled = Boolean(b.enabled);
            if (b.clearDiscordPublic) cfg.discordPublicUrl = '';
            else if (b.discordPublicUrl && /^https:\/\/(discord(app)?|canary\.discord|ptb\.discord)\.com\/api\/webhooks\/.+$/i.test(String(b.discordPublicUrl).trim())) cfg.discordPublicUrl = String(b.discordPublicUrl).trim();
            if (b.clearDiscordAdmin) cfg.discordAdminUrl = '';
            else if (b.discordAdminUrl && /^https:\/\/(discord(app)?|canary\.discord|ptb\.discord)\.com\/api\/webhooks\/.+$/i.test(String(b.discordAdminUrl).trim())) cfg.discordAdminUrl = String(b.discordAdminUrl).trim();
            if (b.clearTelegram) { cfg.telegramBotToken = ''; cfg.telegramChatId = ''; }
            else if (b.telegramBotToken && String(b.telegramBotToken).trim().length >= 15) cfg.telegramBotToken = String(b.telegramBotToken).trim();
            if (b.telegramChatId !== undefined) cfg.telegramChatId = String(b.telegramChatId || '').trim().slice(0, 80);
            if (b.events && typeof b.events === 'object') cfg.events = Object.assign({}, cfg.events, b.events);
            cfg.updatedAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
            cfg.updatedBy = adm.adminName || 'Admin';
            saveWebhooksConfigLocal(cfg);
            return sendJson(res, 200, { ok: true, enabled: cfg.enabled, hasDiscordPublic: Boolean(cfg.discordPublicUrl), hasDiscordAdmin: Boolean(cfg.discordAdminUrl), hasTelegram: Boolean(cfg.telegramBotToken && cfg.telegramChatId), events: cfg.events, updatedAt: cfg.updatedAt });
          }
          if (action === 'webhooks_test') {
            const r1 = await dispatchWebhooksLocal('TEST', '🧪 Test powiadomień SMPL Liga', `Połączenie z Discordem/Telegramem działa! (${adm.adminName || 'Admin'})`, false);
            const r2 = await dispatchWebhooksLocal('TEST', '🛡️ Test kanału Administracji SMPL', 'Kanał moderacji działa poprawnie!', true);
            return sendJson(res, 200, { ok: Boolean(r1.ok || r2.ok), public: r1, admin: r2 });
          }
          const bTitle = String(b.title || '📢 Ogłoszenie SMPL').slice(0, 180);
          const bMsg = String(b.message || '').slice(0, 1400);
          const admOnlyB = Boolean(b.adminOnly);
          const rB = await dispatchWebhooksLocal('BROADCAST', bTitle, bMsg, admOnlyB);
          let pushSent = 0;
          try {
            const subs = readPushSubsLocal();
            const bItems = [];
            Object.keys(subs || {}).forEach((hK) => {
              const sObj = subs[hK];
              if (!sObj || sObj.muted || !sObj.endpoint) return;
              if (admOnlyB && !sObj.isAdmin) return;
              bItems.push({
                hash: hK,
                sub: sObj,
                payload: {
                  title: bTitle.slice(0, 110),
                  body: bMsg.slice(0, 180),
                  tag: 'smpl-broadcast-' + Date.now(),
                  tab: admOnlyB ? 'admin' : 'standings',
                  url: admOnlyB ? './PANEL-ADMINA.html' : './index.html'
                }
              });
            });
            if (bItems.length > 0) {
              const pRes = await sendWebPushBatchLocal(bItems.slice(0, 80));
              if (pRes && typeof pRes.sent === 'number') pushSent = pRes.sent;
            }
          } catch (ePush) {}
          const webhooksOk = Boolean(rB && rB.ok);
          const outB = Object.assign({}, rB || {}, {
            webhooksOk,
            pushSent,
            ok: Boolean(webhooksOk || pushSent > 0)
          });
          if (!outB.ok && !outB.error) {
            outB.error = 'Brak skonfigurowanych webhooków Discord/Telegram oraz aktywnych subskrypcji Web Push.';
          }
          return sendJson(res, 200, outB);
        }

        if (action === 'snapshot_restore') {
          const db = readDbJson();
          let b = {}; try { b = JSON.parse(body || '{}') || {}; } catch (e) {}
          const adm = validateAdminTokenHeader(req, db, b);
          if (!adm || String(adm.role || '') !== 'MASTER_ADMIN') {
            return sendJson(res, 403, { ok: false, error: '⛔ Przywracanie kopii zapasowej (Snapshot) jest zastrzeżone wyłącznie dla Master Admina (Szymon Komenda).' });
          }
          const snapName = path.basename(String(b.name || '').trim());
          if (!/^smpl-db-[A-Za-z0-9_-]+\.json$/.test(snapName)) return sendJson(res, 400, { ok: false, error: 'Nieprawidłowa nazwa kopii zapasowej.' });
          const snapPath = path.join(SNAPSHOTS_DIR, snapName);
          if (!fs.existsSync(snapPath)) return sendJson(res, 404, { ok: false, error: 'Wybrana kopia nie istnieje.' });
          const rawSnap = fs.readFileSync(snapPath, 'utf8');
          const dec = JSON.parse(rawSnap);
          if (!dec || !Array.isArray(dec.players) || !Array.isArray(dec.matches)) return sendJson(res, 400, { ok: false, error: 'Uszkodzona kopia zapasowa.' });
          dec.updatedAt = Date.now();
          const restoredStr = JSON.stringify(dec);
          fs.writeFileSync(DB_FILE, restoredStr, 'utf8');
          try { fs.writeFileSync(BACKUP_FILE, restoredStr, 'utf8'); } catch (e) {}
          return sendJson(res, 200, { ok: true, restored: snapName, updatedAt: dec.updatedAt, state: dec });
        }

        if (action === 'ai_verify_match_ss') {
          const db = readDbJson();
          let b = {}; try { b = JSON.parse(body || '{}') || {}; } catch (e) {}
          const adm = validateAdminTokenHeader(req, db, b);
          const pAuth = !adm ? validatePlayerTokenHeader(req, b) : null;
          if (!adm && !pAuth) return sendJson(res, 401, { ok: false, error: 'Zaloguj się, aby sprawdzić SS przez AI.' });
          const rawUrl = String(b.screenshot || '').trim();
          const mImg = rawUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/i);
          if (!mImg) return sendJson(res, 400, { ok: false, error: 'Brak poprawnego screena base64.' });
          const cfg = readAiSecrets();
          const resolved = resolveGeminiKey(cfg);
          if (!cfg.enabled || !resolved.key) return sendJson(res, 200, { ok: false, offline: true, error: 'Klucz Gemini API nie jest skonfigurowany.' });
          const mimeType = mImg[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : mImg[1].toLowerCase();
          const sysP = 'Jesteś asystentem sędziowskim Score! Match Liga. Odczytaj wynik ze screena i odpowiedz czystym JSON: {"detectedLeftScore": number_or_null, "detectedRightScore": number_or_null, "matchesExpected": boolean, "confidence": "HIGH"|"MEDIUM"|"LOW", "note": "opis"}';
          const usrP = `Sprawdź screen dla ${b.homeName || 'Gospodarz'} vs ${b.awayName || 'Gość'}, zgłoszony wynik: ${Number(b.expectedHome || 0)}:${Number(b.expectedAway || 0)}.`;
          const resG = await callGeminiChatWithFallback(resolved.key, cfg.model, sysP, [{ role: 'user', parts: [{ text: usrP }, { inlineData: { mimeType, data: mImg[2] } }] }], 0.2, 512);
          if (resG && resG.ok) {
            let parsedOcr = null;
            try { parsedOcr = JSON.parse(String(resG.answer || '').replace(/^```(?:json)?\s*|\s*```$/gm, '').trim()); } catch (e) {}
            return sendJson(res, 200, { ok: true, model: resG.model, parsed: parsedOcr, rawAnswer: resG.answer });
          }
          return sendJson(res, 200, { ok: false, error: (resG && resG.error) || 'Błąd AI OCR.' });
        }

        if (action === 'ai_config_save') {
          const db = readDbJson();
          let cfgIn = {};
          try { cfgIn = JSON.parse(body || '{}'); } catch (e) {
            return sendJson(res, 400, { ok: false, error: 'Nieprawidłowy JSON konfiguracji AI.' });
          }
          const adm = validateAdminTokenHeader(req, db, cfgIn);
          if (!adm || String(adm.role || '') !== 'MASTER_ADMIN') {
            return sendJson(res, 403, { ok: false, error: '⛔ Wyłącznie Master Admin (Szymon Komenda) może zmieniać lub usuwać konfigurację klucza Google Gemini API.' });
          }
          const cfg = readAiSecrets();
          if (cfgIn.clearKey) {
            cfg.apiKey = '';
            cfg.lastTestOk = null;
            cfg.lastTestError = null;
          } else if (cfgIn.apiKey && String(cfgIn.apiKey).trim()) {
            const nk = String(cfgIn.apiKey).trim();
            if (nk.length < 12 || nk.length > 256 || /\s/.test(nk)) {
              return sendJson(res, 400, { ok: false, error: 'Format klucza Gemini API wygląda na nieprawidłowy.' });
            }
            cfg.apiKey = nk;
            cfg.lastTestOk = null;
            cfg.lastTestError = null;
          }
          if (cfgIn.model !== undefined) cfg.model = validateGeminiModel(cfgIn.model);
          if (cfgIn.enabled !== undefined) cfg.enabled = Boolean(cfgIn.enabled);
          if (cfgIn.customPersona !== undefined) cfg.customPersona = String(cfgIn.customPersona).trim().slice(0, 2000);
          if (cfgIn.temperature !== undefined) cfg.temperature = Math.max(0, Math.min(1.2, Number(cfgIn.temperature) || 0.7));
          cfg.updatedAt = new Date().toISOString();
          cfg.updatedBy = adm.adminName || 'Admin';
          saveAiSecrets(cfg);
          const resolved = resolveGeminiKey(cfg);
          return sendJson(res, 200, {
            ok: true,
            configured: Boolean(resolved.key),
            hasEnvKey: resolved.fromEnv,
            maskedKey: maskSecret(resolved.key),
            model: cfg.model,
            enabled: cfg.enabled,
            customPersona: cfg.customPersona,
            temperature: cfg.temperature,
            updatedAt: cfg.updatedAt,
            updatedBy: cfg.updatedBy
          });
        }

        if (action === 'ai_test') {
          const db = readDbJson();
          let testIn = {};
          try { testIn = JSON.parse(body || '{}'); } catch (e) {}
          const adm = validateAdminTokenHeader(req, db, testIn);
          if (!adm) {
            return sendJson(res, 403, { ok: false, error: 'Test Gemini API wymaga sesji Administratora z ważnym tokenem.' });
          }
          const cfg = readAiSecrets();
          const resolved = resolveGeminiKey(cfg);
          const testKey = (testIn.apiKey && String(testIn.apiKey).trim()) || resolved.key;
          const testModel = (testIn.model && validateGeminiModel(testIn.model)) || validateGeminiModel(cfg.model);
          if (!testKey) {
            return sendJson(res, 400, { ok: false, error: 'Najpierw wklej klucz Google Gemini API z aistudio.google.com i zapisz konfigurację.' });
          }
          const resG = await callGeminiChatWithFallback(
            testKey,
            testModel,
            'Jesteś Vanessa AI — oficjalna asystentka Score Match Liga (SMPL). Odpowiedz krótko po polsku jednym energicznym zdaniem.',
            [{ role: 'user', parts: [{ text: 'Test połączenia z Score Match Liga! Przedstaw się krótko jako Vanessa Gemini AI.' }] }],
            0.7,
            1024
          );
          cfg.lastTestOk = Boolean(resG.ok);
          cfg.lastTestAt = new Date().toISOString();
          cfg.lastTestError = resG.ok ? null : resG.error;
          saveAiSecrets(cfg);
          return sendJson(res, 200, {
            ok: Boolean(resG.ok),
            model: resG.model || testModel,
            latencyMs: resG.latencyMs || 0,
            maskedKey: maskSecret(testKey),
            answer: resG.answer || null,
            error: resG.error || null
          });
        }

        if (action === 'ai_chat') {
          let chatIn = {};
          try { chatIn = JSON.parse(body || '{}'); } catch (e) {
            return sendJson(res, 400, { ok: false, fallback: true, reason: 'BAD_REQUEST' });
          }
          const question = String(chatIn.question || '').trim();
          if (!question || question.length > 1600) {
            return sendJson(res, 200, { ok: false, fallback: true, reason: 'INVALID_LENGTH' });
          }
          const cfg = readAiSecrets();
          const resolved = resolveGeminiKey(cfg);
          if (!cfg.enabled || !resolved.key) {
            return sendJson(res, 200, { ok: false, fallback: true, reason: cfg.enabled ? 'NOT_CONFIGURED' : 'DISABLED' });
          }
          const db = readDbJson();
          const adm = validateAdminTokenHeader(req, db);
          if (!checkAiRateLimit(req, Boolean(adm))) {
            return sendJson(res, 200, { ok: false, fallback: true, reason: 'RATE_LIMITED', error: 'Za dużo pytań w krótkim czasie (limit API).' });
          }
          const clientContext = typeof chatIn.clientContext === 'string' ? chatIn.clientContext.trim().slice(0, 12000) : '';
          const snapshot = buildServerLeagueSnapshot(db);
          const sysParts = [
            'Jesteś Vanessa AI — oficjalna, charyzmatyczna i ultra-pomocna asystentka oraz opiekunka graczy portalu Score Match Liga (SMPL — polska liga gry Score! Match).',
            'MISJA: Prowadź nowych i powracających graczy krok po kroku: 1) Zapisy w `📝 Zapisy` + wybór istniejącego **Klanu** lub opcji `➕ Mojego klanu nie ma na liście` (z własnym logo PNG/JPG lub herbem SVG) + opcjonalne łączenie historii S1–S55; 2) Przydział Admina z Listy Oczekujących / filtrowanego selektora do L1 Ekstraklasy / L2 2. Ligi (lub L3/L4) ORAZ przycisk `⚽ Dołącz do ligi` / `🚪 Opuść ligę`, gdy Administracja otworzy okno zapisów na początek/koniec sezonu; 3) Admini mogą też grać w lidze (np. Ekstraklasa) pod rangą Admin i dopisywać statystyki S1–S55; 4) Kontakt i umawianie kolejek z `📅 Terminarz` wyłącznie przez **Messenger** (oraz propozycje `📅 Kiedy Gramy?`), mecz towarzyski w Score! Match do **max 2 bramek** w meczu bez 2:2, każda para gra **dwumecz: 1 u siebie + 1 na wyjeździe**; 5) Wysłanie **obu wyników i obu screenów (SS)** w `➕ Wynik` — przy zgłoszeniu Sporu VAR lub wniosku o Walkower (W.O.) OBOWIĄZKOWY jest screen (SS) dlaczego; 6) Tajne składy/formacje (portal ich nie zbiera!), `🎴 Karta UT`, `🥇 Złota Piłka`, `🥇 Konkursy`, darmowa gra 0 zł, wiek 16+ / RODO, reguła 48h na walkower.',
            'Pisz po polsku jasno z emotkami kroków i **pogrubieniami**. Bazuj WYŁĄCZNIE na przekazanych danych ligi — nigdy nie zmyślaj wyników, graczy ani statystyk i nigdy nie ujawniaj haseł, hashów, tokenów ani kluczy API.'
          ];
          if (cfg.customPersona) sysParts.push('DODATKOWE WYTYCZNE ADMINA:\n' + cfg.customPersona);
          if (snapshot) sysParts.push('=== DANE SERWERA SMPL ===\n' + snapshot);
          if (clientContext) sysParts.push('=== KONTEKST GRACZA I TABEL ===\n' + clientContext);
          const contents = [];
          if (Array.isArray(chatIn.history)) {
            chatIn.history.slice(-8).forEach((t) => {
              if (t && t.text && String(t.text).trim()) {
                contents.push({ role: t.role === 'model' ? 'model' : 'user', parts: [{ text: String(t.text).trim().slice(0, 1200) }] });
              }
            });
          }
          contents.push({ role: 'user', parts: [{ text: question }] });
          const resG = await callGeminiChatWithFallback(resolved.key, cfg.model, sysParts.join('\n\n'), contents, cfg.temperature, 1024);
          if (resG.ok) {
            return sendJson(res, 200, { ok: true, provider: 'gemini', model: resG.model, latencyMs: resG.latencyMs, answer: resG.answer });
          }
          return sendJson(res, 200, { ok: false, fallback: true, reason: 'UPSTREAM_ERROR', error: resG.error, latencyMs: resG.latencyMs || 0 });
        }

        if (action === 'ai_telemetry') {
          const db = readDbJson();
          let tel = {};
          try { tel = JSON.parse(body || '{}') || {}; } catch (e) { tel = {}; }
          if (!db) return sendJson(res, 200, { ok: false });
          if (!Array.isArray(db.aiInteractionLog)) db.aiInteractionLog = [];
          if (!Array.isArray(db.aiUnansweredQueue)) db.aiUnansweredQueue = [];
          if (!Array.isArray(db.aiKnowledge)) db.aiKnowledge = [];
          const op = String(tel.op || '');
          if (op === 'log' && tel.entry && typeof tel.entry === 'object') {
            const eIn = tel.entry;
            const eId = String(eIn.id || ('AILOG_' + Date.now())).slice(0, 80);
            const qStr = String(eIn.question || '').slice(0, 260);
            if (qStr) {
              db.aiInteractionLog.unshift({
                id: eId,
                question: qStr,
                normalized: String(eIn.normalized || '').slice(0, 260),
                matched: Boolean(eIn.matched),
                knowledgeId: eIn.knowledgeId ? String(eIn.knowledgeId).slice(0, 80) : null,
                matchedTitle: String(eIn.matchedTitle || '').slice(0, 160),
                confidence: Number(eIn.confidence || 0),
                playerId: eIn.playerId ? String(eIn.playerId).slice(0, 80) : null,
                playerName: String(eIn.playerName || 'Gość').slice(0, 80),
                rating: null,
                createdAt: String(eIn.createdAt || '').slice(0, 40)
              });
              if (db.aiInteractionLog.length > 120) db.aiInteractionLog = db.aiInteractionLog.slice(0, 120);
            }
            if (eIn.knowledgeId && String(eIn.knowledgeId).startsWith('KB_')) {
              const kb = db.aiKnowledge.find((k) => k && k.id === eIn.knowledgeId);
              if (kb) kb.asksCount = Number(kb.asksCount || 0) + 1;
            }
            if (tel.queueItem && typeof tel.queueItem === 'object' && tel.queueItem.question) {
              const qIn = tel.queueItem;
              const normQ = String(qIn.normalized || '').slice(0, 260);
              const existingQ = db.aiUnansweredQueue.find((q) => q && q.status === 'PENDING' && q.normalized === normQ);
              if (existingQ) {
                existingQ.askCount = Number(existingQ.askCount || 1) + 1;
                existingQ.lastAskedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
              } else {
                db.aiUnansweredQueue.unshift({
                  id: String(qIn.id || ('AIQ_' + Date.now())).slice(0, 80),
                  interactionId: eId,
                  question: String(qIn.question).slice(0, 320),
                  normalized: normQ,
                  playerId: qIn.playerId ? String(qIn.playerId).slice(0, 80) : null,
                  playerName: String(qIn.playerName || 'Gość / Rejestracja').slice(0, 80),
                  leagueId: String(qIn.leagueId || 'ALL').slice(0, 16),
                  createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                  lastAskedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                  askCount: 1,
                  reason: String(qIn.reason || 'UNKNOWN').slice(0, 30),
                  status: 'PENDING',
                  resolvedAnswer: '',
                  resolvedBy: '',
                  resolvedAt: '',
                  knowledgeId: ''
                });
                if (db.aiUnansweredQueue.length > 100) db.aiUnansweredQueue = db.aiUnansweredQueue.slice(0, 100);
              }
            }
          } else if (op === 'vote') {
            const intId = String(tel.interactionId || '');
            const voteVal = tel.vote === 'UP' ? 'UP' : 'DOWN';
            const lItem = db.aiInteractionLog.find((x) => x && x.id === intId);
            if (lItem) lItem.rating = voteVal;
            const kid = String(tel.knowledgeId || '');
            if (kid.startsWith('KB_')) {
              const kb = db.aiKnowledge.find((k) => k && k.id === kid);
              if (kb) {
                if (voteVal === 'UP') {
                  kb.helpfulCount = Number(kb.helpfulCount || 0) + 1;
                  if (tel.learnedPhrase) {
                    if (!Array.isArray(kb.learnedPhrases)) kb.learnedPhrases = [];
                    const lp = String(tel.learnedPhrase).slice(0, 160);
                    if (lp && !kb.learnedPhrases.includes(lp)) kb.learnedPhrases.push(lp);
                  }
                } else {
                  kb.unhelpfulCount = Number(kb.unhelpfulCount || 0) + 1;
                }
              }
            }
            if (voteVal === 'DOWN' && tel.queueItem && typeof tel.queueItem === 'object' && tel.queueItem.question) {
              const qIn = tel.queueItem;
              db.aiUnansweredQueue.unshift({
                id: String(qIn.id || ('AIQ_' + Date.now())).slice(0, 80),
                interactionId: intId.slice(0, 80),
                question: String(qIn.question).slice(0, 320),
                normalized: String(qIn.normalized || '').slice(0, 260),
                playerId: qIn.playerId ? String(qIn.playerId).slice(0, 80) : null,
                playerName: String(qIn.playerName || 'Gość / Rejestracja').slice(0, 80),
                leagueId: String(qIn.leagueId || 'ALL').slice(0, 16),
                createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                lastAskedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                askCount: 1,
                reason: 'THUMBS_DOWN',
                status: 'PENDING',
                resolvedAnswer: '',
                resolvedBy: '',
                resolvedAt: '',
                knowledgeId: ''
              });
              if (db.aiUnansweredQueue.length > 100) db.aiUnansweredQueue = db.aiUnansweredQueue.slice(0, 100);
            }
          }
          db.updatedAt = Date.now();
          fs.writeFileSync(DB_FILE, JSON.stringify(db), 'utf8');
          return sendJson(res, 200, { ok: true });
        }

        if (action) {
          return sendJson(res, 400, { ok: false, error: 'Nieznana akcja API.' });
        }

        try {
          const parsed = JSON.parse(body);
          if (!parsed || !parsed.players || !parsed.matches) {
            return sendJson(res, 400, { ok: false, error: 'Nieprawidłowy format bazy danych SMPL.' });
          }
          const prevDb = readDbJson();
          const admInfo = prevDb ? validateAdminTokenHeader(req, prevDb, parsed) : null;
          let bodyToWrite = body;
          if (parsed && (Object.prototype.hasOwnProperty.call(parsed, '_adminToken') || Object.prototype.hasOwnProperty.call(parsed, '_playerToken'))) {
            delete parsed._adminToken;
            delete parsed._playerToken;
            bodyToWrite = JSON.stringify(parsed);
          }
          if (admInfo && prevDb) {
            const callerAdm = (prevDb.admins || []).find((a) => a && String(a.id) === String(admInfo.adminId));
            const effRole = callerAdm && callerAdm.role ? String(callerAdm.role) : String(admInfo.role || '');
            if (effRole !== 'MASTER_ADMIN') {
              const admViolation = validateCoAdminAdminsGuardLocal(prevDb, parsed, String(admInfo.adminId || ''));
              if (admViolation) {
                return sendJson(res, 403, { ok: false, error: admViolation, code: 'MASTER_ADMIN_REQUIRED' });
              }
            }
          }
          if (!admInfo && prevDb && prevDb.portalSettings && prevDb.portalSettings.maintenanceMode && prevDb.portalSettings.maintenanceMode.enabled) {
            const pPend = (prevDb.matches || []).filter((m) => m && m.status === 'PENDING').length;
            const nPend = (parsed.matches || []).filter((m) => m && m.status === 'PENDING').length;
            if (nPend > pPend) {
              return sendJson(res, 403, { ok: false, error: '🚧 ' + (prevDb.portalSettings.maintenanceMode.message || 'Trwa przerwa techniczna — wysyłanie wyników chwilowo wstrzymane.') });
            }
          }
          ensureS55FinaleSettledOnDisk();
      if (fs.existsSync(DB_FILE)) {
            try {
              fs.copyFileSync(DB_FILE, BACKUP_FILE);
            } catch (e) {}
          }
          // OCHRONA SERWEROWA (v53/v68): Zapobieganie utracie kont graczy i trofeów/historii S1-S55 przy pełnej synchronizacji POST
          const isMasterAdminCaller = Boolean(admInfo && String(admInfo.role || '') === 'MASTER_ADMIN');
          const allowHardDeleteId = admInfo ? String(parsed.allowHardDeletePlayerId || '').trim() : '';
          const allowBulkWipe = Boolean(isMasterAdminCaller && parsed.allowBulkPlayerWipe);
          if (Object.prototype.hasOwnProperty.call(parsed, 'allowHardDeletePlayerId')) delete parsed.allowHardDeletePlayerId;
          if (Object.prototype.hasOwnProperty.call(parsed, 'allowBulkPlayerWipe')) delete parsed.allowBulkPlayerWipe;
          if (prevDb && Array.isArray(prevDb.players) && Array.isArray(parsed.players)) {
            const newById = new Map();
            const newByUser = new Map();
            parsed.players.forEach((np, idx) => {
              if (!np || typeof np !== 'object') return;
              if (np.id) newById.set(String(np.id), idx);
              if (np.username) newByUser.set(String(np.username).trim().toLowerCase(), idx);
            });
            const nowGuardStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
            prevDb.players.forEach((oldP) => {
              if (!oldP || typeof oldP !== 'object' || oldP.isPlaceholder || oldP.gdprDeleted) return;
              const oldId = String(oldP.id || '');
              const oldUser = String(oldP.username || '').trim().toLowerCase();
              const isUatBot = Boolean(oldP.isUatTester || oldId.indexOf('UAT_') === 0);
              let matchedIdx = null;
              if (oldId && newById.has(oldId)) matchedIdx = newById.get(oldId);
              else if (oldUser && newByUser.has(oldUser)) matchedIdx = newByUser.get(oldUser);
              if (matchedIdx === null) {
                const canDeleteThisPlayer = allowBulkWipe
                  || (allowHardDeleteId && allowHardDeleteId === oldId)
                  || (Boolean(admInfo) && isUatBot);
                if (!canDeleteThisPlayer) {
                  const restoredP = Object.assign({}, oldP, {
                    leagueId: 'POOL',
                    active: false,
                    excelOrder: 0,
                    leftLeagueAt: nowGuardStr
                  });
                  parsed.players.push(restoredP);
                  const addedIdx = parsed.players.length - 1;
                  if (oldId) newById.set(oldId, addedIdx);
                  if (oldUser) newByUser.set(oldUser, addedIdx);
                }
              } else if (!allowBulkWipe) {
                const oldHasTrophies = Array.isArray(oldP.trophies) && oldP.trophies.length > 0;
                const oldHasHist = oldP.historicalStats && typeof oldP.historicalStats === 'object' && Object.keys(oldP.historicalStats).length > 0;
                const curPl = parsed.players[matchedIdx];
                const curHasTrophies = Array.isArray(curPl.trophies) && curPl.trophies.length > 0;
                const curHasHist = curPl.historicalStats && typeof curPl.historicalStats === 'object' && Object.keys(curPl.historicalStats).length > 0;
                if ((oldHasTrophies || oldHasHist) && !curHasTrophies && !curHasHist) {
                  if (oldHasTrophies) curPl.trophies = oldP.trophies;
                  if (oldHasHist) curPl.historicalStats = oldP.historicalStats;
                  if (oldP.historicalArchiveName && !curPl.historicalArchiveName) curPl.historicalArchiveName = oldP.historicalArchiveName;
                  if (oldP.playedBefore) curPl.playedBefore = true;
                }
              }
            });
          }
          if (Array.isArray(parsed.directMessages)) {
            parsed.directMessages.forEach((dmItem) => {
              if (!dmItem || typeof dmItem !== 'object') return;
              if (typeof dmItem.senderAvatar === 'string' && dmItem.senderAvatar.length > 512 && dmItem.senderAvatar.startsWith('data:image/')) {
                dmItem.senderAvatar = '';
              }
              if (typeof dmItem.recipientAvatar === 'string' && dmItem.recipientAvatar.length > 512 && dmItem.recipientAvatar.startsWith('data:image/')) {
                dmItem.recipientAvatar = '';
              }
            });
          }
          if (Array.isArray(parsed.chatMessages)) {
            parsed.chatMessages.forEach((cmItem) => {
              if (!cmItem || typeof cmItem !== 'object') return;
              if (typeof cmItem.senderAvatar === 'string' && cmItem.senderAvatar.length > 512 && cmItem.senderAvatar.startsWith('data:image/')) {
                cmItem.senderAvatar = '';
              }
            });
          }
          bodyToWrite = JSON.stringify(parsed);
          fs.writeFileSync(DB_FILE, bodyToWrite, 'utf8');
          saveDailySnapshotLocal(bodyToWrite);
          dispatchWebPushDiffLocal(prevDb, parsed);
          return sendJson(res, 200, { ok: true, updatedAt: new Date().toISOString() });
        } catch (err) {
          return sendJson(res, 400, { ok: false, error: 'Błąd zapisu JSON.' });
        }
      });
      return;
    }
  }

  // Tarcza WAF Origin: blokada ukrytych plikow, skanerow exploitow i katalogow konfiguracyjnych
  if (/^\/(\.env|\.git|\.htaccess|\.user\.ini|wp-admin|wp-login\.php|xmlrpc\.php|phpmyadmin|pma|vendor\/phpunit|cgi-bin|cloudflare-worker\/)/i.test(pathname) ||
      /\.(sql|bak|old|ini|log|sh|bat|ps1|phar)$/i.test(pathname) ||
      (pathname.startsWith('/data/') && /\/(\.smpl-|secrets|tokens|webhooks|snapshots|audit\.log)/i.test(pathname))) {
    res.writeHead(403, SECURITY_HEADERS);
    return res.end('Forbidden');
  }

  // Serwowanie plików statycznych (index.html, PANEL-ADMINA.html, MASTER-SZYMON-KOMENDA.html, css, js)
  let relPath = pathname === '/' ? '/index.html' : pathname;
  const safePath = path.normalize(path.join(ROOT_DIR, relPath));

  if (!safePath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  if (fs.existsSync(safePath) && fs.statSync(safePath).isFile()) {
    const ext = path.extname(safePath).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    const stat = fs.statSync(safePath);
    const rangeHeader = req.headers && req.headers.range ? String(req.headers.range) : '';
    if (rangeHeader && rangeHeader.startsWith('bytes=')) {
      const parts = rangeHeader.replace(/^bytes=/, '').split('-');
      const start = Math.max(0, parseInt(parts[0], 10) || 0);
      const end = parts[1] ? Math.min(stat.size - 1, parseInt(parts[1], 10)) : (stat.size - 1);
      if (start >= stat.size || end < start) {
        res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
        return res.end();
      }
      res.writeHead(206, Object.assign({
        'Content-Type': mime,
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': (end - start) + 1
      }, SECURITY_HEADERS));
      return fs.createReadStream(safePath, { start, end }).pipe(res);
    }
    res.writeHead(200, Object.assign({
      'Content-Type': mime,
      'Accept-Ranges': 'bytes',
      'Content-Length': stat.size
    }, SECURITY_HEADERS));
    fs.createReadStream(safePath).pipe(res);
  } else {
    // Fallback do index.html
    const indexPath = path.join(ROOT_DIR, 'index.html');
    res.writeHead(200, Object.assign({ 'Content-Type': 'text/html; charset=utf-8' }, SECURITY_HEADERS));
    fs.createReadStream(indexPath).pipe(res);
  }
});

server.listen(PORT, () => {
  console.log(`============================================================`);
  console.log(`  SCORE MATCH LIGA — OFICJALNA POLSKA LIGA SCORE! MATCH (WSZYSTKIE SEZONY)`);
  console.log(`  Serwer działa na porcie: ${PORT}`);
  console.log(`  - Link dla Graczy:          http://localhost:${PORT}/index.html`);
  console.log(`  - Link dla Współadminów:    http://localhost:${PORT}/PANEL-ADMINA.html`);
  console.log(`  - Link Master (Szymon):     http://localhost:${PORT}/MASTER-SZYMON-KOMENDA.html`);
  console.log(`============================================================`);
});
