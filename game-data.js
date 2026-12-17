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
  MAX_SQUAD_SIZE: 50,
  MAX_PLAYER_OVR: 99,
  DEBUG_MAX_PLAYER_OVR: 120,
  JUDICIAL_RECOVERY_THRESHOLD: -500000,
  BANKRUPTCY_IMMEDIATE_THRESHOLD: -800000,
  MAX_RECOVERY_ROUNDS: 2,
  TRANSFER_WINDOW_ROUNDS: [1, 2, 7, 8], // 4 rodadas de janela aberta por temporada
  CUP_SCHEDULE: [
    { stageIndex: 0, afterRound: 4, name: "Quartas de Final", prizeWin: 250000, prizeParticipation: 50000 },
    { stageIndex: 1, afterRound: 8, name: "Semifinal", prizeWin: 400000, prizeParticipation: 80000 },
    { stageIndex: 2, afterRound: 12, name: "Grande Final", prizeWin: 750000, prizeParticipation: 150000 }
  ],
  CUP_SCHEDULE_32: [
    { stageIndex: 0, afterRound: 2, name: "1ª Fase (32 avos)", prizeWin: 120000, prizeParticipation: 35000 },
    { stageIndex: 1, afterRound: 5, name: "Oitavas de Final", prizeWin: 200000, prizeParticipation: 50000 },
    { stageIndex: 2, afterRound: 8, name: "Quartas de Final", prizeWin: 320000, prizeParticipation: 70000 },
    { stageIndex: 3, afterRound: 11, name: "Semifinal", prizeWin: 480000, prizeParticipation: 100000 },
    { stageIndex: 4, afterRound: 13, name: "Grande Final", prizeWin: 850000, prizeParticipation: 180000 }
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
  },
  EN: {
    code: "EN", name: "Inglaterra",
    first: ["Jude", "Phil", "Bukayo", "Cole", "Harry", "Declan", "Trent"],
    last: ["Bellingham", "Foden", "Saka", "Palmer", "Kane", "Rice", "Alexander"]
  },
  DE: {
    code: "DE", name: "Alemanha",
    first: ["Jamal", "Florian", "Joshua", "Kai", "Leroy", "Antonio"],
    last: ["Musiala", "Wirtz", "Kimmich", "Havertz", "Sané", "Rüdiger"]
  },
  EG: {
    code: "EG", name: "Egito",
    first: ["Mohamed", "Omar", "Tarek", "Mostafa"],
    last: ["Salah", "Marmoush", "Hamed", "Mohamed"]
  },
  NO: {
    code: "NO", name: "Noruega",
    first: ["Erling", "Martin", "Alexander"],
    last: ["Haaland", "Ødegaard", "Sørloth"]
  },
  BE: {
    code: "BE", name: "Bélgica",
    first: ["Thibaut", "Kevin", "Romelu", "Jeremy"],
    last: ["Courtois", "De Bruyne", "Lukaku", "Doku"]
  },
  HR: {
    code: "HR", name: "Croácia",
    first: ["Luka", "Mateo", "Joško", "Ivan"],
    last: ["Modrić", "Kovačić", "Gvardiol", "Perišić"]
  },
  NL: {
    code: "NL", name: "Holanda",
    first: ["Virgil", "Frenkie", "Cody", "Memphis"],
    last: ["van Dijk", "de Jong", "Gakpo", "Depay"]
  },
  MA: {
    code: "MA", name: "Marrocos",
    first: ["Achraf", "Hakim", "Yassine", "Brahim"],
    last: ["Hakimi", "Ziyech", "Bounou", "Díaz"]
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
    case "EN":
      inner = `<rect width="18" height="12" fill="#ffffff"/><rect x="7.5" width="3" height="12" fill="#ce1124"/><rect y="4.5" width="18" height="3" fill="#ce1124"/>`;
      break;
    case "DE":
      inner = `<rect width="18" height="4" fill="#000000"/><rect y="4" width="18" height="4" fill="#dd0000"/><rect y="8" width="18" height="4" fill="#ffce00"/>`;
      break;
    case "EG":
      inner = `<rect width="18" height="4" fill="#ce1126"/><rect y="4" width="18" height="4" fill="#ffffff"/><rect y="8" width="18" height="4" fill="#000000"/><circle cx="9" cy="6" r="1.2" fill="#c09300"/>`;
      break;
    case "NO":
      inner = `<rect width="18" height="12" fill="#ba0c2f"/><rect x="5" width="3.4" height="12" fill="#ffffff"/><rect y="4.3" width="18" height="3.4" fill="#ffffff"/><rect x="5.9" width="1.6" height="12" fill="#00205b"/><rect y="5.2" width="18" height="1.6" fill="#00205b"/>`;
      break;
    case "BE":
      inner = `<rect width="6" height="12" fill="#000000"/><rect x="6" width="6" height="12" fill="#fae042"/><rect x="12" width="6" height="12" fill="#ed2939"/>`;
      break;
    case "HR":
      inner = `<rect width="18" height="4" fill="#ff0000"/><rect y="4" width="18" height="4" fill="#ffffff"/><rect y="8" width="18" height="4" fill="#171796"/><rect x="7.5" y="4.2" width="3" height="3.6" fill="#ff0000"/>`;
      break;
    case "NL":
      inner = `<rect width="18" height="4" fill="#ae1c28"/><rect y="4" width="18" height="4" fill="#ffffff"/><rect y="8" width="18" height="4" fill="#21468b"/>`;
      break;
    case "MA":
      inner = `<rect width="18" height="12" fill="#c1272d"/><polygon points="9,3 10.2,6.8 6.8,4.6 11.2,4.6 7.8,6.8" fill="none" stroke="#006233" stroke-width="0.9"/>`;
      break;
    default:
      inner = `<rect width="18" height="12" fill="#009c3b"/>`;
  }
  return `<svg viewBox="0 0 18 12" width="18" height="12" class="flag-svg" title="${nat.name}" aria-label="${nat.name}"><title>${nat.name}</title>${inner}</svg>`;
}

// Avatar estilizado ("boneco" do jogador com camisa na cor do clube)
function renderPlayerAvatarSVG(shirtColor = "#10b981", accentColor = "#ffffff", size = 34) {
  return `
    <svg viewBox="0 0 40 40" width="${size}" height="${size}" class="player-avatar-svg" aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="#0f172a" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
      <circle cx="20" cy="14" r="6" fill="#f1c27d"/>
      <path d="M14,12 C14,8 26,8 26,12 C24,10 16,10 14,12 Z" fill="#1e293b"/>
      <path d="M8,35 C9,25 14,22 20,22 C26,22 31,25 32,35 Z" fill="${shirtColor}"/>
      <path d="M17,22 L20,27 L23,22 Z" fill="${accentColor}"/>
    </svg>
  `;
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
      { id: "ai_1", name: "Santa Cruz", short: "STA", color: "#dc2626", ovr: 64, style: "offensive", prestige: 58 },
      { id: "ai_2", name: "Remo", short: "REM", color: "#1e3a8a", ovr: 63, style: "balanced", prestige: 56 },
      { id: "ai_3", name: "Paysandu", short: "PAY", color: "#0284c7", ovr: 62, style: "balanced", prestige: 55 },
      { id: "ai_4", name: "Figueirense", short: "FIG", color: "#0f172a", ovr: 61, style: "offensive", prestige: 52 },
      { id: "ai_5", name: "Náutico", short: "NAU", color: "#b91c1c", ovr: 60, style: "defensive", prestige: 51 },
      { id: "ai_6", name: "Ponte Preta", short: "PON", color: "#334155", ovr: 59, style: "balanced", prestige: 49 },
      { id: "ai_7", name: "América-MG", short: "AMG", color: "#15803d", ovr: 58, style: "defensive", prestige: 48 },
      { id: "ai_8", name: "ABC", short: "ABC", color: "#0f172a", ovr: 57, style: "balanced", prestige: 46 }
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
      { id: "ai_1", name: "Fortaleza", short: "FOR", color: "#1d4ed8", ovr: 69, style: "offensive", prestige: 69 },
      { id: "ai_2", name: "Sport Recife", short: "SPT", color: "#dc2626", ovr: 67, style: "offensive", prestige: 65 },
      { id: "ai_3", name: "Ceará", short: "CEA", color: "#0f172a", ovr: 66, style: "balanced", prestige: 63 },
      { id: "ai_4", name: "Coritiba", short: "CFC", color: "#15803d", ovr: 65, style: "defensive", prestige: 62 },
      { id: "ai_5", name: "Goiás", short: "GOI", color: "#166534", ovr: 64, style: "balanced", prestige: 60 },
      { id: "ai_6", name: "Vitória", short: "VIT", color: "#b91c1c", ovr: 63, style: "offensive", prestige: 59 },
      { id: "ai_7", name: "Juventude", short: "JUV", color: "#15803d", ovr: 62, style: "defensive", prestige: 57 },
      { id: "ai_8", name: "Avaí", short: "AVA", color: "#0284c7", ovr: 61, style: "balanced", prestige: 56 }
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
      { id: "ai_1", name: "Botafogo", short: "BOT", color: "#0f172a", ovr: 74, style: "offensive", prestige: 84 },
      { id: "ai_2", name: "Santos", short: "SAN", color: "#334155", ovr: 72, style: "offensive", prestige: 82 },
      { id: "ai_3", name: "Cruzeiro", short: "CRU", color: "#1d4ed8", ovr: 71, style: "balanced", prestige: 80 },
      { id: "ai_4", name: "Fluminense", short: "FLU", color: "#991b1b", ovr: 70, style: "balanced", prestige: 78 },
      { id: "ai_5", name: "Vasco da Gama", short: "VAS", color: "#1e293b", ovr: 68, style: "defensive", prestige: 76 },
      { id: "ai_6", name: "Bahia", short: "BAH", color: "#2563eb", ovr: 67, style: "offensive", prestige: 74 },
      { id: "ai_7", name: "Athletico-PR", short: "CAP", color: "#dc2626", ovr: 66, style: "defensive", prestige: 72 },
      { id: "ai_8", name: "Criciúma", short: "CRI", color: "#eab308", ovr: 65, style: "balanced", prestige: 68 }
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
      { id: "ai_1", name: "Flamengo", short: "FLA", color: "#dc2626", ovr: 79, style: "offensive", prestige: 96 },
      { id: "ai_2", name: "Palmeiras", short: "PAL", color: "#15803d", ovr: 79, style: "balanced", prestige: 95 },
      { id: "ai_3", name: "Atlético-MG", short: "CAM", color: "#0f172a", ovr: 76, style: "offensive", prestige: 90 },
      { id: "ai_4", name: "São Paulo", short: "SAO", color: "#b91c1c", ovr: 76, style: "balanced", prestige: 90 },
      { id: "ai_5", name: "Corinthians", short: "COR", color: "#1e293b", ovr: 75, style: "offensive", prestige: 92 },
      { id: "ai_6", name: "Internacional", short: "INT", color: "#dc2626", ovr: 74, style: "balanced", prestige: 88 },
      { id: "ai_7", name: "Grêmio", short: "GRE", color: "#0284c7", ovr: 73, style: "defensive", prestige: 88 },
      { id: "ai_8", name: "RB Bragantino", short: "RBB", color: "#e11d48", ovr: 72, style: "offensive", prestige: 80 }
    ]
  }
];

const LIBERTADORES_CLUBS = [
  { id: "lib_1", name: "Boca Juniors (ARG)", short: "BOC", color: "#1d4ed8", ovr: 81, style: "offensive", prestige: 96 },
  { id: "lib_2", name: "River Plate (ARG)", short: "RIV", color: "#dc2626", ovr: 82, style: "offensive", prestige: 97 },
  { id: "lib_3", name: "Peñarol (URU)", short: "PEN", color: "#d97706", ovr: 78, style: "defensive", prestige: 90 },
  { id: "lib_4", name: "Nacional (URU)", short: "NAC", color: "#2563eb", ovr: 77, style: "balanced", prestige: 88 },
  { id: "lib_5", name: "Atlético Nacional (COL)", short: "ATN", color: "#15803d", ovr: 76, style: "offensive", prestige: 86 },
  { id: "lib_6", name: "Colo-Colo (CHI)", short: "COL", color: "#0f172a", ovr: 75, style: "balanced", prestige: 84 },
  { id: "lib_7", name: "Olimpia (PAR)", short: "OLI", color: "#475569", ovr: 76, style: "defensive", prestige: 85 }
];

const LIBERTADORES_SCHEDULE = [
  { stageIndex: 0, afterRound: 5, name: "Quartas da Libertadores", prizeWin: 450000, prizeParticipation: 120000 },
  { stageIndex: 1, afterRound: 9, name: "Semifinal da Libertadores", prizeWin: 750000, prizeParticipation: 200000 },
  { stageIndex: 2, afterRound: 13, name: "Final da Libertadores", prizeWin: 1500000, prizeParticipation: 350000 }
];

// Modo Desafio usa os 7 clubes reais tradicionais da Série B/Elite equilibrada
const AI_CLUBS_TEMPLATE = [
  { id: "ai_1", name: "Flamengo", short: "FLA", color: "#dc2626", ovr: 74, style: "offensive", prestige: 90 },
  { id: "ai_2", name: "Palmeiras", short: "PAL", color: "#15803d", ovr: 72, style: "balanced", prestige: 88 },
  { id: "ai_3", name: "São Paulo", short: "SAO", color: "#b91c1c", ovr: 70, style: "balanced", prestige: 82 },
  { id: "ai_4", name: "Corinthians", short: "COR", color: "#1e293b", ovr: 68, style: "offensive", prestige: 84 },
  { id: "ai_5", name: "Atlético-MG", short: "CAM", color: "#0f172a", ovr: 67, style: "defensive", prestige: 78 },
  { id: "ai_6", name: "Grêmio", short: "GRE", color: "#0284c7", ovr: 65, style: "balanced", prestige: 76 },
  { id: "ai_7", name: "Santos", short: "SAN", color: "#334155", ovr: 64, style: "offensive", prestige: 74 }
];

// Destaques reais por clube rival (usados na aba Estatísticas & Negociações)
const REAL_CLUB_STARS = {
  "Flamengo": [
    { name: "Agustín Rossi", nat: "AR", pos: "GOL", role: "GOL", age: 29 },
    { name: "Léo Ortiz", nat: "BR", pos: "DEF", role: "ZAG", age: 28 },
    { name: "Gerson", nat: "BR", pos: "MEI", role: "MC", age: 27 },
    { name: "Giorgian De Arrascaeta", nat: "UY", pos: "MEI", role: "MEI-A", age: 30 },
    { name: "Pedro", nat: "BR", pos: "ATA", role: "CA", age: 27 },
    { name: "Bruno Henrique", nat: "BR", pos: "ATA", role: "PON", age: 33 }
  ],
  "Palmeiras": [
    { name: "Weverton", nat: "BR", pos: "GOL", role: "GOL", age: 36 },
    { name: "Gustavo Gómez", nat: "PY", pos: "DEF", role: "ZAG", age: 31 },
    { name: "Richard Ríos", nat: "CO", pos: "MEI", role: "VOL", age: 24 },
    { name: "Raphael Veiga", nat: "BR", pos: "MEI", role: "MEI-A", age: 29 },
    { name: "Estêvão", nat: "BR", pos: "ATA", role: "PON", age: 18 },
    { name: "Flaco López", nat: "AR", pos: "ATA", role: "CA", age: 24 }
  ],
  "São Paulo": [
    { name: "Rafael", nat: "BR", pos: "GOL", role: "GOL", age: 35 },
    { name: "Robert Arboleda", nat: "CO", pos: "DEF", role: "ZAG", age: 33 },
    { name: "Pablo Maia", nat: "BR", pos: "MEI", role: "VOL", age: 22 },
    { name: "Lucas Moura", nat: "BR", pos: "MEI", role: "MEI-A", age: 32 },
    { name: "Jonathan Calleri", nat: "AR", pos: "ATA", role: "CA", age: 31 },
    { name: "Luciano", nat: "BR", pos: "ATA", role: "PON", age: 31 }
  ],
  "Corinthians": [
    { name: "Hugo Souza", nat: "BR", pos: "GOL", role: "GOL", age: 25 },
    { name: "Félix Torres", nat: "CO", pos: "DEF", role: "ZAG", age: 27 },
    { name: "Rodrigo Garro", nat: "AR", pos: "MEI", role: "MEI-A", age: 26 },
    { name: "André Carrillo", nat: "CL", pos: "MEI", role: "MC", age: 33 },
    { name: "Yuri Alberto", nat: "BR", pos: "ATA", role: "CA", age: 23 },
    { name: "Memphis Depay", nat: "FR", pos: "ATA", role: "PON", age: 30 }
  ],
  "Atlético-MG": [
    { name: "Everson", nat: "BR", pos: "GOL", role: "GOL", age: 34 },
    { name: "Guilherme Arana", nat: "BR", pos: "DEF", role: "LAT", age: 27 },
    { name: "Alan Franco", nat: "CO", pos: "MEI", role: "VOL", age: 26 },
    { name: "Gustavo Scarpa", nat: "BR", pos: "MEI", role: "MEI-A", age: 30 },
    { name: "Hulk", nat: "BR", pos: "ATA", role: "CA", age: 38 },
    { name: "Paulinho", nat: "BR", pos: "ATA", role: "PON", age: 24 }
  ],
  "Grêmio": [
    { name: "Agustín Marchesín", nat: "AR", pos: "GOL", role: "GOL", age: 36 },
    { name: "Walter Kannemann", nat: "AR", pos: "DEF", role: "ZAG", age: 33 },
    { name: "Mathías Villasanti", nat: "PY", pos: "MEI", role: "VOL", age: 27 },
    { name: "Franco Cristaldo", nat: "AR", pos: "MEI", role: "MEI-A", age: 28 },
    { name: "Martin Braithwaite", nat: "ES", pos: "ATA", role: "CA", age: 33 },
    { name: "Yeferson Soteldo", nat: "CO", pos: "ATA", role: "PON", age: 27 }
  ],
  "Internacional": [
    { name: "Sergio Rochet", nat: "UY", pos: "GOL", role: "GOL", age: 31 },
    { name: "Vitão", nat: "BR", pos: "DEF", role: "ZAG", age: 24 },
    { name: "Thiago Maia", nat: "BR", pos: "MEI", role: "VOL", age: 27 },
    { name: "Alan Patrick", nat: "BR", pos: "MEI", role: "MEI-A", age: 33 },
    { name: "Rafael Borré", nat: "CO", pos: "ATA", role: "CA", age: 29 },
    { name: "Enner Valencia", nat: "CO", pos: "ATA", role: "PON", age: 35 }
  ],
  "Santos": [
    { name: "Gabriel Brazão", nat: "BR", pos: "GOL", role: "GOL", age: 24 },
    { name: "Gil", nat: "BR", pos: "DEF", role: "ZAG", age: 37 },
    { name: "João Schmidt", nat: "BR", pos: "MEI", role: "VOL", age: 31 },
    { name: "Neymar Jr", nat: "BR", pos: "MEI", role: "MEI-A", age: 32 },
    { name: "Guilherme", nat: "BR", pos: "ATA", role: "PON", age: 29 },
    { name: "Marcos Leonardo", nat: "BR", pos: "ATA", role: "CA", age: 21 }
  ],
  "Botafogo": [
    { name: "John", nat: "BR", pos: "GOL", role: "GOL", age: 28 },
    { name: "Bastos", nat: "NG", pos: "DEF", role: "ZAG", age: 33 },
    { name: "Marlon Freitas", nat: "BR", pos: "MEI", role: "VOL", age: 29 },
    { name: "Thiago Almada", nat: "AR", pos: "MEI", role: "MEI-A", age: 23 },
    { name: "Luiz Henrique", nat: "BR", pos: "ATA", role: "PON", age: 23 },
    { name: "Igor Jesus", nat: "BR", pos: "ATA", role: "CA", age: 23 }
  ],
  "Cruzeiro": [
    { name: "Cássio", nat: "BR", pos: "GOL", role: "GOL", age: 37 },
    { name: "William", nat: "BR", pos: "DEF", role: "LAT", age: 29 },
    { name: "Lucas Romero", nat: "AR", pos: "MEI", role: "VOL", age: 30 },
    { name: "Matheus Pereira", nat: "BR", pos: "MEI", role: "MEI-A", age: 28 },
    { name: "Kaio Jorge", nat: "BR", pos: "ATA", role: "CA", age: 22 },
    { name: "Gabriel Veron", nat: "BR", pos: "ATA", role: "PON", age: 22 }
  ],
  "Fluminense": [
    { name: "Fábio", nat: "BR", pos: "GOL", role: "GOL", age: 44 },
    { name: "Thiago Silva", nat: "BR", pos: "DEF", role: "ZAG", age: 40 },
    { name: "André", nat: "BR", pos: "MEI", role: "VOL", age: 23 },
    { name: "PH Ganso", nat: "BR", pos: "MEI", role: "MEI-A", age: 35 },
    { name: "Jhon Arias", nat: "CO", pos: "ATA", role: "PON", age: 27 },
    { name: "Germán Cano", nat: "AR", pos: "ATA", role: "CA", age: 36 }
  ],
  "Vasco da Gama": [
    { name: "Léo Jardim", nat: "BR", pos: "GOL", role: "GOL", age: 29 },
    { name: "Lucas Piton", nat: "BR", pos: "DEF", role: "LAT", age: 24 },
    { name: "Philippe Coutinho", nat: "BR", pos: "MEI", role: "MEI-A", age: 32 },
    { name: "Dimitri Payet", nat: "FR", pos: "MEI", role: "MEI-A", age: 37 },
    { name: "Pablo Vegetti", nat: "AR", pos: "ATA", role: "CA", age: 36 },
    { name: "David", nat: "BR", pos: "ATA", role: "PON", age: 29 }
  ],
  "Bahia": [
    { name: "Marcos Felipe", nat: "BR", pos: "GOL", role: "GOL", age: 28 },
    { name: "Santiago Arias", nat: "CO", pos: "DEF", role: "LAT", age: 32 },
    { name: "Caio Alexandre", nat: "BR", pos: "MEI", role: "VOL", age: 25 },
    { name: "Everton Ribeiro", nat: "BR", pos: "MEI", role: "MEI-A", age: 35 },
    { name: "Cauly", nat: "BR", pos: "MEI", role: "MC", age: 29 },
    { name: "Everaldo", nat: "BR", pos: "ATA", role: "CA", age: 33 }
  ],
  "Athletico-PR": [
    { name: "Bento", nat: "BR", pos: "GOL", role: "GOL", age: 25 },
    { name: "Lucas Esquivel", nat: "AR", pos: "DEF", role: "LAT", age: 23 },
    { name: "Erick", nat: "BR", pos: "MEI", role: "VOL", age: 27 },
    { name: "Bruno Zapelli", nat: "AR", pos: "MEI", role: "MEI-A", age: 22 },
    { name: "Pablo", nat: "BR", pos: "ATA", role: "CA", age: 32 },
    { name: "Agustín Canobbio", nat: "UY", pos: "ATA", role: "PON", age: 26 }
  ],
  "Fortaleza": [
    { name: "João Ricardo", nat: "BR", pos: "GOL", role: "GOL", age: 36 },
    { name: "Tinga", nat: "BR", pos: "DEF", role: "LAT", age: 31 },
    { name: "Hércules", nat: "BR", pos: "MEI", role: "VOL", age: 24 },
    { name: "Tomás Pochettino", nat: "AR", pos: "MEI", role: "MEI-A", age: 28 },
    { name: "Juan Lucero", nat: "AR", pos: "ATA", role: "CA", age: 33 },
    { name: "Yago Pikachu", nat: "BR", pos: "ATA", role: "PON", age: 32 }
  ]
};

// Clubes e Craques Internacionais organizados por País / Liga!
const WORLD_SUPERSTARS_CLUBS = [
  // 🇪🇸 ESPANHA — La Liga
  {
    id: "world_real", league: "🇪🇸 Espanha (La Liga)", name: "Real Madrid (ESP)", short: "RMA", color: "#e2e8f0", ovr: 89, style: "offensive",
    crest: { shape: "classic", pattern: "diagonal", icon: "crown", primary: "#ffffff", secondary: "#1d4ed8", iconColor: "#eab308" },
    players: [
      { id: "ws_vini", name: "Vinícius Jr", nat: "BR", pos: "ATA", role: "PON", age: 24, ovr: 91, pot: 93, value: 4800000, salary: 175000 },
      { id: "ws_mbappe", name: "Kylian Mbappé", nat: "FR", pos: "ATA", role: "CA", age: 26, ovr: 91, pot: 93, value: 4900000, salary: 180000 },
      { id: "ws_bell", name: "Jude Bellingham", nat: "EN", pos: "MEI", role: "MEI-A", age: 21, ovr: 90, pot: 94, value: 4600000, salary: 165000 },
      { id: "ws_courtois", name: "Thibaut Courtois", nat: "BE", pos: "GOL", role: "GOL", age: 32, ovr: 89, pot: 89, value: 3300000, salary: 125000 },
      { id: "ws_modric", name: "Luka Modrić", nat: "HR", pos: "MEI", role: "MC", age: 39, ovr: 86, pot: 86, value: 2100000, salary: 110000 },
      { id: "ws_endrick", name: "Endrick", nat: "BR", pos: "ATA", role: "CA", age: 18, ovr: 81, pot: 91, value: 2400000, salary: 85000 }
    ]
  },
  {
    id: "world_barca", league: "🇪🇸 Espanha (La Liga)", name: "Barcelona (ESP)", short: "BAR", color: "#1d4ed8", ovr: 88, style: "offensive",
    crest: { shape: "modern", pattern: "vstripes", icon: "ball", primary: "#1d4ed8", secondary: "#dc2626", iconColor: "#facc15" },
    players: [
      { id: "ws_yamal", name: "Lamine Yamal", nat: "ES", pos: "ATA", role: "PON", age: 18, ovr: 87, pot: 94, value: 4300000, salary: 140000 },
      { id: "ws_raphinha", name: "Raphinha", nat: "BR", pos: "ATA", role: "PON", age: 28, ovr: 86, pot: 87, value: 3200000, salary: 120000 },
      { id: "ws_pedri", name: "Pedri", nat: "ES", pos: "MEI", role: "MC", age: 22, ovr: 87, pot: 91, value: 3600000, salary: 125000 }
    ]
  },
  {
    id: "world_atleti", league: "🇪🇸 Espanha (La Liga)", name: "Atlético de Madrid (ESP)", short: "ATM", color: "#dc2626", ovr: 85, style: "defensive",
    crest: { shape: "classic", pattern: "vstripes", icon: "star", primary: "#dc2626", secondary: "#ffffff", iconColor: "#1d4ed8" },
    players: [
      { id: "ws_alvarez", name: "Julián Álvarez", nat: "AR", pos: "ATA", role: "CA", age: 25, ovr: 86, pot: 89, value: 3500000, salary: 125000 },
      { id: "ws_griez", name: "Antoine Griezmann", nat: "FR", pos: "MEI", role: "MEI-A", age: 33, ovr: 86, pot: 86, value: 2600000, salary: 115000 }
    ]
  },
  // 🏴󠁧󠁢󠁥󠁮󠁧󠁿 INGLATERRA — Premier League
  {
    id: "world_city", league: "🏴󠁧󠁢󠁥󠁮󠁧󠁿 Inglaterra (Premier League)", name: "Manchester City (ING)", short: "MCI", color: "#38bdf8", ovr: 89, style: "offensive",
    crest: { shape: "circle", pattern: "solid", icon: "bolt", primary: "#38bdf8", secondary: "#ffffff", iconColor: "#0f172a" },
    players: [
      { id: "ws_haaland", name: "Erling Haaland", nat: "NO", pos: "ATA", role: "CA", age: 24, ovr: 91, pot: 93, value: 4800000, salary: 175000 },
      { id: "ws_rodri", name: "Rodri", nat: "ES", pos: "MEI", role: "VOL", age: 28, ovr: 90, pot: 90, value: 4100000, salary: 150000 },
      { id: "ws_foden", name: "Phil Foden", nat: "EN", pos: "MEI", role: "MEI-A", age: 24, ovr: 88, pot: 91, value: 3900000, salary: 140000 },
      { id: "ws_ederson", name: "Ederson", nat: "BR", pos: "GOL", role: "GOL", age: 31, ovr: 87, pot: 87, value: 2800000, salary: 105000 }
    ]
  },
  {
    id: "world_liverpool", league: "🏴󠁧󠁢󠁥󠁮󠁧󠁿 Inglaterra (Premier League)", name: "Liverpool (ING)", short: "LIV", color: "#dc2626", ovr: 88, style: "offensive",
    crest: { shape: "classic", pattern: "solid", icon: "flame", primary: "#dc2626", secondary: "#ffffff", iconColor: "#facc15" },
    players: [
      { id: "ws_salah", name: "Mohamed Salah", nat: "EG", pos: "ATA", role: "PON", age: 32, ovr: 89, pot: 89, value: 3800000, salary: 155000 },
      { id: "ws_alisson", name: "Alisson Becker", nat: "BR", pos: "GOL", role: "GOL", age: 32, ovr: 89, pot: 89, value: 3100000, salary: 115000 },
      { id: "ws_mac", name: "Alexis Mac Allister", nat: "AR", pos: "MEI", role: "MC", age: 26, ovr: 86, pot: 88, value: 3100000, salary: 115000 }
    ]
  },
  {
    id: "world_arsenal", league: "🏴󠁧󠁢󠁥󠁮󠁧󠁿 Inglaterra (Premier League)", name: "Arsenal (ING)", short: "ARS", color: "#dc2626", ovr: 87, style: "balanced",
    crest: { shape: "modern", pattern: "half", icon: "bolt", primary: "#dc2626", secondary: "#ffffff", iconColor: "#facc15" },
    players: [
      { id: "ws_saka", name: "Bukayo Saka", nat: "EN", pos: "ATA", role: "PON", age: 23, ovr: 88, pot: 91, value: 4100000, salary: 145000 },
      { id: "ws_odegaard", name: "Martin Ødegaard", nat: "NO", pos: "MEI", role: "MEI-A", age: 26, ovr: 88, pot: 90, value: 3900000, salary: 140000 },
      { id: "ws_gabriel", name: "Gabriel Magalhães", nat: "BR", pos: "DEF", role: "ZAG", age: 27, ovr: 86, pot: 88, value: 3100000, salary: 110000 }
    ]
  },
  {
    id: "world_chelsea", league: "🏴󠁧󠁢󠁥󠁮󠁧󠁿 Inglaterra (Premier League)", name: "Chelsea (ING)", short: "CHE", color: "#2563eb", ovr: 85, style: "offensive",
    crest: { shape: "circle", pattern: "solid", icon: "crown", primary: "#2563eb", secondary: "#ffffff", iconColor: "#facc15" },
    players: [
      { id: "ws_palmer", name: "Cole Palmer", nat: "EN", pos: "MEI", role: "MEI-A", age: 22, ovr: 87, pot: 91, value: 3800000, salary: 135000 },
      { id: "ws_enzo", name: "Enzo Fernández", nat: "AR", pos: "MEI", role: "MC", age: 24, ovr: 84, pot: 88, value: 2900000, salary: 110000 }
    ]
  },
  // 🇩🇪 ALEMANHA — Bundesliga
  {
    id: "world_bayern", league: "🇩🇪 Alemanha (Bundesliga)", name: "Bayern de Munique (ALE)", short: "BAY", color: "#dc2626", ovr: 88, style: "offensive",
    crest: { shape: "circle", pattern: "checkered", icon: "star", primary: "#dc2626", secondary: "#ffffff", iconColor: "#1d4ed8" },
    players: [
      { id: "ws_kane", name: "Harry Kane", nat: "EN", pos: "ATA", role: "CA", age: 31, ovr: 90, pot: 90, value: 4200000, salary: 160000 },
      { id: "ws_musiala", name: "Jamal Musiala", nat: "DE", pos: "MEI", role: "MEI-A", age: 22, ovr: 88, pot: 93, value: 4200000, salary: 145000 },
      { id: "ws_neuer", name: "Manuel Neuer", nat: "DE", pos: "GOL", role: "GOL", age: 38, ovr: 87, pot: 87, value: 2400000, salary: 115000 },
      { id: "ws_kimmich", name: "Joshua Kimmich", nat: "DE", pos: "DEF", role: "LAT", age: 30, ovr: 87, pot: 87, value: 3200000, salary: 125000 }
    ]
  },
  {
    id: "world_bvb", league: "🇩🇪 Alemanha (Bundesliga)", name: "Borussia Dortmund (ALE)", short: "BVB", color: "#eab308", ovr: 84, style: "offensive",
    crest: { shape: "circle", pattern: "half", icon: "bolt", primary: "#eab308", secondary: "#0f172a", iconColor: "#ffffff" },
    players: [
      { id: "ws_adeyemi", name: "Karim Adeyemi", nat: "DE", pos: "ATA", role: "PON", age: 23, ovr: 83, pot: 88, value: 2500000, salary: 95000 },
      { id: "ws_yan", name: "Yan Couto", nat: "BR", pos: "DEF", role: "LAT", age: 22, ovr: 81, pot: 86, value: 1950000, salary: 80000 }
    ]
  },
  // 🇮🇹 ITÁLIA — Serie A
  {
    id: "world_inter", league: "🇮🇹 Itália (Serie A)", name: "Inter de Milão (ITA)", short: "INT", color: "#1d4ed8", ovr: 87, style: "balanced",
    crest: { shape: "circle", pattern: "vstripes", icon: "crown", primary: "#1d4ed8", secondary: "#0f172a", iconColor: "#facc15" },
    players: [
      { id: "ws_lautaro", name: "Lautaro Martínez", nat: "AR", pos: "ATA", role: "CA", age: 27, ovr: 89, pot: 90, value: 4200000, salary: 155000 },
      { id: "ws_barella", name: "Nicolò Barella", nat: "IT", pos: "MEI", role: "MC", age: 28, ovr: 87, pot: 88, value: 3400000, salary: 125000 }
    ]
  },
  {
    id: "world_milan", league: "🇮🇹 Itália (Serie A)", name: "AC Milan (ITA)", short: "MIL", color: "#dc2626", ovr: 85, style: "offensive",
    crest: { shape: "classic", pattern: "vstripes", icon: "flame", primary: "#dc2626", secondary: "#0f172a", iconColor: "#ffffff" },
    players: [
      { id: "ws_leao", name: "Rafael Leão", nat: "PT", pos: "ATA", role: "PON", age: 25, ovr: 86, pot: 89, value: 3600000, salary: 130000 },
      { id: "ws_theo", name: "Théo Hernández", nat: "FR", pos: "DEF", role: "LAT", age: 27, ovr: 86, pot: 87, value: 3200000, salary: 120000 }
    ]
  },
  {
    id: "world_juve", league: "🇮🇹 Itália (Serie A)", name: "Juventus (ITA)", short: "JUV", color: "#0f172a", ovr: 84, style: "defensive",
    crest: { shape: "modern", pattern: "vstripes", icon: "star", primary: "#0f172a", secondary: "#ffffff", iconColor: "#facc15" },
    players: [
      { id: "ws_bremer", name: "Bremer", nat: "BR", pos: "DEF", role: "ZAG", age: 27, ovr: 86, pot: 88, value: 3100000, salary: 115000 },
      { id: "ws_yildiz", name: "Kenan Yildiz", nat: "DE", pos: "ATA", role: "PON", age: 19, ovr: 81, pot: 89, value: 2200000, salary: 85000 }
    ]
  },
  // 🇫🇷 FRANÇA — Ligue 1
  {
    id: "world_psg", league: "🇫🇷 França (Ligue 1)", name: "PSG (FRA)", short: "PSG", color: "#1e3a8a", ovr: 87, style: "offensive",
    crest: { shape: "circle", pattern: "vstripes", icon: "star", primary: "#1e3a8a", secondary: "#dc2626", iconColor: "#ffffff" },
    players: [
      { id: "ws_marquinhos", name: "Marquinhos", nat: "BR", pos: "DEF", role: "ZAG", age: 30, ovr: 87, pot: 87, value: 2900000, salary: 115000 },
      { id: "ws_dembele", name: "Ousmane Dembélé", nat: "FR", pos: "ATA", role: "PON", age: 27, ovr: 86, pot: 87, value: 3200000, salary: 120000 },
      { id: "ws_vitinha", name: "Vitinha", nat: "PT", pos: "MEI", role: "MC", age: 25, ovr: 86, pot: 89, value: 3300000, salary: 120000 }
    ]
  },
  // 🇸🇦 ARÁBIA SAUDITA & 🇺🇸 EUA
  {
    id: "world_nassr", league: "🇸🇦 Arábia Saudita & 🇺🇸 EUA", name: "Al-Nassr (ARA)", short: "ALN", color: "#eab308", ovr: 83, style: "offensive",
    crest: { shape: "classic", pattern: "half", icon: "crown", primary: "#eab308", secondary: "#1d4ed8", iconColor: "#ffffff" },
    players: [
      { id: "ws_cr7", name: "Cristiano Ronaldo", nat: "PT", pos: "ATA", role: "CA", age: 39, ovr: 89, pot: 89, value: 4000000, salary: 160000 },
      { id: "ws_mane", name: "Sadio Mané", nat: "NG", pos: "ATA", role: "PON", age: 32, ovr: 83, pot: 83, value: 1950000, salary: 90000 }
    ]
  },
  {
    id: "world_hilal", league: "🇸🇦 Arábia Saudita & 🇺🇸 EUA", name: "Al-Hilal (ARA)", short: "ALH", color: "#2563eb", ovr: 84, style: "offensive",
    crest: { shape: "modern", pattern: "diagonal", icon: "star", primary: "#2563eb", secondary: "#ffffff", iconColor: "#facc15" },
    players: [
      { id: "ws_malcom", name: "Malcom", nat: "BR", pos: "ATA", role: "PON", age: 28, ovr: 84, pot: 85, value: 2500000, salary: 105000 },
      { id: "ws_ruben", name: "Rúben Neves", nat: "PT", pos: "MEI", role: "VOL", age: 28, ovr: 84, pot: 85, value: 2600000, salary: 105000 }
    ]
  },
  {
    id: "world_miami", league: "🇸🇦 Arábia Saudita & 🇺🇸 EUA", name: "Inter Miami (EUA)", short: "MIA", color: "#db2777", ovr: 82, style: "offensive",
    crest: { shape: "circle", pattern: "solid", icon: "star", primary: "#db2777", secondary: "#0f172a", iconColor: "#ffffff" },
    players: [
      { id: "ws_messi", name: "Lionel Messi", nat: "AR", pos: "ATA", role: "PON", age: 37, ovr: 90, pot: 90, value: 4200000, salary: 165000 },
      { id: "ws_suarez", name: "Luis Suárez", nat: "UY", pos: "ATA", role: "CA", age: 37, ovr: 84, pot: 84, value: 2100000, salary: 95000 }
    ]
  },
  // 🇦🇷 ARGENTINA & 🇺🇾 URUGUAI
  {
    id: "world_boca", league: "🇦🇷 Argentina & 🇺🇾 Uruguai", name: "Boca Juniors (ARG)", short: "BOC", color: "#1d4ed8", ovr: 81, style: "offensive",
    crest: { shape: "classic", pattern: "hstripes", icon: "star", primary: "#1d4ed8", secondary: "#eab308", iconColor: "#ffffff" },
    players: [
      { id: "ws_cavani", name: "Edinson Cavani", nat: "UY", pos: "ATA", role: "CA", age: 38, ovr: 82, pot: 82, value: 1600000, salary: 85000 },
      { id: "ws_zenon", name: "Kevin Zenón", nat: "AR", pos: "MEI", role: "MEI-A", age: 23, ovr: 80, pot: 86, value: 1850000, salary: 72000 }
    ]
  },
  {
    id: "world_river", league: "🇦🇷 Argentina & 🇺🇾 Uruguai", name: "River Plate (ARG)", short: "RIV", color: "#dc2626", ovr: 82, style: "offensive",
    crest: { shape: "classic", pattern: "diagonal", icon: "initials", primary: "#ffffff", secondary: "#dc2626", iconColor: "#0f172a" },
    players: [
      { id: "ws_mastantuono", name: "Franco Mastantuono", nat: "AR", pos: "MEI", role: "MEI-A", age: 17, ovr: 79, pot: 90, value: 2100000, salary: 65000 },
      { id: "ws_borja", name: "Miguel Borja", nat: "CO", pos: "ATA", role: "CA", age: 32, ovr: 81, pot: 81, value: 1750000, salary: 78000 }
    ]
  },
  // 🏛️ LENDAS DO FUTEBOL (Hall da Fama — acesso restrito a clubes campeões de elite!)
  {
    id: "world_legends_br", league: "🏛️ Lendas do Futebol (Hall da Fama)", name: "Seleção Lendas Brasil", short: "LBR", color: "#eab308", ovr: 95, style: "offensive",
    crest: { shape: "classic", pattern: "diagonal", icon: "crown", primary: "#facc15", secondary: "#16a34a", iconColor: "#1d4ed8" },
    players: [
      { id: "leg_pele", name: "Pelé", nat: "BR", pos: "ATA", role: "CA", age: 24, ovr: 96, pot: 96, value: 8500000, salary: 260000, isLegend: true },
      { id: "leg_r9", name: "Ronaldo Nazário", nat: "BR", pos: "ATA", role: "CA", age: 23, ovr: 95, pot: 95, value: 7800000, salary: 240000, isLegend: true },
      { id: "leg_r10", name: "Ronaldinho Gaúcho", nat: "BR", pos: "MEI", role: "MEI-A", age: 25, ovr: 94, pot: 94, value: 7400000, salary: 230000, isLegend: true },
      { id: "leg_zico", name: "Zico", nat: "BR", pos: "MEI", role: "MEI-A", age: 26, ovr: 93, pot: 93, value: 6800000, salary: 215000, isLegend: true },
      { id: "leg_romario", name: "Romário", nat: "BR", pos: "ATA", role: "CA", age: 27, ovr: 93, pot: 93, value: 6800000, salary: 215000, isLegend: true },
      { id: "leg_kaka", name: "Kaká", nat: "BR", pos: "MEI", role: "MEI-A", age: 25, ovr: 92, pot: 92, value: 6400000, salary: 205000, isLegend: true },
      { id: "leg_rivaldo", name: "Rivaldo", nat: "BR", pos: "ATA", role: "PON", age: 27, ovr: 92, pot: 92, value: 6200000, salary: 200000, isLegend: true },
      { id: "leg_rcarlos", name: "Roberto Carlos", nat: "BR", pos: "DEF", role: "LAT", age: 26, ovr: 92, pot: 92, value: 6100000, salary: 195000, isLegend: true },
      { id: "leg_cafu", name: "Cafu", nat: "BR", pos: "DEF", role: "LAT", age: 27, ovr: 92, pot: 92, value: 6000000, salary: 195000, isLegend: true },
      { id: "leg_adriano", name: "Adriano Imperador", nat: "BR", pos: "ATA", role: "CA", age: 24, ovr: 91, pot: 91, value: 5800000, salary: 190000, isLegend: true }
    ]
  },
  {
    id: "world_legends_eu", league: "🏛️ Lendas do Futebol (Hall da Fama)", name: "Seleção Lendas Europa", short: "LEU", color: "#1e3a8a", ovr: 94, style: "balanced",
    crest: { shape: "modern", pattern: "half", icon: "star", primary: "#1e3a8a", secondary: "#facc15", iconColor: "#ffffff" },
    players: [
      { id: "leg_zidane", name: "Zinedine Zidane", nat: "FR", pos: "MEI", role: "MEI-A", age: 27, ovr: 95, pot: 95, value: 7600000, salary: 235000, isLegend: true },
      { id: "leg_maldini", name: "Paolo Maldini", nat: "IT", pos: "DEF", role: "ZAG", age: 27, ovr: 94, pot: 94, value: 7200000, salary: 225000, isLegend: true },
      { id: "leg_puyol", name: "Carles Puyol", nat: "ES", pos: "DEF", role: "ZAG", age: 28, ovr: 92, pot: 92, value: 6200000, salary: 200000, isLegend: true },
      { id: "leg_ramos", name: "Sergio Ramos", nat: "ES", pos: "DEF", role: "ZAG", age: 28, ovr: 92, pot: 92, value: 6300000, salary: 205000, isLegend: true },
      { id: "leg_kroos", name: "Toni Kroos", nat: "DE", pos: "MEI", role: "MC", age: 28, ovr: 92, pot: 92, value: 6200000, salary: 200000, isLegend: true },
      { id: "leg_beckham", name: "David Beckham", nat: "EN", pos: "MEI", role: "MC", age: 26, ovr: 91, pot: 91, value: 6000000, salary: 195000, isLegend: true }
    ]
  }
];

// Clubes para o Mundial de Clubes (Semifinal contra campeão de outro continente + Final contra um dos 12 gigantes europeus!)
const WORLD_CUP_SEMI_CLUBS = [
  { id: "cwc_hilal", name: "Al-Hilal (ARA)", short: "ALH", color: "#2563eb", ovr: 83, style: "offensive", prestige: 90 },
  { id: "cwc_miami", name: "Inter Miami (EUA)", short: "MIA", color: "#db2777", ovr: 82, style: "offensive", prestige: 90 },
  { id: "cwc_mont", name: "Monterrey (MEX)", short: "MTY", color: "#1e3a8a", ovr: 80, style: "balanced", prestige: 85 },
  { id: "cwc_ahly", name: "Al Ahly (EGI)", short: "AHL", color: "#dc2626", ovr: 80, style: "defensive", prestige: 86 },
  { id: "cwc_urawa", name: "Urawa Reds (JAP)", short: "URA", color: "#b91c1c", ovr: 79, style: "balanced", prestige: 83 }
];

const WORLD_CUP_EURO_FINALISTS = [
  { id: "cwc_real", name: "Real Madrid (ESP)", short: "RMA", color: "#1d4ed8", ovr: 89, style: "offensive", prestige: 99 },
  { id: "cwc_barca", name: "Barcelona (ESP)", short: "BAR", color: "#1d4ed8", ovr: 88, style: "offensive", prestige: 98 },
  { id: "cwc_city", name: "Manchester City (ING)", short: "MCI", color: "#38bdf8", ovr: 89, style: "offensive", prestige: 98 },
  { id: "cwc_liv", name: "Liverpool (ING)", short: "LIV", color: "#dc2626", ovr: 88, style: "offensive", prestige: 98 },
  { id: "cwc_ars", name: "Arsenal (ING)", short: "ARS", color: "#dc2626", ovr: 87, style: "balanced", prestige: 96 },
  { id: "cwc_che", name: "Chelsea (ING)", short: "CHE", color: "#2563eb", ovr: 85, style: "offensive", prestige: 95 },
  { id: "cwc_bay", name: "Bayern de Munique (ALE)", short: "BAY", color: "#dc2626", ovr: 88, style: "offensive", prestige: 98 },
  { id: "cwc_bvb", name: "Borussia Dortmund (ALE)", short: "BVB", color: "#eab308", ovr: 85, style: "offensive", prestige: 94 },
  { id: "cwc_int", name: "Inter de Milão (ITA)", short: "INT", color: "#1d4ed8", ovr: 87, style: "balanced", prestige: 96 },
  { id: "cwc_mil", name: "AC Milan (ITA)", short: "MIL", color: "#dc2626", ovr: 85, style: "offensive", prestige: 96 },
  { id: "cwc_juv", name: "Juventus (ITA)", short: "JUV", color: "#0f172a", ovr: 85, style: "defensive", prestige: 95 },
  { id: "cwc_psg", name: "PSG (FRA)", short: "PSG", color: "#1e3a8a", ovr: 87, style: "offensive", prestige: 96 }
];

// 16 Seleções para a Copa do Mundo (disputada em temporadas múltiplas de 4: T4, T8, T12...)
const WORLD_CUP_NATIONS = [
  { id: "nat_BR", nat: "BR", name: "Seleção Brasileira", short: "BRA", color: "#eab308", ovr: 86, style: "offensive", crest: { shape: "classic", pattern: "diagonal", icon: "star", primary: "#facc15", secondary: "#16a34a", iconColor: "#1d4ed8" } },
  { id: "nat_AR", nat: "AR", name: "Argentina", short: "ARG", color: "#38bdf8", ovr: 88, style: "offensive", crest: { shape: "classic", pattern: "vstripes", icon: "star", primary: "#75aadb", secondary: "#ffffff", iconColor: "#facc15" } },
  { id: "nat_FR", nat: "FR", name: "França", short: "FRA", color: "#1d4ed8", ovr: 88, style: "offensive", crest: { shape: "modern", pattern: "half", icon: "crown", primary: "#1d4ed8", secondary: "#dc2626", iconColor: "#ffffff" } },
  { id: "nat_ES", nat: "ES", name: "Espanha", short: "ESP", color: "#dc2626", ovr: 88, style: "offensive", crest: { shape: "classic", pattern: "solid", icon: "crown", primary: "#dc2626", secondary: "#facc15", iconColor: "#facc15" } },
  { id: "nat_EN", nat: "EN", name: "Inglaterra", short: "ING", color: "#ffffff", ovr: 86, style: "balanced", crest: { shape: "classic", pattern: "solid", icon: "crown", primary: "#ffffff", secondary: "#dc2626", iconColor: "#1d4ed8" } },
  { id: "nat_DE", nat: "DE", name: "Alemanha", short: "ALE", color: "#0f172a", ovr: 86, style: "offensive", crest: { shape: "circle", pattern: "hstripes", icon: "star", primary: "#ffffff", secondary: "#0f172a", iconColor: "#eab308" } },
  { id: "nat_IT", nat: "IT", name: "Itália", short: "ITA", color: "#2563eb", ovr: 84, style: "defensive", crest: { shape: "modern", pattern: "solid", icon: "star", primary: "#2563eb", secondary: "#16a34a", iconColor: "#ffffff" } },
  { id: "nat_PT", nat: "PT", name: "Portugal", short: "POR", color: "#dc2626", ovr: 86, style: "offensive", crest: { shape: "classic", pattern: "half", icon: "crown", primary: "#dc2626", secondary: "#16a34a", iconColor: "#facc15" } },
  { id: "nat_UY", nat: "UY", name: "Uruguai", short: "URU", color: "#38bdf8", ovr: 84, style: "defensive", crest: { shape: "classic", pattern: "solid", icon: "star", primary: "#38bdf8", secondary: "#0f172a", iconColor: "#facc15" } },
  { id: "nat_CO", nat: "CO", name: "Colômbia", short: "COL", color: "#eab308", ovr: 83, style: "offensive", crest: { shape: "circle", pattern: "hstripes", icon: "flame", primary: "#facc15", secondary: "#1d4ed8", iconColor: "#dc2626" } },
  { id: "nat_BE", nat: "BE", name: "Bélgica", short: "BEL", color: "#dc2626", ovr: 83, style: "balanced", crest: { shape: "modern", pattern: "diagonal", icon: "bolt", primary: "#dc2626", secondary: "#0f172a", iconColor: "#facc15" } },
  { id: "nat_HR", nat: "HR", name: "Croácia", short: "CRO", color: "#dc2626", ovr: 83, style: "balanced", crest: { shape: "classic", pattern: "checkered", icon: "crown", primary: "#dc2626", secondary: "#ffffff", iconColor: "#1d4ed8" } },
  { id: "nat_NL", nat: "NL", name: "Holanda", short: "HOL", color: "#f97316", ovr: 85, style: "offensive", crest: { shape: "circle", pattern: "solid", icon: "flame", primary: "#f97316", secondary: "#0f172a", iconColor: "#ffffff" } },
  { id: "nat_JP", nat: "JP", name: "Japão", short: "JAP", color: "#1d4ed8", ovr: 81, style: "balanced", crest: { shape: "circle", pattern: "solid", icon: "bolt", primary: "#1d4ed8", secondary: "#ffffff", iconColor: "#dc2626" } },
  { id: "nat_MX", nat: "MX", name: "México", short: "MEX", color: "#16a34a", ovr: 80, style: "balanced", crest: { shape: "classic", pattern: "vstripes", icon: "star", primary: "#16a34a", secondary: "#dc2626", iconColor: "#ffffff" } },
  { id: "nat_MA", nat: "MA", name: "Marrocos", short: "MAR", color: "#b91c1c", ovr: 82, style: "defensive", crest: { shape: "modern", pattern: "solid", icon: "star", primary: "#b91c1c", secondary: "#15803d", iconColor: "#facc15" } }
];

// Ligas Jogáveis (o aluno pode escolher disputar no Brasil ou numa liga europeia!)
const PLAYABLE_LEAGUES_CATALOG = {
  BR: {
    id: "BR",
    flag: "🇧🇷",
    shortLabel: "🇧🇷 BR",
    name: "Brasil (Brasileirão)",
    leagueTitle: "Campeonato Brasileiro",
    cupName: "Copa do Brasil",
    intlCupName: "Copa Libertadores",
    isEuropean: false
  },
  ES: {
    id: "ES",
    flag: "🇪🇸",
    shortLabel: "🇪🇸 ESP",
    name: "Espanha (La Liga)",
    leagueTitle: "La Liga (Espanha)",
    cupName: "Copa del Rey",
    intlCupName: "UEFA Champions League",
    isEuropean: true,
    initialCash: 2200000,
    initialMembers: 3200,
    tvQuota: 145000,
    prizeTitle: 1400000,
    squadOvrBoost: 7,
    rivals: [
      { id: "es_rma", name: "Real Madrid", short: "RMA", color: "#1d4ed8", ovr: 86, style: "offensive", prestige: 99 },
      { id: "es_bar", name: "Barcelona", short: "BAR", color: "#dc2626", ovr: 85, style: "offensive", prestige: 98 },
      { id: "es_atm", name: "Atlético de Madrid", short: "ATM", color: "#b91c1c", ovr: 83, style: "defensive", prestige: 93 },
      { id: "es_ath", name: "Athletic Bilbao", short: "ATH", color: "#dc2626", ovr: 79, style: "balanced", prestige: 84 },
      { id: "es_rso", name: "Real Sociedad", short: "RSO", color: "#2563eb", ovr: 78, style: "balanced", prestige: 82 },
      { id: "es_vil", name: "Villarreal", short: "VIL", color: "#eab308", ovr: 78, style: "offensive", prestige: 82 },
      { id: "es_bet", name: "Real Betis", short: "BET", color: "#16a34a", ovr: 77, style: "offensive", prestige: 80 }
    ]
  },
  EN: {
    id: "EN",
    flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    shortLabel: "🏴 ING",
    name: "Inglaterra (Premier League)",
    leagueTitle: "Premier League (Inglaterra)",
    cupName: "FA Cup",
    intlCupName: "UEFA Champions League",
    isEuropean: true,
    initialCash: 2400000,
    initialMembers: 3600,
    tvQuota: 160000,
    prizeTitle: 1550000,
    squadOvrBoost: 7,
    rivals: [
      { id: "en_mci", name: "Manchester City", short: "MCI", color: "#38bdf8", ovr: 86, style: "offensive", prestige: 98 },
      { id: "en_liv", name: "Liverpool", short: "LIV", color: "#dc2626", ovr: 85, style: "offensive", prestige: 98 },
      { id: "en_ars", name: "Arsenal", short: "ARS", color: "#ef4444", ovr: 84, style: "balanced", prestige: 95 },
      { id: "en_che", name: "Chelsea", short: "CHE", color: "#2563eb", ovr: 82, style: "offensive", prestige: 92 },
      { id: "en_mun", name: "Manchester United", short: "MUN", color: "#b91c1c", ovr: 80, style: "balanced", prestige: 94 },
      { id: "en_tot", name: "Tottenham", short: "TOT", color: "#1e3a8a", ovr: 79, style: "offensive", prestige: 86 },
      { id: "en_new", name: "Newcastle", short: "NEW", color: "#0f172a", ovr: 79, style: "defensive", prestige: 84 }
    ]
  },
  IT: {
    id: "IT",
    flag: "🇮🇹",
    shortLabel: "🇮🇹 ITA",
    name: "Itália (Serie A)",
    leagueTitle: "Serie A (Itália)",
    cupName: "Coppa Italia",
    intlCupName: "UEFA Champions League",
    isEuropean: true,
    initialCash: 2100000,
    initialMembers: 3000,
    tvQuota: 135000,
    prizeTitle: 1300000,
    squadOvrBoost: 6,
    rivals: [
      { id: "it_int", name: "Inter de Milão", short: "INT", color: "#1d4ed8", ovr: 85, style: "balanced", prestige: 96 },
      { id: "it_mil", name: "AC Milan", short: "MIL", color: "#dc2626", ovr: 83, style: "offensive", prestige: 96 },
      { id: "it_juv", name: "Juventus", short: "JUV", color: "#0f172a", ovr: 83, style: "defensive", prestige: 95 },
      { id: "it_nap", name: "Napoli", short: "NAP", color: "#0284c7", ovr: 81, style: "offensive", prestige: 88 },
      { id: "it_ata", name: "Atalanta", short: "ATA", color: "#1e3a8a", ovr: 80, style: "offensive", prestige: 84 },
      { id: "it_rom", name: "AS Roma", short: "ROM", color: "#991b1b", ovr: 79, style: "balanced", prestige: 86 },
      { id: "it_laz", name: "Lazio", short: "LAZ", color: "#38bdf8", ovr: 78, style: "balanced", prestige: 83 }
    ]
  }
};

// Renderiza SVG dinâmico do Estádio do clube que evolui visualmente conforme as melhorias!
function renderStadiumSVG(infra = {}, crest = {}, clubName = "Arena") {
  const stLvl = infra.stadium || 1;
  const vipLvl = infra.vip_boxes || 1;
  const shopLvl = infra.club_shop || 1;
  const foodLvl = infra.food_court || 1;
  const lightLvl = infra.pitch_lights || 1;
  const primary = (crest && crest.primary) || "#10b981";
  const secondary = (crest && crest.secondary) || "#facc15";

  const pitchColor1 = lightLvl >= 3 ? "#15803d" : "#166534";
  const pitchColor2 = lightLvl >= 3 ? "#16a34a" : "#15803d";

  return `
    <svg viewBox="0 0 520 230" class="stadium-svg" role="img" aria-label="Estádio do ${clubName}">
      <defs>
        <linearGradient id="stBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
        <radialGradient id="ledGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.75"/>
          <stop offset="100%" stop-color="#fef08a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="520" height="230" rx="14" fill="url(#stBg)"/>

      <!-- Praça de Alimentação & Estacionamento (fora do anel) -->
      ${foodLvl >= 2 ? `
        <rect x="14" y="156" width="84" height="58" rx="8" fill="#334155" stroke="#64748b" stroke-width="1.5"/>
        <text x="56" y="180" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">🍔 Praça</text>
        <text x="56" y="196" text-anchor="middle" fill="#94a3b8" font-size="9">Nv.${foodLvl} • P</text>
      ` : ""}
      ${foodLvl >= 3 ? `
        <rect x="14" y="16" width="84" height="44" rx="8" fill="#1e293b" stroke="#64748b" stroke-width="1.2"/>
        <text x="56" y="42" text-anchor="middle" fill="#cbd5e1" font-size="10" font-weight="700">🅿️ Estacion.</text>
      ` : ""}

      <!-- Loja Oficial do Clube -->
      ${shopLvl >= 2 ? `
        <rect x="422" y="156" width="84" height="58" rx="8" fill="${primary}" fill-opacity="0.28" stroke="${primary}" stroke-width="1.6"/>
        <text x="464" y="180" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">👕 Loja</text>
        <text x="464" y="196" text-anchor="middle" fill="${secondary}" font-size="9" font-weight="700">Nv.${shopLvl} Oficial</text>
      ` : ""}

      <!-- Anel Externo do Estádio (cresce conforme Nível 1 -> 4) -->
      ${stLvl >= 4 ? `
        <rect x="96" y="10" width="328" height="210" rx="46" fill="#334155" stroke="${primary}" stroke-width="3.5"/>
        <rect x="108" y="20" width="304" height="190" rx="38" fill="#1e293b" stroke="${secondary}" stroke-width="1.5" stroke-dasharray="6 4"/>
      ` : stLvl === 3 ? `
        <rect x="106" y="16" width="308" height="198" rx="36" fill="#334155" stroke="${primary}" stroke-width="2.5"/>
      ` : stLvl === 2 ? `
        <rect x="122" y="26" width="276" height="178" rx="22" fill="#273449" stroke="#64748b" stroke-width="2"/>
      ` : `
        <rect x="142" y="40" width="236" height="150" rx="10" fill="#1e293b" stroke="#475569" stroke-width="1.5"/>
      `}

      <!-- Arquibancadas coloridas nas cores do clube -->
      ${stLvl >= 1 ? `<rect x="160" y="28" width="200" height="16" rx="4" fill="${primary}" fill-opacity="0.85"/>` : ""}
      ${stLvl >= 2 ? `<rect x="160" y="186" width="200" height="16" rx="4" fill="${primary}" fill-opacity="0.85"/>` : ""}
      ${stLvl >= 3 ? `
        <rect x="118" y="56" width="18" height="118" rx="6" fill="${secondary}" fill-opacity="0.8"/>
        <rect x="384" y="56" width="18" height="118" rx="6" fill="${secondary}" fill-opacity="0.8"/>
      ` : ""}

      <!-- Camarotes VIP Dourados -->
      ${vipLvl >= 2 ? `
        <rect x="188" y="22" width="144" height="11" rx="4" fill="#facc15" stroke="#854d0e" stroke-width="1"/>
        <text x="260" y="30" text-anchor="middle" fill="#0f172a" font-size="8" font-weight="800">🥂 CAMAROTES VIP NV.${vipLvl}</text>
      ` : ""}

      <!-- Telão Gigante (Estádio Nv 4) -->
      ${stLvl >= 4 ? `
        <rect x="215" y="198" width="90" height="16" rx="4" fill="#020617" stroke="#38bdf8" stroke-width="1.4"/>
        <text x="260" y="209" text-anchor="middle" fill="#38bdf8" font-size="8.5" font-weight="800">📺 ${clubName.slice(0, 12).toUpperCase()}</text>
      ` : ""}

      <!-- Gramado com faixas -->
      <rect x="150" y="52" width="220" height="126" rx="6" fill="${pitchColor1}" stroke="#ffffff" stroke-width="2"/>
      <rect x="172" y="52" width="22" height="126" fill="${pitchColor2}" fill-opacity="0.45"/>
      <rect x="216" y="52" width="22" height="126" fill="${pitchColor2}" fill-opacity="0.45"/>
      <rect x="260" y="52" width="22" height="126" fill="${pitchColor2}" fill-opacity="0.45"/>
      <rect x="304" y="52" width="22" height="126" fill="${pitchColor2}" fill-opacity="0.45"/>
      <rect x="348" y="52" width="22" height="126" fill="${pitchColor2}" fill-opacity="0.45"/>
      <!-- Linhas do campo -->
      <line x1="260" y1="52" x2="260" y2="178" stroke="#ffffff" stroke-width="1.6"/>
      <circle cx="260" cy="115" r="22" fill="none" stroke="#ffffff" stroke-width="1.6"/>
      <circle cx="260" cy="115" r="2.5" fill="#ffffff"/>
      <rect x="150" y="83" width="26" height="64" fill="none" stroke="#ffffff" stroke-width="1.5"/>
      <rect x="344" y="83" width="26" height="64" fill="none" stroke="#ffffff" stroke-width="1.5"/>

      <!-- Torres de Iluminação LED -->
      ${lightLvl >= 2 ? `
        <circle cx="136" cy="42" r="${lightLvl >= 3 ? 22 : 13}" fill="url(#ledGlow)"/>
        <circle cx="384" cy="42" r="${lightLvl >= 3 ? 22 : 13}" fill="url(#ledGlow)"/>
        <circle cx="136" cy="188" r="${lightLvl >= 3 ? 22 : 13}" fill="url(#ledGlow)"/>
        <circle cx="384" cy="188" r="${lightLvl >= 3 ? 22 : 13}" fill="url(#ledGlow)"/>
        <circle cx="136" cy="42" r="4.5" fill="#fef08a"/>
        <circle cx="384" cy="42" r="4.5" fill="#fef08a"/>
        <circle cx="136" cy="188" r="4.5" fill="#fef08a"/>
        <circle cx="384" cy="188" r="4.5" fill="#fef08a"/>
      ` : ""}
    </svg>
  `;
}

// Renderiza SVG exclusivo de cada taça para a Sala de Troféus
function renderTrophySVG(title = "", locked = false) {
  const t = (title || "").toLowerCase();
  const isFifaWc = t.includes("copa do mundo");
  const isWorld = isFifaWc || t.includes("mundial");
  const isIntl = t.includes("libertadores") || t.includes("champions");
  const isCup = !isFifaWc && (t.includes("copa") || t.includes("fa cup") || t.includes("coppa"));
  const isLowDiv = t.includes("série c") || t.includes("série d") || t.includes("série b");

  const mainCol = locked ? "#475569" : isFifaWc ? "#eab308" : isWorld ? "#facc15" : isIntl ? "#e2e8f0" : isCup ? "#10b981" : isLowDiv ? "#38bdf8" : "#f59e0b";
  const hiCol = locked ? "#64748b" : isFifaWc ? "#fef08a" : isWorld ? "#fef08a" : isIntl ? "#facc15" : isCup ? "#6ee7b7" : isLowDiv ? "#93c5fd" : "#fde047";
  const baseCol = locked ? "#1e293b" : isFifaWc ? "#15803d" : "#78350f";

  if (isWorld) {
    return `
      <svg viewBox="0 0 64 76" width="58" height="68" class="trophy-svg ${locked ? "locked" : ""}" aria-hidden="true">
        <circle cx="32" cy="24" r="16" fill="${mainCol}" stroke="${hiCol}" stroke-width="2"/>
        <ellipse cx="32" cy="24" rx="8" ry="16" fill="none" stroke="${hiCol}" stroke-width="1.3"/>
        <line x1="16" y1="24" x2="48" y2="24" stroke="${hiCol}" stroke-width="1.3"/>
        <path d="M24 40 L40 40 L36 56 L28 56 Z" fill="${mainCol}"/>
        <rect x="18" y="56" width="28" height="7" rx="2" fill="${baseCol}"/>
        <rect x="14" y="63" width="36" height="8" rx="3" fill="#0f172a" stroke="${mainCol}" stroke-width="1.2"/>
      </svg>
    `;
  }
  if (isIntl) {
    return `
      <svg viewBox="0 0 64 76" width="58" height="68" class="trophy-svg ${locked ? "locked" : ""}" aria-hidden="true">
        <circle cx="32" cy="15" r="9" fill="${mainCol}" stroke="${hiCol}" stroke-width="2"/>
        <path d="M22 24 C14 26 14 40 24 42" fill="none" stroke="${mainCol}" stroke-width="3"/>
        <path d="M42 24 C50 26 50 40 40 42" fill="none" stroke="${mainCol}" stroke-width="3"/>
        <path d="M24 24 L40 24 L37 46 L27 46 Z" fill="${mainCol}" stroke="${hiCol}" stroke-width="1.4"/>
        <rect x="26" y="46" width="12" height="10" fill="${hiCol}"/>
        <rect x="16" y="56" width="32" height="14" rx="3" fill="${baseCol}" stroke="${hiCol}" stroke-width="1.2"/>
      </svg>
    `;
  }
  return `
    <svg viewBox="0 0 64 76" width="58" height="68" class="trophy-svg ${locked ? "locked" : ""}" aria-hidden="true">
      <path d="M18 14 C10 16 10 34 22 36" fill="none" stroke="${mainCol}" stroke-width="3.2"/>
      <path d="M46 14 C54 16 54 34 42 36" fill="none" stroke="${mainCol}" stroke-width="3.2"/>
      <path d="M18 12 L46 12 L42 36 C40 44 24 44 22 36 Z" fill="${mainCol}" stroke="${hiCol}" stroke-width="1.8"/>
      <polygon points="32,18 34,24 40,24 35,28 37,34 32,30 27,34 29,28 24,24 30,24" fill="${hiCol}"/>
      <rect x="28" y="42" width="8" height="13" fill="${mainCol}"/>
      <rect x="19" y="55" width="26" height="6" rx="2" fill="${hiCol}"/>
      <rect x="14" y="61" width="36" height="9" rx="3" fill="${baseCol}" stroke="${mainCol}" stroke-width="1.2"/>
    </svg>
  `;
}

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
    temperament: "😌 Calmo",
    prevClubs: "Base do Clube, Sub-20",
    careerWins: 18,
    desc: "Técnico da casa com salário baixo. Mantém o grupo organizado sem bônus extras.",
    hireCost: 0, salary: 14000, ovrBonus: 0, atkBonus: 0, defBonus: 0, growthBonus: 0.05
  },
  {
    id: "coach_youth",
    name: "Camila Duarte (Formadora)",
    style: "Desenvolvimento",
    temperament: "🧠 Didática",
    prevClubs: "Ponte Preta, América-MG",
    careerWins: 64,
    desc: "Especialista em jovens: acelera muito a evolução (OVR) de atletas até 24 anos.",
    hireCost: 110000, salary: 26000, ovrBonus: 0.8, atkBonus: 0, defBonus: 0, growthBonus: 0.35
  },
  {
    id: "coach_father",
    name: "Mestre Zé Carlos (Paizão)",
    style: "Gestão de Grupo",
    temperament: "🤝 Paizão",
    prevClubs: "Bahia, Sport, Ceará",
    careerWins: 112,
    desc: "Une o vestiário e eleva a moral do elenco (+2% moral extra nas vitórias).",
    hireCost: 130000, salary: 29000, ovrBonus: 0.9, atkBonus: 0.4, defBonus: 0.4, growthBonus: 0.14
  },
  {
    id: "coach_def",
    name: "Carlos 'Muralha' Pinto",
    style: "Defensivo",
    temperament: "🛡️ Disciplinador",
    prevClubs: "Coritiba, Goiás, Grêmio",
    careerWins: 138,
    desc: "Organização defensiva exemplar: forte bônus na defesa e consistência fora de casa.",
    hireCost: 150000, salary: 32000, ovrBonus: 1.0, atkBonus: -0.2, defBonus: 2.0, growthBonus: 0.1
  },
  {
    id: "coach_atk",
    name: "Diego Montoya (Ofensivo)",
    style: "Futebol Arte",
    temperament: "🔥 Explosivo",
    prevClubs: "Santos, Fortaleza, Peñarol",
    careerWins: 154,
    desc: "Time agressivo que encanta a torcida (+ataque), mas temperamento quente no vestiário.",
    hireCost: 180000, salary: 36000, ovrBonus: 1.2, atkBonus: 2.1, defBonus: -0.3, growthBonus: 0.12
  },
  {
    id: "coach_tactician",
    name: "Henrique Salgado (Inovador)",
    style: "Posse & Pressão",
    temperament: "📐 Obsessivo",
    prevClubs: "RB Bragantino, Athletico-PR",
    careerWins: 96,
    desc: "Estudioso de dados: equilibra ataque e defesa com excelente evolução tática.",
    hireCost: 220000, salary: 41000, ovrBonus: 1.6, atkBonus: 1.0, defBonus: 0.9, growthBonus: 0.22
  },
  {
    id: "coach_portuguese",
    name: "Nuno Tavares (Português)",
    style: "Intensidade Europeia",
    temperament: "⚡ Exigente",
    prevClubs: "Braga, Botafogo, Cruzeiro",
    careerWins: 187,
    desc: "Mentalidade europeia de alta intensidade: grande salto competitivo no campeonato.",
    hireCost: 270000, salary: 48000, ovrBonus: 2.1, atkBonus: 1.1, defBonus: 1.1, growthBonus: 0.18
  },
  {
    id: "coach_elite",
    name: "Ricardo Valente (Campeão)",
    style: "Elite Nacional",
    temperament: "🏆 Vencedor",
    prevClubs: "Flamengo, Palmeiras, São Paulo",
    careerWins: 245,
    minDiv: 2, minCt: 2, prefForm: "4-3-3",
    desc: "Treinador multicampeão: exige Série B+ e CT Nv.2+. Eleva o nível de todo o time!",
    hireCost: 340000, salary: 56000, ovrBonus: 2.6, atkBonus: 1.2, defBonus: 1.2, growthBonus: 0.2
  },
  {
    id: "coach_world",
    name: "Peppe Lombardi (Lenda Mundial)",
    style: "Padrão Champions",
    temperament: "👑 Perfeccionista",
    prevClubs: "AC Milan, Chelsea, River Plate",
    careerWins: 312,
    minDiv: 3, minCt: 3, prefForm: "4-3-3",
    desc: "Treinador de calibre mundial: exige Série A e CT Nv.3+. Máximo impacto tático!",
    hireCost: 520000, salary: 78000, ovrBonus: 3.3, atkBonus: 1.6, defBonus: 1.6, growthBonus: 0.28
  },
  // Técnicos Reais (adicionados ao catálogo!)
  {
    id: "coach_filipeluis",
    name: "Filipe Luís (Real • BR)",
    style: "Moderno & Pressão",
    temperament: "🧠 Estudioso",
    prevClubs: "Flamengo Sub-20, Flamengo",
    careerWins: 48,
    desc: "Nova geração brasileira: transição rápida, posse agressiva e excelente evolução de jovens.",
    hireCost: 195000, salary: 38000, ovrBonus: 1.5, atkBonus: 1.1, defBonus: 0.8, growthBonus: 0.26
  },
  {
    id: "coach_diniz",
    name: "Fernando Diniz (Real • BR)",
    style: "Dinizismo / Posse",
    temperament: "🔥 Intenso",
    prevClubs: "Fluminense, São Paulo, Cruzeiro",
    careerWins: 162,
    desc: "Futebol envolvente de muita posse e ataque (+2.3 ataque), mas deixa espaços na defesa.",
    hireCost: 210000, salary: 42000, ovrBonus: 1.5, atkBonus: 2.3, defBonus: -0.6, growthBonus: 0.18
  },
  {
    id: "coach_dorival",
    name: "Dorival Júnior (Real • BR)",
    style: "Equilibrado & Copeiro",
    temperament: "🤝 Conciliador",
    prevClubs: "Flamengo, São Paulo, Seleção Brasileira",
    careerWins: 278,
    desc: "Especialista em mata-mata e gestão de elenco: sólido nos dois lados e bom controle de vestiário.",
    hireCost: 290000, salary: 52000, ovrBonus: 2.2, atkBonus: 1.1, defBonus: 1.2, growthBonus: 0.16
  },
  {
    id: "coach_abel",
    name: "Abel Ferreira (Real • PT)",
    style: "Mentalidade Vencedora",
    temperament: "⚡ Competitivo",
    prevClubs: "Braga, PAOK, Palmeiras",
    careerWins: 265,
    minDiv: 2, minCt: 2, prefForm: "3-5-2",
    desc: "Bicampeão da Libertadores: exige Série B+ e CT Nv.2+. Defesa fortíssima e foco em resultados.",
    hireCost: 390000, salary: 64000, ovrBonus: 2.8, atkBonus: 1.3, defBonus: 1.8, growthBonus: 0.22
  },
  {
    id: "coach_simeone",
    name: "Diego Simeone (Real • ARG)",
    style: "Cholismo / Retranca",
    temperament: "🛡️ Guerreiro",
    prevClubs: "Estudiantes, River Plate, Atlético de Madrid",
    careerWins: 445,
    minDiv: 3, minCt: 3, prefForm: "4-5-1",
    desc: "Mestre da disciplina tática (+2.6 defesa). Exige Série A e CT Nv.3+.",
    hireCost: 480000, salary: 76000, ovrBonus: 3.1, atkBonus: 0.7, defBonus: 2.6, growthBonus: 0.18
  },
  {
    id: "coach_mourinho",
    name: "José Mourinho (Real • PT)",
    style: "The Special One",
    temperament: "👑 Provocador",
    prevClubs: "Porto, Chelsea, Inter de Milão, Real Madrid",
    careerWins: 620,
    minDiv: 3, minCt: 3, prefForm: "4-5-1",
    desc: "Estrategista lendário de finais. Exige Série A e CT Nv.3+.",
    hireCost: 540000, salary: 84000, ovrBonus: 3.3, atkBonus: 1.4, defBonus: 2.2, growthBonus: 0.18
  },
  {
    id: "coach_klopp",
    name: "Jürgen Klopp (Real • ALE)",
    style: "Gegenpressing",
    temperament: "🔥 Carismático",
    prevClubs: "Mainz, Borussia Dortmund, Liverpool",
    careerWins: 560,
    minDiv: 3, minCt: 3, prefForm: "4-3-3",
    desc: "Pressão total e futebol rock'n'roll (+2.4 ataque). Exige Série A e CT Nv.3+.",
    hireCost: 620000, salary: 94000, ovrBonus: 3.6, atkBonus: 2.4, defBonus: 1.3, growthBonus: 0.30
  },
  {
    id: "coach_ancelotti",
    name: "Carlo Ancelotti (Real • ITA)",
    style: "Mestre da Champions",
    temperament: "😌 Frio & Sábio",
    prevClubs: "AC Milan, Chelsea, Bayern, Real Madrid",
    careerWins: 710,
    minDiv: 3, minCt: 4, prefForm: "4-4-2",
    desc: "Maior campeão da Champions: exige Série A e CT Nv.4! Equilíbrio supremo no elenco.",
    hireCost: 690000, salary: 105000, ovrBonus: 3.9, atkBonus: 2.0, defBonus: 2.0, growthBonus: 0.24
  },
  {
    id: "coach_guardiola",
    name: "Pep Guardiola (Real • ESP)",
    style: "Tiki-Taka / Domínio",
    temperament: "📐 Gênio Obsessivo",
    prevClubs: "Barcelona, Bayern de Munique, Manchester City",
    careerWins: 660,
    minDiv: 3, minCt: 4, prefForm: "3-4-3",
    desc: "Maior revolucionário tático da era moderna: exige Série A e CT Nv.4! Máxima evolução!",
    hireCost: 760000, salary: 118000, ovrBonus: 4.2, atkBonus: 2.5, defBonus: 1.9, growthBonus: 0.34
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
    desc: "Estuda os rivais, reduz o custo de Investigar Rival e concede +1.5 OVR tático.",
    hireCost: 85000,
    salary: 16000
  },
  {
    id: "scout",
    name: "🔭 Chefe de Scout (Mercado)",
    desc: "Consegue 10% de desconto na compra de jogadores e melhora o mercado.",
    hireCost: 80000,
    salary: 15000
  },
  {
    id: "assistant",
    name: "📋 Auxiliar Técnico",
    desc: "Auxilia nos treinos e leituras de jogo: +1.0 OVR tático extra em campo.",
    hireCost: 75000,
    salary: 14500
  },
  {
    id: "gk_coach",
    name: "🧤 Preparador de Goleiros",
    desc: "Especialista em arqueiros: +0.9 defesa coletiva e acelera evolução de goleiros.",
    hireCost: 65000,
    salary: 12500
  },
  {
    id: "physio",
    name: "🧬 Fisiologista Esportivo",
    desc: "Reduz risco de lesão em -35% e alivia o cansaço das viagens interestaduais!",
    hireCost: 90000,
    salary: 17000
  },
  {
    id: "psychologist",
    name: "🧠 Psicólogo do Clube",
    desc: "Blinda o vestiário: reduz quedas de moral em derrotas/vendas e +1% moral em vitórias.",
    hireCost: 72000,
    salary: 13500
  }
];

const INFRA_CATALOG = {
  stadium: {
    category: "stadium",
    name: "🏟️ Arquibancada & Capacidade",
    desc: "Aumenta a capacidade máxima de público e o teto de bilheteria em casa.",
    levels: [
      { level: 1, label: "Arena Municipal (8.000 lugares)", capacity: 8000, upkeep: 25000, cost: 0 },
      { level: 2, label: "Estádio Renovado (13.000 lugares)", capacity: 13000, upkeep: 42000, cost: 450000 },
      { level: 3, label: "Arena Moderna (20.000 lugares)", capacity: 20000, upkeep: 68000, cost: 850000 },
      { level: 4, label: "Arena Copa do Mundo (30.000 lugares)", capacity: 30000, upkeep: 115000, cost: 2100000 }
    ]
  },
  vip_boxes: {
    category: "stadium",
    name: "🥂 Camarotes VIP & Hospitality",
    desc: "Gera receita fixa garantida em todo jogo em casa vendendo camarotes corporativos.",
    levels: [
      { level: 1, label: "Sem Camarotes", vipRevenue: 0, upkeep: 0, cost: 0 },
      { level: 2, label: "10 Camarotes Executivos (+R$ 35k/jogo casa)", vipRevenue: 35000, upkeep: 8000, cost: 260000 },
      { level: 3, label: "Ala VIP Premium (+R$ 85k/jogo casa)", vipRevenue: 85000, upkeep: 18000, cost: 580000 },
      { level: 4, label: "Skyboxes Padrão Europa (+R$ 165k/jogo casa)", vipRevenue: 165000, upkeep: 34000, cost: 1250000 }
    ]
  },
  club_shop: {
    category: "stadium",
    name: "👕 Loja Oficial & Merchandising",
    desc: "Gera receita recorrente toda rodada e multiplica vendas com cada ⭐ Estrela ou 🏛️ Lenda do elenco!",
    levels: [
      { level: 1, label: "Quiosque Simples", baseRev: 0, perStarRev: 0, upkeep: 0, cost: 0 },
      { level: 2, label: "Loja Oficial (+R$ 18k + R$ 12k/estrela)", baseRev: 18000, perStarRev: 12000, upkeep: 6000, cost: 240000 },
      { level: 3, label: "Megastore & E-commerce (+R$ 42k + R$ 22k/estrela)", baseRev: 42000, perStarRev: 22000, upkeep: 14000, cost: 540000 },
      { level: 4, label: "Franquia Global (+R$ 85k + R$ 35k/estrela)", baseRev: 85000, perStarRev: 35000, upkeep: 26000, cost: 1150000 }
    ]
  },
  food_court: {
    category: "stadium",
    name: "🍔 Praça de Alimentação & Estacionamento",
    desc: "Aumenta o gasto médio por torcedor presente nos jogos em casa (alimentos, bebidas e vagas).",
    levels: [
      { level: 1, label: "Ambulantes Externos", perFan: 0, upkeep: 0, cost: 0 },
      { level: 2, label: "Lanchonetes & Vagas (+R$ 8/torcedor)", perFan: 8, upkeep: 5000, cost: 210000 },
      { level: 3, label: "Boulevard Gastronômico (+R$ 16/torcedor)", perFan: 16, upkeep: 12000, cost: 490000 },
      { level: 4, label: "Complexo Arena Shopping (+R$ 26/torcedor)", perFan: 26, upkeep: 22000, cost: 1050000 }
    ]
  },
  pitch_lights: {
    category: "stadium",
    name: "💡 Gramado FIFA & Iluminação LED",
    desc: "Atrai mais torcedores em jogos noturnos (+público) e reduz o risco de lesões em casa.",
    levels: [
      { level: 1, label: "Gramado Comum", attendanceBoost: 0, injuryReduction: 0, upkeep: 0, cost: 0 },
      { level: 2, label: "Drenagem & Refletores (+6% público, -25% lesões)", attendanceBoost: 0.06, injuryReduction: 0.25, upkeep: 5000, cost: 200000 },
      { level: 3, label: "Gramado Híbrido LED (+12% público, -50% lesões)", attendanceBoost: 0.12, injuryReduction: 0.5, upkeep: 11000, cost: 460000 },
      { level: 4, label: "Tapete Padrão Champions (+20% público, -75% lesões)", attendanceBoost: 0.20, injuryReduction: 0.75, upkeep: 20000, cost: 980000 }
    ]
  },
  training: {
    category: "ct",
    name: "🏋️ CT — Estrutura Geral",
    desc: "Eleva o desempenho geral do time (+OVR) e acelera a evolução de todas as posições.",
    levels: [
      { level: 1, label: "Campo Simples", bonusOvr: 0, growthBonus: 0, upkeep: 15000, cost: 0 },
      { level: 2, label: "CT Profissional", bonusOvr: 1.4, growthBonus: 0.2, upkeep: 30000, cost: 340000 },
      { level: 3, label: "CT de Alta Performance", bonusOvr: 2.8, growthBonus: 0.4, upkeep: 50000, cost: 680000 },
      { level: 4, label: "CT Padrão Europa", bonusOvr: 4.5, growthBonus: 0.6, upkeep: 90000, cost: 1650000 }
    ]
  },
  ct_defense: {
    name: "🛡️ CT — Setor Defensivo (GOL/DEF)",
    desc: "Foco em goleiros, zagueiros e laterais: acelera evolução defensiva e reduz gols sofridos.",
    levels: [
      { level: 1, label: "Treino Defensivo Básico", sectorBonus: 0, growthBonus: 0, upkeep: 0, cost: 0 },
      { level: 2, label: "Academia de Marcação", sectorBonus: 1.2, growthBonus: 0.28, upkeep: 14000, cost: 220000 },
      { level: 3, label: "Lab. Defensivo de Elite", sectorBonus: 2.5, growthBonus: 0.55, upkeep: 26000, cost: 440000 },
      { level: 4, label: "Muralha Mundial", sectorBonus: 3.8, growthBonus: 0.75, upkeep: 48000, cost: 1100000 }
    ]
  },
  ct_midfield: {
    name: "🎯 CT — Setor de Meio-Campo (MEI)",
    desc: "Foco em volantes e meias: acelera evolução de criação/posse e equilibra ataque e defesa.",
    levels: [
      { level: 1, label: "Roda de Bobinho Básica", sectorBonus: 0, growthBonus: 0, upkeep: 0, cost: 0 },
      { level: 2, label: "Centro de Transição", sectorBonus: 1.2, growthBonus: 0.28, upkeep: 14000, cost: 220000 },
      { level: 3, label: "Lab. Tático de Posse", sectorBonus: 2.5, growthBonus: 0.55, upkeep: 26000, cost: 440000 },
      { level: 4, label: "Academia Tiki-Taka", sectorBonus: 3.8, growthBonus: 0.75, upkeep: 48000, cost: 1100000 }
    ]
  },
  ct_attack: {
    name: "⚡ CT — Setor Ofensivo (ATA)",
    desc: "Foco em pontas e centroavantes: acelera evolução de finalização e aumenta chances de gol.",
    levels: [
      { level: 1, label: "Treino de Finalização Básico", sectorBonus: 0, growthBonus: 0, upkeep: 0, cost: 0 },
      { level: 2, label: "Clínica de Artilheiros", sectorBonus: 1.2, growthBonus: 0.28, upkeep: 14000, cost: 220000 },
      { level: 3, label: "Lab. Ofensivo de Elite", sectorBonus: 2.5, growthBonus: 0.55, upkeep: 26000, cost: 440000 },
      { level: 4, label: "Fábrica de Gols Mundial", sectorBonus: 3.8, growthBonus: 0.75, upkeep: 48000, cost: 1100000 }
    ]
  },
  medical: {
    name: "🩺 Departamento Médico",
    desc: "Aumenta a recuperação de energia entre rodadas e reduz desgaste físico.",
    levels: [
      { level: 1, label: "Enfermaria Básica", recoveryBonus: 0, upkeep: 10000, cost: 0 },
      { level: 2, label: "Clínica de Fisioterapia", recoveryBonus: 7, upkeep: 22000, cost: 280000 },
      { level: 3, label: "Lab. Biomecânico", recoveryBonus: 14, upkeep: 38000, cost: 560000 },
      { level: 4, label: "Centro Médico Olímpico", recoveryBonus: 22, upkeep: 70000, cost: 1400000 }
    ]
  },
  youth: {
    name: "🌱 Academia de Base",
    desc: "Revela jovens com maior OVR e potencial para usar no time ou vender com lucro.",
    levels: [
      { level: 1, label: "Peneira Local", minOvr: 59, maxOvr: 64, upkeep: 10000, cost: 0 },
      { level: 2, label: "Centro de Formação", minOvr: 63, maxOvr: 69, upkeep: 24000, cost: 320000 },
      { level: 3, label: "Fábrica de Craques", minOvr: 67, maxOvr: 74, upkeep: 42000, cost: 650000 },
      { level: 4, label: "Academia Global de Talentos", minOvr: 73, maxOvr: 80, upkeep: 78000, cost: 1550000 }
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

// Catálogo de 12 Dilemas Empreendedores (sorteia 6 diferentes por temporada em R2, R4, R6, R8, R10 e R12)
const DILEMMA_ROUNDS = [2, 4, 6, 8, 10, 12];

const MANAGEMENT_DILEMMAS = [
  {
    id: "dilemma_pol_sponsor",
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
    id: "dilemma_intl_offer",
    title: "Proposta Internacional pelo Destaque",
    desc: "Um clube estrangeiro observou seu jogador de maior valor e enviou uma proposta com ágio de 35% acima do valor de mercado!",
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
    id: "dilemma_pitch_rain",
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
    id: "dilemma_bonus_sprint",
    title: "Bicho (Premiação Extra) para o Elenco",
    desc: "O capitão sugere uma premiação coletiva de R$ 160.000 para inflamar o vestiário na sequência decisiva de jogos.",
    choices: [
      {
        label: "Pagar premiação de incentivo (R$ 160.000)",
        sub: "Recupera +12 de energia do elenco e dá +10% de moral.",
        effect: (state) => {
          state.cash -= 160000;
          state.squad.forEach(p => { p.energy = clamp(p.energy + 12, 30, 100); });
          state.morale = clamp(state.morale + 10, 15, 100);
          return "Vestiário pegando fogo! Elenco recuperado e motivado.";
        }
      },
      {
        label: "Manter disciplina orçamentária (R$ 0)",
        sub: "Preserva o caixa e o DRE, com leve queda de moral (-3%).",
        effect: (state) => {
          state.morale = clamp(state.morale - 3, 15, 100);
          return "Disciplina financeira mantida. O caixa segue protegido.";
        }
      }
    ]
  },
  {
    id: "dilemma_naming_rights",
    title: "Proposta de Naming Rights do Estádio",
    desc: "Uma rede de supermercados quer batizar o estádio por esta temporada, pagando R$ 280.000 à vista. Parte da torcida tradicional prefere manter o nome histórico.",
    choices: [
      {
        label: "Vender Naming Rights (+R$ 280.000)",
        sub: "Ótimo reforço de caixa, mas reduz Moral em -5%.",
        effect: (state) => {
          state.cash += 280000;
          state.morale = clamp(state.morale - 5, 15, 100);
          return "Naming Rights fechado! +R$ 280.000 no caixa do clube.";
        }
      },
      {
        label: "Preservar o nome tradicional do estádio",
        sub: "Torcida vibra com a identidade (+6% moral e +120 sócios).",
        effect: (state) => {
          state.morale = clamp(state.morale + 6, 15, 100);
          state.members += 120;
          return "Tradição preservada! +6% moral e +120 sócios-torcedores.";
        }
      }
    ]
  },
  {
    id: "dilemma_friendly_tour",
    title: "Convite para Amistoso Internacional Lucrativo",
    desc: "Um promotor oferece R$ 260.000 de cachê para um amistoso festivo no meio da semana. Porém, a viagem cansará os titulares.",
    choices: [
      {
        label: "Aceitar o amistoso (+R$ 260.000 e +140 sócios)",
        sub: "Gera caixa e mídia, mas tira -14 de energia de todo o elenco.",
        effect: (state) => {
          state.cash += 260000;
          state.members += 140;
          state.squad.forEach(p => { p.energy = clamp(p.energy - 14, 30, 100); });
          return "Amistoso lotado! +R$ 260.000 no caixa, mas elenco voltou cansado (-14 energia).";
        }
      },
      {
        label: "Recusar para focar no campeonato",
        sub: "Elenco descansa (+8 energia) e mantém o foco esportivo.",
        effect: (state) => {
          state.squad.forEach(p => { p.energy = clamp(p.energy + 8, 30, 100); });
          return "Você priorizou o desempenho físico: elenco ganhou +8 de energia!";
        }
      }
    ]
  },
  {
    id: "dilemma_social_action",
    title: "Projeto Social nas Escolas da Cidade",
    desc: "A secretaria de educação convidou o clube para doar ingressos e kits esportivos em escolas públicas (custo de R$ 90.000).",
    choices: [
      {
        label: "Investir no projeto social (R$ 90.000)",
        sub: "Fortalece a marca na comunidade: +10% moral e +260 novos sócios!",
        effect: (state) => {
          state.cash -= 90000;
          state.morale = clamp(state.morale + 10, 15, 100);
          state.members += 260;
          return "Ação social emocionante! +10% de moral e +260 sócios-torcedores.";
        }
      },
      {
        label: "Apenas enviar atletas para palestra gratuita (R$ 0)",
        sub: "Sem custo de caixa, gera pequeno ganho de imagem (+3% moral).",
        effect: (state) => {
          state.morale = clamp(state.morale + 3, 15, 100);
          return "Boa presença institucional sem comprometer o orçamento (+3% moral).";
        }
      }
    ]
  },
  {
    id: "dilemma_streaming",
    title: "Contrato de Bastidores com Plataforma de Streaming",
    desc: "Uma plataforma quer gravar um documentário no vestiário pagando R$ 220.000, mas as câmeras podem gerar pressão extra nos atletas.",
    choices: [
      {
        label: "Fechar documentário (+R$ 220.000 e +180 sócios)",
        sub: "Dinheiro e visibilidade nacional, porém gera -6% de moral por pressão interna.",
        effect: (state) => {
          state.cash += 220000;
          state.members += 180;
          state.morale = clamp(state.morale - 6, 15, 100);
          return "Documentário anunciado! +R$ 220.000 e +180 sócios, com leve pressão no vestiário.";
        }
      },
      {
        label: "Manter o vestiário blindado",
        sub: "Elenco agradece a privacidade (+5% moral).",
        effect: (state) => {
          state.morale = clamp(state.morale + 5, 15, 100);
          return "Vestiário fechado e unido (+5% moral).";
        }
      }
    ]
  },
  {
    id: "dilemma_locker_ego",
    title: "Conflito de Salários no Vestiário",
    desc: "Um titular importante reclamou que ganha menos que colegas com o mesmo OVR e pediu um reajuste salarial de +R$ 8.000/rodada.",
    choices: [
      {
        label: "Conceder reajuste salarial (+R$ 8.000/rod.)",
        sub: "Mantém a harmonia no vestiário (+6% moral) e o jogador sobe +1 OVR!",
        effect: (state) => {
          const starters = state.squad.filter(p => p.starter).sort((a, b) => b.ovr - a.ovr);
          const star = starters[0];
          if (star) {
            star.salary += 8000;
            if (star.ovr < star.pot) star.ovr++;
          }
          state.morale = clamp(state.morale + 6, 15, 100);
          return star ? `${star.name} renovou motivado (+1 OVR e +6% moral)!` : "Harmonia mantida.";
        }
      },
      {
        label: "Recusar para manter o teto salarial",
        sub: "Protege a folha salarial fixa, mas gera atrito (-7% moral).",
        effect: (state) => {
          state.morale = clamp(state.morale - 7, 15, 100);
          return "Teto salarial respeitado! O vestiário chiou um pouco (-7% moral).";
        }
      }
    ]
  },
  {
    id: "dilemma_youth_clinic",
    title: "Intercâmbio Técnico na Base",
    desc: "Um clube parceiro europeu oferece um intercâmbio rápido de 1 semana para seus jovens atletas por R$ 110.000.",
    choices: [
      {
        label: "Pagar intercâmbio (R$ 110.000)",
        sub: "Até 2 jogadores com idade ≤ 22 anos evoluem +1 OVR imediatamente!",
        effect: (state) => {
          state.cash -= 110000;
          const kids = state.squad.filter(p => p.age <= 22 && p.ovr < p.pot).slice(0, 2);
          kids.forEach(k => {
            k.ovr++;
            k.value = Math.round((k.value * 1.12) / 10000) * 10000;
          });
          return kids.length > 0
            ? `Intercâmbio incrível! ${kids.map(k => k.name).join(" e ")} evoluíram +1 OVR!`
            : "Investimento feito, mas os jovens já estavam no teto de potencial.";
        }
      },
      {
        label: "Recusar e economizar caixa",
        sub: "Mantém R$ 110.000 reservados para outras prioridades.",
        effect: () => "Você optou por preservar o caixa nesta rodada."
      }
    ]
  },
  {
    id: "dilemma_ticket_promo",
    title: "Pressão por Promoção 'Todos ao Estádio'",
    desc: "A torcida organizada pede uma ação promocional de descontos e brindes no próximo jogo (custo operacional de R$ 75.000).",
    choices: [
      {
        label: "Apoiar a festa da torcida (R$ 75.000)",
        sub: "Ganha +9% de moral e +220 novos sócios-torcedores!",
        effect: (state) => {
          state.cash -= 75000;
          state.morale = clamp(state.morale + 9, 15, 100);
          state.members += 220;
          return "Festa linda nas arquibancadas! +9% moral e +220 sócios.";
        }
      },
      {
        label: "Manter operação normal (R$ 0)",
        sub: "Sem custo adicional, moral cai levemente (-2%).",
        effect: (state) => {
          state.morale = clamp(state.morale - 2, 15, 100);
          return "Operação padrão mantida sem custo extra.";
        }
      }
    ]
  },
  {
    id: "dilemma_energy_bill",
    title: "Reajuste na Conta de Energia & Impostos",
    desc: "Os custos de energia dos refletores e impostos municipais subiram inesperadamente. Como lidar com a fatura extra de R$ 140.000?",
    choices: [
      {
        label: "Pagar à vista com desconto (R$ 120.000)",
        sub: "Sai do caixa agora, mas evita dívidas e mantém a reputação limpa (+3% moral).",
        effect: (state) => {
          state.cash -= 120000;
          state.morale = clamp(state.morale + 3, 15, 100);
          return "Contas em dia com desconto! Clube elogiado pela gestão responsável.";
        }
      },
      {
        label: "Parcelar via linha bancária (+R$ 150.000 dívida)",
        sub: "Preserva o caixa hoje, mas aumenta a dívida com juros de 8%/rodada.",
        effect: (state) => {
          state.debt += 150000;
          return "Fatura refinanciada: caixa preservado hoje, dívida subiu em R$ 150.000.";
        }
      }
    ]
  }
];
