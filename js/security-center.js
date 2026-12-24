/* SMPL – connection details. Only report observed information on this device. */
(() => {
  'use strict';
  const VIRUSTOTAL_URL = '';
  function escHtml(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCurrentHost() {
    var h = (typeof window !== 'undefined' && window.location && window.location.hostname)
      ? String(window.location.hostname).trim()
      : '';
    return h || 'host976694.xce.pl';
  }

  function getExternalCheckHost() {
    var h = getCurrentHost();
    // Dla zewnętrznych skanerów publicznych używamy bieżącego hosta z window.location.hostname
    return h;
  }

  function getVerificationUrls(overrideHost) {
    var host = String(overrideHost || getExternalCheckHost()).trim() || 'host976694.xce.pl';
    var encHost = encodeURIComponent(host);
    var vtUrl = (VIRUSTOTAL_URL && String(VIRUSTOTAL_URL).trim())
      ? String(VIRUSTOTAL_URL).trim()
      : ('https://www.virustotal.com/gui/domain/' + encHost);
    return {
      host: host,
      virusTotal: vtUrl,
      googleSafeBrowsing: 'https://transparencyreport.google.com/safe-browsing/search?url=' + encHost,
      sucuri: 'https://sitecheck.sucuri.net/results/' + encHost,
      sslLabs: 'https://www.ssllabs.com/ssltest/analyze.html?d=' + encHost
    };
  }

  function formatTimeNow() {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return (
      pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) +
      ' • ' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
    );
  }

  function inspectLiveSessionSecurity() {
    var proto = (typeof window !== 'undefined' && window.location && window.location.protocol) ? window.location.protocol : '';
    var isHttps = proto === 'https:';
    // 2. Brak pobierania plików wykonywalnych (.exe / .apk / .msi / .bat)
    var dangerousBins = 0;
    if (typeof document !== 'undefined' && document.querySelectorAll) {
      var links = document.querySelectorAll('a[href], iframe[src]');
      for (var i = 0; i < links.length; i++) {
        var rawUrl = String(links[i].getAttribute('href') || links[i].getAttribute('src') || '').toLowerCase().split('?')[0];
        if (/\.(exe|apk|msi|scr|vbs|cmd)(\b|$)/.test(rawUrl)) {
          dangerousBins += 1;
        }
      }
    }

    // 3. Brak zewnętrznych skryptów reklamowych / śledzących w DOM
    var suspiciousScripts = 0;
    if (typeof document !== 'undefined' && document.scripts) {
      var curOrigin = (window.location && window.location.origin) ? window.location.origin : '';
      for (var s = 0; s < document.scripts.length; s++) {
        var src = String(document.scripts[s].src || '').trim();
        if (!src) continue;
        var sameOrigin = curOrigin && new URL(src, curOrigin).origin === curOrigin;
        var relativeLocal = !/^https?:\/\//i.test(src);
        if (!sameOrigin && !relativeLocal) {
          suspiciousScripts += 1;
        }
      }
    }

    return {
      isHttps: isHttps,
      protocol: proto.replace(':','').toUpperCase(),
      files: dangerousBins, externalScripts: suspiciousScripts,
      checkedAt: formatTimeNow()
    };
  }

  function fetchServerSecurityStatus() {
    if (typeof fetch !== 'function') {
      return Promise.resolve(null);
    }
    var probeUrl = function (u) {
      return fetch(u, { method: 'GET', cache: 'no-store' }).then(function (r) {
        if (!r || !r.ok) return null;
        return r.json().catch(function () { return null; });
      }).catch(function () { return null; });
    };
    return probeUrl('api.php?action=security_status').then(function (data) {
      if (data && data.ok) return data;
      return probeUrl('/api/state?action=security_status');
    });
  }

  const id = 'smpl-connection';
  function runLiveSecurityScan() {
    const dlg = document.getElementById(id);
    if (!dlg) return;
    const info = inspectLiveSessionSecurity();
    const status = dlg.querySelector('[data-status]');
    status.textContent = 'Sprawdzam dostępność serwera…';
    dlg.querySelector('[data-connection]').innerHTML = `<dl>
      <div><dt>Połączenie</dt><dd>${escHtml(info.protocol || '–')}</dd></div>
      <div><dt>Skrypty zewnętrzne</dt><dd>${info.externalScripts}</dd></div>
      <div><dt>Linki do plików wykonywalnych</dt><dd>${info.files}</dd></div>
      <div><dt>Ostatnie sprawdzenie</dt><dd>${escHtml(info.checkedAt)}</dd></div>
      </dl>`;
    if (!/^https?:$/.test(location.protocol)) {
      status.textContent = 'Podgląd lokalny';
      return;
    }
    fetchServerSecurityStatus().then(data=>{
      if (!data?.ok) status.textContent = 'Status serwera jest niedostępny.';
      else status.textContent = 'Serwer odpowiedział.'+
        (data.behindCloudflare || data.edgeWorkerVerified ? ' Serwer zgłasza obsługę przez Cloudflare.' : '');
    });
  }
  async function copySecurityReportForFriends() {
    const field = document.querySelector('#smpl-connection [data-copy-url]');
    if (!field) return;
    try {
      await navigator.clipboard.writeText(field.value);
      field.parentElement.querySelector('[data-feedback]').textContent = 'Skopiowano link do raportu VirusTotal.';
    } catch (_) {
      field.hidden = false; field.focus(); field.select();
      field.parentElement.querySelector('[data-feedback]').textContent = 'Skopiuj zaznaczony adres.';
    }
  }
  function closeSecurityCenter() {
    const dlg = document.getElementById(id);
    if (dlg?.close) dlg.close(); else dlg?.remove();
  }
  function openSecurityCenter() {
    if (document.getElementById(id)) return;
    const urls = getVerificationUrls();
    const dlg = document.createElement('dialog');
    dlg.className = 's90';
    dlg.id = id;
    dlg.setAttribute('aria-labelledby','connection-title');
    dlg.innerHTML = `<section class="s90-panel">
      <div class="s90-top"><h3 id="connection-title">Połączenie z ligą</h3>
        <button class="s90-btn" type="button" data-close autofocus>Zamknij ×</button></div>
      <strong>${escHtml(urls.host)}</strong>
      <div data-connection></div><p data-status role="status"></p>
      <p class="s90-note">Dane dotyczą tej strony w Twojej przeglądarce. Nie stanowią skanu antywirusowego.</p>
      <button type="button" class="s90-btn" data-refresh>Odśwież informacje</button>
      <h3>Raporty zewnętrzne</h3>
      <p>Wybierz serwis, aby sprawdzić domenę w nowej karcie.</p>
      <div class="s90-actions">${[['VirusTotal',urls.virusTotal],['Google Safe Browsing',urls.googleSafeBrowsing],['Sucuri',urls.sucuri],['SSL Labs',urls.sslLabs]].map(
        ([name,url])=>`<a href="${escHtml(url)}" target="_blank" rel="noopener noreferrer" class="s90-btn">${name} ↗</a>`).join('')}</div>
      <button type="button" class="s90-btn s90-hot" data-copy>Kopiuj link do VirusTotal</button>
      <input data-copy-url readonly aria-label="Adres raportu" value="${escHtml(urls.virusTotal)}" hidden>
      <p role="status" data-feedback></p>
      </section>`;
    dlg.querySelector('[data-close]').onclick = closeSecurityCenter;
    dlg.querySelector('[data-refresh]').onclick = runLiveSecurityScan;
    dlg.querySelector('[data-copy]').onclick = copySecurityReportForFriends;
    dlg.addEventListener('close',()=>dlg.remove(),{once:true});
    document.body.append(dlg);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open','');
    runLiveSecurityScan();
  }
  const link = (className,title)=>`<button type="button" class="s90-connection-link ${className}" onclick="window.openSecurityCenter()">${title}</button>`;
  const renderHeaderChipHtml = ()=>link('s90-desktop','Połączenie');
  const renderLoginTrustCapsuleHtml = ()=>link('s90-link-info','Połączenie i raporty domeny ↗');
  const renderPasswordSslHintHtml = ()=> location.protocol==='https:' ? '' : '<p class="s90-warn">Ta strona nie korzysta z HTTPS.</p>';
  const renderRegistrationTrustPanelHtml = renderLoginTrustCapsuleHtml;
  const renderProfileTrustCardHtml = renderLoginTrustCapsuleHtml;
  window.openSecurityCenter = openSecurityCenter;
  window.closeSecurityCenter = closeSecurityCenter;
  window.SMPL_SECURITY = {getVerificationUrls,inspectLiveSessionSecurity,openSecurityCenter,closeSecurityCenter,
    runLiveSecurityScan,copySecurityReportForFriends,renderHeaderChipHtml,renderRegistrationTrustPanelHtml,
    renderPasswordSslHintHtml,renderLoginTrustCapsuleHtml,renderProfileTrustCardHtml};
})();
