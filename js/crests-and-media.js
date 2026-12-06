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
      </defs>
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
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', ensureTrophySvgSpriteMounted);
    } else {
      ensureTrophySvgSpriteMounted();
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
    renderTrophy3DPedestalHtml,
    renderUtCardTrophyStripHtml,
    renderVaultTrophyItemHtml
  };
})();
