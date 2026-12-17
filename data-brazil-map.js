// Mapa Real do Brasil (projeção geográfica fiel das fronteiras + 27 UFs) e Logística de Viagens (Fase 2)

// Contorno geográfico real do Brasil (pares [lat, lon] percorrendo litoral e fronteiras em sentido horário)
const BRAZIL_OUTLINE_LATLON = [
  // Oiapoque (AP) -> foz do Amazonas (PA) -> litoral Nordeste
  [4.4, -51.6], [2.1, -50.4], [0.8, -50.0], [-0.2, -48.5], [-0.6, -47.4],
  [-1.2, -45.2], [-2.5, -44.2], [-2.8, -41.8], [-3.7, -38.5], [-4.9, -37.2],
  [-5.2, -35.4], [-5.8, -35.2], [-7.1, -34.8], [-8.1, -34.9], [-9.7, -35.7],
  [-10.9, -37.0], [-12.9, -38.5], [-14.8, -39.0], [-16.4, -39.0], [-18.3, -39.6],
  // Litoral Sudeste (ES, RJ, SP) -> Sul (PR, SC, RS)
  [-20.3, -40.3], [-21.3, -41.0], [-22.9, -42.0], [-23.0, -43.2], [-23.2, -44.7],
  [-24.0, -46.3], [-25.5, -48.5], [-27.6, -48.5], [-29.3, -49.7], [-32.1, -52.1],
  [-33.7, -53.4],
  // Fronteira Sul (Uruguai / Argentina / Paraguai)
  [-31.4, -54.1], [-30.2, -57.6], [-27.4, -55.0], [-25.6, -54.6], [-24.0, -54.3],
  [-22.2, -55.7], [-22.1, -57.9], [-20.1, -58.1],
  // Fronteira Centro-Oeste / Norte (Bolívia / Peru / Colômbia / Venezuela / Guianas)
  [-18.0, -57.6], [-16.3, -59.5], [-13.5, -60.5], [-12.5, -64.5], [-10.4, -65.4],
  [-11.0, -68.8], [-9.4, -70.6], [-7.5, -73.9], [-4.2, -70.0], [-1.5, -69.4],
  [1.2, -66.8], [0.8, -64.0], [2.4, -63.4], [4.4, -61.5], [5.2, -60.2],
  [3.6, -59.8], [1.9, -58.5], [1.2, -56.4], [2.2, -54.6], [2.5, -52.8],
  [3.8, -51.9]
];

// Divisórias sutis das 5 macro-regiões (N, NE, CO, SE, S) para reconhecimento visual imediato
const BRAZIL_REGION_LINES = [
  // Sul / Sudeste-CO
  [[-25.5, -48.5], [-24.2, -49.5], [-22.6, -52.0], [-22.9, -53.6], [-24.0, -54.3]],
  // Sudeste / Nordeste
  [[-18.3, -39.6], [-17.8, -41.0], [-15.8, -41.5], [-14.2, -44.2], [-14.8, -46.0]],
  // Sudeste / Centro-Oeste
  [[-22.6, -52.0], [-20.0, -51.0], [-18.3, -49.0], [-16.0, -47.2], [-14.8, -46.0]],
  // Nordeste / Norte-CO
  [[-1.2, -45.2], [-4.5, -47.5], [-6.5, -48.2], [-10.2, -46.0], [-14.8, -46.0]],
  // Norte / Centro-Oeste
  [[-10.2, -46.0], [-12.5, -50.5], [-9.8, -54.5], [-9.5, -58.5], [-10.4, -65.4]]
];

function projectBrazilLatLon(lat, lon) {
  // Bounding box real do Brasil: lon [-74.5, -34.2], lat [-34.2, 5.6]
  const minLon = -74.5, maxLon = -34.2;
  const minLat = -34.2, maxLat = 5.6;
  const pad = 16;
  const size = 320 - pad * 2;
  const x = pad + ((lon - minLon) / (maxLon - minLon)) * size;
  const y = pad + ((maxLat - lat) / (maxLat - minLat)) * size;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

const BRAZIL_STATES = {
  AC: { uf: "AC", name: "Acre", region: "N", lat: -9.97, lon: -67.81 },
  AL: { uf: "AL", name: "Alagoas", region: "NE", lat: -9.66, lon: -35.73 },
  AP: { uf: "AP", name: "Amapá", region: "N", lat: 0.03, lon: -51.06 },
  AM: { uf: "AM", name: "Amazonas", region: "N", lat: -3.11, lon: -60.02 },
  BA: { uf: "BA", name: "Bahia", region: "NE", lat: -12.97, lon: -38.50 },
  CE: { uf: "CE", name: "Ceará", region: "NE", lat: -3.73, lon: -38.52 },
  DF: { uf: "DF", name: "Distrito Federal", region: "CO", lat: -15.79, lon: -47.88 },
  ES: { uf: "ES", name: "Espírito Santo", region: "SE", lat: -20.31, lon: -40.31 },
  GO: { uf: "GO", name: "Goiás", region: "CO", lat: -16.68, lon: -49.26 },
  MA: { uf: "MA", name: "Maranhão", region: "NE", lat: -2.53, lon: -44.30 },
  MT: { uf: "MT", name: "Mato Grosso", region: "CO", lat: -15.60, lon: -56.09 },
  MS: { uf: "MS", name: "Mato Grosso do Sul", region: "CO", lat: -20.46, lon: -54.62 },
  MG: { uf: "MG", name: "Minas Gerais", region: "SE", lat: -19.91, lon: -43.93 },
  PA: { uf: "PA", name: "Pará", region: "N", lat: -1.45, lon: -48.50 },
  PB: { uf: "PB", name: "Paraíba", region: "NE", lat: -7.11, lon: -34.86 },
  PR: { uf: "PR", name: "Paraná", region: "S", lat: -25.42, lon: -49.27 },
  PE: { uf: "PE", name: "Pernambuco", region: "NE", lat: -8.04, lon: -34.87 },
  PI: { uf: "PI", name: "Piauí", region: "NE", lat: -5.09, lon: -42.80 },
  RJ: { uf: "RJ", name: "Rio de Janeiro", region: "SE", lat: -22.90, lon: -43.17 },
  RN: { uf: "RN", name: "Rio Grande do Norte", region: "NE", lat: -5.79, lon: -35.20 },
  RS: { uf: "RS", name: "Rio Grande do Sul", region: "S", lat: -30.03, lon: -51.21 },
  RO: { uf: "RO", name: "Rondônia", region: "N", lat: -8.76, lon: -63.90 },
  RR: { uf: "RR", name: "Roraima", region: "N", lat: 2.82, lon: -60.67 },
  SC: { uf: "SC", name: "Santa Catarina", region: "S", lat: -27.59, lon: -48.54 },
  SP: { uf: "SP", name: "São Paulo", region: "SE", lat: -23.55, lon: -46.63 },
  SE: { uf: "SE", name: "Sergipe", region: "NE", lat: -10.94, lon: -37.07 },
  TO: { uf: "TO", name: "Tocantins", region: "N", lat: -10.18, lon: -48.33 }
};

// Pré-calcula (x, y) projetados para cada capital
Object.values(BRAZIL_STATES).forEach(st => {
  const pt = projectBrazilLatLon(st.lat, st.lon);
  st.x = pt.x;
  st.y = pt.y;
});

const BRAZIL_OUTLINE_PATH = (() => {
  const pts = BRAZIL_OUTLINE_LATLON.map(([lat, lon]) => projectBrazilLatLon(lat, lon));
  return pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ") + " Z";
})();

const BRAZIL_REGION_PATHS = BRAZIL_REGION_LINES.map(line =>
  line.map(([lat, lon], i) => {
    const p = projectBrazilLatLon(lat, lon);
    return `${i === 0 ? "M" : "L"}${p.x},${p.y}`;
  }).join(" ")
);

// Mapeamento de UF e Estádio para os clubes dos modos clássicos (Desafio, Carreira Rápida e Europa)
const CLASSIC_CLUB_GEO = {
  "Flamengo": { uf: "RJ", stadium: "Maracanã" },
  "Palmeiras": { uf: "SP", stadium: "Allianz Parque" },
  "São Paulo": { uf: "SP", stadium: "MorumBIS" },
  "Corinthians": { uf: "SP", stadium: "Neo Química Arena" },
  "Santos": { uf: "SP", stadium: "Vila Belmiro" },
  "Botafogo": { uf: "RJ", stadium: "Nilton Santos" },
  "Fluminense": { uf: "RJ", stadium: "Maracanã" },
  "Vasco da Gama": { uf: "RJ", stadium: "São Januário" },
  "Atlético-MG": { uf: "MG", stadium: "Arena MRV" },
  "Cruzeiro": { uf: "MG", stadium: "Mineirão" },
  "América-MG": { uf: "MG", stadium: "Independência" },
  "Grêmio": { uf: "RS", stadium: "Arena do Grêmio" },
  "Internacional": { uf: "RS", stadium: "Beira-Rio" },
  "Juventude": { uf: "RS", stadium: "Alfredo Jaconi" },
  "Bahia": { uf: "BA", stadium: "Arena Fonte Nova" },
  "Vitória": { uf: "BA", stadium: "Barradão" },
  "Fortaleza": { uf: "CE", stadium: "Arena Castelão" },
  "Ceará": { uf: "CE", stadium: "Arena Castelão" },
  "Sport Recife": { uf: "PE", stadium: "Ilha do Retiro" },
  "Sport": { uf: "PE", stadium: "Ilha do Retiro" },
  "Náutico": { uf: "PE", stadium: "Aflitos" },
  "Santa Cruz": { uf: "PE", stadium: "Arruda" },
  "Athletico-PR": { uf: "PR", stadium: "Ligga Arena" },
  "Coritiba": { uf: "PR", stadium: "Couto Pereira" },
  "Goiás": { uf: "GO", stadium: "Serrinha" },
  "Atlético-GO": { uf: "GO", stadium: "Antônio Accioly" },
  "Vila Nova": { uf: "GO", stadium: "OBA" },
  "Criciúma": { uf: "SC", stadium: "Heriberto Hülse" },
  "Avaí": { uf: "SC", stadium: "Ressacada" },
  "Chapecoense": { uf: "SC", stadium: "Arena Condá" },
  "Cuiabá": { uf: "MT", stadium: "Arena Pantanal" },
  "RB Bragantino": { uf: "SP", stadium: "Nabi Abi Chedid" },
  "Ponte Preta": { uf: "SP", stadium: "Moisés Lucarelli" },
  "Guarani": { uf: "SP", stadium: "Brinco de Ouro" },
  "Paysandu": { uf: "PA", stadium: "Curuzu" },
  "Remo": { uf: "PA", stadium: "Baenão" },
  "CRB": { uf: "AL", stadium: "Rei Pelé" },
  "CSA": { uf: "AL", stadium: "Rei Pelé" },
  "Real Madrid": { uf: "ES", stadium: "Santiago Bernabéu" },
  "Barcelona": { uf: "ES", stadium: "Camp Nou" },
  "Atlético de Madrid": { uf: "ES", stadium: "Metropolitano" },
  "Athletic Bilbao": { uf: "ES", stadium: "San Mamés" },
  "Real Sociedad": { uf: "ES", stadium: "Anoeta" },
  "Villarreal": { uf: "ES", stadium: "La Cerámica" },
  "Real Betis": { uf: "ES", stadium: "Benito Villamarín" },
  "Manchester City": { uf: "EN", stadium: "Etihad Stadium" },
  "Liverpool": { uf: "EN", stadium: "Anfield" },
  "Arsenal": { uf: "EN", stadium: "Emirates Stadium" },
  "Chelsea": { uf: "EN", stadium: "Stamford Bridge" },
  "Manchester United": { uf: "EN", stadium: "Old Trafford" },
  "Tottenham": { uf: "EN", stadium: "Tottenham Hotspur Stadium" },
  "Newcastle": { uf: "EN", stadium: "St. James' Park" },
  "Inter de Milão": { uf: "IT", stadium: "San Siro" },
  "AC Milan": { uf: "IT", stadium: "San Siro" },
  "Juventus": { uf: "IT", stadium: "Allianz Stadium" },
  "Napoli": { uf: "IT", stadium: "Diego Armando Maradona" },
  "Atalanta": { uf: "IT", stadium: "Gewiss Stadium" },
  "AS Roma": { uf: "IT", stadium: "Estádio Olímpico" },
  "Lazio": { uf: "IT", stadium: "Estádio Olímpico" }
};

function getClubUf(club, playerState) {
  if (!club) return "SP";
  if (club.isPlayer) return (playerState && playerState.clubUf) || "SP";
  if (club.uf && BRAZIL_STATES[club.uf]) return club.uf;
  const cleanName = (club.name || "").replace(/\s*\([A-Z]{2,3}\)\s*$/, "").trim();
  if (CLASSIC_CLUB_GEO[cleanName] && BRAZIL_STATES[CLASSIC_CLUB_GEO[cleanName].uf]) {
    return CLASSIC_CLUB_GEO[cleanName].uf;
  }
  const ufs = ["SP", "RJ", "MG", "RS", "PR", "BA", "PE", "CE", "GO", "SC"];
  let h = 0;
  const s = club.id || club.name || "X";
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
  return ufs[h % ufs.length];
}

function getClubStadiumName(club, playerState) {
  if (!club) return "Arena Municipal";
  if (club.isPlayer) {
    return (playerState && playerState.stadiumName) || `Arena ${(playerState && playerState.clubName) || club.name}`;
  }
  if (club.stadium) return club.stadium;
  const cleanName = (club.name || "").replace(/\s*\([A-Z]{2,3}\)\s*$/, "").trim();
  if (CLASSIC_CLUB_GEO[cleanName] && CLASSIC_CLUB_GEO[cleanName].stadium) {
    return CLASSIC_CLUB_GEO[cleanName].stadium;
  }
  return `Estádio do ${cleanName}`;
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function computeBrazilTravel(fromUf, toUf, isHome = false) {
  if (isHome) {
    return {
      isHome: true,
      fromUf,
      toUf: fromUf,
      km: 0,
      cost: 0,
      extraFatigue: 0,
      label: "🏟️ Jogo em Casa (Sem viagem)",
      tier: "home"
    };
  }
  const s1 = BRAZIL_STATES[fromUf] || BRAZIL_STATES.SP;
  const s2 = BRAZIL_STATES[toUf] || BRAZIL_STATES.SP;
  if (s1.uf === s2.uf) {
    return {
      isHome: false,
      fromUf: s1.uf,
      toUf: s2.uf,
      km: 120,
      cost: 12000,
      extraFatigue: 0,
      label: `🚌 Mesmo estado (${s1.uf}) — Viagem curta`,
      tier: "local"
    };
  }
  const km = Math.max(250, haversineKm(s1.lat, s1.lon, s2.lat, s2.lon));
  if (km <= 850) {
    return {
      isHome: false,
      fromUf: s1.uf,
      toUf: s2.uf,
      km,
      cost: 38000,
      extraFatigue: 3,
      label: `✈️ Voo Regional (${s1.uf} → ${s2.uf})`,
      tier: "regional"
    };
  }
  if (km <= 1800) {
    return {
      isHome: false,
      fromUf: s1.uf,
      toUf: s2.uf,
      km,
      cost: 75000,
      extraFatigue: 5,
      label: `✈️ Voo Nacional (${s1.uf} → ${s2.uf})`,
      tier: "national"
    };
  }
  return {
    isHome: false,
    fromUf: s1.uf,
    toUf: s2.uf,
    km,
    cost: 115000,
    extraFatigue: 8,
    label: `✈️ Viagem Longa (${s1.uf} → ${s2.uf})`,
    tier: "long"
  };
}

function renderBrazilTravelMapSVG(fromUf, toUf, isHome = false) {
  const s1 = BRAZIL_STATES[fromUf] || BRAZIL_STATES.SP;
  const s2 = BRAZIL_STATES[toUf] || BRAZIL_STATES.SP;
  const midX = (s1.x + s2.x) / 2;
  const midY = Math.min(s1.y, s2.y) - 26;

  const stateDots = Object.values(BRAZIL_STATES).map(st => {
    if (st.uf === s1.uf || (!isHome && st.uf === s2.uf)) return "";
    return `<circle cx="${st.x}" cy="${st.y}" r="2" fill="rgba(226,232,240,0.35)"/>`;
  }).join("");

  return `
    <svg viewBox="0 0 320 320" class="brazil-map-svg" role="img" aria-label="Mapa do Brasil: ${s1.uf} para ${s2.uf}">
      <defs>
        <linearGradient id="brFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#15803d" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#0f766e" stop-opacity="0.32"/>
        </linearGradient>
      </defs>
      <rect width="320" height="320" rx="14" fill="rgba(15,23,42,0.55)" stroke="rgba(148,163,184,0.18)"/>

      <!-- Contorno geográfico fiel do Brasil -->
      <path d="${BRAZIL_OUTLINE_PATH}" fill="url(#brFill)" stroke="#34d399" stroke-width="2.2" stroke-linejoin="round"/>

      <!-- Divisórias das 5 regiões -->
      ${BRAZIL_REGION_PATHS.map(d => `<path d="${d}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1" stroke-dasharray="3 3"/>`).join("")}

      ${stateDots}

      ${!isHome && s1.uf !== s2.uf ? `
        <path d="M ${s1.x} ${s1.y} Q ${midX} ${midY} ${s2.x} ${s2.y}"
          fill="none" stroke="#facc15" stroke-width="2.6" stroke-dasharray="6 4"/>
      ` : ""}

      <!-- Pino Origem (Seu Clube) -->
      <circle cx="${s1.x}" cy="${s1.y}" r="10" fill="rgba(16,185,129,0.32)"/>
      <circle cx="${s1.x}" cy="${s1.y}" r="5.2" fill="#10b981" stroke="#ffffff" stroke-width="1.8"/>
      <rect x="${s1.x - 14}" y="${s1.y - 23}" width="28" height="14" rx="4" fill="#064e3b" stroke="#34d399" stroke-width="1"/>
      <text x="${s1.x}" y="${s1.y - 13}" text-anchor="middle" fill="#ffffff" font-size="9.5" font-weight="800">${s1.uf}</text>

      ${!isHome && s1.uf !== s2.uf ? `
        <!-- Pino Destino (Adversário) -->
        <circle cx="${s2.x}" cy="${s2.y}" r="10" fill="rgba(239,68,68,0.32)"/>
        <circle cx="${s2.x}" cy="${s2.y}" r="5.2" fill="#ef4444" stroke="#ffffff" stroke-width="1.8"/>
        <rect x="${s2.x - 14}" y="${s2.y + 9}" width="28" height="14" rx="4" fill="#7f1d1d" stroke="#f87171" stroke-width="1"/>
        <text x="${s2.x}" y="${s2.y + 19}" text-anchor="middle" fill="#ffffff" font-size="9.5" font-weight="800">${s2.uf}</text>
      ` : ""}
    </svg>
  `;
}
