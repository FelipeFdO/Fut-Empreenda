// Fase 5: Construtor Visual Modular do Estádio (setor por setor) + Planta Arquitetônica de Montar o CT

const STADIUM_STYLES_CATALOG = [
  { id: "classic", label: "🏟️ Arena Clássica", rx: 22 },
  { id: "cauldron", label: "🏛️ Caldeirão Fechado", rx: 10 },
  { id: "futuristic", label: "🛸 Arena Futurista", rx: 46 }
];

const STADIUM_SEAT_COLORS = [
  { id: "club", label: "Cor do Clube", hex: null },
  { id: "#facc15", label: "Dourado", hex: "#facc15" },
  { id: "#2563eb", label: "Azul Royal", hex: "#2563eb" },
  { id: "#dc2626", label: "Vermelho", hex: "#dc2626" },
  { id: "#10b981", label: "Esmeralda", hex: "#10b981" },
  { id: "#334155", label: "Grafite", hex: "#334155" }
];

const STADIUM_SECTORS_CATALOG = {
  north: {
    id: "north", name: "⬆️ Arquibancada Norte", desc: "Setor popular atrás do gol norte.",
    levels: [
      { level: 1, label: "Arquibancada Simples (+1.500 lug.)", cap: 1500, upkeep: 4000, cost: 0 },
      { level: 2, label: "Anel Duplo Norte (+3.500 lug.)", cap: 3500, upkeep: 11000, cost: 220000 },
      { level: 3, label: "Muralha Norte (+6.000 lug.)", cap: 6000, upkeep: 22000, cost: 520000 }
    ]
  },
  south: {
    id: "south", name: "⬇️ Arquibancada Sul", desc: "Setor da torcida atrás do gol sul.",
    levels: [
      { level: 1, label: "Arquibancada Simples (+1.500 lug.)", cap: 1500, upkeep: 4000, cost: 0 },
      { level: 2, label: "Anel Duplo Sul (+3.500 lug.)", cap: 3500, upkeep: 11000, cost: 220000 },
      { level: 3, label: "Muralha Sul (+6.000 lug.)", cap: 6000, upkeep: 22000, cost: 520000 }
    ]
  },
  east: {
    id: "east", name: "➡️ Arquibancada Leste", desc: "Lateral principal de frente para as câmeras de TV.",
    levels: [
      { level: 1, label: "Lateral Básica (+2.000 lug.)", cap: 2000, upkeep: 5000, cost: 0 },
      { level: 2, label: "Lateral Coberta (+4.500 lug.)", cap: 4500, upkeep: 14000, cost: 290000 },
      { level: 3, label: "Mega Lateral Leste (+7.500 lug.)", cap: 7500, upkeep: 28000, cost: 680000 }
    ]
  },
  west: {
    id: "west", name: "⬅️ Setor Oeste (Social)", desc: "Setor nobre dos sócios e cabines de imprensa.",
    levels: [
      { level: 1, label: "Social Básica (+2.000 lug.)", cap: 2000, upkeep: 5000, cost: 0 },
      { level: 2, label: "Social Premium (+4.500 lug.)", cap: 4500, upkeep: 14000, cost: 290000 },
      { level: 3, label: "Tribuna de Honra (+7.500 lug.)", cap: 7500, upkeep: 28000, cost: 680000 }
    ]
  },
  roof: {
    id: "roof", name: "☂️ Cobertura da Arena", desc: "Protege a torcida da chuva e eleva a ocupação em casa (+5% / +12%).",
    levels: [
      { level: 0, label: "Sem Cobertura", occBoost: 0, upkeep: 0, cost: 0 },
      { level: 1, label: "Cobertura Parcial (+5% público)", occBoost: 0.05, upkeep: 9000, cost: 340000 },
      { level: 2, label: "Teto Retrátil Completo (+12% público)", occBoost: 0.12, upkeep: 24000, cost: 880000 }
    ]
  }
};

const CT_MODULES_CATALOG = {
  gym: {
    id: "gym", name: "🏋️ Academia de Musculação", desc: "Aumenta força física e reduz desgaste dos titulares (+0.5 / +1.0 / +1.6 OVR físico).",
    levels: [
      { level: 0, label: "Não construída", ovrBonus: 0, upkeep: 0, cost: 0 },
      { level: 1, label: "Academia Básica (+0.5 OVR)", ovrBonus: 0.5, upkeep: 9000, cost: 190000 },
      { level: 2, label: "Centro de Força (+1.0 OVR)", ovrBonus: 1.0, upkeep: 18000, cost: 420000 },
      { level: 3, label: "Lab. Atlético Olímpico (+1.6 OVR)", ovrBonus: 1.6, upkeep: 32000, cost: 850000 }
    ]
  },
  pool: {
    id: "pool", name: "🏊 Piscina & Crioterapia", desc: "Acelera a recuperação de energia pós-jogo (+3% / +6% / +10% recuperação).",
    levels: [
      { level: 0, label: "Não construída", recBonus: 0, upkeep: 0, cost: 0 },
      { level: 1, label: "Hidroterapia (+3% energia)", recBonus: 3, upkeep: 8000, cost: 175000 },
      { level: 2, label: "Piscina Aquecida (+6% energia)", recBonus: 6, upkeep: 16000, cost: 390000 },
      { level: 3, label: "Centro de Crioterapia (+10% energia)", recBonus: 10, upkeep: 28000, cost: 790000 }
    ]
  },
  hotel: {
    id: "hotel", name: "🏨 Hotel & Concentração", desc: "Melhora o foco do elenco antes das partidas (+0.4 / +0.9 / +1.4 OVR + moral).",
    levels: [
      { level: 0, label: "Sem Hotel no CT", ovrBonus: 0, upkeep: 0, cost: 0 },
      { level: 1, label: "Alojamento Profissional (+0.4 OVR)", ovrBonus: 0.4, upkeep: 10000, cost: 220000 },
      { level: 2, label: "Hotel Concentração (+0.9 OVR)", ovrBonus: 0.9, upkeep: 20000, cost: 480000 },
      { level: 3, label: "Resort 5 Estrelas do CT (+1.4 OVR)", ovrBonus: 1.4, upkeep: 36000, cost: 960000 }
    ]
  },
  dorm: {
    id: "dorm", name: "🏠 Alojamento da Base", desc: "Atrai talentos de todo o Brasil: promessas da Base nascem com +1 / +2 / +3 OVR extra!",
    levels: [
      { level: 0, label: "Sem Alojamento", youthOvrBonus: 0, upkeep: 0, cost: 0 },
      { level: 1, label: "Casa do Atleta (+1 OVR Base)", youthOvrBonus: 1, upkeep: 7500, cost: 180000 },
      { level: 2, label: "Residencial Sub-20 (+2 OVR Base)", youthOvrBonus: 2, upkeep: 15000, cost: 410000 },
      { level: 3, label: "Campus Escola & Base (+3 OVR Base)", youthOvrBonus: 3, upkeep: 27000, cost: 840000 }
    ]
  },
  video: {
    id: "video", name: "💻 Sala de Vídeo & Dados", desc: "Eleva o aproveitamento tático (+0.4 / +0.8 / +1.3 OVR) e aprimora relatórios de rivais.",
    levels: [
      { level: 0, label: "Sem Sala de Vídeo", ovrBonus: 0, upkeep: 0, cost: 0 },
      { level: 1, label: "Sala de Preleção (+0.4 OVR)", ovrBonus: 0.4, upkeep: 7000, cost: 160000 },
      { level: 2, label: "Estúdio Tático 4K (+0.8 OVR)", ovrBonus: 0.8, upkeep: 15000, cost: 360000 },
      { level: 3, label: "Centro de Inteligência AI (+1.3 OVR)", ovrBonus: 1.3, upkeep: 26000, cost: 740000 }
    ]
  }
};

function renderModularStadiumSVG(infra = {}, sectors = {}, styleId = "classic", seatColorId = "club", crest = {}, clubName = "Arena") {
  const stLvl = infra.stadium || 1;
  const vipLvl = infra.vip_boxes || 1;
  const shopLvl = infra.club_shop || 1;
  const foodLvl = infra.food_court || 1;
  const lightLvl = infra.pitch_lights || 1;

  const nLvl = sectors.north || 1;
  const sLvl = sectors.south || 1;
  const eLvl = sectors.east || 1;
  const wLvl = sectors.west || 1;
  const roofLvl = sectors.roof || 0;

  const primary = (crest && crest.primary) || "#10b981";
  const secondary = (crest && crest.secondary) || "#facc15";
  const seatCol = seatColorId === "club" ? primary : seatColorId;
  const styleMeta = STADIUM_STYLES_CATALOG.find(x => x.id === styleId) || STADIUM_STYLES_CATALOG[0];
  const outerRx = styleMeta.rx;
  const pitch1 = lightLvl >= 3 ? "#15803d" : "#166534";
  const pitch2 = lightLvl >= 3 ? "#16a34a" : "#15803d";

  return `
    <svg viewBox="0 0 540 250" class="stadium-svg" role="img" aria-label="Estádio Modular ${clubName}">
      <defs>
        <linearGradient id="stModBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
        <radialGradient id="ledModGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.75"/>
          <stop offset="100%" stop-color="#fef08a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="540" height="250" rx="14" fill="url(#stModBg)"/>

      <!-- Praça de Alimentação & Loja Oficial -->
      ${foodLvl >= 2 ? `
        <rect x="12" y="172" width="84" height="62" rx="8" fill="#334155" stroke="#64748b" stroke-width="1.5"/>
        <text x="54" y="198" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">🍔 Praça</text>
        <text x="54" y="216" text-anchor="middle" fill="#94a3b8" font-size="9">Nv.${foodLvl}</text>
      ` : ""}
      ${shopLvl >= 2 ? `
        <rect x="444" y="172" width="84" height="62" rx="8" fill="${primary}" fill-opacity="0.28" stroke="${primary}" stroke-width="1.6"/>
        <text x="486" y="198" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">👕 Loja</text>
        <text x="486" y="216" text-anchor="middle" fill="${secondary}" font-size="9" font-weight="700">Nv.${shopLvl}</text>
      ` : ""}

      <!-- Casco Externo da Arena (muda com o Estilo escolhido!) -->
      <rect x="104" y="12" width="332" height="226" rx="${outerRx}" fill="#273449"
        stroke="${styleId === "futuristic" ? "#38bdf8" : seatCol}" stroke-width="${stLvl >= 3 ? 3.5 : 2.2}"/>

      <!-- Setor NORTE (topo) — espessura cresce com nLvl (1..3) -->
      <rect x="164" y="${38 - nLvl * 7}" width="212" height="${8 + nLvl * 7}" rx="5" fill="${seatCol}" fill-opacity="${0.65 + nLvl * 0.1}"/>
      <text x="270" y="${45 - nLvl * 4}" text-anchor="middle" fill="#ffffff" font-size="8.5" font-weight="800">NORTE Nv.${nLvl}</text>

      <!-- Setor SUL (base) — espessura cresce com sLvl (1..3) -->
      <rect x="164" y="204" width="212" height="${8 + sLvl * 7}" rx="5" fill="${seatCol}" fill-opacity="${0.65 + sLvl * 0.1}"/>
      <text x="270" y="${216 + sLvl * 3}" text-anchor="middle" fill="#ffffff" font-size="8.5" font-weight="800">SUL Nv.${sLvl}</text>

      <!-- Setor OESTE (esquerda) — largura cresce com wLvl (1..3) -->
      <rect x="${144 - wLvl * 9}" y="62" width="${8 + wLvl * 8}" height="126" rx="5" fill="${seatCol}" fill-opacity="${0.65 + wLvl * 0.1}"/>
      <!-- Setor LESTE (direita) — largura cresce com eLvl (1..3) -->
      <rect x="388" y="62" width="${8 + eLvl * 8}" height="126" rx="5" fill="${seatCol}" fill-opacity="${0.65 + eLvl * 0.1}"/>

      <!-- Camarotes VIP -->
      ${vipLvl >= 2 ? `
        <rect x="196" y="42" width="148" height="11" rx="4" fill="#facc15" stroke="#854d0e" stroke-width="1"/>
        <text x="270" y="50" text-anchor="middle" fill="#0f172a" font-size="8" font-weight="800">🥂 CAMAROTES VIP NV.${vipLvl}</text>
      ` : ""}

      <!-- Gramado -->
      <rect x="160" y="62" width="220" height="126" rx="6" fill="${pitch1}" stroke="#ffffff" stroke-width="2"/>
      <rect x="182" y="62" width="22" height="126" fill="${pitch2}" fill-opacity="0.45"/>
      <rect x="226" y="62" width="22" height="126" fill="${pitch2}" fill-opacity="0.45"/>
      <rect x="270" y="62" width="22" height="126" fill="${pitch2}" fill-opacity="0.45"/>
      <rect x="314" y="62" width="22" height="126" fill="${pitch2}" fill-opacity="0.45"/>
      <rect x="358" y="62" width="22" height="126" fill="${pitch2}" fill-opacity="0.45"/>
      <line x1="270" y1="62" x2="270" y2="188" stroke="#ffffff" stroke-width="1.6"/>
      <circle cx="270" cy="125" r="22" fill="none" stroke="#ffffff" stroke-width="1.6"/>
      <rect x="160" y="93" width="26" height="64" fill="none" stroke="#ffffff" stroke-width="1.5"/>
      <rect x="354" y="93" width="26" height="64" fill="none" stroke="#ffffff" stroke-width="1.5"/>

      <!-- Cobertura da Arena -->
      ${roofLvl >= 1 ? `
        <rect x="114" y="20" width="312" height="210" rx="${Math.max(8, outerRx - 6)}" fill="none"
          stroke="${roofLvl >= 2 ? "#e2e8f0" : "#94a3b8"}" stroke-width="${roofLvl >= 2 ? 7 : 3.5}"
          stroke-dasharray="${roofLvl >= 2 ? "none" : "12 6"}" stroke-opacity="0.72"/>
      ` : ""}

      <!-- Iluminação LED -->
      ${lightLvl >= 2 ? `
        <circle cx="146" cy="52" r="${lightLvl >= 3 ? 22 : 13}" fill="url(#ledModGlow)"/>
        <circle cx="394" cy="52" r="${lightLvl >= 3 ? 22 : 13}" fill="url(#ledModGlow)"/>
        <circle cx="146" cy="198" r="${lightLvl >= 3 ? 22 : 13}" fill="url(#ledModGlow)"/>
        <circle cx="394" cy="198" r="${lightLvl >= 3 ? 22 : 13}" fill="url(#ledModGlow)"/>
        <circle cx="146" cy="52" r="4.5" fill="#fef08a"/>
        <circle cx="394" cy="52" r="4.5" fill="#fef08a"/>
        <circle cx="146" cy="198" r="4.5" fill="#fef08a"/>
        <circle cx="394" cy="198" r="4.5" fill="#fef08a"/>
      ` : ""}

      <!-- Placa com nome da Arena -->
      <rect x="195" y="232" width="150" height="16" rx="4" fill="#020617" stroke="#38bdf8" stroke-width="1.2"/>
      <text x="270" y="243" text-anchor="middle" fill="#38bdf8" font-size="8.5" font-weight="800">🏟️ ${clubName.slice(0, 20).toUpperCase()}</text>
    </svg>
  `;
}

// Planta Arquitetônica Visual do Centro de Treinamento (CT)!
function renderCTMapSVG(infra = {}, ctModules = {}, crest = {}) {
  const primary = (crest && crest.primary) || "#10b981";
  const trLvl = infra.training || 1;
  const medLvl = infra.medical || 1;
  const youthLvl = infra.youth || 1;
  const gym = ctModules.gym || 0;
  const pool = ctModules.pool || 0;
  const hotel = ctModules.hotel || 0;
  const dorm = ctModules.dorm || 0;
  const video = ctModules.video || 0;

  const box = (x, y, w, h, title, lvl, col, emoji) => `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"
        fill="${lvl > 0 ? col : "rgba(30,41,59,0.55)"}" fill-opacity="${lvl > 0 ? 0.28 : 1}"
        stroke="${lvl > 0 ? col : "#475569"}" stroke-width="${lvl > 0 ? 2 : 1.2}"
        stroke-dasharray="${lvl > 0 ? "none" : "5 4"}"/>
      <text x="${x + w / 2}" y="${y + h / 2 - 4}" text-anchor="middle" fill="${lvl > 0 ? "#ffffff" : "#94a3b8"}" font-size="11" font-weight="800">${emoji} ${title}</text>
      <text x="${x + w / 2}" y="${y + h / 2 + 12}" text-anchor="middle" fill="${lvl > 0 ? "#fde047" : "#64748b"}" font-size="9.5" font-weight="700">${lvl > 0 ? `Nível ${lvl}` : "Terreno Livre"}</text>
    </g>
  `;

  return `
    <svg viewBox="0 0 540 240" class="stadium-svg" role="img" aria-label="Planta do Centro de Treinamento">
      <rect width="540" height="240" rx="14" fill="#0f172a" stroke="rgba(148,163,184,0.2)"/>
      <!-- Campo Principal de Treino -->
      <rect x="18" y="18" width="168" height="106" rx="8" fill="#15803d" stroke="#86efac" stroke-width="2"/>
      <line x1="102" y1="18" x2="102" y2="124" stroke="#ffffff" stroke-width="1.2" stroke-opacity="0.7"/>
      <circle cx="102" cy="71" r="16" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-opacity="0.7"/>
      <text x="102" y="68" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800">🌱 CT Principal</text>
      <text x="102" y="84" text-anchor="middle" fill="#fef08a" font-size="9.5" font-weight="700">Nível ${trLvl}/4</text>

      <!-- Módulos Físicos Construíveis -->
      ${box(200, 18, 155, 62, "Academia", gym, "#f59e0b", "🏋️")}
      ${box(368, 18, 154, 62, "Piscina / Crio", pool, "#38bdf8", "🏊")}
      ${box(200, 92, 155, 62, "Hotel / Conc.", hotel, primary, "🏨")}
      ${box(368, 92, 154, 62, "Sala de Vídeo", video, "#a855f7", "💻")}
      ${box(18, 138, 168, 84, "DM & Base", Math.max(medLvl, youthLvl), "#10b981", "🩺")}
      ${box(200, 166, 322, 56, "Alojamento da Base", dorm, "#22c55e", "🏠")}
    </svg>
  `;
}
