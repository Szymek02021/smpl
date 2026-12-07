/**
 * SCORE MATCH LIGA (OFICJALNA POLSKA LIGA SCORE! MATCH — WSZYSTKIE SEZONY)
 * Moduł Herbów Ligowych (Ekstraklasa, 2. Liga, 3. Liga) oraz Generatorów Graficznych
 * (Realistyczne zrzuty ekranu z gry Score! Match, składy i awatary graczy)
 */

window.SMPL_MEDIA = (function () {
  // 1. HERBY 3 POZIOMÓW ROZGRYWKOWYCH (Ultra-detaliczne wektorowe herby e-sportowe SVG Data URI)
  function createEkstraklasaCrestSVG() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280" width="240" height="280">
      <defs>
        <linearGradient id="ekGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFF3B0"/>
          <stop offset="28%" stop-color="#D4AF37"/>
          <stop offset="55%" stop-color="#AA7C11"/>
          <stop offset="80%" stop-color="#F3E5AB"/>
          <stop offset="100%" stop-color="#8A620A"/>
        </linearGradient>
        <linearGradient id="ekBurgundy" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#9E192A"/>
          <stop offset="50%" stop-color="#6B0F1A"/>
          <stop offset="100%" stop-color="#2D0409"/>
        </linearGradient>
        <radialGradient id="ekGlow" cx="50%" cy="42%" r="50%">
          <stop offset="0%" stop-color="#D4AF37" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#6B0F1A" stop-opacity="0"/>
        </radialGradient>
        <filter id="dropShadowEk" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000000" flood-opacity="0.75"/>
        </filter>
      </defs>
      <!-- Outer Glow -->
      <circle cx="120" cy="135" r="105" fill="url(#ekGlow)"/>
      <!-- 3 Championship Stars -->
      <g fill="url(#ekGold)" filter="url(#dropShadowEk)">
        <polygon points="120,6 125,18 138,18 127,26 131,38 120,30 109,38 113,26 102,18 115,18"/>
        <polygon points="75,18 79,27 89,27 81,33 84,42 75,36 66,42 69,33 61,27 71,27"/>
        <polygon points="165,18 169,27 179,27 171,33 174,42 165,36 156,42 159,33 151,27 161,27"/>
      </g>
      <!-- Royal Crown -->
      <path d="M82,58 L92,38 L120,50 L148,38 L158,58 Z" fill="url(#ekGold)" stroke="#3A2500" stroke-width="1.5"/>
      <!-- Outer Shield Gold Frame -->
      <path d="M36,62 L204,62 L204,148 C204,205 120,248 120,248 C120,248 36,205 36,148 Z" fill="url(#ekGold)" filter="url(#dropShadowEk)"/>
      <!-- Inner Shield Burgundy -->
      <path d="M46,70 L194,70 L194,146 C194,196 120,236 120,236 C120,236 46,196 46,146 Z" fill="url(#ekBurgundy)" stroke="url(#ekGold)" stroke-width="2"/>
      <!-- Diagonal Royal Stripes -->
      <path d="M60,72 L95,72 L52,155 L52,115 Z" fill="#D4AF37" fill-opacity="0.12"/>
      <path d="M125,72 L160,72 L85,205 L65,190 Z" fill="#D4AF37" fill-opacity="0.12"/>
      <!-- Eagle / Trophy Wing Motif -->
      <path d="M62,112 C82,102 102,108 120,122 C138,108 158,102 178,112 C166,132 146,142 120,146 C94,142 74,132 62,112 Z" fill="url(#ekGold)" opacity="0.9"/>
      <!-- Center Football Emblem -->
      <circle cx="120" cy="136" r="28" fill="#1A0508" stroke="url(#ekGold)" stroke-width="3.5"/>
      <polygon points="120,119 131,127 127,140 113,140 109,127" fill="url(#ekGold)"/>
      <circle cx="120" cy="136" r="22" fill="none" stroke="#FFF3B0" stroke-width="1" stroke-dasharray="6 4"/>
      <!-- Typography inside Shield -->
      <text x="120" y="94" text-anchor="middle" fill="#FFF3B0" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="15" letter-spacing="3">SMPL</text>
      <text x="120" y="185" text-anchor="middle" fill="url(#ekGold)" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="16" letter-spacing="1.5">EKSTRAKLASA</text>
      <text x="120" y="203" text-anchor="middle" fill="#FDE68A" font-family="Montserrat, sans-serif" font-weight="700" font-size="9.5" letter-spacing="2">SCORE! MATCH POLSKA</text>
      <!-- Bottom Ribbon -->
      <path d="M44,238 L196,238 L186,264 L54,264 Z" fill="url(#ekGold)" filter="url(#dropShadowEk)"/>
      <path d="M48,241 L192,241 L184,261 L56,261 Z" fill="#4A0810"/>
      <text x="120" y="255" text-anchor="middle" fill="#FFF3B0" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="10.5" letter-spacing="1.8">SCORE MATCH LIGA • ELITA</text>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function createLiga2CrestSVG() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280" width="240" height="280">
      <defs>
        <linearGradient id="l2Silver" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="30%" stop-color="#D8DEE9"/>
          <stop offset="55%" stop-color="#8E9BAE"/>
          <stop offset="80%" stop-color="#ECEFF4"/>
          <stop offset="100%" stop-color="#5E6B7E"/>
        </linearGradient>
        <linearGradient id="l2Navy" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#2563EB"/>
          <stop offset="45%" stop-color="#1E3A8A"/>
          <stop offset="100%" stop-color="#0B1536"/>
        </linearGradient>
        <radialGradient id="l2Glow" cx="50%" cy="42%" r="50%">
          <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#1E3A8A" stop-opacity="0"/>
        </radialGradient>
        <filter id="dropShadowL2" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000000" flood-opacity="0.75"/>
        </filter>
      </defs>
      <circle cx="120" cy="135" r="105" fill="url(#l2Glow)"/>
      <!-- 2 Silver Stars -->
      <g fill="url(#l2Silver)" filter="url(#dropShadowL2)">
        <polygon points="96,14 101,25 113,25 103,32 107,44 96,37 85,44 89,32 79,25 91,25"/>
        <polygon points="144,14 149,25 161,25 151,32 155,44 144,37 133,44 137,32 127,25 139,25"/>
      </g>
      <!-- Top Crest Crown / Chevron -->
      <path d="M78,56 L120,40 L162,56 L152,64 L88,64 Z" fill="url(#l2Silver)"/>
      <!-- Outer Shield Silver Frame -->
      <path d="M36,62 L204,62 L204,148 C204,205 120,248 120,248 C120,248 36,205 36,148 Z" fill="url(#l2Silver)" filter="url(#dropShadowL2)"/>
      <!-- Inner Shield Royal Navy -->
      <path d="M46,70 L194,70 L194,146 C194,196 120,236 120,236 C120,236 46,196 46,146 Z" fill="url(#l2Navy)" stroke="url(#l2Silver)" stroke-width="2"/>
      <!-- Vertical Stadium Stripes -->
      <rect x="78" y="72" width="18" height="130" fill="#60A5FA" fill-opacity="0.1"/>
      <rect x="111" y="72" width="18" height="155" fill="#60A5FA" fill-opacity="0.12"/>
      <rect x="144" y="72" width="18" height="130" fill="#60A5FA" fill-opacity="0.1"/>
      <!-- Dynamic Silver Wings -->
      <path d="M58,118 L95,130 L95,144 L58,134 Z" fill="url(#l2Silver)"/>
      <path d="M182,118 L145,130 L145,144 L182,134 Z" fill="url(#l2Silver)"/>
      <!-- Center Football & L2 Badge -->
      <circle cx="120" cy="135" r="30" fill="#0B1536" stroke="url(#l2Silver)" stroke-width="3.5"/>
      <text x="120" y="145" text-anchor="middle" fill="url(#l2Silver)" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="28">L2</text>
      <!-- Typography -->
      <text x="120" y="94" text-anchor="middle" fill="#FFFFFF" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="15" letter-spacing="3">SMPL</text>
      <text x="120" y="186" text-anchor="middle" fill="url(#l2Silver)" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="18" letter-spacing="2">2. LIGA</text>
      <text x="120" y="204" text-anchor="middle" fill="#93C5FD" font-family="Montserrat, sans-serif" font-weight="700" font-size="9.5" letter-spacing="2">SCORE! MATCH POLSKA</text>
      <!-- Bottom Ribbon -->
      <path d="M44,238 L196,238 L186,264 L54,264 Z" fill="url(#l2Silver)" filter="url(#dropShadowL2)"/>
      <path d="M48,241 L192,241 L184,261 L56,261 Z" fill="#0F2156"/>
      <text x="120" y="255" text-anchor="middle" fill="#E2E8F0" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="10" letter-spacing="1.5">SCORE MATCH LIGA • DYWIZJA II</text>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function createLiga3CrestSVG() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280" width="240" height="280">
      <defs>
        <linearGradient id="l3Bronze" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FBD38D"/>
          <stop offset="30%" stop-color="#CD7F32"/>
          <stop offset="60%" stop-color="#8C4A15"/>
          <stop offset="82%" stop-color="#E6A15C"/>
          <stop offset="100%" stop-color="#5C2D08"/>
        </linearGradient>
        <linearGradient id="l3Iron" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#3F3F46"/>
          <stop offset="50%" stop-color="#27272A"/>
          <stop offset="100%" stop-color="#09090B"/>
        </linearGradient>
        <radialGradient id="l3Glow" cx="50%" cy="42%" r="50%">
          <stop offset="0%" stop-color="#CD7F32" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="#27272A" stop-opacity="0"/>
        </radialGradient>
        <filter id="dropShadowL3" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000000" flood-opacity="0.75"/>
        </filter>
      </defs>
      <circle cx="120" cy="135" r="105" fill="url(#l3Glow)"/>
      <!-- 1 Bronze Star -->
      <g fill="url(#l3Bronze)" filter="url(#dropShadowL3)">
        <polygon points="120,10 126,23 140,23 129,31 133,44 120,36 107,44 111,31 100,23 114,23"/>
      </g>
      <path d="M84,56 L120,43 L156,56 L148,64 L92,64 Z" fill="url(#l3Bronze)"/>
      <!-- Outer Shield Bronze Frame -->
      <path d="M36,62 L204,62 L204,148 C204,205 120,248 120,248 C120,248 36,205 36,148 Z" fill="url(#l3Bronze)" filter="url(#dropShadowL3)"/>
      <!-- Inner Shield Dark Iron -->
      <path d="M46,70 L194,70 L194,146 C194,196 120,236 120,236 C120,236 46,196 46,146 Z" fill="url(#l3Iron)" stroke="url(#l3Bronze)" stroke-width="2"/>
      <!-- Carbon / Iron Hex Pattern Accent -->
      <path d="M48,110 L192,110 L192,160 L48,160 Z" fill="#CD7F32" fill-opacity="0.08"/>
      <path d="M58,118 L95,130 L95,144 L58,134 Z" fill="url(#l3Bronze)"/>
      <path d="M182,118 L145,130 L145,144 L182,134 Z" fill="url(#l3Bronze)"/>
      <!-- Center Badge -->
      <circle cx="120" cy="135" r="30" fill="#18181B" stroke="url(#l3Bronze)" stroke-width="3.5"/>
      <text x="120" y="145" text-anchor="middle" fill="url(#l3Bronze)" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="28">L3</text>
      <!-- Typography -->
      <text x="120" y="94" text-anchor="middle" fill="#FDE68A" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="15" letter-spacing="3">SMPL</text>
      <text x="120" y="186" text-anchor="middle" fill="url(#l3Bronze)" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="18" letter-spacing="2">3. LIGA</text>
      <text x="120" y="204" text-anchor="middle" fill="#D4D4D8" font-family="Montserrat, sans-serif" font-weight="700" font-size="9.5" letter-spacing="2">SCORE! MATCH POLSKA</text>
      <!-- Bottom Ribbon -->
      <path d="M44,238 L196,238 L186,264 L54,264 Z" fill="url(#l3Bronze)" filter="url(#dropShadowL3)"/>
      <path d="M48,241 L192,241 L184,261 L56,261 Z" fill="#18181B"/>
      <text x="120" y="255" text-anchor="middle" fill="#FBD38D" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="10" letter-spacing="1.5">SCORE MATCH LIGA • DYWIZJA III</text>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function createDynamicLeagueCrestSVG(leagueId, shortLabel, primaryColor, secondaryColor) {
    const cleanId = String(leagueId || 'L4').replace(/[^A-Za-z0-9]/g, '').toUpperCase() || 'L4';
    const label = String(shortLabel || cleanId).replace(/[<>&"']/g, '').toUpperCase().slice(0, 14);
    const prim = /^#[0-9A-Fa-f]{3,8}$/.test(String(primaryColor || '')) ? String(primaryColor) : '#10B981';
    const sec = /^#[0-9A-Fa-f]{3,8}$/.test(String(secondaryColor || '')) ? String(secondaryColor) : '#064E3B';
    const gid = 'lgDyn_' + cleanId + '_' + Math.random().toString(36).slice(2, 6);
    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280" width="240" height="280">
      <defs>
        <linearGradient id="${gid}P" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>
          <stop offset="35%" stop-color="${prim}"/>
          <stop offset="100%" stop-color="${sec}"/>
        </linearGradient>
        <linearGradient id="${gid}S" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${sec}"/>
          <stop offset="100%" stop-color="#070A12"/>
        </linearGradient>
        <radialGradient id="${gid}G" cx="50%" cy="42%" r="50%">
          <stop offset="0%" stop-color="${prim}" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="${prim}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="120" cy="135" r="105" fill="url(#${gid}G)"/>
      <path d="M84,56 L120,42 L156,56 L148,64 L92,64 Z" fill="url(#${gid}P)"/>
      <path d="M36,62 L204,62 L204,148 C204,205 120,248 120,248 C120,248 36,205 36,148 Z" fill="url(#${gid}P)"/>
      <path d="M46,70 L194,70 L194,146 C194,196 120,236 120,236 C120,236 46,196 46,146 Z" fill="url(#${gid}S)" stroke="${prim}" stroke-width="2"/>
      <circle cx="120" cy="135" r="30" fill="#0B1120" stroke="${prim}" stroke-width="3.5"/>
      <text x="120" y="145" text-anchor="middle" fill="${prim}" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="26">${cleanId}</text>
      <text x="120" y="94" text-anchor="middle" fill="#E2E8F0" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="15" letter-spacing="3">SMPL</text>
      <text x="120" y="186" text-anchor="middle" fill="${prim}" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="16" letter-spacing="1.5">${label}</text>
      <text x="120" y="204" text-anchor="middle" fill="#CBD5E1" font-family="Montserrat, sans-serif" font-weight="700" font-size="9.5" letter-spacing="2">SCORE! MATCH POLSKA</text>
      <path d="M44,238 L196,238 L186,264 L54,264 Z" fill="${prim}"/>
      <path d="M48,241 L192,241 L184,261 L56,261 Z" fill="#0B1120"/>
      <text x="120" y="255" text-anchor="middle" fill="#FFFFFF" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="10" letter-spacing="1.5">SCORE MATCH LIGA • ${cleanId}</text>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  const DEFAULT_CRESTS = {
    L1: createEkstraklasaCrestSVG(),
    L2: createLiga2CrestSVG(),
    L3: createLiga3CrestSVG()
  };

  function getDefaultCrest(leagueId, leagueObj) {
    const lid = String(leagueId || 'L2').toUpperCase();
    if (DEFAULT_CRESTS[lid]) return DEFAULT_CRESTS[lid];
    const cacheKey = lid + '|' + ((leagueObj && leagueObj.shortName) || '') + '|' + ((leagueObj && leagueObj.primaryColor) || '');
    if (!DEFAULT_CRESTS[cacheKey]) {
      DEFAULT_CRESTS[cacheKey] = createDynamicLeagueCrestSVG(
        lid,
        (leagueObj && leagueObj.shortName) || lid,
        leagueObj && leagueObj.primaryColor,
        leagueObj && leagueObj.secondaryColor
      );
    }
    return DEFAULT_CRESTS[cacheKey];
  }

  // 2. GENERATOR AWATARÓW GRACZY (E-Sportowe portrety / tarcze z inicjałami i barwami)
  const AVATAR_PALETTES = [
    ['#1E3A8A', '#3B82F6', '#93C5FD'],
    ['#6B0F1A', '#E11D48', '#FDA4AF'],
    ['#065F46', '#10B981', '#6EE7B7'],
    ['#581C87', '#9333EA', '#D8B4FE'],
    ['#7C2D12', '#EA580C', '#FDBA74'],
    ['#0F172A', '#0284C7', '#7DD3FC'],
    ['#78350F', '#D97706', '#FDE68A'],
    ['#1F2937', '#6366F1', '#A5B4FC']
  ];

  function generatePlayerAvatar(name, nick, index = 0) {
    const parts = (name || 'Gracz SMPL').trim().split(/\s+/);
    const initials = parts.length >= 2
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : (name || 'SM').substring(0, 2).toUpperCase();
    const pal = AVATAR_PALETTES[Math.abs(index) % AVATAR_PALETTES.length];
    const jerseyNum = ((index * 7 + 9) % 98) + 1;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
      <defs>
        <linearGradient id="bg_${index}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${pal[0]}"/>
          <stop offset="100%" stop-color="#070A12"/>
        </linearGradient>
        <linearGradient id="accent_${index}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${pal[1]}"/>
          <stop offset="100%" stop-color="${pal[2]}"/>
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="58" fill="url(#bg_${index})" stroke="url(#accent_${index})" stroke-width="3.5"/>
      <!-- Jersey Silhouette -->
      <path d="M26,108 C28,84 42,76 60,76 C78,76 92,84 94,108" fill="${pal[1]}" fill-opacity="0.35" stroke="${pal[2]}" stroke-width="1.5"/>
      <!-- Head Silhouette -->
      <circle cx="60" cy="46" r="20" fill="${pal[1]}" fill-opacity="0.25" stroke="${pal[2]}" stroke-width="1.5"/>
      <!-- Initials -->
      <text x="60" y="54" text-anchor="middle" fill="#FFFFFF" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="22" letter-spacing="1">${initials}</text>
      <!-- Mini Jersey Number Tag -->
      <rect x="34" y="84" width="52" height="18" rx="9" fill="#070A12" fill-opacity="0.85" stroke="${pal[2]}" stroke-width="1"/>
      <text x="60" y="96" text-anchor="middle" fill="${pal[2]}" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="10">#${jerseyNum} SMPL</text>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  // 3. GENERATOR REALISTYCZNYCH SCREENÓW MECZOWYCH Z GRY SCORE! MATCH
  function generateMatchScreenshot({
    homeName,
    awayName,
    homeNick,
    awayNick,
    homeScore,
    awayScore,
    round,
    leagueName = '2. LIGA SMPL',
    dateStr = '08.11.2026'
  }) {
    const seed = (homeName.length * 13 + awayName.length * 7 + Number(round || 1)) % 20;
    const homePoss = 44 + (seed % 15);
    const awayPoss = 100 - homePoss;
    const homeShots = Math.max(Number(homeScore) + 1, 3 + (seed % 5));
    const awayShots = Math.max(Number(awayScore) + 1, 2 + ((seed + 3) % 5));
    const homeOnTarget = Math.max(Number(homeScore), Math.min(homeShots, Number(homeScore) + 2));
    const awayOnTarget = Math.max(Number(awayScore), Math.min(awayShots, Number(awayScore) + 1));

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 900" width="540" height="900">
      <defs>
        <linearGradient id="pitchGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#0A192F"/>
          <stop offset="30%" stop-color="#0D3B2E"/>
          <stop offset="70%" stop-color="#07221B"/>
          <stop offset="100%" stop-color="#050811"/>
        </linearGradient>
        <linearGradient id="goldBar" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#D4AF37"/>
          <stop offset="50%" stop-color="#FFF3B0"/>
          <stop offset="100%" stop-color="#AA7C11"/>
        </linearGradient>
      </defs>
      <!-- Background Stadium & Pitch -->
      <rect width="540" height="900" fill="url(#pitchGrad)"/>
      <!-- Stadium Spotlights -->
      <circle cx="90" cy="80" r="140" fill="#60A5FA" fill-opacity="0.15"/>
      <circle cx="450" cy="80" r="140" fill="#D4AF37" fill-opacity="0.15"/>
      <!-- Pitch Lines -->
      <rect x="30" y="180" width="480" height="660" fill="none" stroke="#10B981" stroke-opacity="0.18" stroke-width="2"/>
      <circle cx="270" cy="510" r="85" fill="none" stroke="#10B981" stroke-opacity="0.18" stroke-width="2"/>
      <line x1="30" y1="510" x2="510" y2="510" stroke="#10B981" stroke-opacity="0.18" stroke-width="2"/>

      <!-- Top Game Header -->
      <rect x="20" y="24" width="500" height="66" rx="14" fill="#070A12" fill-opacity="0.9" stroke="#334155" stroke-width="1.5"/>
      <text x="270" y="52" text-anchor="middle" fill="url(#goldBar)" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="18" letter-spacing="3">SCORE! MATCH • KONIEC MECZU</text>
      <text x="270" y="74" text-anchor="middle" fill="#94A3B8" font-family="Montserrat, sans-serif" font-weight="700" font-size="12" letter-spacing="1.5">${leagueName} • KOLEJKA ${round} • ${dateStr}</text>

      <!-- Scoreboard Card -->
      <rect x="24" y="110" width="492" height="210" rx="20" fill="#0D1322" fill-opacity="0.95" stroke="#3B82F6" stroke-opacity="0.5" stroke-width="2"/>
      <rect x="195" y="122" width="150" height="26" rx="13" fill="#1E3A8A"/>
      <text x="270" y="139" text-anchor="middle" fill="#E2E8F0" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="11" letter-spacing="1.5">WYNIK KOŃCOWY</text>

      <!-- Home Player -->
      <circle cx="110" cy="200" r="36" fill="#1E3A8A" stroke="#60A5FA" stroke-width="3"/>
      <text x="110" y="208" text-anchor="middle" fill="#FFFFFF" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="20">DOM</text>
      <text x="110" y="262" text-anchor="middle" fill="#FFFFFF" font-family="Montserrat, sans-serif" font-weight="800" font-size="14">${homeName}</text>
      <text x="110" y="282" text-anchor="middle" fill="#60A5FA" font-family="Montserrat, sans-serif" font-weight="600" font-size="11">@${homeNick || 'Gracz1'}</text>

      <!-- Score Digits -->
      <rect x="195" y="166" width="64" height="74" rx="12" fill="#070A12" stroke="#D4AF37" stroke-width="2"/>
      <text x="227" y="218" text-anchor="middle" fill="#FFFFFF" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="42">${homeScore}</text>
      <text x="270" y="212" text-anchor="middle" fill="#D4AF37" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="28">:</text>
      <rect x="281" y="166" width="64" height="74" rx="12" fill="#070A12" stroke="#D4AF37" stroke-width="2"/>
      <text x="313" y="218" text-anchor="middle" fill="#FFFFFF" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="42">${awayScore}</text>

      <!-- Away Player -->
      <circle cx="430" cy="200" r="36" fill="#6B0F1A" stroke="#F43F5E" stroke-width="3"/>
      <text x="430" y="208" text-anchor="middle" fill="#FFFFFF" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="20">GOŚ</text>
      <text x="430" y="262" text-anchor="middle" fill="#FFFFFF" font-family="Montserrat, sans-serif" font-weight="800" font-size="14">${awayName}</text>
      <text x="430" y="282" text-anchor="middle" fill="#FDA4AF" font-family="Montserrat, sans-serif" font-weight="600" font-size="11">@${awayNick || 'Gracz2'}</text>

      <!-- Match Statistics Panel -->
      <rect x="24" y="344" width="492" height="420" rx="20" fill="#0D1322" fill-opacity="0.92" stroke="#1E293B" stroke-width="2"/>
      <text x="270" y="384" text-anchor="middle" fill="#D4AF37" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="15" letter-spacing="2">STATYSTYKI MECZOWE SCORE! MATCH</text>

      <!-- Stat 1: Possession -->
      <text x="60" y="430" fill="#60A5FA" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="16">${homePoss}%</text>
      <text x="270" y="430" text-anchor="middle" fill="#CBD5E1" font-family="Montserrat, sans-serif" font-weight="700" font-size="13">POSIADANIE PIŁKI</text>
      <text x="480" y="430" text-anchor="end" fill="#F43F5E" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="16">${awayPoss}%</text>
      <rect x="60" y="442" width="420" height="10" rx="5" fill="#1E293B"/>
      <rect x="60" y="442" width="${Math.round(4.2 * homePoss)}" height="10" rx="5" fill="#3B82F6"/>

      <!-- Stat 2: Shots -->
      <text x="60" y="495" fill="#60A5FA" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="16">${homeShots}</text>
      <text x="270" y="495" text-anchor="middle" fill="#CBD5E1" font-family="Montserrat, sans-serif" font-weight="700" font-size="13">STRZAŁY OGÓŁEM</text>
      <text x="480" y="495" text-anchor="end" fill="#F43F5E" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="16">${awayShots}</text>
      <rect x="60" y="507" width="420" height="10" rx="5" fill="#1E293B"/>
      <rect x="60" y="507" width="${Math.round(420 * (homeShots / (homeShots + awayShots)))}" height="10" rx="5" fill="#3B82F6"/>

      <!-- Stat 3: Shots on Target -->
      <text x="60" y="560" fill="#60A5FA" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="16">${homeOnTarget}</text>
      <text x="270" y="560" text-anchor="middle" fill="#CBD5E1" font-family="Montserrat, sans-serif" font-weight="700" font-size="13">STRZAŁY CELNE</text>
      <text x="480" y="560" text-anchor="end" fill="#F43F5E" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="16">${awayOnTarget}</text>
      <rect x="60" y="572" width="420" height="10" rx="5" fill="#1E293B"/>
      <rect x="60" y="572" width="${Math.round(420 * (homeOnTarget / Math.max(1, homeOnTarget + awayOnTarget)))}" height="10" rx="5" fill="#10B981"/>

      <!-- Stat 4: Pass Accuracy -->
      <text x="60" y="625" fill="#60A5FA" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="16">88%</text>
      <text x="270" y="625" text-anchor="middle" fill="#CBD5E1" font-family="Montserrat, sans-serif" font-weight="700" font-size="13">CELNOŚĆ PODAŃ</text>
      <text x="480" y="625" text-anchor="end" fill="#F43F5E" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="16">84%</text>
      <rect x="60" y="637" width="420" height="10" rx="5" fill="#1E293B"/>
      <rect x="60" y="637" width="218" height="10" rx="5" fill="#D4AF37"/>

      <!-- Clean Sheet Badge if applicable -->
      <rect x="60" y="675" width="420" height="58" rx="12" fill="#070A12" stroke="#334155" stroke-width="1"/>
      <text x="270" y="700" text-anchor="middle" fill="#10B981" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="12" letter-spacing="1">
        ${Number(homeScore) === 0 || Number(awayScore) === 0 ? '🧤 ZAREJESTROWANO CZYSTE KONTO (ŻELAZNA KURTYNA +1)' : '⚽ MECZ ZWERYFIKOWANY SYSTEMEM SCORE MATCH LIGA'}
      </text>
      <text x="270" y="720" text-anchor="middle" fill="#64748B" font-family="Montserrat, sans-serif" font-weight="600" font-size="11">ID Weryfikacji: SML-R${round}-${Math.abs(seed * 97 + 1042)}</text>

      <!-- Footer Stamp -->
      <rect x="24" y="786" width="492" height="80" rx="16" fill="#070A12" fill-opacity="0.9" stroke="#D4AF37" stroke-opacity="0.4" stroke-width="1.5"/>
      <text x="270" y="820" text-anchor="middle" fill="#E2E8F0" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="13" letter-spacing="2">OFICJALNY DOWÓD MECZOWY • SCORE MATCH LIGA</text>
      <text x="270" y="844" text-anchor="middle" fill="#94A3B8" font-family="Montserrat, sans-serif" font-weight="600" font-size="11">Zrzut ekranu z gry Score! Match przesłany przez panel gracza</text>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  // 4. GENERATOR ZRZUTU EKRANU PROFILU I SKŁADU GRACZA (DO WERYFIKACJI REKRUTACYJNEJ)
  function generateSquadScreenshot({
    playerName,
    nick,
    formation = '4-3-3',
    stars = 'Arena 10 • Infinity',
    gamesPlayed = 4820,
    winRate = '64.8%'
  }) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 900" width="540" height="900">
      <defs>
        <linearGradient id="squadPitch" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#071120"/>
          <stop offset="35%" stop-color="#0A3622"/>
          <stop offset="85%" stop-color="#072819"/>
          <stop offset="100%" stop-color="#050811"/>
        </linearGradient>
      </defs>
      <rect width="540" height="900" fill="url(#squadPitch)"/>
      <!-- Header Profile Card -->
      <rect x="20" y="20" width="500" height="165" rx="18" fill="#0D1322" stroke="#D4AF37" stroke-width="2"/>
      <circle cx="80" cy="85" r="38" fill="#1E3A8A" stroke="#D4AF37" stroke-width="3"/>
      <text x="80" y="92" text-anchor="middle" fill="#FFF" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="18">MAX</text>
      <text x="140" y="62" fill="#D4AF37" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="13" letter-spacing="2">PROFIL GRACZA SCORE! MATCH</text>
      <text x="140" y="90" fill="#FFFFFF" font-family="Montserrat, sans-serif" font-weight="900" font-size="20">${playerName}</text>
      <text x="140" y="112" fill="#60A5FA" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="700" font-size="13">NICK: ${nick} • ${stars}</text>

      <!-- Mini Profile Stats -->
      <rect x="40" y="132" width="140" height="38" rx="8" fill="#070A12" stroke="#334155"/>
      <text x="110" y="156" text-anchor="middle" fill="#E2E8F0" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="700" font-size="11">MECZE: ${gamesPlayed}</text>
      <rect x="200" y="132" width="140" height="38" rx="8" fill="#070A12" stroke="#334155"/>
      <text x="270" y="156" text-anchor="middle" fill="#10B981" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="700" font-size="11">WYGRANE: ${winRate}</text>
      <rect x="360" y="132" width="140" height="38" rx="8" fill="#070A12" stroke="#334155"/>
      <text x="430" y="156" text-anchor="middle" fill="#FBBF24" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="700" font-size="11">TAKTYKA: ${formation}</text>

      <!-- Tactical Pitch Box -->
      <rect x="30" y="205" width="480" height="585" rx="16" fill="#0B3B24" fill-opacity="0.7" stroke="#10B981" stroke-opacity="0.4" stroke-width="2"/>
      <line x1="30" y1="497" x2="510" y2="497" stroke="#10B981" stroke-opacity="0.3" stroke-width="2"/>
      <circle cx="270" cy="497" r="65" fill="none" stroke="#10B981" stroke-opacity="0.3" stroke-width="2"/>
      <rect x="145" y="205" width="250" height="85" fill="none" stroke="#10B981" stroke-opacity="0.3" stroke-width="2"/>
      <rect x="145" y="705" width="250" height="85" fill="none" stroke="#10B981" stroke-opacity="0.3" stroke-width="2"/>

      <!-- Forwards (3) -->
      <g font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="11" text-anchor="middle">
        <circle cx="120" cy="290" r="26" fill="#6B0F1A" stroke="#D4AF37" stroke-width="2.5"/>
        <text x="120" y="294" fill="#FFF">JET 10</text>
        <text x="120" y="332" fill="#FDE68A">★ MAX</text>

        <circle cx="270" cy="260" r="28" fill="#D4AF37" stroke="#FFF" stroke-width="3"/>
        <text x="270" y="264" fill="#070A12">KAPITAN</text>
        <text x="270" y="304" fill="#FFF">HAMMER 10 (C)</text>

        <circle cx="420" cy="290" r="26" fill="#6B0F1A" stroke="#D4AF37" stroke-width="2.5"/>
        <text x="420" y="294" fill="#FFF">POACHER</text>
        <text x="420" y="332" fill="#FDE68A">★ LVL 10</text>

        <!-- Midfielders (3) -->
        <circle cx="135" cy="455" r="25" fill="#1E3A8A" stroke="#60A5FA" stroke-width="2.5"/>
        <text x="135" y="459" fill="#FFF">GUARD 10</text>

        <circle cx="270" cy="485" r="25" fill="#1E3A8A" stroke="#60A5FA" stroke-width="2.5"/>
        <text x="270" y="489" fill="#FFF">COMMAND</text>

        <circle cx="405" cy="455" r="25" fill="#1E3A8A" stroke="#60A5FA" stroke-width="2.5"/>
        <text x="405" y="459" fill="#FFF">PRODUCER</text>

        <!-- Defenders (4) -->
        <circle cx="85" cy="615" r="24" fill="#0F172A" stroke="#38BDF8" stroke-width="2"/>
        <text x="85" y="619" fill="#FFF">EXPLORER</text>

        <circle cx="205" cy="630" r="24" fill="#0F172A" stroke="#38BDF8" stroke-width="2"/>
        <text x="205" y="634" fill="#FFF">VOYAGER</text>

        <circle cx="335" cy="630" r="24" fill="#0F172A" stroke="#38BDF8" stroke-width="2"/>
        <text x="335" y="634" fill="#FFF">RAIDER 10</text>

        <circle cx="455" cy="615" r="24" fill="#0F172A" stroke="#38BDF8" stroke-width="2"/>
        <text x="455" y="619" fill="#FFF">INTRUDER</text>

        <!-- Goalkeeper (1) -->
        <circle cx="270" cy="735" r="25" fill="#065F46" stroke="#34D399" stroke-width="2.5"/>
        <text x="270" y="739" fill="#FFF">STOPPER 10</text>
      </g>

      <!-- Footer Verification -->
      <rect x="30" y="810" width="480" height="65" rx="14" fill="#0D1322" stroke="#334155" stroke-width="1.5"/>
      <text x="270" y="838" text-anchor="middle" fill="#D4AF37" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="13" letter-spacing="1.5">WERYFIKACJA SKŁADU • SCORE MATCH LIGA</text>
      <text x="270" y="858" text-anchor="middle" fill="#94A3B8" font-family="Montserrat, sans-serif" font-weight="600" font-size="11">Zgłoszenie kandydata: ${playerName} (${nick})</text>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  const BANNER_ASSETS = {
    authArena: './img/auth-arena-bg.jpg',
    portalStadium: './img/portal-stadium-bg.jpg',
    heroRegistration: './img/hero-registration-banner.jpg',
    goldenBall: './img/golden-ball-bg.jpg',
    matchArena: './img/match-arena-banner.jpg',
    hallOfFame: './img/hall-of-fame-bg.jpg',
    utCardFoil: './img/ut-card-foil-bg.jpg',
    vanessaAvatar: './img/vanessa-ai-emblem.jpg'
  };

  function getBannerAsset(key) {
    return BANNER_ASSETS[key] || BANNER_ASSETS.portalStadium;
  }

  function escapeSvgText(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const CLAN_EMBLEM_CACHE = {};
  function createClanEmblemSVG(clanName, clanTag, primaryColor, secondaryColor) {
    const cleanName = String(clanName || 'Klan SMPL').trim();
    const fallbackTag = cleanName
      .replace(/[^A-Za-z0-9ĄĆĘŁŃÓŚŹŻąćęłńóśźż ]/g, '')
      .trim()
      .slice(0, 4)
      .toUpperCase() || 'SMPL';
    const tag = String(clanTag || fallbackTag).trim().toUpperCase().slice(0, 6);
    const prim = /^#[0-9A-Fa-f]{6}$/.test(String(primaryColor || '')) ? String(primaryColor) : '#10B981';
    const sec = /^#[0-9A-Fa-f]{6}$/.test(String(secondaryColor || '')) ? String(secondaryColor) : '#064E3B';
    const key = cleanName + '|' + tag + '|' + prim + '|' + sec;
    if (CLAN_EMBLEM_CACHE[key]) return CLAN_EMBLEM_CACHE[key];

    const gid = 'cl_' + Math.abs(tag.split('').reduce(function (acc, c) { return ((acc << 5) - acc + c.charCodeAt(0)) | 0; }, 17)).toString(36);
    const shortTitle = cleanName.length > 14 ? cleanName.slice(0, 12) + '..' : cleanName;
    const tagFontSize = tag.length >= 5 ? 18 : 22;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 200" width="180" height="200">
      <defs>
        <linearGradient id="${gid}_rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="28%" stop-color="${prim}"/>
          <stop offset="68%" stop-color="#D4AF37"/>
          <stop offset="100%" stop-color="${prim}"/>
        </linearGradient>
        <linearGradient id="${gid}_bg" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${prim}" stop-opacity="0.92"/>
          <stop offset="48%" stop-color="${sec}"/>
          <stop offset="100%" stop-color="#070A12"/>
        </linearGradient>
        <radialGradient id="${gid}_glow" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stop-color="${prim}" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#070A12" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="90" cy="98" r="80" fill="url(#${gid}_glow)"/>
      <polygon points="90,8 94,18 105,18 96,24 99,34 90,28 81,34 84,24 75,18 86,18" fill="#FDE68A"/>
      <path d="M26,38 L154,38 L154,106 C154,152 90,186 90,186 C90,186 26,152 26,106 Z" fill="url(#${gid}_rim)"/>
      <path d="M33,45 L147,45 L147,104 C147,145 90,176 90,176 C90,176 33,145 33,104 Z" fill="url(#${gid}_bg)" stroke="#FFFFFF" stroke-opacity="0.25" stroke-width="1.5"/>
      <path d="M40,46 L72,46 L40,118 Z" fill="#FFFFFF" fill-opacity="0.1"/>
      <circle cx="90" cy="95" r="32" fill="#070A12" fill-opacity="0.72" stroke="url(#${gid}_rim)" stroke-width="2.5"/>
      <polygon points="90,71 102,80 98,95 82,95 78,80" fill="${prim}" fill-opacity="0.28"/>
      <text x="90" y="102" text-anchor="middle" fill="#FFFFFF" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="900" font-size="${tagFontSize}" letter-spacing="1">${escapeSvgText(tag)}</text>
      <text x="90" y="62" text-anchor="middle" fill="#FDE68A" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="9" letter-spacing="1.5">KLAN SMPL</text>
      <path d="M24,142 L156,142 L148,166 L32,166 Z" fill="url(#${gid}_rim)"/>
      <path d="M28,145 L152,145 L146,163 L34,163 Z" fill="#070A12"/>
      <text x="90" y="158" text-anchor="middle" fill="#FFFFFF" font-family="'Exo 2', 'Space Grotesk', sans-serif" font-weight="800" font-size="9.5" letter-spacing="0.8">${escapeSvgText(shortTitle.toUpperCase())}</text>
    </svg>`;
    CLAN_EMBLEM_CACHE[key] = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    return CLAN_EMBLEM_CACHE[key];
  }

  // =========================================================================
  // 5. SILNIK WIZUALNY TROFEÓW 3D STUDIO & SPRITE WEKTOROWYCH MEDALI (v84)
  // =========================================================================
  const TROPHY_3D_TYPES = {
    'ekstraklasa-cup': {
      slug: 'ekstraklasa-cup',
      badgeLabel: 'MISTRZ POLSKI',
      tierTheme: 'mythic-gold',
      prestigeOrder: 1
    },
    'ballon-dor': {
      slug: 'ballon-dor',
      badgeLabel: 'ZŁOTA PIŁKA • LEGENDA',
      tierTheme: 'mythic-gold',
      prestigeOrder: 2
    },
    'golden-boot': {
      slug: 'golden-boot',
      badgeLabel: 'ZŁOTY BUT SMPL',
      tierTheme: 'striker-gold',
      prestigeOrder: 3
    },
    'golden-gloves': {
      slug: 'golden-gloves',
      badgeLabel: 'ZŁOTA KURTYNA',
      tierTheme: 'emerald-gold',
      prestigeOrder: 4
    },
    'division-gold': {
      slug: 'division-gold',
      badgeLabel: 'MISTRZ DYWIZJI',
      tierTheme: 'promo-gold',
      prestigeOrder: 5
    },
    'invincible-shield': {
      slug: 'invincible-shield',
      badgeLabel: 'TARCZA CHWAŁY',
      tierTheme: 'amber-shield',
      prestigeOrder: 6
    },
    'silver-cup': {
      slug: 'silver-cup',
      badgeLabel: 'WICEMISTRZ',
      tierTheme: 'ice-silver',
      prestigeOrder: 7
    },
    'bronze-boot': {
      slug: 'bronze-boot',
      badgeLabel: 'BUT STRZELECKI',
      tierTheme: 'rose-bronze',
      prestigeOrder: 8
    },
    'silver-gloves': {
      slug: 'silver-gloves',
      badgeLabel: 'SREBRNE RĘKAWICE',
      tierTheme: 'ice-silver',
      prestigeOrder: 9
    },
    'bronze-cup': {
      slug: 'bronze-cup',
      badgeLabel: 'PODIUM #3',
      tierTheme: 'rose-bronze',
      prestigeOrder: 10
    }
  };

  function foldTrophyStr(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/ł/g, 'l')
      .replace(/ą/g, 'a')
      .replace(/ć/g, 'c')
      .replace(/ę/g, 'e')
      .replace(/ń/g, 'n')
      .replace(/ó/g, 'o')
      .replace(/ś/g, 's')
      .replace(/[źż]/g, 'z');
  }

  function resolveTrophyVisual(trophy) {
    const t = trophy || {};
    const idRaw = String(t.id || '').toLowerCase();
    const titleFold = foldTrophyStr(t.title || '');
    const rarity = String(t.rarity || '').toUpperCase();
    let key = 'ekstraklasa-cup';

    if (
      idRaw.indexOf('brazowy_but') !== -1 ||
      idRaw.indexOf('bronze_boot') !== -1 ||
      idRaw.indexOf('silver_boot') !== -1 ||
      titleFold.indexOf('brazowy but') !== -1 ||
      titleFold.indexOf('srebrny but') !== -1
    ) {
      key = 'bronze-boot';
    } else if (
      idRaw.indexOf('golden_boot') !== -1 ||
      idRaw.indexOf('zloty_but') !== -1 ||
      titleFold.indexOf('zloty but') !== -1 ||
      titleFold.indexOf('krol strzelcow') !== -1 ||
      titleFold.indexOf('rekord strzelecki') !== -1
    ) {
      key = 'golden-boot';
    } else if (
      idRaw.indexOf('silver_gloves') !== -1 ||
      idRaw.indexOf('bronze_gloves') !== -1 ||
      titleFold.indexOf('srebrne rekawice') !== -1 ||
      titleFold.indexOf('brazowe rekawice') !== -1
    ) {
      key = 'silver-gloves';
    } else if (
      idRaw.indexOf('iron_curtain') !== -1 ||
      idRaw.indexOf('golden_gloves') !== -1 ||
      idRaw.indexOf('clean_sheet') !== -1 ||
      titleFold.indexOf('zlote rekawice') !== -1 ||
      titleFold.indexOf('zlota kurtyna') !== -1 ||
      titleFold.indexOf('zelazna kurtyna') !== -1 ||
      titleFold.indexOf('rekord czystych kont') !== -1
    ) {
      key = 'golden-gloves';
    } else if (
      idRaw.indexOf('golden_ball') !== -1 ||
      idRaw.indexOf('top15_') !== -1 ||
      idRaw.indexOf('ballon') !== -1 ||
      titleFold.indexOf('zlota pilka') !== -1 ||
      titleFold.indexOf('legenda top') !== -1 ||
      titleFold.indexOf('puskas') !== -1 ||
      titleFold.indexOf('mvp') !== -1
    ) {
      key = 'ballon-dor';
    } else if (
      idRaw.indexOf('unbeaten') !== -1 ||
      idRaw.indexOf('invincible') !== -1 ||
      idRaw.indexOf('best_defense') !== -1 ||
      idRaw.indexOf('cup') !== -1 ||
      idRaw.indexOf('fair_play') !== -1 ||
      titleFold.indexOf('niepokonan') !== -1 ||
      titleFold.indexOf('invincible') !== -1 ||
      titleFold.indexOf('najlepsza defensywa') !== -1 ||
      titleFold.indexOf('seria') !== -1 ||
      titleFold.indexOf('puchar ligi') !== -1 ||
      titleFold.indexOf('superpuchar') !== -1 ||
      titleFold.indexOf('fair play') !== -1
    ) {
      key = 'invincible-shield';
    } else if (
      /_l1_2\b/.test(idRaw) ||
      /_l[2-9]_2\b/.test(idRaw) ||
      titleFold.indexOf('wicemistrz') !== -1 ||
      titleFold.indexOf('2. miejsce') !== -1 ||
      titleFold.indexOf('srebrny medal') !== -1
    ) {
      key = 'silver-cup';
    } else if (
      /_l1_3\b/.test(idRaw) ||
      /_l[2-9]_3\b/.test(idRaw) ||
      titleFold.indexOf('3. miejsce') !== -1 ||
      titleFold.indexOf('brazowy medal') !== -1 ||
      titleFold.indexOf('ii wicemistrz') !== -1
    ) {
      key = 'bronze-cup';
    } else if (
      /_l[2-9]_1\b/.test(idRaw) ||
      /mistrz\s+[2-9]\.\s*ligi/.test(titleFold) ||
      (titleFold.indexOf('awans') !== -1 && titleFold.indexOf('mistrz') !== -1)
    ) {
      key = 'division-gold';
    } else if (
      /_l1_1\b/.test(idRaw) ||
      titleFold.indexOf('mistrz ekstraklasy') !== -1 ||
      titleFold.indexOf('mistrz polski') !== -1
    ) {
      key = 'ekstraklasa-cup';
    } else if (rarity === 'SILVER') {
      key = 'silver-cup';
    } else if (rarity === 'BRONZE') {
      key = 'bronze-cup';
    }

    const base = TROPHY_3D_TYPES[key] || TROPHY_3D_TYPES['ekstraklasa-cup'];
    let badgeLabel = base.badgeLabel;
    if (key === 'silver-cup' && titleFold.indexOf('ekstraklas') !== -1) {
      badgeLabel = 'WICEMISTRZ POLSKI';
    } else if (key === 'bronze-cup' && titleFold.indexOf('ekstraklas') !== -1) {
      badgeLabel = 'BRĄZ EKSTRAKLASY';
    } else if (key === 'division-gold') {
      const mDiv = titleFold.match(/([2-9])\.\s*ligi/);
      if (mDiv) badgeLabel = 'MISTRZ ' + mDiv[1] + '. LIGI';
    } else if (key === 'ballon-dor' && titleFold.indexOf('legenda top') !== -1) {
      badgeLabel = 'LEGENDA ALL-TIME';
    } else if (key === 'invincible-shield' && titleFold.indexOf('defensyw') !== -1) {
      badgeLabel = 'MUR DEFENSYWY';
    } else if (key === 'invincible-shield' && titleFold.indexOf('niepokonan') !== -1) {
      badgeLabel = 'INVINCIBLE';
    }

    return {
      slug: base.slug,
      badgeLabel: badgeLabel,
      tierTheme: base.tierTheme,
      prestigeOrder: base.prestigeOrder,
      webp1x: 'img/trophies/' + base.slug + '-1x.webp',
      webp2x: 'img/trophies/' + base.slug + '.webp',
      jpg2x: 'img/trophies/' + base.slug + '.jpg'
    };
  }

  let _svgSpriteInjected = false;
  function getTrophySvgSpriteMarkup() {
    return `<svg id="smpl-trophy-svg-sprite" xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none">
      <defs>
        <linearGradient id="smplGradGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFF9C4"/>
          <stop offset="32%" stop-color="#FACC15"/>
          <stop offset="68%" stop-color="#D97706"/>
          <stop offset="100%" stop-color="#FEF08A"/>
        </linearGradient>
        <linearGradient id="smplGradSilver" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="38%" stop-color="#CBD5E1"/>
          <stop offset="72%" stop-color="#64748B"/>
          <stop offset="100%" stop-color="#F1F5F9"/>
        </linearGradient>
        <linearGradient id="smplGradBronze" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FED7AA"/>
          <stop offset="38%" stop-color="#EA580C"/>
          <stop offset="72%" stop-color="#7C2D12"/>
          <stop offset="100%" stop-color="#FDBA74"/>
        </linearGradient>
        <linearGradient id="smplGradEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#A7F3D0"/>
          <stop offset="45%" stop-color="#10B981"/>
          <stop offset="100%" stop-color="#065F46"/>
        </linearGradient>
        <linearGradient id="smplGradPlatinum" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ECFEFF"/>
          <stop offset="35%" stop-color="#2DD4BF"/>
          <stop offset="70%" stop-color="#0F766E"/>
          <stop offset="100%" stop-color="#99F6E4"/>
        </linearGradient>
        <linearGradient id="smplGradDiamond" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="32%" stop-color="#7DD3FC"/>
          <stop offset="68%" stop-color="#0284C7"/>
          <stop offset="100%" stop-color="#E0F2FE"/>
        </linearGradient>
        <linearGradient id="smplGradRuby" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FDE68A"/>
          <stop offset="38%" stop-color="#F97316"/>
          <stop offset="75%" stop-color="#BE123C"/>
          <stop offset="100%" stop-color="#FDA4AF"/>
        </linearGradient>
        <linearGradient id="smplGradMythic" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FEF08A"/>
          <stop offset="32%" stop-color="#E879F9"/>
          <stop offset="68%" stop-color="#7E22CE"/>
          <stop offset="100%" stop-color="#FACC15"/>
        </linearGradient>
        <linearGradient id="smplGradCyber" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#E0F2FE"/>
          <stop offset="45%" stop-color="#38BDF8"/>
          <stop offset="100%" stop-color="#1D4ED8"/>
        </linearGradient>
        <linearGradient id="smplGradObsidian" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1E293B"/>
          <stop offset="55%" stop-color="#0B1120"/>
          <stop offset="100%" stop-color="#020617"/>
        </linearGradient>
      </defs>

      <!-- Puchary wektorowe (mini-medale) -->
      <symbol id="smpl-ico-gold-cup" viewBox="0 0 24 24">
        <path d="M8 2.2l2 2.1L12 1.8l2 2.5 2-2.1-.7 3.1H8.7L8 2.2z" fill="url(#smplGradGold)"/>
        <path d="M6 6.2h12v3.6c0 3.5-2.4 6.3-5.2 6.9v2.1h3.2v2.2H8v-2.2h3.2v-2.1C8.4 16.1 6 13.3 6 9.8V6.2z" fill="url(#smplGradGold)"/>
        <path d="M6 7.4H3.8c0 2.8 1.3 4.8 3.3 5.4l.5-1.6c-1.1-.4-1.8-1.4-1.8-3.8H6V7.4zm12 0h2.2c0 2.4-.7 3.4-1.8 3.8l.5 1.6c2-.6 3.3-2.6 3.3-5.4H18V7.4z" fill="url(#smplGradGold)"/>
        <rect x="7" y="21" width="10" height="1.8" rx="0.9" fill="#78350F"/>
      </symbol>
      <symbol id="smpl-ico-silver-cup" viewBox="0 0 24 24">
        <path d="M6.5 4.5h11v4.4c0 3.4-2.2 6.1-4.8 6.7v2.4h3v2.1H8.3V18h3v-2.4c-2.6-.6-4.8-3.3-4.8-6.7V4.5z" fill="url(#smplGradSilver)"/>
        <path d="M6.5 6H4.2c0 2.7 1.2 4.6 3.1 5.2l.4-1.5C6.7 9.3 6 8.3 6 6h.5zm11 0h2.3c0 2.3-.7 3.3-1.7 3.7l.4 1.5c1.9-.6 3.1-2.5 3.1-5.2H17.5z" fill="url(#smplGradSilver)"/>
        <rect x="7.5" y="20.4" width="9" height="1.8" rx="0.9" fill="#334155"/>
      </symbol>
      <symbol id="smpl-ico-bronze-cup" viewBox="0 0 24 24">
        <path d="M6.8 5h10.4v4.1c0 3.3-2.1 5.9-4.5 6.5v2.4h2.8v2H8.5v-2h2.8v-2.4C8.9 15 6.8 12.4 6.8 9.1V5z" fill="url(#smplGradBronze)"/>
        <path d="M6.8 6.4H4.6c0 2.5 1.1 4.3 2.9 4.9l.4-1.5c-.9-.4-1.5-1.3-1.5-3.4h.4zm10.4 0h2.2c0 2.1-.6 3-1.5 3.4l.4 1.5c1.8-.6 2.9-2.4 2.9-4.9h-4z" fill="url(#smplGradBronze)"/>
        <rect x="7.8" y="20.3" width="8.4" height="1.7" rx="0.85" fill="#431407"/>
      </symbol>
      <symbol id="smpl-ico-golden-boot" viewBox="0 0 24 24">
        <path d="M8.5 4.5l3.2 1.2 1.8 4.4c1.6 1.5 4.2 2.6 7 3.1.8.2 1.5.9 1.5 1.8v2H3v-3.5c0-2.1 1.1-4.1 2.5-6.2L8.5 4.5z" fill="url(#smplGradGold)"/>
        <rect x="3" y="17.4" width="19" height="1.8" rx="0.8" fill="#B45309"/>
        <circle cx="6" cy="20.5" r="1.1" fill="#FDE047"/>
        <circle cx="10" cy="20.5" r="1.1" fill="#FDE047"/>
        <circle cx="15.5" cy="20.5" r="1.1" fill="#FDE047"/>
        <circle cx="19.5" cy="20.5" r="1.1" fill="#FDE047"/>
      </symbol>
      <symbol id="smpl-ico-gloves" viewBox="0 0 24 24">
        <circle cx="12" cy="9.5" r="4.6" fill="url(#smplGradEmerald)"/>
        <path d="M4.2 10.5c0-2.5 1.3-4.6 2.8-5.3.7-.3 1.4.2 1.4 1v4.8l1.2-.8c.6-.4 1.4 0 1.4.8v4.2L9.2 18H5.4L4.2 14.5v-4zm15.6 0c0-2.5-1.3-4.6-2.8-5.3-.7-.3-1.4.2-1.4 1v4.8l-1.2-.8c-.6-.4-1.4 0-1.4.8v4.2L14.8 18h3.8l1.2-3.5v-4z" fill="url(#smplGradGold)"/>
        <rect x="5" y="18.6" width="14" height="2" rx="1" fill="#065F46"/>
      </symbol>

      <!-- 5 JUBILERSKICH ODZNAK LIQUID GLASS (32x32) -->
      <symbol id="smpl-rk-glass-legend" viewBox="0 0 32 32">
        <path d="M16 2.2L27.5 6.8v9.4c0 7.2-5.1 12.1-11.5 14.4C9.6 28.3 4.5 23.4 4.5 16.2V6.8L16 2.2z" fill="url(#smplGradObsidian)" stroke="url(#smplGradGold)" stroke-width="2.2"/>
        <path d="M9.2 13.5l1.6-5.2 5.2 3.3 5.2-3.3 1.6 5.2H9.2z" fill="url(#smplGradGold)"/>
        <polygon points="16,15.2 20.6,19.8 16,25.2 11.4,19.8" fill="url(#smplGradGold)"/>
        <polygon points="16,16.8 18.8,19.8 16,23.2 13.2,19.8" fill="#FFFBEB"/>
        <circle cx="10.8" cy="6.6" r="1.15" fill="#FEF08A"/>
        <circle cx="16" cy="5.2" r="1.35" fill="#FEF08A"/>
        <circle cx="21.2" cy="6.6" r="1.15" fill="#FEF08A"/>
      </symbol>
      <symbol id="smpl-rk-glass-elite" viewBox="0 0 32 32">
        <path d="M16 2.4L27.2 7v9.2c0 7.1-4.9 11.9-11.2 14.2C9.7 28.1 4.8 23.3 4.8 16.2V7L16 2.4z" fill="url(#smplGradObsidian)" stroke="url(#smplGradRuby)" stroke-width="2.2"/>
        <circle cx="16" cy="16.2" r="6.8" fill="none" stroke="url(#smplGradGold)" stroke-width="1.9"/>
        <circle cx="16" cy="16.2" r="2.6" fill="url(#smplGradRuby)"/>
        <path d="M16 6.8v3.4M16 22.2v3.4M6.8 16.2h3.4M21.8 16.2h3.4" stroke="#FEF08A" stroke-width="1.8" stroke-linecap="round"/>
      </symbol>
      <symbol id="smpl-rk-glass-defense" viewBox="0 0 32 32">
        <path d="M16 2.4L27.4 6.8v9.5c0 7.3-5.1 12.2-11.4 14.3C9.7 28.5 4.6 23.6 4.6 16.3V6.8L16 2.4z" fill="url(#smplGradObsidian)" stroke="url(#smplGradSilver)" stroke-width="2.2"/>
        <path d="M16 6.2l7.6 3v6.8c0 4.8-3.3 8.3-7.6 10-4.3-1.7-7.6-5.2-7.6-10V9.2l7.6-3z" fill="url(#smplGradEmerald)" opacity="0.92"/>
        <path d="M11 15.2l3.4 3.4 6.8-6.8" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      </symbol>
      <symbol id="smpl-rk-glass-veteran" viewBox="0 0 32 32">
        <path d="M16 2.4L27.2 7v9.2c0 7.1-4.9 11.9-11.2 14.2C9.7 28.1 4.8 23.3 4.8 16.2V7L16 2.4z" fill="url(#smplGradObsidian)" stroke="url(#smplGradBronze)" stroke-width="2.2"/>
        <polygon points="17.8,6.6 10.4,17.2 15.6,17.2 13.8,25.6 21.8,14.6 16.5,14.6" fill="url(#smplGradGold)"/>
      </symbol>
      <symbol id="smpl-rk-glass-rookie" viewBox="0 0 32 32">
        <path d="M16 2.4L27.2 7v9.2c0 7.1-4.9 11.9-11.2 14.2C9.7 28.1 4.8 23.3 4.8 16.2V7L16 2.4z" fill="url(#smplGradObsidian)" stroke="url(#smplGradCyber)" stroke-width="2.2"/>
        <path d="M10.5 21.5L16 16l5.5 5.5M10.5 16L16 10.5 21.5 16" fill="none" stroke="url(#smplGradDiamond)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="16" cy="22.8" r="1.7" fill="#7DD3FC"/>
      </symbol>

      <!-- 9 HERBÓW DRABINKI KARIERY XP (32x32) -->
      <symbol id="smpl-rk-xp-rookie" viewBox="0 0 32 32">
        <polygon points="16,3 27,8.5 25,22.5 16,29 7,22.5 5,8.5" fill="url(#smplGradObsidian)" stroke="url(#smplGradEmerald)" stroke-width="2.1"/>
        <path d="M11 19l5-5 5 5M16 10v12" fill="none" stroke="url(#smplGradEmerald)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      </symbol>
      <symbol id="smpl-rk-xp-bronze" viewBox="0 0 32 32">
        <polygon points="16,2.8 27.2,8.4 25.2,22.6 16,29.2 6.8,22.6 4.8,8.4" fill="url(#smplGradObsidian)" stroke="url(#smplGradBronze)" stroke-width="2.2"/>
        <path d="M10.2 19.5L16 13.8l5.8 5.7" fill="none" stroke="url(#smplGradBronze)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="16" cy="10" r="2" fill="#FDBA74"/>
      </symbol>
      <symbol id="smpl-rk-xp-silver" viewBox="0 0 32 32">
        <polygon points="16,2.8 27.2,8.4 25.2,22.6 16,29.2 6.8,22.6 4.8,8.4" fill="url(#smplGradObsidian)" stroke="url(#smplGradSilver)" stroke-width="2.2"/>
        <path d="M10.2 21L16 15.4 21.8 21M10.2 15.8L16 10.2l5.8 5.6" fill="none" stroke="url(#smplGradSilver)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      </symbol>
      <symbol id="smpl-rk-xp-gold" viewBox="0 0 32 32">
        <polygon points="16,2.6 27.5,8.2 25.4,22.8 16,29.4 6.6,22.8 4.5,8.2" fill="url(#smplGradObsidian)" stroke="url(#smplGradGold)" stroke-width="2.3"/>
        <polygon points="16,7.4 18.2,12.2 23.4,12.8 19.5,16.4 20.6,21.6 16,19 11.4,21.6 12.5,16.4 8.6,12.8 13.8,12.2" fill="url(#smplGradGold)"/>
      </symbol>
      <symbol id="smpl-rk-xp-platinum" viewBox="0 0 32 32">
        <polygon points="16,2.4 27.6,9 27.6,22.4 16,29.6 4.4,22.4 4.4,9" fill="url(#smplGradObsidian)" stroke="url(#smplGradPlatinum)" stroke-width="2.2"/>
        <polygon points="16,6.8 23.2,13.6 16,25.2 8.8,13.6" fill="url(#smplGradPlatinum)"/>
        <polygon points="16,9.2 20.2,13.6 16,21.4 11.8,13.6" fill="#ECFEFF" opacity="0.72"/>
      </symbol>
      <symbol id="smpl-rk-xp-diamond" viewBox="0 0 32 32">
        <polygon points="16,2.2 28.4,11.2 23.2,28.4 8.8,28.4 3.6,11.2" fill="url(#smplGradObsidian)" stroke="url(#smplGradDiamond)" stroke-width="2.2"/>
        <polygon points="10.4,9.6 21.6,9.6 25,14.4 16,25.6 7,14.4" fill="url(#smplGradDiamond)"/>
        <path d="M7 14.4h18M10.4 9.6L16 25.6 21.6 9.6" fill="none" stroke="#FFFFFF" stroke-width="1.2" opacity="0.85"/>
      </symbol>
      <symbol id="smpl-rk-xp-master" viewBox="0 0 32 32">
        <path d="M16 2.2L28 7.4v9.2c0 7-5.2 11.8-12 13.8C9.2 28.4 4 23.6 4 16.6V7.4L16 2.2z" fill="url(#smplGradObsidian)" stroke="url(#smplGradRuby)" stroke-width="2.3"/>
        <path d="M16 6.4c3.4 3.6 5.8 6.8 5.8 10.2a5.8 5.8 0 0 1-11.6 0c0-3.4 2.4-6.6 5.8-10.2z" fill="url(#smplGradRuby)"/>
        <path d="M16 12.2c1.6 1.9 2.7 3.5 2.7 5.2a2.7 2.7 0 0 1-5.4 0c0-1.7 1.1-3.3 2.7-5.2z" fill="#FEF08A"/>
      </symbol>
      <symbol id="smpl-rk-xp-legend" viewBox="0 0 32 32">
        <path d="M16 2L28.2 7v9.5c0 7.3-5.3 12.2-12.2 14.3C9.1 28.7 3.8 23.8 3.8 16.5V7L16 2z" fill="url(#smplGradObsidian)" stroke="url(#smplGradGold)" stroke-width="2.4"/>
        <path d="M8.6 19.8l1.6-7.6 5.8 4.2 5.8-4.2 1.6 7.6H8.6z" fill="url(#smplGradGold)"/>
        <rect x="9.2" y="21.2" width="13.6" height="2.4" rx="1.2" fill="#FEF08A"/>
      </symbol>
      <symbol id="smpl-rk-xp-goat" viewBox="0 0 32 32">
        <polygon points="16,1.6 29.2,8.4 26.8,23.2 16,30.4 5.2,23.2 2.8,8.4" fill="url(#smplGradObsidian)" stroke="url(#smplGradMythic)" stroke-width="2.5"/>
        <path d="M8 14.8l2.2-6.2 5.8 3.8 5.8-3.8 2.2 6.2H8z" fill="url(#smplGradGold)"/>
        <polygon points="16,16 21.4,20.8 16,26.8 10.6,20.8" fill="url(#smplGradMythic)"/>
        <polygon points="16,4.2 17.2,6.8 20,7.1 17.9,8.9 18.5,11.6 16,10.2 13.5,11.6 14.1,8.9 12,7.1 14.8,6.8" fill="#FEF08A"/>
      </symbol>

      <!-- RANGI ZARZĄDU & STATUSY -->
      <symbol id="smpl-rk-role-owner" viewBox="0 0 32 32">
        <path d="M16 2L28 7v9.4c0 7.2-5.2 12.1-12 14.2C9.2 28.5 4 23.6 4 16.4V7L16 2z" fill="url(#smplGradObsidian)" stroke="url(#smplGradGold)" stroke-width="2.4"/>
        <path d="M9 12.5l2-4.8 5 3.2 5-3.2 2 4.8H9z" fill="url(#smplGradGold)"/>
        <polygon points="17.2,13.8 12.2,20.2 16,20.2 14.8,26.2 20.2,19.4 16.4,19.4" fill="#FEF08A"/>
      </symbol>
      <symbol id="smpl-rk-role-admin" viewBox="0 0 32 32">
        <path d="M16 2.2L27.6 7v9.4c0 7.1-5 12-11.6 14.2C9.4 28.4 4.4 23.5 4.4 16.4V7L16 2.2z" fill="url(#smplGradObsidian)" stroke="url(#smplGradEmerald)" stroke-width="2.3"/>
        <polygon points="16,7.6 18.3,12.4 23.6,13.1 19.7,16.8 20.7,22 16,19.4 11.3,22 12.3,16.8 8.4,13.1 13.7,12.4" fill="url(#smplGradEmerald)"/>
      </symbol>
      <symbol id="smpl-rk-blacklisted" viewBox="0 0 32 32">
        <polygon points="11,3 21,3 29,11 29,21 21,29 11,29 3,21 3,11" fill="#180205" stroke="#EF4444" stroke-width="2.4"/>
        <circle cx="16" cy="16" r="7.5" fill="none" stroke="#FCA5A5" stroke-width="2.2"/>
        <path d="M10.8 10.8l10.4 10.4" stroke="#EF4444" stroke-width="2.6" stroke-linecap="round"/>
      </symbol>

      <!-- HERB BROADCAST VS (32x32) -->
      <symbol id="smpl-vs-crest" viewBox="0 0 32 32">
        <polygon points="16,2 28.5,9 28.5,23 16,30 3.5,23 3.5,9" fill="url(#smplGradObsidian)" stroke="url(#smplGradGold)" stroke-width="2"/>
        <polygon points="16,5 25.8,10.5 25.8,21.5 16,27 6.2,21.5 6.2,10.5" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
        <path d="M8.6 11.4l3.1 9.2 3.1-9.2h-2.1l-1 4.6-1-4.6H8.6zm11.8 0c-1.8 0-3 1-3 2.5 0 3.1 4.1 2.3 4.1 4.1 0 .6-.5 1-1.3 1-.9 0-1.7-.4-2.3-.9l-.9 1.6c.8.6 1.9 1.1 3.2 1.1 2 0 3.3-1.1 3.3-2.7 0-3.2-4.1-2.4-4.1-4.1 0-.5.4-.9 1.1-.9.7 0 1.4.3 2 .7l.9-1.5c-.7-.5-1.8-.9-3-.9z" fill="url(#smplGradGold)"/>
      </symbol>

      <!-- IKONY NAWIGACJI E-SPORT TV (24x24, currentColor + --smpl-nav-accent) -->
      <symbol id="smpl-nav-standings" viewBox="0 0 24 24">
        <path d="M7 4h10v4.2c0 3.1-2.1 5.6-5 6.2V17h3.2v2H8.8v-2H12v-2.6C9.1 13.8 7 11.3 7 8.2V4z" fill="var(--smpl-nav-accent, currentColor)"/>
        <path d="M7 5.5H4.5c0 2.5 1.1 4.2 2.8 4.8M17 5.5h2.5c0 2.5-1.1 4.2-2.8 4.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="6" y="19.5" width="12" height="2" rx="1" fill="currentColor"/>
      </symbol>
      <symbol id="smpl-nav-cleansheets" viewBox="0 0 24 24">
        <path d="M12 2.5L20 5.8v6.4c0 5-3.4 8.4-8 9.8-4.6-1.4-8-4.8-8-9.8V5.8L12 2.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
        <path d="M8.5 12.2l2.4 2.4 4.8-4.8" fill="none" stroke="var(--smpl-nav-accent, currentColor)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
      </symbol>
      <symbol id="smpl-nav-schedule" viewBox="0 0 24 24">
        <rect x="3.5" y="4.8" width="17" height="15.7" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.9"/>
        <path d="M8 2.8v3.6M16 2.8v3.6M3.5 9.5h17" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        <circle cx="9" cy="13.5" r="1.4" fill="var(--smpl-nav-accent, currentColor)"/>
        <circle cx="15" cy="13.5" r="1.4" fill="var(--smpl-nav-accent, currentColor)"/>
        <circle cx="12" cy="17" r="1.4" fill="currentColor"/>
      </symbol>
      <symbol id="smpl-nav-profile" viewBox="0 0 24 24">
        <path d="M6 3.2h12l2 3.2v11.2L12 21.4 4 17.6V6.4l2-3.2z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
        <polygon points="12,6.8 13.6,10.1 17.2,10.6 14.6,13.1 15.2,16.7 12,15 8.8,16.7 9.4,13.1 6.8,10.6 10.4,10.1" fill="var(--smpl-nav-accent, currentColor)"/>
      </symbol>
      <symbol id="smpl-nav-blacklist" viewBox="0 0 24 24">
        <polygon points="8.6,2.8 15.4,2.8 21.2,8.6 21.2,15.4 15.4,21.2 8.6,21.2 2.8,15.4 2.8,8.6" fill="none" stroke="currentColor" stroke-width="1.9"/>
        <circle cx="12" cy="12" r="5" fill="none" stroke="var(--smpl-nav-accent, currentColor)" stroke-width="1.9"/>
        <path d="M8.5 8.5l7 7" stroke="var(--smpl-nav-accent, currentColor)" stroke-width="2.1" stroke-linecap="round"/>
      </symbol>
      <symbol id="smpl-nav-goldenball" viewBox="0 0 24 24">
        <circle cx="12" cy="9.8" r="6.3" fill="var(--smpl-nav-accent, currentColor)"/>
        <path d="M8.2 7.5c2.2-1.4 5.4-1.4 7.6 0M7.4 11.8c2.6 1.3 6.6 1.3 9.2 0" fill="none" stroke="currentColor" stroke-width="1.4" opacity="0.55"/>
        <path d="M8.5 18h7l1.2 3H7.3l1.2-3z" fill="currentColor"/>
      </symbol>
      <symbol id="smpl-nav-competitions" viewBox="0 0 24 24">
        <circle cx="12" cy="13.8" r="5.8" fill="none" stroke="var(--smpl-nav-accent, currentColor)" stroke-width="2"/>
        <path d="M9 3.2h6l-1.6 4.8h-2.8L9 3.2z" fill="currentColor"/>
        <polygon points="12,10.5 13,12.7 15.4,13 13.6,14.6 14.1,17 12,15.8 9.9,17 10.4,14.6 8.6,13 11,12.7" fill="var(--smpl-nav-accent, currentColor)"/>
      </symbol>
      <symbol id="smpl-nav-archive" viewBox="0 0 24 24">
        <polygon points="12,3 21,8 3,8" fill="var(--smpl-nav-accent, currentColor)"/>
        <path d="M6 9.5v7.5M10 9.5v7.5M14 9.5v7.5M18 9.5v7.5M3.5 19.5h17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </symbol>
      <symbol id="smpl-nav-h2h" viewBox="0 0 24 24">
        <path d="M4.5 19.5L19 5M14.5 5H19v4.5M19.5 19.5L5 5M9.5 5H5v4.5" fill="none" stroke="var(--smpl-nav-accent, currentColor)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </symbol>
      <symbol id="smpl-nav-submit" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="8.8" fill="none" stroke="currentColor" stroke-width="1.9"/>
        <path d="M12 7.8v8.4M7.8 12h8.4" stroke="var(--smpl-nav-accent, currentColor)" stroke-width="2.4" stroke-linecap="round"/>
      </symbol>
      <symbol id="smpl-nav-register" viewBox="0 0 24 24">
        <rect x="5" y="3.2" width="14" height="17.6" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.9"/>
        <path d="M8.5 8.2h7M8.5 12h7M8.5 15.8h4.2" stroke="var(--smpl-nav-accent, currentColor)" stroke-width="1.9" stroke-linecap="round"/>
      </symbol>
      <symbol id="smpl-nav-updates" viewBox="0 0 24 24">
        <polygon points="13.2,2.8 6.2,13.2 11.6,13.2 10.4,21.2 17.8,10.6 12.4,10.6" fill="var(--smpl-nav-accent, currentColor)"/>
      </symbol>
      <symbol id="smpl-nav-support" viewBox="0 0 24 24">
        <path d="M5 7h11v6a5.5 5.5 0 0 1-11 0V7z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
        <path d="M16 8.5h2a2.2 2.2 0 0 1 0 4.4h-2M4.5 20h12" fill="none" stroke="var(--smpl-nav-accent, currentColor)" stroke-width="1.9" stroke-linecap="round"/>
      </symbol>
      <symbol id="smpl-nav-security_cert" viewBox="0 0 24 24">
        <path d="M12 2.5L19.8 5.8v6.2c0 4.9-3.3 8.2-7.8 9.6-4.5-1.4-7.8-4.7-7.8-9.6V5.8L12 2.5z" fill="none" stroke="currentColor" stroke-width="1.9"/>
        <rect x="9.2" y="11" width="5.6" height="4.8" rx="1" fill="var(--smpl-nav-accent, currentColor)"/>
        <path d="M10.2 11V9.4a1.8 1.8 0 0 1 3.6 0V11" fill="none" stroke="currentColor" stroke-width="1.6"/>
      </symbol>
      <symbol id="smpl-nav-legal" viewBox="0 0 24 24">
        <path d="M12 4v16M7 20h10M5 7.5h14" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M5.5 8l-2.3 5h4.6L5.5 8zm13 0l-2.3 5h4.6L18.5 8z" fill="var(--smpl-nav-accent, currentColor)"/>
      </symbol>
      <symbol id="smpl-nav-admin" viewBox="0 0 24 24">
        <path d="M4 17L5.8 7.5 10 11.2 12 5.5l2 5.7 4.2-3.7L20 17H4z" fill="var(--smpl-nav-accent, currentColor)"/>
        <rect x="4.5" y="18.6" width="15" height="2" rx="1" fill="currentColor"/>
      </symbol>

      <!-- V86: IKONY INTERFEJSU PORTALU, NAGŁÓWKA, TELEMETRII HERO & STOPKI (24x24) -->
      <symbol id="smpl-ui-key" viewBox="0 0 24 24">
        <circle cx="8.5" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="2.1"/>
        <circle cx="8.5" cy="12" r="1.5" fill="var(--smpl-nav-accent, currentColor)"/>
        <path d="M13.1 12H21M18 12v3.2M20.6 12v2.4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
      </symbol>
      <symbol id="smpl-ui-eye" viewBox="0 0 24 24">
        <path d="M2.4 12C4.6 7.4 8 5.2 12 5.2S19.4 7.4 21.6 12c-2.2 4.6-5.6 6.8-9.6 6.8S4.6 16.6 2.4 12z" fill="none" stroke="currentColor" stroke-width="1.9"/>
        <circle cx="12" cy="12" r="3.1" fill="var(--smpl-nav-accent, currentColor)"/>
      </symbol>
      <symbol id="smpl-ui-bell" viewBox="0 0 24 24">
        <path d="M12 3.2a5.6 5.6 0 0 0-5.6 5.6v3.7L4.5 15.2v1.4h15v-1.4l-1.9-2.7V8.8A5.6 5.6 0 0 0 12 3.2z" fill="var(--smpl-nav-accent, currentColor)"/>
        <path d="M9.8 18.4a2.3 2.3 0 0 0 4.4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </symbol>
      <symbol id="smpl-ui-bell-off" viewBox="0 0 24 24">
        <path d="M12 3.5a5.4 5.4 0 0 0-5.4 5.4v3.5L4.8 15v1.4h12.2M9.8 18.4a2.3 2.3 0 0 0 4.4 0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M4 4l16 16" stroke="#FB7185" stroke-width="2.1" stroke-linecap="round"/>
      </symbol>
      <symbol id="smpl-ui-palette" viewBox="0 0 24 24">
        <polygon points="12,2.6 14.6,8.2 20.6,9 16.1,13.2 17.3,19.2 12,16.2 6.7,19.2 7.9,13.2 3.4,9 9.4,8.2" fill="var(--smpl-nav-accent, #FBBF24)" opacity="0.92"/>
        <circle cx="12" cy="12" r="3" fill="#0F172A" stroke="currentColor" stroke-width="1.5"/>
      </symbol>
      <symbol id="smpl-ui-fullscreen" viewBox="0 0 24 24">
        <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </symbol>
      <symbol id="smpl-ui-gear" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="3.4" fill="var(--smpl-nav-accent, #FBBF24)"/>
        <path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
        <circle cx="12" cy="12" r="6.6" fill="none" stroke="currentColor" stroke-width="1.8"/>
      </symbol>
      <symbol id="smpl-ui-radar" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="2.6" fill="currentColor"/>
        <path d="M7.6 7.6a6.2 6.2 0 0 0 0 8.8M16.4 7.6a6.2 6.2 0 0 1 0 8.8M4.6 4.6a10.4 10.4 0 0 0 0 14.8M19.4 4.6a10.4 10.4 0 0 1 0 14.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </symbol>
      <symbol id="smpl-ui-users" viewBox="0 0 24 24">
        <circle cx="9" cy="8.5" r="3.2" fill="var(--smpl-nav-accent, currentColor)"/>
        <path d="M3.5 18.8c0-2.9 2.5-5 5.5-5s5.5 2.1 5.5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <circle cx="16.5" cy="9.2" r="2.5" fill="currentColor" opacity="0.8"/>
        <path d="M15.2 14.2c2.6.2 4.8 1.9 4.8 4.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      </symbol>
      <symbol id="smpl-ui-ball" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="8.8" fill="none" stroke="currentColor" stroke-width="1.9"/>
        <polygon points="12,7.4 16.2,10.4 14.6,15.3 9.4,15.3 7.8,10.4" fill="var(--smpl-nav-accent, currentColor)"/>
      </symbol>
      <symbol id="smpl-ui-chart" viewBox="0 0 24 24">
        <rect x="4" y="12.5" width="3.6" height="7.5" rx="1" fill="currentColor" opacity="0.8"/>
        <rect x="10.2" y="8" width="3.6" height="12" rx="1" fill="var(--smpl-nav-accent, currentColor)"/>
        <rect x="16.4" y="4.2" width="3.6" height="15.8" rx="1" fill="currentColor"/>
      </symbol>
      <symbol id="smpl-ui-phone" viewBox="0 0 24 24">
        <rect x="6.5" y="2.6" width="11" height="18.8" rx="2.4" fill="none" stroke="currentColor" stroke-width="2"/>
        <path d="M12 7.5v6.2M9.4 11.2L12 13.8l2.6-2.6" fill="none" stroke="var(--smpl-nav-accent, currentColor)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="12" cy="18.2" r="1" fill="currentColor"/>
      </symbol>
      <symbol id="smpl-ui-video" viewBox="0 0 24 24">
        <rect x="3.2" y="5" width="17.6" height="14" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.9"/>
        <polygon points="10,8.6 16.2,12 10,15.4" fill="var(--smpl-nav-accent, currentColor)"/>
      </symbol>
      <symbol id="smpl-ui-bot" viewBox="0 0 24 24">
        <rect x="4.5" y="6.8" width="15" height="12.2" rx="3.2" fill="none" stroke="currentColor" stroke-width="1.9"/>
        <path d="M12 3.2v3.6M9 12.2h.01M15 12.2h.01" stroke="var(--smpl-nav-accent, currentColor)" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M9.2 15.6h5.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      </symbol>
      <symbol id="smpl-ui-user" viewBox="0 0 24 24">
        <circle cx="12" cy="8.2" r="3.6" fill="var(--smpl-nav-accent, currentColor)"/>
        <path d="M5.2 19.4c0-3.4 3-5.8 6.8-5.8s6.8 2.4 6.8 5.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </symbol>

      <!-- V86: JUBILERSKIE HERBY TYTUŁÓW SPECJALNYCH, TOTW & COINS (24x24) -->
      <symbol id="smpl-tt-elite" viewBox="0 0 24 24">
        <path d="M4.2 16.5L5.8 8l4.1 3.2L12 5.2l2.1 6L18.2 8l1.6 8.5H4.2z" fill="url(#smplGradGold)"/>
        <rect x="5" y="18" width="14" height="2" rx="1" fill="#FEF08A"/>
      </symbol>
      <symbol id="smpl-tt-skill" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="8.2" fill="none" stroke="url(#smplGradCyber)" stroke-width="2"/>
        <polygon points="13,5.2 8.2,12.6 11.8,12.6 11,18.8 15.8,11.4 12.2,11.4" fill="url(#smplGradGold)"/>
      </symbol>
      <symbol id="smpl-tt-prestige" viewBox="0 0 24 24">
        <polygon points="12,2.4 20.6,8.8 17.4,19.8 6.6,19.8 3.4,8.8" fill="url(#smplGradObsidian)" stroke="url(#smplGradMythic)" stroke-width="2"/>
        <polygon points="12,6.4 16.4,11.4 12,17.2 7.6,11.4" fill="url(#smplGradMythic)"/>
      </symbol>
      <symbol id="smpl-tt-totw" viewBox="0 0 24 24">
        <polygon points="12,2 20.8,6.8 20.8,17.2 12,22 3.2,17.2 3.2,6.8" fill="url(#smplGradObsidian)" stroke="url(#smplGradGold)" stroke-width="1.9"/>
        <polygon points="13.2,5.4 8,12.8 11.8,12.8 10.6,18.6 16,11.2 12.2,11.2" fill="url(#smplGradGold)"/>
      </symbol>
      <symbol id="smpl-tt-coin" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" fill="url(#smplGradGold)" stroke="#78350F" stroke-width="1.5"/>
        <circle cx="12" cy="12" r="6.4" fill="none" stroke="#FEF9C3" stroke-width="1.2"/>
        <polygon points="12,7.6 13.3,10.4 16.3,10.8 14.1,12.9 14.6,15.9 12,14.4 9.4,15.9 9.9,12.9 7.7,10.8 10.7,10.4" fill="#78350F"/>
      </symbol>

      <!-- V87: IKONY KONKURSÓW, SKLEPIKU COINS & SZUFLADY USTAWIEŃ (24x24) -->
      <symbol id="smpl-ui-boot" viewBox="0 0 24 24">
        <path d="M8.2 5.2l3.8 1.2 1.8 4.6 5.6 2.2c1.1.4 1.8 1.4 1.8 2.6v1.4H3.2v-2.6c0-1.4.9-2.5 2.2-2.9l1.8-.6 1-5.9z" fill="url(#smplGradGold)" stroke="#78350F" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M5.2 19.2v1.8M9.4 19.2v1.8M14.6 19.2v1.8M18.6 19.2v1.8" stroke="#FDE047" stroke-width="1.8" stroke-linecap="round"/>
      </symbol>
      <symbol id="smpl-ui-crystal" viewBox="0 0 24 24">
        <polygon points="12,2.6 19.6,8.2 16.8,20.2 7.2,20.2 4.4,8.2" fill="url(#smplGradObsidian)" stroke="url(#smplGradMythic)" stroke-width="1.9"/>
        <polygon points="12,5.6 16.2,9.4 12,17.4 7.8,9.4" fill="url(#smplGradCyber)"/>
      </symbol>
      <symbol id="smpl-ui-net" viewBox="0 0 24 24">
        <path d="M3.5 18.5V6.5h17v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M3.5 10.5h17M3.5 14.5h17M8.5 6.5v12M15.5 6.5v12" stroke="currentColor" stroke-width="1.1" opacity="0.55"/>
        <circle cx="15.8" cy="11.2" r="3.1" fill="url(#smplGradGold)" stroke="#0F172A" stroke-width="1"/>
      </symbol>
      <symbol id="smpl-ui-gloves-duel" viewBox="0 0 24 24">
        <path d="M5 18.8L18.8 5M6.5 5.2l4.8 4.8M12.7 14l4.8 4.8" stroke="url(#smplGradCrimson)" stroke-width="2.2" stroke-linecap="round"/>
        <polygon points="12,7.2 16.8,12 12,16.8 7.2,12" fill="url(#smplGradGold)" stroke="#0F172A" stroke-width="1.2"/>
      </symbol>
      <symbol id="smpl-ui-star-crown" viewBox="0 0 24 24">
        <path d="M3.8 17.5L5.4 8.6l4.3 3.1L12 5.4l2.3 6.3 4.3-3.1 1.6 8.9H3.8z" fill="url(#smplGradGold)"/>
        <polygon points="12,1.8 13.1,4.1 15.6,4.4 13.8,6.1 14.2,8.5 12,7.3 9.8,8.5 10.2,6.1 8.4,4.4 10.9,4.1" fill="#FEF9C3"/>
      </symbol>
      <symbol id="smpl-ui-bolt" viewBox="0 0 24 24">
        <polygon points="13.6,2.6 5.8,13.2 11.4,13.2 10.2,21.4 18.2,10.8 12.6,10.8" fill="url(#smplGradGold)" stroke="#78350F" stroke-width="1" stroke-linejoin="round"/>
      </symbol>
      <symbol id="smpl-ui-tv" viewBox="0 0 24 24">
        <rect x="3.2" y="6.4" width="17.6" height="12" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.9"/>
        <path d="M8.5 3.2L12 6.4l3.5-3.2M8.2 21h7.6" stroke="var(--smpl-nav-accent, currentColor)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
        <polygon points="10.4,9.8 15.2,12.4 10.4,15" fill="url(#smplGradGold)"/>
      </symbol>
      <symbol id="smpl-ui-flame" viewBox="0 0 24 24">
        <path d="M12.4 2.8c.4 3.4-2.6 5.2-2.2 8.2.3 1.8 2 2.8 3.4 1.6.6-1.4.6-2.8 2.2-3.8 2.2 2.4 3.2 5.4 2 8.4-1.2 2.8-4.2 4.4-7.2 4-3.4-.4-5.8-3.4-5.2-6.8.5-3.1 3.4-5.2 4.8-8.2.8-1.2 1.4-2.3 2.2-3.4z" fill="url(#smplGradCrimson)"/>
        <path d="M12.2 11.6c-.8 1.6-2 2.6-1.8 4.4.2 1.4 1.4 2.4 2.8 2.2 1.5-.2 2.5-1.5 2.2-3-.2-1.4-1.6-2.2-3.2-3.6z" fill="url(#smplGradGold)"/>
      </symbol>
      <symbol id="smpl-ui-dove" viewBox="0 0 24 24">
        <path d="M12 3.2l7.4 3.1v5.5c0 4.8-3.2 8.3-7.4 9.8-4.2-1.5-7.4-5-7.4-9.8V6.3L12 3.2z" fill="none" stroke="url(#smplGradEmerald)" stroke-width="1.9" stroke-linejoin="round"/>
        <path d="M8.6 12.4l2.4 2.4 4.6-4.8" fill="none" stroke="url(#smplGradGold)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      </symbol>
      <symbol id="smpl-ui-sound" viewBox="0 0 24 24">
        <polygon points="4.5,9.5 8.5,9.5 13.5,5.2 13.5,18.8 8.5,14.5 4.5,14.5" fill="var(--smpl-nav-accent, currentColor)"/>
        <path d="M16.5 8.8a4.8 4.8 0 0 1 0 6.4M19 6.4a8.2 8.2 0 0 1 0 11.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
      </symbol>
      <symbol id="smpl-ui-sound-off" viewBox="0 0 24 24">
        <polygon points="4.5,9.5 8.5,9.5 13.5,5.2 13.5,18.8 8.5,14.5 4.5,14.5" fill="currentColor" opacity="0.65"/>
        <path d="M16.5 9.5l4.5 5M21 9.5l-4.5 5" stroke="#FB7185" stroke-width="2" stroke-linecap="round"/>
      </symbol>
      <symbol id="smpl-ui-logout" viewBox="0 0 24 24">
        <path d="M10 4.5H6.2A2.2 2.2 0 0 0 4 6.7v10.6a2.2 2.2 0 0 0 2.2 2.2H10" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M14.5 8.2L19.5 12l-5 3.8M9.5 12h9.6" fill="none" stroke="var(--smpl-nav-accent, currentColor)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </symbol>
      <symbol id="smpl-ui-gift" viewBox="0 0 24 24">
        <rect x="4" y="10" width="16" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/>
        <rect x="3" y="6.8" width="18" height="3.4" rx="1.2" fill="url(#smplGradGold)"/>
        <path d="M12 6.8v13.2M12 6.8c-1.5-2.6-4.5-2.8-4.5-.8 0 1.3 2 1.4 4.5.8zm0 0c1.5-2.6 4.5-2.8 4.5-.8 0 1.3-2 1.4-4.5.8z" fill="none" stroke="url(#smplGradGold)" stroke-width="1.8" stroke-linecap="round"/>
      </symbol>
      <symbol id="smpl-ui-frame" viewBox="0 0 24 24">
        <polygon points="12,2.4 19.6,5.8 19.6,15.2 12,21.6 4.4,15.2 4.4,5.8" fill="url(#smplGradObsidian)" stroke="url(#smplGradGold)" stroke-width="2"/>
        <polygon points="12,5.4 16.8,7.6 16.8,14 12,18.2 7.2,14 7.2,7.6" fill="none" stroke="url(#smplGradCyber)" stroke-width="1.4"/>
      </symbol>
      <symbol id="smpl-ui-sparkle" viewBox="0 0 24 24">
        <path d="M12 2.5l2.3 6.4 6.4 2.3-6.4 2.3L12 19.9l-2.3-6.4-6.4-2.3 6.4-2.3L12 2.5z" fill="url(#smplGradGold)"/>
        <circle cx="18.5" cy="5.5" r="1.5" fill="#FEF9C3"/>
      </symbol>
    </svg>`;
  }

  function ensureTrophySvgSpriteMounted() {
    if (_svgSpriteInjected || typeof document === 'undefined' || !document.body) return;
    if (document.getElementById('smpl-trophy-svg-sprite')) {
      _svgSpriteInjected = true;
      return;
    }
    const wrap = document.createElement('div');
    wrap.innerHTML = getTrophySvgSpriteMarkup();
    if (wrap.firstElementChild) {
      document.body.insertBefore(wrap.firstElementChild, document.body.firstChild);
      _svgSpriteInjected = true;
    }
  }

  function medalSvgUseHtml(kind, sizePx) {
    ensureTrophySvgSpriteMounted();
    const px = Number(sizePx || 15);
    const valid = {
      'gold-cup': true,
      'silver-cup': true,
      'bronze-cup': true,
      'golden-boot': true,
      'gloves': true
    };
    const k = valid[kind] ? kind : 'gold-cup';
    return `<svg width="${px}" height="${px}" aria-hidden="true" focusable="false" class="smpl-vec-medal-ico"><use href="#smpl-ico-${k}"></use></svg>`;
  }

  const VALID_RANK_SVGS = {
    'rk-glass-legend': true,
    'rk-glass-elite': true,
    'rk-glass-defense': true,
    'rk-glass-veteran': true,
    'rk-glass-rookie': true,
    'rk-xp-rookie': true,
    'rk-xp-bronze': true,
    'rk-xp-silver': true,
    'rk-xp-gold': true,
    'rk-xp-platinum': true,
    'rk-xp-diamond': true,
    'rk-xp-master': true,
    'rk-xp-legend': true,
    'rk-xp-goat': true,
    'rk-role-owner': true,
    'rk-role-admin': true,
    'rk-blacklisted': true
  };

  function rankSvgHtml(svgId, sizePx, extraCls) {
    ensureTrophySvgSpriteMounted();
    const key = String(svgId || '');
    if (!VALID_RANK_SVGS[key]) return '';
    const px = Number(sizePx || 16);
    const cls = extraCls ? (' ' + extraCls) : '';
    return `<svg width="${px}" height="${px}" aria-hidden="true" focusable="false" class="smpl-svg-ico smpl-rk-crest-svg${cls}"><use href="#smpl-${key}"></use></svg>`;
  }

  const VALID_NAV_SVGS = {
    standings: true,
    cleansheets: true,
    schedule: true,
    profile: true,
    blacklist: true,
    goldenball: true,
    competitions: true,
    archive: true,
    h2h: true,
    submit: true,
    register: true,
    updates: true,
    support: true,
    security_cert: true,
    legal: true,
    admin: true
  };

  function navIconSvgHtml(navId, sizePx, extraCls) {
    ensureTrophySvgSpriteMounted();
    const key = VALID_NAV_SVGS[navId] ? navId : 'standings';
    const px = Number(sizePx || 15);
    const cls = extraCls ? (' ' + extraCls) : '';
    return `<svg width="${px}" height="${px}" aria-hidden="true" focusable="false" class="smpl-svg-ico smpl-nav-vec-ico${cls}"><use href="#smpl-nav-${key}"></use></svg>`;
  }

  function vsBroadcastCrestSvgHtml(sizePx, extraCls) {
    ensureTrophySvgSpriteMounted();
    const px = Number(sizePx || 28);
    const cls = extraCls ? (' ' + extraCls) : '';
    return `<svg width="${px}" height="${px}" aria-hidden="true" focusable="false" class="smpl-svg-ico smpl-vs-crest-svg${cls}"><use href="#smpl-vs-crest"></use></svg>`;
  }

  const VALID_UI_SVGS = {
    'ui-key': true,
    'ui-eye': true,
    'ui-bell': true,
    'ui-bell-off': true,
    'ui-palette': true,
    'ui-fullscreen': true,
    'ui-gear': true,
    'ui-radar': true,
    'ui-users': true,
    'ui-ball': true,
    'ui-chart': true,
    'ui-phone': true,
    'ui-video': true,
    'ui-bot': true,
    'ui-user': true,
    'ui-boot': true,
    'ui-crystal': true,
    'ui-net': true,
    'ui-gloves-duel': true,
    'ui-star-crown': true,
    'ui-bolt': true,
    'ui-tv': true,
    'ui-flame': true,
    'ui-dove': true,
    'ui-sound': true,
    'ui-sound-off': true,
    'ui-logout': true,
    'ui-gift': true,
    'ui-frame': true,
    'ui-sparkle': true,
    'tt-elite': true,
    'tt-skill': true,
    'tt-prestige': true,
    'tt-totw': true,
    'tt-coin': true
  };

  function siRadialGaugeSvgHtml(score, accentHex, sizePx, unitLabel) {
    const val = Math.max(0, Math.min(100, Number(score || 0)));
    const px = Number(sizePx || 54);
    const col = /^#[0-9A-Fa-f]{3,8}$/.test(String(accentHex || '')) ? String(accentHex) : '#facc15';
    const r = 20;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - val / 100);
    const unit = escapeSvgText(String(unitLabel || 'SI'));
    const dispVal = Math.round(val * 10) / 10;
    return (
      `<span class="smpl-si-radial-gauge" style="width:${px}px;height:${px}px">` +
      `<svg viewBox="0 0 52 52" width="${px}" height="${px}" aria-hidden="true" focusable="false" class="smpl-si-radial-svg">` +
      `<circle cx="26" cy="26" r="${r}" fill="rgba(4,8,18,0.9)" stroke="rgba(148,163,184,0.22)" stroke-width="4.2"/>` +
      `<circle cx="26" cy="26" r="${r}" fill="none" stroke="${col}" stroke-width="4.2" stroke-linecap="round" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" transform="rotate(-90 26 26)"/>` +
      `</svg>` +
      `<span class="smpl-si-radial-txt"><b>${dispVal}</b><small>${unit}</small></span>` +
      `</span>`
    );
  }

  function uiIconSvgHtml(uiId, sizePx, extraCls) {
    ensureTrophySvgSpriteMounted();
    const key = VALID_UI_SVGS[uiId] ? uiId : 'ui-ball';
    const px = Number(sizePx || 14);
    const cls = extraCls ? (' ' + extraCls) : '';
    return `<svg width="${px}" height="${px}" aria-hidden="true" focusable="false" class="smpl-svg-ico smpl-ui-vec-ico${cls}"><use href="#smpl-${key}"></use></svg>`;
  }

  function podiumRankBadgeHtml(pos, fallbackCls) {
    const n = Number(pos || 0);
    if (n === 1) {
      return `<span class="smpl-podium-hex-badge is-gold">${medalSvgUseHtml('gold-cup', 13)}<span>1</span></span>`;
    }
    if (n === 2) {
      return `<span class="smpl-podium-hex-badge is-silver">${medalSvgUseHtml('silver-cup', 13)}<span>2</span></span>`;
    }
    if (n === 3) {
      return `<span class="smpl-podium-hex-badge is-bronze">${medalSvgUseHtml('bronze-cup', 13)}<span>3</span></span>`;
    }
    const cls = fallbackCls || 'bg-slate-800/85 text-slate-300 font-semibold';
    return `<span class="inline-flex items-center justify-center min-w-[28px] px-1.5 h-7 rounded-lg text-xs font-display ${cls}">${escapeSvgText(String(pos))}</span>`;
  }

  function medalCountCapsulesHtml(gold, silver, bronze) {
    ensureTrophySvgSpriteMounted();
    return (
      `<span class="smpl-medal-capsule-row">` +
      `<span class="smpl-medal-cap is-gold" title="Złote medale">${medalSvgUseHtml('gold-cup', 12)}<b>${Number(gold || 0)}</b></span>` +
      `<span class="smpl-medal-cap is-silver" title="Srebrne medale">${medalSvgUseHtml('silver-cup', 12)}<b>${Number(silver || 0)}</b></span>` +
      `<span class="smpl-medal-cap is-bronze" title="Brązowe medale">${medalSvgUseHtml('bronze-cup', 12)}<b>${Number(bronze || 0)}</b></span>` +
      `</span>`
    );
  }

  function renderTrophy3DPedestalHtml(trophy, sizePx, extraCls) {
    const vis = resolveTrophyVisual(trophy);
    const px = Number(sizePx || 56);
    const cls = extraCls ? (' ' + extraCls) : '';
    return `
      <span class="smpl-trophy-3d-pedestal smpl-trophy-theme-${vis.tierTheme}${cls}" style="width:${px}px;height:${px}px">
        <picture class="smpl-trophy-3d-pic">
          <source type="image/webp" srcset="${vis.webp1x} 1x, ${vis.webp2x} 2x" />
          <img src="${vis.jpg2x}" alt="" width="${px}" height="${px}" loading="lazy" decoding="async" class="smpl-trophy-3d-img" />
        </picture>
        <span class="smpl-trophy-3d-glint" aria-hidden="true"></span>
      </span>
    `;
  }

  function escapeAttrJsSingle(val) {
    return escapeSvgText(String(val || '')).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  }

  function renderUtCardTrophyStripHtml(trophies, playerName) {
    const list = Array.isArray(trophies) ? trophies : [];
    if (list.length === 0) return '';
    ensureTrophySvgSpriteMounted();

    const groupsMap = {};
    list.forEach(function (t) {
      if (!t) return;
      const vis = resolveTrophyVisual(t);
      if (!groupsMap[vis.slug]) {
        groupsMap[vis.slug] = {
          vis: vis,
          count: 0,
          sample: t,
          seasons: []
        };
      }
      groupsMap[vis.slug].count += 1;
      if (t.season && groupsMap[vis.slug].seasons.length < 4) {
        groupsMap[vis.slug].seasons.push(String(t.season));
      }
    });

    const groups = Object.keys(groupsMap)
      .map(function (k) { return groupsMap[k]; })
      .sort(function (a, b) {
        if (a.vis.prestigeOrder !== b.vis.prestigeOrder) return a.vis.prestigeOrder - b.vis.prestigeOrder;
        return b.count - a.count;
      })
      .slice(0, 5);

    return `
      <div class="smpl-ut-card-trophy-strip" role="group" aria-label="Koronne trofea 3D zawodnika">
        <div class="smpl-ut-card-trophy-strip-hdr">
          <span class="inline-flex items-center gap-1">${medalSvgUseHtml('gold-cup', 13)} <span>KOLEKCJA TROFEÓW 3D (${list.length})</span></span>
          <span class="text-[9px] text-amber-200/80">Kliknij 3D</span>
        </div>
        <div class="smpl-ut-card-trophy-medallions">
          ${groups
            .map(function (g) {
              const t = g.sample;
              const safeTitle = escapeAttrJsSingle(t.title || g.vis.badgeLabel);
              const safeSeason = escapeAttrJsSingle(g.count > 1 ? (g.count + 'x (' + g.seasons.join(', ') + (g.count > g.seasons.length ? '...' : '') + ')') : (t.season || ''));
              const safeWinner = escapeAttrJsSingle(playerName || '');
              const safeSlug = escapeAttrJsSingle(g.vis.slug);
              const safeBadge = escapeAttrJsSingle(g.vis.badgeLabel);
              return `
                <button
                  type="button"
                  onclick="event.stopPropagation(); SMPL_APP.openTrophy3DModal('${safeSlug}', '${safeBadge}', '${safeTitle}', '${safeSeason}', '${safeWinner}')"
                  class="smpl-ut-card-medallion-btn smpl-trophy-theme-${g.vis.tierTheme}"
                  title="${escapeSvgText(g.vis.badgeLabel + ' (' + g.count + 'x) — kliknij, aby powiększyć trofeum 3D')}"
                >
                  <picture class="smpl-trophy-3d-pic">
                    <source type="image/webp" srcset="${g.vis.webp1x} 1x, ${g.vis.webp2x} 2x" />
                    <img src="${g.vis.jpg2x}" alt="" width="44" height="44" loading="lazy" decoding="async" class="smpl-trophy-3d-img" />
                  </picture>
                  <span class="smpl-ut-medallion-count">${g.count}×</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  function renderVaultTrophyItemHtml(trophy, playerName) {
    const t = trophy || {};
    const vis = resolveTrophyVisual(t);
    const safeTitle = escapeAttrJsSingle(t.title || vis.badgeLabel);
    const safeSeason = escapeAttrJsSingle(t.season || '');
    const safeWinner = escapeAttrJsSingle(playerName || '');
    const safeSlug = escapeAttrJsSingle(vis.slug);
    const safeBadge = escapeAttrJsSingle(vis.badgeLabel);

    return `
      <button
        type="button"
        onclick="SMPL_APP.openTrophy3DModal('${safeSlug}', '${safeBadge}', '${safeTitle}', '${safeSeason}', '${safeWinner}')"
        class="smpl-trophy-3d-vault-card smpl-vault-theme-${vis.tierTheme}"
      >
        ${renderTrophy3DPedestalHtml(t, 58, 'smpl-vault-pedestal')}
        <span class="smpl-trophy-3d-vault-meta">
          <span class="smpl-trophy-3d-plaque">${escapeSvgText(vis.badgeLabel)}</span>
          <span class="smpl-trophy-3d-title">${escapeSvgText(t.title || '')}</span>
          <span class="smpl-trophy-3d-season-row">
            <span class="smpl-trophy-3d-season-pill">${escapeSvgText(t.season || '')}</span>
            <span class="smpl-trophy-3d-zoom-hint">3D ↗</span>
          </span>
        </span>
      </button>
    `;
  }

  if (typeof document !== 'undefined') {
    if (document.body) {
      ensureTrophySvgSpriteMounted();
    } else {
      document.addEventListener('DOMContentLoaded', ensureTrophySvgSpriteMounted);
    }
  }

  return {
    DEFAULT_CRESTS,
    getDefaultCrest,
    createDynamicLeagueCrestSVG,
    createClanEmblemSVG,
    BANNER_ASSETS,
    getBannerAsset,
    generatePlayerAvatar,
    generateMatchScreenshot,
    generateSquadScreenshot,
    TROPHY_3D_TYPES,
    resolveTrophyVisual,
    getTrophySvgSpriteMarkup,
    ensureTrophySvgSpriteMounted,
    medalSvgUseHtml,
    rankSvgHtml,
    navIconSvgHtml,
    vsBroadcastCrestSvgHtml,
    uiIconSvgHtml,
    siRadialGaugeSvgHtml,
    podiumRankBadgeHtml,
    medalCountCapsulesHtml,
    renderTrophy3DPedestalHtml,
    renderUtCardTrophyStripHtml,
    renderVaultTrophyItemHtml
  };
})();
