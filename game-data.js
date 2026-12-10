// Dados padronizados do simulador Clube Gestor FC (Modo Desafio em Turma)

const GAME_CONFIG = {
  TOTAL_ROUNDS: 14,
  INITIAL_CASH: 1200000,
  INITIAL_MEMBERS: 1400,
  INITIAL_MORALE: 72,
  INITIAL_TICKET_PRICE: 50,
  MEMBER_REVENUE_PER_ROUND: 55, // Receita recorrente por sócio por rodada
  LOAN_INTEREST_RATE: 0.08,     // 8% por rodada sobre saldo devedor
  MAX_LOAN_LIMIT: 1500000,
  MIN_SQUAD_SIZE: 13,
  JUDICIAL_RECOVERY_THRESHOLD: -500000,
  BANKRUPTCY_IMMEDIATE_THRESHOLD: -800000,
  MAX_RECOVERY_ROUNDS: 2,
  TRANSFER_WINDOW_ROUNDS: [1, 2, 7, 8], // 4 rodadas de janela aberta por temporada
  CUP_SCHEDULE: [
    { stageIndex: 0, afterRound: 4, name: "Quartas de Final", prizeWin: 250000, prizeParticipation: 50000 },
    { stageIndex: 1, afterRound: 8, name: "Semifinal", prizeWin: 400000, prizeParticipation: 80000 },
    { stageIndex: 2, afterRound: 12, name: "Grande Final", prizeWin: 750000, prizeParticipation: 150000 }
  ]
};

const ROLE_OPTIONS_BY_POS = {
  GOL: ["GOL"],
  DEF: ["ZAG", "LAT"],
  MEI: ["VOL", "MC", "MEI-A"],
  ATA: ["PON", "CA"]
};

const ROLE_LABELS = {
  GOL: "Goleiro",
  ZAG: "Zagueiro",
  LAT: "Lateral",
  VOL: "Volante",
  MC: "Meia Central",
  "MEI-A": "Meia-Atacante",
  PON: "Ponta",
  CA: "Centroavante"
};

// ===================== NACIONALIDADES & BANDEIRAS SVG =====================
const NATIONALITIES_CATALOG = {
  BR: {
    code: "BR", name: "Brasil",
    first: ["Arthur", "Bernardo", "Cauã", "Davi", "Enzo", "Fábio", "Gustavo", "Heitor", "João", "Kaique", "Leonardo", "Murilo", "Nathan", "Otávio", "Paulo", "Rodrigo", "Samuel", "Thiago", "Vinícius", "Wesley", "Danilo", "Luan"],
    last: ["Silva", "Santos", "Oliveira", "Pereira", "Barbosa", "Cardoso", "Correia", "Duarte", "Freitas", "Gomes", "Lopes", "Machado", "Monteiro", "Moreira", "Nunes", "Ramos", "Rezende", "Santana", "Tavares", "Vieira"]
  },
  AR: {
    code: "AR", name: "Argentina",
    first: ["Mateo", "Facundo", "Thiago", "Lautaro", "Franco", "Julián", "Tomás", "Nicolás", "Bautista", "Joaquín"],
    last: ["Giménez", "Morales", "Romero", "Benítez", "Fernández", "Acosta", "Molina", "Peralta", "Sosa", "Medina"]
  },
  UY: {
    code: "UY", name: "Uruguai",
    first: ["Agustín", "Emiliano", "Rodrigo", "Matías", "Federico", "Santiago", "Ignacio", "Maximiliano"],
    last: ["Cabrera", "Suárez", "Valverde", "Rodríguez", "Cáceres", "Olivera", "Bentancur", "Godín"]
  },
  CO: {
    code: "CO", name: "Colômbia",
    first: ["Sebastián", "Juan Pablo", "Andrés", "Camilo", "Luis", "Yerry", "Esteban", "Mateo"],
    last: ["Ospina", "Zapata", "Quintero", "Muriel", "Arias", "Córdoba", "Castaño", "Mojica"]
  },
  CL: {
    code: "CL", name: "Chile",
    first: ["Benjamín", "Cristóbal", "Vicente", "Martín", "Diego", "Esteban"],
    last: ["Rojas", "Muñoz", "Vidal", "Aránguiz", "Castillo", "Paredes"]
  },
  PY: {
    code: "PY", name: "Paraguai",
    first: ["Óscar", "Derlis", "Blas", "Miguel", "Ramón", "Ángel"],
    last: ["Ayala", "Almirón", "Gómez", "Cardozo", "Riveros", "Samudio"]
  },
  PT: {
    code: "PT", name: "Portugal",
    first: ["Diogo", "Gonçalo", "Bernardo", "Rúben", "Tiago", "Nuno", "Rafael"],
    last: ["Almeida", "Ferreira", "Costa", "Neves", "Mendes", "Teixeira", "Carvalho"]
  },
  ES: {
    code: "ES", name: "Espanha",
    first: ["Iker", "Alejandro", "Pablo", "Álvaro", "Sergio", "Hugo", "Adrián"],
    last: ["Navarro", "Serrano", "Domínguez", "Torres", "Vázquez", "Ortega", "Delgado"]
  },
  FR: {
    code: "FR", name: "França",
    first: ["Théo", "Antoine", "Kylian", "Romain", "Hugo", "Mathis", "Jules"],
    last: ["Moreau", "Laurent", "Mercier", "Dupont", "Lefèvre", "Girard", "Benoit"]
  },
  IT: {
    code: "IT", name: "Itália",
    first: ["Lorenzo", "Matteo", "Marco", "Alessandro", "Davide", "Federico"],
    last: ["Conti", "Rossi", "Esposito", "Romano", "Bianchi", "Moretti"]
  },
  NG: {
    code: "NG", name: "Nigéria",
    first: ["Chinedu", "Emeka", "Tunde", "Samuel", "Victor", "Kelechi"],
    last: ["Okafor", "Adeyemi", "Balogun", "Iwobi", "Ndidi", "Chukwu"]
  },
  JP: {
    code: "JP", name: "Japão",
    first: ["Haruto", "Ren", "Daiki", "Takumi", "Yuto", "Kaito"],
    last: ["Tanaka", "Sato", "Nakamura", "Kobayashi", "Kubo", "Endo"]
  },
  MX: {
    code: "MX", name: "México",
    first: ["Diego", "Santiago", "Emilio", "Hirving", "Raúl", "Carlos"],
    last: ["Hernández", "Jiménez", "Lozano", "Guardado", "Vega", "Pineda"]
  }
};

function renderFlagSVG(code = "BR") {
  const nat = NATIONALITIES_CATALOG[code] || NATIONALITIES_CATALOG.BR;
  const c = nat.code;
  let inner = "";
  switch (c) {
    case "BR":
      inner = `<rect width="18" height="12" fill="#009c3b"/><polygon points="9,1.5 16.2,6 9,10.5 1.8,6" fill="#ffdf00"/><circle cx="9" cy="6" r="2.6" fill="#002776"/>`;
      break;
    case "AR":
      inner = `<rect width="18" height="12" fill="#75aadb"/><rect y="4" width="18" height="4" fill="#ffffff"/><circle cx="9" cy="6" r="1.4" fill="#f6b40e"/>`;
      break;
    case "UY":
      inner = `<rect width="18" height="12" fill="#ffffff"/><rect y="2" width="18" height="1.6" fill="#0038a8"/><rect y="5.2" width="18" height="1.6" fill="#0038a8"/><rect y="8.4" width="18" height="1.6" fill="#0038a8"/><rect width="7" height="6" fill="#ffffff"/><circle cx="3.5" cy="3" r="1.6" fill="#fcd116"/>`;
      break;
    case "CO":
      inner = `<rect width="18" height="6" fill="#fcd116"/><rect y="6" width="18" height="3" fill="#003893"/><rect y="9" width="18" height="3" fill="#ce1126"/>`;
      break;
    case "CL":
      inner = `<rect width="18" height="6" fill="#ffffff"/><rect y="6" width="18" height="6" fill="#d52b1e"/><rect width="6" height="6" fill="#0039a6"/><circle cx="3" cy="3" r="1.1" fill="#ffffff"/>`;
      break;
    case "PY":
      inner = `<rect width="18" height="4" fill="#d52b1e"/><rect y="4" width="18" height="4" fill="#ffffff"/><rect y="8" width="18" height="4" fill="#0038a8"/><circle cx="9" cy="6" r="1.1" fill="#facc15"/>`;
      break;
    case "PT":
      inner = `<rect width="7" height="12" fill="#006600"/><rect x="7" width="11" height="12" fill="#ff0000"/><circle cx="7" cy="6" r="2.2" fill="#ffcc00"/>`;
      break;
    case "ES":
      inner = `<rect width="18" height="3" fill="#aa151b"/><rect y="3" width="18" height="6" fill="#f1bf00"/><rect y="9" width="18" height="3" fill="#aa151b"/>`;
      break;
    case "FR":
      inner = `<rect width="6" height="12" fill="#0055a4"/><rect x="6" width="6" height="12" fill="#ffffff"/><rect x="12" width="6" height="12" fill="#ef4135"/>`;
      break;
    case "IT":
      inner = `<rect width="6" height="12" fill="#009246"/><rect x="6" width="6" height="12" fill="#ffffff"/><rect x="12" width="6" height="12" fill="#ce2b37"/>`;
      break;
    case "NG":
      inner = `<rect width="6" height="12" fill="#008751"/><rect x="6" width="6" height="12" fill="#ffffff"/><rect x="12" width="6" height="12" fill="#008751"/>`;
      break;
    case "JP":
      inner = `<rect width="18" height="12" fill="#ffffff"/><circle cx="9" cy="6" r="3.2" fill="#bc002d"/>`;
      break;
    case "MX":
      inner = `<rect width="6" height="12" fill="#006847"/><rect x="6" width="6" height="12" fill="#ffffff"/><rect x="12" width="6" height="12" fill="#ce1126"/><circle cx="9" cy="6" r="1.1" fill="#8b5a2b"/>`;
      break;
    default:
      inner = `<rect width="18" height="12" fill="#009c3b"/>`;
  }
  return `<svg viewBox="0 0 18 12" width="18" height="12" class="flag-svg" title="${nat.name}" aria-label="${nat.name}"><title>${nat.name}</title>${inner}</svg>`;
}

// ===================== CRIADOR DE ESCUDOS (SVG) =====================
const CREST_OPTIONS = {
  shapes: [
    { id: "classic", label: "Clássico" },
    { id: "modern", label: "Moderno" },
    { id: "circle", label: "Circular" },
    { id: "hex", label: "Hexágono" },
    { id: "diamond", label: "Losango" }
  ],
  patterns: [
    { id: "solid", label: "Sólido" },
    { id: "vstripes", label: "Listras Vert." },
    { id: "hstripes", label: "Listras Horiz." },
    { id: "half", label: "Bipartido" },
    { id: "diagonal", label: "Faixa Diag." },
    { id: "checkered", label: "Xadrez" },
    { id: "cross", label: "Cruz" }
  ],
  icons: [
    { id: "initials", label: "Iniciais" },
    { id: "ball", label: "Bola" },
    { id: "star", label: "Estrela" },
    { id: "crown", label: "Coroa" },
    { id: "bolt", label: "Raio" },
    { id: "flame", label: "Chama" },
    { id: "trophy", label: "Troféu" }
  ],
  primaryColors: [
    "#10b981", "#2563eb", "#dc2626", "#d97706",
    "#7c3aed", "#0f172a", "#0891b2", "#db2777"
  ],
  secondaryColors: [
    "#ffffff", "#facc15", "#0f172a", "#38bdf8",
    "#f87171", "#34d399", "#e2e8f0", "#fb923c"
  ]
};

let _crestUidCounter = 0;

function getCrestShapePath(shape) {
  switch (shape) {
    case "modern":
      return "M14,12 Q50,6 86,12 L86,54 C86,74 68,88 50,94 C32,88 14,74 14,54 Z";
    case "circle":
      return "M50,8 A42,42 0 1,0 50,92 A42,42 0 1,0 50,8 Z";
    case "hex":
      return "M50,6 L88,28 L88,72 L50,94 L12,72 L12,28 Z";
    case "diamond":
      return "M50,6 L92,50 L50,94 L8,50 Z";
    case "classic":
    default:
      return "M14,10 L86,10 L86,52 C86,74 66,87 50,94 C34,87 14,74 14,52 Z";
  }
}

function getCrestPatternSVG(pattern, secondary) {
  switch (pattern) {
    case "vstripes":
      return `
        <rect x="20" y="0" width="14" height="100" fill="${secondary}" opacity="0.92"/>
        <rect x="46" y="0" width="14" height="100" fill="${secondary}" opacity="0.92"/>
        <rect x="72" y="0" width="14" height="100" fill="${secondary}" opacity="0.92"/>
      `;
    case "hstripes":
      return `
        <rect x="0" y="22" width="100" height="13" fill="${secondary}" opacity="0.92"/>
        <rect x="0" y="47" width="100" height="13" fill="${secondary}" opacity="0.92"/>
        <rect x="0" y="72" width="100" height="13" fill="${secondary}" opacity="0.92"/>
      `;
    case "half":
      return `<rect x="50" y="0" width="50" height="100" fill="${secondary}" opacity="0.92"/>`;
    case "diagonal":
      return `<polygon points="-10,75 75,-10 102,12 12,102" fill="${secondary}" opacity="0.92"/>`;
    case "checkered":
      return `
        <rect x="0" y="0" width="25" height="25" fill="${secondary}" opacity="0.88"/>
        <rect x="50" y="0" width="25" height="25" fill="${secondary}" opacity="0.88"/>
        <rect x="25" y="25" width="25" height="25" fill="${secondary}" opacity="0.88"/>
        <rect x="75" y="25" width="25" height="25" fill="${secondary}" opacity="0.88"/>
        <rect x="0" y="50" width="25" height="25" fill="${secondary}" opacity="0.88"/>
        <rect x="50" y="50" width="25" height="25" fill="${secondary}" opacity="0.88"/>
        <rect x="25" y="75" width="25" height="25" fill="${secondary}" opacity="0.88"/>
        <rect x="75" y="75" width="25" height="25" fill="${secondary}" opacity="0.88"/>
      `;
    case "cross":
      return `
        <rect x="41" y="0" width="18" height="100" fill="${secondary}" opacity="0.92"/>
        <rect x="0" y="39" width="100" height="18" fill="${secondary}" opacity="0.92"/>
      `;
    case "solid":
    default:
      return `<path d="M50,6 L95,6 L95,95 L50,95 Z" fill="#000000" opacity="0.12"/>`;
  }
}

function getCrestIconSVG(icon, initials, accentColor) {
  const badgeBg = "rgba(15, 23, 42, 0.72)";
  switch (icon) {
    case "ball":
      return `
        <circle cx="50" cy="50" r="19" fill="${accentColor === "#0f172a" ? "#ffffff" : accentColor}" stroke="#0f172a" stroke-width="2.8"/>
        <polygon points="50,38 58,44 55,54 45,54 42,44" fill="#0f172a"/>
        <line x1="50" y1="38" x2="50" y2="31" stroke="#0f172a" stroke-width="2.2"/>
        <line x1="58" y1="44" x2="67" y2="42" stroke="#0f172a" stroke-width="2.2"/>
        <line x1="55" y1="54" x2="62" y2="63" stroke="#0f172a" stroke-width="2.2"/>
        <line x1="45" y1="54" x2="38" y2="63" stroke="#0f172a" stroke-width="2.2"/>
        <line x1="42" y1="44" x2="33" y2="42" stroke="#0f172a" stroke-width="2.2"/>
      `;
    case "star":
      return `
        <circle cx="50" cy="50" r="21" fill="${badgeBg}"/>
        <polygon points="50,31 55.5,43 68.5,44.5 58.8,53.2 61.5,66 50,59.5 38.5,66 41.2,53.2 31.5,44.5 44.5,43"
          fill="${accentColor}" stroke="#0f172a" stroke-width="2" stroke-linejoin="round"/>
      `;
    case "crown":
      return `
        <circle cx="50" cy="50" r="21" fill="${badgeBg}"/>
        <path d="M33,60 L35,41 L44,49 L50,36 L56,49 L65,41 L67,60 Z"
          fill="${accentColor}" stroke="#0f172a" stroke-width="2" stroke-linejoin="round"/>
        <rect x="33" y="61" width="34" height="4" rx="1.5" fill="${accentColor}"/>
      `;
    case "bolt":
      return `
        <circle cx="50" cy="50" r="21" fill="${badgeBg}"/>
        <polygon points="53,29 36,53 49,53 45,71 64,46 51,46"
          fill="${accentColor}" stroke="#0f172a" stroke-width="2" stroke-linejoin="round"/>
      `;
    case "flame":
      return `
        <circle cx="50" cy="50" r="21" fill="${badgeBg}"/>
        <path d="M51,30 C59,39 64,46 62,56 C60,64 55,68 49,68 C41,68 36,61 38,52 C39,46 43,43 44,39 C46,43 47,45 49,45 C48,39 49,34 51,30 Z"
          fill="${accentColor}" stroke="#0f172a" stroke-width="2" stroke-linejoin="round"/>
      `;
    case "trophy":
      return `
        <circle cx="50" cy="50" r="21" fill="${badgeBg}"/>
        <path d="M38,35 L62,35 L60,49 C59,55 55,58 50,58 C45,58 41,55 40,49 Z"
          fill="${accentColor}" stroke="#0f172a" stroke-width="2"/>
        <path d="M38,38 L33,38 C33,46 36,49 40,49 M62,38 L67,38 C67,46 64,49 60,49"
          fill="none" stroke="${accentColor}" stroke-width="2.5"/>
        <rect x="47" y="57" width="6" height="7" fill="${accentColor}"/>
        <rect x="41" y="63" width="18" height="4" rx="1.5" fill="${accentColor}"/>
      `;
    case "initials":
    default:
      return `
        <circle cx="50" cy="50" r="20" fill="${badgeBg}" stroke="rgba(255,255,255,0.45)" stroke-width="1.8"/>
        <text x="50" y="57" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif"
          font-size="21" font-weight="900" fill="${accentColor}" letter-spacing="0.5">${initials}</text>
      `;
  }
}

function renderCrestSVG(crest, initials = "CG", size = 48) {
  const cfg = crest || {
    shape: "classic",
    pattern: "solid",
    icon: "initials",
    primary: "#10b981",
    secondary: "#ffffff",
    iconColor: "#ffffff"
  };
  const clipId = `crest_clip_${++_crestUidCounter}`;
  const shapePath = getCrestShapePath(cfg.shape);
  const patternSvg = getCrestPatternSVG(cfg.pattern, cfg.secondary);
  const iconAccent = cfg.iconColor || (cfg.secondary === "#0f172a" ? "#facc15" : cfg.secondary);
  const iconSvg = getCrestIconSVG(cfg.icon, (initials || "CG").slice(0, 3), iconAccent);

  return `
    <svg viewBox="0 0 100 100" width="${size}" height="${size}" class="crest-svg" aria-hidden="true">
      <defs>
        <clipPath id="${clipId}">
          <path d="${shapePath}"/>
        </clipPath>
      </defs>
      <g clip-path="url(#${clipId})">
        <rect x="0" y="0" width="100" height="100" fill="${cfg.primary}"/>
        ${patternSvg}
      </g>
      <path d="${shapePath}" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="4.2" stroke-linejoin="round"/>
      <path d="${shapePath}" fill="none" stroke="rgba(15,23,42,0.55)" stroke-width="1.4" stroke-linejoin="round"/>
      ${iconSvg}
    </svg>
  `;
}

function generateRandomCrest(rngFn, forcedPrimary = null) {
  const pick = arr => arr[Math.floor(rngFn() * arr.length)];
  const primary = forcedPrimary || pick(CREST_OPTIONS.primaryColors);
  const secPool = CREST_OPTIONS.secondaryColors.filter(c => c.toLowerCase() !== primary.toLowerCase());
  const iconPool = CREST_OPTIONS.secondaryColors.filter(c => c !== "#0f172a");
  return {
    shape: pick(CREST_OPTIONS.shapes).id,
    pattern: pick(CREST_OPTIONS.patterns).id,
    icon: pick(CREST_OPTIONS.icons).id,
    primary,
    secondary: pick(secPool),
    iconColor: pick(iconPool)
  };
}

const DIVISIONS_CATALOG = [
  {
    id: "D",
    name: "Série D",
    badge: "4ª Divisão",
    initialCash: 750000,
    initialMembers: 700,
    ovrOffset: -7,
    tvScale: 0.65,
    promotionPrize: 350000,
    promoteSlots: 2,
    relegateSlots: 0,
    clubs: [
      { id: "ai_1", name: "Esporte Sertão", short: "SER", color: "#d97706", ovr: 64, style: "offensive", prestige: 56 },
      { id: "ai_2", name: "Operário Vale", short: "OPV", color: "#2563eb", ovr: 63, style: "balanced", prestige: 54 },
      { id: "ai_3", name: "Grêmio Planalto", short: "GPL", color: "#15803d", ovr: 61, style: "balanced", prestige: 52 },
      { id: "ai_4", name: "Atlético Interior", short: "ATI", color: "#dc2626", ovr: 60, style: "offensive", prestige: 50 },
      { id: "ai_5", name: "Bandeirante FC", short: "BAN", color: "#7c3aed", ovr: 59, style: "defensive", prestige: 48 },
      { id: "ai_6", name: "Vila Nova Sul", short: "VNS", color: "#0891b2", ovr: 58, style: "balanced", prestige: 46 },
      { id: "ai_7", name: "Real Varzeano", short: "RVA", color: "#475569", ovr: 56, style: "defensive", prestige: 44 }
    ]
  },
  {
    id: "C",
    name: "Série C",
    badge: "3ª Divisão",
    initialCash: 950000,
    initialMembers: 1000,
    ovrOffset: -3,
    tvScale: 0.82,
    promotionPrize: 550000,
    promoteSlots: 2,
    relegateSlots: 2,
    clubs: [
      { id: "ai_1", name: "Nacional Cerrado", short: "NAC", color: "#15803d", ovr: 69, style: "balanced", prestige: 66 },
      { id: "ai_2", name: "Portuguesa Forte", short: "POR", color: "#dc2626", ovr: 67, style: "offensive", prestige: 64 },
      { id: "ai_3", name: "Guarani do Norte", short: "GUA", color: "#0891b2", ovr: 66, style: "balanced", prestige: 62 },
      { id: "ai_4", name: "Desportiva Leste", short: "DES", color: "#d97706", ovr: 65, style: "defensive", prestige: 60 },
      { id: "ai_5", name: "Caxias Metrópole", short: "CAX", color: "#7c3aed", ovr: 64, style: "balanced", prestige: 58 },
      { id: "ai_6", name: "Tupi Esporte", short: "TUP", color: "#2563eb", ovr: 62, style: "offensive", prestige: 56 },
      { id: "ai_7", name: "Ponte Verde", short: "PVE", color: "#475569", ovr: 61, style: "defensive", prestige: 54 }
    ]
  },
  {
    id: "B",
    name: "Série B",
    badge: "2ª Divisão",
    initialCash: 1100000,
    initialMembers: 1300,
    ovrOffset: 0,
    tvScale: 1.0,
    promotionPrize: 850000,
    promoteSlots: 2,
    relegateSlots: 2,
    clubs: [
      { id: "ai_1", name: "Imperial FC", short: "IMP", color: "#dc2626", ovr: 74, style: "offensive", prestige: 82 },
      { id: "ai_2", name: "Atlético Metropolitano", short: "ATM", color: "#2563eb", ovr: 72, style: "balanced", prestige: 78 },
      { id: "ai_3", name: "Real Serra", short: "RSE", color: "#7c3aed", ovr: 70, style: "balanced", prestige: 74 },
      { id: "ai_4", name: "União Litoral", short: "UNL", color: "#0891b2", ovr: 68, style: "offensive", prestige: 70 },
      { id: "ai_5", name: "Ferroviária Sul", short: "FES", color: "#d97706", ovr: 66, style: "defensive", prestige: 66 },
      { id: "ai_6", name: "Juventude Verde", short: "JUV", color: "#15803d", ovr: 65, style: "balanced", prestige: 62 },
      { id: "ai_7", name: "Comercial Esporte", short: "COM", color: "#475569", ovr: 63, style: "defensive", prestige: 58 }
    ]
  },
  {
    id: "A",
    name: "Série A",
    badge: "Elite Nacional",
    initialCash: 1400000,
    initialMembers: 1800,
    ovrOffset: 3,
    tvScale: 1.35,
    promotionPrize: 1200000,
    promoteSlots: 0,
    relegateSlots: 2,
    clubs: [
      { id: "ai_1", name: "Flamengo Imperial", short: "FLI", color: "#dc2626", ovr: 79, style: "offensive", prestige: 94 },
      { id: "ai_2", name: "Palmeiral Paulista", short: "PAL", color: "#15803d", ovr: 78, style: "balanced", prestige: 92 },
      { id: "ai_3", name: "Cruzeiro Celeste", short: "CRU", color: "#2563eb", ovr: 76, style: "balanced", prestige: 88 },
      { id: "ai_4", name: "Atlético Mineiro Sul", short: "AMS", color: "#0f172a", ovr: 75, style: "offensive", prestige: 86 },
      { id: "ai_5", name: "Tricolor Gaúcho", short: "TRG", color: "#0891b2", ovr: 73, style: "balanced", prestige: 84 },
      { id: "ai_6", name: "Botafogo Estrela", short: "BOT", color: "#475569", ovr: 72, style: "offensive", prestige: 80 },
      { id: "ai_7", name: "Bahia Tricolor", short: "BAH", color: "#7c3aed", ovr: 70, style: "defensive", prestige: 76 }
    ]
  }
];

const LIBERTADORES_CLUBS = [
  { id: "lib_1", name: "Boca del Plata (ARG)", short: "BDP", color: "#1d4ed8", ovr: 81, style: "offensive", prestige: 96 },
  { id: "lib_2", name: "River Andino (ARG)", short: "RVA", color: "#dc2626", ovr: 82, style: "offensive", prestige: 97 },
  { id: "lib_3", name: "Peñarol Celeste (URU)", short: "PEN", color: "#d97706", ovr: 78, style: "defensive", prestige: 90 },
  { id: "lib_4", name: "Nacional do Sul (URU)", short: "NAC", color: "#2563eb", ovr: 77, style: "balanced", prestige: 88 },
  { id: "lib_5", name: "Atlético Bogotá (COL)", short: "ATB", color: "#15803d", ovr: 76, style: "offensive", prestige: 86 },
  { id: "lib_6", name: "Colo Cordilheira (CHI)", short: "COL", color: "#0f172a", ovr: 75, style: "balanced", prestige: 84 },
  { id: "lib_7", name: "Olimpia Guaraní (PAR)", short: "OLI", color: "#475569", ovr: 76, style: "defensive", prestige: 85 }
];

const LIBERTADORES_SCHEDULE = [
  { stageIndex: 0, afterRound: 5, name: "Quartas da Libertadores", prizeWin: 450000, prizeParticipation: 120000 },
  { stageIndex: 1, afterRound: 9, name: "Semifinal da Libertadores", prizeWin: 750000, prizeParticipation: 200000 },
  { stageIndex: 2, afterRound: 13, name: "Final da Libertadores", prizeWin: 1500000, prizeParticipation: 350000 }
];

const AI_CLUBS_TEMPLATE = [
  { id: "ai_1", name: "Imperial FC", short: "IMP", color: "#dc2626", ovr: 74, style: "offensive", prestige: 88 },
  { id: "ai_2", name: "Atlético Metropolitano", short: "ATM", color: "#2563eb", ovr: 72, style: "balanced", prestige: 82 },
  { id: "ai_3", name: "Real Serra", short: "RSE", color: "#7c3aed", ovr: 70, style: "balanced", prestige: 76 },
  { id: "ai_4", name: "União Litoral", short: "UNL", color: "#0891b2", ovr: 68, style: "offensive", prestige: 72 },
  { id: "ai_5", name: "Ferroviária Sul", short: "FES", color: "#d97706", ovr: 66, style: "defensive", prestige: 68 },
  { id: "ai_6", name: "Juventude Verde", short: "JUV", color: "#15803d", ovr: 64, style: "balanced", prestige: 62 },
  { id: "ai_7", name: "Comercial Esporte", short: "COM", color: "#475569", ovr: 62, style: "defensive", prestige: 58 }
];

// Elenco inicial padronizado (16 jogadores com funções e nacionalidades, média ~67 OVR)
const INITIAL_SQUAD_TEMPLATE = [
  { name: "Rafael Mendes", nat: "BR", pos: "GOL", role: "GOL", age: 27, ovr: 69, pot: 71, salary: 17000, value: 260000, starter: true },
  { name: "Tiago Costa", nat: "BR", pos: "GOL", role: "GOL", age: 21, ovr: 62, pot: 71, salary: 8500, value: 130000, starter: false },

  { name: "Bruno Rocha", nat: "BR", pos: "DEF", role: "ZAG", age: 28, ovr: 69, pot: 70, salary: 18000, value: 250000, starter: true },
  { name: "Agustín Cabrera", nat: "UY", pos: "DEF", role: "ZAG", age: 24, ovr: 68, pot: 74, salary: 16000, value: 280000, starter: true },
  { name: "Diego Martins", nat: "BR", pos: "DEF", role: "LAT", age: 26, ovr: 67, pot: 70, salary: 15000, value: 230000, starter: true },
  { name: "Caio Nogueira", nat: "BR", pos: "DEF", role: "LAT", age: 22, ovr: 65, pot: 73, salary: 11500, value: 210000, starter: true },
  { name: "Renan Alves", nat: "BR", pos: "DEF", role: "ZAG", age: 29, ovr: 64, pot: 65, salary: 10500, value: 140000, starter: false },

  { name: "Facundo Morales", nat: "AR", pos: "MEI", role: "MEI-A", age: 25, ovr: 70, pot: 75, salary: 21000, value: 340000, starter: true },
  { name: "Gabriel Souza", nat: "BR", pos: "MEI", role: "MC", age: 23, ovr: 68, pot: 76, salary: 17000, value: 310000, starter: true },
  { name: "Igor Teixeira", nat: "BR", pos: "MEI", role: "VOL", age: 27, ovr: 67, pot: 69, salary: 15000, value: 240000, starter: true },
  { name: "Henrique Dias", nat: "BR", pos: "MEI", role: "VOL", age: 20, ovr: 63, pot: 75, salary: 9500, value: 190000, starter: true },
  { name: "Pedro Castro", nat: "BR", pos: "MEI", role: "MC", age: 26, ovr: 63, pot: 66, salary: 10500, value: 150000, starter: false },

  { name: "Felipe Moura", nat: "BR", pos: "ATA", role: "CA", age: 24, ovr: 70, pot: 76, salary: 22500, value: 380000, starter: true },
  { name: "Sebastián Zapata", nat: "CO", pos: "ATA", role: "PON", age: 22, ovr: 67, pot: 75, salary: 16000, value: 290000, starter: true },
  { name: "André Sales", nat: "BR", pos: "ATA", role: "CA", age: 28, ovr: 65, pot: 66, salary: 13000, value: 180000, starter: false },
  { name: "Cauã Ribeiro", nat: "BR", pos: "ATA", role: "PON", age: 19, ovr: 61, pot: 76, salary: 8000, value: 170000, starter: false }
];

// 4 jogadores extras para o Modo Carreira começar com elenco mais fundo (20 jogadores)
const CAREER_EXTRA_SQUAD_TEMPLATE = [
  { name: "Mateus Braga", nat: "BR", pos: "DEF", role: "LAT", age: 21, ovr: 63, pot: 73, salary: 9500, value: 160000, starter: false },
  { name: "Óscar Ayala", nat: "PY", pos: "DEF", role: "ZAG", age: 23, ovr: 62, pot: 70, salary: 9000, value: 150000, starter: false },
  { name: "Guilherme Prado", nat: "BR", pos: "MEI", role: "MEI-A", age: 20, ovr: 63, pot: 75, salary: 9500, value: 175000, starter: false },
  { name: "Diogo Almeida", nat: "PT", pos: "ATA", role: "PON", age: 21, ovr: 62, pot: 74, salary: 9000, value: 165000, starter: false }
];

const FIRST_NAMES = [
  "Arthur", "Bernardo", "Cauã", "Davi", "Enzo", "Fábio", "Gustavo", "Heitor",
  "Ian", "João", "Kaique", "Leonardo", "Murilo", "Nathan", "Otávio", "Paulo",
  "Rodrigo", "Samuel", "Thiago", "Vinícius", "Wesley", "Yuri", "Danilo", "Luan"
];

const LAST_NAMES = [
  "Silva", "Santos", "Oliveira", "Pereira", "Barbosa", "Cardoso", "Correia",
  "Duarte", "Freitas", "Gomes", "Lopes", "Machado", "Monteiro", "Moreira",
  "Nunes", "Pinto", "Ramos", "Rezende", "Santana", "Tavares", "Vieira", "Azevedo"
];

const SPONSORS_CATALOG = [
  {
    id: "banco_seguro",
    name: "Banco Horizonte (Conservador)",
    desc: "Receita fixa previsível toda rodada, sem depender do placar.",
    duration: 5,
    fixedPerRound: 115000,
    winBonus: 15000,
    minMorale: 0
  },
  {
    id: "tech_pulse",
    name: "PulseTech Telecom (Equilibrado)",
    desc: "Bom valor fixo + bônus relevante por cada vitória conquistada.",
    duration: 5,
    fixedPerRound: 85000,
    winBonus: 65000,
    minMorale: 45
  },
  {
    id: "bet_turbo",
    name: "Energético TurboX (Agressivo)",
    desc: "Fixo baixo, mas paga bônus alto por vitória! Ideal se o time estiver vencendo.",
    duration: 4,
    fixedPerRound: 50000,
    winBonus: 135000,
    minMorale: 55
  },
  {
    id: "global_air",
    name: "VooGlobal Airlines (Premium)",
    desc: "Exige torcida engajada (Moral ≥ 75%). Paga alto fixo e ótimo bônus.",
    duration: 6,
    fixedPerRound: 140000,
    winBonus: 60000,
    minMorale: 75
  }
];

const FORMATIONS_CATALOG = {
  "4-4-2": {
    id: "4-4-2",
    label: "4-4-2 Clássico",
    counts: { GOL: 1, DEF: 4, MEI: 4, ATA: 2 },
    atkBonus: 0.4,
    defBonus: 0.4,
    desc: "Equilíbrio entre defesa sólida e dupla de ataque."
  },
  "4-3-3": {
    id: "4-3-3",
    label: "4-3-3 Ofensivo",
    counts: { GOL: 1, DEF: 4, MEI: 3, ATA: 3 },
    atkBonus: 1.4,
    defBonus: -0.3,
    desc: "Pressão alta com 3 atacantes e foco em gols."
  },
  "3-5-2": {
    id: "3-5-2",
    label: "3-5-2 Meio Forte",
    counts: { GOL: 1, DEF: 3, MEI: 5, ATA: 2 },
    atkBonus: 0.7,
    defBonus: 0.3,
    desc: "Domínio do meio-campo com 5 meias e 2 atacantes."
  },
  "4-5-1": {
    id: "4-5-1",
    label: "4-5-1 Retranca",
    counts: { GOL: 1, DEF: 4, MEI: 5, ATA: 1 },
    atkBonus: -0.5,
    defBonus: 1.6,
    desc: "Forte marcação e contra-ataque seguro."
  },
  "3-4-3": {
    id: "3-4-3",
    label: "3-4-3 Ultra-Ofensivo",
    counts: { GOL: 1, DEF: 3, MEI: 4, ATA: 3 },
    atkBonus: 1.9,
    defBonus: -0.9,
    desc: "Máxima agressividade ofensiva, alto risco atrás."
  }
};

const COACHES_CATALOG = [
  {
    id: "coach_base",
    name: "Prof. Sérgio Moura (Interino)",
    style: "Econômico",
    desc: "Técnico da casa com salário baixo. Mantém o grupo organizado sem bônus extras.",
    hireCost: 0,
    salary: 14000,
    ovrBonus: 0,
    atkBonus: 0,
    defBonus: 0,
    growthBonus: 0.05
  },
  {
    id: "coach_youth",
    name: "Camila Duarte (Formadora)",
    style: "Desenvolvimento",
    desc: "Especialista em jovens: acelera muito a evolução (OVR) de atletas até 24 anos.",
    hireCost: 110000,
    salary: 26000,
    ovrBonus: 0.8,
    atkBonus: 0,
    defBonus: 0,
    growthBonus: 0.35
  },
  {
    id: "coach_def",
    name: "Carlos 'Muralha' Pinto",
    style: "Defensivo",
    desc: "Organização defensiva exemplar: forte bônus na defesa e consistência fora de casa.",
    hireCost: 150000,
    salary: 32000,
    ovrBonus: 1.0,
    atkBonus: -0.2,
    defBonus: 2.0,
    growthBonus: 0.1
  },
  {
    id: "coach_atk",
    name: "Diego Montoya (Ofensivo)",
    style: "Futebol Arte",
    desc: "Time agressivo que encanta a torcida (+ataque e +moral por vitória).",
    hireCost: 180000,
    salary: 36000,
    ovrBonus: 1.2,
    atkBonus: 2.1,
    defBonus: -0.3,
    growthBonus: 0.12
  },
  {
    id: "coach_elite",
    name: "Ricardo Valente (Campeão)",
    style: "Elite",
    desc: "Treinador consagrado: eleva o nível de todo o time, mas pesa na folha salarial.",
    hireCost: 320000,
    salary: 54000,
    ovrBonus: 2.6,
    atkBonus: 1.0,
    defBonus: 1.0,
    growthBonus: 0.2
  }
];

const STAFF_CATALOG = [
  {
    id: "fitness",
    name: "🏃 Preparador Físico",
    desc: "Recupera +6% de energia extra para todo o elenco a cada rodada.",
    hireCost: 70000,
    salary: 14000
  },
  {
    id: "analyst",
    name: "📊 Analista de Desempenho",
    desc: "Estuda os rivais e concede +1.5 OVR tático efetivo nas partidas.",
    hireCost: 85000,
    salary: 16000
  },
  {
    id: "scout",
    name: "🔭 Chefe de Scout (Mercado)",
    desc: "Consegue 10% de desconto na compra de jogadores e melhora o mercado.",
    hireCost: 80000,
    salary: 15000
  }
];

const INFRA_CATALOG = {
  stadium: {
    name: "🏟️ Estádio",
    desc: "Aumenta a capacidade máxima de público e o teto de bilheteria em casa.",
    levels: [
      { level: 1, label: "Arena Municipal (8.000 lugares)", capacity: 8000, upkeep: 25000, cost: 0 },
      { level: 2, label: "Estádio Renovado (13.000 lugares)", capacity: 13000, upkeep: 42000, cost: 450000 },
      { level: 3, label: "Arena Moderna (20.000 lugares)", capacity: 20000, upkeep: 68000, cost: 850000 }
    ]
  },
  training: {
    name: "🏋️ CT — Estrutura Geral",
    desc: "Eleva o desempenho geral do time (+OVR) e acelera a evolução de todas as posições.",
    levels: [
      { level: 1, label: "Campo Simples", bonusOvr: 0, growthBonus: 0, upkeep: 15000, cost: 0 },
      { level: 2, label: "CT Profissional", bonusOvr: 1.4, growthBonus: 0.2, upkeep: 30000, cost: 340000 },
      { level: 3, label: "CT de Alta Performance", bonusOvr: 2.8, growthBonus: 0.4, upkeep: 50000, cost: 680000 }
    ]
  },
  ct_defense: {
    name: "🛡️ CT — Setor Defensivo (GOL/DEF)",
    desc: "Foco em goleiros, zagueiros e laterais: acelera evolução defensiva e reduz gols sofridos.",
    levels: [
      { level: 1, label: "Treino Defensivo Básico", sectorBonus: 0, growthBonus: 0, upkeep: 0, cost: 0 },
      { level: 2, label: "Academia de Marcação", sectorBonus: 1.2, growthBonus: 0.28, upkeep: 14000, cost: 220000 },
      { level: 3, label: "Lab. Defensivo de Elite", sectorBonus: 2.5, growthBonus: 0.55, upkeep: 26000, cost: 440000 }
    ]
  },
  ct_midfield: {
    name: "🎯 CT — Setor de Meio-Campo (MEI)",
    desc: "Foco em volantes e meias: acelera evolução de criação/posse e equilibra ataque e defesa.",
    levels: [
      { level: 1, label: "Roda de Bobinho Básica", sectorBonus: 0, growthBonus: 0, upkeep: 0, cost: 0 },
      { level: 2, label: "Centro de Transição", sectorBonus: 1.2, growthBonus: 0.28, upkeep: 14000, cost: 220000 },
      { level: 3, label: "Lab. Tático de Posse", sectorBonus: 2.5, growthBonus: 0.55, upkeep: 26000, cost: 440000 }
    ]
  },
  ct_attack: {
    name: "⚡ CT — Setor Ofensivo (ATA)",
    desc: "Foco em pontas e centroavantes: acelera evolução de finalização e aumenta chances de gol.",
    levels: [
      { level: 1, label: "Treino de Finalização Básico", sectorBonus: 0, growthBonus: 0, upkeep: 0, cost: 0 },
      { level: 2, label: "Clínica de Artilheiros", sectorBonus: 1.2, growthBonus: 0.28, upkeep: 14000, cost: 220000 },
      { level: 3, label: "Lab. Ofensivo de Elite", sectorBonus: 2.5, growthBonus: 0.55, upkeep: 26000, cost: 440000 }
    ]
  },
  medical: {
    name: "🩺 Departamento Médico",
    desc: "Aumenta a recuperação de energia entre rodadas e reduz desgaste físico.",
    levels: [
      { level: 1, label: "Enfermaria Básica", recoveryBonus: 0, upkeep: 10000, cost: 0 },
      { level: 2, label: "Clínica de Fisioterapia", recoveryBonus: 7, upkeep: 22000, cost: 280000 },
      { level: 3, label: "Lab. Biomecânico", recoveryBonus: 14, upkeep: 38000, cost: 560000 }
    ]
  },
  youth: {
    name: "🌱 Academia de Base",
    desc: "Revela jovens com maior OVR e potencial para usar no time ou vender com lucro.",
    levels: [
      { level: 1, label: "Peneira Local", minOvr: 59, maxOvr: 64, upkeep: 10000, cost: 0 },
      { level: 2, label: "Centro de Formação", minOvr: 63, maxOvr: 69, upkeep: 24000, cost: 320000 },
      { level: 3, label: "Fábrica de Craques", minOvr: 67, maxOvr: 74, upkeep: 42000, cost: 650000 }
    ]
  }
};

const MARKETING_CAMPAIGNS = [
  {
    id: "social_ads",
    name: "Campanha Digital Local",
    desc: "Atrai novos sócios-torcedores com investimento acessível.",
    cost: 120000,
    membersGain: 380,
    moraleGain: 5
  },
  {
    id: "retro_jersey",
    name: "Lançamento de Camisa Retrô",
    desc: "Forte apelo emocional com a torcida e salto na base de sócios.",
    cost: 240000,
    membersGain: 820,
    moraleGain: 10
  },
  {
    id: "fan_fest",
    name: "Festival da Torcida & Sócio VIP",
    desc: "Grande ação de branding: eleva muito a receita recorrente.",
    cost: 420000,
    membersGain: 1550,
    moraleGain: 14
  }
];

// Dilemas Empreendedores (disparados em rodadas específicas para todos na mesma turma)
const MANAGEMENT_DILEMMAS = [
  {
    id: "dilemma_r3",
    round: 3,
    title: "Proposta de Patrocínio Polêmico",
    desc: "Uma marca de reputação duvidosa oferece R$ 320.000 à vista por uma ação pontual na camisa. Porém, parte da torcida ameaça boicotar o estádio se o clube aceitar.",
    choices: [
      {
        label: "Aceitar o dinheiro (+R$ 320.000 agora)",
        sub: "Fortalece o caixa imediatamente, mas reduz Moral em -12% e perde 180 sócios.",
        effect: (state) => {
          state.cash += 320000;
          state.morale = clamp(state.morale - 12, 15, 100);
          state.members = Math.max(300, state.members - 180);
          return "Você aceitou o acordo: +R$ 320.000 no caixa, mas a torcida protestou (-12% moral).";
        }
      },
      {
        label: "Recusar em defesa da marca do clube",
        sub: "Não entra dinheiro, mas a torcida elogia a ética (+8% moral e +150 sócios).",
        effect: (state) => {
          state.morale = clamp(state.morale + 8, 15, 100);
          state.members += 150;
          return "Decisão elogiada na imprensa! +8% de moral e +150 novos sócios-torcedores.";
        }
      }
    ]
  },
  {
    id: "dilemma_r6",
    round: 6,
    title: "Proposta Internacional pelo Artilheiro",
    desc: "Um clube estrangeiro observou seu melhor atacante/jogador de maior valor e enviou uma proposta com ágio de 35% acima do valor de mercado!",
    choices: [
      {
        label: "Vender o jogador com ágio de +35%",
        sub: "Excelente lucro financeiro para reinvestir, mas perde força técnica imediata.",
        effect: (state) => {
          const sorted = [...state.squad].filter(p => p.pos !== "GOL").sort((a, b) => b.value - a.value);
          const target = sorted[0];
          if (!target || state.squad.length <= GAME_CONFIG.MIN_SQUAD_SIZE) {
            return "Elenco curto demais para vender agora. A diretoria segurou o atleta.";
          }
          const salePrice = Math.round(target.value * 1.35);
          state.cash += salePrice;
          state.transferNetRound += salePrice;
          state.squad = state.squad.filter(p => p.id !== target.id);
          state.morale = clamp(state.morale - 6, 15, 100);
          autoSelectLineup(state);
          return `${target.name} foi vendido por ${formatMoney(salePrice)}! Caixa reforçado.`;
        }
      },
      {
        label: "Recusar e valorizar o projeto esportivo",
        sub: "Mantém o elenco forte e eleva a moral do grupo (+6% moral).",
        effect: (state) => {
          state.morale = clamp(state.morale + 6, 15, 100);
          return "Você segurou o destaque do time! A torcida e o vestiário aprovaram (+6% moral).";
        }
      }
    ]
  },
  {
    id: "dilemma_r9",
    round: 9,
    title: "Crise no Gramado do Estádio",
    desc: "Fortes chuvas danificaram o gramado. Você pode fazer uma reforma completa de drenagem ou apenas um reparo provisório.",
    choices: [
      {
        label: "Reforma completa (R$ 180.000)",
        sub: "Custo imediato, mas protege a energia do elenco (+8 energia) e agrada a torcida (+5% moral).",
        effect: (state) => {
          state.cash -= 180000;
          state.squad.forEach(p => { p.energy = clamp(p.energy + 8, 30, 100); });
          state.morale = clamp(state.morale + 5, 15, 100);
          return "Gramado impecável! Investimento de R$ 180.000 valorizou o espetáculo.";
        }
      },
      {
        label: "Reparo emergencial barato (R$ 40.000)",
        sub: "Poupa caixa, mas aumenta o desgaste físico dos jogadores (-10 energia).",
        effect: (state) => {
          state.cash -= 40000;
          state.squad.forEach(p => { p.energy = clamp(p.energy - 10, 30, 100); });
          return "Você economizou caixa, mas o gramado pesado desgastou o elenco (-10 energia).";
        }
      }
    ]
  },
  {
    id: "dilemma_r12",
    round: 12,
    title: "Reta Final: Bicho (Premiação Extra) para o Elenco",
    desc: "Faltam apenas 3 rodadas decisivas! O capitão sugere uma premiação coletiva de R$ 160.000 para inflamar o elenco na reta final.",
    choices: [
      {
        label: "Pagar premiação de incentivo (R$ 160.000)",
        sub: "Recupera +15 de energia do elenco e dá +10% de moral para o sprint final.",
        effect: (state) => {
          state.cash -= 160000;
          state.squad.forEach(p => { p.energy = clamp(p.energy + 15, 30, 100); });
          state.morale = clamp(state.morale + 10, 15, 100);
          return "Vestiário pegando fogo! Elenco recuperado e motivado para a reta final.";
        }
      },
      {
        label: "Manter disciplina orçamentária (R$ 0)",
        sub: "Preserva o caixa final e o resultado financeiro, sem bônus extra no vestiário.",
        effect: (state) => {
          state.morale = clamp(state.morale - 3, 15, 100);
          return "Disciplina financeira mantida. O caixa segue protegido para o fechamento.";
        }
      }
    ]
  }
];
