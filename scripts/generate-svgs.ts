import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Central profile configuration for generating Dark Sakura × Rudeus (Mushoku Tensei) SVGs.
 * Edit values here and run: `bun run scripts/generate-svgs.ts`
 */
const PROFILE = {
  name: "Patriot Santosa",
  alias: "Atheo",
  japaneseGreeting: "やっほー!",
  role: "Full-Stack Web Developer",
  subtitle: "Full-Stack Web Developer • Crafting clean interfaces & solid backends ✨",
  mageTitle: "無詠唱 // CHANTLESS FULL-STACK MAGE",
  loreAlias: "泥沼 // Quagmire of Code",
  rank: "S-Rank Adventurer",
  weapon: "Visual Studio Code × Bun",
  passive: "Eye of Foresight (予見眼) — Clean UI & Architecture",
  motto: "Give it my all in this life — keep it simple, ship it fast.",
  footerText: "またね! Thanks for stopping by — feel free to check out my repos!",
};

const THEME = {
  bgDeep: "#0B0914",
  bgMid: "#141026",
  bgCard: "#120E21",
  sakura: "#FF7EB6",
  sakuraSoft: "#FDA4AF",
  mana: "#38BDF8",
  manaBright: "#22D3EE",
  gold: "#FBBF24",
  textMain: "#F8FAFC",
  textMuted: "#94A3B8",
  border: "#2E244D",
};

function escapeXml(str: string): string {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/** Generates polygon points for a regular star/polygon centered at (cx, cy). */
function polygonPoints(
  cx: number,
  cy: number,
  radius: number,
  sides: number,
  rotationDeg = 0,
): string {
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const angle = ((rotationDeg + (360 / sides) * i) * Math.PI) / 180;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    pts.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return pts.join(" ");
}

/** Generates radial tick marks around a magic circle. */
function magicCircleTicks(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  count: number,
  color: string,
  opacity = 0.55,
): string {
  const lines: string[] = [];
  for (let i = 0; i < count; i++) {
    const angle = ((360 / count) * i * Math.PI) / 180;
    const x1 = cx + rInner * Math.cos(angle);
    const y1 = cy + rInner * Math.sin(angle);
    const x2 = cx + rOuter * Math.cos(angle);
    const y2 = cy + rOuter * Math.sin(angle);
    lines.push(
      `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${color}" stroke-width="${i % 3 === 0 ? 1.6 : 0.8}" opacity="${opacity}" />`,
    );
  }
  return lines.join("\n      ");
}

/** Generates a delicate drifting sakura petal SVG group. */
function sakuraPetal(
  id: number,
  x: number,
  y: number,
  scale: number,
  duration: number,
  delay: number,
): string {
  return `<g class="petal p-${id}" style="animation: drift ${duration}s linear ${delay}s infinite;">
    <path d="M0,0 C4,-6 10,-6 12,0 C10,6 4,8 0,12 C-4,8 -10,6 -12,0 C-10,-6 -4,-6 0,0 Z"
      transform="translate(${x}, ${y}) scale(${scale}) rotate(${(id * 37) % 360})"
      fill="url(#sakuraGrad)" opacity="0.82" />
  </g>`;
}

/** Builds the rotating Mushoku Tensei inspired Magic Circle (魔術陣). */
function buildMagicCircle(cx: number, cy: number, scale = 1): string {
  const tri1 = polygonPoints(0, 0, 92, 3, -90);
  const tri2 = polygonPoints(0, 0, 92, 3, 90);
  const sq1 = polygonPoints(0, 0, 74, 4, 0);
  const sq2 = polygonPoints(0, 0, 74, 4, 45);
  const ticks = magicCircleTicks(0, 0, 102, 110, 36, THEME.mana, 0.6);

  return `<g transform="translate(${cx}, ${cy}) scale(${scale})">
    <g class="spin-slow">
      <circle cx="0" cy="0" r="118" fill="none" stroke="${THEME.mana}" stroke-width="1.2" stroke-dasharray="6 5" opacity="0.45" />
      <circle cx="0" cy="0" r="110" fill="none" stroke="${THEME.sakura}" stroke-width="1.4" opacity="0.55" />
      <circle cx="0" cy="0" r="96" fill="none" stroke="${THEME.manaBright}" stroke-width="1" opacity="0.4" />
      ${ticks}
      <polygon points="${tri1}" fill="none" stroke="${THEME.mana}" stroke-width="1.4" opacity="0.7" />
      <polygon points="${tri2}" fill="none" stroke="${THEME.sakura}" stroke-width="1.4" opacity="0.7" />
    </g>
    <g class="spin-reverse">
      <polygon points="${sq1}" fill="none" stroke="${THEME.gold}" stroke-width="1" opacity="0.45" />
      <polygon points="${sq2}" fill="none" stroke="${THEME.manaBright}" stroke-width="1" opacity="0.45" />
      <circle cx="0" cy="0" r="52" fill="none" stroke="${THEME.sakura}" stroke-width="1.2" stroke-dasharray="3 4" opacity="0.7" />
      <circle cx="0" cy="0" r="24" fill="none" stroke="${THEME.mana}" stroke-width="1.5" opacity="0.8" />
    </g>
    <circle cx="0" cy="0" r="8" fill="${THEME.manaBright}" opacity="0.85" filter="url(#glow)" />
    <circle cx="0" cy="0" r="4" fill="${THEME.textMain}" />
  </g>`;
}

function generateHeaderSvg(): string {
  const petals = [
    sakuraPetal(1, 140, -15, 0.55, 11, 0),
    sakuraPetal(2, 320, -25, 0.45, 13, 2),
    sakuraPetal(3, 510, -10, 0.65, 10, 4),
    sakuraPetal(4, 670, -20, 0.4, 14, 1),
    sakuraPetal(5, 810, -15, 0.55, 12, 3),
    sakuraPetal(6, 230, -30, 0.35, 15, 6),
    sakuraPetal(7, 590, -20, 0.5, 11, 5),
  ].join("\n  ");

  return `<svg width="900" height="300" viewBox="0 0 900 300" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="900" y2="300" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${THEME.bgDeep}" />
      <stop offset="55%" stop-color="${THEME.bgMid}" />
      <stop offset="100%" stop-color="#1D1230" />
    </linearGradient>
    <linearGradient id="sakuraGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${THEME.sakura}" />
      <stop offset="100%" stop-color="${THEME.sakuraSoft}" />
    </linearGradient>
    <linearGradient id="titleGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${THEME.textMain}" />
      <stop offset="65%" stop-color="${THEME.sakuraSoft}" />
      <stop offset="100%" stop-color="${THEME.manaBright}" />
    </linearGradient>
    <radialGradient id="manaAura" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${THEME.mana}" stop-opacity="0.22" />
      <stop offset="60%" stop-color="${THEME.sakura}" stop-opacity="0.08" />
      <stop offset="100%" stop-color="${THEME.bgDeep}" stop-opacity="0" />
    </radialGradient>
    <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="4" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <clipPath id="cardClip">
      <rect x="1" y="1" width="898" height="298" rx="18" />
    </clipPath>
  </defs>

  <style>
    .spin-slow { animation: spin 36s linear infinite; transform-origin: 0px 0px; }
    .spin-reverse { animation: spinRev 24s linear infinite; transform-origin: 0px 0px; }
    .pulse { animation: pulse 3.5s ease-in-out infinite; }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes spinRev { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
    @keyframes pulse { 0%, 100% { opacity: 0.7; } 50% { opacity: 1; } }
    @keyframes drift {
      0% { transform: translate(0px, 0px) rotate(0deg); opacity: 0; }
      12% { opacity: 0.85; }
      85% { opacity: 0.85; }
      100% { transform: translate(-75px, 330px) rotate(220deg); opacity: 0; }
    }
    .font-sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
  </style>

  <g clip-path="url(#cardClip)">
    <rect x="0" y="0" width="900" height="300" rx="18" fill="url(#bgGrad)" />

    <!-- Subtle ambient mana aura -->
    <circle cx="715" cy="150" r="210" fill="url(#manaAura)" />
    <circle cx="140" cy="40" r="160" fill="url(#manaAura)" opacity="0.5" />

    <!-- Sakura branch silhouette (top-left) -->
    <path d="M-10,28 C55,22 105,36 165,16 C195,6 225,10 250,0" stroke="#3B234A" stroke-width="3" fill="none" opacity="0.7" />
    <path d="M75,26 C95,44 125,48 150,42" stroke="#3B234A" stroke-width="2" fill="none" opacity="0.6" />
    <circle cx="165" cy="16" r="4" fill="${THEME.sakura}" opacity="0.7" />
    <circle cx="150" cy="42" r="3.5" fill="${THEME.sakuraSoft}" opacity="0.65" />
    <circle cx="110" cy="24" r="3" fill="${THEME.sakura}" opacity="0.5" />

    <!-- Rotating Rudeus Magic Circle -->
    ${buildMagicCircle(715, 150, 1.05)}

    <!-- Drifting Sakura Petals -->
    ${petals}

    <!-- Left Content -->
    <g transform="translate(48, 56)">
      <!-- Top Tag -->
      <rect x="0" y="0" width="290" height="26" rx="13" fill="#1F1738" stroke="${THEME.sakura}" stroke-opacity="0.45" stroke-width="1" />
      <circle cx="15" cy="13" r="4" fill="${THEME.manaBright}" class="pulse" />
      <text x="27" y="17" class="font-mono" font-size="11" font-weight="600" fill="${THEME.sakuraSoft}" letter-spacing="0.8">
        ${escapeXml(PROFILE.mageTitle)}
      </text>

      <!-- Greeting + Name -->
      <text x="0" y="68" class="font-sans" font-size="17" font-weight="600" fill="${THEME.mana}">
        ${escapeXml(PROFILE.japaneseGreeting)} 👋 I&apos;m
      </text>
      <text x="0" y="114" class="font-sans" font-size="42" font-weight="800" fill="url(#titleGrad)" letter-spacing="-0.5">
        ${escapeXml(PROFILE.name)}
      </text>

      <!-- Subtitle -->
      <text x="0" y="146" class="font-sans" font-size="15.5" fill="${THEME.textMuted}">
        ${escapeXml(PROFILE.subtitle)}
      </text>

      <!-- Status Pills -->
      <g transform="translate(0, 174)">
        <rect x="0" y="0" width="142" height="28" rx="8" fill="#161E33" stroke="${THEME.mana}" stroke-opacity="0.45" />
        <text x="12" y="18" class="font-mono" font-size="11.5" fill="${THEME.manaBright}">⚔️ ${escapeXml(PROFILE.rank)}</text>

        <rect x="154" y="0" width="178" height="28" rx="8" fill="#23162E" stroke="${THEME.sakura}" stroke-opacity="0.45" />
        <text x="166" y="18" class="font-mono" font-size="11.5" fill="${THEME.sakuraSoft}">👁️ Eye of Foresight: ON</text>

        <rect x="344" y="0" width="118" height="28" rx="8" fill="#241E14" stroke="${THEME.gold}" stroke-opacity="0.45" />
        <text x="356" y="18" class="font-mono" font-size="11.5" fill="${THEME.gold}">💧 Mana: 100%</text>
      </g>
    </g>
  </g>

  <!-- Outer Frame Border -->
  <rect x="1" y="1" width="898" height="298" rx="18" fill="none" stroke="${THEME.border}" stroke-width="1.5" />
</svg>
`;
}

function generateAdventurerCardSvg(): string {
  return `<svg width="900" height="260" viewBox="0 0 900 260" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="cardBg" x1="0" y1="0" x2="900" y2="260" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0E0B1A" />
      <stop offset="100%" stop-color="#17112B" />
    </linearGradient>
    <linearGradient id="accentBar" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${THEME.sakura}" />
      <stop offset="50%" stop-color="${THEME.mana}" />
      <stop offset="100%" stop-color="${THEME.gold}" />
    </linearGradient>
    <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="3" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>

  <style>
    .spin-emblem { animation: spinE 28s linear infinite; transform-origin: 120px 135px; }
    .eye-pulse { animation: eyePulse 3s ease-in-out infinite; }
    @keyframes spinE { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes eyePulse { 0%, 100% { opacity: 0.75; } 50% { opacity: 1; } }
    .font-sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
  </style>

  <!-- Card Base -->
  <rect x="1" y="1" width="898" height="258" rx="16" fill="url(#cardBg)" stroke="url(#accentBar)" stroke-opacity="0.45" stroke-width="1.5" />

  <!-- Top Guild Header Strip -->
  <rect x="1" y="1" width="898" height="36" rx="16" fill="#18122E" />
  <rect x="1" y="22" width="898" height="15" fill="#18122E" />
  <line x1="1" y1="37" x2="899" y2="37" stroke="${THEME.border}" stroke-width="1" />

  <circle cx="24" cy="19" r="5" fill="${THEME.sakura}" />
  <circle cx="40" cy="19" r="5" fill="${THEME.mana}" />
  <circle cx="56" cy="19" r="5" fill="${THEME.gold}" />
  <text x="76" y="23" class="font-mono" font-size="12" font-weight="600" fill="${THEME.textMuted}">
    ADVENTURER_GUILD_ID // PROFILE.card
  </text>
  <text x="876" y="23" text-anchor="end" class="font-mono" font-size="11.5" fill="${THEME.sakuraSoft}">
    ${escapeXml(PROFILE.loreAlias)}
  </text>

  <!-- Left Emblem: Aqua Heartia Staff + Eye of Foresight -->
  <g>
    <circle cx="120" cy="135" r="74" fill="#130E26" stroke="${THEME.border}" stroke-width="1.5" />
    <g class="spin-emblem">
      <circle cx="120" cy="135" r="66" fill="none" stroke="${THEME.mana}" stroke-width="1" stroke-dasharray="5 5" opacity="0.6" />
      <circle cx="120" cy="135" r="56" fill="none" stroke="${THEME.sakura}" stroke-width="1" opacity="0.5" />
    </g>

    <!-- Stylized Staff (Aqua Heartia) -->
    <line x1="120" y1="86" x2="120" y2="190" stroke="${THEME.gold}" stroke-width="3" stroke-linecap="round" />
    <path d="M105,94 C105,80 135,80 135,94 C135,104 126,110 120,112 C114,110 105,104 105,94 Z"
      fill="none" stroke="${THEME.gold}" stroke-width="2.2" />
    <!-- Aqua Gem -->
    <polygon points="120,85 127,94 120,104 113,94" fill="${THEME.manaBright}" filter="url(#softGlow)" class="eye-pulse" />

    <!-- Eye of Foresight arc -->
    <path d="M90,148 Q120,128 150,148 Q120,168 90,148 Z" fill="#0B0914" fill-opacity="0.85" stroke="${THEME.sakura}" stroke-width="1.6" />
    <circle cx="120" cy="148" r="8" fill="${THEME.mana}" class="eye-pulse" />
    <circle cx="120" cy="148" r="3.5" fill="${THEME.textMain}" />
  </g>

  <!-- Right Details Grid -->
  <g transform="translate(225, 62)">
    <text x="0" y="16" class="font-mono" font-size="11" fill="${THEME.sakura}" letter-spacing="1.2">NAME &amp; ALIAS</text>
    <text x="0" y="38" class="font-sans" font-size="20" font-weight="700" fill="${THEME.textMain}">
      ${escapeXml(PROFILE.name)} <tspan fill="${THEME.manaBright}" font-size="15">(@${escapeXml(PROFILE.alias)})</tspan>
    </text>

    <text x="340" y="16" class="font-mono" font-size="11" fill="${THEME.sakura}" letter-spacing="1.2">CLASS</text>
    <text x="340" y="38" class="font-sans" font-size="15.5" font-weight="600" fill="${THEME.textMain}">
      Full-Stack Mage (Chantless)
    </text>

    <line x1="0" y1="54" x2="640" y2="54" stroke="${THEME.border}" stroke-width="1" />

    <text x="0" y="78" class="font-mono" font-size="11" fill="${THEME.mana}" letter-spacing="1.2">MAIN WEAPON</text>
    <text x="0" y="99" class="font-sans" font-size="14.5" fill="${THEME.textMain}">
      🛠️ ${escapeXml(PROFILE.weapon)}
    </text>

    <text x="340" y="78" class="font-mono" font-size="11" fill="${THEME.mana}" letter-spacing="1.2">PASSIVE SKILL</text>
    <text x="340" y="99" class="font-sans" font-size="14.5" fill="${THEME.textMain}">
      👁️ Clean UI &amp; Solid Architecture
    </text>

    <line x1="0" y1="116" x2="640" y2="116" stroke="${THEME.border}" stroke-width="1" />

    <!-- Motto Quote Box -->
    <rect x="0" y="130" width="640" height="44" rx="10" fill="#17122D" stroke="${THEME.sakura}" stroke-opacity="0.3" />
    <text x="16" y="157" class="font-sans" font-size="13.5" font-style="italic" fill="${THEME.sakuraSoft}">
      &#8220;${escapeXml(PROFILE.motto)}&#8221;
    </text>
  </g>
</svg>
`;
}

function generateFooterSvg(): string {
  const petals = [
    sakuraPetal(1, 110, -10, 0.45, 9, 0),
    sakuraPetal(2, 420, -15, 0.4, 11, 2),
    sakuraPetal(3, 740, -12, 0.5, 10, 1),
  ].join("\n  ");

  return `<svg width="900" height="120" viewBox="0 0 900 120" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="footerBg" x1="0" y1="0" x2="900" y2="120" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${THEME.bgDeep}" />
      <stop offset="50%" stop-color="${THEME.bgMid}" />
      <stop offset="100%" stop-color="${THEME.bgDeep}" />
    </linearGradient>
    <linearGradient id="sakuraGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${THEME.sakura}" />
      <stop offset="100%" stop-color="${THEME.sakuraSoft}" />
    </linearGradient>
    <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${THEME.sakura}" stop-opacity="0" />
      <stop offset="50%" stop-color="${THEME.manaBright}" stop-opacity="0.8" />
      <stop offset="100%" stop-color="${THEME.sakura}" stop-opacity="0" />
    </linearGradient>
    <clipPath id="footerClip">
      <rect x="0" y="0" width="900" height="120" rx="16" />
    </clipPath>
  </defs>

  <style>
    @keyframes drift {
      0% { transform: translate(0px, 0px) rotate(0deg); opacity: 0; }
      15% { opacity: 0.85; }
      85% { opacity: 0.85; }
      100% { transform: translate(-45px, 140px) rotate(180deg); opacity: 0; }
    }
    .font-sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>

  <g clip-path="url(#footerClip)">
    <rect x="0" y="0" width="900" height="120" rx="16" fill="url(#footerBg)" />

    <!-- Layered dark mana waves -->
    <path d="M0,78 C180,52 340,104 540,76 C700,54 810,88 900,72 L900,120 L0,120 Z" fill="#1A1333" opacity="0.7" />
    <path d="M0,92 C220,70 420,112 660,86 C780,74 850,94 900,88 L900,120 L0,120 Z" fill="#23173D" opacity="0.6" />

    <!-- Glowing divider -->
    <rect x="120" y="18" width="660" height="1.5" fill="url(#lineGrad)" />

    ${petals}

    <text x="450" y="60" text-anchor="middle" class="font-sans" font-size="14.5" font-weight="600" fill="${THEME.textMain}">
      ${escapeXml(PROFILE.footerText)} ✨
    </text>
    <text x="450" y="84" text-anchor="middle" class="font-sans" font-size="12" fill="${THEME.sakuraSoft}">
      (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧
    </text>
  </g>
</svg>
`;
}

function loadCharacterDataUri(rootDir: string, filename: string): string {
  const buf = readFileSync(join(rootDir, "assets", "characters", filename));
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const mime = isPng ? "image/png" : "image/jpeg";
  return `data:${mime};base64,${buf.toString("base64")}`;
}

function generateRudeusFamilySvg(rootDir: string): string {
  const petals = [
    sakuraPetal(1, 95, -15, 0.5, 11, 0),
    sakuraPetal(2, 260, -20, 0.4, 13, 2),
    sakuraPetal(3, 450, -10, 0.55, 10, 4),
    sakuraPetal(4, 640, -25, 0.45, 12, 1),
    sakuraPetal(5, 815, -15, 0.5, 14, 3),
    sakuraPetal(6, 360, -30, 0.35, 15, 5),
  ].join("\n  ");

  const cards = [
    {
      name: "Roxy Migurdia",
      title: "Water Queen-Tier Mage",
      file: "roxy.jpg",
      x: 112,
      y: 64,
      w: 152,
      h: 204,
      accent: "#3B82F6",
      badgeBg: "#171E38",
      badgeText: "#93C5FD",
    },
    {
      name: "Sylphiette",
      title: "Guardian Mage",
      file: "sylphy.jpg",
      x: 288,
      y: 64,
      w: 152,
      h: 204,
      accent: "#10B981",
      badgeBg: "#132924",
      badgeText: "#6EE7B7",
    },
    {
      name: "Patriot Santosa",
      title: "Emperor",
      file: "rudeus.jpg",
      x: 464,
      y: 52,
      w: 160,
      h: 216,
      accent: "#F59E0B",
      badgeBg: "#261E14",
      badgeText: "#FCD34D",
    },
    {
      name: "Eris Boreas",
      title: "Sword Queen",
      file: "eris.jpg",
      x: 648,
      y: 64,
      w: 152,
      h: 204,
      accent: "#EF4444",
      badgeBg: "#2B131A",
      badgeText: "#FCA5A5",
    },
  ];

  const clipDefs = cards
    .map(
      (c, i) =>
        `<clipPath id="charClip${i}"><rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="14" /></clipPath>`,
    )
    .join("\n    ");

  const renderedCards = cards
    .map((c, i) => {
      const dataUri = loadCharacterDataUri(rootDir, c.file);
      const cx = c.x + c.w / 2;
      const plateY = c.y + c.h + 12;
      return `
    <!-- ${c.name} -->
    <g>
      <rect x="${c.x - 2}" y="${c.y - 2}" width="${c.w + 4}" height="${c.h + 4}" rx="16" fill="#120E21" stroke="${c.accent}" stroke-opacity="0.65" stroke-width="1.8" />
      <image href="${dataUri}" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" preserveAspectRatio="xMidYMin slice" clip-path="url(#charClip${i})" />
      <rect x="${c.x}" y="${c.y + c.h - 42}" width="${c.w}" height="42" fill="url(#cardFade)" clip-path="url(#charClip${i})" />
      <text x="${cx}" y="${c.y + c.h - 12}" text-anchor="middle" class="font-mono" font-size="10.5" font-weight="600" fill="${c.badgeText}">${escapeXml(c.title)}</text>

      <rect x="${cx - 64}" y="${plateY}" width="128" height="22" rx="11" fill="${c.badgeBg}" stroke="${c.accent}" stroke-opacity="0.6" />
      <text x="${cx}" y="${plateY + 14.5}" text-anchor="middle" class="font-mono" font-size="11" font-weight="600" fill="${c.badgeText}">${escapeXml(c.name)}</text>
    </g>`;
    })
    .join("\n");

  return `<svg width="900" height="330" viewBox="0 0 900 330" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="nightSky" x1="0" y1="0" x2="900" y2="330" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#090712" />
      <stop offset="50%" stop-color="#140F26" />
      <stop offset="100%" stop-color="#1C1230" />
    </linearGradient>
    <linearGradient id="cardFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0B0914" stop-opacity="0" />
      <stop offset="100%" stop-color="#0B0914" stop-opacity="0.88" />
    </linearGradient>
    <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FDA4AF" stop-opacity="0.25" />
      <stop offset="60%" stop-color="#38BDF8" stop-opacity="0.08" />
      <stop offset="100%" stop-color="#090712" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="sakuraGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${THEME.sakura}" />
      <stop offset="100%" stop-color="${THEME.sakuraSoft}" />
    </linearGradient>
    <clipPath id="sceneClip">
      <rect x="1" y="1" width="898" height="328" rx="18" />
    </clipPath>
    ${clipDefs}
  </defs>

  <style>
    @keyframes drift {
      0% { transform: translate(0px, 0px) rotate(0deg); opacity: 0; }
      12% { opacity: 0.85; }
      85% { opacity: 0.85; }
      100% { transform: translate(-70px, 350px) rotate(210deg); opacity: 0; }
    }
    .font-sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
  </style>

  <g clip-path="url(#sceneClip)">
    <rect x="0" y="0" width="900" height="330" rx="18" fill="url(#nightSky)" />

    <!-- Ambient Moon & Sakura Branches -->
    <circle cx="450" cy="110" r="190" fill="url(#moonGlow)" />
    <path d="M-10,34 C60,26 115,44 180,18 C220,4 250,10 285,0" stroke="#341E42" stroke-width="3.5" fill="none" />
    <circle cx="180" cy="18" r="4.5" fill="${THEME.sakura}" opacity="0.75" />
    <path d="M910,30 C840,24 785,42 720,18 C680,4 645,10 615,0" stroke="#341E42" stroke-width="3.5" fill="none" />
    <circle cx="720" cy="18" r="4.5" fill="${THEME.sakura}" opacity="0.75" />

    <!-- Header label -->
    <text x="450" y="32" text-anchor="middle" class="font-mono" font-size="11.5" font-weight="600" fill="${THEME.sakuraSoft}" letter-spacing="1.8">
      Atheo HOUSEHOLD // 泥沼のルーデウス
    </text>

    ${renderedCards}

    <!-- Drifting Sakura Petals -->
    ${petals}
  </g>

  <rect x="1" y="1" width="898" height="328" rx="18" fill="none" stroke="${THEME.border}" stroke-width="1.5" />
</svg>
`;
}

function main(): void {
  const rootDir = join(import.meta.dir, "..");
  const assetsDir = join(rootDir, "assets");
  mkdirSync(assetsDir, { recursive: true });

  const outputs: Array<[string, string]> = [
    ["header.svg", generateHeaderSvg()],
    ["adventurer-card.svg", generateAdventurerCardSvg()],
    ["rudeus-family.svg", generateRudeusFamilySvg(rootDir)],
    ["footer.svg", generateFooterSvg()],
  ];

  for (const [filename, content] of outputs) {
    const outPath = join(assetsDir, filename);
    writeFileSync(outPath, content, "utf-8");
    console.log(`Generated ${outPath}`);
  }
}

main();
