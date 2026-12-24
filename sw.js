/**
 * OFICJALNY SERVICE WORKER PORTALU SCORE MATCH LIGA
 * Obsługuje: Instalację na telefonie (PWA), tryb offline oraz powiadomienia Push
 */

const CACHE_NAME = 'smpl-pwa-v91';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './MASTER-SZYMON-KOMENDA.html',
  './PANEL-ADMINA.html',
  './REJESTRACJA.html',
  './manifest.json',
  './manifest.json?v=91',
  './favicon.ico',
  './css/styles.css',
  './css/styles.css?v=91',
  './css/smpl-wow-overhaul.css?v=91',
  './css/security-center.css',
  './css/security-center.css?v=91',
  './css/favicon-16x16.png',
  './css/favicon-32x32.png',
  './css/apple-touch-icon.png',
  './css/icon-192.png',
  './css/icon-512.png',
  './css/icon-maskable-512.png',
  './img/security/smpl-shield-hero.svg',
  './img/security/smpl-cert-emblem.svg',
  './img/security/shield-mini.svg',
  './img/security/lock-ssl.svg',
  './img/security/vendor-cloudflare.svg',
  './img/security/vendor-virustotal.svg',
  './img/security/vendor-google-sb.svg',
  './img/security/vendor-eset.svg',
  './img/security/vendor-bitdefender.svg',
  './img/security/vendor-kaspersky.svg',
  './img/security/vendor-fortinet.svg',
  './img/security/vendor-sophos.svg',
  './img/security/vendor-sucuri.svg',
  './img/security/vendor-qualys-ssl.svg',
  './img/security/vendor-drweb.svg',
  './img/security/vendor-webroot.svg',
  './img/auth-arena-bg.jpg',
  './img/portal-stadium-bg.jpg',
  './img/hero-league-stage-banner.jpg',
  './img/hero-registration-banner.jpg',
  './img/golden-ball-bg.jpg',
  './img/match-arena-banner.jpg',
  './img/hall-of-fame-bg.jpg',
  './img/ut-card-foil-bg.jpg',
  './img/vanessa-ai-emblem.jpg',
  './img/clean-sheets-vault-bg.jpg',
  './img/h2h-rivalry-banner.jpg',
  './img/blacklist-tribunal-bg.jpg',
  './img/chat-locker-banner.jpg',
  './img/master-command-banner.jpg',
  './img/competitions-gala-banner.jpg',
  './img/wow-hero-night.jpg',
  './img/wow-hero-day.jpg',
  './img/wow-stadium-night.jpg',
  './img/wow-stadium-day.jpg',
  './img/wow-auth-tunnel.jpg',
  './img/wow-ut-foil.jpg',
  './img/wow-h2h-clash.jpg',
  './img/wow-gala-stage.jpg',
  './img/wow-vanessa-ai.jpg',
  './img/vip-preview-phone.jpg',
  './img/vip-preview-pc.jpg',
  './img/vip-preview-cert.jpg',
  './img/vip-preview-crest.jpg',
  './img/og-preview-smpl.jpg',
  './img/trophies/ekstraklasa-cup-1x.webp',
  './img/trophies/ekstraklasa-cup.webp',
  './img/trophies/division-gold-1x.webp',
  './img/trophies/division-gold.webp',
  './img/trophies/silver-cup-1x.webp',
  './img/trophies/silver-cup.webp',
  './img/trophies/bronze-cup-1x.webp',
  './img/trophies/bronze-cup.webp',
  './img/trophies/golden-boot-1x.webp',
  './img/trophies/golden-boot.webp',
  './img/trophies/bronze-boot-1x.webp',
  './img/trophies/bronze-boot.webp',
  './img/trophies/golden-gloves-1x.webp',
  './img/trophies/golden-gloves.webp',
  './img/trophies/silver-gloves-1x.webp',
  './img/trophies/silver-gloves.webp',
  './img/trophies/ballon-dor-1x.webp',
  './img/trophies/ballon-dor.webp',
  './img/trophies/invincible-shield-1x.webp',
  './img/trophies/invincible-shield.webp',
  './js/seed-data.js?v=91',
  './js/archive-data.js?v=91',
  './js/crests-and-media.js?v=91',
  './js/security-center.js',
  './js/security-center.js?v=91',
  './js/engine.js?v=91',
  './js/expansion-studio.js?v=91',
  './js/ranks.js',
  './js/ranks.js?v=91',
  './js/api-client.js?v=91',
  './js/ui-views.js?v=91',
  './js/ui-forms-admin.js?v=91',
  './js/notifications.js',
  './js/notifications.js?v=91',
  './js/ai-assistant.js?v=91',
  './js/wow-overhaul.js?v=91',
  './img/arena89.webp',
  './img/ball89.webp',
  './css/portal.css?v=91',
  './js/portal.js?v=91',
  './js/league-stats.js?v=91',
  './js/season.js?v=91',
  './js/desk.js?v=91',
  './css/season.css?v=91',
  './img/magazyn90.webp',
  './img/galeria90.webp',
  './img/elite91.svg',
  './js/elite-alerts.js?v=91',
  './js/elite-stats.js?v=91',
  './js/elite-studio.js?v=91',
  './js/elite.js?v=91',
  './css/elite.css?v=91',
  './js/app.js?v=91'
];

self.addEventListener('install', event => {
  // A missing optional badge or poster must not discard the entire offline app.
  const essential = url => url === './index.html' || /\.(?:js|css)\?v=\d+$/.test(url);
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(ASSETS_TO_CACHE.filter(essential));
    const extra = ASSETS_TO_CACHE.filter(url => !essential(url));
    for (let i = 0; i < extra.length; i += 10) {
      await Promise.allSettled(extra.slice(i, i + 10).map(url => cache.add(url)));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((k) => {
          if (/^smpl-pwa-v\d+$/.test(k) && k !== CACHE_NAME) return caches.delete(k);
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (event.request.url.includes('api.php') || event.request.url.includes('/api/state')) return;
  // Przepuść bezpośrednio żądania Range (206 Partial Content) oraz materiały wideo MP4/WebM
  if (event.request.headers && event.request.headers.get('range')) return;
  if (/\.(mp4|webm|m4v|mov)(\?|$)/i.test(event.request.url) || event.request.url.includes('/media/')) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request.url, { cache: 'no-cache', credentials: 'same-origin' })
        .then((response) => {
          if (!response || response.status === 404 || response.status >= 500) {
            return fetch('/index.html', { cache: 'no-cache', credentials: 'same-origin' })
              .then((fallbackResp) => {
                if (fallbackResp && fallbackResp.ok) {
                  const fbClone = fallbackResp.clone();
                  caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', fbClone));
                  return fallbackResp;
                }
                return caches.match('./index.html').then((c) => c || caches.match('/') || fallbackResp);
              })
              .catch(() => caches.match('./index.html').then((c) => c || caches.match('/')));
          }
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() =>
          caches.match(event.request).then((r) => r || caches.match('./index.html').then((c) => c || caches.match('/')))
        )
    );
    return;
  }
  // Network first, cache fallback
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && event.request.url.startsWith(self.location.origin)) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

if (typeof importScripts === 'function') importScripts('./js/elite-alerts.js?v=91');
let swNotificationsMuted = false;

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SMPL_SET_NOTIF_PREF') {
    swNotificationsMuted = event.data.enabled === false;
  }
});

function resolveSwAssetUrl(relPath) {
  try {
    return new URL(relPath || './index.html', self.location.href).href;
  } catch (e) {
    return relPath || './index.html';
  }
}

// Obsługa Powiadomień Web Push (iOS Safari PWA / Android / Desktop)
self.addEventListener('push', (event) => {
  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = { title: 'Score Match Liga', body: event.data.text() };
    }
  }

  const title = data.title || 'Score Match Liga';
  const extraData = data.data && typeof data.data === 'object' ? data.data : {};
  const targetUrl = resolveSwAssetUrl(data.url || extraData.url || './index.html');
  const targetTab = data.tab || extraData.tab || '';
  const options = {
    body: data.body || 'Nowe wydarzenie w Score Match Liga!',
    icon: resolveSwAssetUrl(data.icon || './css/icon-192.png'),
    badge: resolveSwAssetUrl(data.badge || './css/icon-192.png'),
    vibrate: [200, 100, 200],
    data: Object.assign({}, extraData, { url: targetUrl, tab: targetTab }),
    tag: data.tag || ('smpl-push-' + Date.now()),
    renotify: data.renotify !== false
  };

  event.waitUntil(
    caches
      .open('smpl-prefs-v1')
      .then((cache) => cache.match('./__smpl_notif_pref'))
      .then((resp) => (resp ? resp.text() : 'on'))
      .catch(() => 'on')
      .then(async (pref) => {
        if (!await self.SMPL_ALERTS.pushAllowed(data.eventType || data.tag || targetTab)) return;
        if (swNotificationsMuted || pref === 'off') return;
        const notifyClients = clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
          windowClients.forEach((client) => {
            try {
              client.postMessage({ type: 'SMPL_PUSH_RECEIVED', data: options.data });
            } catch (e) {}
          });
        }).catch(() => {});
        return Promise.all([
          self.registration.showNotification(title, options),
          notifyClients
        ]);
      })
  );
});

// Kliknięcie w powiadomienie na telefonie (iPhone / Android / Desktop)
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const notifData = (event.notification && event.notification.data) || {};
  const targetUrl = resolveSwAssetUrl(notifData.url || './index.html');
  const targetTab = notifData.tab || '';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let client of windowClients) {
        if (client && 'focus' in client) {
          try {
            client.postMessage({ type: 'SMPL_NOTIF_CLICKED', url: targetUrl, tab: targetTab, data: notifData });
          } catch (e) {}
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
