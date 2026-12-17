// Mapa do Brasil, Coordenadas das 27 UFs e Logística de Viagens (Fase 2)

const BRAZIL_STATES = {
  AC: { uf: "AC", name: "Acre", region: "N", lat: -9.97, lon: -67.81, x: 42, y: 124 },
  AL: { uf: "AL", name: "Alagoas", region: "NE", lat: -9.66, lon: -35.73, x: 268, y: 126 },
  AP: { uf: "AP", name: "Amapá", region: "N", lat: 0.03, lon: -51.06, x: 162, y: 40 },
  AM: { uf: "AM", name: "Amazonas", region: "N", lat: -3.11, lon: -60.02, x: 84, y: 78 },
  BA: { uf: "BA", name: "Bahia", region: "NE", lat: -12.97, lon: -38.50, x: 242, y: 148 },
  CE: { uf: "CE", name: "Ceará", region: "NE", lat: -3.73, lon: -38.52, x: 248, y: 84 },
  DF: { uf: "DF", name: "Distrito Federal", region: "CO", lat: -15.79, lon: -47.88, x: 186, y: 168 },
  ES: { uf: "ES", name: "Espírito Santo", region: "SE", lat: -20.31, lon: -40.31, x: 238, y: 200 },
  GO: { uf: "GO", name: "Goiás", region: "CO", lat: -16.68, lon: -49.26, x: 174, y: 176 },
  MA: { uf: "MA", name: "Maranhão", region: "NE", lat: -2.53, lon: -44.30, x: 206, y: 74 },
  MT: { uf: "MT", name: "Mato Grosso", region: "CO", lat: -15.60, lon: -56.09, x: 128, y: 164 },
  MS: { uf: "MS", name: "Mato Grosso do Sul", region: "CO", lat: -20.46, lon: -54.62, x: 138, y: 204 },
  MG: { uf: "MG", name: "Minas Gerais", region: "SE", lat: -19.91, lon: -43.93, x: 210, y: 196 },
  PA: { uf: "PA", name: "Pará", region: "N", lat: -1.45, lon: -48.50, x: 172, y: 66 },
  PB: { uf: "PB", name: "Paraíba", region: "NE", lat: -7.11, lon: -34.86, x: 274, y: 106 },
  PR: { uf: "PR", name: "Paraná", region: "S", lat: -25.42, lon: -49.27, x: 174, y: 242 },
  PE: { uf: "PE", name: "Pernambuco", region: "NE", lat: -8.04, lon: -34.87, x: 272, y: 116 },
  PI: { uf: "PI", name: "Piauí", region: "NE", lat: -5.09, lon: -42.80, x: 222, y: 98 },
  RJ: { uf: "RJ", name: "Rio de Janeiro", region: "SE", lat: -22.90, lon: -43.17, x: 218, y: 222 },
  RN: { uf: "RN", name: "Rio Grande do Norte", region: "NE", lat: -5.79, lon: -35.20, x: 270, y: 96 },
  RS: { uf: "RS", name: "Rio Grande do Sul", region: "S", lat: -30.03, lon: -51.21, x: 160, y: 280 },
  RO: { uf: "RO", name: "Rondônia", region: "N", lat: -8.76, lon: -63.90, x: 76, y: 126 },
  RR: { uf: "RR", name: "Roraima", region: "N", lat: 2.82, lon: -60.67, x: 96, y: 28 },
  SC: { uf: "SC", name: "Santa Catarina", region: "S", lat: -27.59, lon: -48.54, x: 178, y: 262 },
  SP: { uf: "SP", name: "São Paulo", region: "SE", lat: -23.55, lon: -46.63, x: 194, y: 226 },
  SE: { uf: "SE", name: "Sergipe", region: "NE", lat: -10.94, lon: -37.07, x: 260, y: 136 },
  TO: { uf: "TO", name: "Tocantins", region: "N", lat: -10.18, lon: -48.33, x: 184, y: 124 }
};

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
  // Fallback determinístico baseado no ID do clube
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
  const midY = Math.min(s1.y, s2.y) - 24;

  const stateDots = Object.values(BRAZIL_STATES).map(st => {
    const isFrom = st.uf === s1.uf;
    const isTo = !isHome && st.uf === s2.uf;
    if (isFrom || isTo) return "";
    return `<circle cx="${st.x}" cy="${st.y}" r="2.2" fill="rgba(148,163,184,0.45)"/>`;
  }).join("");

  return `
    <svg viewBox="0 0 320 310" class="brazil-map-svg" role="img" aria-label="Mapa de viagem ${s1.uf} para ${s2.uf}">
      <!-- Silhueta estilizada do Brasil -->
      <path d="M96,18 L138,24 L172,34 L218,62 L276,94 L282,126 L262,158 L248,196 L226,228 L192,256 L166,294 L144,284 L152,256 L132,226 L124,186 L92,152 L34,132 L32,108 L64,72 L82,42 Z"
        fill="rgba(16,185,129,0.14)" stroke="rgba(16,185,129,0.55)" stroke-width="2" stroke-linejoin="round"/>
      ${stateDots}

      ${!isHome && s1.uf !== s2.uf ? `
        <path d="M ${s1.x} ${s1.y} Q ${midX} ${midY} ${s2.x} ${s2.y}"
          fill="none" stroke="#facc15" stroke-width="2.4" stroke-dasharray="5 4"/>
      ` : ""}

      <!-- Pino Origem (Seu Clube) -->
      <circle cx="${s1.x}" cy="${s1.y}" r="9" fill="rgba(16,185,129,0.28)"/>
      <circle cx="${s1.x}" cy="${s1.y}" r="4.8" fill="#10b981" stroke="#ffffff" stroke-width="1.5"/>
      <text x="${s1.x}" y="${s1.y - 10}" text-anchor="middle" fill="#6ee7b7" font-size="10" font-weight="800">${s1.uf}</text>

      ${!isHome && s1.uf !== s2.uf ? `
        <!-- Pino Destino (Adversário) -->
        <circle cx="${s2.x}" cy="${s2.y}" r="9" fill="rgba(239,68,68,0.28)"/>
        <circle cx="${s2.x}" cy="${s2.y}" r="4.8" fill="#ef4444" stroke="#ffffff" stroke-width="1.5"/>
        <text x="${s2.x}" y="${s2.y + 16}" text-anchor="middle" fill="#fca5a5" font-size="10" font-weight="800">${s2.uf}</text>
      ` : ""}
    </svg>
  `;
}
