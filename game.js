// Motor principal do Clube Gestor FC

const STORAGE_KEY = "clube_gestor_fc_v1";
const TEACHER_STORAGE_KEY = "clube_gestor_fc_teacher_v1";
const FORM_URL_STORAGE_KEY = "clube_gestor_fc_form_url_v1";
const SYNC_URL_STORAGE_KEY = "clube_gestor_fc_sync_url_v1";
const THEME_STORAGE_KEY = "clube_gestor_fc_theme_v1";
const DEFAULT_SYNC_URL = "https://script.google.com/macros/s/AKfycbzlzL8dR5SxbcnqnrLIKfogYWPZL8sAZN9ChSJpU35NiRAwDJpI_dwhpjcCJpAjGbQRRQ/exec";

function applyVisualTheme(themeName) {
  const valid = ["original", "almanaque", "broadcast", "brasfoot", "prancheta"];
  const chosen = valid.includes(themeName) ? themeName : "original";
  document.body.dataset.theme = chosen;
  try { localStorage.setItem(THEME_STORAGE_KEY, chosen); } catch (e) {}
  document.querySelectorAll(".theme-select").forEach(sel => { sel.value = chosen; });
}

function getActiveSyncUrl() {
  return (localStorage.getItem(SYNC_URL_STORAGE_KEY) || DEFAULT_SYNC_URL || "").trim();
}

let state = null;
let marketFilter = "ALL";
let marketSearchQuery = "";
let squadPosFilter = "ALL";
let squadStatusFilter = "ALL";
let squadSearchQuery = "";
let leagueCompView = "league";
let infraSubView = "stadium";
let statsScope = "league";
let viewingDivIndex = null;
let draggedPlayerId = null;
let matchTimer = null;

// ===================== UTILITÁRIOS =====================
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function safeAttrEncode(str) {
  return encodeURIComponent(String(str || "")).replace(/'/g, "%27");
}

function formatMoney(value) {
  const neg = value < 0;
  const abs = Math.round(Math.abs(value));
  const str = abs.toLocaleString("pt-BR");
  return `${neg ? "- " : ""}R$ ${str}`;
}

function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seedNum) {
  let a = seedNum >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function nextRand() {
  state.rngState = (state.rngState + 0x6d2b79f5) | 0;
  let t = Math.imul(state.rngState ^ (state.rngState >>> 15), 1 | state.rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function randInt(min, max) {
  return Math.floor(nextRand() * (max - min + 1)) + min;
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.add("hidden"), 3200);
}

function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CG";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

// ===================== GERAÇÃO DE CALENDÁRIO (ROUND ROBIN) =====================
function generateSchedule(clubIds) {
  // Algoritmo do círculo para 8 times -> 7 rodadas ida + 7 volta = 14 rodadas
  const teams = [...clubIds];
  const n = teams.length;
  const firstHalf = [];

  for (let round = 0; round < n - 1; round++) {
    const matches = [];
    for (let i = 0; i < n / 2; i++) {
      const t1 = teams[i];
      const t2 = teams[n - 1 - i];
      const flip = (round + i) % 2 === 1;
      matches.push({
        home: flip ? t2 : t1,
        away: flip ? t1 : t2,
        played: false,
        homeGoals: null,
        awayGoals: null
      });
    }
    firstHalf.push(matches);
    const last = teams.pop();
    teams.splice(1, 0, last);
  }

  const secondHalf = firstHalf.map(roundMatches =>
    roundMatches.map(m => ({
      home: m.away,
      away: m.home,
      played: false,
      homeGoals: null,
      awayGoals: null
    }))
  );

  return [...firstHalf, ...secondHalf];
}

function getTotalRounds(s = state) {
  if (!s) return GAME_CONFIG.TOTAL_ROUNDS;
  if (s.totalRounds) return s.totalRounds;
  if (Array.isArray(s.schedule) && s.schedule.length > 0) return s.schedule.length;
  return GAME_CONFIG.TOTAL_ROUNDS;
}

function getTransferWindowRounds(s = state) {
  return getTotalRounds(s) >= 30 ? [1, 2, 3, 4, 19, 20, 21, 22] : GAME_CONFIG.TRANSFER_WINDOW_ROUNDS;
}

function getDivisionsCatalog(s = state) {
  return (s && s.isFullBr2026 && typeof BR2026_DIVISIONS !== "undefined") ? BR2026_DIVISIONS : DIVISIONS_CATALOG;
}

function getCupSchedule() {
  if (state && state.cup && Array.isArray(state.cup.rounds) && state.cup.rounds.length === 5) {
    if (state.isFullBr2026) {
      return [
        { stageIndex: 0, afterRound: 6, name: "1ª Fase (32 avos)", prizeWin: 140000, prizeParticipation: 40000 },
        { stageIndex: 1, afterRound: 12, name: "Oitavas de Final", prizeWin: 240000, prizeParticipation: 60000 },
        { stageIndex: 2, afterRound: 18, name: "Quartas de Final", prizeWin: 380000, prizeParticipation: 85000 },
        { stageIndex: 3, afterRound: 24, name: "Semifinal", prizeWin: 550000, prizeParticipation: 120000 },
        { stageIndex: 4, afterRound: 32, name: "Grande Final", prizeWin: 950000, prizeParticipation: 200000 }
      ];
    }
    return GAME_CONFIG.CUP_SCHEDULE_32;
  }
  return GAME_CONFIG.CUP_SCHEDULE;
}

function createCupBracket(clubIds, seedStr) {
  const rng = createRng(hashSeed(seedStr + "_COPA"));
  const shuffled = [...clubIds];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const totalTeams = shuffled.length >= 32 ? 32 : 8;
  const trimmed = shuffled.slice(0, totalTeams);
  const numStages = totalTeams === 32 ? 5 : 3;

  const firstRound = [];
  for (let i = 0; i < totalTeams / 2; i++) {
    firstRound.push({
      home: trimmed[i * 2],
      away: trimmed[i * 2 + 1],
      played: false,
      homeGoals: null,
      awayGoals: null,
      penalties: null,
      winner: null
    });
  }

  const rounds = [firstRound];
  let matchCount = totalTeams / 4;
  for (let s = 1; s < numStages; s++) {
    rounds.push(
      Array.from({ length: matchCount }, () => ({
        home: null, away: null, played: false, homeGoals: null, awayGoals: null, penalties: null, winner: null
      }))
    );
    matchCount /= 2;
  }

  return {
    pendingStage: null,
    completedStages: [],
    rounds,
    championId: null,
    playerStatus: totalTeams === 32 ? "1ª Fase (32 avos)" : "Quartas de Final"
  };
}

function createLibertadoresBracket(playerClubObj, seedStr, seasonNum) {
  const rng = createRng(hashSeed(`${seedStr}_LIB_S${seasonNum}`));
  const libOpps = LIBERTADORES_CLUBS.map(c => ({
    ...c,
    crest: generateRandomCrest(rng, c.color),
    isPlayer: false
  }));
  const allClubs = [playerClubObj, ...libOpps];
  const ids = allClubs.map(c => c.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  const qf = [];
  for (let i = 0; i < 4; i++) {
    qf.push({
      home: ids[i * 2], away: ids[i * 2 + 1],
      played: false, homeGoals: null, awayGoals: null, penalties: null, winner: null
    });
  }
  const sf = [0, 1].map(() => ({
    home: null, away: null, played: false, homeGoals: null, awayGoals: null, penalties: null, winner: null
  }));
  const fin = [{
    home: null, away: null, played: false, homeGoals: null, awayGoals: null, penalties: null, winner: null
  }];
  return {
    clubs: libOpps,
    pendingStage: null,
    completedStages: [],
    rounds: [qf, sf, fin],
    championId: null,
    playerStatus: "Quartas da Libertadores"
  };
}

function buildRivalRoster(club, rngFn) {
  const realList = REAL_CLUB_STARS[club.name];
  const baseOvr = club.ovr || 66;
  const slots = realList || [
    { pos: "GOL", role: "GOL", age: 27 },
    { pos: "DEF", role: "ZAG", age: 26 },
    { pos: "DEF", role: "LAT", age: 24 },
    { pos: "MEI", role: "VOL", age: 25 },
    { pos: "MEI", role: "MEI-A", age: 24 },
    { pos: "ATA", role: "CA", age: 25 }
  ];

  return slots.map((tpl, idx) => {
    const nat = tpl.nat || (rngFn() < 0.25 ? "AR" : "BR");
    const natInfo = NATIONALITIES_CATALOG[nat] || NATIONALITIES_CATALOG.BR;
    const name = tpl.name || `${natInfo.first[Math.floor(rngFn() * natInfo.first.length)]} ${natInfo.last[Math.floor(rngFn() * natInfo.last.length)]}`;
    const ovr = clamp(baseOvr + Math.floor(rngFn() * 6) - 2 + (idx >= 4 ? 1 : 0), 54, 86);
    const age = tpl.age || (21 + Math.floor(rngFn() * 11));
    const pot = clamp(ovr + (age <= 23 ? 6 : 2), ovr, 89);
    const ovrFactor = Math.max(1, ovr - 55);
    const value = Math.max(100000, Math.round(((85000 + Math.pow(ovrFactor, 1.85) * 3400) * (age <= 22 ? 1.2 : age >= 32 ? 0.7 : 1)) / 10000) * 10000);
    const salary = Math.max(8500, Math.round((value * 0.06) / 500) * 500);
    return {
      id: `riv_${club.id}_${idx + 1}`,
      name,
      nat,
      pos: tpl.pos,
      role: tpl.role || defaultRoleForPos(tpl.pos, idx),
      age,
      ovr,
      pot,
      salary,
      value,
      energy: 95,
      goals: 0,
      injuredRounds: 0,
      starter: false,
      fromYouth: false
    };
  });
}

function buildDivisionAiClubs(divIndex, mode, seedNorm, seasonNum, classOpponents = [], fullEight = false) {
  const rawList = mode === "career" || fullEight
    ? DIVISIONS_CATALOG[divIndex].clubs
    : AI_CLUBS_TEMPLATE;
  const baseList = fullEight ? rawList.slice(0, 8) : rawList.slice(0, 7);
  const crestRng = createRng(hashSeed(`${seedNorm}_CRESTS_S${seasonNum}_D${divIndex}`));

  // Substitui até 7 adversários com nomes e escudos dos times criados pelos alunos da turma (apenas na divisão do jogador)
  return baseList.map((c, idx) => {
    const uniqueId = `d${divIndex}_${c.id}`;
    const peer = !fullEight ? classOpponents[idx] : null;
    const clubObj = (peer && peer.club) ? {
      ...c,
      id: uniqueId,
      name: peer.club,
      short: peer.short || getInitials(peer.club),
      color: (peer.crest && peer.crest.primary) || c.color,
      crest: peer.crest ? { ...peer.crest } : generateRandomCrest(crestRng, c.color),
      fromClassPeer: peer.manager || "",
      isPlayer: false,
      pts: 0, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0
    } : {
      ...c,
      id: uniqueId,
      crest: generateRandomCrest(crestRng, c.color),
      isPlayer: false,
      pts: 0, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0
    };
    clubObj.roster = buildRivalRoster(clubObj, crestRng);
    return clubObj;
  });
}

function buildWorldDivisions(playerClub, playerDivIdx, mode, seedNorm, seasonNum, classOpponents = []) {
  return DIVISIONS_CATALOG.map((div, dIdx) => {
    if (dIdx === playerDivIdx) {
      const aiClubs = buildDivisionAiClubs(dIdx, mode, seedNorm, seasonNum, classOpponents, false);
      const clubs = [playerClub, ...aiClubs];
      return { id: div.id, name: div.name, clubs, schedule: generateSchedule(clubs.map(c => c.id)) };
    }
    const aiClubs = buildDivisionAiClubs(dIdx, "career", seedNorm, seasonNum, [], true);
    return { id: div.id, name: div.name, clubs: aiClubs, schedule: generateSchedule(aiClubs.map(c => c.id)) };
  });
}

function buildFullBr2026Divisions(playerClub, playerDivIdx, seedNorm, seasonNum = 1) {
  return BR2026_DIVISIONS.map((div, dIdx) => {
    const crestRng = createRng(hashSeed(`${seedNorm}_BR26_S${seasonNum}_D${dIdx}`));
    const rawList = BR2026_CLUBS_BY_DIV[dIdx] || [];
    const aiRaw = dIdx === playerDivIdx ? rawList.slice(0, 19) : rawList.slice(0, 20);
    const aiClubs = aiRaw.map(c => {
      const clubObj = {
        ...c,
        crest: generateRandomCrest(crestRng, c.color),
        isPlayer: false,
        pts: 0, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0
      };
      clubObj.roster = buildRivalRoster(clubObj, crestRng);
      return clubObj;
    });
    const clubs = dIdx === playerDivIdx ? [playerClub, ...aiClubs] : aiClubs;
    return { id: div.id, name: div.name, clubs, schedule: generateSchedule(clubs.map(c => c.id)) };
  });
}

function getAllWorldClubIds(targetState = state) {
  if (targetState && Array.isArray(targetState.worldDivisions) && targetState.worldDivisions.length === 4) {
    if (targetState.isFullBr2026) {
      // Seleciona o clube do jogador + 31 clubes das 4 séries para a Copa do Brasil (32 times)
      const picked = ["player"];
      [3, 2, 1, 0].forEach(dIdx => {
        const div = targetState.worldDivisions[dIdx];
        if (!div) return;
        div.clubs.forEach(c => {
          if (c.id !== "player" && picked.length < 32 && (dIdx === 3 || picked.length < 32)) {
            picked.push(c.id);
          }
        });
      });
      return picked.slice(0, 32);
    }
    const ids = [];
    targetState.worldDivisions.forEach(d => d.clubs.forEach(c => ids.push(c.id)));
    return ids;
  }
  return targetState.clubs.map(c => c.id);
}

// ===================== CRIAÇÃO DO ESTADO INICIAL =====================
function createNewGame({ managerName, clubName, clubColor, clubCrest, seed, mode = "challenge", countryLeague = "BR", br2026StartDiv = 0, clubUf = "SP", stadiumName = "", wcNationId = "nat_BR", classOpponents = [] }) {
  const seedNorm = seed.trim().toUpperCase() || "TURMA-2026";
  const rngInit = hashSeed(seedNorm);
  const isWorldCupOnly = mode === "worldcup_only";
  const isFullBr2026 = mode === "br2026" && countryLeague === "BR";
  const isFullWorldLeague = mode === "br2026" && countryLeague !== "BR";
  const leagueMeta = isWorldCupOnly
    ? PLAYABLE_LEAGUES_CATALOG.BR
    : (PLAYABLE_LEAGUES_CATALOG[countryLeague] || PLAYABLE_LEAGUES_CATALOG.BR);
  const isEuropean = Boolean(leagueMeta.isEuropean);
  const isCareer = isFullBr2026 || (!isEuropean && mode === "career");
  const divIndex = isFullBr2026
    ? clamp(Number(br2026StartDiv) || 0, 0, 3)
    : isEuropean ? 3 : (isCareer ? 0 : 3);
  const divInfo = isFullBr2026
    ? BR2026_DIVISIONS[divIndex]
    : (isCareer ? DIVISIONS_CATALOG[0] : null);

  const wcNationObj = isWorldCupOnly && typeof WORLD_CUP_NATIONS !== "undefined"
    ? (WORLD_CUP_NATIONS.find(n => n.id === wcNationId) || WORLD_CUP_NATIONS[0])
    : null;
  const resolvedClubName = wcNationObj ? wcNationObj.name : ((clubName || "Clube Gestor FC").trim());
  const finalCrest = wcNationObj
    ? { ...wcNationObj.crest }
    : (clubCrest || {
      shape: "classic",
      pattern: "vstripes",
      icon: "initials",
      primary: clubColor || "#10b981",
      secondary: "#ffffff",
      iconColor: "#facc15"
    });

  const playerClub = {
    id: "player",
    name: resolvedClubName,
    short: wcNationObj ? wcNationObj.short : getInitials(resolvedClubName),
    color: finalCrest.primary,
    crest: { ...finalCrest },
    isPlayer: true,
    pts: 0, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0
  };

  let worldDivisions = null;
  let clubs = [];
  let schedule = [];
  let cupIds = [];

  if (isFullBr2026) {
    worldDivisions = buildFullBr2026Divisions(playerClub, divIndex, seedNorm, 1);
    clubs = worldDivisions[divIndex].clubs;
    schedule = worldDivisions[divIndex].schedule;
    // 32 clubes na Copa do Brasil: jogador + 14 da A + 8 da B + 5 da C + 4 da D
    const quotas = { 3: 14, 2: 8, 1: 5, 0: 4 };
    cupIds = ["player"];
    [3, 2, 1, 0].forEach(dIdx => {
      let added = 0;
      worldDivisions[dIdx].clubs.forEach(c => {
        if (c.id !== "player" && added < quotas[dIdx] && cupIds.length < 32) {
          cupIds.push(c.id);
          added++;
        }
      });
    });
  } else if (isEuropean) {
    const euroRng = createRng(hashSeed(seedNorm + "_EURO_" + leagueMeta.id));
    const rivalSource = (isFullWorldLeague && typeof getFullLeagueRivals === "function")
      ? getFullLeagueRivals(leagueMeta.id)
      : leagueMeta.rivals;
    const euroRivals = rivalSource.map(c => {
      const clubObj = {
        ...c,
        crest: generateRandomCrest(euroRng, c.color),
        isPlayer: false,
        pts: 0, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0
      };
      clubObj.roster = buildRivalRoster(clubObj, euroRng);
      return clubObj;
    });
    clubs = [playerClub, ...euroRivals];
    schedule = generateSchedule(clubs.map(c => c.id));
    cupIds = clubs.slice(0, 16).map(c => c.id);
  } else {
    worldDivisions = buildWorldDivisions(playerClub, divIndex, mode, seedNorm, 1, classOpponents);
    clubs = worldDivisions[divIndex].clubs;
    schedule = worldDivisions[divIndex].schedule;
    worldDivisions.forEach(d => d.clubs.forEach(c => cupIds.push(c.id)));
  }

  const ovrShift = isEuropean ? (leagueMeta.squadOvrBoost || 7) : (isCareer ? divInfo.ovrOffset : 0);
  const salScale = isEuropean ? 1.35 : (isFullBr2026 ? (0.65 + divIndex * 0.16) : (isCareer ? 0.68 : 1.0));

  const baseTemplate = (isCareer || isEuropean)
    ? [...INITIAL_SQUAD_TEMPLATE, ...CAREER_EXTRA_SQUAD_TEMPLATE]
    : INITIAL_SQUAD_TEMPLATE;

  const squad = baseTemplate.map((p, idx) => ({
    ...p,
    ovr: clamp(p.ovr + ovrShift, 52, 86),
    pot: clamp(p.pot + Math.round(ovrShift * 0.6), 62, 90),
    salary: Math.max(5500, Math.round((p.salary * salScale) / 500) * 500),
    value: Math.max(80000, Math.round((p.value * salScale) / 10000) * 10000),
    id: `p_init_${idx + 1}`,
    energy: 95,
    matchesPlayed: 0,
    goals: 0,
    injuredRounds: 0,
    fromYouth: false
  }));

  const startCash = isEuropean ? leagueMeta.initialCash : (isCareer ? divInfo.initialCash : GAME_CONFIG.INITIAL_CASH);
  const startMembers = isEuropean ? leagueMeta.initialMembers : (isCareer ? divInfo.initialMembers : GAME_CONFIG.INITIAL_MEMBERS);
  const totalRounds = schedule.length || GAME_CONFIG.TOTAL_ROUNDS;

  const newState = {
    version: 1,
    mode: (isEuropean || isFullBr2026) ? "career" : (isWorldCupOnly ? "challenge" : mode),
    isFullBr2026,
    isWorldCupOnly,
    totalRounds,
    countryLeague: leagueMeta.id,
    season: 1,
    divisionIndex: divIndex,
    trophies: [],
    classOpponentsCache: classOpponents,
    seed: seedNorm,
    rngState: rngInit,
    managerName: managerName.trim(),
    clubName: resolvedClubName,
    clubUf: isEuropean
      ? (clubUf || "ES-MD")
      : ((typeof BRAZIL_STATES !== "undefined" && BRAZIL_STATES[clubUf]) ? clubUf : "SP"),
    stadiumName: (stadiumName || "").trim() || (wcNationObj ? `Estádio Nacional (${wcNationObj.short})` : `Arena ${resolvedClubName}`),
    stadiumStyle: "classic",
    stadiumSeatColor: "club",
    stadiumSectors: { north: 1, south: 1, east: 1, west: 1, roof: 0 },
    ctModules: { gym: 0, pool: 0, hotel: 0, dorm: 0, video: 0 },
    membersGoalRewardedSeason: 0,
    clubColor: finalCrest.primary,
    clubCrest: { ...finalCrest },
    round: 1,
    finished: false,
    recoveryRounds: 0,
    bankrupt: false,
    bankruptReason: "",
    checklistDismissed: false,
    ticketAdjusted: false,
    initialCash: startCash,
    cash: startCash,
    debt: 0,
    members: startMembers,
    morale: GAME_CONFIG.INITIAL_MORALE,
    teamMorale: 76,
    ultrasPressure: 30,
    extraSponsors: {},
    delayPayrollNextRound: false,
    delayedPayrollDebt: 0,
    delayedPayrollRounds: 0,
    cutCtBudget: false,
    ticketPrice: GAME_CONFIG.INITIAL_TICKET_PRICE,
    tactic: "balanced",
    formation: "4-4-2",
    training: "balanced",
    coachId: "coach_base",
    coachAutonomy: false,
    coachWins: {},
    scoutedClubs: {},
    worldNews: [],
    staff: { fitness: false, analyst: false, scout: false },
    staffSupport: {},
    clubOps: { cleaning: 0, marketing: 0, security: 0, finance: 0 },
    incomingOffers: [],
    loanedOutPlayers: [],
    boardTrust: 75,
    boardGoals: [],
    boardGoalsEvaluatedSeason: 0,
    lastPressRound: 0,
    lossStreak: 0,
    pendingPressOutcome: null,
    kits: {
      home: { pattern: "vstripes", primary: clubColor || "#16a34a", secondary: "#ffffff", accent: "#facc15" },
      away: { pattern: "sash", primary: "#f8fafc", secondary: clubColor || "#16a34a", accent: "#0f172a" }
    },
    kitLaunchedSeason: 0,
    seasonAwardsHistory: [],
    lastSeasonAwardsSeason: 0,
    infra: {
      stadium: isEuropean ? 2 : 1,
      vip_boxes: 1,
      club_shop: 1,
      food_court: 1,
      pitch_lights: 1,
      training: isEuropean ? 2 : 1,
      ct_defense: 1,
      ct_midfield: 1,
      ct_attack: 1,
      medical: 1,
      youth: 1
    },
    sponsor: null, // { id, name, fixedPerRound, winBonus, roundsLeft }
    marketingUsedThisRound: false,
    youthCooldown: 0,
    youthCandidate: null,
    transferNetRound: 0,
    nextPlayerId: 100,
    clubs,
    schedule,
    worldDivisions,
    cup: createCupBracket(cupIds, seedNorm),
    libertadores: null,
    worldCup: null,
    fifaWorldCup: null,
    squad,
    market: [],
    dreHistory: [],
    news: [
      isWorldCupOnly
        ? `🌍 Modo Copa do Mundo iniciado! Escolha sua Seleção na aba 🌍 Copa do Mundo e conquiste o título!`
        : isFullBr2026
          ? `🇧🇷 Brasileirão Completo 2026 iniciado na ${divInfo.name}! 20 clubes, 38 rodadas completas, Copa do Brasil e elenco até 50 atletas!`
          : isEuropean
            ? `${leagueMeta.flag} Bem-vindo à ${leagueMeta.leagueTitle}! Dispute o título nacional, a ${leagueMeta.cupName} e a ${leagueMeta.intlCupName}!`
            : isCareer
              ? `🚀 Modo Carreira iniciado na Série D! Suba no Top 2 até chegar à Série A e à 🌎 Libertadores!`
              : `Bem-vindo, ${managerName.trim()}! Você assumiu o ${clubName.trim()} no Modo Desafio (${seedNorm}).`,
      classOpponents.length > 0 && !isEuropean && !isFullBr2026
        ? `🤝 ${Math.min(7, classOpponents.length)} time(s) criado(s) pelos colegas da turma entraram como adversários na Liga!`
        : "Dica: feche um patrocínio na aba Finanças, ajuste o ingresso e explore o seu Estádio!"
    ],
    triggeredDilemmas: []
  };

  state = newState;
  refreshMarket();
  if (isWorldCupOnly) {
    createFifaWorldCup(wcNationObj ? wcNationObj.id : "nat_BR");
    if (state.fifaWorldCup) state.fifaWorldCup.inviteAccepted = true;
  }
  saveState();
  return state;
}

function saveState() {
  if (!state) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // ignora erro de quota
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.version === 1) {
      // Migração suave para saves antigos sem escudo SVG
      const fallbackRng = createRng(hashSeed((parsed.seed || "TURMA-2026") + "_CRESTS"));
      if (!parsed.clubCrest) {
        parsed.clubCrest = {
          shape: "classic",
          pattern: "solid",
          icon: "initials",
          primary: parsed.clubColor || "#10b981",
          secondary: "#ffffff"
        };
      }
      if (!parsed.formation || !FORMATIONS_CATALOG[parsed.formation]) parsed.formation = "4-4-2";
      if (!parsed.coachId) parsed.coachId = "coach_base";
      if (!parsed.staff) parsed.staff = { fitness: false, analyst: false, scout: false };
      if (!parsed.countryLeague || !PLAYABLE_LEAGUES_CATALOG[parsed.countryLeague]) parsed.countryLeague = "BR";
      if (!parsed.clubUf || ((parsed.countryLeague || "BR") === "BR" && typeof BRAZIL_STATES !== "undefined" && !BRAZIL_STATES[parsed.clubUf])) parsed.clubUf = "SP";
      if (!parsed.stadiumName) parsed.stadiumName = `Arena ${parsed.clubName || "Clube"}`;
      if (!parsed.stadiumStyle) parsed.stadiumStyle = "classic";
      if (!parsed.stadiumSeatColor) parsed.stadiumSeatColor = "club";
      if (!parsed.stadiumSectors) parsed.stadiumSectors = { north: 1, south: 1, east: 1, west: 1, roof: 0 };
      if (!parsed.ctModules) parsed.ctModules = { gym: 0, pool: 0, hotel: 0, dorm: 0, video: 0 };
      if (typeof parsed.membersGoalRewardedSeason !== "number") parsed.membersGoalRewardedSeason = 0;
      if (typeof parsed.teamMorale !== "number") parsed.teamMorale = 75;
      if (typeof parsed.ultrasPressure !== "number") parsed.ultrasPressure = 30;
      if (!parsed.extraSponsors || typeof parsed.extraSponsors !== "object") parsed.extraSponsors = {};
      if (typeof parsed.delayPayrollNextRound !== "boolean") parsed.delayPayrollNextRound = false;
      if (typeof parsed.delayedPayrollDebt !== "number") parsed.delayedPayrollDebt = 0;
      if (typeof parsed.delayedPayrollRounds !== "number") parsed.delayedPayrollRounds = 0;
      if (typeof parsed.cutCtBudget !== "boolean") parsed.cutCtBudget = false;
      if (!parsed.infra) parsed.infra = {};
      ["stadium", "vip_boxes", "club_shop", "food_court", "pitch_lights", "training", "ct_defense", "ct_midfield", "ct_attack", "medical", "youth"].forEach(k => {
        if (!parsed.infra[k]) parsed.infra[k] = 1;
      });
      if (!parsed.cup && Array.isArray(parsed.clubs)) {
        parsed.cup = createCupBracket(parsed.clubs.map(c => c.id), parsed.seed || "TURMA-2026");
      }
      if (typeof parsed.recoveryRounds !== "number") parsed.recoveryRounds = 0;
      if (typeof parsed.bankrupt !== "boolean") parsed.bankrupt = false;
      if (!parsed.bankruptReason) parsed.bankruptReason = "";
      if (Array.isArray(parsed.clubs)) {
        parsed.clubs.forEach(c => {
          if (!c.crest) {
            c.crest = c.isPlayer ? { ...parsed.clubCrest } : generateRandomCrest(fallbackRng, c.color);
          }
          if (!c.isPlayer && (!Array.isArray(c.roster) || c.roster.length === 0)) {
            c.roster = buildRivalRoster(c, fallbackRng);
          }
        });
      }
      if (Array.isArray(parsed.squad)) {
        parsed.squad.forEach((p, i) => {
          if (!p.role) p.role = defaultRoleForPos(p.pos, i);
          if (!p.nat) p.nat = "BR";
          if (typeof p.matchesPlayed !== "number") p.matchesPlayed = 0;
          if (typeof p.goals !== "number") p.goals = 0;
          if (typeof p.injuredRounds !== "number") p.injuredRounds = 0;
          if (typeof p.contractSeasons !== "number") p.contractSeasons = p.age <= 22 ? 3 : 2;
        });
      }
      if (!Array.isArray(parsed.incomingOffers)) parsed.incomingOffers = [];
      if (!Array.isArray(parsed.loanedOutPlayers)) parsed.loanedOutPlayers = [];
      if (typeof parsed.boardTrust !== "number") parsed.boardTrust = 75;
      if (!Array.isArray(parsed.boardGoals)) parsed.boardGoals = [];
      if (typeof parsed.boardGoalsEvaluatedSeason !== "number") parsed.boardGoalsEvaluatedSeason = 0;
      if (typeof parsed.lastPressRound !== "number") parsed.lastPressRound = 0;
      if (typeof parsed.lossStreak !== "number") parsed.lossStreak = 0;
      if (!parsed.kits || typeof parsed.kits !== "object") {
        parsed.kits = {
          home: { pattern: "vstripes", primary: parsed.clubColor || "#16a34a", secondary: "#ffffff", accent: "#facc15" },
          away: { pattern: "sash", primary: "#f8fafc", secondary: parsed.clubColor || "#16a34a", accent: "#0f172a" }
        };
      }
      if (typeof parsed.kitLaunchedSeason !== "number") parsed.kitLaunchedSeason = 0;
      if (!Array.isArray(parsed.seasonAwardsHistory)) parsed.seasonAwardsHistory = [];
      if (typeof parsed.lastSeasonAwardsSeason !== "number") parsed.lastSeasonAwardsSeason = 0;
      if (!parsed.mode) parsed.mode = "challenge";
      if (typeof parsed.season !== "number") parsed.season = 1;
      if (typeof parsed.divisionIndex !== "number") parsed.divisionIndex = 2;
      if (!Array.isArray(parsed.trophies)) parsed.trophies = [];
      if (!Array.isArray(parsed.classOpponentsCache)) parsed.classOpponentsCache = [];
      if (typeof parsed.libertadores === "undefined") parsed.libertadores = null;
      if (typeof parsed.worldCup === "undefined") parsed.worldCup = null;
      if (typeof parsed.fifaWorldCup === "undefined") parsed.fifaWorldCup = null;
      if (typeof parsed.coachAutonomy !== "boolean") parsed.coachAutonomy = false;
      if (!parsed.coachWins || typeof parsed.coachWins !== "object") parsed.coachWins = {};
      if (!parsed.staffSupport || typeof parsed.staffSupport !== "object") parsed.staffSupport = {};
      if (!parsed.clubOps || typeof parsed.clubOps !== "object") parsed.clubOps = { cleaning: 0, marketing: 0, security: 0, finance: 0 };
      if (!parsed.scoutedClubs || typeof parsed.scoutedClubs !== "object") parsed.scoutedClubs = {};
      if (!Array.isArray(parsed.worldNews)) parsed.worldNews = [];
      if (!Array.isArray(parsed.worldDivisions) || parsed.worldDivisions.length !== 4) {
        const pClub = (parsed.clubs || []).find(c => c.isPlayer) || {
          id: "player", name: parsed.clubName, short: getInitials(parsed.clubName),
          color: parsed.clubColor, crest: parsed.clubCrest, isPlayer: true,
          pts: 0, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0
        };
        const built = buildWorldDivisions(pClub, parsed.divisionIndex, parsed.mode, parsed.seed || "TURMA-2026", parsed.season || 1, []);
        built[parsed.divisionIndex].clubs = parsed.clubs;
        built[parsed.divisionIndex].schedule = parsed.schedule;
        parsed.worldDivisions = built;
      } else {
        // Garante que a divisão ativa do jogador aponta para state.clubs / state.schedule
        parsed.worldDivisions[parsed.divisionIndex].clubs = parsed.clubs;
        parsed.worldDivisions[parsed.divisionIndex].schedule = parsed.schedule;
      }
      if (typeof parsed.checklistDismissed !== "boolean") parsed.checklistDismissed = false;
      if (typeof parsed.ticketAdjusted !== "boolean") parsed.ticketAdjusted = false;
      if (Array.isArray(parsed.market)) {
        parsed.market.forEach((p, i) => {
          if (!p.role) p.role = defaultRoleForPos(p.pos, i);
          if (!p.nat) p.nat = "BR";
        });
      }
      return parsed;
    }
  } catch (e) {
    return null;
  }
  return null;
}

function defaultRoleForPos(pos, idx = 0) {
  const list = ROLE_OPTIONS_BY_POS[pos] || [pos];
  return list[idx % list.length];
}

function getPlayerRole(p) {
  return p.role || defaultRoleForPos(p.pos, 0);
}

// ===================== GERAÇÃO DE JOGADORES (MERCADO & BASE) =====================
function pickPlayerNationality(isYouth) {
  const foreignMarket = ["AR", "AR", "UY", "UY", "CO", "CO", "CL", "PY", "PT", "ES", "FR", "IT", "NG", "JP", "MX"];
  const southAmYouth = ["AR", "UY", "CO", "PY"];
  if (isYouth) {
    return nextRand() < 0.22 ? southAmYouth[randInt(0, southAmYouth.length - 1)] : "BR";
  }
  return nextRand() < 0.52 ? foreignMarket[randInt(0, foreignMarket.length - 1)] : "BR";
}

function makePlayer(pos, minOvr, maxOvr, minAge, maxAge, isYouth = false) {
  const nat = pickPlayerNationality(isYouth);
  const natInfo = NATIONALITIES_CATALOG[nat] || NATIONALITIES_CATALOG.BR;
  const first = natInfo.first[randInt(0, natInfo.first.length - 1)];
  const last = natInfo.last[randInt(0, natInfo.last.length - 1)];
  const roleList = ROLE_OPTIONS_BY_POS[pos] || [pos];
  const role = roleList[randInt(0, roleList.length - 1)];
  const ovr = randInt(minOvr, maxOvr);
  const age = randInt(minAge, maxAge);
  const potBonus = age <= 21 ? randInt(7, 14) : age <= 25 ? randInt(3, 8) : randInt(0, 3);
  const pot = clamp(ovr + potBonus, ovr, 88);

  const ovrFactor = Math.max(1, ovr - 55);
  const baseValue = Math.round((80000 + Math.pow(ovrFactor, 1.85) * 3200) / 10000) * 10000;
  const ageMult = age <= 21 ? 1.25 : age >= 29 ? 0.72 : 1.0;
  const value = Math.max(90000, Math.round((baseValue * ageMult) / 10000) * 10000);

  const salary = isYouth
    ? Math.max(5500, Math.round((value * 0.032) / 500) * 500)
    : Math.max(8000, Math.round((value * 0.062) / 500) * 500);

  return {
    id: `p_${state.nextPlayerId++}`,
    name: `${first} ${last}`,
    nat,
    pos,
    role,
    age,
    ovr,
    pot,
    salary,
    value,
    energy: 95,
    matchesPlayed: 0,
    goals: 0,
    injuredRounds: 0,
    starter: false,
    fromYouth: isYouth
  };
}

function refreshMarket() {
  const scoutBonus = state.staff && state.staff.scout ? 2 : 0;
  // Calibra OVR do mercado conforme a divisão no Modo Carreira
  const divShift = state.mode === "career"
    ? ([-5, -2, 1, 4][clamp(state.divisionIndex || 0, 0, 3)] || 0)
    : 0;
  const positions = ["GOL", "DEF", "DEF", "MEI", "MEI", "MEI", "ATA", "ATA"];
  state.market = positions.map(pos => {
    const tier = nextRand();
    if (tier > 0.8) return makePlayer(pos, clamp(70 + divShift + scoutBonus, 58, 84), clamp(76 + divShift + scoutBonus, 64, 86), 22, 29, false);
    if (tier > 0.35) return makePlayer(pos, clamp(64 + divShift + scoutBonus, 55, 80), clamp(70 + divShift + scoutBonus, 60, 82), 20, 29, false);
    return makePlayer(pos, clamp(59 + divShift + scoutBonus, 52, 74), clamp(65 + divShift + scoutBonus, 58, 76), 18, 23, false);
  });
}

// ===================== CÁLCULOS DO CLUBE =====================
function getCurrentCoach() {
  return COACHES_CATALOG.find(c => c.id === state.coachId) || COACHES_CATALOG[0];
}

function getStaffWageScale() {
  if (!state) return 1.0;
  const lm = getCurrentLeagueMeta();
  if (lm.isEuropean) return 1.2;
  if (state.mode !== "career") return 1.0;
  return [0.55, 0.72, 0.90, 1.15][clamp(state.divisionIndex || 0, 0, 3)] || 1.0;
}

function getEffectiveStaffSalary(baseSalary) {
  return Math.max(4000, Math.round((baseSalary * getStaffWageScale()) / 500) * 500);
}

function getStaffSupportCount(staffId) {
  if (!state || !state.staff || !state.staff[staffId]) return 0;
  return clamp((state.staffSupport && state.staffSupport[staffId]) || 0, 0, 3);
}

function getClubOpsCount(opsId) {
  if (!state || !state.clubOps) return 0;
  return clamp(state.clubOps[opsId] || 0, 0, 5);
}

function getEffectiveLoanInterestRate() {
  const finCount = getClubOpsCount("finance");
  return Math.max(0.03, GAME_CONFIG.LOAN_INTEREST_RATE - finCount * 0.01);
}

function getCoachLevel(coachId) {
  if (typeof getCoachProgressionInfo === "function") {
    return getCoachProgressionInfo(coachId, state).level;
  }
  const wins = (state && state.coachWins && state.coachWins[coachId]) || 0;
  const extra = (state && state.coachBonusLevels && state.coachBonusLevels[coachId]) || 0;
  return 1 + Math.floor(wins / 5) + extra;
}

function getCoachEvolvedOvr(coachId) {
  if (typeof getCoachProgressionInfo === "function") {
    return getCoachProgressionInfo(coachId, state).evolvedOvr;
  }
  return Math.round((getCoachLevel(coachId) - 1) * 0.25 * 100) / 100;
}

function getRivalCoachAssignments() {
  const list = [];
  if (!state) return list;
  const seenClub = new Set();
  const clubsToShow = [];

  // 1. Clubes da divisão atual
  const currDivName = (getCurrentDivision() && getCurrentDivision().name) || (typeof getCurrentLeagueMeta === "function" ? getCurrentLeagueMeta().name : "Liga");
  (state.clubs || []).forEach(c => {
    if (c && !c.isPlayer && !seenClub.has(c.name)) {
      seenClub.add(c.name);
      clubsToShow.push({ club: c, divLabel: currDivName });
    }
  });

  // 2. Principais clubes da Série A (caso o jogador esteja em outra divisão)
  if (Array.isArray(state.worldDivisions) && state.worldDivisions[3] && Array.isArray(state.worldDivisions[3].clubs)) {
    state.worldDivisions[3].clubs.forEach(c => {
      if (!c.isPlayer && !seenClub.has(c.name) && clubsToShow.length < 22) {
        seenClub.add(c.name);
        clubsToShow.push({ club: c, divLabel: state.worldDivisions[3].name || "Série A" });
      }
    });
  }

  // Pool de técnicos elegíveis (excluindo o interino e o técnico atual do jogador)
  const pool = COACHES_CATALOG.filter(c => c.id !== "coach_base" && c.id !== state.coachId);
  const usedCoachIds = new Set();
  const extraNames = [
    "Paulo Autuori Jr.", "Marcos Paquetá", "Enderson Moreira", "Claudinei Oliveira",
    "Lisca Doido", "Hélio dos Anjos", "Mozart Santos", "Thiago Carpini",
    "Jair Ventura", "Guto Ferreira", "Eduardo Baptista", "Allan Aal"
  ];

  clubsToShow.forEach((item, idx) => {
    const c = item.club;
    const h = hashSeed(`RIVAL_COACH_${c.name}_${state.season || 1}`);
    let coach = null;
    if (pool.length > 0 && idx < pool.length) {
      // Escolhe de forma determinística um técnico ainda não usado
      const start = h % pool.length;
      for (let step = 0; step < pool.length; step++) {
        const cand = pool[(start + step) % pool.length];
        if (!usedCoachIds.has(cand.id)) {
          coach = cand;
          usedCoachIds.add(cand.id);
          break;
        }
      }
    }
    if (coach) {
      list.push({ club: c, divLabel: item.divLabel, coach, isCatalog: true });
    } else {
      const fName = extraNames[h % extraNames.length];
      list.push({
        club: c,
        divLabel: item.divLabel,
        coach: {
          id: `npc_coach_${idx}`,
          name: fName,
          style: ["Equilibrado", "Ofensivo", "Retranca", "Posse"][h % 4],
          temperament: ["😌 Calmo", "🔥 Intenso", "🧠 Tático"][h % 3],
          ovrBonus: Math.round((0.6 + (h % 14) * 0.1) * 10) / 10,
          careerWins: 40 + (h % 160)
        },
        isCatalog: false
      });
    }
  });
  return list;
}

function checkCoachRequirements(coach) {
  if (!coach || !state) return { ok: true };
  const isCareer = state.mode === "career";
  const divIdx = state.divisionIndex || 0;
  const ctLvl = (state.infra && state.infra.training) || 1;
  const divNames = ["Série D", "Série C", "Série B", "Série A"];
  if (isCareer && coach.minDiv && divIdx < coach.minDiv) {
    return { ok: false, msg: `❌ ${coach.name.split(" (")[0]} recusou! Exige no mínimo ${divNames[coach.minDiv]}.` };
  }
  if (coach.minCt && ctLvl < coach.minCt) {
    return { ok: false, msg: `❌ ${coach.name.split(" (")[0]} recusou! Exige CT Geral Nível ${coach.minCt}+.` };
  }
  return { ok: true };
}

function getStaffSalaryTotal() {
  const coachSal = getEffectiveStaffSalary(getCurrentCoach().salary);
  const specSal = STAFF_CATALOG.reduce((sum, s) => {
    if (!state.staff[s.id]) return sum;
    const leaderSal = getEffectiveStaffSalary(s.salary);
    const supCount = getStaffSupportCount(s.id);
    const supSal = supCount * Math.round((leaderSal * 0.35) / 500) * 500;
    return sum + leaderSal + supSal;
  }, 0);
  const opsSal = (typeof CLUB_OPS_CATALOG !== "undefined" ? CLUB_OPS_CATALOG : []).reduce((sum, op) => {
    const cnt = getClubOpsCount(op.id);
    if (!cnt) return sum;
    return sum + cnt * getEffectiveStaffSalary(op.baseSalary);
  }, 0);
  return coachSal + specSal + opsSal;
}

function getSquadSalaryTotal() {
  const activeSal = state.squad.reduce((sum, p) => sum + p.salary, 0);
  const loanedOutSal = (state.loanedOutPlayers || []).reduce((sum, p) => sum + Math.round((p.salary || 0) * 0.30), 0);
  return activeSal + loanedOutSal;
}

function getTotalPayroll() {
  return getSquadSalaryTotal() + getStaffSalaryTotal();
}

function getStadiumSectorsUpkeep() {
  if (!state || !state.stadiumSectors || typeof STADIUM_SECTORS_CATALOG === "undefined") return 0;
  return Object.keys(STADIUM_SECTORS_CATALOG).reduce((sum, key) => {
    const cat = STADIUM_SECTORS_CATALOG[key];
    const lvl = state.stadiumSectors[key] ?? cat.levels[0].level;
    const found = cat.levels.find(l => l.level === lvl) || cat.levels[0];
    return sum + (found.upkeep || 0);
  }, 0);
}

function getCtModulesUpkeep() {
  if (!state || !state.ctModules || typeof CT_MODULES_CATALOG === "undefined") return 0;
  return Object.keys(CT_MODULES_CATALOG).reduce((sum, key) => {
    const cat = CT_MODULES_CATALOG[key];
    const lvl = state.ctModules[key] || 0;
    const found = cat.levels.find(l => l.level === lvl) || cat.levels[0];
    return sum + (found.upkeep || 0);
  }, 0);
}

function getCtModulesOvrBonus() {
  if (!state || !state.ctModules || typeof CT_MODULES_CATALOG === "undefined") return 0;
  let b = 0;
  ["gym", "hotel", "video"].forEach(k => {
    const lvl = state.ctModules[k] || 0;
    const found = CT_MODULES_CATALOG[k].levels.find(l => l.level === lvl);
    if (found && found.ovrBonus) b += found.ovrBonus;
  });
  return b;
}

function getCtModulesRecoveryBonus() {
  if (!state || !state.ctModules || typeof CT_MODULES_CATALOG === "undefined") return 0;
  const lvl = state.ctModules.pool || 0;
  const found = CT_MODULES_CATALOG.pool.levels.find(l => l.level === lvl);
  return (found && found.recBonus) || 0;
}

function getEffectiveStadiumCapacity() {
  const baseCap = INFRA_CATALOG.stadium.levels[(state.infra.stadium || 1) - 1].capacity;
  if (!state || !state.stadiumSectors || typeof STADIUM_SECTORS_CATALOG === "undefined") return baseCap;
  let extra = 0;
  ["north", "south", "east", "west"].forEach(k => {
    const cat = STADIUM_SECTORS_CATALOG[k];
    const lvl = state.stadiumSectors[k] || 1;
    const curr = cat.levels.find(l => l.level === lvl) || cat.levels[0];
    const base = cat.levels[0];
    extra += Math.max(0, (curr.cap || 0) - (base.cap || 0));
  });
  return baseCap + extra;
}

function getInfraUpkeepTotal() {
  const baseUpkeep = Object.keys(INFRA_CATALOG).reduce((sum, key) => {
    const lvl = state.infra[key] || 1;
    return sum + INFRA_CATALOG[key].levels[lvl - 1].upkeep;
  }, 0);
  const gross = baseUpkeep + getStadiumSectorsUpkeep() + getCtModulesUpkeep();
  const finDiscount = 1 - getClubOpsCount("finance") * 0.03;
  return Math.round(gross * Math.max(0.82, finDiscount));
}

function getInfraAssetValue() {
  return Object.keys(INFRA_CATALOG).reduce((sum, key) => {
    const lvl = state.infra[key] || 1;
    let spent = 0;
    for (let i = 0; i < lvl; i++) spent += INFRA_CATALOG[key].levels[i].cost;
    return sum + spent;
  }, 0);
}

function getSquadAssetValue() {
  return state.squad.reduce((sum, p) => sum + p.value, 0);
}

function getStarters() {
  return state.squad.filter(p => p.starter);
}

function getBenchPlayers() {
  return state.squad.filter(p => !p.starter);
}

function getBenchBonus() {
  const bench = getBenchPlayers()
    .sort((a, b) => (b.ovr * 0.7 + b.energy * 0.3) - (a.ovr * 0.7 + a.energy * 0.3))
    .slice(0, 5);
  if (bench.length < 2) return 0;
  const avgEff = bench.reduce((s, p) => s + p.ovr * (0.7 + (p.energy / 100) * 0.3), 0) / bench.length;
  const depthFactor = Math.min(1, bench.length / 5);
  return Math.round(clamp(((avgEff - 52) / 14) * 1.5 * depthFactor, 0, 1.8) * 10) / 10;
}

function validateLineup() {
  const form = FORMATIONS_CATALOG[state.formation] || FORMATIONS_CATALOG["4-4-2"];
  const req = form.counts;
  const starters = getStarters();
  if (starters.length !== 11) {
    return { ok: false, msg: `Você precisa escalar exatamente 11 titulares (atual: ${starters.length}).` };
  }
  const counts = { GOL: 0, DEF: 0, MEI: 0, ATA: 0 };
  starters.forEach(p => { counts[p.pos]++; });
  if (counts.GOL !== req.GOL || counts.DEF !== req.DEF || counts.MEI !== req.MEI || counts.ATA !== req.ATA) {
    return {
      ok: false,
      msg: `A formação ${form.id} exige ${req.GOL} GOL, ${req.DEF} DEF, ${req.MEI} MEI e ${req.ATA} ATA (atual: ${counts.GOL}-${counts.DEF}-${counts.MEI}-${counts.ATA}).`
    };
  }
  return { ok: true, counts };
}

function syncLineupSlots(targetState = state) {
  if (!targetState) return;
  const form = FORMATIONS_CATALOG[targetState.formation] || FORMATIONS_CATALOG["4-4-2"];
  const validIds = new Set(targetState.squad.map(p => p.id));
  if (!targetState.lineupSlots || typeof targetState.lineupSlots !== "object") {
    targetState.lineupSlots = { GOL: [], DEF: [], MEI: [], ATA: [] };
  }

  ["GOL", "DEF", "MEI", "ATA"].forEach(pos => {
    const req = form.counts[pos];
    let arr = Array.isArray(targetState.lineupSlots[pos]) ? targetState.lineupSlots[pos].slice(0, req) : [];
    while (arr.length < req) arr.push(null);

    // Limpa IDs inválidos, lesionados ou jogadores que não são mais titulares
    arr = arr.map(id => {
      if (!id || !validIds.has(id)) return null;
      const p = targetState.squad.find(x => x.id === id);
      if (!p || !p.starter || p.pos !== pos || p.injuredRounds > 0) return null;
      return id;
    });

    // Encaixa titulares daquela posição que ainda não têm slot
    const placed = new Set(arr.filter(Boolean));
    const unplaced = targetState.squad.filter(p => p.starter && p.pos === pos && !placed.has(p.id));
    unplaced.forEach(p => {
      const emptyIdx = arr.indexOf(null);
      if (emptyIdx >= 0) arr[emptyIdx] = p.id;
    });

    targetState.lineupSlots[pos] = arr;
  });
}

function autoSelectLineup(targetState = state, restTired = false) {
  const form = FORMATIONS_CATALOG[targetState.formation] || FORMATIONS_CATALOG["4-4-2"];
  const req = form.counts;
  targetState.squad.forEach(p => { p.starter = false; });
  const score = p => p.ovr * 0.75 + p.energy * 0.25;
  const comparePlayers = (a, b) => {
    if (restTired) {
      const aRested = (a.energy || 0) >= 65 ? 1 : 0;
      const bRested = (b.energy || 0) >= 65 ? 1 : 0;
      if (aRested !== bRested) return bRested - aRested;
    }
    return score(b) - score(a);
  };

  targetState.lineupSlots = { GOL: [], DEF: [], MEI: [], ATA: [] };

  const pickBest = (pos, count) => {
    const candidates = targetState.squad
      .filter(p => !p.starter && !(p.injuredRounds > 0) && p.pos === pos)
      .sort(comparePlayers)
      .slice(0, count);
    candidates.forEach(p => { p.starter = true; });

    // Posiciona inteligentemente Laterais (LAT) nas pontas da defesa e Pontas (PON) nas pontas do ataque
    const arranged = new Array(count).fill(null);
    if (pos === "DEF" && count >= 4) {
      const lats = candidates.filter(p => getPlayerRole(p) === "LAT");
      const others = candidates.filter(p => getPlayerRole(p) !== "LAT");
      const ordered = [];
      if (lats[0]) ordered.push(lats[0]);
      others.forEach(p => ordered.push(p));
      if (lats[1]) ordered.push(lats[1]);
      lats.slice(2).forEach(p => ordered.push(p));
      ordered.slice(0, count).forEach((p, i) => { arranged[i] = p.id; });
    } else if (pos === "ATA" && count === 3) {
      const cas = candidates.filter(p => getPlayerRole(p) === "CA");
      const pons = candidates.filter(p => getPlayerRole(p) !== "CA");
      const ordered = [];
      if (pons[0]) ordered.push(pons[0]);
      if (cas[0]) ordered.push(cas[0]);
      pons.slice(1).forEach(p => ordered.push(p));
      cas.slice(1).forEach(p => ordered.push(p));
      ordered.slice(0, count).forEach((p, i) => { arranged[i] = p.id; });
    } else {
      candidates.forEach((p, i) => { arranged[i] = p.id; });
    }
    targetState.lineupSlots[pos] = arranged;
  };

  pickBest("GOL", req.GOL);
  pickBest("DEF", req.DEF);
  pickBest("MEI", req.MEI);
  pickBest("ATA", req.ATA);

  // Completa até 11 caso falte alguma posição no elenco
  let remaining = 11 - targetState.squad.filter(p => p.starter).length;
  if (remaining > 0) {
    const rest = targetState.squad
      .filter(p => !p.starter && !(p.injuredRounds > 0) && p.pos !== "GOL")
      .sort(comparePlayers);
    for (let i = 0; i < Math.min(remaining, rest.length); i++) {
      rest[i].starter = true;
    }
  }
  syncLineupSlots(targetState);
}

function getTeamEffectiveOvr() {
  const starters = getStarters();
  if (starters.length === 0) return 50;
  const avg = starters.reduce((sum, p) => {
    const fatigueFactor = 0.72 + (p.energy / 100) * 0.28;
    return sum + p.ovr * fatigueFactor;
  }, 0) / starters.length;

  const ctBonus = INFRA_CATALOG.training.levels[(state.infra.training || 1) - 1].bonusOvr;
  const coachBonus = getCurrentCoach().ovrBonus;
  const analystBonus = state.staff.analyst ? (1.5 + getStaffSupportCount("analyst") * 0.3) : 0;
  const benchBonus = getBenchBonus() * 0.5;
  const moraleBonus = (state.morale - 65) * 0.06;
  return Math.round((avg + ctBonus + coachBonus + analystBonus + benchBonus + moraleBonus) * 10) / 10;
}

function sortClubsStandings(clubList) {
  return [...clubList].sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    if (b.w !== a.w) return b.w - a.w;
    const sgA = a.gf - a.ga;
    const sgB = b.gf - b.ga;
    if (sgB !== sgA) return sgB - sgA;
    return b.gf - a.gf;
  });
}

function getStandings() {
  return sortClubsStandings(state.clubs);
}

function getPlayerPosition() {
  return getStandings().findIndex(c => c.id === "player") + 1;
}

function getNextPlayerMatch() {
  if (state.round > getTotalRounds()) return null;
  const roundMatches = state.schedule[state.round - 1];
  return roundMatches ? roundMatches.find(m => m.home === "player" || m.away === "player") : null;
}

function getClubById(id) {
  const found = state.clubs.find(c => c.id === id);
  if (found) return found;
  if (Array.isArray(state.worldDivisions)) {
    for (const div of state.worldDivisions) {
      const c = div.clubs.find(x => x.id === id);
      if (c) return c;
    }
  }
  if (state.libertadores && Array.isArray(state.libertadores.clubs)) {
    const lc = state.libertadores.clubs.find(c => c.id === id);
    if (lc) return lc;
  }
  if (state.worldCup && Array.isArray(state.worldCup.clubs)) {
    const wc = state.worldCup.clubs.find(c => c.id === id);
    if (wc) return wc;
  }
  return null;
}

function addWorldNews({ title, desc, club = null, showAvatar = true }) {
  if (!state) return;
  if (!Array.isArray(state.worldNews)) state.worldNews = [];
  const item = {
    round: Math.min(state.round || 1, getTotalRounds()),
    title,
    desc,
    clubName: club ? club.name : state.clubName,
    clubShort: club ? club.short : getInitials(state.clubName),
    crest: club ? club.crest : state.clubCrest,
    shirtColor: (club && club.color) || state.clubColor || "#10b981",
    accentColor: (club && club.crest && club.crest.secondary) || "#ffffff",
    showAvatar
  };
  state.worldNews.unshift(item);
  if (state.worldNews.length > 10) state.worldNews.pop();
}

function adjustPlayerSalaryForOvr(p, isStarBump = false) {
  if (!p) return;
  const current = p.salary || 8000;
  const marketFloor = p.ovr >= 68
    ? Math.round((8000 + Math.pow(Math.max(1, p.ovr - 58), 1.75) * 145) / 500) * 500
    : current;
  let nextSalary;
  if (isStarBump) {
    nextSalary = Math.max(current + 5000, current * 1.2, marketFloor);
  } else {
    const growthStep = Math.max(current + 1500, current * 1.12 + 500);
    const floorStep = marketFloor > current ? current + (marketFloor - current) * 0.45 : current;
    nextSalary = Math.max(growthStep, floorStep);
  }
  p.salary = Math.round(nextSalary / 500) * 500;
}

function checkPlayerStarPromotions() {
  state.squad.forEach(p => {
    if (p.isStar) return;
    if (p.ovr >= 80 || (p.goals || 0) >= 8 || (p.fromYouth && p.ovr >= 73)) {
      p.isStar = true;
      p.value = Math.round((p.value * 1.25) / 10000) * 10000;
      adjustPlayerSalaryForOvr(p, true);
      state.members += 200;
      state.morale = clamp(state.morale + 5, 15, 100);
      addNews(`⭐ NOVA ESTRELA! ${p.name} atingiu status de Craque (+25% valor, +200 sócios e salário reajustado para ${formatMoney(p.salary)}/rod.)!`);
      addWorldNews({
        title: `⭐ ${p.name} virou Estrela!`,
        desc: `Brilhando no ${state.clubName} (OVR ${p.ovr}, ${p.goals || 0} gols), valorizou +25%, atraiu +200 sócios e renovou por ${formatMoney(p.salary)}/rod.!`,
        club: getClubById("player"),
        showAvatar: true
      });
    }
  });
}

function simulateAiAutonomousRound() {
  if (!Array.isArray(state.worldDivisions)) return;
  const isWin = getTransferWindowRounds().includes(state.round);
  if (!isWin) return;

  // 2 clubes rivais autônomos fazem contratações reais na janela e aparecem no Boletim!
  const aiPool = [];
  state.worldDivisions.forEach((div, dIdx) => {
    div.clubs.forEach(c => { if (!c.isPlayer) aiPool.push({ club: c, divIdx: dIdx, divName: div.name }); });
  });
  if (aiPool.length === 0) return;

  for (let k = 0; k < 2; k++) {
    const picked = aiPool[randInt(0, aiPool.length - 1)];
    const c = picked.club;
    const posList = ["DEF", "MEI", "ATA"];
    const pos = posList[randInt(0, posList.length - 1)];
    const minOvr = clamp((c.ovr || 65) - 1, 56, 82);
    const maxOvr = clamp((c.ovr || 65) + 4, 62, 86);
    const signing = makePlayer(pos, minOvr, maxOvr, 20, 29, false);
    if (!Array.isArray(c.roster)) c.roster = [];
    c.roster.push(signing);
    if (c.roster.length > 9) c.roster.shift();
    c.ovr = Math.min(84, Math.round(((c.ovr || 65) + 0.4) * 10) / 10);

    addWorldNews({
      title: `💣 Mercado: ${c.name} fecha reforço!`,
      desc: `Contratou ${signing.name} (${getPlayerRole(signing)}, OVR ${signing.ovr}) por ${formatMoney(signing.value)} na ${picked.divName}.`,
      club: c,
      showAvatar: true
    });
  }
}

function applyCoachAutonomyBeforeMatch(opponent) {
  if (!state.coachAutonomy) return;
  const coach = getCurrentCoach();
  // 1. Auto-escala poupando obrigatoriamente titulares cansados (<65% energia) se houver reserva descansado
  autoSelectLineup(state, true);
  // 2. Ajusta postura tática baseado no estilo do adversário
  if (opponent) {
    if (opponent.style === "defensive") state.tactic = "offensive";
    else if (opponent.style === "offensive" && (opponent.ovr || 68) > getTeamEffectiveOvr() + 2) state.tactic = "defensive";
    else state.tactic = "balanced";
  }
  // 3. Na janela aberta, se caixa > R$ 1,2M e houver espaço no elenco (<30) e jogador melhor que a média, contrata 1 reforço acessível
  if (isTransferWindowOpen() && !isSquadFull() && state.cash >= 1200000 && state.market.length > 0) {
    const avgOvr = getTeamEffectiveOvr();
    const target = state.market.find(p => p.ovr > avgOvr && getEffectiveMarketPrice(p) <= 450000 && checkPlayerNegotiationRequirements(p).ok);
    if (target) {
      const price = getEffectiveMarketPrice(target);
      state.cash -= price;
      state.transferNetRound -= price;
      state.market = state.market.filter(x => x.id !== target.id);
      state.squad.push({ ...target, starter: false });
      autoSelectLineup(state, true);
      addNews(`🤖 ${coach.name.split(" (")[0]} (Autonomia) contratou ${target.name} (OVR ${target.ovr}) por ${formatMoney(price)}!`);
    }
  }
}

function simulateOtherDivisionsRound(roundIdx) {
  if (!Array.isArray(state.worldDivisions)) return;
  state.worldDivisions.forEach((div, dIdx) => {
    if (dIdx === state.divisionIndex) return;
    const roundMatches = div.schedule && div.schedule[roundIdx];
    if (!roundMatches) return;
    roundMatches.forEach(m => {
      if (m.played) return;
      const hc = div.clubs.find(c => c.id === m.home);
      const ac = div.clubs.find(c => c.id === m.away);
      if (!hc || !ac) return;
      const res = simulateMatchResult(hc.ovr, ac.ovr, hc.style, ac.style);
      m.homeGoals = res.homeGoals;
      m.awayGoals = res.awayGoals;
      m.played = true;
      applyMatchToStandings(hc, ac, res.homeGoals, res.awayGoals);
      recordAiMatchGoals(hc, res.homeGoals);
      recordAiMatchGoals(ac, res.awayGoals);
    });
  });
}

function getMembersGoal() {
  if (!state) return 4000;
  const byDiv = [2200, 3800, 6200, 9500];
  const divBase = state.mode === "career"
    ? (byDiv[clamp(state.divisionIndex || 0, 0, 3)] || 4000)
    : 3500;
  const ovrNow = typeof getTeamEffectiveOvr === "function" ? getTeamEffectiveOvr() : 68;
  const ovrFactor = Math.max(0, Math.round((ovrNow - 64) * 160));
  const stLvl = (state.infra && state.infra.stadium) || 1;
  const stadiumFactor = (stLvl - 1) * 900;
  const starsCount = Array.isArray(state.squad) ? state.squad.filter(p => p.isStar || p.isLegend).length : 0;
  const trophyCount = Array.isArray(state.trophies) ? state.trophies.length : 0;
  const prestigeFactor = starsCount * 400 + trophyCount * 600;
  const raw = divBase + ovrFactor + stadiumFactor + prestigeFactor;
  return Math.max(2000, Math.round(raw / 500) * 500);
}

function renameClubStadium() {
  if (!state) return;
  const current = state.stadiumName || `Arena ${state.clubName}`;
  const next = prompt("Digite o novo nome do seu Estádio:", current);
  if (next === null) return;
  const trimmed = next.trim().slice(0, 36);
  if (!trimmed) return;
  state.stadiumName = trimmed;
  saveState();
  showToast(`🏟️ Estádio renomeado para: ${trimmed}!`);
  renderAll();
}

function recordTrophy(label) {
  if (!state) return;
  if (!Array.isArray(state.trophies)) state.trophies = [];
  if (!state.trophies.includes(label)) {
    state.trophies.push(label);
  }
}

function getCurrentLeagueMeta(targetState = state) {
  const code = (targetState && targetState.countryLeague) || "BR";
  return PLAYABLE_LEAGUES_CATALOG[code] || PLAYABLE_LEAGUES_CATALOG.BR;
}

function getClubShopRevenue() {
  const shop = INFRA_CATALOG.club_shop.levels[(state.infra.club_shop || 1) - 1];
  const starsCount = state.squad.filter(p => p.isStar || p.isLegend).length;
  return (shop.baseRev || 0) + starsCount * (shop.perStarRev || 0);
}

function getVipBoxRevenue() {
  const vip = INFRA_CATALOG.vip_boxes.levels[(state.infra.vip_boxes || 1) - 1];
  return vip.vipRevenue || 0;
}

function getFoodCourtRevenue(attendance) {
  const food = INFRA_CATALOG.food_court.levels[(state.infra.food_court || 1) - 1];
  return Math.round((attendance || 0) * (food.perFan || 0));
}

function getCurrentDivision() {
  const lm = getCurrentLeagueMeta();
  if (lm.isEuropean) return null;
  if (state.mode !== "career") return null;
  const cat = getDivisionsCatalog();
  return cat[clamp(state.divisionIndex || 0, 0, cat.length - 1)];
}

// Curva de demanda realista para bilheteria (cresce junto com a base de sócios, divisão e Gramado LED!)
function estimateTicketDemand(price, opponent) {
  const stadiumCap = getEffectiveStadiumCapacity();
  const lights = INFRA_CATALOG.pitch_lights.levels[(state.infra.pitch_lights || 1) - 1];
  const roofLvl = (state.stadiumSectors && state.stadiumSectors.roof) || 0;
  const roofBoost = (typeof STADIUM_SECTORS_CATALOG !== "undefined" && STADIUM_SECTORS_CATALOG.roof.levels[roofLvl])
    ? (STADIUM_SECTORS_CATALOG.roof.levels[roofLvl].occBoost || 0)
    : 0;
  const oppPrestige = opponent ? opponent.prestige : 70;
  const divBoost = state.mode === "career" ? (state.divisionIndex || 0) * 5 : 8;
  const memberRatio = clamp(state.members / getMembersGoal(), 0.25, 1.4);

  // Preço de referência ideal cresce com moral, prestígio do adversário, divisão e força da torcida
  const fairPrice = 34 + (state.morale * 0.30) + ((oppPrestige - 60) * 0.4) + divBoost + (memberRatio * 12);
  const ratio = price / fairPrice;

  // Base de sócios, fase do clube, Cobertura e Iluminação LED impulsionam a lotação
  const crowdMomentum = 0.84 + memberRatio * 0.28 + (lights.attendanceBoost || 0) + roofBoost;
  let occupancy = crowdMomentum - Math.pow(Math.max(0, ratio - 0.58), 1.65) * 0.62;
  occupancy = clamp(occupancy, 0.14, 1.0);

  const attendance = Math.round(stadiumCap * occupancy);
  const ticketOnly = attendance * price;
  const vipRev = getVipBoxRevenue();
  const foodRev = getFoodCourtRevenue(attendance);
  const revenue = ticketOnly + vipRev + foodRev;
  const moraleDelta = price > fairPrice * 1.28 ? -3 : price < fairPrice * 0.76 ? 2 : 0;

  return {
    capacity: stadiumCap,
    attendance,
    occupancyPct: Math.round(occupancy * 100),
    ticketOnly,
    vipRev,
    foodRev,
    revenue,
    moraleDelta
  };
}

// Exigências realistas de estrutura (CT) e divisão para contratar grandes jogadores
function isSquadFull() {
  return !state.debugNoSquadLimit && state.squad.length >= GAME_CONFIG.MAX_SQUAD_SIZE;
}

function checkPlayerNegotiationRequirements(player) {
  const ctLevel = state.infra.training || 1;
  const stadiumLevel = state.infra.stadium || 1;
  const isCareer = state.mode === "career";
  const divIdx = state.divisionIndex || 0; // 0=D, 1=C, 2=B, 3=A
  const trophiesCount = Array.isArray(state.trophies) ? state.trophies.length : 0;

  // Lendas do Futebol (Hall da Fama): acesso exclusivo a clubes de elite campeões!
  if (player.isLegend) {
    if (isCareer && divIdx < 3) {
      return { ok: false, msg: `🏛️ ${player.name} (Lenda) recusou! Lendas só aceitam atuar na Série A.` };
    }
    if (ctLevel < 4 || stadiumLevel < 4) {
      return { ok: false, msg: `🏛️ ${player.name} (Lenda) recusou! Exige Estádio Nível 4+ e CT Geral Nível 4+.` };
    }
    if (trophiesCount < 1) {
      return { ok: false, msg: `🏛️ ${player.name} (Lenda) recusou! Exige pelo menos 1 título conquistado na história do clube.` };
    }
    if (state.morale < 80) {
      return { ok: false, msg: `🏛️ ${player.name} (Lenda) recusou! Exige moral da torcida ≥ 80% (atual: ${state.morale}%).` };
    }
    return { ok: true };
  }

  if (player.ovr >= 85) {
    if (isCareer && divIdx < 3) {
      return { ok: false, msg: `❌ ${player.name} (OVR ${player.ovr}) recusou! Craques mundiais só aceitam jogar na Série A.` };
    }
    if (ctLevel < 3) {
      return { ok: false, msg: `❌ ${player.name} (OVR ${player.ovr}) recusou! Exige CT Geral Nível 3 ou superior.` };
    }
  } else if (player.ovr >= 80) {
    if (isCareer && divIdx < 2) {
      return { ok: false, msg: `❌ ${player.name} (OVR ${player.ovr}) recusou! Atletas desse nível exigem disputar Série B ou Série A.` };
    }
    if (ctLevel < 3) {
      return { ok: false, msg: `❌ ${player.name} (OVR ${player.ovr}) recusou! Exige estrutura de CT Geral Nível 3+.` };
    }
  } else if (player.ovr >= 74 && ctLevel < 2) {
    return { ok: false, msg: `❌ ${player.name} (OVR ${player.ovr}) recusou! Jogadores OVR 74+ exigem CT Geral Nível 2+ (não aceitam Campo Simples).` };
  }
  return { ok: true };
}

// ===================== AÇÕES DO JOGADOR =====================
function toggleStarter(playerId) {
  const p = state.squad.find(x => x.id === playerId);
  if (!p) return;
  syncLineupSlots();
  if (!p.starter && p.injuredRounds > 0) {
    showToast(`🏥 ${p.name} está lesionado (${p.injuredRounds} rod.) e não pode jogar agora.`);
    renderSquad();
    return;
  }
  if (!p.starter && getStarters().length >= 11) {
    showToast("Limite de 11 titulares atingido! Desmarque um titular ou arraste direto sobre um titular para trocar.");
    renderSquad();
    return;
  }
  if (p.starter) {
    p.starter = false;
    // Deixa exatamente a vaga dele vazia (null) sem deslocar os colegas!
    const arr = state.lineupSlots[p.pos];
    if (Array.isArray(arr)) {
      const idx = arr.indexOf(p.id);
      if (idx >= 0) arr[idx] = null;
    }
  } else {
    p.starter = true;
    const arr = state.lineupSlots[p.pos];
    if (Array.isArray(arr)) {
      const emptyIdx = arr.indexOf(null);
      if (emptyIdx >= 0) arr[emptyIdx] = p.id;
    }
  }
  saveState();
  renderAll();
}

// ===================== DRAG & DROP DO CAMPINHO E BANCO =====================
function onPlayerDragStart(ev, playerId) {
  draggedPlayerId = playerId;
  if (ev.dataTransfer) {
    ev.dataTransfer.setData("text/plain", playerId);
    ev.dataTransfer.effectAllowed = "move";
  }
}

function onSlotDragOver(ev) {
  ev.preventDefault();
  if (ev.currentTarget) ev.currentTarget.classList.add("drag-over");
}

function onSlotDragLeave(ev) {
  if (ev.currentTarget) ev.currentTarget.classList.remove("drag-over");
}

function onDropOnPitchSlot(ev, targetPos, targetSlotIdx) {
  ev.preventDefault();
  if (ev.currentTarget) ev.currentTarget.classList.remove("drag-over");
  const playerId = (ev.dataTransfer && ev.dataTransfer.getData("text/plain")) || draggedPlayerId;
  draggedPlayerId = null;
  if (!playerId) return;

  const dragged = state.squad.find(x => x.id === playerId);
  if (!dragged) return;
  if (dragged.injuredRounds > 0) {
    showToast(`🏥 ${dragged.name} está lesionado e não pode entrar em campo!`);
    return;
  }
  if (dragged.pos !== targetPos) {
    showToast(`Posição incompatível! ${dragged.name} joga em ${dragged.pos} (arraste para uma vaga de ${dragged.pos}).`);
    return;
  }

  syncLineupSlots();
  const arr = state.lineupSlots[targetPos];
  const occupantId = arr[targetSlotIdx] || null;
  if (occupantId === dragged.id) return;

  if (dragged.starter) {
    // Troca de lado/posição entre dois slots da mesma linha no campo!
    const oldIdx = arr.indexOf(dragged.id);
    if (oldIdx >= 0) arr[oldIdx] = occupantId;
    arr[targetSlotIdx] = dragged.id;
  } else {
    // Jogador vindo do banco
    if (occupantId) {
      // Substituição direta em cima de um titular!
      const occ = state.squad.find(x => x.id === occupantId);
      if (occ) occ.starter = false;
      dragged.starter = true;
      arr[targetSlotIdx] = dragged.id;
      showToast(`🔄 ${dragged.name} entrou no lugar de ${occ ? occ.name : "titular"}!`);
    } else {
      // Soltou em vaga vazia
      if (getStarters().length >= 11) {
        showToast("Já existem 11 titulares! Solte em cima de um titular para fazer a troca direta.");
        return;
      }
      dragged.starter = true;
      arr[targetSlotIdx] = dragged.id;
    }
  }

  saveState();
  renderAll();
}

function onDropOnBench(ev) {
  ev.preventDefault();
  if (ev.currentTarget) ev.currentTarget.classList.remove("drag-over");
  const playerId = (ev.dataTransfer && ev.dataTransfer.getData("text/plain")) || draggedPlayerId;
  draggedPlayerId = null;
  if (!playerId) return;
  const p = state.squad.find(x => x.id === playerId);
  if (p && p.starter) {
    toggleStarter(p.id);
  }
}

function setFormation(formationId) {
  if (!FORMATIONS_CATALOG[formationId]) return;
  state.formation = formationId;
  autoSelectLineup();
  showToast(`Esquema alterado para ${formationId}! Titulares ajustados.`);
  saveState();
  renderAll();
}

function ensurePlayerAttributes(p) {
  if (!p) return { vel: 65, fin: 65, pas: 65, dri: 65, def: 65, fis: 65, trait: "Versátil" };
  const role = getPlayerRole(p);
  const base = p.ovr || 68;
  // Seed determinística pelo id/nome para manter consistência entre telas
  let h = 0;
  const key = (p.id || p.name || "P") + role;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 997;
  const jitter = (offset) => ((h + offset * 17) % 9) - 4;
  const cap = (v) => clamp(Math.round(v), 30, Math.max(99, base));

  let attrs;
  if (p.pos === "GOL") {
    attrs = { vel: cap(base - 14 + jitter(1)), fin: cap(base - 24 + jitter(2)), pas: cap(base - 6 + jitter(3)), dri: cap(base - 18 + jitter(4)), def: cap(base + 5 + jitter(5)), fis: cap(base + 2 + jitter(6)) };
  } else if (role === "LAT") {
    attrs = { vel: cap(base + 5 + jitter(1)), fin: cap(base - 10 + jitter(2)), pas: cap(base + 1 + jitter(3)), dri: cap(base + 2 + jitter(4)), def: cap(base + 2 + jitter(5)), fis: cap(base + 3 + jitter(6)) };
  } else if (p.pos === "DEF") {
    attrs = { vel: cap(base - 4 + jitter(1)), fin: cap(base - 16 + jitter(2)), pas: cap(base - 4 + jitter(3)), dri: cap(base - 10 + jitter(4)), def: cap(base + 6 + jitter(5)), fis: cap(base + 5 + jitter(6)) };
  } else if (role === "VOL") {
    attrs = { vel: cap(base - 1 + jitter(1)), fin: cap(base - 8 + jitter(2)), pas: cap(base + 3 + jitter(3)), dri: cap(base - 2 + jitter(4)), def: cap(base + 4 + jitter(5)), fis: cap(base + 5 + jitter(6)) };
  } else if (role === "MEI-A") {
    attrs = { vel: cap(base + 2 + jitter(1)), fin: cap(base + 3 + jitter(2)), pas: cap(base + 6 + jitter(3)), dri: cap(base + 5 + jitter(4)), def: cap(base - 12 + jitter(5)), fis: cap(base - 3 + jitter(6)) };
  } else if (p.pos === "MEI") {
    attrs = { vel: cap(base + jitter(1)), fin: cap(base - 2 + jitter(2)), pas: cap(base + 5 + jitter(3)), dri: cap(base + 3 + jitter(4)), def: cap(base - 2 + jitter(5)), fis: cap(base + 1 + jitter(6)) };
  } else if (role === "PON") {
    attrs = { vel: cap(base + 7 + jitter(1)), fin: cap(base + 2 + jitter(2)), pas: cap(base + 1 + jitter(3)), dri: cap(base + 6 + jitter(4)), def: cap(base - 16 + jitter(5)), fis: cap(base - 2 + jitter(6)) };
  } else {
    attrs = { vel: cap(base + 2 + jitter(1)), fin: cap(base + 7 + jitter(2)), pas: cap(base - 2 + jitter(3)), dri: cap(base + 2 + jitter(4)), def: cap(base - 18 + jitter(5)), fis: cap(base + 4 + jitter(6)) };
  }

  const traitsByRole = {
    GOL: ["🧤 Paredão", "🧤 Pegador de Pênaltis", "🧤 Saída com os Pés"],
    ZAG: ["🧱 Parede Aérea", "🛡️ Carrinho Preciso", "👑 Líder da Zaga"],
    LAT: ["⚡ Cruzador Nato", "🫁 Pulmão de Aço", "🏃 Apoio Ofensivo"],
    VOL: ["🛡️ Cão de Guarda", "🧠 Primeiro Passe", "💪 Desarme Limpo"],
    MC: ["🧠 Maestro", "🫁 Motorzinho", "🎯 Chute de Longa Distância"],
    "MEI-A": ["✨ Camisa 10 Clássico", "🎯 Cobrador de Faltas", "🕺 Driblador"],
    PON: ["⚡ Velocista", "🕺 1 contra 1 Mortal", "🎯 Corte para Dentro"],
    CA: ["🎯 Artilheiro Nato", "💪 Pivô Imparável", "⚡ Oportunista"]
  };
  const pool = traitsByRole[role] || ["⚽ Versátil"];
  attrs.trait = pool[h % pool.length];
  return attrs;
}

function recordMatchPlayerStats(teamGoals = 0, oppGoals = 0) {
  const starters = getStarters();
  starters.forEach(p => {
    if (!p.stats) p.stats = { shots: 0, assists: 0, tackles: 0, dribbles: 0, saves: 0 };
    if (p.pos === "GOL") {
      p.stats.saves += randInt(2, 6);
    } else if (p.pos === "DEF") {
      p.stats.tackles += randInt(2, 6);
      p.stats.dribbles += randInt(0, 2);
      if (Math.random() < 0.25) p.stats.shots += 1;
    } else if (p.pos === "MEI") {
      p.stats.tackles += randInt(1, 4);
      p.stats.dribbles += randInt(1, 5);
      p.stats.shots += randInt(1, 3);
      if (teamGoals > 0 && Math.random() < 0.35) p.stats.assists += 1;
    } else {
      p.stats.shots += randInt(2, 5);
      p.stats.dribbles += randInt(2, 6);
      if (teamGoals > 0 && Math.random() < 0.25) p.stats.assists += 1;
    }
  });
}

function hireCoach(coachId, buyoutMult = 1.0, fromClubName = "") {
  if (state.coachId === coachId) return;
  const coach = COACHES_CATALOG.find(c => c.id === coachId);
  if (!coach) return;
  const req = checkCoachRequirements(coach);
  if (!req.ok) {
    showToast(req.msg);
    return;
  }
  const effHire = Math.round((coach.hireCost * getStaffWageScale() * buyoutMult) / 5000) * 5000;
  if (state.cash < effHire) {
    showToast(`Caixa insuficiente! Precisa de ${formatMoney(effHire)} para contratar.`);
    return;
  }
  if (fromClubName && !confirm(`Pagar ${formatMoney(effHire)} (inclui multa rescisória) para tirar ${coach.name} do ${fromClubName}?`)) {
    return;
  }
  state.cash -= effHire;
  state.transferNetRound -= effHire;
  state.coachId = coach.id;
  addNews(fromClubName
    ? `🔥 BOMBA NO MERCADO! ${state.clubName} pagou a multa (${formatMoney(effHire)}) e tirou ${coach.name} do ${fromClubName}!`
    : `Novo comando técnico! ${coach.name} assumiu o clube (${formatMoney(getEffectiveStaffSalary(coach.salary))}/rod.).`);
  showToast(`${coach.name} contratado!`);
  saveState();
  renderAll();
}

function toggleStaff(staffId) {
  const spec = STAFF_CATALOG.find(s => s.id === staffId);
  if (!spec) return;
  if (state.staff[staffId]) {
    state.staff[staffId] = false;
    if (state.staffSupport && state.staffSupport[staffId]) {
      state.staffSupport[staffId] = 0;
    }
    addNews(`Comissão técnica enxugada: ${spec.name} (e sua equipe de suporte) desligados para reduzir custos.`);
    showToast(`${spec.name} dispensado.`);
  } else {
    const effHire = Math.round((spec.hireCost * getStaffWageScale()) / 5000) * 5000;
    if (state.cash < effHire) {
      showToast("Caixa insuficiente para contratar este líder de área!");
      return;
    }
    state.cash -= effHire;
    state.transferNetRound -= effHire;
    state.staff[staffId] = true;
    addNews(`Comissão reforçada: Líder ${spec.name} contratado (${formatMoney(getEffectiveStaffSalary(spec.salary))}/rod.)!`);
    showToast(`Líder ${spec.name} contratado! Agora você pode contratar auxiliares de suporte.`);
  }
  saveState();
  renderAll();
}

function changeStaffSupport(staffId, delta) {
  const spec = STAFF_CATALOG.find(s => s.id === staffId);
  if (!spec) return;
  if (!state.staff[staffId]) {
    showToast(`Contrate primeiro o Líder (${spec.name}) antes de montar a equipe de suporte!`);
    return;
  }
  if (!state.staffSupport) state.staffSupport = {};
  const curr = getStaffSupportCount(staffId);
  const next = clamp(curr + delta, 0, 3);
  if (next === curr) return;
  if (delta > 0) {
    const hireFee = Math.max(5000, Math.round((spec.hireCost * getStaffWageScale() * 0.30) / 5000) * 5000);
    if (state.cash < hireFee) {
      showToast(`Caixa insuficiente! Contratação do auxiliar custa ${formatMoney(hireFee)}.`);
      return;
    }
    state.cash -= hireFee;
    state.transferNetRound -= hireFee;
    state.staffSupport[staffId] = next;
    showToast(`+1 auxiliar contratado para ${spec.name} (${next}/3)!`);
  } else {
    state.staffSupport[staffId] = next;
    showToast(`-1 auxiliar dispensado em ${spec.name} (${next}/3).`);
  }
  saveState();
  renderAll();
}

function changeClubOps(opsId, delta) {
  if (typeof CLUB_OPS_CATALOG === "undefined") return;
  const op = CLUB_OPS_CATALOG.find(o => o.id === opsId);
  if (!op) return;
  if (!state.clubOps) state.clubOps = { cleaning: 0, marketing: 0, security: 0, finance: 0 };
  const curr = getClubOpsCount(opsId);
  const next = clamp(curr + delta, 0, op.max || 5);
  if (next === curr) return;
  if (delta > 0) {
    const hireFee = Math.max(5000, Math.round((op.hireCost * getStaffWageScale()) / 5000) * 5000);
    if (state.cash < hireFee) {
      showToast(`Caixa insuficiente! Custa ${formatMoney(hireFee)} para contratar.`);
      return;
    }
    state.cash -= hireFee;
    state.transferNetRound -= hireFee;
    state.clubOps[opsId] = next;
    showToast(`${op.icon} +1 funcionário em ${op.name} (${next}/${op.max})!`);
  } else {
    state.clubOps[opsId] = next;
    showToast(`${op.icon} -1 funcionário em ${op.name} (${next}/${op.max}).`);
  }
  saveState();
  renderAll();
}

function getEffectiveMarketPrice(player) {
  if (state.staff && state.staff.scout) {
    const discount = 0.10 + getStaffSupportCount("scout") * 0.02;
    return Math.round((player.value * (1 - discount)) / 1000) * 1000;
  }
  return player.value;
}

function isTransferWindowOpen() {
  if (!state || state.finished) return false;
  return getTransferWindowRounds().includes(state.round);
}

function getNextTransferWindowRound() {
  if (!state) return null;
  return getTransferWindowRounds().find(r => r > state.round) || null;
}

function buyPlayer(marketId) {
  if (!isTransferWindowOpen()) {
    const nextW = getNextTransferWindowRound();
    showToast(nextW
      ? `🔒 Janela de transferências fechada! Reabre na Rodada ${nextW}. (Use a Base!)`
      : "🔒 Janela de transferências encerrada nesta temporada! (Use a Base!)");
    return;
  }
  if (isSquadFull()) {
    showToast(`🚫 Elenco no limite (${state.squad.length}/${GAME_CONFIG.MAX_SQUAD_SIZE})! Vá em Elenco & Tática e venda um jogador antes de contratar.`);
    return;
  }
  const idx = state.market.findIndex(p => p.id === marketId);
  if (idx === -1) return;
  const p = state.market[idx];
  const reqCheck = checkPlayerNegotiationRequirements(p);
  if (!reqCheck.ok) {
    showToast(reqCheck.msg);
    return;
  }
  const price = getEffectiveMarketPrice(p);
  if (state.cash < price) {
    showToast("Caixa insuficiente para contratar este jogador!");
    return;
  }
  state.cash -= price;
  state.transferNetRound -= price;
  state.market.splice(idx, 1);
  state.squad.push({ ...p, starter: false });
  addNews(`Reforço anunciado! ${p.name} (${p.pos}, OVR ${p.ovr}) chegou por ${formatMoney(price)}.`);
  showToast(`${p.name} contratado!`);
  saveState();
  renderAll();
}

function sellPlayer(playerId) {
  if (state.squad.length <= GAME_CONFIG.MIN_SQUAD_SIZE) {
    showToast(`Você precisa manter pelo menos ${GAME_CONFIG.MIN_SQUAD_SIZE} jogadores no elenco.`);
    return;
  }
  const idx = state.squad.findIndex(p => p.id === playerId);
  if (idx === -1) return;
  const p = state.squad[idx];

  // Garante o mínimo por posição para nunca travar a escalação (1 GOL, 3 DEF, 3 MEI, 1 ATA)
  const minByPos = { GOL: 1, DEF: 3, MEI: 3, ATA: 1 };
  const currentPosCount = state.squad.filter(x => x.pos === p.pos).length;
  if (currentPosCount <= (minByPos[p.pos] || 1)) {
    showToast(`Você precisa manter pelo menos ${minByPos[p.pos]} jogador(es) na posição ${p.pos}!`);
    return;
  }

  const salePrice = Math.round(p.value * 0.9); // 10% taxa de intermediação/mercado
  const moraleLoss = (p.isStar || p.isLegend) ? 10 : (p.starter || p.ovr >= 75) ? 5 : p.ovr >= 68 ? 2 : 0;
  if (moraleLoss >= 5) {
    const okSell = confirm(`Vender ${p.name} (OVR ${p.ovr}) por ${formatMoney(salePrice)}?\n\n⚠️ Atenção: vender um jogador importante/estrela reduzirá a moral da torcida e do vestiário em -${moraleLoss}%!`);
    if (!okSell) return;
  }

  state.cash += salePrice;
  state.transferNetRound += salePrice;
  state.squad.splice(idx, 1);
  if (moraleLoss > 0) {
    state.morale = clamp(state.morale - moraleLoss, 15, 100);
  }
  if (p.starter) autoSelectLineup(state, Boolean(state.coachAutonomy));

  const moraleTxt = moraleLoss > 0 ? ` (Moral -${moraleLoss}%)` : "";
  addNews(`Venda concluída: ${p.name} negociado por ${formatMoney(salePrice)}${moraleTxt}.`);
  showToast(`${p.name} vendido por ${formatMoney(salePrice)}!${moraleTxt}`);
  saveState();
  renderAll();
}

function scoutYouth() {
  if (state.youthCooldown > 0) {
    showToast(`Aguarde ${state.youthCooldown} rodada(s) para uma nova peneira.`);
    return;
  }
  const cost = 45000;
  if (state.cash < cost) {
    showToast("Caixa insuficiente para realizar peneira na base (R$ 45.000).");
    return;
  }
  state.cash -= cost;
  state.transferNetRound -= cost;
  const lvl = INFRA_CATALOG.youth.levels[state.infra.youth - 1];
  const positions = ["GOL", "DEF", "MEI", "ATA"];
  const pos = positions[randInt(0, positions.length - 1)];
  state.youthCandidate = makePlayer(pos, lvl.minOvr, lvl.maxOvr, 17, 19, true);
  state.youthCooldown = 2;
  showToast(`Jovem promessa revelada: ${state.youthCandidate.name}!`);
  saveState();
  renderAll();
}

function promoteYouth() {
  if (!state.youthCandidate) return;
  if (isSquadFull()) {
    showToast(`🚫 Elenco no limite (${state.squad.length}/${GAME_CONFIG.MAX_SQUAD_SIZE})! Venda um jogador no Elenco ou negocie a promessa.`);
    return;
  }
  const y = state.youthCandidate;
  state.squad.push(y);
  state.youthCandidate = null;
  addNews(`Base em ação! ${y.name} (${y.pos}, ${y.age} anos, OVR ${y.ovr}) subiu para o profissional.`);
  showToast(`${y.name} integrado ao elenco!`);
  saveState();
  renderAll();
}

function sellYouthImmediate() {
  if (!state.youthCandidate) return;
  const y = state.youthCandidate;
  const price = Math.round(y.value * 0.85);
  state.cash += price;
  state.transferNetRound += price;
  state.youthCandidate = null;
  addNews(`Negócio da base: ${y.name} vendido jovem por ${formatMoney(price)}.`);
  showToast(`Promessa vendida por ${formatMoney(price)}!`);
  saveState();
  renderAll();
}

function signSponsor(sponsorId) {
  if (state.sponsor && state.sponsor.roundsLeft > 0) {
    showToast("Aguarde o término do contrato de patrocínio atual.");
    return;
  }
  const offer = SPONSORS_CATALOG.find(s => s.id === sponsorId);
  if (!offer) return;
  if (state.morale < offer.minMorale) {
    showToast(`Este patrocinador exige Moral da Torcida ≥ ${offer.minMorale}%.`);
    return;
  }
  state.sponsor = {
    id: offer.id,
    name: offer.name,
    fixedPerRound: offer.fixedPerRound,
    winBonus: offer.winBonus,
    roundsLeft: offer.duration
  };
  addNews(`Novo patrocínio master fechado com ${offer.name} por ${offer.duration} rodadas.`);
  showToast(`Contrato assinado com ${offer.name}!`);
  saveState();
  renderAll();
}

function takeLoan(amount) {
  if (state.debt + amount > GAME_CONFIG.MAX_LOAN_LIMIT) {
    showToast(`Limite máximo de crédito atingido (${formatMoney(GAME_CONFIG.MAX_LOAN_LIMIT)}).`);
    return;
  }
  state.cash += amount;
  state.debt += amount;
  addNews(`Empréstimo bancário contratado: ${formatMoney(amount)} (juros de 8%/rodada).`);
  showToast(`Empréstimo de ${formatMoney(amount)} creditado.`);
  saveState();
  renderAll();
}

function payLoan(amount) {
  if (state.debt <= 0) return;
  const pay = Math.min(amount, state.debt);
  if (state.cash < pay) {
    showToast("Caixa insuficiente para amortizar esse valor.");
    return;
  }
  state.cash -= pay;
  state.debt -= pay;
  showToast(`Dívida amortizada em ${formatMoney(pay)}!`);
  saveState();
  renderAll();
}

function runMarketing(campaignId) {
  if (state.marketingUsedThisRound) {
    showToast("Você já realizou uma campanha de marketing nesta rodada.");
    return;
  }
  const camp = MARKETING_CAMPAIGNS.find(c => c.id === campaignId);
  if (!camp) return;
  if (state.cash < camp.cost) {
    showToast("Caixa insuficiente para esta campanha de marketing.");
    return;
  }
  state.cash -= camp.cost;
  state.transferNetRound -= camp.cost;
  state.members += camp.membersGain;
  state.morale = clamp(state.morale + camp.moraleGain, 15, 100);
  state.marketingUsedThisRound = true;
  addNews(`Marketing: "${camp.name}" trouxe +${camp.membersGain} sócios-torcedores!`);
  showToast(`+${camp.membersGain} sócios e +${camp.moraleGain}% de moral!`);
  saveState();
  renderAll();
}

function upgradeInfra(key) {
  const currentLvl = state.infra[key];
  const catalog = INFRA_CATALOG[key];
  if (currentLvl >= catalog.levels.length) return;
  const nextLvl = catalog.levels[currentLvl];
  if (state.cash < nextLvl.cost) {
    showToast("Caixa insuficiente para este investimento.");
    return;
  }
  state.cash -= nextLvl.cost;
  state.transferNetRound -= nextLvl.cost;
  state.infra[key] = currentLvl + 1;
  addNews(`Infraestrutura ampliada: ${catalog.name} evoluiu para ${nextLvl.label}!`);
  showToast(`${catalog.name} atualizado para o Nível ${currentLvl + 1}!`);
  saveState();
  renderAll();
}

function addNews(text) {
  state.news.unshift(`R${state.round}: ${text}`);
  if (state.news.length > 25) state.news.pop();
}

// ===================== SIMULAÇÃO DE PARTIDAS =====================
function simulateMatchResult(homeOvr, awayOvr, homeTactic, awayTactic, homeExtra = { atk: 0, def: 0 }, awayExtra = { atk: 0, def: 0 }) {
  const tacticMod = {
    offensive: { atk: 2.2, def: -1.8 },
    balanced: { atk: 0, def: 0 },
    defensive: { atk: -1.8, def: 2.2 }
  };

  const hMod = tacticMod[homeTactic] || tacticMod.balanced;
  const aMod = tacticMod[awayTactic] || tacticMod.balanced;

  // Fator casa (+2.2 OVR) + modificadores táticos, de formação, técnico e CT setorizado
  const homeAttack = homeOvr + 2.2 + hMod.atk + (homeExtra.atk || 0);
  const homeDef = homeOvr + 1.5 + hMod.def + (homeExtra.def || 0);
  const awayAttack = awayOvr + aMod.atk + (awayExtra.atk || 0);
  const awayDef = awayOvr + aMod.def + (awayExtra.def || 0);

  const diffHome = (homeAttack - awayDef) / 14;
  const diffAway = (awayAttack - homeDef) / 14;

  const expectedHome = clamp(1.35 + diffHome * 0.9, 0.25, 3.8);
  const expectedAway = clamp(1.10 + diffAway * 0.9, 0.2, 3.5);

  function sampleGoals(lambda) {
    let g = 0;
    for (let i = 0; i < 6; i++) {
      if (nextRand() < lambda / 6) g++;
    }
    return g;
  }

  return {
    homeGoals: sampleGoals(expectedHome),
    awayGoals: sampleGoals(expectedAway)
  };
}

function pickScorerName(isPlayerTeam, clubObj = null) {
  if (!isPlayerTeam) {
    if (clubObj && Array.isArray(clubObj.roster) && clubObj.roster.length > 0) {
      const weighted = [];
      clubObj.roster.forEach(p => {
        const w = p.pos === "ATA" ? 5 : p.pos === "MEI" ? 3 : p.pos === "DEF" ? 1 : 0;
        for (let i = 0; i < w; i++) weighted.push(p);
      });
      const chosen = weighted.length > 0 ? weighted[randInt(0, weighted.length - 1)] : clubObj.roster[0];
      chosen.goals = (chosen.goals || 0) + 1;
      return chosen.name;
    }
    return `${FIRST_NAMES[randInt(0, FIRST_NAMES.length - 1)]} ${LAST_NAMES[randInt(0, LAST_NAMES.length - 1)]}`;
  }
  const starters = getStarters();
  const weighted = [];
  starters.forEach(p => {
    const w = p.pos === "ATA" ? 5 : p.pos === "MEI" ? 3 : p.pos === "DEF" ? 1 : 0;
    for (let i = 0; i < w; i++) weighted.push(p);
  });
  const chosen = weighted.length > 0 ? weighted[randInt(0, weighted.length - 1)] : starters[0];
  if (!chosen) return "Atacante";
  chosen.goals = (chosen.goals || 0) + 1;
  return chosen.name;
}

function recordAiMatchGoals(club, goalsCount) {
  if (!club || club.isPlayer || !Array.isArray(club.roster) || club.roster.length === 0) return;
  for (let i = 0; i < goalsCount; i++) {
    pickScorerName(false, club);
  }
}

function playCurrentRound() {
  if (state.finished) return;

  const check = validateLineup();
  if (!check.ok) {
    showToast(check.msg);
    switchTab("squad");
    return;
  }

  const roundIdx = state.round - 1;
  const roundMatches = state.schedule[roundIdx];
  const playerMatch = roundMatches.find(m => m.home === "player" || m.away === "player");
  const isHome = playerMatch.home === "player";
  const opponent = getClubById(isHome ? playerMatch.away : playerMatch.home);

  // Se o aluno delegou autonomia ao técnico, o treinador ajusta escalação/tática automaticamente
  applyCoachAutonomyBeforeMatch(opponent);

  // Calcula força do jogador + bônus táticos de formação, técnico, setores do CT e Dossiê Investigado
  const playerOvr = getTeamEffectiveOvr();
  const form = FORMATIONS_CATALOG[state.formation] || FORMATIONS_CATALOG["4-4-2"];
  const coach = getCurrentCoach();
  const ctDefBonus = INFRA_CATALOG.ct_defense.levels[(state.infra.ct_defense || 1) - 1].sectorBonus;
  const ctMidBonus = INFRA_CATALOG.ct_midfield.levels[(state.infra.ct_midfield || 1) - 1].sectorBonus;
  const ctAtkBonus = INFRA_CATALOG.ct_attack.levels[(state.infra.ct_attack || 1) - 1].sectorBonus;

  const startersNow = getStarters();
  const roleAtk = startersNow.filter(p => ["LAT", "MEI-A", "PON"].includes(getPlayerRole(p))).length * 0.22;
  const roleDef = startersNow.filter(p => ["ZAG", "VOL"].includes(getPlayerRole(p))).length * 0.22;

  // Bônus de Inteligência / Investigação do Rival (+1.8 atk/def se seguiu a contra-tática recomendada!)
  const scoutInfo = state.scoutedClubs && state.scoutedClubs[opponent.id];
  const scoutBonus = (scoutInfo && scoutInfo.recommendedTactic === state.tactic) ? 1.8 : 0;

  const coachLevelBonus = getCoachEvolvedOvr(coach.id);
  const assistantBonus = state.staff && state.staff.assistant ? (1.0 + getStaffSupportCount("assistant") * 0.25) : 0;
  const gkCoachBonus = state.staff && state.staff.gk_coach ? (0.9 + getStaffSupportCount("gk_coach") * 0.2) : 0;
  const ctCutMult = state.cutCtBudget ? 0.5 : 1.0;
  const ctModOvr = getCtModulesOvrBonus() * ctCutMult;
  const teamMoraleNow = state.teamMorale ?? 75;
  const teamMoraleAdj = teamMoraleNow >= 85 ? 1.2 : teamMoraleNow < 45 ? -2.0 : 0;
  const delayPenalty = (state.delayedPayrollRounds || 0) >= 2 ? -2.5 : 0;
  const ultrasHomeBoost = (isHome && (state.ultrasPressure ?? 30) <= 25) ? 0.6 : 0;
  const playerExtra = {
    atk: form.atkBonus + coach.atkBonus + coachLevelBonus + assistantBonus + ctModOvr + ctAtkBonus * ctCutMult + ctMidBonus * 0.5 * ctCutMult + roleAtk + scoutBonus + teamMoraleAdj + delayPenalty + ultrasHomeBoost,
    def: form.defBonus + coach.defBonus + coachLevelBonus + assistantBonus + gkCoachBonus + ctModOvr + ctDefBonus * ctCutMult + ctMidBonus * 0.5 * ctCutMult + roleDef + scoutBonus + teamMoraleAdj + delayPenalty + ultrasHomeBoost
  };

  // Simula o jogo do jogador
  const pResult = isHome
    ? simulateMatchResult(playerOvr, opponent.ovr, state.tactic, opponent.style, playerExtra, { atk: 0, def: 0 })
    : simulateMatchResult(opponent.ovr, playerOvr, opponent.style, state.tactic, { atk: 0, def: 0 }, playerExtra);

  playerMatch.homeGoals = pResult.homeGoals;
  playerMatch.awayGoals = pResult.awayGoals;
  playerMatch.played = true;

  // Simula os outros jogos da rodada
  roundMatches.forEach(m => {
    if (m === playerMatch) return;
    const hc = getClubById(m.home);
    const ac = getClubById(m.away);
    const res = simulateMatchResult(hc.ovr, ac.ovr, hc.style, ac.style);
    m.homeGoals = res.homeGoals;
    m.awayGoals = res.awayGoals;
    m.played = true;
    applyMatchToStandings(hc, ac, res.homeGoals, res.awayGoals);
    recordAiMatchGoals(hc, res.homeGoals);
    recordAiMatchGoals(ac, res.awayGoals);
  });

  // Simula simultaneamente a mesma rodada nas outras 3 divisões
  simulateOtherDivisionsRound(roundIdx);

  const homeClub = getClubById(playerMatch.home);
  const awayClub = getClubById(playerMatch.away);
  applyMatchToStandings(homeClub, awayClub, pResult.homeGoals, pResult.awayGoals);

  const playerGoals = isHome ? pResult.homeGoals : pResult.awayGoals;
  const oppGoals = isHome ? pResult.awayGoals : pResult.homeGoals;
  const outcome = playerGoals > oppGoals ? "W" : playerGoals === oppGoals ? "D" : "L";

  // ===================== FINANCEIRO & DRE DA RODADA =====================
  let ticketRevenue = 0;
  let attendance = 0;
  let ticketMoraleDelta = 0;

  if (isHome) {
    const ticketEst = estimateTicketDemand(state.ticketPrice, opponent);
    ticketRevenue = ticketEst.revenue;
    attendance = ticketEst.attendance;
    ticketMoraleDelta = ticketEst.moraleDelta;
  }

  const shopRevenue = getClubShopRevenue();
  const memberRevenue = state.members * GAME_CONFIG.MEMBER_REVENUE_PER_ROUND + shopRevenue;

  let sponsorRevenue = 0;
  if (state.sponsor && state.sponsor.roundsLeft > 0) {
    sponsorRevenue = state.sponsor.fixedPerRound + (outcome === "W" ? state.sponsor.winBonus : 0);
    state.sponsor.roundsLeft--;
    if (state.sponsor.roundsLeft === 0) {
      addNews(`O contrato com ${state.sponsor.name} chegou ao fim. Negocie um novo patrocínio!`);
      state.sponsor = null;
    }
  }

  // Prêmio de TV/desempenho básico por ponto conquistado (escalado pela divisão no Modo Carreira)
  let extraSponsorRev = 0;
  if (state.extraSponsors && typeof state.extraSponsors === "object") {
    Object.keys(state.extraSponsors).forEach(slotKey => {
      const sp = state.extraSponsors[slotKey];
      if (sp && sp.roundsLeft > 0) {
        extraSponsorRev += sp.fixedPerRound || 0;
        sp.roundsLeft--;
        if (sp.roundsLeft <= 0) {
          addNews(`Contrato de ${sp.name} (${slotKey}) encerrou! Renove em Finanças & Patrocínio.`);
          if (slotKey === "naming") {
            state.stadiumName = `Arena ${state.clubName}`;
          }
          delete state.extraSponsors[slotKey];
        }
      }
    });
  }

  const divNow = getCurrentDivision();
  const tvScale = (divNow && typeof divNow.tvScale === "number") ? divNow.tvScale : 1.0;
  const tvBonus = Math.round((outcome === "W" ? 65000 : outcome === "D" ? 35000 : 20000) * tvScale);
  const mktOpsRev = getClubOpsCount("marketing") * 6000;
  const kitSalesRev = getKitSalesRoundRevenue();
  const opsTicketBoost = isHome ? Math.round(ticketRevenue * ((getClubOpsCount("cleaning") + getClubOpsCount("security")) * 0.03)) : 0;
  const sponsorAndPrizes = sponsorRevenue + extraSponsorRev + tvBonus + mktOpsRev + kitSalesRev + opsTicketBoost;

  const fullSalaryExpense = getTotalPayroll();
  let salaryExpense = fullSalaryExpense;
  if (state.delayPayrollNextRound) {
    salaryExpense = 0;
    state.delayedPayrollDebt = (state.delayedPayrollDebt || 0) + fullSalaryExpense;
    state.delayedPayrollRounds = (state.delayedPayrollRounds || 0) + 1;
    state.teamMorale = clamp((state.teamMorale ?? 75) - 14, 10, 100);
    state.delayPayrollNextRound = false;
    addNews(`⏳ SALÁRIOS ATRASADOS! Folha de ${formatMoney(fullSalaryExpense)} adiada (dívida salarial: ${formatMoney(state.delayedPayrollDebt)}). Moral do Vestiário caiu -14%!`);
  }
  const rawUpkeepExpense = getInfraUpkeepTotal();
  const upkeepExpense = state.cutCtBudget ? Math.round(rawUpkeepExpense * 0.5) : rawUpkeepExpense;
  if (state.cutCtBudget) {
    state.teamMorale = clamp((state.teamMorale ?? 75) - 4, 10, 100);
    addNews(`✂️ Corte de 50% na manutenção do CT economizou ${formatMoney(rawUpkeepExpense - upkeepExpense)}, mas reduziu eficiência do CT e Moral Interna (-4%).`);
  }
  const isBrLeague = (state.countryLeague || "BR") === "BR";
  const travelInfo = (isBrLeague && typeof computeBrazilTravel === "function")
    ? computeBrazilTravel(getClubUf(getClubById("player"), state), getClubUf(opponent, state), isHome)
    : { isHome, km: 0, cost: 0, extraFatigue: 0, label: isHome ? "🏟️ Em Casa" : "✈️ Fora de Casa" };
  const travelExpense = travelInfo.cost || 0;
  const fixedCosts = salaryExpense + upkeepExpense + travelExpense;
  const interestExpense = Math.round(state.debt * getEffectiveLoanInterestRate());

  const operationalNet = ticketRevenue + memberRevenue + sponsorAndPrizes - fixedCosts - interestExpense;
  state.cash += operationalNet;

  const dreEntry = {
    round: state.round,
    ticketRevenue,
    attendance,
    memberRevenue,
    sponsorAndPrizes,
    transferNet: state.transferNetRound,
    fixedCosts,
    interestExpense,
    netResult: operationalNet + state.transferNetRound,
    operationalNet,
    endingCash: state.cash
  };
  state.dreHistory.push(dreEntry);
  state.transferNetRound = 0;

  // ===================== MORAL, SÓCIOS, ENERGIA & EVOLUÇÃO =====================
  const ovrGap = playerOvr - (opponent.ovr || 65);
  let outcomeMorale = 0;
  if (outcome === "W") {
    outcomeMorale = ovrGap <= -2 ? 5 : 4;
  } else if (outcome === "D") {
    if (isHome && ovrGap >= 6) {
      outcomeMorale = -4;
      addNews(`😒 Cobrança nas arquibancadas! Empate em casa contra rival mais fraco derrubou a moral (-4%).`);
    }
  } else {
    outcomeMorale = ovrGap >= 4 ? -10 : -7;
    if (ovrGap >= 4) {
      addNews(`🔥 Crise no vestiário! Derrota para adversário inferior irritou a torcida (-10% moral).`);
    }
  }
  // Desgaste natural de expectativa quando a moral já está muito alta (>80%)
  const highExpectationDecay = state.morale > 80 ? -2 : 0;
  // Vestiário insatisfeito se muitos reservas ficarem encostados sem jogar a partir da R5
  const unusedReserves = state.round >= 5 ? state.squad.filter(p => !p.starter && (p.matchesPlayed || 0) === 0).length : 0;
  const benchUnrest = unusedReserves >= 5 ? -3 : 0;
  if (benchUnrest < 0) {
    addNews(`😕 Clima pesado no banco: ${unusedReserves} reservas ainda não jogaram (-3% moral). Considere rodar ou enxugar o elenco.`);
  }
  const cleaningRequired = Math.max(0, (state.infra.stadium || 1) - 1);
  const cleaningPenalty = (isHome && cleaningRequired > 0 && getClubOpsCount("cleaning") < cleaningRequired) ? -2 : 0;
  if (cleaningPenalty < 0) {
    addNews(`🧹 Torcida reclamou da limpeza e manutenção da ${state.stadiumName || "Arena"}! Contrate equipe em Operação do Clube (${getClubOpsCount("cleaning")}/${cleaningRequired} recomendados).`);
  }
  const securityShield = (isHome && outcome === "L" && getClubOpsCount("security") >= 2) ? 2 : 0;
  state.morale = clamp(state.morale + outcomeMorale + ticketMoraleDelta + highExpectationDecay + benchUnrest + cleaningPenalty + securityShield, 15, 100);
  // Moral Interna do Vestiário + Pressão da Torcida Organizada
  const teamDelta = outcome === "W" ? 4 : outcome === "D" ? 0 : -5;
  const psychSup = getStaffSupportCount("psychologist");
  state.teamMorale = clamp((state.teamMorale ?? 75) + teamDelta + benchUnrest + (state.staff.psychologist ? 1 + Math.floor(psychSup / 2) : 0), 10, 100);
  const ultrasDelta = (outcome === "W" ? -8 : outcome === "D" ? (isHome && ovrGap >= 4 ? 10 : 3) : 14) - (psychSup * 2);
  state.ultrasPressure = clamp((state.ultrasPressure ?? 30) + ultrasDelta, 0, 100);
  if (state.ultrasPressure >= 75) {
    state.teamMorale = clamp(state.teamMorale - 5, 10, 100);
    addNews(`🥁 PROTESTO NO CT! A Torcida Organizada cobrou forte o elenco (Pressão ${state.ultrasPressure}% • Moral Interna -5%)!`);
  } else if (state.ultrasPressure <= 25 && outcome === "W") {
    addNews(`🎉 FESTA DA ORGANIZADA! Arquibancada em sintonia total com o time!`);
  }

  if (outcome === "W") {
    const starStarters = getStarters().filter(p => p.isStar).length;
    const mktMult = 1 + getClubOpsCount("marketing") * 0.18;
    state.members += Math.round((randInt(40, 110) + starStarters * 25) * mktMult);
    if (!state.coachWins) state.coachWins = {};
    const prevLvl = getCoachLevel(coach.id);
    state.coachWins[coach.id] = (state.coachWins[coach.id] || 0) + 1;
    const newLvl = getCoachLevel(coach.id);
    if (newLvl > prevLvl) {
      addNews(`📈 EVOLUÇÃO TÉCNICA! ${coach.name.split(" (")[0]} subiu para o Nível ${newLvl} (+${getCoachEvolvedOvr(coach.id).toFixed(2)} OVR acumulado)!`);
    }
    if (coach.id === "coach_father") state.morale = clamp(state.morale + 2, 15, 100);
    if (state.staff && state.staff.psychologist) state.morale = clamp(state.morale + 1, 15, 100);
  } else if (outcome === "L") {
    state.members = Math.max(300, state.members - randInt(25, 70));
  }
  // Controle de sequência de derrotas e gatilho de Coletiva de Imprensa (Pacote 2)
  if (outcome === "L") {
    state.lossStreak = (state.lossStreak || 0) + 1;
  } else {
    state.lossStreak = 0;
  }
  const oppRank = getStandings().findIndex(c => c.id === opponent.id) + 1;
  const pressCooldownOk = (state.round - (state.lastPressRound || 0)) >= 3;
  if (pressCooldownOk && (state.lossStreak >= 2 || (oppRank > 0 && oppRank <= 3 && state.round >= 3))) {
    state.pendingPressOutcome = outcome === "W" ? "win" : outcome === "L" ? "loss" : "any";
    state.lastPressRound = state.round;
  }

  // Propostas de outros clubes pelos seus jogadores (Pacote 1)
  if (state.round >= 2 && typeof createIncomingOfferForSquad === "function" && Math.random() < 0.35) {
    const newOffer = createIncomingOfferForSquad(state, false);
    if (newOffer) {
      if (!Array.isArray(state.incomingOffers)) state.incomingOffers = [];
      state.incomingOffers.push(newOffer);
      addNews(`📨 PROPOSTA OFICIAL! ${newOffer.buyerClub} (${newOffer.buyerLeague}) ofereceu ${formatMoney(newOffer.offerPrice)} por ${newOffer.playerName} (OVR ${newOffer.playerOvr})! Veja em Mercado & Base.`);
    }
  }

  recordMatchPlayerStats(playerGoals, oppGoals);

  // Desgaste & recuperação realista (jogar 90 min sempre cansa no mínimo 6% de energia!)
  const medBonus = INFRA_CATALOG.medical.levels[(state.infra.medical || 1) - 1].recoveryBonus + getCtModulesRecoveryBonus();
  const fitnessBonus = state.staff.fitness ? (6 + getStaffSupportCount("fitness") * 2) : 0;
  const benchRelief = Math.round(getBenchBonus() * 1.5);
  const ctGrowth = INFRA_CATALOG.training.levels[(state.infra.training || 1) - 1].growthBonus;
  const ctDefGrowth = INFRA_CATALOG.ct_defense.levels[(state.infra.ct_defense || 1) - 1].growthBonus;
  const ctMidGrowth = INFRA_CATALOG.ct_midfield.levels[(state.infra.ct_midfield || 1) - 1].growthBonus;
  const ctAtkGrowth = INFRA_CATALOG.ct_attack.levels[(state.infra.ct_attack || 1) - 1].growthBonus;
  const coachGrowth = coach.growthBonus || 0;

  const tacticDrain = state.tactic === "offensive" ? 21 : state.tactic === "defensive" ? 13 : 17;
  const trainRecovery = state.training === "recovery" ? 10 : state.training === "intensive" ? -5 : 0;
  const trainGrowthMult = state.training === "intensive" ? 2.0 : state.training === "recovery" ? 0.4 : 1.0;

  // DM + Preparador reduzem o desgaste em campo (sem jamais virar ganho de energia jogando 90 min!)
  // Viagem interestadual fora de casa adiciona desgaste extra (DM nível 4 reduz 35%)
  const physioSup = getStaffSupportCount("physio");
  const physioMult = state.staff && state.staff.physio ? Math.max(0.45, 0.65 - physioSup * 0.05) : 1.0;
  const travelFatigue = travelInfo.extraFatigue
    ? Math.max(1, Math.round(travelInfo.extraFatigue * ((state.infra.medical || 1) >= 4 ? 0.65 : 1) * (state.staff && state.staff.physio ? 0.75 : 1)))
    : 0;
  const starterMitigation = Math.round((medBonus + fitnessBonus) * 0.45) + benchRelief;
  const netStarterDrain = Math.max(6, tacticDrain + travelFatigue - starterMitigation - (trainRecovery > 0 ? Math.round(trainRecovery * 0.4) : trainRecovery));
  if (travelExpense > 0) {
    addNews(`✈️ Logística (${travelInfo.fromUf} → ${travelInfo.toUf}, ${travelInfo.km} km): custo ${formatMoney(travelExpense)}${travelFatigue > 0 ? ` e -${travelFatigue}% energia extra na viagem.` : "."}`);
  }
  // Bônus ao bater a Meta Dinâmica de Sócios da temporada!
  const dynGoal = getMembersGoal();
  if (state.members >= dynGoal && state.membersGoalRewardedSeason !== state.season) {
    state.membersGoalRewardedSeason = state.season;
    state.cash += 150000;
    state.morale = clamp(state.morale + 4, 15, 100);
    addNews(`🎯 META DE SÓCIOS BATIDA (${dynGoal.toLocaleString("pt-BR")} sócios)! Bônus da diretoria: +R$ 150.000 e +4% moral!`);
  }

  let hadInjury = false;
  const lightsInjRed = isHome ? (INFRA_CATALOG.pitch_lights.levels[(state.infra.pitch_lights || 1) - 1].injuryReduction || 0) : 0;
  const baseInjuryRisk = state.infra.medical >= 3 ? 0.05 : state.infra.medical === 2 ? 0.12 : 0.22;
  const injuryRisk = baseInjuryRisk * (1 - lightsInjRed) * physioMult * (state.cutCtBudget ? 1.4 : 1.0);

  state.squad.forEach(p => {
    // Recupera lesionados da rodada anterior
    if (p.injuredRounds > 0) {
      p.injuredRounds--;
      p.energy = clamp(p.energy + 20 + medBonus, 55, 100);
      return;
    }

    if (p.starter) {
      const wasExhausted = p.energy < 50;
      p.energy = clamp(p.energy - netStarterDrain, 35, 100);
      if (wasExhausted && !hadInjury && nextRand() < injuryRisk) {
        p.injuredRounds = 1;
        p.starter = false;
        hadInjury = true;
        addNews(`🏥 Lesão muscular! ${p.name} jogou exausto e ficará fora da próxima rodada.`);
      }
    } else {
      // No banco, DM + Preparador Físico fazem a recuperação brilhar!
      p.energy = clamp(p.energy + 18 + medBonus + fitnessBonus + Math.max(0, trainRecovery), 45, 100);
    }

    // Evolução influenciada por CT Geral + CT do Setor + Técnico (teto normal: OVR 99)
    if (p.ovr < Math.min(GAME_CONFIG.MAX_PLAYER_OVR, p.pot) && p.age <= 25) {
      const sectorGrowth = (p.pos === "GOL" || p.pos === "DEF")
        ? ctDefGrowth
        : p.pos === "MEI"
          ? ctMidGrowth
          : ctAtkGrowth;
      const ageFactor = p.age <= 20 ? 1.35 : 1.0;
      const chance = (0.16 + ctGrowth + sectorGrowth + coachGrowth) * trainGrowthMult * ageFactor;
      if (nextRand() < chance) {
        p.ovr = Math.min(GAME_CONFIG.MAX_PLAYER_OVR, p.ovr + 1);
        p.value = Math.round((p.value * 1.12) / 10000) * 10000;
        adjustPlayerSalaryForOvr(p, false);
        addNews(`Evolução (${p.pos})! ${p.name} subiu para OVR ${p.ovr} (valor: ${formatMoney(p.value)} | salário: ${formatMoney(p.salary)}/rod.).`);
      }
    }
  });
  if (hadInjury) autoSelectLineup();

  // Avaliação de Solvência: Recuperação Judicial e Falência
  evaluateFinancialSolvency();

  const resText = outcome === "W" ? "Vitória" : outcome === "D" ? "Empate" : "Derrota";
  addNews(`${resText}: ${homeClub.name} ${pResult.homeGoals} x ${pResult.awayGoals} ${awayClub.name}.`);

  // Promoção a Estrelas do Clube e movimentação autônoma dos rivais
  checkPlayerStarPromotions();
  simulateAiAutonomousRound();

  // Prepara próxima rodada e verifica se há fase da Copa do Brasil / Libertadores / Mundial agendada
  state.marketingUsedThisRound = false;
  if (state.youthCooldown > 0) state.youthCooldown--;
  const completedRound = state.round;
  if (!state.bankrupt) {
    state.round++;
    if (state.round <= getTotalRounds()) {
      refreshMarket();
    } else {
      // Se venceu a Libertadores nesta temporada, desbloqueia o Mundial de Clubes antes de encerrar!
      if (state.libertadores && state.libertadores.championId === "player" && !state.worldCup) {
        state.worldCup = createClubWorldCup(getClubById("player"), state.seed, state.season || 1);
        addNews("🏆 MUNDIAL DE CLUBES! Como Campeão da Libertadores, você avançou ao Mundial no fim da temporada!");
        addWorldNews({
          title: `🏆 ${state.clubName} no Mundial de Clubes!`,
          desc: `Campeão da Libertadores encara a Semifinal intercontinental em busca da Final contra ${state.worldCup.euroChampion.name}!`,
          club: getClubById("player"),
          showAvatar: false
        });
      } else {
        state.finished = true;
      }
    }
    checkAndScheduleCupStage(completedRound);
    checkAndScheduleLibertadoresStage(completedRound);
  }

  saveState();
  sendProgressToCloud(true);
  openMatchModal({
    modalTitle: `Dia de Jogo — Rodada ${roundIdx + 1}`,
    homeClub,
    awayClub,
    homeGoals: pResult.homeGoals,
    awayGoals: pResult.awayGoals,
    isHome,
    dreEntry
  });
}

function evaluateFinancialSolvency() {
  if (state.cash <= GAME_CONFIG.BANKRUPTCY_IMMEDIATE_THRESHOLD) {
    state.bankrupt = true;
    state.finished = true;
    state.bankruptReason = `O caixa despencou para ${formatMoney(state.cash)} (abaixo do limite crítico de ${formatMoney(GAME_CONFIG.BANKRUPTCY_IMMEDIATE_THRESHOLD)}). A justiça decretou falência do clube.`;
    addNews(`🚨 FALÊNCIA DECRETADA! ${state.bankruptReason}`);
    return;
  }

  if (state.cash <= GAME_CONFIG.JUDICIAL_RECOVERY_THRESHOLD) {
    state.recoveryRounds = (state.recoveryRounds || 0) + 1;
    if (state.recoveryRounds >= GAME_CONFIG.MAX_RECOVERY_ROUNDS) {
      state.bankrupt = true;
      state.finished = true;
      state.bankruptReason = `O clube permaneceu ${GAME_CONFIG.MAX_RECOVERY_ROUNDS} rodadas seguidas em Recuperação Judicial sem recuperar o caixa acima de ${formatMoney(GAME_CONFIG.JUDICIAL_RECOVERY_THRESHOLD)}.`;
      addNews(`🚨 FALÊNCIA DECRETADA! ${state.bankruptReason}`);
      return;
    }
    const pc = getClubById("player");
    if (pc) pc.pts = Math.max(0, pc.pts - 3);
    state.morale = clamp(state.morale - 10, 15, 100);
    addNews("⚖️ RECUPERAÇÃO JUDICIAL (1/2): Punição de -3 pontos na Liga! Recupere o caixa acima de -R$ 500.000 na próxima rodada ou o clube falirá.");
  } else {
    if (state.recoveryRounds > 0) {
      state.recoveryRounds = 0;
      addNews("✅ Clube saiu da Recuperação Judicial! Finanças estabilizadas.");
    } else if (state.cash < -300000) {
      state.morale = clamp(state.morale - 6, 15, 100);
      addNews("ALERTA FINANCEIRO: Caixa no vermelho gera atraso de salários e queda de moral!");
    }
  }
}

// ===================== MOTOR DA COPA DO BRASIL =====================
function simulatePenalties() {
  let h = 0, a = 0;
  for (let i = 0; i < 5; i++) {
    if (nextRand() < 0.76) h++;
    if (nextRand() < 0.76) a++;
  }
  while (h === a) {
    const sh = nextRand() < 0.74;
    const sa = nextRand() < 0.74;
    if (sh) h++;
    if (sa) a++;
  }
  return { home: h, away: a };
}

function advanceCupWinners(stageIndex) {
  const matches = state.cup.rounds[stageIndex];
  const lastStageIdx = state.cup.rounds.length - 1;
  if (stageIndex < lastStageIdx) {
    const nextMatches = state.cup.rounds[stageIndex + 1];
    for (let i = 0; i < nextMatches.length; i++) {
      nextMatches[i].home = matches[i * 2].winner;
      nextMatches[i].away = matches[i * 2 + 1].winner;
    }
  } else {
    state.cup.championId = matches[0].winner;
  }
}

function checkAndScheduleCupStage(completedRound) {
  const schedule = getCupSchedule();
  const due = schedule.find(
    s => s.afterRound === completedRound && !state.cup.completedStages.includes(s.stageIndex)
  );
  if (!due) return;

  const matches = state.cup.rounds[due.stageIndex];
  const playerMatch = matches.find(m => m.home === "player" || m.away === "player");
  const lastStageIdx = state.cup.rounds.length - 1;

  if (playerMatch) {
    state.cup.pendingStage = due.stageIndex;
    addNews(`🇧🇷 Copa do Brasil: Chegou a hora da ${due.name}! Prêmio de ${formatMoney(due.prizeWin)} por avançar.`);
  } else {
    // Jogador já foi eliminado: simula a fase nos bastidores
    matches.forEach(m => {
      const hc = getClubById(m.home);
      const ac = getClubById(m.away);
      const res = simulateMatchResult(hc.ovr, ac.ovr, hc.style, ac.style);
      m.homeGoals = res.homeGoals;
      m.awayGoals = res.awayGoals;
      m.played = true;
      if (res.homeGoals === res.awayGoals) {
        m.penalties = simulatePenalties();
        m.winner = m.penalties.home > m.penalties.away ? m.home : m.away;
      } else {
        m.winner = res.homeGoals > res.awayGoals ? m.home : m.away;
      }
    });
    advanceCupWinners(due.stageIndex);
    state.cup.completedStages.push(due.stageIndex);
    if (due.stageIndex === lastStageIdx && state.cup.championId) {
      const champ = getClubById(state.cup.championId);
      addNews(`🇧🇷 Copa do Brasil encerrada! ${champ.name} conquistou o título.`);
    }
  }
}

function getPendingCupInfo() {
  if (!state.cup || state.cup.pendingStage === null || state.cup.pendingStage === undefined) return null;
  const stageIdx = state.cup.pendingStage;
  const schedule = getCupSchedule();
  const meta = schedule[stageIdx];
  const match = state.cup.rounds[stageIdx] && state.cup.rounds[stageIdx].find(m => m.home === "player" || m.away === "player");
  if (!meta || !match) return null;
  return { stageIdx, meta, match };
}

function playCupStage() {
  const pending = getPendingCupInfo();
  if (!pending) return;

  const check = validateLineup();
  if (!check.ok) {
    showToast(check.msg);
    switchTab("squad");
    return;
  }

  const { stageIdx, meta, match: playerMatch } = pending;
  const matches = state.cup.rounds[stageIdx];
  const isHome = playerMatch.home === "player";
  const opponent = getClubById(isHome ? playerMatch.away : playerMatch.home);
  applyCoachAutonomyBeforeMatch(opponent);

  const playerOvr = getTeamEffectiveOvr();
  const form = FORMATIONS_CATALOG[state.formation] || FORMATIONS_CATALOG["4-4-2"];
  const coach = getCurrentCoach();
  const ctDefBonus = INFRA_CATALOG.ct_defense.levels[(state.infra.ct_defense || 1) - 1].sectorBonus;
  const ctMidBonus = INFRA_CATALOG.ct_midfield.levels[(state.infra.ct_midfield || 1) - 1].sectorBonus;
  const ctAtkBonus = INFRA_CATALOG.ct_attack.levels[(state.infra.ct_attack || 1) - 1].sectorBonus;
  const playerExtra = {
    atk: form.atkBonus + coach.atkBonus + ctAtkBonus + ctMidBonus * 0.5,
    def: form.defBonus + coach.defBonus + ctDefBonus + ctMidBonus * 0.5
  };

  const pResult = isHome
    ? simulateMatchResult(playerOvr, opponent.ovr, state.tactic, opponent.style, playerExtra, { atk: 0, def: 0 })
    : simulateMatchResult(opponent.ovr, playerOvr, opponent.style, state.tactic, { atk: 0, def: 0 }, playerExtra);

  playerMatch.homeGoals = pResult.homeGoals;
  playerMatch.awayGoals = pResult.awayGoals;
  playerMatch.played = true;

  if (pResult.homeGoals === pResult.awayGoals) {
    playerMatch.penalties = simulatePenalties();
    playerMatch.winner = playerMatch.penalties.home > playerMatch.penalties.away ? playerMatch.home : playerMatch.away;
  } else {
    playerMatch.winner = pResult.homeGoals > pResult.awayGoals ? playerMatch.home : playerMatch.away;
  }

  // Simula os demais confrontos da mesma fase
  matches.forEach(m => {
    if (m === playerMatch) return;
    const hc = getClubById(m.home);
    const ac = getClubById(m.away);
    const res = simulateMatchResult(hc.ovr, ac.ovr, hc.style, ac.style);
    m.homeGoals = res.homeGoals;
    m.awayGoals = res.awayGoals;
    m.played = true;
    if (res.homeGoals === res.awayGoals) {
      m.penalties = simulatePenalties();
      m.winner = m.penalties.home > m.penalties.away ? m.home : m.away;
    } else {
      m.winner = res.homeGoals > res.awayGoals ? m.home : m.away;
    }
  });

  advanceCupWinners(stageIdx);
  state.cup.completedStages.push(stageIdx);
  state.cup.pendingStage = null;

  const playerWon = playerMatch.winner === "player";
  const cupSched = getCupSchedule();
  const lastStageIdx = state.cup.rounds.length - 1;
  if (playerWon) {
    if (stageIdx < lastStageIdx) {
      state.cup.playerStatus = cupSched[stageIdx + 1].name;
    } else {
      const lm = getCurrentLeagueMeta();
      state.cup.playerStatus = `🏆 Campeão da ${lm.cupName}`;
      recordTrophy(`🏆 ${lm.cupName} (T${state.season})`);
      addWorldNews({
        title: `🏆 ${state.clubName} Campeão da ${lm.cupName}!`,
        desc: `Título nacional conquistado com premiação de ${formatMoney(meta.prizeWin)}!`,
        club: getClubById("player"),
        showAvatar: false
      });
    }
  } else {
    state.cup.playerStatus = stageIdx === lastStageIdx ? "🥈 Vice-Campeão da Copa" : `Eliminado (${meta.name})`;
  }

  // Finanças da Copa (bilheteria se casa + premiação gorda - custo operacional de jogo)
  let ticketRevenue = 0;
  let attendance = 0;
  if (isHome) {
    const ticketEst = estimateTicketDemand(state.ticketPrice, opponent);
    ticketRevenue = Math.round(ticketEst.revenue * 1.15); // Copa tem apelo maior de público
    attendance = ticketEst.attendance;
  }
  const prizeRevenue = meta.prizeParticipation + (playerWon ? meta.prizeWin : 0);
  const matchOpCost = 25000;
  const operationalNet = ticketRevenue + prizeRevenue - matchOpCost;
  state.cash += operationalNet;

  const shortStage = stageIdx === lastStageIdx ? "Copa FIN" : `Copa F${stageIdx + 1}`;
  const dreEntry = {
    round: shortStage,
    ticketRevenue,
    attendance,
    memberRevenue: 0,
    sponsorAndPrizes: prizeRevenue,
    transferNet: 0,
    fixedCosts: matchOpCost,
    interestExpense: 0,
    netResult: operationalNet,
    operationalNet,
    endingCash: state.cash,
    isCup: true
  };
  state.dreHistory.push(dreEntry);

  // Moral, sócios e desgaste físico (dilema da Copa!)
  if (playerWon) {
    state.morale = clamp(state.morale + (stageIdx === lastStageIdx ? 12 : 6), 15, 100);
    state.members += stageIdx === lastStageIdx ? 320 : 120;
  } else {
    state.morale = clamp(state.morale - 5, 15, 100);
  }

  const medBonus = INFRA_CATALOG.medical.levels[(state.infra.medical || 1) - 1].recoveryBonus + getCtModulesRecoveryBonus();
  const fitnessBonus = state.staff.fitness ? 6 : 0;
  const cupDrain = Math.round((state.tactic === "offensive" ? 17 : state.tactic === "defensive" ? 11 : 14));
  const netCupDrain = Math.max(5, cupDrain - Math.round((medBonus + fitnessBonus) * 0.35));
  state.squad.forEach(p => {
    if (p.starter) {
      p.energy = clamp(p.energy - netCupDrain, 35, 100);
    } else {
      p.energy = clamp(p.energy + 10, 45, 100);
    }
  });

  const homeClub = getClubById(playerMatch.home);
  const awayClub = getClubById(playerMatch.away);
  const penStr = playerMatch.penalties ? ` (Pên: ${playerMatch.penalties.home}x${playerMatch.penalties.away})` : "";
  addNews(`🇧🇷 Copa (${meta.name}): ${homeClub.name} ${pResult.homeGoals}x${pResult.awayGoals}${penStr} ${awayClub.name} — ${playerWon ? `Avançou! +${formatMoney(prizeRevenue)}` : "Eliminado."}`);

  saveState();
  sendProgressToCloud(true);
  openMatchModal({
    modalTitle: `🇧🇷 Copa do Brasil — ${meta.name}`,
    homeClub,
    awayClub,
    homeGoals: pResult.homeGoals,
    awayGoals: pResult.awayGoals,
    penalties: playerMatch.penalties,
    isHome,
    dreEntry
  });
}

// ===================== MOTOR DA COPA LIBERTADORES (INTERNACIONAL) =====================
function advanceLibWinners(stageIndex) {
  const matches = state.libertadores.rounds[stageIndex];
  if (stageIndex < 2) {
    const nextMatches = state.libertadores.rounds[stageIndex + 1];
    for (let i = 0; i < nextMatches.length; i++) {
      nextMatches[i].home = matches[i * 2].winner;
      nextMatches[i].away = matches[i * 2 + 1].winner;
    }
  } else {
    state.libertadores.championId = matches[0].winner;
  }
}

function checkAndScheduleLibertadoresStage(completedRound) {
  if (!state.libertadores) return;
  const due = LIBERTADORES_SCHEDULE.find(
    s => s.afterRound === completedRound && !state.libertadores.completedStages.includes(s.stageIndex)
  );
  if (!due) return;

  const matches = state.libertadores.rounds[due.stageIndex];
  const playerMatch = matches.find(m => m.home === "player" || m.away === "player");

  if (playerMatch) {
    state.libertadores.pendingStage = due.stageIndex;
    addNews(`🌎 Libertadores: Chegou a ${due.name}! Prêmio de ${formatMoney(due.prizeWin)} por avançar.`);
  } else {
    matches.forEach(m => {
      const hc = getClubById(m.home);
      const ac = getClubById(m.away);
      const res = simulateMatchResult(hc.ovr, ac.ovr, hc.style, ac.style);
      m.homeGoals = res.homeGoals;
      m.awayGoals = res.awayGoals;
      m.played = true;
      if (res.homeGoals === res.awayGoals) {
        m.penalties = simulatePenalties();
        m.winner = m.penalties.home > m.penalties.away ? m.home : m.away;
      } else {
        m.winner = res.homeGoals > res.awayGoals ? m.home : m.away;
      }
    });
    advanceLibWinners(due.stageIndex);
    state.libertadores.completedStages.push(due.stageIndex);
    if (due.stageIndex === 2 && state.libertadores.championId) {
      const champ = getClubById(state.libertadores.championId);
      addNews(`🌎 Copa Libertadores encerrada! ${champ.name} conquistou a América.`);
    }
  }
}

function getPendingLibInfo() {
  if (!state.libertadores || state.libertadores.pendingStage === null || state.libertadores.pendingStage === undefined) return null;
  const stageIdx = state.libertadores.pendingStage;
  const meta = LIBERTADORES_SCHEDULE[stageIdx];
  const match = state.libertadores.rounds[stageIdx].find(m => m.home === "player" || m.away === "player");
  if (!meta || !match) return null;
  return { stageIdx, meta, match };
}

function playLibertadoresStage() {
  const pending = getPendingLibInfo();
  if (!pending) return;

  const check = validateLineup();
  if (!check.ok) {
    showToast(check.msg);
    switchTab("squad");
    return;
  }

  const { stageIdx, meta, match: playerMatch } = pending;
  const matches = state.libertadores.rounds[stageIdx];
  const isHome = playerMatch.home === "player";
  const opponent = getClubById(isHome ? playerMatch.away : playerMatch.home);
  applyCoachAutonomyBeforeMatch(opponent);

  const playerOvr = getTeamEffectiveOvr();
  const form = FORMATIONS_CATALOG[state.formation] || FORMATIONS_CATALOG["4-4-2"];
  const coach = getCurrentCoach();
  const ctDefBonus = INFRA_CATALOG.ct_defense.levels[(state.infra.ct_defense || 1) - 1].sectorBonus;
  const ctMidBonus = INFRA_CATALOG.ct_midfield.levels[(state.infra.ct_midfield || 1) - 1].sectorBonus;
  const ctAtkBonus = INFRA_CATALOG.ct_attack.levels[(state.infra.ct_attack || 1) - 1].sectorBonus;
  const startersNow = getStarters();
  const roleAtk = startersNow.filter(p => ["LAT", "MEI-A", "PON"].includes(getPlayerRole(p))).length * 0.22;
  const roleDef = startersNow.filter(p => ["ZAG", "VOL"].includes(getPlayerRole(p))).length * 0.22;
  const playerExtra = {
    atk: form.atkBonus + coach.atkBonus + ctAtkBonus + ctMidBonus * 0.5 + roleAtk,
    def: form.defBonus + coach.defBonus + ctDefBonus + ctMidBonus * 0.5 + roleDef
  };

  const pResult = isHome
    ? simulateMatchResult(playerOvr, opponent.ovr, state.tactic, opponent.style, playerExtra, { atk: 0, def: 0 })
    : simulateMatchResult(opponent.ovr, playerOvr, opponent.style, state.tactic, { atk: 0, def: 0 }, playerExtra);

  playerMatch.homeGoals = pResult.homeGoals;
  playerMatch.awayGoals = pResult.awayGoals;
  playerMatch.played = true;

  if (pResult.homeGoals === pResult.awayGoals) {
    playerMatch.penalties = simulatePenalties();
    playerMatch.winner = playerMatch.penalties.home > playerMatch.penalties.away ? playerMatch.home : playerMatch.away;
  } else {
    playerMatch.winner = pResult.homeGoals > pResult.awayGoals ? playerMatch.home : playerMatch.away;
  }

  matches.forEach(m => {
    if (m === playerMatch) return;
    const hc = getClubById(m.home);
    const ac = getClubById(m.away);
    const res = simulateMatchResult(hc.ovr, ac.ovr, hc.style, ac.style);
    m.homeGoals = res.homeGoals;
    m.awayGoals = res.awayGoals;
    m.played = true;
    if (res.homeGoals === res.awayGoals) {
      m.penalties = simulatePenalties();
      m.winner = m.penalties.home > m.penalties.away ? m.home : m.away;
    } else {
      m.winner = res.homeGoals > res.awayGoals ? m.home : m.away;
    }
  });

  advanceLibWinners(stageIdx);
  state.libertadores.completedStages.push(stageIdx);
  state.libertadores.pendingStage = null;

  const playerWon = playerMatch.winner === "player";
  if (playerWon) {
    if (stageIdx === 0) state.libertadores.playerStatus = "Semifinal da Libertadores";
    else if (stageIdx === 1) state.libertadores.playerStatus = "Final da Libertadores";
    else {
      const lm = getCurrentLeagueMeta();
      state.libertadores.playerStatus = `🌎 Campeão da ${lm.intlCupName}`;
      recordTrophy(`🌎 ${lm.intlCupName} (T${state.season})`);
    }
  } else {
    state.libertadores.playerStatus = stageIdx === 2 ? "🥈 Vice da Libertadores" : `Eliminado (${meta.name})`;
  }

  let ticketRevenue = 0;
  let attendance = 0;
  if (isHome) {
    const ticketEst = estimateTicketDemand(state.ticketPrice, opponent);
    ticketRevenue = Math.round(ticketEst.revenue * 1.35);
    attendance = ticketEst.attendance;
  }
  const prizeRevenue = meta.prizeParticipation + (playerWon ? meta.prizeWin : 0);
  const travelCost = 45000;
  const operationalNet = ticketRevenue + prizeRevenue - travelCost;
  state.cash += operationalNet;

  const shortStage = stageIdx === 0 ? "Lib QF" : stageIdx === 1 ? "Lib SF" : "Lib FIN";
  const dreEntry = {
    round: shortStage,
    ticketRevenue,
    attendance,
    memberRevenue: 0,
    sponsorAndPrizes: prizeRevenue,
    transferNet: 0,
    fixedCosts: travelCost,
    interestExpense: 0,
    netResult: operationalNet,
    operationalNet,
    endingCash: state.cash,
    isCup: true,
    isLib: true
  };
  state.dreHistory.push(dreEntry);

  if (playerWon) {
    state.morale = clamp(state.morale + (stageIdx === 2 ? 15 : 8), 15, 100);
    state.members += stageIdx === 2 ? 600 : 220;
  } else {
    state.morale = clamp(state.morale - 4, 15, 100);
  }

  const medBonus = INFRA_CATALOG.medical.levels[(state.infra.medical || 1) - 1].recoveryBonus + getCtModulesRecoveryBonus();
  const fitnessBonus = state.staff.fitness ? 6 : 0;
  const libDrain = Math.round((state.tactic === "offensive" ? 18 : state.tactic === "defensive" ? 12 : 15));
  const netLibDrain = Math.max(6, libDrain - Math.round((medBonus + fitnessBonus) * 0.35));
  state.squad.forEach(p => {
    if (p.starter) p.energy = clamp(p.energy - netLibDrain, 35, 100);
    else p.energy = clamp(p.energy + 10, 45, 100);
  });

  const homeClub = getClubById(playerMatch.home);
  const awayClub = getClubById(playerMatch.away);
  const penStr = playerMatch.penalties ? ` (Pên: ${playerMatch.penalties.home}x${playerMatch.penalties.away})` : "";
  addNews(`🌎 Libertadores (${meta.name}): ${homeClub.name} ${pResult.homeGoals}x${pResult.awayGoals}${penStr} ${awayClub.name} — ${playerWon ? `Classificado! +${formatMoney(prizeRevenue)}` : "Eliminado."}`);

  saveState();
  sendProgressToCloud(true);
  openMatchModal({
    modalTitle: `🌎 Copa Libertadores — ${meta.name}`,
    homeClub,
    awayClub,
    homeGoals: pResult.homeGoals,
    awayGoals: pResult.awayGoals,
    penalties: playerMatch.penalties,
    isHome,
    dreEntry
  });
}

// ===================== MOTOR DO MUNDIAL DE CLUBES (FIM DA TEMPORADA) =====================
function createClubWorldCup(playerClubObj, seedStr, seasonNum) {
  const rng = createRng(hashSeed(`${seedStr}_CWC_S${seasonNum}`));
  const semiPick = WORLD_CUP_SEMI_CLUBS[Math.floor(rng() * WORLD_CUP_SEMI_CLUBS.length)];
  const euroPick = WORLD_CUP_EURO_FINALISTS[Math.floor(rng() * WORLD_CUP_EURO_FINALISTS.length)];

  const semiClub = { ...semiPick, crest: generateRandomCrest(rng, semiPick.color), isPlayer: false };
  const euroClub = { ...euroPick, crest: generateRandomCrest(rng, euroPick.color), isPlayer: false };

  return {
    clubs: [semiClub, euroClub],
    semiOpponent: semiClub,
    euroChampion: euroClub,
    pendingStage: 0, // 0 = Semifinal Mundial, 1 = Grande Final Mundial
    rounds: [
      { name: "Semifinal Mundial", home: "player", away: semiClub.id, played: false, homeGoals: null, awayGoals: null, penalties: null, winner: null, prizeWin: 800000, prizePart: 300000 },
      { name: "Grande Final Mundial", home: null, away: euroClub.id, played: false, homeGoals: null, awayGoals: null, penalties: null, winner: null, prizeWin: 2500000, prizePart: 600000 }
    ],
    championId: null,
    playerStatus: "Semifinal Mundial"
  };
}

function getPendingWorldCupInfo() {
  if (!state.worldCup || state.worldCup.pendingStage === null || state.worldCup.pendingStage === undefined) return null;
  const stageIdx = state.worldCup.pendingStage;
  const match = state.worldCup.rounds[stageIdx];
  if (!match || match.played) return null;
  return { stageIdx, match };
}

function playWorldCupStage() {
  const pending = getPendingWorldCupInfo();
  if (!pending) return;

  const check = validateLineup();
  if (!check.ok) {
    showToast(check.msg);
    switchTab("squad");
    return;
  }

  const { stageIdx, match } = pending;
  const opponent = getClubById(match.away);
  applyCoachAutonomyBeforeMatch(opponent);

  const playerOvr = getTeamEffectiveOvr();
  const form = FORMATIONS_CATALOG[state.formation] || FORMATIONS_CATALOG["4-4-2"];
  const coach = getCurrentCoach();
  const ctDefBonus = INFRA_CATALOG.ct_defense.levels[(state.infra.ct_defense || 1) - 1].sectorBonus;
  const ctMidBonus = INFRA_CATALOG.ct_midfield.levels[(state.infra.ct_midfield || 1) - 1].sectorBonus;
  const ctAtkBonus = INFRA_CATALOG.ct_attack.levels[(state.infra.ct_attack || 1) - 1].sectorBonus;
  const scoutInfo = state.scoutedClubs && state.scoutedClubs[opponent.id];
  const scoutBonus = (scoutInfo && scoutInfo.recommendedTactic === state.tactic) ? 1.8 : 0;

  const playerExtra = {
    atk: form.atkBonus + coach.atkBonus + ctAtkBonus + ctMidBonus * 0.5 + scoutBonus,
    def: form.defBonus + coach.defBonus + ctDefBonus + ctMidBonus * 0.5 + scoutBonus
  };

  const pResult = simulateMatchResult(playerOvr, opponent.ovr, state.tactic, opponent.style, playerExtra, { atk: 0, def: 0 });
  match.homeGoals = pResult.homeGoals;
  match.awayGoals = pResult.awayGoals;
  match.played = true;

  if (pResult.homeGoals === pResult.awayGoals) {
    match.penalties = simulatePenalties();
    match.winner = match.penalties.home > match.penalties.away ? "player" : opponent.id;
  } else {
    match.winner = pResult.homeGoals > pResult.awayGoals ? "player" : opponent.id;
  }

  const playerWon = match.winner === "player";
  const prizeRevenue = match.prizePart + (playerWon ? match.prizeWin : 0);
  const travelCost = 60000;
  const operationalNet = prizeRevenue - travelCost;
  state.cash += operationalNet;

  const dreEntry = {
    round: stageIdx === 0 ? "Mundial SF" : "Mundial FIN",
    ticketRevenue: 0,
    attendance: 0,
    memberRevenue: 0,
    sponsorAndPrizes: prizeRevenue,
    transferNet: 0,
    fixedCosts: travelCost,
    interestExpense: 0,
    netResult: operationalNet,
    operationalNet,
    endingCash: state.cash,
    isCup: true,
    isWorldCup: true,
    isFifaWc: true
  };
  state.dreHistory.push(dreEntry);

  if (playerWon && stageIdx === 0) {
    state.worldCup.rounds[1].home = "player";
    state.worldCup.pendingStage = 1;
    state.worldCup.playerStatus = "Grande Final Mundial";
    state.members += 400;
    state.morale = clamp(state.morale + 8, 15, 100);
    addNews(`🏆 FINAL DO MUNDIAL! ${state.clubName} venceu ${opponent.name} e vai encarar ${state.worldCup.euroChampion.name} pelo título mundial!`);
  } else {
    state.worldCup.pendingStage = null;
    if (playerWon && stageIdx === 1) {
      state.worldCup.championId = "player";
      state.worldCup.playerStatus = "🏆 CAMPEÃO MUNDIAL!";
      recordTrophy(`🏆 Mundial de Clubes (T${state.season})`);
      state.members += 1200;
      state.morale = 100;
      addNews(`🏆 O MUNDO É SEU! ${state.clubName} derrotou ${opponent.name} e conquistou o MUNDIAL DE CLUBES (+${formatMoney(prizeRevenue)})!`);
      addWorldNews({
        title: `🏆 ${state.clubName} É CAMPEÃO MUNDIAL!`,
        desc: `Vitória histórica sobre ${opponent.name} na Final do Mundial de Clubes! +1.200 sócios e +${formatMoney(prizeRevenue)}!`,
        club: getClubById("player"),
        showAvatar: false
      });
    } else {
      state.worldCup.championId = state.worldCup.euroChampion.id;
      state.worldCup.playerStatus = stageIdx === 1 ? "🥈 Vice-Campeão Mundial" : "Eliminado (Semifinal Mundial)";
      addNews(`Mundial de Clubes: ${state.clubName} caiu diante de ${opponent.name}.`);
    }
    if (state.round > getTotalRounds()) {
      state.finished = true;
    }
  }

  const medBonus = INFRA_CATALOG.medical.levels[(state.infra.medical || 1) - 1].recoveryBonus + getCtModulesRecoveryBonus();
  const fitnessBonus = state.staff.fitness ? 6 : 0;
  const netDrain = Math.max(6, 15 - Math.round((medBonus + fitnessBonus) * 0.35));
  state.squad.forEach(p => {
    if (p.starter) p.energy = clamp(p.energy - netDrain, 35, 100);
    else p.energy = clamp(p.energy + 10, 45, 100);
  });

  saveState();
  sendProgressToCloud(true);
  openMatchModal({
    modalTitle: `🏆 Mundial de Clubes — ${match.name}`,
    homeClub: getClubById("player"),
    awayClub: opponent,
    homeGoals: pResult.homeGoals,
    awayGoals: pResult.awayGoals,
    penalties: match.penalties,
    isHome: false,
    dreEntry
  });
}

// ===================== TRANSIÇÃO DE TEMPORADA (MODO CARREIRA — 4 DIVISÕES VIVAS) =====================
function startNextCareerSeason() {
  if (state.mode !== "career" || state.bankrupt) return;

  const leagueMeta = getCurrentLeagueMeta();
  if (leagueMeta.isEuropean) {
    const pos = getPlayerPosition();
    const wonCup = state.cup && state.cup.championId === "player";
    const qualifyIntl = pos <= 2 || wonCup;
    if (pos === 1) recordTrophy(`🏆 ${leagueMeta.leagueTitle} (T${state.season})`);
    if (wonCup) recordTrophy(`🏆 ${leagueMeta.cupName} (T${state.season})`);

    const ranked = sortClubsStandings(state.clubs);
    ranked.forEach((c, idx) => {
      c.pts = 0; c.p = 0; c.w = 0; c.d = 0; c.l = 0; c.gf = 0; c.ga = 0;
      if (!c.isPlayer) {
        if (idx === 0) c.ovr = Math.min(89, (c.ovr || 80) + 1);
        else if (idx >= 6) c.ovr = Math.max(74, (c.ovr || 80) - 1);
        if (Array.isArray(c.roster)) c.roster.forEach(p => { p.goals = 0; });
      }
    });

    state.season++;
    state.round = 1;
    state.finished = false;
    state.recoveryRounds = 0;
    state.triggeredDilemmas = [];
    state.dreHistory = [];
    state.marketingUsedThisRound = false;
    state.youthCooldown = 0;
    if (state.morale > 78) state.morale = 78;
    state.boardGoals = [];
    processEndOfSeasonContractsAndLoans();

    state.squad.forEach(p => {
      p.age++;
      p.energy = 98;
      p.matchesPlayed = 0;
      p.goals = 0;
      p.injuredRounds = 0;
      if (p.age <= 24 && p.ovr < p.pot) {
        p.ovr = Math.min(p.pot, p.ovr + 1);
        p.value = Math.round((p.value * 1.1) / 10000) * 10000;
        adjustPlayerSalaryForOvr(p, false);
      } else if (p.age >= 32 && p.ovr > 55) {
        p.ovr--;
        p.salary = Math.max(8000, Math.round(((p.salary || 8000) * 0.92) / 500) * 500);
      }
    });

    state.schedule = generateSchedule(state.clubs.map(c => c.id));
    state.cup = createCupBracket(state.clubs.map(c => c.id), `${state.seed}_EU_S${state.season}`);
    const playerClub = state.clubs.find(c => c.id === "player");
    state.libertadores = qualifyIntl ? createLibertadoresBracket(playerClub, state.seed, state.season) : null;
    state.worldCup = null;
    state.fifaWorldCup = null;
    state.scoutedClubs = {};
    const openedFifaWc = state.season % 4 === 0;
    if (openedFifaWc) {
      createFifaWorldCup();
    }
    refreshMarket();
    addNews(`${leagueMeta.flag} Temporada ${state.season} iniciada na ${leagueMeta.leagueTitle}!`);
    if (qualifyIntl) addNews(`🏆 Classificado para a ${leagueMeta.intlCupName}!`);
    saveState();
    document.getElementById("end-modal").classList.add("hidden");
    switchTab(openedFifaWc ? "worldcup" : "dashboard");
    renderAll();
    return;
  }

  const pos = getPlayerPosition();
  const prevDivIdx = state.divisionIndex;
  const prevDiv = getCurrentDivision();
  let newDivIdx = prevDivIdx;
  let seasonSummaryNews = "";

  if (pos === 1) recordTrophy(`🏆 ${prevDiv.name} (T${state.season})`);
  if (state.cup && state.cup.championId === "player") recordTrophy(`🏆 Copa do Brasil (T${state.season})`);

  const divCatalog = getDivisionsCatalog();
  const clubsPerDiv = state.isFullBr2026 ? 20 : 8;
  const moveCount = state.isFullBr2026 ? 4 : 2;
  const libTopSlots = state.isFullBr2026 ? 4 : 2;

  if (pos <= prevDiv.promoteSlots && newDivIdx < divCatalog.length - 1) {
    newDivIdx++;
    const nextDiv = divCatalog[newDivIdx];
    state.cash += prevDiv.promotionPrize;
    state.members += 300;
    seasonSummaryNews = `🎉 ACESSO CONQUISTADO! Subiu para a ${nextDiv.name} (+${formatMoney(prevDiv.promotionPrize)} de prêmio e +300 sócios)!`;
  } else if (prevDiv.relegateSlots > 0 && pos > clubsPerDiv - prevDiv.relegateSlots && newDivIdx > 0) {
    newDivIdx--;
    const nextDiv = divCatalog[newDivIdx];
    state.members = Math.max(400, state.members - 180);
    seasonSummaryNews = `⬇️ Rebaixamento para a ${nextDiv.name}. Hora de reconstruir o elenco e voltar mais forte!`;
  } else {
    seasonSummaryNews = `📋 Permaneceu na ${prevDiv.name} para a Temporada ${state.season + 1}.`;
  }

  // Libertadores EXCLUSIVA da Série A: G4 (BR2026) / Top 2 (Carreira Rápida) ou Campeão da Copa do Brasil jogando a Série A
  const wonCup = state.cup && state.cup.championId === "player";
  const qualifyLib = (prevDivIdx === 3) && (pos <= libTopSlots || wonCup);

  // Acesso e Rebaixamento REAL entre todas as 4 divisões (D <-> C <-> B <-> A)
  const ranked = state.worldDivisions.map(div => sortClubsStandings(div.clubs));
  const nextClubsByDiv = ranked.map(list => [...list]);

  // Quem sobe ou vai bem no G4 evolui; quem cai perde força!
  for (let d = 0; d < 4; d++) {
    const len = ranked[d].length;
    ranked[d].forEach((c, idx) => {
      if (c.isPlayer) return;
      if (idx === 0) c.ovr = Math.min(84, (c.ovr || 65) + 2);
      else if (idx < moveCount) c.ovr = Math.min(83, (c.ovr || 65) + 1);
      else if (idx >= len - moveCount) c.ovr = Math.max(54, (c.ovr || 65) - 2);
    });
  }
  for (let d = 0; d < 3; d++) {
    const promoted = ranked[d].slice(0, moveCount);
    const relegated = ranked[d + 1].slice(-moveCount);

    const promIds = new Set(promoted.map(c => c.id));
    const relIds = new Set(relegated.map(c => c.id));

    nextClubsByDiv[d] = [...nextClubsByDiv[d].filter(c => !promIds.has(c.id)), ...relegated];
    nextClubsByDiv[d + 1] = [...nextClubsByDiv[d + 1].filter(c => !relIds.has(c.id)), ...promoted];
  }

  // Reseta estatísticas da tabela de todos os clubes e gera novos calendários
  state.worldDivisions = divCatalog.map((divMeta, dIdx) => {
    const clubs = nextClubsByDiv[dIdx].map(c => {
      c.pts = 0; c.p = 0; c.w = 0; c.d = 0; c.l = 0; c.gf = 0; c.ga = 0;
      if (Array.isArray(c.roster)) c.roster.forEach(p => { p.goals = 0; });
      return c;
    });
    return { id: divMeta.id, name: divMeta.name, clubs, schedule: generateSchedule(clubs.map(c => c.id)) };
  });

  // Localiza nova divisão do jogador
  const detectedDivIdx = state.worldDivisions.findIndex(d => d.clubs.some(c => c.id === "player"));
  newDivIdx = detectedDivIdx >= 0 ? detectedDivIdx : newDivIdx;

  state.season++;
  state.divisionIndex = newDivIdx;
  viewingDivIndex = newDivIdx;
  state.round = 1;
  state.finished = false;
  state.recoveryRounds = 0;
  state.triggeredDilemmas = [];
  state.dreHistory = [];
  state.marketingUsedThisRound = false;
  state.youthCooldown = 0;
  // Nova temporada renova a cobrança da torcida (evita carregar 100% infinito)
  if (state.morale > 78) state.morale = 78;
  state.boardGoals = [];
  processEndOfSeasonContractsAndLoans();

  // Pré-temporada do elenco: +1 ano, energia 98%, zera gols/lesões, jovens evoluem e salários acompanham o nível
  const wasPromoted = newDivIdx > prevDivIdx;
  state.squad.forEach(p => {
    p.age++;
    p.energy = 98;
    p.matchesPlayed = 0;
    p.goals = 0;
    p.injuredRounds = 0;
    if (p.age <= 24 && p.ovr < p.pot) {
      p.ovr = Math.min(p.pot, p.ovr + 1);
      p.value = Math.round((p.value * 1.1) / 10000) * 10000;
      adjustPlayerSalaryForOvr(p, false);
    } else if (p.age >= 32 && p.ovr > 55) {
      p.ovr--;
      p.salary = Math.max(8000, Math.round(((p.salary || 8000) * 0.92) / 500) * 500);
    }
    if (wasPromoted) {
      p.salary = Math.round(((p.salary || 8000) * 1.10) / 500) * 500;
    }
  });

  state.clubs = state.worldDivisions[newDivIdx].clubs;
  state.schedule = state.worldDivisions[newDivIdx].schedule;
  const playerClub = state.clubs.find(c => c.id === "player");
  const all32Ids = getAllWorldClubIds(state);
  state.cup = createCupBracket(all32Ids, `${state.seed}_S${state.season}`);
  state.libertadores = qualifyLib ? createLibertadoresBracket(playerClub, state.seed, state.season) : null;
  state.worldCup = null;
  state.fifaWorldCup = null;
  state.scoutedClubs = {};
  const openedFifaWc = state.season % 4 === 0;
  if (openedFifaWc) {
    createFifaWorldCup();
  }

  refreshMarket();
  addNews(seasonSummaryNews);
  if (wasPromoted) {
    addNews(`💼 Cláusula de Acesso: os salários do elenco foram reajustados em +10% pela subida de divisão.`);
  }
  if (qualifyLib) {
    addNews(`🌎 CLASSIFICADO PARA A COPA LIBERTADORES! Prepare o elenco para o desafio internacional!`);
  }

  saveState();
  document.getElementById("end-modal").classList.add("hidden");
  switchTab(openedFifaWc ? "worldcup" : "dashboard");
  renderAll();
  showToast(`Temporada ${state.season} iniciada — ${DIVISIONS_CATALOG[newDivIdx].name}!`);
}

function applyMatchToStandings(home, away, hg, ag) {
  home.p++; away.p++;
  home.gf += hg; home.ga += ag;
  away.gf += ag; away.ga += hg;
  if (hg > ag) {
    home.w++; home.pts += 3; away.l++;
  } else if (hg < ag) {
    away.w++; away.pts += 3; home.l++;
  } else {
    home.d++; away.d++; home.pts += 1; away.pts += 1;
  }
}

// ===================== MODAL DE DIA DE JOGO (ANIMAÇÃO RÁPIDA) =====================
function openMatchModal({ modalTitle, homeClub, awayClub, homeGoals, awayGoals, penalties = null, isHome, dreEntry }) {
  const modal = document.getElementById("match-modal");
  const title = document.getElementById("match-modal-title");
  const clock = document.getElementById("match-clock");
  const scoreboard = document.getElementById("match-scoreboard");
  const fill = document.getElementById("match-progress-fill");
  const eventsBox = document.getElementById("match-events");
  const dreSummary = document.getElementById("match-dre-summary");
  const btnSkip = document.getElementById("btn-skip-match");
  const btnClose = document.getElementById("btn-close-match");
  const liveBall = document.getElementById("live-ball");
  const goalFlash = document.getElementById("live-goal-flash");

  title.textContent = modalTitle || "Dia de Jogo";
  const stadiumBanner = document.getElementById("match-stadium-banner");
  if (stadiumBanner) {
    if (dreEntry && dreEntry.isFifaWc) {
      stadiumBanner.textContent = `🏟️ Sede Oficial FIFA • Copa do Mundo`;
    } else if (typeof getClubStadiumName === "function") {
      const stName = getClubStadiumName(homeClub, state);
      const stUf = (state.countryLeague || "BR") === "BR" && !dreEntry.isWorldCup && !dreEntry.isLib
        ? ` • ${getClubUf(homeClub, state)}`
        : "";
      stadiumBanner.textContent = `🏟️ Estádio: ${stName}${stUf}`;
    } else {
      stadiumBanner.textContent = "";
    }
  }
  clock.textContent = "00'";
  fill.style.width = "0%";
  eventsBox.innerHTML = "";
  dreSummary.classList.add("hidden");
  btnSkip.classList.remove("hidden");
  btnClose.classList.add("hidden");
  if (liveBall) { liveBall.style.left = "50%"; liveBall.style.top = "50%"; }
  if (goalFlash) goalFlash.classList.add("hidden");

  // Gera timeline de lances
  const timeline = [];
  for (let i = 0; i < homeGoals; i++) {
    timeline.push({
      min: randInt(4, 88),
      team: "home",
      goal: true,
      text: `⚽ GOL! ${pickScorerName(homeClub.isPlayer, homeClub)} marca para o ${homeClub.name}!`
    });
  }
  for (let i = 0; i < awayGoals; i++) {
    timeline.push({
      min: randInt(4, 88),
      team: "away",
      goal: true,
      text: `⚽ GOL! ${pickScorerName(awayClub.isPlayer, awayClub)} marca para o ${awayClub.name}!`
    });
  }
  const topBench = getBenchPlayers().sort((a, b) => b.ovr - a.ovr)[0];
  // Contabiliza 1 jogo disputado para os 11 titulares e para o reserva que entra no 2º tempo
  getStarters().forEach(p => { p.matchesPlayed = (p.matchesPlayed || 0) + 1; });
  if (topBench) topBench.matchesPlayed = (topBench.matchesPlayed || 0) + 1;

  timeline.push({ min: 15, goal: false, text: "📢 Partida movimentada! As duas equipes estudam o adversário." });
  timeline.push({ min: 45, goal: false, text: "⏱️ Fim do 1º tempo! Equipes descem para o vestiário." });
  if (topBench && !dreEntry.isFifaWc) {
    timeline.push({ min: 64, goal: false, text: `🔄 Substituição no ${state.clubName}: ${topBench.name} (OVR ${topBench.ovr}) entra descansado do banco!` });
  } else if (dreEntry.isFifaWc) {
    timeline.push({ min: 64, goal: false, text: `🔄 Substituições táticas nas Seleções! Ritmo intenso na Copa do Mundo!` });
  }
  timeline.push({ min: 76, goal: false, text: "🔥 Reta final de jogo! A torcida empurra das arquibancadas." });
  // Injeta 1 evento dinâmico aleatório no meio da partida!
  if (typeof MID_MATCH_RANDOM_EVENTS !== "undefined" && MID_MATCH_RANDOM_EVENTS.length > 0) {
    const randEv = MID_MATCH_RANDOM_EVENTS[Math.floor(Math.random() * MID_MATCH_RANDOM_EVENTS.length)];
    timeline.push({ min: randEv.min, goal: false, text: randEv.text });
  }
  timeline.sort((a, b) => a.min - b.min);
  // Se a autonomia do técnico estiver ligada, já roda titulares cansados (<65%) para a próxima partida
  if (state.coachAutonomy) {
    autoSelectLineup(state, true);
  }
  saveState(); // persiste gols contabilizados e eventual rodízio pós-jogo
  if (penalties) {
    const penWinner = penalties.home > penalties.away ? homeClub.name : awayClub.name;
    timeline.push({
      min: 90,
      goal: true,
      text: `🎯 PÊNALTIS! ${homeClub.name} ${penalties.home} x ${penalties.away} ${awayClub.name} — ${penWinner} vence a disputa!`
    });
  }

  let liveH = 0;
  let liveA = 0;
  let minute = 0;
  let eventIdx = 0;

  function renderScoreboard(h, a, showPen = false) {
    scoreboard.innerHTML = `
      <div class="team-side">
        <div class="team-avatar">${renderCrestSVG(homeClub.crest, homeClub.short, 60)}</div>
        <strong>${homeClub.name}</strong>
        <span>Mandante</span>
      </div>
      <div>
        <div class="score-numbers">${h} - ${a}</div>
        ${showPen && penalties ? `<div class="badge badge-warning" style="margin-top:4px;">Pênaltis: ${penalties.home} - ${penalties.away}</div>` : ""}
      </div>
      <div class="team-side">
        <div class="team-avatar">${renderCrestSVG(awayClub.crest, awayClub.short, 60)}</div>
        <strong>${awayClub.name}</strong>
        <span>Visitante</span>
      </div>
    `;
  }

  function finishSimulation() {
    clearInterval(matchTimer);
    while (eventIdx < timeline.length) {
      const ev = timeline[eventIdx++];
      if (ev.goal && ev.team) {
        if (ev.team === "home") liveH++; else liveA++;
      }
      const line = document.createElement("div");
      line.className = `match-event-line ${ev.goal ? "goal" : ""}`;
      line.textContent = `${ev.min}' — ${ev.text}`;
      eventsBox.appendChild(line);
    }
    clock.textContent = penalties ? "PÊNALTIS FIM" : "90' FIM";
    fill.style.width = "100%";
    renderScoreboard(homeGoals, awayGoals, true);
    eventsBox.scrollTop = eventsBox.scrollHeight;

    const opClass = dreEntry.operationalNet >= 0 ? "pos-val" : "neg-val";
    dreSummary.innerHTML = `
      <h3 style="margin-bottom:8px;">📑 Resumo Financeiro (${dreEntry.isCup ? dreEntry.round : `Rodada ${dreEntry.round}`})</h3>
      ${isHome ? `<div class="line-item"><span>🎟️ Bilheteria (${dreEntry.attendance.toLocaleString("pt-BR")} torcedores)</span><span class="pos-val">+ ${formatMoney(dreEntry.ticketRevenue)}</span></div>` : `<div class="line-item"><span>✈️ Jogo Fora de Casa (sem bilheteria)</span><span class="muted">R$ 0</span></div>`}
      ${!dreEntry.isCup ? `<div class="line-item"><span>👥 Sócio-Torcedor (${state.members.toLocaleString("pt-BR")} sócios)</span><span class="pos-val">+ ${formatMoney(dreEntry.memberRevenue)}</span></div>` : ""}
      <div class="line-item"><span>${dreEntry.isFifaWc ? "🌍 Premiação da Copa do Mundo (FIFA)" : dreEntry.isWorldCup ? "🏆 Premiação do Mundial de Clubes" : dreEntry.isLib ? "🌎 Premiação da Libertadores" : dreEntry.isCup ? "🏆 Premiação da Copa do Brasil" : "🤝 Patrocínio + Cota de TV"}</span><span class="pos-val">+ ${formatMoney(dreEntry.sponsorAndPrizes)}</span></div>
      <div class="line-item"><span>💸 ${dreEntry.isCup ? "Custos Operacionais da Partida" : "Folha Salarial + Manutenção"}</span><span class="neg-val">- ${formatMoney(dreEntry.fixedCosts)}</span></div>
      ${dreEntry.interestExpense > 0 ? `<div class="line-item"><span>🏦 Juros de Empréstimo (8%)</span><span class="neg-val">- ${formatMoney(dreEntry.interestExpense)}</span></div>` : ""}
      <div class="line-item total"><span>Resultado Operacional</span><span class="${opClass}">${dreEntry.operationalNet >= 0 ? "+" : ""}${formatMoney(dreEntry.operationalNet)}</span></div>
    `;
    dreSummary.classList.remove("hidden");
    btnSkip.classList.add("hidden");
    btnClose.classList.remove("hidden");
  }

  renderScoreboard(0, 0, false);
  modal.classList.remove("hidden");

  btnSkip.onclick = finishSimulation;
  btnClose.onclick = () => {
    modal.classList.add("hidden");
    renderAll();
    if (!dreEntry.isCup) checkPostRoundEvents();
  };

  clearInterval(matchTimer);
  // Renderiza as formações reais dos 22 jogadores (11x11) no campinho 2D!
  const pitchEl = document.getElementById("live-pitch");
  const htBox = document.getElementById("halftime-decision-box");
  if (htBox) { htBox.classList.add("hidden"); htBox.innerHTML = ""; }
  const homeForm = homeClub && homeClub.isPlayer ? (state.formation || "4-4-2") : "4-4-2";
  const awayForm = awayClub && awayClub.isPlayer ? (state.formation || "4-4-2") : "4-3-3";
  const liveDots = (typeof renderLivePitch22Players === "function")
    ? renderLivePitch22Players(pitchEl, homeClub, awayClub, homeForm, awayForm)
    : null;
  let halftimeTriggered = false;
  const wantHalftime = Boolean(state.debugForceHalftime || (!dreEntry.isFifaWc && Math.random() < 0.25));
  if (state.debugForceHalftime) state.debugForceHalftime = false;

  const runMatchTick = () => {
    minute += 6;
    if (minute >= 90) {
      finishSimulation();
      return;
    }
    clock.textContent = `${minute}'`;
    fill.style.width = `${Math.round((minute / 90) * 100)}%`;

    let scoredThisTick = null;
    while (eventIdx < timeline.length && timeline[eventIdx].min <= minute) {
      const ev = timeline[eventIdx++];
      if (ev.goal && ev.team) {
        if (ev.team === "home") liveH++; else liveA++;
        scoredThisTick = ev.team;
        renderScoreboard(liveH, liveA, false);
      }
      const line = document.createElement("div");
      line.className = `match-event-line ${ev.goal ? "goal" : ""}`;
      line.textContent = `${ev.min}' — ${ev.text}`;
      eventsBox.appendChild(line);
      eventsBox.scrollTop = eventsBox.scrollHeight;
    }

    // Movimento animado 11x11 + bola passando entre jogadores!
    if (liveBall) {
      if (scoredThisTick) {
        if (typeof animateLivePitchStep === "function" && liveDots) {
          animateLivePitchStep(liveDots, liveBall, scoredThisTick, true);
        } else {
          liveBall.style.left = scoredThisTick === "home" ? "93%" : "7%";
          liveBall.style.top = "50%";
        }
        if (goalFlash) {
          goalFlash.textContent = scoredThisTick === "home"
            ? `⚽ GOOOOL! ${homeClub.short}`
            : `⚽ GOOOOL! ${awayClub.short}`;
          goalFlash.classList.remove("hidden");
          setTimeout(() => goalFlash.classList.add("hidden"), 480);
        }
      } else if (typeof animateLivePitchStep === "function" && liveDots) {
        animateLivePitchStep(liveDots, liveBall, Math.random() < 0.5 ? "home" : "away", false);
      } else {
        const bx = 16 + Math.floor(Math.random() * 68);
        const by = 22 + Math.floor(Math.random() * 56);
        liveBall.style.left = `${bx}%`;
        liveBall.style.top = `${by}%`;
      }
    }

    // Decisão tática interativa no Intervalo (48')!
    if (wantHalftime && !halftimeTriggered && minute >= 45 && htBox) {
      halftimeTriggered = true;
      clearInterval(matchTimer);
      htBox.classList.remove("hidden");
      htBox.innerHTML = `
        <strong style="display:block;margin-bottom:6px;">⚡ Intervalo (45') — Decisão do Treinador no Vestiário!</strong>
        <p class="muted" style="font-size:0.8rem;margin-bottom:8px;">Escolha a orientação para o 2º tempo:</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="btn-ht-press">🔥 Pressionar (+ataque, -3% energia)</button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-ht-def">🛡️ Fechar a Casinha (+solidez)</button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-ht-mot">🗣️ Discurso Motivacional (+2% moral)</button>
        </div>
      `;
      const resumeWithChoice = (msg, fx) => {
        if (fx) fx();
        htBox.classList.add("hidden");
        const line = document.createElement("div");
        line.className = "match-event-line";
        line.textContent = `46' — ${msg}`;
        eventsBox.appendChild(line);
        eventsBox.scrollTop = eventsBox.scrollHeight;
        matchTimer = setInterval(runMatchTick, 180);
      };
      document.getElementById("btn-ht-press").onclick = () => resumeWithChoice(
        "🔥 Time volta pressionando no campo de ataque!",
        () => { getStarters().forEach(p => { p.energy = clamp(p.energy - 3, 35, 100); }); }
      );
      document.getElementById("btn-ht-def").onclick = () => resumeWithChoice(
        "🛡️ Linhas compactadas! Defesa fecha todos os espaços no 2º tempo."
      );
      document.getElementById("btn-ht-mot").onclick = () => resumeWithChoice(
        "🗣️ Discurso inflamado no vestiário anima o elenco (+2% moral)!",
        () => { state.morale = clamp(state.morale + 2, 15, 100); }
      );
    }
  };

  matchTimer = setInterval(runMatchTick, 180);
}

// ===================== DILEMAS & FIM DE TEMPORADA =====================
function checkPostRoundEvents() {
  if (state.finished) {
    evaluateSeasonBoardGoals(false);
    runSeasonAwardsGala(false);
    openEndSeasonModal();
    return;
  }

  if (DILEMMA_ROUNDS.includes(state.round)) {
    const roundTag = `S${state.season || 1}_R${state.round}`;
    if (!state.triggeredDilemmas.includes(roundTag)) {
      const available = MANAGEMENT_DILEMMAS.filter(d => !state.triggeredDilemmas.includes(d.id));
      const pool = available.length > 0 ? available : MANAGEMENT_DILEMMAS;
      const pickRng = createRng(hashSeed(`${state.seed}_${roundTag}_DILEMMA`));
      const dilemma = pool[Math.floor(pickRng() * pool.length)];
      if (dilemma) {
        state.triggeredDilemmas.push(roundTag, dilemma.id);
        saveState();
        const modal = document.getElementById("event-modal");
        document.getElementById("event-modal-title").textContent = dilemma.title;
        document.getElementById("event-modal-desc").textContent = dilemma.desc;
        const choicesEl = document.getElementById("event-modal-choices");
        choicesEl.innerHTML = "";
        dilemma.choices.forEach(ch => {
          const btn = document.createElement("button");
          btn.className = "event-choice-btn";
          btn.innerHTML = `<strong>${ch.label}</strong><small>${ch.sub}</small>`;
          btn.onclick = () => {
            const msg = ch.effect(state);
            addNews(msg);
            showToast(msg);
            saveState();
            modal.classList.add("hidden");
            renderAll();
          };
          choicesEl.appendChild(btn);
        });
        modal.classList.remove("hidden");
        return;
      }
    }
  }

  if (state.pendingPressOutcome) {
    const pType = state.pendingPressOutcome;
    state.pendingPressOutcome = null;
    saveState();
    openPressConference(pType);
  }
}

function ensureBoardGoals() {
  if (!state) return [];
  if (!Array.isArray(state.boardGoals) || state.boardGoals.length === 0) {
    if (typeof generateSeasonBoardGoals === "function") {
      state.boardGoals = generateSeasonBoardGoals(state);
    }
  }
  return state.boardGoals || [];
}

function renderBoardGoals() {
  const listEl = document.getElementById("board-goals-list");
  const trustEl = document.getElementById("board-trust-badge");
  if (!listEl) return;
  const goals = ensureBoardGoals();
  const trust = clamp(typeof state.boardTrust === "number" ? state.boardTrust : 75, 0, 100);
  if (trustEl) {
    trustEl.textContent = `Confiança da Diretoria: ${trust}%`;
    trustEl.className = `badge ${trust >= 70 ? "badge-success" : trust >= 45 ? "badge-warning" : "badge-danger"}`;
  }
  const rank = getPlayerPosition();
  listEl.innerHTML = goals.map(g => {
    const st = typeof checkBoardGoalStatus === "function"
      ? checkBoardGoalStatus(g, state, rank)
      : { met: false, progressText: "" };
    return `
      <div class="offer-card ${st.met ? "active" : ""}" style="flex-direction:column;align-items:stretch;gap:4px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <strong style="font-size:0.86rem;">${g.icon} ${g.title}</strong>
          <span class="badge ${st.met ? "badge-success" : "badge-neutral"}">${st.met ? "✅ Cumprindo" : "⏳ Em aberto"}</span>
        </div>
        <div class="muted" style="font-size:0.78rem;">${st.progressText}</div>
        <div style="font-size:0.76rem;color:#93c5fd;">Bônus: <strong>+${formatMoney(g.reward)}</strong> &bull; +${g.trustGain}% Confiança</div>
      </div>
    `;
  }).join("");
}

function evaluateSeasonBoardGoals(forced = false) {
  if (!state) return;
  if (!forced && state.boardGoalsEvaluatedSeason === state.season) return;
  const goals = ensureBoardGoals();
  const rank = getPlayerPosition();
  let metCount = 0;
  let totalBonus = 0;
  let trustDelta = 0;
  goals.forEach(g => {
    const st = typeof checkBoardGoalStatus === "function" ? checkBoardGoalStatus(g, state, rank) : { met: false };
    if (st.met) {
      metCount++;
      totalBonus += g.reward;
      trustDelta += g.trustGain;
    } else {
      trustDelta -= 7;
    }
  });
  state.boardTrust = clamp((state.boardTrust ?? 75) + trustDelta, 10, 100);
  if (totalBonus > 0) state.cash += totalBonus;
  state.boardGoalsEvaluatedSeason = state.season;
  addNews(`🎯 AVALIAÇÃO DO CONSELHO (T${state.season}): ${metCount}/${goals.length} metas cumpridas! Bônus: ${formatMoney(totalBonus)} • Confiança da Diretoria: ${state.boardTrust}%.`);
  if (forced) {
    showToast(`🎯 Conselho avaliou: ${metCount}/${goals.length} metas cumpridas (+${formatMoney(totalBonus)})!`);
  }
}

function openPressConference(scenarioType = "any") {
  if (typeof PRESS_CONFERENCE_SCENARIOS === "undefined") return;
  const sc = PRESS_CONFERENCE_SCENARIOS.find(s => s.trigger === scenarioType) || PRESS_CONFERENCE_SCENARIOS[2];
  const modal = document.getElementById("press-modal");
  const titleEl = document.getElementById("press-title");
  const bodyEl = document.getElementById("press-body");
  if (!modal || !bodyEl) return;
  if (titleEl) titleEl.textContent = sc.title;
  bodyEl.innerHTML = `
    <p style="font-size:0.9rem;margin-bottom:12px;">${sc.question}</p>
    <div style="display:flex;flex-direction:column;gap:8px;">
      ${sc.options.map((opt, idx) => `
        <button type="button" class="event-choice-btn" onclick="choosePressOption('${sc.id}', ${idx})">
          <strong>${opt.label}</strong>
          <small>${opt.effectDesc}</small>
        </button>
      `).join("")}
    </div>
  `;
  modal.classList.remove("hidden");
}

function choosePressOption(scenarioId, optIdx) {
  if (typeof PRESS_CONFERENCE_SCENARIOS === "undefined") return;
  const sc = PRESS_CONFERENCE_SCENARIOS.find(s => s.id === scenarioId);
  if (!sc || !sc.options[optIdx]) return;
  const opt = sc.options[optIdx];
  state.teamMorale = clamp((state.teamMorale ?? 75) + (opt.teamMorale || 0), 10, 100);
  state.morale = clamp((state.morale ?? 70) + (opt.fanMorale || 0), 15, 100);
  state.ultrasPressure = clamp((state.ultrasPressure ?? 30) + (opt.ultras || 0), 0, 100);
  if (opt.members) state.members = Math.max(300, (state.members || 0) + opt.members);
  if (opt.boostYouth && Array.isArray(state.squad)) {
    const cap = typeof getMaxOvrCap === "function" ? getMaxOvrCap() : 99;
    const candidates = state.squad.filter(p => p.ovr < cap).slice(0, 2);
    candidates.forEach(p => { p.ovr = Math.min(cap, p.ovr + 1); });
  }
  addNews(`🎙️ Coletiva de Imprensa: "${opt.label}" (${opt.effectDesc}).`);
  showToast(`🎙️ Declaração repercutiu! ${opt.effectDesc}`);
  const modal = document.getElementById("press-modal");
  if (modal) modal.classList.add("hidden");
  saveState();
  renderAll();
}

function calculateFinalScore() {
  const pos = getPlayerPosition();
  // 1. Esportivo (0 - 300) + bônus Copa do Brasil
  const posTable = [280, 240, 205, 170, 135, 100, 70, 40];
  let cupBonus = 0;
  if (state.cup) {
    if (state.cup.championId === "player") cupBonus = 45;
    else if (state.cup.playerStatus && state.cup.playerStatus.includes("Vice")) cupBonus = 25;
    else if (state.cup.playerStatus && state.cup.playerStatus.includes("Semifinal")) cupBonus = 12;
  }
  const sportScore = Math.min(300, (posTable[pos - 1] || 40) + cupBonus);

  // 2. Saúde Financeira (0 - 300): Caixa líquido (caixa - dívida)
  const netCash = state.cash - state.debt;
  let financeScore = 0;
  if (state.bankrupt) {
    financeScore = 0;
  } else if (netCash >= 2500000) financeScore = 300;
  else if (netCash <= -500000) financeScore = 0;
  else financeScore = Math.round(((netCash + 500000) / 3000000) * 300);
  if (!state.bankrupt && state.debt > 0) financeScore = Math.max(0, financeScore - 35);

  // 3. Patrimônio (0 - 200): Elenco + Infraestrutura
  const totalAssets = getSquadAssetValue() + getInfraAssetValue();
  const assetScore = clamp(Math.round(((totalAssets - 3000000) / 3500000) * 200), 20, 200);

  // 4. Torcida & Marca (0 - 200): Sócios + Moral (meta dinâmica por divisão/temporada)
  const membersGoal = getMembersGoal();
  const memberPart = clamp(Math.round((state.members / membersGoal) * 120), 10, 120);
  const moralePart = clamp(Math.round((state.morale / 100) * 80), 10, 80);
  const brandScore = memberPart + moralePart;

  const total = state.bankrupt
    ? Math.min(350, Math.round((sportScore + assetScore + brandScore) * 0.5))
    : sportScore + financeScore + assetScore + brandScore;

  let profile = "Gestor em Formação";
  let profileDesc = "Concluiu a temporada com aprendizados importantes sobre equilíbrio entre risco e caixa.";
  if (state.bankrupt) {
    profile = "🚨 Falência / Intervenção Judicial";
    profileDesc = "Os custos fixos e/ou dívidas superaram a geração de receita. Lição empreendedora: controle o fluxo de caixa antes de expandir!";
  } else if (total >= 820 && pos <= 2) {
    profile = "🏆 Magnata Campeão";
    profileDesc = "Domínio completo: resultados em campo, caixa saudável, patrimônio alto e torcida fiel!";
  } else if (financeScore >= 230 && assetScore >= 140) {
    profile = "💼 CEO Sustentável";
    profileDesc = "Excelente disciplina financeira e construção de patrimônio de longo prazo.";
  } else if (pos <= 2 && financeScore < 140) {
    profile = "🔥 All-in Esportivo";
    profileDesc = "Brilhou dentro de campo, mas assumiu alto risco financeiro para chegar lá.";
  } else if (brandScore >= 160) {
    profile = "📣 Mestre do Marketing";
    profileDesc = "Transformou a torcida e os sócios no grande motor de receita recorrente do clube.";
  }

  return {
    pos,
    netCash,
    totalAssets,
    sportScore,
    financeScore,
    assetScore,
    brandScore,
    total,
    profile,
    profileDesc
  };
}

function openEndSeasonModal() {
  const modal = document.getElementById("end-modal");
  const score = calculateFinalScore();
  const playerClub = getClubById("player");

  document.getElementById("end-title").textContent = state.bankrupt
    ? `🚨 ${state.clubName} — Falência Decretada (Rodada ${state.round})`
    : `${state.clubName} — Fim da Temporada`;
  document.getElementById("end-total-score").textContent = `${score.total} / 1000`;

  const latestAward = (state.seasonAwardsHistory || []).find(a => a.season === state.season);
  const awardsBannerHtml = latestAward ? `
    <div class="offer-card active" style="flex-direction:column;align-items:stretch;gap:6px;margin-bottom:14px;">
      <strong style="font-size:0.9rem;">🏆 Gala da Temporada ${latestAward.season} — Bola de Ouro</strong>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;font-size:0.8rem;">
        <div>🥇 <strong>Bola de Ouro:</strong> ${latestAward.mvp.name} (${latestAward.mvp.clubName} • OVR ${latestAward.mvp.ovr})</div>
        <div>🌟 <strong>Revelação Sub-21:</strong> ${latestAward.youth.name} (${latestAward.youth.clubName} • ${latestAward.youth.age}a)</div>
        <div>👔 <strong>Melhor Técnico:</strong> ${latestAward.coach.name}</div>
      </div>
    </div>
  ` : "";

  const body = document.getElementById("end-modal-body");
  body.innerHTML = `
    ${awardsBannerHtml}
    ${state.bankrupt ? `
      <div class="bankrupt-banner">
        <strong>🚨 INTERVENÇÃO JUDICIAL:</strong> ${state.bankruptReason}
      </div>
    ` : ""}
    <div class="profile-banner">
      <div style="font-size:1.15rem;font-weight:800;margin-bottom:4px;">Perfil de Gestão: ${score.profile}</div>
      <div class="muted">${score.profileDesc}</div>
    </div>

    <div class="score-breakdown">
      <div class="score-card"><span>⚽ Esportivo (${score.pos}º lugar)</span><strong>${score.sportScore} / 300</strong></div>
      <div class="score-card"><span>💰 Saúde Financeira</span><strong>${score.financeScore} / 300</strong></div>
      <div class="score-card"><span>🏗️ Patrimônio</span><strong>${score.assetScore} / 200</strong></div>
      <div class="score-card"><span>📣 Torcida &amp; Marca</span><strong>${score.brandScore} / 200</strong></div>
    </div>

    <div class="grid-2">
      <div class="card" style="background:var(--surface-2);">
        <h3 style="margin-bottom:10px;">Resumo da Campanha</h3>
        <div class="line-item"><span>Gestor / Dupla</span><strong>${state.managerName}</strong></div>
        <div class="line-item"><span>Código da Turma</span><strong>${state.seed}</strong></div>
        <div class="line-item"><span>Campanha na Liga</span><strong>${playerClub.pts} pts (${playerClub.w}V ${playerClub.d}E ${playerClub.l}D)</strong></div>
        <div class="line-item"><span>Copa do Brasil</span><strong>${state.cup ? state.cup.playerStatus : "—"}</strong></div>
        <div class="line-item"><span>Gols (GP / GC)</span><strong>${playerClub.gf} / ${playerClub.ga} (SG ${playerClub.gf - playerClub.ga})</strong></div>
        ${(() => {
          const ts = getTopScorer();
          return ts ? `<div class="line-item"><span>⚽ Artilheiro do Clube</span><strong>${ts.name} (${ts.goals} gols)</strong></div>` : "";
        })()}
      </div>

      <div class="card" style="background:var(--surface-2);">
        <h3 style="margin-bottom:10px;">Balanço Patrimonial Final</h3>
        <div class="line-item"><span>Caixa Final</span><strong>${formatMoney(state.cash)}</strong></div>
        <div class="line-item"><span>Dívidas Pendentes</span><strong class="${state.debt > 0 ? "neg-val" : "pos-val"}">${formatMoney(state.debt)}</strong></div>
        <div class="line-item"><span>Patrimônio (Elenco + Infra)</span><strong>${formatMoney(score.totalAssets)}</strong></div>
        <div class="line-item"><span>Sócios-Torcedores / Moral</span><strong>${state.members.toLocaleString("pt-BR")} | ${state.morale}%</strong></div>
      </div>
    </div>

    <div class="card mt-16" style="background:var(--surface-2);">
      <h3 style="margin-bottom:8px;">📈 Curva de Caixa na Temporada</h3>
      ${buildCashChartSVG(140)}
    </div>
  `;

  document.getElementById("btn-copy-report").onclick = () => {
    const text = [
      `=== CLUBE GESTOR FC — RELATÓRIO FINAL ===`,
      `Turma/Código: ${state.seed}`,
      `Gestor(es): ${state.managerName}`,
      `Clube: ${state.clubName}`,
      `Score Empreendedor: ${score.total}/1000 (${score.profile})`,
      `- Esportivo: ${score.sportScore}/300 (${score.pos}º na Liga, ${playerClub.pts} pts | Copa: ${state.cup ? state.cup.playerStatus : "—"})`,
      `- Saúde Financeira: ${score.financeScore}/300 (Caixa: ${formatMoney(state.cash)} | Dívida: ${formatMoney(state.debt)})`,
      `- Patrimônio: ${score.assetScore}/200 (${formatMoney(score.totalAssets)})`,
      `- Torcida & Marca: ${score.brandScore}/200 (${state.members} sócios | Moral ${state.morale}%)`
    ].join("\n");

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast("Resumo copiado! Cole para o professor."));
    } else {
      prompt("Copie o resumo abaixo:", text);
    }
  };

  const btnNextSeason = document.getElementById("btn-next-season");
  if (state.mode === "career" && !state.bankrupt) {
    const divNow = getCurrentDivision();
    const posNow = score.pos;
    let nextLabel = `🚀 Ir para Temporada ${state.season + 1} (${divNow.name}) ➔`;
    if (posNow <= divNow.promoteSlots && state.divisionIndex < DIVISIONS_CATALOG.length - 1) {
      const upDiv = DIVISIONS_CATALOG[state.divisionIndex + 1];
      nextLabel = `🎉 Subir para ${upDiv.name} (Temp. ${state.season + 1}) ➔`;
    } else if (divNow.relegateSlots > 0 && posNow > 8 - divNow.relegateSlots && state.divisionIndex > 0) {
      const downDiv = DIVISIONS_CATALOG[state.divisionIndex - 1];
      nextLabel = `⬇️ Jogar ${downDiv.name} (Temp. ${state.season + 1}) ➔`;
    }
    btnNextSeason.textContent = nextLabel;
    btnNextSeason.classList.remove("hidden");
    btnNextSeason.onclick = startNextCareerSeason;
  } else {
    btnNextSeason.classList.add("hidden");
  }

  document.getElementById("btn-new-season").onclick = () => {
    modal.classList.add("hidden");
    resetToSetup();
  };

  modal.classList.remove("hidden");
}

// ===================== RENDERIZAÇÃO DA UI =====================
function renderAll() {
  if (!state) return;
  document.documentElement.style.setProperty("--club-color", state.clubColor);

  renderTopbar();
  renderAlerts();
  renderWorldCupTab();
  renderDashboard();
  renderSquad();
  renderStaff();
  renderMarketAndYouth();
  renderFinances();
  renderInfraAndMarketing();
  renderLeague();
  renderStats();
}

function renderTopbar() {
  document.getElementById("club-crest").innerHTML = renderCrestSVG(state.clubCrest, getInitials(state.clubName), 50);
  document.getElementById("hud-club-name").textContent = state.clubName;
  const divNow = getCurrentDivision();
  const leagueMeta = getCurrentLeagueMeta();
  const hudDiv = document.getElementById("hud-division");
  if (hudDiv) {
    hudDiv.textContent = leagueMeta.isEuropean
      ? `${leagueMeta.shortLabel} • T${state.season}`
      : divNow ? `${divNow.name} • T${state.season}` : "Desafio";
  }
  document.getElementById("hud-seed").textContent = state.seed;
  document.getElementById("hud-manager").textContent = state.managerName;
  document.getElementById("hud-round").textContent = Math.min(state.round, getTotalRounds());
  document.getElementById("hud-total-rounds").textContent = getTotalRounds();

  const cashEl = document.getElementById("hud-cash");
  const cashBox = document.getElementById("kpi-cash-box");
  cashEl.textContent = formatMoney(state.cash);
  cashBox.classList.toggle("danger", state.cash < 0);

  document.getElementById("hud-position").textContent = `${getPlayerPosition()}º`;
  document.getElementById("hud-ovr").textContent = getTeamEffectiveOvr().toFixed(1);
  const hudMoraleEl = document.getElementById("hud-morale");
  if (hudMoraleEl) {
    hudMoraleEl.textContent = `${state.morale}%`;
    hudMoraleEl.style.color = state.morale >= 65 ? "#4ade80" : state.morale >= 45 ? "#fbbf24" : "#f87171";
  }
  const teamMoraleVal = typeof state.teamMorale === "number" ? state.teamMorale : 76;
  const hudTeamMoraleEl = document.getElementById("hud-team-morale");
  if (hudTeamMoraleEl) {
    hudTeamMoraleEl.textContent = `${teamMoraleVal}%`;
    hudTeamMoraleEl.style.color = teamMoraleVal >= 65 ? "#4ade80" : teamMoraleVal >= 45 ? "#fbbf24" : "#f87171";
  }
  const ultrasVal = typeof state.ultrasPressure === "number" ? state.ultrasPressure : 30;
  const hudUltrasEl = document.getElementById("hud-ultras");
  const kpiUltrasBox = document.getElementById("kpi-ultras-box");
  if (hudUltrasEl) {
    hudUltrasEl.textContent = `${ultrasVal}%`;
    hudUltrasEl.style.color = ultrasVal >= 75 ? "#f87171" : ultrasVal >= 50 ? "#fbbf24" : "#4ade80";
  }
  if (kpiUltrasBox) {
    kpiUltrasBox.classList.toggle("danger", ultrasVal >= 75);
  }

  const btnPlay = document.getElementById("btn-play-round");
  const pendingCup = getPendingCupInfo();
  const pendingLib = getPendingLibInfo();
  const pendingCwc = getPendingWorldCupInfo();
  const pendingFifaWc = getPendingFifaWorldCupInfo();
  btnPlay.classList.remove("cup-mode", "lib-mode", "cwc-mode", "fifa-wc-mode");
  if (pendingFifaWc) {
    const wcNeedInvite = state.fifaWorldCup && !state.fifaWorldCup.inviteAccepted;
    btnPlay.textContent = wcNeedInvite
      ? `🌍 Copa do Mundo! Abrir Central ▶`
      : `🌍 Copa do Mundo: ${pendingFifaWc.stageName} ▶`;
    btnPlay.classList.add("fifa-wc-mode");
    btnPlay.onclick = wcNeedInvite
      ? () => { state.fifaWorldCup.inviteAccepted = true; saveState(); switchTab("worldcup"); renderAll(); }
      : playFifaWorldCupStage;
  } else if (pendingCwc) {
    btnPlay.textContent = `🏆 Jogar ${pendingCwc.match.name} ▶`;
    btnPlay.classList.add("cwc-mode");
    btnPlay.onclick = playWorldCupStage;
  } else if (pendingCup) {
    btnPlay.textContent = `🇧🇷 Jogar ${pendingCup.meta.name} ▶`;
    btnPlay.classList.add("cup-mode");
    btnPlay.onclick = playCupStage;
  } else if (pendingLib) {
    btnPlay.textContent = `🌎 Jogar ${pendingLib.meta.name} ▶`;
    btnPlay.classList.add("lib-mode");
    btnPlay.onclick = playLibertadoresStage;
  } else if (state.finished) {
    btnPlay.textContent = "Ver Relatório Final 🏆";
    btnPlay.onclick = openEndSeasonModal;
  } else {
    btnPlay.textContent = `Jogar Rodada ${state.round} ▶`;
    btnPlay.onclick = playCurrentRound;
  }
}

function renderAlerts() {
  const banner = document.getElementById("alert-banner");
  const alerts = []; // { text, tab, danger }
  const tabDots = new Set();

  if (state.bankrupt) {
    alerts.push({ text: "🚨 FALÊNCIA DECRETADA! Veja o relatório final.", tab: "dashboard", danger: true });
  } else if (state.recoveryRounds > 0) {
    alerts.push({ text: `⚖️ RECUPERAÇÃO JUDICIAL (${state.recoveryRounds}/${GAME_CONFIG.MAX_RECOVERY_ROUNDS}): Recupere o caixa acima de -R$ 500k ou falirá!`, tab: "finances", danger: true });
    tabDots.add("finances");
  } else if (state.cash < 0) {
    alerts.push({ text: "⚠️ Caixa negativo! Venda jogadores ou ajuste finanças.", tab: "finances", danger: true });
    tabDots.add("finances");
  }

  if (!state.sponsor && !state.finished) {
    alerts.push({ text: "🤝 Sem patrocinador master! Feche contrato em Finanças.", tab: "finances", danger: false });
    tabDots.add("finances");
  }

  if (isSquadFull() && !state.finished) {
    alerts.push({
      text: `🚫 Elenco no limite (${state.squad.length}/${GAME_CONFIG.MAX_SQUAD_SIZE})! Venda jogadores no Elenco para liberar contratações e aliviar a folha.`,
      tab: "squad",
      danger: true
    });
    tabDots.add("squad");
  }

  const lineupCheck = validateLineup();
  if (!lineupCheck.ok) {
    alerts.push({ text: `⚽ Escalação inválida: ${lineupCheck.msg}`, tab: "squad", danger: true });
    tabDots.add("squad");
  } else if (!state.finished) {
    const tiredCount = getStarters().filter(p => p.energy < 65).length;
    if (tiredCount > 0) {
      alerts.push({ text: `🔋 ${tiredCount} titular(es) cansado(s)! Rode o banco ou use Recuperação.`, tab: "squad", danger: false });
      tabDots.add("squad");
    }
  }

  if (!state.finished) {
    if (isTransferWindowOpen() && state.cash >= 250000) {
      alerts.push({ text: `🪟 Janela de Transferências ABERTA (Rodada ${state.round})! Reforce o elenco.`, tab: "market", danger: false });
      tabDots.add("market");
    }
    if (state.round >= 3 && state.coachId === "coach_base" && state.cash >= 220000) {
      alerts.push({ text: "👔 Ainda com Técnico Interino! Contrate um treinador em Comissão Técnica.", tab: "staff", danger: false });
      tabDots.add("staff");
    }
    if (state.youthCooldown === 0 && !state.youthCandidate && state.cash >= 100000) {
      alerts.push({ text: "🌱 Peneira da Base disponível! Revele um jovem em Mercado & Base.", tab: "market", danger: false });
      tabDots.add("market");
    }
    const allCtLvl1 = (state.infra.training || 1) === 1 && (state.infra.ct_defense || 1) === 1 && (state.infra.ct_midfield || 1) === 1 && (state.infra.ct_attack || 1) === 1;
    if (state.round >= 4 && allCtLvl1 && state.cash >= 350000) {
      alerts.push({ text: "🏋️ CT ainda no Nível 1! Invista em um setor em Estádio & CT.", tab: "infra", danger: false });
      tabDots.add("infra");
    }
    if (state.morale < 60 && !state.marketingUsedThisRound && state.cash >= 150000) {
      alerts.push({ text: "📣 Moral da torcida baixa! Faça Marketing ou reduza o ingresso.", tab: "infra", danger: false });
      tabDots.add("infra");
    }
  }

  // Atualiza bolinhas de atenção nas abas
  document.querySelectorAll("#main-nav .nav-tab").forEach(btn => {
    const existingDot = btn.querySelector(".nav-dot");
    if (existingDot) existingDot.remove();
    if (tabDots.has(btn.dataset.tab)) {
      const dot = document.createElement("span");
      dot.className = "nav-dot";
      dot.title = "Ação sugerida nesta aba";
      btn.appendChild(dot);
    }
  });

  if (alerts.length === 0) {
    banner.classList.add("hidden");
  } else {
    const hasDanger = alerts.some(a => a.danger);
    banner.innerHTML = `<div class="alerts-wrap">${alerts.slice(0, 4).map(a =>
      `<button type="button" class="alert-chip" onclick="switchTab('${a.tab}')">${a.text} ➔</button>`
    ).join("")}</div>`;
    banner.classList.toggle("danger", hasDanger);
    banner.classList.remove("hidden");
  }
}

function getTopScorer() {
  if (!state || !Array.isArray(state.squad)) return null;
  const sorted = [...state.squad].filter(p => (p.goals || 0) > 0).sort((a, b) => b.goals - a.goals);
  return sorted[0] || null;
}

function dismissOnboarding() {
  state.checklistDismissed = true;
  saveState();
  renderOnboardingChecklist();
}

function renderOnboardingChecklist() {
  const box = document.getElementById("onboarding-checklist");
  if (!box) return;
  const hasSponsor = Boolean(state.sponsor);
  const adjustedTicket = Boolean(state.ticketAdjusted) || state.ticketPrice !== GAME_CONFIG.INITIAL_TICKET_PRICE;
  const validLineup = validateLineup().ok;
  const didYouth = state.youthCooldown > 0 || Boolean(state.youthCandidate) || state.squad.some(p => p.fromYouth);
  const allDone = hasSponsor && adjustedTicket && validLineup && didYouth;

  if (state.checklistDismissed || state.finished || state.round > 2 || allDone) {
    box.classList.add("hidden");
    return;
  }

  box.classList.remove("hidden");
  box.innerHTML = `
    <div class="onboarding-header">
      <strong>🚀 Primeiros Passos do Presidente (Guia Rápido)</strong>
      <button type="button" class="btn btn-ghost btn-sm" onclick="dismissOnboarding()">Ocultar</button>
    </div>
    <div class="onboarding-steps">
      <button type="button" class="onboarding-step ${hasSponsor ? "done" : ""}" onclick="switchTab('finances')">
        ${hasSponsor ? "✅" : "1️⃣"} Fechar 1º Patrocínio
      </button>
      <button type="button" class="onboarding-step ${adjustedTicket ? "done" : ""}" onclick="switchTab('infra')">
        ${adjustedTicket ? "✅" : "2️⃣"} Ajustar Preço do Ingresso
      </button>
      <button type="button" class="onboarding-step ${validLineup ? "done" : ""}" onclick="switchTab('squad')">
        ${validLineup ? "✅" : "3️⃣"} Conferir Esquema Tático
      </button>
      <button type="button" class="onboarding-step ${didYouth ? "done" : ""}" onclick="switchTab('market')">
        ${didYouth ? "✅" : "4️⃣"} Fazer Peneira na Base
      </button>
    </div>
  `;
}

function buildCashChartSVG(height = 155) {
  const startCash = typeof state.initialCash === "number"
    ? state.initialCash
    : (state.mode === "career" ? DIVISIONS_CATALOG[0].initialCash : GAME_CONFIG.INITIAL_CASH);
  const points = [{ label: "Início", val: startCash }];
  state.dreHistory.forEach(d => {
    points.push({ label: d.isCup ? d.round : `R${d.round}`, val: d.endingCash });
  });
  if (points.length === 1) {
    return `<p class="muted">Jogue a 1ª rodada para ver a curva de evolução do caixa do clube.</p>`;
  }

  const w = 720;
  const h = height;
  const padL = 68, padR = 20, padT = 18, padB = 26;
  const vals = points.map(p => p.val);
  const minVal = Math.min(0, ...vals);
  const maxVal = Math.max(startCash, ...vals);
  const range = Math.max(100000, maxVal - minVal);

  const xAt = i => padL + (i / (points.length - 1)) * (w - padL - padR);
  const yAt = v => padT + ((maxVal - v) / range) * (h - padT - padB);

  const polyPts = points.map((p, i) => `${xAt(i).toFixed(1)},${yAt(p.val).toFixed(1)}`).join(" ");
  const zeroY = yAt(0);
  const lastVal = points[points.length - 1].val;
  const strokeColor = lastVal < 0 ? "#ef4444" : "#10b981";
  const areaPath = `M ${xAt(0).toFixed(1)},${(h - padB).toFixed(1)} L ${polyPts.replace(/ /g, " L ")} L ${xAt(points.length - 1).toFixed(1)},${(h - padB).toFixed(1)} Z`;

  const fmtShort = v => {
    const abs = Math.abs(v);
    const sign = v < 0 ? "-" : "";
    if (abs >= 1000000) return `${sign}R$${(abs / 1000000).toFixed(1)}M`;
    return `${sign}R$${Math.round(abs / 1000)}k`;
  };

  return `
    <svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" style="display:block;">
      <line x1="${padL}" y1="${padT}" x2="${w - padR}" y2="${padT}" stroke="rgba(148,163,184,0.18)" stroke-dasharray="3 3"/>
      <line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${w - padR}" y2="${zeroY.toFixed(1)}" stroke="rgba(239,68,68,0.55)" stroke-dasharray="5 4"/>
      <text x="${padL - 8}" y="${padT + 4}" text-anchor="end" font-size="11" fill="#94a3b8">${fmtShort(maxVal)}</text>
      <text x="${padL - 8}" y="${zeroY + 4}" text-anchor="end" font-size="11" fill="#f87171">R$0</text>
      ${minVal < 0 ? `<text x="${padL - 8}" y="${h - padB}" text-anchor="end" font-size="11" fill="#f87171">${fmtShort(minVal)}</text>` : ""}
      <path d="${areaPath}" fill="${strokeColor}" opacity="0.14"/>
      <polyline fill="none" stroke="${strokeColor}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${polyPts}"/>
      ${points.map((p, i) => `
        <g>
          <circle cx="${xAt(i).toFixed(1)}" cy="${yAt(p.val).toFixed(1)}" r="4.2" fill="${p.val < 0 ? "#ef4444" : "#34d399"}" stroke="#0b1220" stroke-width="1.5">
            <title>${p.label}: ${formatMoney(p.val)}</title>
          </circle>
          ${(i === 0 || i === points.length - 1 || i % 2 === 0) ? `<text x="${xAt(i).toFixed(1)}" y="${h - 7}" text-anchor="middle" font-size="10" fill="#94a3b8">${p.label}</text>` : ""}
        </g>
      `).join("")}
    </svg>
  `;
}

function renderDashboard() {
  renderOnboardingChecklist();
  const pendingCwc = getPendingWorldCupInfo();
  const pendingCup = !pendingCwc ? getPendingCupInfo() : null;
  const pendingLib = !pendingCwc && !pendingCup ? getPendingLibInfo() : null;
  const nextMatch = pendingCwc ? pendingCwc.match : pendingCup ? pendingCup.match : pendingLib ? pendingLib.match : getNextPlayerMatch();
  const preview = document.getElementById("next-match-preview");
  const venueBadge = document.getElementById("next-match-venue");
  const scoutBtn = document.getElementById("btn-dash-scout-opp");

  if (!nextMatch) {
    venueBadge.textContent = "Encerrado";
    if (scoutBtn) scoutBtn.classList.add("hidden");
    preview.innerHTML = `<div style="grid-column:1/-1;text-align:center;">Temporada finalizada! Clique em <strong>Ver Relatório Final</strong>.</div>`;
  } else {
    const home = getClubById(nextMatch.home);
    const away = getClubById(nextMatch.away);
    const isHome = nextMatch.home === "player";
    const oppClub = isHome ? away : home;
    if (scoutBtn && oppClub) {
      scoutBtn.classList.remove("hidden");
      const alreadyScouted = state.scoutedClubs && state.scoutedClubs[oppClub.id];
      scoutBtn.textContent = alreadyScouted ? `✅ Dossiê: ${oppClub.short}` : `🔍 Investigar ${oppClub.short}`;
      scoutBtn.onclick = () => openRivalDossier(oppClub.id);
    }
    if (pendingCwc) {
      venueBadge.textContent = `🏆 Mundial de Clubes — ${pendingCwc.match.name}`;
      venueBadge.className = "badge badge-warning";
    } else if (pendingCup) {
      venueBadge.textContent = `🇧🇷 Copa do Brasil — ${pendingCup.meta.name} (${isHome ? "Casa" : "Fora"})`;
      venueBadge.className = "badge badge-warning";
    } else if (pendingLib) {
      venueBadge.textContent = `🌎 Libertadores — ${pendingLib.meta.name} (${isHome ? "Casa" : "Fora"})`;
      venueBadge.className = "badge badge-info";
    } else {
      venueBadge.textContent = isHome ? "🏟️ Em Casa (com bilheteria)" : "✈️ Fora de Casa";
      venueBadge.className = `badge ${isHome ? "badge-success" : "badge-neutral"}`;
    }

    preview.innerHTML = `
      <div class="team-side">
        <div class="team-avatar">${renderCrestSVG(home.crest, home.short, 58)}</div>
        <strong>${home.name}</strong>
        <span>OVR ${home.isPlayer ? getTeamEffectiveOvr().toFixed(1) : home.ovr}</span>
      </div>
      <div class="vs-pill">VS</div>
      <div class="team-side">
        <div class="team-avatar">${renderCrestSVG(away.crest, away.short, 58)}</div>
        <strong>${away.name}</strong>
        <span>OVR ${away.isPlayer ? getTeamEffectiveOvr().toFixed(1) : away.ovr}</span>
      </div>
    `;

    const travelBox = document.getElementById("travel-map-box");
    if (travelBox && typeof getClubStadiumName === "function") {
      const isBr = (state.countryLeague || "BR") === "BR" && !pendingCwc && !pendingLib;
      const stadiumName = getClubStadiumName(home, state);
      if (isBr) {
        const myUf = getClubUf(getClubById("player"), state);
        const destUf = getClubUf(home, state);
        const tr = computeBrazilTravel(myUf, destUf, isHome);
        travelBox.classList.remove("hidden");
        travelBox.innerHTML = `
          ${renderBrazilTravelMapSVG(myUf, destUf, isHome)}
          <div class="travel-info-col">
            <div><strong>🏟️ Local:</strong> ${stadiumName} (${destUf})</div>
            <div><strong>🗺️ Logística:</strong> ${tr.label}</div>
            ${!isHome ? `
              <div><strong>📏 Distância:</strong> ${tr.km.toLocaleString("pt-BR")} km &bull; <strong>Custo:</strong> <span class="neg-val">${formatMoney(tr.cost)}</span></div>
              <div><strong>🔋 Desgaste de Viagem:</strong> ${tr.extraFatigue > 0 ? `<span class="neg-val">-${tr.extraFatigue}% energia nos titulares</span>` : `<span class="pos-val">0% (viagem curta!)</span>`}</div>
            ` : `<div><span class="pos-val">✅ Sem custo de viagem e sem desgaste extra!</span></div>`}
          </div>
        `;
      } else if (typeof renderInternationalTravelMapSVG === "function" && typeof WORLD_MAPS_DATA !== "undefined") {
        const myUf = getClubUf(getClubById("player"), state);
        const myBr = (typeof BRAZIL_STATES !== "undefined" && BRAZIL_STATES[myUf]) || { lat: -23.55, lon: -46.63 };
        const oppClub = isHome ? away : home;
        const oppName = ((oppClub && oppClub.name) || (home && home.name) || "").toLowerCase();

        if (pendingLib) {
          let destCode = "AR";
          if (/peñarol|penarol|nacional.*uru|defensor|montevid/.test(oppName)) destCode = "UY";
          else if (/colo|universidad.*chile|cat[oó]lica/.test(oppName)) destCode = "CL";
          else if (/olimpia|cerro|libertad/.test(oppName)) destCode = "PY";
          else if (/ldu|independiente.*valle|barcelona.*guay|quito/.test(oppName)) destCode = "EC";
          else if (/millonarios|am[eé]rica.*cali|nacional.*med|junior|santa fe/.test(oppName)) destCode = "CO";
          else if (/alianza|universitario|sporting cristal/.test(oppName)) destCode = "PE";
          const destInfo = INTERNATIONAL_DESTINATIONS[destCode] || INTERNATIONAL_DESTINATIONS.AR;
          const tr = computeInternationalTravel(myBr.lat, myBr.lon, destInfo, isHome);
          const origPt = { lat: myBr.lat, lon: myBr.lon, iso: "BR", label: myUf };
          const destPt = { lat: destInfo.lat, lon: destInfo.lon, iso: destInfo.iso, label: destInfo.iso };
          travelBox.classList.remove("hidden");
          travelBox.innerHTML = `
            ${renderInternationalTravelMapSVG("SA", origPt, destPt, isHome)}
            <div class="travel-info-col">
              <div><strong>🌎 Libertadores:</strong> ${isHome ? `${stadiumName} (${myUf})` : `${destInfo.city} (${destInfo.country})`}</div>
              <div><strong>✈️ Logística:</strong> ${tr.label}</div>
              ${!isHome ? `
                <div><strong>📏 Distância:</strong> ${tr.km.toLocaleString("pt-BR")} km &bull; <strong>Voo Fretado:</strong> <span class="neg-val">${formatMoney(tr.cost)}</span></div>
                <div><strong>🔋 Desgaste:</strong> <span class="neg-val">-${tr.extraFatigue}% energia${tr.altitude ? " (inclui ⛰️ Altitude!)" : ""}</span></div>
              ` : `<div><span class="pos-val">✅ Mando de campo no Brasil — sem voo internacional!</span></div>`}
            </div>
          `;
        } else if (pendingCwc) {
          let destCode = "QA";
          if (/real madrid|barcelona|atl[eé]tico/.test(oppName)) destCode = "ES";
          else if (/city|liverpool|arsenal|chelsea|united/.test(oppName)) destCode = "GB";
          else if (/bayern|dortmund|leverkusen/.test(oppName)) destCode = "DE";
          else if (/psg|paris/.test(oppName)) destCode = "FR";
          else if (/inter|milan|juventus/.test(oppName)) destCode = "IT";
          const destInfo = INTERNATIONAL_DESTINATIONS[destCode] || INTERNATIONAL_DESTINATIONS.QA;
          const tr = computeInternationalTravel(myBr.lat, myBr.lon, destInfo, false);
          const origPt = { lat: myBr.lat, lon: myBr.lon, iso: "BR", label: "BRA" };
          const destPt = { lat: destInfo.lat, lon: destInfo.lon, iso: destInfo.iso, label: destInfo.iso };
          travelBox.classList.remove("hidden");
          travelBox.innerHTML = `
            ${renderInternationalTravelMapSVG("WORLD", origPt, destPt, false)}
            <div class="travel-info-col">
              <div><strong>🏆 Mundial de Clubes:</strong> Sede em ${destInfo.city} (${destInfo.country})</div>
              <div><strong>✈️ Logística:</strong> ${tr.label}</div>
              <div><strong>📏 Distância:</strong> ${tr.km.toLocaleString("pt-BR")} km &bull; <strong>Viagem Intercontinental</strong></div>
            </div>
          `;
        } else if (WORLD_MAPS_DATA[state.countryLeague]) {
          const cCode = state.countryLeague;
          const cMap = WORLD_MAPS_DATA[cCode];
          const myReg = cMap.regions.find(r => r.id === state.clubUf || r.s === state.clubUf) || cMap.regions[0];
          const oppHash = hashSeed(`REG_${(home && home.name) || "OPP"}`);
          const oppReg = isHome ? myReg : cMap.regions[oppHash % cMap.regions.length];
          const km = isHome ? 0 : Math.round(haversineKm(myReg.lat, myReg.lon, oppReg.lat, oppReg.lon));
          const tripCost = isHome ? 0 : Math.min(95000, Math.max(8000, Math.round((8000 + km * 22) / 1000) * 1000));
          const tripFat = isHome ? 0 : (km >= 1800 ? 4 : km >= 800 ? 2 : km >= 300 ? 1 : 0);
          const origPt = { lat: myReg.lat, lon: myReg.lon, iso: myReg.id, label: myReg.s };
          const destPt = { lat: oppReg.lat, lon: oppReg.lon, iso: oppReg.id, label: oppReg.s };
          travelBox.classList.remove("hidden");
          travelBox.innerHTML = `
            ${renderInternationalTravelMapSVG(cCode, origPt, destPt, isHome)}
            <div class="travel-info-col">
              <div><strong>🏟️ Local:</strong> ${stadiumName} (${oppReg.n})</div>
              <div><strong>🗺️ Liga ${cMap.flag} ${cMap.name}:</strong> ${isHome ? "Em Casa" : `Viagem para ${oppReg.n}`}</div>
              ${!isHome ? `
                <div><strong>📏 Distância:</strong> ${km.toLocaleString("pt-BR")} km &bull; <strong>Custo:</strong> <span class="neg-val">${formatMoney(tripCost)}</span></div>
                <div><strong>🔋 Desgaste:</strong> ${tripFat > 0 ? `<span class="neg-val">-${tripFat}% energia</span>` : `<span class="pos-val">0% (viagem curta!)</span>`}</div>
              ` : `<div><span class="pos-val">✅ Jogo em casa na sua região!</span></div>`}
            </div>
          `;
        } else {
          travelBox.classList.remove("hidden");
          travelBox.innerHTML = `
            <div style="grid-column:1 / -1;font-size:0.84rem;text-align:center;">
              <strong>🏟️ Estádio da Partida:</strong> ${stadiumName}
            </div>
          `;
        }
      } else {
        travelBox.classList.remove("hidden");
        travelBox.innerHTML = `
          <div style="grid-column:1 / -1;font-size:0.84rem;text-align:center;">
            <strong>🏟️ Estádio da Partida:</strong> ${stadiumName}
          </div>
        `;
      }
    }
  }

  const tacticNames = { offensive: "🔥 Ofensiva", balanced: "⚖️ Equilibrada", defensive: "🛡️ Defensiva" };
  document.getElementById("dash-tactic-label").textContent = `${state.formation} • ${tacticNames[state.tactic]}`;
  document.getElementById("dash-ticket-price").textContent = formatMoney(state.ticketPrice);

  // Previsão Financeira
  const isHome = nextMatch && nextMatch.home === "player";
  const opp = nextMatch ? getClubById(isHome ? nextMatch.away : nextMatch.home) : null;
  const ticketEst = isHome ? estimateTicketDemand(state.ticketPrice, opp).revenue : 0;
  const memberRev = state.members * GAME_CONFIG.MEMBER_REVENUE_PER_ROUND;
  const sponsorFix = state.sponsor ? state.sponsor.fixedPerRound : 0;
  const fixedCosts = getTotalPayroll() + getInfraUpkeepTotal();
  const interest = Math.round(state.debt * getEffectiveLoanInterestRate());
  const estNet = ticketEst + memberRev + sponsorFix - fixedCosts - interest;

  document.getElementById("dash-forecast").innerHTML = `
    <div class="line-item"><span>🎟️ Bilheteria Estimada</span><span class="pos-val">+ ${formatMoney(ticketEst)}</span></div>
    <div class="line-item"><span>👥 Sócio-Torcedor (${state.members.toLocaleString("pt-BR")})</span><span class="pos-val">+ ${formatMoney(memberRev)}</span></div>
    <div class="line-item"><span>🤝 Patrocínio Fixo</span><span class="pos-val">+ ${formatMoney(sponsorFix)}</span></div>
    <div class="line-item"><span>💸 Folha + Manutenção</span><span class="neg-val">- ${formatMoney(fixedCosts)}</span></div>
    ${interest > 0 ? `<div class="line-item"><span>🏦 Juros da Dívida</span><span class="neg-val">- ${formatMoney(interest)}</span></div>` : ""}
    <div class="line-item total"><span>Saldo Operacional Previsto</span><span class="${estNet >= 0 ? "pos-val" : "neg-val"}">${estNet >= 0 ? "+" : ""}${formatMoney(estNet)}</span></div>
  `;

  // Saúde do Clube
  const avgEnergy = Math.round(getStarters().reduce((s, p) => s + p.energy, 0) / Math.max(1, getStarters().length));
  const membersGoal = getMembersGoal();
  const memberPct = clamp(Math.round((state.members / membersGoal) * 100), 5, 100);
  const teamMoraleVal = state.teamMorale ?? 75;
  const ultrasVal = state.ultrasPressure ?? 30;
  document.getElementById("dash-health").innerHTML = `
    <div class="stat-bar-row">
      <label><span>Energia dos Titulares</span><strong>${avgEnergy}%</strong></label>
      <div class="bar-track"><div class="bar-fill" style="width:${avgEnergy}%;background:${avgEnergy < 65 ? "var(--danger)" : "var(--primary)"}"></div></div>
    </div>
    <div class="stat-bar-row">
      <label><span>👏 Moral da Torcida</span><strong>${state.morale}%</strong></label>
      <div class="bar-track"><div class="bar-fill" style="width:${state.morale}%;background:var(--info)"></div></div>
    </div>
    <div class="stat-bar-row">
      <label><span>🤝 Moral Interna (Vestiário)</span><strong>${teamMoraleVal}%</strong></label>
      <div class="bar-track"><div class="bar-fill" style="width:${teamMoraleVal}%;background:${teamMoraleVal < 50 ? "var(--danger)" : "var(--primary)"}"></div></div>
    </div>
    <div class="stat-bar-row">
      <label><span>🥁 Pressão Torcida Organizada</span><strong>${ultrasVal}% ${ultrasVal >= 75 ? "🔥 Protesto!" : ultrasVal <= 25 ? "🎉 Festa!" : ""}</strong></label>
      <div class="bar-track"><div class="bar-fill" style="width:${ultrasVal}%;background:${ultrasVal >= 75 ? "var(--danger)" : ultrasVal >= 50 ? "var(--warning)" : "var(--primary)"}"></div></div>
    </div>
    <div class="stat-bar-row">
      <label><span>Base de Sócios (${state.members.toLocaleString("pt-BR")})</span><strong>Meta ${membersGoal.toLocaleString("pt-BR")}</strong></label>
      <div class="bar-track"><div class="bar-fill" style="width:${memberPct}%;background:var(--warning)"></div></div>
    </div>
  `;

  // Último DRE
  const lastDre = state.dreHistory[state.dreHistory.length - 1];
  const lastDreEl = document.getElementById("dash-last-dre");
  if (!lastDre) {
    lastDreEl.innerHTML = `<p class="muted">Jogue a 1ª rodada para ver o Demonstrativo de Resultado.</p>`;
  } else {
    lastDreEl.innerHTML = `
      <div class="line-item"><span>Rodada ${lastDre.round} — Receitas</span><span class="pos-val">+ ${formatMoney(lastDre.ticketRevenue + lastDre.memberRevenue + lastDre.sponsorAndPrizes)}</span></div>
      <div class="line-item"><span>Despesas Fixas + Juros</span><span class="neg-val">- ${formatMoney(lastDre.fixedCosts + lastDre.interestExpense)}</span></div>
      <div class="line-item"><span>Transferências/Invest.</span><span class="${lastDre.transferNet >= 0 ? "pos-val" : "neg-val"}">${lastDre.transferNet >= 0 ? "+" : ""}${formatMoney(lastDre.transferNet)}</span></div>
      <div class="line-item total"><span>Resultado Líquido</span><span class="${lastDre.netResult >= 0 ? "pos-val" : "neg-val"}">${lastDre.netResult >= 0 ? "+" : ""}${formatMoney(lastDre.netResult)}</span></div>
    `;
  }

  // Artilheiro & Notícias
  const topScorer = getTopScorer();
  const scorerEl = document.getElementById("dash-top-scorer");
  if (topScorer) {
    scorerEl.innerHTML = `🥇 Artilheiro: ${renderFlagSVG(topScorer.nat)} <strong>${topScorer.name}</strong> — ${topScorer.goals} gol(s)`;
    scorerEl.classList.remove("hidden");
  } else {
    scorerEl.classList.add("hidden");
  }

  document.getElementById("dash-news").innerHTML = state.news
    .slice(0, 6)
    .map(n => `<li>${n}</li>`)
    .join("");

  // Gráfico de Caixa
  const baseCash = typeof state.initialCash === "number"
    ? state.initialCash
    : (state.mode === "career" ? DIVISIONS_CATALOG[0].initialCash : GAME_CONFIG.INITIAL_CASH);
  const diffCash = state.cash - baseCash;
  const trendEl = document.getElementById("cash-chart-trend");
  trendEl.textContent = `${diffCash >= 0 ? "+" : ""}${formatMoney(diffCash)} vs. início`;
  trendEl.className = `badge ${diffCash >= 0 ? "badge-success" : "badge-danger"}`;
  document.getElementById("dash-cash-chart").innerHTML = buildCashChartSVG(155);

  // Boletim Esportivo Visual (Escudo + Boneco)
  renderWorldNews();
  renderBoardGoals();
}

function renderWorldNews() {
  const feedEl = document.getElementById("world-news-feed");
  if (!feedEl) return;
  const items = Array.isArray(state.worldNews) ? state.worldNews : [];
  if (items.length === 0) {
    feedEl.innerHTML = `<div class="muted">As grandes transferências dos rivais, novos craques e campeões das copas aparecerão aqui com escudo e destaque visual conforme a temporada avança!</div>`;
    return;
  }
  feedEl.innerHTML = items.slice(0, 6).map(it => `
    <div class="news-visual-card">
      <div class="news-visual-icons">
        ${renderCrestSVG(it.crest, it.clubShort || "CG", 34)}
        ${it.showAvatar ? renderPlayerAvatarSVG(it.shirtColor || "#10b981", it.accentColor || "#ffffff", 34) : ""}
      </div>
      <div class="news-visual-text">
        <strong>${it.title}</strong>
        <span class="muted">R${it.round} • ${it.desc}</span>
      </div>
    </div>
  `).join("");
}

function renderSquad() {
  const form = FORMATIONS_CATALOG[state.formation] || FORMATIONS_CATALOG["4-4-2"];
  document.getElementById("formation-desc").textContent = `${form.label} — ${form.desc}`;
  document.getElementById("squad-req-hint").innerHTML = `Formação ativa <strong>${form.id}</strong>: exige <strong>${form.counts.GOL} GOL, ${form.counts.DEF} DEF, ${form.counts.MEI} MEI e ${form.counts.ATA} ATA</strong>. Clique em um jogador no campo ou no banco para alternar.`;

  // Seletor de formações
  document.getElementById("formation-picker").innerHTML = Object.values(FORMATIONS_CATALOG).map(f => `
    <button type="button" class="pill ${f.id === state.formation ? "active" : ""}" onclick="setFormation('${f.id}')">${f.id}</button>
  `).join("");

  // Campinho 2D com vagas fixas + Drag & Drop (ATA -> MEI -> DEF -> GOL)
  syncLineupSlots();
  const starters = getStarters();

  const renderRow = (pos) => {
    const reqCount = form.counts[pos];
    const slotArr = state.lineupSlots[pos] || new Array(reqCount).fill(null);
    const slots = [];
    for (let i = 0; i < reqCount; i++) {
      const pid = slotArr[i];
      const p = pid ? state.squad.find(x => x.id === pid) : null;
      if (p) {
        const shortName = p.name.split(" ")[0];
        const role = getPlayerRole(p);
        const eColor = p.energy >= 80 ? "#6ee7b7" : p.energy >= 60 ? "#fde047" : "#fca5a5";
        slots.push(`
          <div class="pitch-player" draggable="true"
            ondragstart="onPlayerDragStart(event,'${p.id}')"
            ondragover="onSlotDragOver(event)"
            ondragleave="onSlotDragLeave(event)"
            ondrop="onDropOnPitchSlot(event,'${pos}',${i})"
            onclick="toggleStarter('${p.id}')"
            title="${p.name} (${ROLE_LABELS[role] || role}) — Arraste para trocar de lado ou clique para enviar ao banco">
            <div class="pitch-badge">${p.ovr}</div>
            <div class="pitch-name">${shortName}</div>
            <div class="pitch-energy" style="color:${eColor}">${role} • ${p.energy}%</div>
          </div>
        `);
      } else {
        slots.push(`
          <div class="pitch-player"
            ondragover="onSlotDragOver(event)"
            ondragleave="onSlotDragLeave(event)"
            ondrop="onDropOnPitchSlot(event,'${pos}',${i})"
            title="Vaga aberta de ${pos} — Arraste um reserva de ${pos} para cá!">
            <div class="pitch-badge empty">${pos}</div>
            <div class="pitch-name">Vaga ${pos}</div>
          </div>
        `);
      }
    }
    return `<div class="pitch-row">${slots.join("")}</div>`;
  };

  document.getElementById("pitch-rows").innerHTML =
    renderRow("ATA") + renderRow("MEI") + renderRow("DEF") + renderRow("GOL");

  // Dropzone do Banco de Reservas
  const benchDrop = document.getElementById("bench-dropzone");
  if (benchDrop) {
    benchDrop.ondragover = onSlotDragOver;
    benchDrop.ondragleave = onSlotDragLeave;
    benchDrop.ondrop = onDropOnBench;
  }

  // Banco de Reservas (arrastável para o campinho!)
  const bench = getBenchPlayers().sort((a, b) => b.ovr - a.ovr);
  const benchBonus = getBenchBonus();
  document.getElementById("bench-bonus-badge").textContent = `Bônus de Banco: +${benchBonus.toFixed(1)}`;
  document.getElementById("bench-grid").innerHTML = bench.length === 0
    ? `<span class="muted">Sem reservas disponíveis.</span>`
    : bench.map(p => {
      const eClass = p.energy >= 80 ? "energy-high" : p.energy >= 60 ? "energy-mid" : "energy-low";
      const role = getPlayerRole(p);
      const injured = p.injuredRounds > 0;
      return `
        <div class="bench-chip" draggable="${!injured}"
          ondragstart="onPlayerDragStart(event,'${p.id}')"
          onclick="toggleStarter('${p.id}')"
          title="${injured ? "Lesionado (recupera na próxima rodada)" : `${ROLE_LABELS[role] || role} — Arraste para o campinho ou clique para escalar`}">
          <div class="bench-chip-top">
            <span class="pos-tag pos-${p.pos}">${role}</span>
            <strong>OVR ${p.ovr}</strong>
            <span class="energy-pill ${injured ? "energy-low" : eClass}">${injured ? "🏥 DM" : `${p.energy}%`}</span>
          </div>
          <div class="bench-chip-name"><span class="player-name-cell">${renderFlagSVG(p.nat)}<span>${p.name}</span></span></div>
        </div>
      `;
    }).join("");

  document.querySelectorAll("#tactic-options .choice-card").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tactic === state.tactic);
  });
  document.querySelectorAll("#training-options .choice-card").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.training === state.training);
  });

  const counts = { GOL: 0, DEF: 0, MEI: 0, ATA: 0 };
  starters.forEach(p => counts[p.pos]++);
  const coach = getCurrentCoach();
  document.getElementById("squad-summary-box").innerHTML = `
    <div class="line-item"><span>Esquema / Titulares</span><strong>${state.formation} (${counts.GOL}-${counts.DEF}-${counts.MEI}-${counts.ATA})</strong></div>
    <div class="line-item"><span>Tamanho do Elenco</span><strong class="${isSquadFull() ? "neg-val" : ""}">${state.debugNoSquadLimit ? `${state.squad.length} jogadores (🔓 Sem limite)` : `${state.squad.length} / ${GAME_CONFIG.MAX_SQUAD_SIZE} jogadores`}</strong></div>
    <div class="line-item"><span>Técnico Atual</span><strong>${coach.name.split(" (")[0]}</strong></div>
    <div class="line-item"><span>Força Efetiva do Time</span><strong>${getTeamEffectiveOvr().toFixed(1)} OVR</strong></div>
    <div class="line-item"><span>Folha Elenco + Comissão</span><strong class="neg-val">${formatMoney(getTotalPayroll())}/rod.</strong></div>
    <div class="line-item"><span>Valor Total do Elenco</span><strong class="pos-val">${formatMoney(getSquadAssetValue())}</strong></div>
  `;

  const posOrder = { GOL: 1, DEF: 2, MEI: 3, ATA: 4 };
  const qNorm = (squadSearchQuery || "").trim().toLowerCase();
  const sorted = [...state.squad]
    .filter(p => {
      if (squadPosFilter !== "ALL" && p.pos !== squadPosFilter) return false;
      if (squadStatusFilter === "STARTERS" && !p.starter) return false;
      if (squadStatusFilter === "BENCH" && p.starter) return false;
      if (squadStatusFilter === "TIRED" && (p.energy || 0) >= 65) return false;
      if (squadStatusFilter === "STARS" && !(p.isStar || p.isLegend)) return false;
      if (qNorm && !p.name.toLowerCase().includes(qNorm) && !getPlayerRole(p).toLowerCase().includes(qNorm)) return false;
      return true;
    })
    .sort((a, b) => {
      if (a.starter !== b.starter) return a.starter ? -1 : 1;
      if (posOrder[a.pos] !== posOrder[b.pos]) return posOrder[a.pos] - posOrder[b.pos];
      return b.ovr - a.ovr;
    });

  const tbody = document.querySelector("#squad-table tbody");
  const isFullLineup = starters.length >= 11;
  if (sorted.length === 0) {
    tbody.innerHTML = `<tr><td colspan="10" class="muted">Nenhum jogador encontrado nesse filtro.</td></tr>`;
    return;
  }
  tbody.innerHTML = sorted.map(p => {
    const energyClass = p.energy >= 80 ? "energy-high" : p.energy >= 60 ? "energy-mid" : "energy-low";
    const sellVal = Math.round(p.value * 0.9);
    const injured = p.injuredRounds > 0;
    const disableCheck = (!p.starter && isFullLineup) || (!p.starter && injured);
    const role = getPlayerRole(p);
    const cSeasons = typeof p.contractSeasons === "number" ? p.contractSeasons : 2;
    const contractTag = p.loanIn
      ? `<span class="badge badge-info" title="Jogador emprestado de ${p.loanFrom || "outro clube"}">🔁 Emprestado</span>`
      : cSeasons <= 1
        ? `<span class="badge badge-danger" title="Contrato termina no fim desta temporada!">⚠️ 1 temp.</span>`
        : `<span class="badge badge-neutral" title="Contrato vigente por ${cSeasons} temporada(s)">📄 ${cSeasons}t</span>`;
    const canLoanOut = !p.starter && !p.loanIn && p.age <= 23 && state.squad.length >= 14;
    return `
      <tr>
        <td>
          <input type="checkbox" ${p.starter ? "checked" : ""} ${disableCheck ? `disabled title="${injured ? "Jogador lesionado (1 rod.)" : "Limite de 11 titulares atingido. Desmarque um titular primeiro."}"` : ""} onchange="toggleStarter('${p.id}')" />
        </td>
        <td><span class="pos-tag pos-${p.pos}" title="${ROLE_LABELS[role] || role}">${role}</span></td>
        <td><span class="player-name-cell">${renderFlagSVG(p.nat)}<button type="button" class="player-link" onclick="openPlayerDetail('squad','${p.id}')">${p.name}</button>${p.isStar ? '<span class="badge badge-warning">⭐ Estrela</span>' : ""}${p.fromYouth ? '<span class="badge badge-success">Base</span>' : ""}${injured ? '<span class="badge badge-danger">🏥 DM</span>' : ""}${contractTag}</span></td>
        <td>${p.age}</td>
        <td><span class="ovr-pill">${p.ovr}</span></td>
        <td><span class="energy-pill ${energyClass}">${p.energy}%</span></td>
        <td><span class="${(p.matchesPlayed || 0) === 0 ? "muted" : ""}"><strong>${p.matchesPlayed || 0}</strong></span></td>
        <td><strong>${p.goals || 0}</strong></td>
        <td>${formatMoney(p.salary)}</td>
        <td>${formatMoney(p.value)}</td>
        <td>
          <div style="display:flex;gap:4px;flex-wrap:wrap;">
            ${!p.loanIn && cSeasons <= 1 ? `<button class="btn btn-primary btn-sm" onclick="renewPlayerContract('${p.id}')" title="Renovar contrato por +2 temporadas">📄 Renovar</button>` : ""}
            ${canLoanOut ? `<button class="btn btn-secondary btn-sm" onclick="loanOutPlayer('${p.id}')" title="Emprestar por 1 temp. (+2 a +4 OVR e economiza 70% do salário)">🔁 Emprestar</button>` : ""}
            ${!p.loanIn ? `<button class="btn btn-danger btn-sm" onclick="sellPlayer('${p.id}')" title="Vender por ${formatMoney(sellVal)}">Vender (${formatMoney(sellVal)})</button>` : `<span class="muted" style="font-size:0.75rem;">Empréstimo</span>`}
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

let staffSubView = "coaches";
let coachMarketFilter = "all";

function setStaffSubView(view = "coaches") {
  staffSubView = view;
  document.querySelectorAll("#staff-subtabs .pill").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.staffView === view);
  });
  const pCoaches = document.getElementById("staff-panel-coaches");
  const pTeam = document.getElementById("staff-panel-team");
  const pOps = document.getElementById("staff-panel-ops");
  if (pCoaches) pCoaches.classList.toggle("hidden", view !== "coaches");
  if (pTeam) pTeam.classList.toggle("hidden", view !== "team");
  if (pOps) pOps.classList.toggle("hidden", view !== "ops");
}

function setCoachMarketFilter(filter = "all") {
  coachMarketFilter = filter;
  document.querySelectorAll("#coach-filter-pills .pill").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.cfilter === filter);
  });
  renderStaff();
}

function renderStaff() {
  const currentCoach = getCurrentCoach();
  const prog = typeof getCoachProgressionInfo === "function"
    ? getCoachProgressionInfo(currentCoach.id, state)
    : { level: getCoachLevel(currentCoach.id), maxLevel: 10, winsAtClub: 0, progressWins: 0, nextReq: 5, pct: 0, evolved: false, evolvedOvr: 0 };
  const wageScale = getStaffWageScale();

  const currBadge = document.getElementById("current-coach-badge");
  if (currBadge) currBadge.textContent = `${currentCoach.style} • Nv.${prog.level} • ${currentCoach.temperament || "Calmo"}`;
  const costBadge = document.getElementById("staff-cost-badge");
  if (costBadge) costBadge.textContent = `Folha Técnica & Operação (${Math.round(wageScale * 100)}% porte): ${formatMoney(getStaffSalaryTotal())}/rod.`;

  const autoToggle = document.getElementById("coach-autonomy-toggle");
  if (autoToggle) autoToggle.checked = Boolean(state.coachAutonomy);

  // 1. Card de destaque do Técnico Atual
  const currCard = document.getElementById("current-coach-card");
  if (currCard) {
    const totalWins = (currentCoach.careerWins || 0) + prog.winsAtClub;
    const effSal = getEffectiveStaffSalary(currentCoach.salary);
    const totalOvrBonus = currentCoach.ovrBonus + prog.evolvedOvr;
    const evolvedBadge = prog.evolved
      ? `<span class="badge badge-success">📈 Evoluiu +${prog.evolvedOvr.toFixed(2)} OVR (Nv.${prog.level})</span>`
      : `<span class="badge badge-neutral">🌱 Ainda sem evolução (Nv.1)</span>`;
    const nextText = prog.level >= prog.maxLevel
      ? `🏆 Nível Máximo atingido (Nv.${prog.maxLevel})!`
      : `Faltam <strong>${Math.max(0, prog.nextReq - prog.progressWins)} vitória(s)</strong> para o Nv.${prog.level + 1} (${prog.progressWins}/${prog.nextReq} — curva exponencial)`;
    currCard.innerHTML = `
      <div class="offer-card active" style="display:block;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <div>
            <h3 style="margin:0 0 4px;">${currentCoach.name}</h3>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${evolvedBadge}
              <span class="badge badge-info">${currentCoach.style}</span>
              <span class="badge badge-neutral">${currentCoach.temperament || "😌 Calmo"}</span>
            </div>
          </div>
          <div style="text-align:right;font-size:0.84rem;">
            <div>Bônus OVR Total: <strong class="pos-val">+${totalOvrBonus.toFixed(2)}</strong> <small class="muted">(Base +${currentCoach.ovrBonus.toFixed(1)} | Evolução +${prog.evolvedOvr.toFixed(2)})</small></div>
            <div>Salário atual: <strong class="neg-val">${formatMoney(effSal)}/rod.</strong></div>
          </div>
        </div>
        <p class="muted" style="font-size:0.82rem;margin-bottom:8px;">${currentCoach.desc}</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-bottom:10px;font-size:0.8rem;">
          <div>🏅 Vitórias no clube: <strong>${prog.winsAtClub}</strong></div>
          <div>📊 Vitórias na carreira: <strong>${totalWins}</strong></div>
          <div>📐 Formação preferida: <strong>${currentCoach.prefForm || "Flexível"}</strong></div>
          <div>🏟️ Ex-clubes: <strong>${currentCoach.prevClubs || "Base"}</strong></div>
        </div>
        <div style="background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.2);border-radius:8px;padding:8px 10px;">
          <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:5px;">
            <span>Progresso de Evolução (Nv.${prog.level}/${prog.maxLevel})</span>
            <span>${prog.pct}%</span>
          </div>
          <div class="progress-track" style="height:8px;margin-bottom:5px;">
            <div class="progress-fill" style="width:${prog.pct}%;background:#22c55e;"></div>
          </div>
          <div class="muted" style="font-size:0.76rem;">${nextText}</div>
        </div>
      </div>
    `;
  }

  // Mapa de técnicos empregados em outros clubes
  const rivalAssignments = getRivalCoachAssignments();
  const employedMap = new Map();
  rivalAssignments.forEach(item => {
    if (item.isCatalog && item.coach) employedMap.set(item.coach.id, item);
  });

  // 2. Mercado de Técnicos
  const filteredCoaches = COACHES_CATALOG.filter(c => {
    const emp = employedMap.get(c.id);
    if (coachMarketFilter === "free") return !emp || c.id === state.coachId;
    if (coachMarketFilter === "employed") return Boolean(emp);
    return true;
  });

  document.getElementById("coaches-list").innerHTML = filteredCoaches.map(c => {
    const isCurrent = c.id === state.coachId;
    const emp = employedMap.get(c.id);
    const cProg = typeof getCoachProgressionInfo === "function"
      ? getCoachProgressionInfo(c.id, state)
      : { level: getCoachLevel(c.id), winsAtClub: 0, evolved: false, evolvedOvr: 0 };
    const totalWins = (c.careerWins || 0) + cProg.winsAtClub;
    const effSal = getEffectiveStaffSalary(c.salary);
    const buyoutMult = emp ? 1.35 : 1.0;
    const effHire = Math.round((c.hireCost * wageScale * buyoutMult) / 5000) * 5000;
    const effOvr = c.ovrBonus + cProg.evolvedOvr;
    const req = checkCoachRequirements(c);
    const clubTag = emp
      ? `<span class="badge badge-warning">🏟️ No ${emp.club.name}</span>`
      : (!isCurrent ? `<span class="badge badge-success">Livre</span>` : "");
    const safeClubName = emp ? emp.club.name.replace(/'/g, "") : "";
    return `
      <div class="offer-card ${isCurrent ? "active" : ""}">
        <div>
          <h4>
            ${c.name}
            ${isCurrent ? `<span class="badge badge-success">Atual • Nv.${cProg.level}</span>` : `<span class="badge badge-neutral">${c.style}</span>`}
            ${cProg.evolved ? `<span class="badge badge-info">📈 +${cProg.evolvedOvr.toFixed(2)}</span>` : ""}
            ${clubTag}
          </h4>
          <p>${c.desc}</p>
          <p style="margin-top:3px;font-size:0.78rem;">
            ${c.temperament || "😌 Calmo"} &bull; Vitórias: <strong>${totalWins}</strong>
            ${c.prefForm ? ` &bull; Gosta de: <strong>${c.prefForm}</strong>` : ""}
          </p>
          <p style="margin-top:3px;color:#e2e8f0;">
            Salário: <strong class="neg-val">${formatMoney(effSal)}/rod.</strong> &bull;
            Bônus OVR: <strong>+${effOvr.toFixed(2)}</strong>
            ${effHire > 0 && !isCurrent ? ` &bull; ${emp ? "Multa + Luvas" : "Luvas"}: <strong>${formatMoney(effHire)}</strong>` : ""}
          </p>
          ${!isCurrent && !req.ok ? `<p style="margin-top:3px;font-size:0.76rem;" class="neg-val">${req.msg}</p>` : ""}
        </div>
        <button class="btn ${isCurrent ? "btn-secondary" : "btn-primary"} btn-sm" onclick="hireCoach('${c.id}', ${buyoutMult}, '${safeClubName}')" ${isCurrent || !req.ok || state.cash < effHire ? "disabled" : ""}>
          ${isCurrent ? "No Cargo" : !req.ok ? "🔒 Recusa" : emp ? `💸 Tirar (${formatMoney(effHire)})` : effHire > 0 ? `Contratar (${formatMoney(effHire)})` : "Assumir"}
        </button>
      </div>
    `;
  }).join("");

  // 3. Técnicos dos Outros Times
  const rivalCountEl = document.getElementById("rival-coaches-count");
  if (rivalCountEl) rivalCountEl.textContent = `${rivalAssignments.length} clubes`;
  const rivalListEl = document.getElementById("rival-coaches-list");
  if (rivalListEl) {
    rivalListEl.innerHTML = rivalAssignments.map(item => {
      const c = item.club;
      const t = item.coach;
      const req = item.isCatalog ? checkCoachRequirements(t) : { ok: false };
      const buyoutCost = item.isCatalog ? Math.round((t.hireCost * wageScale * 1.35) / 5000) * 5000 : 0;
      const safeName = c.name.replace(/'/g, "");
      const actionBtn = item.isCatalog
        ? `<button class="btn btn-primary btn-sm" onclick="hireCoach('${t.id}', 1.35, '${safeName}')" ${!req.ok || state.cash < buyoutCost ? "disabled" : ""} title="${!req.ok ? req.msg : "Pagar multa rescisória"}">${!req.ok ? "🔒 Recusa" : `💸 Multa ${formatMoney(buyoutCost)}`}</button>`
        : `<span class="badge badge-neutral">Contrato Fixo</span>`;
      return `
        <div class="offer-card">
          <div>
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:3px;">
              ${renderCrestSVG(c.crest, c.short, 24)}
              <strong>${c.name}</strong>
              <span class="badge badge-neutral">${item.divLabel}</span>
            </div>
            <p style="margin:2px 0;color:#e2e8f0;font-size:0.84rem;">
              👔 <strong>${t.name}</strong> &bull; ${t.style} &bull; ${t.temperament || "😌 Calmo"}
            </p>
            <p class="muted" style="font-size:0.76rem;margin:0;">
              Bônus OVR: <strong>+${(t.ovrBonus || 0).toFixed(1)}</strong> &bull; Vitórias na carreira: <strong>${t.careerWins || 0}</strong>
            </p>
          </div>
          ${actionBtn}
        </div>
      `;
    }).join("");
  }

  // 4. Sub-aba 2: Comissão Técnica (Líder da Área + Equipe de Suporte 0..3)
  let totalLeaders = 0;
  let totalSupport = 0;
  STAFF_CATALOG.forEach(s => {
    if (state.staff[s.id]) {
      totalLeaders++;
      totalSupport += getStaffSupportCount(s.id);
    }
  });
  const teamSumEl = document.getElementById("staff-team-summary");
  if (teamSumEl) teamSumEl.textContent = `${totalLeaders}/${STAFF_CATALOG.length} líderes • ${totalSupport} auxiliares`;

  document.getElementById("staff-list").innerHTML = STAFF_CATALOG.map(s => {
    const hired = Boolean(state.staff[s.id]);
    const effSal = getEffectiveStaffSalary(s.salary);
    const effHire = Math.round((s.hireCost * wageScale) / 5000) * 5000;
    const supInfo = (typeof STAFF_SUPPORT_INFO !== "undefined" && STAFF_SUPPORT_INFO[s.id])
      ? STAFF_SUPPORT_INFO[s.id]
      : { role: "Auxiliar", max: 3, bonusText: "Reforça o departamento" };
    const supCount = getStaffSupportCount(s.id);
    const supSalEach = Math.round((effSal * 0.35) / 500) * 500;
    const supHireFee = Math.max(5000, Math.round((s.hireCost * wageScale * 0.30) / 5000) * 5000);
    return `
      <div class="offer-card ${hired ? "active" : ""}" style="flex-direction:column;align-items:stretch;gap:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div>
            <h4>${s.name} ${hired ? '<span class="badge badge-success">Líder Ativo</span>' : '<span class="badge badge-neutral">Sem Líder</span>'}</h4>
            <p>${s.desc}</p>
            <p style="margin-top:4px;color:#e2e8f0;font-size:0.82rem;">
              Salário do Líder: <strong class="neg-val">${formatMoney(effSal)}/rod.</strong>
              ${!hired ? ` &bull; Contratação: <strong>${formatMoney(effHire)}</strong>` : ""}
            </p>
          </div>
          <button class="btn ${hired ? "btn-danger" : "btn-primary"} btn-sm" onclick="toggleStaff('${s.id}')" ${!hired && state.cash < effHire ? "disabled" : ""}>
            ${hired ? "Demitir Líder" : `Contratar Líder (${formatMoney(effHire)})`}
          </button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding-top:8px;border-top:1px solid rgba(148,163,184,0.18);">
          <div style="font-size:0.8rem;">
            <strong>👥 Equipe de Suporte (${supInfo.role}): ${supCount}/${supInfo.max}</strong>
            <div class="muted" style="font-size:0.75rem;">${supInfo.bonusText} &bull; ${formatMoney(supSalEach)}/rod. cada ${hired ? `• Taxa +1: ${formatMoney(supHireFee)}` : "(contrate o Líder primeiro)"}</div>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="changeStaffSupport('${s.id}', -1)" ${!hired || supCount <= 0 ? "disabled" : ""}>−1</button>
            <span class="badge badge-info">${supCount}/${supInfo.max}</span>
            <button type="button" class="btn btn-primary btn-sm" onclick="changeStaffSupport('${s.id}', 1)" ${!hired || supCount >= supInfo.max || state.cash < supHireFee ? "disabled" : ""}>+1 Auxiliar</button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  // 5. Sub-aba 3: Operação do Clube (Funcionários Administrativos)
  const opsListEl = document.getElementById("club-ops-list");
  const opsSumEl = document.getElementById("club-ops-summary");
  const opsAlertEl = document.getElementById("club-ops-alert");
  if (opsListEl && typeof CLUB_OPS_CATALOG !== "undefined") {
    let totalOps = 0;
    let totalOpsSal = 0;
    CLUB_OPS_CATALOG.forEach(op => {
      const cnt = getClubOpsCount(op.id);
      totalOps += cnt;
      totalOpsSal += cnt * getEffectiveStaffSalary(op.baseSalary);
    });
    if (opsSumEl) opsSumEl.textContent = `${totalOps} funcionário(s) • ${formatMoney(totalOpsSal)}/rod.`;

    const cleanReq = Math.max(0, (state.infra.stadium || 1) - 1);
    const cleanNow = getClubOpsCount("cleaning");
    if (opsAlertEl) {
      opsAlertEl.innerHTML = (cleanReq > 0 && cleanNow < cleanReq)
        ? `<div class="alert-banner danger" style="margin:0;">🧹 Atenção: sua Arena (Nível ${state.infra.stadium}) precisa de pelo menos <strong>${cleanReq} funcionário(s) de Limpeza</strong> (você tem ${cleanNow}). Sem isso, a torcida reclama nos jogos em casa!</div>`
        : `<div class="alert-banner" style="margin:0;border-color:rgba(34,197,94,0.4);background:rgba(34,197,94,0.08);">✅ Operação equilibrada! Juros atuais de empréstimo: <strong>${Math.round(getEffectiveLoanInterestRate() * 100)}%/rod.</strong> &bull; Desconto em manutenção: <strong>-${getClubOpsCount("finance") * 3}%</strong>.</div>`;
    }

    opsListEl.innerHTML = CLUB_OPS_CATALOG.map(op => {
      const cnt = getClubOpsCount(op.id);
      const salEach = getEffectiveStaffSalary(op.baseSalary);
      const hireFee = Math.max(5000, Math.round((op.hireCost * wageScale) / 5000) * 5000);
      return `
        <div class="offer-card ${cnt > 0 ? "active" : ""}">
          <div>
            <h4>${op.icon} ${op.name} <span class="badge ${cnt > 0 ? "badge-success" : "badge-neutral"}">${cnt}/${op.max}</span></h4>
            <p>${op.desc}</p>
            <p style="margin-top:4px;font-size:0.8rem;color:#93c5fd;">✨ Efeito: <strong>${op.effectText}</strong></p>
            <p style="margin-top:3px;font-size:0.8rem;color:#e2e8f0;">
              Salário: <strong class="neg-val">${formatMoney(salEach)}/rod.</strong> cada (Total setor: <strong>${formatMoney(salEach * cnt)}/rod.</strong>) &bull; Contratação: <strong>${formatMoney(hireFee)}</strong>
            </p>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="changeClubOps('${op.id}', -1)" ${cnt <= 0 ? "disabled" : ""}>−1</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="changeClubOps('${op.id}', 1)" ${cnt >= op.max || state.cash < hireFee ? "disabled" : ""}>+1 Contratar</button>
          </div>
        </div>
      `;
    }).join("");
  }

  setStaffSubView(staffSubView);
}

function normalizeSearchText(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function renderMarketAndYouth() {
  const windowOpen = isTransferWindowOpen();
  const nextWin = getNextTransferWindowRound();
  const winBadge = document.getElementById("market-window-badge");
  const winHint = document.getElementById("market-window-hint");
  if (winBadge) {
    if (windowOpen) {
      winBadge.textContent = `🟢 Janela ABERTA (R${state.round})`;
      winBadge.className = "badge badge-success";
      if (winHint) {
        winHint.textContent = isSquadFull()
          ? `🚫 Elenco cheio (${state.squad.length}/${GAME_CONFIG.MAX_SQUAD_SIZE})! Vá em Elenco & Tática para vender jogadores antes de contratar.`
          : "Aproveite! Janelas abrem nas rodadas 1–2 e 7–8. Pesquise pelo nome para buscar craques, lendas e atletas de outros clubes.";
      }
    } else {
      winBadge.textContent = nextWin ? `🔒 Janela FECHADA (reabre na R${nextWin})` : "🔒 Janela FECHADA até a próxima temporada";
      winBadge.className = "badge badge-danger";
      if (winHint) {
        winHint.textContent = isSquadFull()
          ? `🚫 Elenco cheio (${state.squad.length}/${GAME_CONFIG.MAX_SQUAD_SIZE})! Venda jogadores em Elenco & Tática para aliviar a folha e abrir vagas.`
          : "Compras no mercado estão fechadas nesta rodada. Você ainda pode pesquisar atletas, revelar/subir jovens na Base e vender jogadores!";
      }
    }
  }

  const tbody = document.querySelector("#market-table tbody");
  const mq = normalizeSearchText(marketSearchQuery);
  const filtered = state.market.filter(p => {
    if (marketFilter !== "ALL" && p.pos !== marketFilter) return false;
    if (mq) {
      const hay = normalizeSearchText(`${p.name} ${getPlayerRole(p)}`);
      if (!hay.includes(mq)) return false;
    }
    return true;
  });

  const marketRowsHtml = filtered.map(p => {
    const effPrice = getEffectiveMarketPrice(p);
    const hasDiscount = effPrice < p.value;
    const role = getPlayerRole(p);
    const canBuy = windowOpen && state.cash >= effPrice && !isSquadFull();
    return `
      <tr>
        <td><span class="pos-tag pos-${p.pos}" title="${ROLE_LABELS[role] || role}">${role}</span></td>
        <td><span class="player-name-cell">${renderFlagSVG(p.nat)}<button type="button" class="player-link" onclick="openPlayerDetail('market','${p.id}')">${p.name}</button></span></td>
        <td>${p.age}</td>
        <td><span class="ovr-pill">${p.ovr}</span></td>
        <td><span class="badge badge-info">${p.pot}</span></td>
        <td>${formatMoney(p.salary)}</td>
        <td><strong>${formatMoney(effPrice)}</strong>${hasDiscount ? ' <span class="badge badge-success">-10%</span>' : ""}</td>
        <td>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" onclick="buyPlayer('${p.id}')" ${!canBuy ? "disabled" : ""} title="${!windowOpen ? "Janela de transferências fechada" : ""}">
              ${windowOpen ? "Comprar" : "🔒"}
            </button>
            <button class="btn btn-secondary btn-sm" onclick="openNegotiationModal('${p.id}')" ${!windowOpen ? "disabled" : ""} title="Propor valor e salário diretamente ao jogador">
              🤝 Negociar
            </button>
            <button class="btn btn-ghost btn-sm" onclick="loanInMarketPlayer('${p.id}')" ${!windowOpen || isSquadFull() ? "disabled" : ""} title="Pegar emprestado por 1 temporada pagando taxa reduzida + salário">
              🔁 Empréstimo
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join("");

  let worldRowsHtml = "";
  if (mq.length > 0) {
    _lastWorldEntriesCache = buildWorldCatalogEntries();
    const seenMarketNames = new Set(filtered.map(p => normalizeSearchText(p.name)));
    const seenGlobalNames = new Set();
    const worldMatches = _lastWorldEntriesCache.filter(entry => {
      const p = entry.player;
      if (marketFilter !== "ALL" && p.pos !== marketFilter) return false;
      const pNorm = normalizeSearchText(p.name);
      if (seenMarketNames.has(pNorm) || seenGlobalNames.has(pNorm)) return false;
      const hay = normalizeSearchText(`${p.name} ${entry.club.name} ${entry.league || ""} ${getPlayerRole(p)}`);
      if (!hay.includes(mq)) return false;
      seenGlobalNames.add(pNorm);
      return true;
    });

    worldMatches.sort((a, b) => {
      const aName = normalizeSearchText(a.player.name);
      const bName = normalizeSearchText(b.player.name);
      const aStarts = aName.startsWith(mq) ? 1 : 0;
      const bStarts = bName.startsWith(mq) ? 1 : 0;
      if (bStarts !== aStarts) return bStarts - aStarts;
      return b.player.ovr - a.player.ovr;
    });

    if (worldMatches.length > 0) {
      const mult = state.staff && state.staff.scout ? 1.15 : 1.25;
      const shown = worldMatches.slice(0, 40);
      const headerRow = `
        <tr style="background:rgba(59,130,246,0.10);">
          <td colspan="8" style="font-size:0.78rem;font-weight:700;color:#93c5fd;">
            🌍 Busca Global — Clubes, Craques Internacionais &amp; Lendas (${worldMatches.length} encontrado(s)${worldMatches.length > 40 ? ", exibindo top 40" : ""})
          </td>
        </tr>
      `;
      const rows = shown.map(entry => {
        const p = entry.player;
        const c = entry.club;
        const role = getPlayerRole(p);
        const offerPrice = entry.isWorldStar
          ? p.value
          : Math.round((p.value * mult) / 10000) * 10000;
        const canBuy = !entry.isMine && windowOpen && state.cash >= offerPrice && !isSquadFull();
        const encodedKey = safeAttrEncode(entry.key);
        const badgeTag = p.isLegend
          ? ' <span class="badge badge-warning">🏛️ Lenda</span>'
          : entry.isWorldStar
            ? ' <span class="badge badge-warning">⭐ Craque</span>'
            : "";
        const actionsHtml = entry.isMine
          ? `<span class="badge badge-success">✅ No Elenco</span>`
          : `
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              <button class="btn btn-primary btn-sm" onclick="makeWorldOffer('${encodedKey}')" ${!canBuy ? "disabled" : ""} title="${!windowOpen ? "Janela de transferências fechada" : "Contratar direto"}">
                ${windowOpen ? "Comprar" : "🔒"}
              </button>
              <button class="btn btn-secondary btn-sm" onclick="openWorldNegotiationModal('${encodedKey}')" ${!windowOpen ? "disabled" : ""} title="Negociar valor e salário com o jogador">
                🤝 Negociar
              </button>
            </div>
          `;
        return `
          <tr>
            <td><span class="pos-tag pos-${p.pos}" title="${ROLE_LABELS[role] || role}">${role}</span></td>
            <td>
              <span class="player-name-cell">
                ${renderFlagSVG(p.nat)}
                <button type="button" class="player-link" onclick="openPlayerDetail('world','${encodedKey}')">${p.name}</button>
                ${badgeTag}
              </span>
              <div class="muted" style="font-size:0.72rem;margin-top:2px;">${c.name}</div>
            </td>
            <td>${p.age}</td>
            <td><span class="ovr-pill">${p.ovr}</span></td>
            <td><span class="badge badge-info">${p.pot || p.ovr}</span></td>
            <td>${formatMoney(p.salary)}</td>
            <td><strong>${formatMoney(offerPrice)}</strong></td>
            <td>${actionsHtml}</td>
          </tr>
        `;
      }).join("");
      worldRowsHtml = headerRow + rows;
    }
  }

  tbody.innerHTML = (!marketRowsHtml && !worldRowsHtml)
    ? `<tr><td colspan="8" class="muted">Nenhum jogador encontrado para "${marketSearchQuery || "este filtro"}". Tente outro nome, clube ou posição.</td></tr>`
    : (marketRowsHtml + worldRowsHtml);

  // Painel da Base
  document.getElementById("youth-level-badge").textContent = `Nível ${state.infra.youth}`;
  const youthPanel = document.getElementById("youth-panel");
  const yLvl = INFRA_CATALOG.youth.levels[state.infra.youth - 1];

  if (state.youthCandidate) {
    const y = state.youthCandidate;
    const sellImmediate = Math.round(y.value * 0.85);
    youthPanel.innerHTML = `
      <div class="youth-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="player-name-cell">${renderFlagSVG(y.nat)}<strong>${y.name}</strong></span>
          <span class="pos-tag pos-${y.pos}">${getPlayerRole(y)}</span>
        </div>
        <div class="line-item"><span>Idade</span><strong>${y.age} anos</strong></div>
        <div class="line-item"><span>Força / Potencial</span><strong>OVR ${y.ovr} / POT ${y.pot}</strong></div>
        <div class="line-item"><span>Salário Profissional</span><strong>${formatMoney(y.salary)}/rod.</strong></div>
        <div class="line-item"><span>Valor de Mercado</span><strong class="pos-val">${formatMoney(y.value)}</strong></div>
        <div style="display:flex;gap:8px;margin-top:12px;">
          <button class="btn btn-primary btn-sm" style="flex:1" onclick="promoteYouth()">Promover ao Elenco</button>
          <button class="btn btn-secondary btn-sm" style="flex:1" onclick="sellYouthImmediate()">Vender (${formatMoney(sellImmediate)})</button>
        </div>
      </div>
    `;
  } else {
    youthPanel.innerHTML = `
      <div class="youth-card">
        <p class="muted" style="margin-bottom:10px;">
          Nível atual: <strong>${yLvl.label}</strong> (revela atletas entre OVR ${yLvl.minOvr} e ${yLvl.maxOvr}).
        </p>
        <button class="btn btn-primary btn-lg" onclick="scoutYouth()" ${state.youthCooldown > 0 || state.cash < 45000 ? "disabled" : ""}>
          ${state.youthCooldown > 0 ? `Nova peneira em ${state.youthCooldown} rodada(s)` : "🔍 Fazer Peneira na Base (R$ 45.000)"}
        </button>
      </div>
    `;
  }
  renderIncomingOffersAndLoans();
}

// ===================== PACOTE 1: PROPOSTAS, EMPRÉSTIMOS & CONTRATOS =====================
function processEndOfSeasonContractsAndLoans() {
  if (!state) return;
  // 1. Retorno de jogadores emprestados para fora (evoluídos!)
  if (Array.isArray(state.loanedOutPlayers) && state.loanedOutPlayers.length > 0) {
    state.loanedOutPlayers.forEach(lp => {
      const gain = randInt(2, 4);
      const maxCap = typeof getMaxOvrCap === "function" ? getMaxOvrCap() : 99;
      const targetPot = Math.max(lp.pot || lp.ovr + 4, lp.ovr + gain);
      lp.ovr = Math.min(maxCap, Math.min(targetPot, lp.ovr + gain));
      lp.age = (lp.age || 19) + 1;
      lp.energy = 98;
      lp.starter = false;
      lp.matchesPlayed = 0;
      lp.goals = 0;
      lp.value = Math.round((lp.value * (1 + gain * 0.12)) / 10000) * 10000;
      delete lp.loanedToClub;
      state.squad.push(lp);
      addNews(`🔁 RETORNO DE EMPRÉSTIMO! ${lp.name} voltou do empréstimo com +${gain} OVR (agora OVR ${lp.ovr})!`);
    });
    state.loanedOutPlayers = [];
  }

  // 2. Fim de empréstimos recebidos (loanIn)
  const returningLoans = state.squad.filter(p => p.loanIn);
  if (returningLoans.length > 0) {
    state.squad = state.squad.filter(p => !p.loanIn);
    addNews(`🔁 Fim de empréstimo: ${returningLoans.map(p => p.name).join(", ")} retornou(ram) ao clube de origem.`);
  }

  // 3. Decremento de contratos e saída de graça de quem venceu
  const expiredNames = [];
  const nextSquad = [];
  state.squad.forEach(p => {
    const curr = typeof p.contractSeasons === "number" ? p.contractSeasons : 2;
    p.contractSeasons = curr - 1;
    if (p.contractSeasons <= 0 && nextSquad.length + (state.squad.length - expiredNames.length - nextSquad.length) > 13) {
      expiredNames.push(p.name);
    } else {
      if (p.contractSeasons <= 0) p.contractSeasons = 1; // renovação emergencial para não faltar time
      nextSquad.push(p);
    }
  });
  state.squad = nextSquad;
  if (expiredNames.length > 0) {
    addNews(`📄 FIM DE CONTRATO! ${expiredNames.join(", ")} saiu(ram) de graça por falta de renovação!`);
  }
  state.incomingOffers = [];
  if (typeof autoFixStarters === "function") autoFixStarters();
}

function renderIncomingOffersAndLoans() {
  const offers = Array.isArray(state.incomingOffers) ? state.incomingOffers : [];
  const offBadge = document.getElementById("incoming-offers-badge");
  const offList = document.getElementById("incoming-offers-list");
  if (offBadge) {
    offBadge.textContent = `${offers.length} oferta(s)`;
    offBadge.className = `badge ${offers.length > 0 ? "badge-warning" : "badge-neutral"}`;
  }
  if (offList) {
    if (offers.length === 0) {
      offList.innerHTML = `<p class="muted" style="font-size:0.82rem;">Nenhuma proposta recebida no momento. Jogue rodadas para outros clubes observarem seu elenco!</p>`;
    } else {
      offList.innerHTML = offers.map(o => {
        const counterVal = Math.round((o.offerPrice * 1.2) / 10000) * 10000;
        return `
          <div class="offer-card active" style="flex-direction:column;align-items:stretch;gap:8px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
              <div>
                <h4 style="margin:0 0 3px;">${o.buyerClub} <span class="badge badge-info">${o.buyerLeague}</span></h4>
                <p style="margin:0;font-size:0.84rem;">Quer comprar <strong>${o.playerName}</strong> (${o.playerPos} • OVR ${o.playerOvr} • ${o.playerAge}a)</p>
                <p class="muted" style="margin:2px 0 0;font-size:0.78rem;">Oferta: <strong class="pos-val">${formatMoney(o.offerPrice)}</strong> (valor de mercado: ${formatMoney(o.baseValue)})</p>
              </div>
              <strong class="pos-val" style="font-size:1.05rem;">${formatMoney(o.offerPrice)}</strong>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary btn-sm" onclick="acceptIncomingOffer('${o.id}')">✅ Aceitar (${formatMoney(o.offerPrice)})</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="counterIncomingOffer('${o.id}')" ${o.counterTried ? "disabled" : ""}>💬 Pedir +20% (${formatMoney(counterVal)})</button>
              <button type="button" class="btn btn-danger btn-sm" onclick="rejectIncomingOffer('${o.id}')">❌ Recusar</button>
            </div>
          </div>
        `;
      }).join("");
    }
  }

  const loanedOut = Array.isArray(state.loanedOutPlayers) ? state.loanedOutPlayers : [];
  const loanedIn = (state.squad || []).filter(p => p.loanIn);
  const loanBadge = document.getElementById("loans-summary-badge");
  const loanList = document.getElementById("loans-panel-list");
  if (loanBadge) loanBadge.textContent = `${loanedOut.length} cedido(s) • ${loanedIn.length} recebido(s)`;
  if (loanList) {
    if (loanedOut.length === 0 && loanedIn.length === 0) {
      loanList.innerHTML = `<p class="muted" style="font-size:0.82rem;">Nenhum empréstimo ativo. Você pode clicar em <strong>🔁 Emprestar</strong> nos jovens reservas do Elenco ou <strong>🔁 Empréstimo</strong> no Mercado.</p>`;
    } else {
      const outHtml = loanedOut.map(p => `
        <div class="offer-card">
          <div>
            <h4>📤 ${p.name} <span class="badge badge-info">Emprestado ao ${p.loanedToClub || "Clube Parceiro"}</span></h4>
            <p class="muted" style="font-size:0.78rem;">${p.pos} • OVR ${p.ovr} • ${p.age}a • Você paga só 30% (${formatMoney(Math.round(p.salary * 0.3))}/rod.) • Volta com +2 a +4 OVR na próxima temporada!</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" onclick="recallLoanedPlayer('${p.id}')">Chamar de Volta</button>
        </div>
      `).join("");
      const inHtml = loanedIn.map(p => `
        <div class="offer-card active">
          <div>
            <h4>📥 ${p.name} <span class="badge badge-success">Recebido por Empréstimo</span></h4>
            <p class="muted" style="font-size:0.78rem;">${p.pos} • OVR ${p.ovr} • ${p.age}a • Salário: ${formatMoney(p.salary)}/rod. • Permanece até o fim desta temporada.</p>
          </div>
        </div>
      `).join("");
      loanList.innerHTML = outHtml + inHtml;
    }
  }
}

function acceptIncomingOffer(offerId) {
  const offers = state.incomingOffers || [];
  const offer = offers.find(o => o.id === offerId);
  if (!offer) return;
  if (state.squad.length <= 12) {
    showToast("Você precisa manter pelo menos 12 jogadores no elenco!");
    return;
  }
  const idx = state.squad.findIndex(p => p.id === offer.playerId);
  if (idx < 0) {
    state.incomingOffers = offers.filter(o => o.id !== offerId);
    saveState();
    renderAll();
    return;
  }
  const player = state.squad[idx];
  state.squad.splice(idx, 1);
  state.cash += offer.offerPrice;
  state.transferNetRound += offer.offerPrice;
  state.incomingOffers = offers.filter(o => o.id !== offerId && o.playerId !== offer.playerId);
  if (player.isStar) {
    state.morale = clamp(state.morale - 6, 15, 100);
  }
  if (typeof autoFixStarters === "function") autoFixStarters();
  addNews(`💰 VENDA FECHADA! ${player.name} foi vendido ao ${offer.buyerClub} por ${formatMoney(offer.offerPrice)}!`);
  showToast(`✅ ${player.name} vendido por ${formatMoney(offer.offerPrice)}!`);
  saveState();
  renderAll();
}

function counterIncomingOffer(offerId) {
  const offers = state.incomingOffers || [];
  const offer = offers.find(o => o.id === offerId);
  if (!offer || offer.counterTried) return;
  offer.counterTried = true;
  const newPrice = Math.round((offer.offerPrice * 1.2) / 10000) * 10000;
  if (Math.random() < 0.55) {
    offer.offerPrice = newPrice;
    showToast(`🔥 ${offer.buyerClub} ACEITOU a contraproposta de ${formatMoney(newPrice)}! Clique em Aceitar para fechar.`);
  } else {
    state.incomingOffers = offers.filter(o => o.id !== offerId);
    showToast(`❌ ${offer.buyerClub} achou caro (${formatMoney(newPrice)}) e retirou a proposta!`);
  }
  saveState();
  renderAll();
}

function rejectIncomingOffer(offerId) {
  const offers = state.incomingOffers || [];
  const offer = offers.find(o => o.id === offerId);
  if (!offer) return;
  state.incomingOffers = offers.filter(o => o.id !== offerId);
  if (offer.offerPrice >= offer.baseValue * 1.2) {
    state.teamMorale = clamp((state.teamMorale ?? 75) - 2, 10, 100);
    showToast(`❌ Proposta recusada! ${offer.playerName} ficou um pouco frustrado (-2% Moral Interna).`);
  } else {
    showToast(`❌ Proposta do ${offer.buyerClub} recusada.`);
  }
  saveState();
  renderAll();
}

function loanOutPlayer(playerId) {
  const idx = state.squad.findIndex(p => p.id === playerId);
  if (idx < 0) return;
  const p = state.squad[idx];
  if (p.starter || p.loanIn || p.age > 23 || state.squad.length < 14) {
    showToast("Só é possível emprestar reservas até 23 anos mantendo pelo menos 13 atletas no elenco.");
    return;
  }
  const partner = (typeof LOAN_PARTNER_CLUBS !== "undefined")
    ? LOAN_PARTNER_CLUBS[Math.floor(Math.random() * LOAN_PARTNER_CLUBS.length)]
    : "Clube Parceiro";
  if (!confirm(`Emprestar ${p.name} (OVR ${p.ovr}, ${p.age}a) ao ${partner} até o fim da temporada?\n\n• Você economiza 70% do salário dele.\n• Ele retorna na próxima temporada com +2 a +4 OVR!`)) {
    return;
  }
  state.squad.splice(idx, 1);
  if (!Array.isArray(state.loanedOutPlayers)) state.loanedOutPlayers = [];
  state.loanedOutPlayers.push({ ...p, starter: false, loanedToClub: partner });
  addNews(`🔁 EMPRÉSTIMO! ${p.name} foi emprestado ao ${partner} para ganhar rodagem (+2 a +4 OVR no retorno).`);
  showToast(`🔁 ${p.name} emprestado ao ${partner}!`);
  saveState();
  renderAll();
}

function recallLoanedPlayer(playerId) {
  if (!Array.isArray(state.loanedOutPlayers)) return;
  const idx = state.loanedOutPlayers.findIndex(p => p.id === playerId);
  if (idx < 0) return;
  if (isSquadFull()) {
    showToast("Elenco cheio! Libere uma vaga antes de chamar de volta.");
    return;
  }
  const p = state.loanedOutPlayers.splice(idx, 1)[0];
  delete p.loanedToClub;
  state.squad.push(p);
  showToast(`✅ ${p.name} chamado de volta ao elenco!`);
  saveState();
  renderAll();
}

function loanInMarketPlayer(marketId) {
  if (!isTransferWindowOpen()) {
    showToast("🔒 Janela de transferências fechada!");
    return;
  }
  if (isSquadFull()) {
    showToast(`🚫 Elenco cheio (${state.squad.length}/${GAME_CONFIG.MAX_SQUAD_SIZE})!`);
    return;
  }
  const p = state.market.find(x => x.id === marketId);
  if (!p) return;
  const loanFee = p.age <= 22 ? 0 : Math.max(20000, Math.round((p.value * 0.08) / 5000) * 5000);
  if (state.cash < loanFee) {
    showToast(`Caixa insuficiente para taxa de empréstimo (${formatMoney(loanFee)})!`);
    return;
  }
  if (!confirm(`Trazer ${p.name} (OVR ${p.ovr}) por EMPRÉSTIMO até o fim da temporada?\n\n• Taxa de empréstimo: ${loanFee > 0 ? formatMoney(loanFee) : "GRÁTIS (jovem)"}\n• Salário: ${formatMoney(p.salary)}/rod.`)) {
    return;
  }
  state.cash -= loanFee;
  state.transferNetRound -= loanFee;
  state.market = state.market.filter(x => x.id !== p.id);
  state.squad.push({ ...p, starter: false, loanIn: true, loanFrom: "Mercado", contractSeasons: 1 });
  addNews(`🔁 REFORÇO POR EMPRÉSTIMO! ${p.name} (OVR ${p.ovr}) chegou por 1 temporada (taxa ${formatMoney(loanFee)}).`);
  showToast(`🔁 ${p.name} chegou por empréstimo!`);
  saveState();
  renderAll();
}

function renewPlayerContract(playerId) {
  const p = state.squad.find(x => x.id === playerId);
  if (!p || p.loanIn) return;
  const terms = typeof getRenewalTerms === "function"
    ? getRenewalTerms(p)
    : { newSalary: Math.round((p.salary * 1.15) / 500) * 500, bonusFee: 25000, addSeasons: 2 };
  if (state.cash < terms.bonusFee) {
    showToast(`Caixa insuficiente para luvas de renovação (${formatMoney(terms.bonusFee)})!`);
    return;
  }
  if (!confirm(`Renovar contrato de ${p.name} (OVR ${p.ovr}) por +${terms.addSeasons} temporadas?\n\n• Salário atual: ${formatMoney(p.salary)}/rod. → Novo salário: ${formatMoney(terms.newSalary)}/rod.\n• Luvas de assinatura: ${formatMoney(terms.bonusFee)}`)) {
    return;
  }
  state.cash -= terms.bonusFee;
  state.transferNetRound -= terms.bonusFee;
  p.salary = terms.newSalary;
  p.contractSeasons = (typeof p.contractSeasons === "number" ? p.contractSeasons : 1) + terms.addSeasons;
  state.teamMorale = clamp((state.teamMorale ?? 75) + 1, 10, 100);
  addNews(`📄 RENOVAÇÃO! ${p.name} renovou contrato por +${terms.addSeasons} temporadas (salário ${formatMoney(terms.newSalary)}/rod.).`);
  showToast(`✅ Contrato de ${p.name} renovado!`);
  saveState();
  renderAll();
}

function renderFinances() {
  // Patrocínios
  const statusBadge = document.getElementById("sponsor-status-badge");
  statusBadge.textContent = state.sponsor
    ? `Ativo (${state.sponsor.roundsLeft} rod. restantes)`
    : "Sem contrato";
  statusBadge.className = `badge ${state.sponsor ? "badge-success" : "badge-warning"}`;

  const sponsorsEl = document.getElementById("sponsors-list");
  sponsorsEl.innerHTML = SPONSORS_CATALOG.map(s => {
    const isActive = state.sponsor && state.sponsor.id === s.id;
    const locked = state.morale < s.minMorale;
    const disabled = Boolean(state.sponsor) || locked;
    return `
      <div class="offer-card ${isActive ? "active" : ""}">
        <div>
          <h4>${s.name} ${isActive ? '<span class="badge badge-success">Atual</span>' : ""}</h4>
          <p>${s.desc}</p>
          <p style="margin-top:4px;color:#e2e8f0;">
            Fixo: <strong>${formatMoney(s.fixedPerRound)}/rod.</strong> &bull;
            Bônus vitória: <strong>${formatMoney(s.winBonus)}</strong> &bull;
            Duração: <strong>${s.duration} rod.</strong>
            ${s.minMorale > 0 ? ` &bull; Moral mín: ${s.minMorale}%` : ""}
          </p>
        </div>
        <button class="btn btn-primary btn-sm" onclick="signSponsor('${s.id}')" ${disabled ? "disabled" : ""}>
          ${isActive ? "Vigente" : locked ? `Moral < ${s.minMorale}%` : "Assinar"}
        </button>
      </div>
    `;
  }).join("");

  // Empréstimos
  document.getElementById("debt-badge").textContent = `Dívida: ${formatMoney(state.debt)}`;
  const interest = Math.round(state.debt * getEffectiveLoanInterestRate());
  document.getElementById("loan-panel").innerHTML = `
    <div class="offer-card">
      <div>
        <h4>Saldo Devedor Atual</h4>
        <p>Juros por rodada (8%): <strong class="neg-val">${formatMoney(interest)}</strong> &bull; Limite: ${formatMoney(GAME_CONFIG.MAX_LOAN_LIMIT)}</p>
      </div>
      <strong style="font-size:1.15rem;" class="${state.debt > 0 ? "neg-val" : "pos-val"}">${formatMoney(state.debt)}</strong>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button class="btn btn-secondary btn-sm" onclick="takeLoan(300000)" ${state.debt + 300000 > GAME_CONFIG.MAX_LOAN_LIMIT ? "disabled" : ""}>+ Pegar R$ 300.000</button>
      <button class="btn btn-secondary btn-sm" onclick="takeLoan(600000)" ${state.debt + 600000 > GAME_CONFIG.MAX_LOAN_LIMIT ? "disabled" : ""}>+ Pegar R$ 600.000</button>
      <button class="btn btn-primary btn-sm" onclick="payLoan(300000)" ${state.debt <= 0 || state.cash < Math.min(300000, state.debt) ? "disabled" : ""}>Quitar R$ 300.000</button>
      <button class="btn btn-primary btn-sm" onclick="payLoan(state.debt)" ${state.debt <= 0 || state.cash < state.debt ? "disabled" : ""}>Quitar Tudo</button>
    </div>
  `;

  // Histórico de DRE
  const tbody = document.querySelector("#dre-history-table tbody");
  if (state.dreHistory.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" class="muted">Nenhuma rodada concluída ainda.</td></tr>`;
  } else {
    tbody.innerHTML = [...state.dreHistory].reverse().map(d => `
      <tr>
        <td><strong>R${d.round}</strong></td>
        <td class="pos-val">${formatMoney(d.ticketRevenue)}</td>
        <td class="pos-val">${formatMoney(d.memberRevenue)}</td>
        <td class="pos-val">${formatMoney(d.sponsorAndPrizes)}</td>
        <td class="${d.transferNet >= 0 ? "pos-val" : "neg-val"}">${formatMoney(d.transferNet)}</td>
        <td class="neg-val">- ${formatMoney(d.fixedCosts)}</td>
        <td class="neg-val">- ${formatMoney(d.interestExpense)}</td>
        <td class="${d.netResult >= 0 ? "pos-val" : "neg-val"}"><strong>${formatMoney(d.netResult)}</strong></td>
        <td><strong>${formatMoney(d.endingCash)}</strong></td>
      </tr>
    `).join("");
  }

  // Gestão de Crise & Patrocínios Extras / Naming Rights (Fase 6)
  renderCrisisAndExtraSponsors();
}

function toggleDelayPayroll() {
  if (!state) return;
  state.delayPayrollNextRound = !state.delayPayrollNextRound;
  showToast(state.delayPayrollNextRound
    ? "⏳ Salários desta rodada serão ADIADOS (atenção: -14% Moral Interna!)."
    : "✅ Pagamento normal de salários restaurado.");
  saveState();
  renderFinances();
}

function payDelayedPayroll() {
  if (!state || !state.delayedPayrollDebt) return;
  if (state.cash < state.delayedPayrollDebt) {
    showToast("Caixa insuficiente para quitar toda a dívida salarial!");
    return;
  }
  const paid = state.delayedPayrollDebt;
  state.cash -= paid;
  state.delayedPayrollDebt = 0;
  state.delayedPayrollRounds = 0;
  state.teamMorale = clamp((state.teamMorale ?? 75) + 12, 10, 100);
  addNews(`💸 Salários atrasados quitados (${formatMoney(paid)})! Elenco aliviado (+12% Moral Interna)!`);
  showToast(`Salários atrasados quitados! +12% Moral Interna.`);
  saveState();
  renderAll();
}

function toggleCutCtBudget() {
  if (!state) return;
  state.cutCtBudget = !state.cutCtBudget;
  showToast(state.cutCtBudget
    ? "✂️ Manutenção do CT cortada em 50% (economiza caixa, mas reduz bônus do CT e aumenta risco de lesão!)."
    : "✅ Manutenção normal do CT restaurada (100% eficiência).");
  saveState();
  renderAll();
}

function signExtraSponsor(slotKey, offerId) {
  if (!state || typeof EXTRA_SPONSOR_SLOTS === "undefined") return;
  const slot = EXTRA_SPONSOR_SLOTS[slotKey];
  if (!slot) return;
  const offer = slot.offers.find(o => o.id === offerId);
  if (!offer) return;
  if (state.morale < (offer.minMorale || 0)) {
    showToast(`Este patrocinador exige Moral da Torcida ≥ ${offer.minMorale}%!`);
    return;
  }
  if (offer.minStadium && (state.infra.stadium || 1) < offer.minStadium) {
    showToast(`Exige Estádio Nível ${offer.minStadium}+!`);
    return;
  }
  if (!state.extraSponsors) state.extraSponsors = {};
  state.extraSponsors[slotKey] = {
    id: offer.id,
    name: offer.name,
    fixedPerRound: offer.fixedPerRound,
    roundsLeft: offer.duration,
    arenaName: offer.arenaName || null
  };
  if (offer.upfront) state.cash += offer.upfront;
  if (slotKey === "naming" && offer.arenaName) {
    state.stadiumName = offer.arenaName;
    addNews(`🏟️ NAMING RIGHTS! Estádio rebatizado para "${offer.arenaName}" (+${formatMoney(offer.upfront)} à vista + ${formatMoney(offer.fixedPerRound)}/rod.)!`);
    showToast(`🏟️ Naming Rights fechado! Novo nome: ${offer.arenaName}!`);
  } else {
    addNews(`🤝 Novo patrocínio (${slot.title}): ${offer.name} (+${formatMoney(offer.upfront)} à vista + ${formatMoney(offer.fixedPerRound)}/rod.)!`);
    showToast(`Contrato com ${offer.name} assinado!`);
  }
  saveState();
  renderAll();
}

function renderCrisisAndExtraSponsors() {
  const crisisEl = document.getElementById("crisis-management-panel");
  const crisisBadge = document.getElementById("crisis-status-badge");
  if (crisisEl) {
    const delayedDebt = state.delayedPayrollDebt || 0;
    const delayedR = state.delayedPayrollRounds || 0;
    if (crisisBadge) {
      crisisBadge.textContent = delayedDebt > 0 ? `Atraso: ${formatMoney(delayedDebt)} (${delayedR} rod.)` : state.cutCtBudget ? "Corte CT Ativo" : "Em Dia";
      crisisBadge.className = `badge ${delayedDebt > 0 || state.cutCtBudget ? "badge-danger" : "badge-success"}`;
    }
    crisisEl.innerHTML = `
      <div class="offer-card ${state.delayPayrollNextRound ? "active" : ""}" style="margin-bottom:10px;">
        <div>
          <h4>⏳ Atrasar Salários desta Rodada</h4>
          <p>Segura <strong>${formatMoney(getTotalPayroll())}</strong> no caixa agora, mas derruba a Moral Interna (-14%) e acumula dívida salarial.</p>
          ${delayedDebt > 0 ? `<p class="neg-val" style="margin-top:4px;"><strong>Dívida Salarial Atual: ${formatMoney(delayedDebt)} (${delayedR} rod. de atraso)</strong></p>` : ""}
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          <button type="button" class="btn ${state.delayPayrollNextRound ? "btn-danger" : "btn-secondary"} btn-sm" onclick="toggleDelayPayroll()">
            ${state.delayPayrollNextRound ? "Atraso Marcado ✓" : "Atrasar Folha"}
          </button>
          ${delayedDebt > 0 ? `<button type="button" class="btn btn-primary btn-sm" onclick="payDelayedPayroll()" ${state.cash < delayedDebt ? "disabled" : ""}>Quitar (${formatMoney(delayedDebt)})</button>` : ""}
        </div>
      </div>

      <div class="offer-card ${state.cutCtBudget ? "active" : ""}">
        <div>
          <h4>✂️ Cortar 50% da Manutenção do CT/Estádio</h4>
          <p>Economiza <strong class="pos-val">${formatMoney(Math.round(getInfraUpkeepTotal() * 0.5))}/rod.</strong> para realocar caixa, mas reduz bônus do CT pela metade e aumenta risco de lesões (+40%).</p>
        </div>
        <button type="button" class="btn ${state.cutCtBudget ? "btn-danger" : "btn-secondary"} btn-sm" onclick="toggleCutCtBudget()">
          ${state.cutCtBudget ? "Corte Ativo (Restaurar)" : "Cortar 50%"}
        </button>
      </div>
    `;
  }

  const extraEl = document.getElementById("extra-sponsors-panel");
  const extraBadge = document.getElementById("extra-sponsors-badge");
  if (extraEl && typeof EXTRA_SPONSOR_SLOTS !== "undefined") {
    const activeMap = state.extraSponsors || {};
    const activeCount = Object.keys(activeMap).filter(k => activeMap[k] && activeMap[k].roundsLeft > 0).length;
    if (extraBadge) extraBadge.textContent = `${activeCount}/4 espaços`;
    extraEl.innerHTML = Object.keys(EXTRA_SPONSOR_SLOTS).map(slotKey => {
      const slot = EXTRA_SPONSOR_SLOTS[slotKey];
      const curr = activeMap[slotKey];
      if (curr && curr.roundsLeft > 0) {
        return `
          <div class="offer-card active">
            <div>
              <h4>${slot.title} <span class="badge badge-success">${curr.name}</span></h4>
              <p>Receita fixa: <strong class="pos-val">+${formatMoney(curr.fixedPerRound)}/rod.</strong> &bull; Restam <strong>${curr.roundsLeft} rod.</strong>${curr.arenaName ? ` &bull; Arena: <strong>${curr.arenaName}</strong>` : ""}</p>
            </div>
            <span class="badge badge-info">Ativo</span>
          </div>
        `;
      }
      return `
        <div class="offer-card" style="flex-direction:column;align-items:stretch;gap:8px;">
          <h4>${slot.title}</h4>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${slot.offers.map(o => {
              const locked = state.morale < (o.minMorale || 0) || (o.minStadium && (state.infra.stadium || 1) < o.minStadium);
              return `
                <button type="button" class="btn ${locked ? "btn-ghost" : "btn-primary"} btn-sm" onclick="signExtraSponsor('${slotKey}','${o.id}')" ${locked ? "disabled" : ""} style="flex:1;min-width:160px;text-align:left;">
                  <strong>${o.arenaName || o.name}</strong><br/>
                  <small>+${formatMoney(o.upfront)} à vista • +${formatMoney(o.fixedPerRound)}/rod.${o.minMorale ? ` (Moral ${o.minMorale}%+)` : ""}</small>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }).join("");
  }
}

let _activeNegotiationTarget = null;

function _renderNegotiationModalContent(p, effPrice, clubLabel = "") {
  const modal = document.getElementById("negotiation-modal");
  document.getElementById("neg-title").textContent = `Negociar com ${p.name} (OVR ${p.ovr})`;
  document.getElementById("neg-body").innerHTML = `
    <div style="margin-bottom:12px;">
      ${clubLabel ? `<p style="font-size:0.82rem;margin-bottom:4px;">Clube atual: <strong>${clubLabel}</strong></p>` : ""}
      <p style="font-size:0.86rem;">Valor pedido: <strong>${formatMoney(effPrice)}</strong> &bull; Salário esperado: <strong>${formatMoney(p.salary)}/rod.</strong></p>
      <p class="muted" style="font-size:0.8rem;">Faça sua oferta de passe e salário e pergunte se o atleta aceita jogar no ${state.clubName}:</p>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label for="neg-offer-price">Oferta pelo Passe (R$)</label>
        <input type="number" id="neg-offer-price" value="${Math.round((effPrice * 0.9) / 10000) * 10000}" step="10000" min="50000" />
      </div>
      <div class="form-group">
        <label for="neg-offer-salary">Salário Oferecido / Rodada (R$)</label>
        <input type="number" id="neg-offer-salary" value="${p.salary}" step="500" min="4000" />
      </div>
    </div>
    <div id="neg-feedback" style="margin-top:8px;"></div>
  `;
  document.getElementById("neg-footer").innerHTML = `
    <button type="button" class="btn btn-secondary" onclick="document.getElementById('negotiation-modal').classList.add('hidden')">Cancelar</button>
    <button type="button" class="btn btn-primary" onclick="submitContractNegotiation()">📨 Enviar Proposta ao Empresário</button>
  `;
  modal.classList.remove("hidden");
}

function openNegotiationModal(marketId) {
  if (!isTransferWindowOpen()) {
    showToast("🔒 Janela de transferências fechada!");
    return;
  }
  if (isSquadFull()) {
    showToast(`🚫 Elenco no limite (${state.squad.length}/${GAME_CONFIG.MAX_SQUAD_SIZE})! Venda um atleta antes.`);
    return;
  }
  const p = state.market.find(x => x.id === marketId);
  if (!p) return;
  const effPrice = getEffectiveMarketPrice(p);
  _activeNegotiationTarget = { type: "market", id: marketId, basePrice: effPrice };
  _renderNegotiationModalContent(p, effPrice);
}

function openWorldNegotiationModal(encodedKey) {
  if (!isTransferWindowOpen()) {
    showToast("🔒 Janela de transferências fechada!");
    return;
  }
  if (isSquadFull()) {
    showToast(`🚫 Elenco no limite (${state.squad.length}/${GAME_CONFIG.MAX_SQUAD_SIZE})! Venda um atleta antes.`);
    return;
  }
  const key = decodeURIComponent(encodedKey);
  if (!_lastWorldEntriesCache.length) _lastWorldEntriesCache = buildWorldCatalogEntries();
  const entry = _lastWorldEntriesCache.find(e => e.key === key);
  if (!entry || entry.isMine) return;
  const p = entry.player;
  const mult = state.staff && state.staff.scout ? 1.15 : 1.25;
  const basePrice = entry.isWorldStar ? p.value : Math.round((p.value * mult) / 10000) * 10000;
  _activeNegotiationTarget = { type: "world", key, basePrice };
  _renderNegotiationModalContent(p, basePrice, entry.club.name);
}

function _finalizeNegotiationSigning(price, salary, isCounter = false) {
  if (!_activeNegotiationTarget || state.cash < price || isSquadFull()) return;
  if (_activeNegotiationTarget.type === "market") {
    const p = state.market.find(x => x.id === _activeNegotiationTarget.id);
    if (!p) return;
    state.cash -= price;
    state.transferNetRound -= price;
    state.market = state.market.filter(x => x.id !== p.id);
    state.squad.push({ ...p, salary, starter: false });
    addNews(isCounter
      ? `🤝 Contraproposta aceita! ${p.name} contratado por ${formatMoney(price)} (${formatMoney(salary)}/rod.).`
      : `🤝 Negociação fechada! ${p.name} aceitou assinar por ${formatMoney(price)} (salário ${formatMoney(salary)}/rod.)!`);
    showToast(`✅ ${p.name} contratado!`);
  } else if (_activeNegotiationTarget.type === "world") {
    const entry = _lastWorldEntriesCache.find(e => e.key === _activeNegotiationTarget.key);
    if (!entry || entry.isMine) return;
    const p = entry.player;
    state.cash -= price;
    state.transferNetRound -= price;
    if (entry.leagueClubId) {
      const rival = getClubById(entry.leagueClubId);
      if (rival && Array.isArray(rival.roster)) {
        const rIdx = rival.roster.findIndex(x => x.name === p.name);
        if (rIdx >= 0) {
          rival.roster.splice(rIdx, 1);
          rival.ovr = Math.max(54, Math.round((rival.ovr - 0.7) * 10) / 10);
        }
      }
    }
    state.squad.push({
      ...p,
      id: `p_${state.nextPlayerId++}`,
      salary,
      starter: false,
      energy: 95,
      goals: p.goals || 0,
      injuredRounds: 0,
      fromYouth: false
    });
    if (entry.isWorldStar) {
      state.members += 400;
      state.morale = clamp(state.morale + 8, 15, 100);
      addNews(`🌟 NEGOCIAÇÃO HISTÓRICA! ${p.name} (OVR ${p.ovr}) aceitou vir do ${entry.club.name} por ${formatMoney(price)} (${formatMoney(salary)}/rod.)! +400 sócios!`);
      showToast(`🌟 ${p.name} contratado! +400 sócios-torcedores!`);
    } else {
      addNews(`🤝 Negociação fechada! ${p.name} veio do ${entry.club.name} por ${formatMoney(price)} (salário ${formatMoney(salary)}/rod.).`);
      showToast(`✅ ${p.name} contratado!`);
    }
  }
  _activeNegotiationTarget = null;
  document.getElementById("negotiation-modal").classList.add("hidden");
  saveState();
  renderAll();
}

function submitContractNegotiation() {
  if (!_activeNegotiationTarget) return;
  let p = null;
  if (_activeNegotiationTarget.type === "market") {
    p = state.market.find(x => x.id === _activeNegotiationTarget.id);
  } else {
    const entry = _lastWorldEntriesCache.find(e => e.key === _activeNegotiationTarget.key);
    if (entry && !entry.isMine) p = entry.player;
  }
  if (!p) return;

  const offerPrice = Math.max(0, Number(document.getElementById("neg-offer-price").value) || 0);
  const offerSalary = Math.max(4000, Number(document.getElementById("neg-offer-salary").value) || p.salary);
  const fb = document.getElementById("neg-feedback");

  if (state.cash < offerPrice) {
    fb.innerHTML = `<div class="alert-banner danger" style="margin:0;">Caixa insuficiente para pagar ${formatMoney(offerPrice)}!</div>`;
    return;
  }

  const res = evaluateContractNegotiation(p, offerPrice, offerSalary, state, _activeNegotiationTarget.basePrice);
  if (res.status === "accepted") {
    _finalizeNegotiationSigning(offerPrice, offerSalary, false);
  } else if (res.status === "counter") {
    fb.innerHTML = `
      <div class="alert-banner" style="margin:0;">
        ${res.msg}
        <div style="margin-top:8px;">
          <button type="button" class="btn btn-primary btn-sm" onclick="acceptCounterOffer(${res.counterPrice}, ${res.counterSal})" ${state.cash < res.counterPrice ? "disabled" : ""}>
            ✅ Aceitar Contraproposta (${formatMoney(res.counterPrice)})
          </button>
        </div>
      </div>
    `;
  } else {
    fb.innerHTML = `<div class="alert-banner danger" style="margin:0;">${res.msg}</div>`;
  }
}

function acceptCounterOffer(price, salary) {
  _finalizeNegotiationSigning(price, salary, true);
}

function setInfraSubView(view = "stadium") {
  infraSubView = view;
  document.querySelectorAll("#infra-subtabs .pill").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.infraView === view);
  });
  const pSt = document.getElementById("infra-panel-stadium");
  const pCt = document.getElementById("infra-panel-ct");
  const pKt = document.getElementById("infra-panel-kits");
  const pTr = document.getElementById("infra-panel-trophies");
  if (pSt) pSt.classList.toggle("hidden", view !== "stadium");
  if (pCt) pCt.classList.toggle("hidden", view !== "ct");
  if (pKt) pKt.classList.toggle("hidden", view !== "kits");
  if (pTr) pTr.classList.toggle("hidden", view !== "trophies");
}

let activeKitSlot = "home";

function setActiveKitSlot(slot = "home") {
  activeKitSlot = slot;
  document.querySelectorAll("#kit-slot-pills .pill").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.kitslot === slot);
  });
  renderKitsAndShop();
}

function getClubKitsSafe() {
  if (!state.kits || typeof state.kits !== "object") {
    state.kits = {
      home: { pattern: "vstripes", primary: state.clubColor || "#16a34a", secondary: "#ffffff", accent: "#facc15" },
      away: { pattern: "sash", primary: "#f8fafc", secondary: state.clubColor || "#16a34a", accent: "#0f172a" }
    };
  }
  return state.kits;
}

function updateClubKit(field, value) {
  const kits = getClubKitsSafe();
  if (!kits[activeKitSlot]) kits[activeKitSlot] = { pattern: "vstripes", primary: "#16a34a", secondary: "#ffffff", accent: "#facc15" };
  kits[activeKitSlot][field] = value;
  saveState();
  renderKitsAndShop();
}

function getKitSalesRoundRevenue() {
  if (!state || typeof computeShirtSalesRanking !== "function") return 0;
  const ranking = computeShirtSalesRanking(state);
  return ranking.slice(0, 8).reduce((sum, item) => sum + item.revenue, 0);
}

function launchSeasonKitCollection() {
  if (!state) return;
  if (state.kitLaunchedSeason === state.season) {
    showToast("Coleção desta temporada já foi lançada! Você poderá lançar uma nova na próxima temporada.");
    return;
  }
  const shopLvl = (state.infra && state.infra.club_shop) || 1;
  const bonusRev = 60000 + (shopLvl - 1) * 30000 + getClubOpsCount("marketing") * 12000;
  state.kitLaunchedSeason = state.season;
  state.cash += bonusRev;
  state.members = (state.members || 0) + 150;
  state.morale = clamp((state.morale ?? 70) + 3, 15, 100);
  addNews(`👕 LANÇAMENTO DE UNIFORME (T${state.season})! A nova coleção esgotou na loja: +${formatMoney(bonusRev)}, +150 sócios e +3% moral da torcida!`);
  showToast(`👕 Coleção lançada! +${formatMoney(bonusRev)} e +150 sócios!`);
  saveState();
  renderAll();
}

function renderKitsAndShop() {
  const prevEl = document.getElementById("kit-preview-box");
  const ctrlEl = document.getElementById("kit-controls-box");
  const rankEl = document.getElementById("kit-sales-ranking");
  const revBadge = document.getElementById("kit-sales-revenue-badge");
  if (!prevEl || !ctrlEl || !rankEl) return;

  const kits = getClubKitsSafe();
  const kit = kits[activeKitSlot] || kits.home;
  const sponsorName = state.sponsor ? state.sponsor.name.split(" ")[0] : state.clubName.slice(0, 10);
  const shortClub = getInitials(state.clubName);

  if (typeof renderJerseySVG === "function") {
    prevEl.innerHTML = `
      ${renderJerseySVG(kit, sponsorName, shortClub, 160)}
      <div class="muted" style="font-size:0.78rem;margin-top:6px;">
        <strong>${activeKitSlot === "home" ? "Uniforme 1 (Titular)" : "Uniforme 2 (Reserva)"}</strong> &bull; ${state.clubName}
      </div>
    `;
  }

  const launched = state.kitLaunchedSeason === state.season;
  const patterns = typeof KIT_PATTERNS !== "undefined" ? KIT_PATTERNS : [];
  ctrlEl.innerHTML = `
    <div class="form-group" style="margin-bottom:10px;">
      <label style="font-size:0.8rem;">Estampa da Camisa</label>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
        ${patterns.map(pt => `
          <button type="button" class="pill ${kit.pattern === pt.id ? "active" : ""}" onclick="updateClubKit('pattern','${pt.id}')">${pt.label}</button>
        `).join("")}
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px;">
      <div class="form-group">
        <label style="font-size:0.76rem;">Cor Principal</label>
        <input type="color" value="${kit.primary}" onchange="updateClubKit('primary', this.value)" style="width:100%;height:34px;cursor:pointer;" />
      </div>
      <div class="form-group">
        <label style="font-size:0.76rem;">Cor Secundária</label>
        <input type="color" value="${kit.secondary}" onchange="updateClubKit('secondary', this.value)" style="width:100%;height:34px;cursor:pointer;" />
      </div>
      <div class="form-group">
        <label style="font-size:0.76rem;">Gola &amp; Detalhes</label>
        <input type="color" value="${kit.accent}" onchange="updateClubKit('accent', this.value)" style="width:100%;height:34px;cursor:pointer;" />
      </div>
    </div>
    <button type="button" class="btn btn-primary btn-lg" style="width:100%;" onclick="launchSeasonKitCollection()" ${launched ? "disabled" : ""}>
      ${launched ? `✅ Coleção da Temporada ${state.season} Já Lançada` : `🚀 Lançar Coleção da Temporada ${state.season} (+Sócios & Receita)`}
    </button>
  `;

  if (typeof computeShirtSalesRanking === "function") {
    const ranking = computeShirtSalesRanking(state);
    const totalRev = ranking.slice(0, 8).reduce((s, x) => s + x.revenue, 0);
    if (revBadge) revBadge.textContent = `+${formatMoney(totalRev)}/rod.`;
    rankEl.innerHTML = ranking.slice(0, 6).map((item, idx) => `
      <div class="offer-card ${idx === 0 ? "active" : ""}">
        <div>
          <h4 style="margin:0 0 2px;">${idx + 1}º ${item.player.name} <span class="badge badge-info">OVR ${item.player.ovr}</span> ${item.player.isStar ? '<span class="badge badge-warning">⭐</span>' : ""}</h4>
          <p class="muted" style="margin:0;font-size:0.78rem;">${item.units} camisas/rod. &bull; ${item.player.goals || 0} gol(s) na temporada</p>
        </div>
        <strong class="pos-val">+${formatMoney(item.revenue)}/rod.</strong>
      </div>
    `).join("");
  }
}

function runSeasonAwardsGala(forced = false) {
  if (!state || typeof computeSeasonAwards !== "function") return null;
  if (!forced && state.lastSeasonAwardsSeason === state.season) {
    return (state.seasonAwardsHistory || []).find(a => a.season === state.season) || null;
  }
  const awards = computeSeasonAwards(state);
  if (!awards) return null;
  state.lastSeasonAwardsSeason = state.season;
  if (!Array.isArray(state.seasonAwardsHistory)) state.seasonAwardsHistory = [];
  state.seasonAwardsHistory = state.seasonAwardsHistory.filter(a => a.season !== state.season);
  state.seasonAwardsHistory.unshift(awards);

  // Valorização de +15% para premiados do clube do jogador
  [awards.mvp, awards.youth].forEach(w => {
    if (w && w.isPlayerClub) {
      const pl = state.squad.find(p => p.id === w.playerId);
      if (pl) {
        pl.value = Math.round((pl.value * 1.15) / 10000) * 10000;
      }
    }
  });
  addNews(`🏆 GALA DA TEMPORADA ${state.season}! 🥇 Bola de Ouro: ${awards.mvp.name} (${awards.mvp.clubName}) • 🌟 Revelação: ${awards.youth.name} (${awards.youth.clubName})!`);
  return awards;
}

function setStadiumStyle(styleId) {
  if (!state) return;
  state.stadiumStyle = styleId;
  saveState();
  renderInfraAndMarketing();
}

function setStadiumSeatColor(colorId) {
  if (!state) return;
  state.stadiumSeatColor = colorId;
  saveState();
  renderInfraAndMarketing();
}

function upgradeStadiumSector(sectorId) {
  if (!state || typeof STADIUM_SECTORS_CATALOG === "undefined") return;
  const cat = STADIUM_SECTORS_CATALOG[sectorId];
  if (!cat) return;
  if (!state.stadiumSectors) state.stadiumSectors = { north: 1, south: 1, east: 1, west: 1, roof: 0 };
  const currLvl = state.stadiumSectors[sectorId] ?? cat.levels[0].level;
  const currIdx = cat.levels.findIndex(l => l.level === currLvl);
  const next = cat.levels[currIdx + 1];
  if (!next) return;
  if (state.cash < next.cost) {
    showToast("Caixa insuficiente para expandir este setor do estádio!");
    return;
  }
  state.cash -= next.cost;
  state.transferNetRound -= next.cost;
  state.stadiumSectors[sectorId] = next.level;
  addNews(`🧱 Obra no Estádio! ${cat.name} evoluído para ${next.label} (${formatMoney(next.cost)}).`);
  showToast(`${cat.name} atualizado para ${next.label}!`);
  saveState();
  renderAll();
}

function upgradeCtModule(modId) {
  if (!state || typeof CT_MODULES_CATALOG === "undefined") return;
  const cat = CT_MODULES_CATALOG[modId];
  if (!cat) return;
  if (!state.ctModules) state.ctModules = { gym: 0, pool: 0, hotel: 0, dorm: 0, video: 0 };
  const currLvl = state.ctModules[modId] || 0;
  const currIdx = cat.levels.findIndex(l => l.level === currLvl);
  const next = cat.levels[currIdx + 1];
  if (!next) return;
  if (state.cash < next.cost) {
    showToast("Caixa insuficiente para construir este módulo do CT!");
    return;
  }
  state.cash -= next.cost;
  state.transferNetRound -= next.cost;
  state.ctModules[modId] = next.level;
  addNews(`🏗️ Obra no CT! ${cat.name} inaugurado: ${next.label} (${formatMoney(next.cost)}).`);
  showToast(`${cat.name} construído: ${next.label}!`);
  saveState();
  renderAll();
}

function renderInfraAndMarketing() {
  setInfraSubView(infraSubView);
  const slider = document.getElementById("ticket-slider");
  slider.value = state.ticketPrice;
  document.getElementById("ticket-price-display").textContent = formatMoney(state.ticketPrice);

  const nextMatch = getNextPlayerMatch();
  const opp = nextMatch ? getClubById(nextMatch.home === "player" ? nextMatch.away : nextMatch.home) : null;
  const sim = estimateTicketDemand(state.ticketPrice, opp);
  const shopRev = getClubShopRevenue();
  const lightsLvl = INFRA_CATALOG.pitch_lights.levels[(state.infra.pitch_lights || 1) - 1];
  const stLvl = state.infra.stadium || 1;
  const sectors = state.stadiumSectors || { north: 1, south: 1, east: 1, west: 1, roof: 0 };
  const ctMods = state.ctModules || { gym: 0, pool: 0, hotel: 0, dorm: 0, video: 0 };

  const stageEl = document.getElementById("stadium-visual-stage");
  if (stageEl) {
    stageEl.innerHTML = typeof renderModularStadiumSVG === "function"
      ? renderModularStadiumSVG(state.infra, sectors, state.stadiumStyle || "classic", state.stadiumSeatColor || "club", state.clubCrest, state.stadiumName || state.clubName)
      : renderStadiumSVG(state.infra, state.clubCrest, state.clubName);
  }
  const stylePickerEl = document.getElementById("stadium-style-picker");
  if (stylePickerEl && typeof STADIUM_STYLES_CATALOG !== "undefined") {
    stylePickerEl.innerHTML = STADIUM_STYLES_CATALOG.map(s => `
      <button type="button" class="pill ${(state.stadiumStyle || "classic") === s.id ? "active" : ""}" onclick="setStadiumStyle('${s.id}')">${s.label}</button>
    `).join("");
  }
  const seatPickerEl = document.getElementById("stadium-seat-picker");
  if (seatPickerEl && typeof STADIUM_SEAT_COLORS !== "undefined") {
    seatPickerEl.innerHTML = STADIUM_SEAT_COLORS.map(c => `
      <button type="button" class="pill ${(state.stadiumSeatColor || "club") === c.id ? "active" : ""}" onclick="setStadiumSeatColor('${c.id}')">${c.label}</button>
    `).join("");
  }
  const sectorsListEl = document.getElementById("stadium-sectors-list");
  if (sectorsListEl && typeof STADIUM_SECTORS_CATALOG !== "undefined") {
    sectorsListEl.innerHTML = Object.keys(STADIUM_SECTORS_CATALOG).map(k => {
      const cat = STADIUM_SECTORS_CATALOG[k];
      const currLvl = sectors[k] ?? cat.levels[0].level;
      const currIdx = cat.levels.findIndex(l => l.level === currLvl);
      const curr = cat.levels[currIdx] || cat.levels[0];
      const next = cat.levels[currIdx + 1];
      return `
        <div class="infra-card">
          <div>
            <h4>${cat.name} <span class="badge badge-info">Nível ${curr.level}/${cat.levels[cat.levels.length - 1].level}</span></h4>
            <p>${cat.desc}</p>
            <p style="margin-top:4px;color:#e2e8f0;">Atual: <strong>${curr.label}</strong> &bull; Manutenção: <span class="neg-val">${formatMoney(curr.upkeep)}/rod.</span></p>
            ${next ? `<p style="margin-top:2px;color:#6ee7b7;">Próximo: ${next.label} (Manutenção: ${formatMoney(next.upkeep)}/rod.)</p>` : `<p style="margin-top:2px;color:#fbbf24;">Setor no nível máximo!</p>`}
          </div>
          ${next
            ? `<button class="btn btn-primary btn-sm" onclick="upgradeStadiumSector('${k}')" ${state.cash < next.cost ? "disabled" : ""}>Construir ${formatMoney(next.cost)}</button>`
            : `<span class="badge badge-success">MAX</span>`
          }
        </div>
      `;
    }).join("");
  }

  // Planta do CT + Módulos Físicos do CT
  const ctStageEl = document.getElementById("ct-visual-stage");
  if (ctStageEl && typeof renderCTMapSVG === "function") {
    ctStageEl.innerHTML = renderCTMapSVG(state.infra, ctMods, state.clubCrest);
  }
  const ctUpkeepOnly = getCtModulesUpkeep() + ["training", "ct_defense", "ct_midfield", "ct_attack", "medical", "youth"].reduce((s, k) => s + INFRA_CATALOG[k].levels[(state.infra[k] || 1) - 1].upkeep, 0);
  const ctBadge = document.getElementById("ct-upkeep-badge");
  if (ctBadge) ctBadge.textContent = `Manutenção do CT: ${formatMoney(ctUpkeepOnly)}/rod.`;
  const ctKpis = document.getElementById("ct-summary-kpis");
  if (ctKpis) {
    ctKpis.innerHTML = `
      <div class="line-item"><span>🏋️ Bônus OVR dos Módulos do CT</span><strong class="pos-val">+${getCtModulesOvrBonus().toFixed(1)} OVR</strong></div>
      <div class="line-item"><span>🏊 Recuperação Extra (Piscina/Crio)</span><strong class="pos-val">+${getCtModulesRecoveryBonus()}% energia</strong></div>
      <div class="line-item"><span>🏠 Bônus OVR na Base (Alojamento)</span><strong class="pos-val">+${ctMods.dorm || 0} OVR</strong></div>
      <div class="line-item"><span>💸 Custo Mensal/Rodada do CT</span><strong class="neg-val">${formatMoney(ctUpkeepOnly)}/rod.</strong></div>
    `;
  }
  const ctModListEl = document.getElementById("ct-modules-list");
  if (ctModListEl && typeof CT_MODULES_CATALOG !== "undefined") {
    ctModListEl.innerHTML = Object.keys(CT_MODULES_CATALOG).map(k => {
      const cat = CT_MODULES_CATALOG[k];
      const currLvl = ctMods[k] || 0;
      const currIdx = cat.levels.findIndex(l => l.level === currLvl);
      const curr = cat.levels[currIdx] || cat.levels[0];
      const next = cat.levels[currIdx + 1];
      return `
        <div class="infra-card">
          <div>
            <h4>${cat.name} <span class="badge badge-info">Nível ${curr.level}/3</span></h4>
            <p>${cat.desc}</p>
            <p style="margin-top:4px;color:#e2e8f0;">Atual: <strong>${curr.label}</strong> &bull; Manutenção: <span class="neg-val">${formatMoney(curr.upkeep)}/rod.</span></p>
            ${next ? `<p style="margin-top:2px;color:#6ee7b7;">Próximo: ${next.label} (Manutenção: ${formatMoney(next.upkeep)}/rod.)</p>` : `<p style="margin-top:2px;color:#fbbf24;">Módulo no nível máximo!</p>`}
          </div>
          ${next
            ? `<button class="btn btn-primary btn-sm" onclick="upgradeCtModule('${k}')" ${state.cash < next.cost ? "disabled" : ""}>Construir ${formatMoney(next.cost)}</button>`
            : `<span class="badge badge-success">MAX</span>`
          }
        </div>
      `;
    }).join("");
  }
  const stBadge = document.getElementById("stadium-level-badge");
  if (stBadge) {
    const customSt = state.stadiumName || `Arena ${state.clubName}`;
    stBadge.textContent = `${customSt} • ${INFRA_CATALOG.stadium.levels[stLvl - 1].label}`;
  }
  const kpisEl = document.getElementById("stadium-business-kpis");
  if (kpisEl) {
    const starsCount = state.squad.filter(p => p.isStar || p.isLegend).length;
    kpisEl.innerHTML = `
      <div class="line-item"><span>🏟️ Capacidade da Arena</span><strong>${sim.capacity.toLocaleString("pt-BR")} lugares</strong></div>
      <div class="line-item"><span>🎟️ Bilheteria + 🥂 VIP + 🍔 Alimentação (casa)</span><strong class="pos-val">${formatMoney(sim.revenue)}</strong></div>
      <div class="line-item"><span>👕 Loja Oficial (${starsCount} ⭐ no elenco)</span><strong class="pos-val">${formatMoney(shopRev)}/rod.</strong></div>
      <div class="line-item"><span>💡 Gramado LED (Público / Lesões em casa)</span><strong>+${Math.round((lightsLvl.attendanceBoost || 0) * 100)}% / -${Math.round((lightsLvl.injuryReduction || 0) * 100)}%</strong></div>
      <div class="line-item"><span>💸 Manutenção Total (Estádio + CT)</span><strong class="neg-val">${formatMoney(getInfraUpkeepTotal())}/rod.</strong></div>
    `;
  }

  const moraleHint = sim.moraleDelta < 0
    ? `<span class="neg-val">Ingresso caro! Torcida reclama (-${Math.abs(sim.moraleDelta)}% moral em casa).</span>`
    : sim.moraleDelta > 0
      ? `<span class="pos-val">Preço popular! Torcida lota e apoia (+${sim.moraleDelta}% moral em casa).</span>`
      : `<span class="muted">Preço equilibrado para o momento do clube.</span>`;

  document.getElementById("ticket-simulation").innerHTML = `
    <div class="line-item"><span>Público Estimado (em casa)</span><strong>${sim.attendance.toLocaleString("pt-BR")} / ${sim.capacity.toLocaleString("pt-BR")} (${sim.occupancyPct}%)</strong></div>
    <div class="line-item"><span>Bilheteria Pura</span><strong class="pos-val">${formatMoney(sim.ticketOnly)}</strong></div>
    ${sim.vipRev > 0 ? `<div class="line-item"><span>🥂 Camarotes VIP (casa)</span><strong class="pos-val">+ ${formatMoney(sim.vipRev)}</strong></div>` : ""}
    ${sim.foodRev > 0 ? `<div class="line-item"><span>🍔 Praça de Alimentação (casa)</span><strong class="pos-val">+ ${formatMoney(sim.foodRev)}</strong></div>` : ""}
    <div class="line-item total"><span>Total Estimado por Jogo em Casa</span><strong class="pos-val">${formatMoney(sim.revenue)}</strong></div>
    <div style="margin-top:6px;">${moraleHint}</div>
  `;

  // Marketing
  const mktEl = document.getElementById("marketing-panel");
  mktEl.innerHTML = `
    <div class="line-item" style="margin-bottom:10px;">
      <span>Sócios Atuais: <strong>${state.members.toLocaleString("pt-BR")}</strong></span>
      <span class="pos-val">Receita recorrente: <strong>${formatMoney(state.members * GAME_CONFIG.MEMBER_REVENUE_PER_ROUND)}/rod.</strong></span>
    </div>
    <div class="sponsors-list">
      ${MARKETING_CAMPAIGNS.map(c => `
        <div class="offer-card">
          <div>
            <h4>${c.name}</h4>
            <p>${c.desc}</p>
            <p style="margin-top:4px;color:#e2e8f0;">
              Ganho: <strong class="pos-val">+${c.membersGain} sócios</strong> &bull; <strong>+${c.moraleGain}% moral</strong>
            </p>
          </div>
          <button class="btn btn-primary btn-sm" onclick="runMarketing('${c.id}')" ${state.marketingUsedThisRound || state.cash < c.cost ? "disabled" : ""}>
            ${formatMoney(c.cost)}
          </button>
        </div>
      `).join("")}
    </div>
  `;

  // Infraestrutura separada: Estádio & Negócios vs CT, DM & Base
  const renderInfraCards = (keys) => keys.map(key => {
    const cat = INFRA_CATALOG[key];
    const lvl = state.infra[key] || 1;
    const curr = cat.levels[lvl - 1];
    const next = cat.levels[lvl];
    return `
      <div class="infra-card">
        <div>
          <h4>${cat.name} <span class="badge badge-info">Nível ${lvl}/${cat.levels.length}</span></h4>
          <p>${cat.desc}</p>
          <p style="margin-top:4px;color:#e2e8f0;">
            Atual: <strong>${curr.label}</strong> &bull; Manutenção: <span class="neg-val">${formatMoney(curr.upkeep)}/rod.</span>
          </p>
          ${next ? `<p style="margin-top:2px;color:#6ee7b7;">Próximo: ${next.label} (Manutenção: ${formatMoney(next.upkeep)}/rod.)</p>` : `<p style="margin-top:2px;color:#fbbf24;">Nível máximo atingido!</p>`}
        </div>
        ${next
          ? `<button class="btn btn-primary btn-sm" onclick="upgradeInfra('${key}')" ${state.cash < next.cost ? "disabled" : ""}>Investir ${formatMoney(next.cost)}</button>`
          : `<span class="badge badge-success">MAX</span>`
        }
      </div>
    `;
  }).join("");

  const stadiumKeys = Object.keys(INFRA_CATALOG).filter(k => INFRA_CATALOG[k].category === "stadium");
  const ctKeys = Object.keys(INFRA_CATALOG).filter(k => INFRA_CATALOG[k].category !== "stadium");
  const stInfraEl = document.getElementById("stadium-infra-list");
  if (stInfraEl) stInfraEl.innerHTML = renderInfraCards(stadiumKeys);
  const infraEl = document.getElementById("infra-list");
  if (infraEl) infraEl.innerHTML = renderInfraCards(ctKeys);

  renderKitsAndShop();
  renderTrophyRoom();
}

function renderTrophyRoom() {
  const shelfEl = document.getElementById("trophy-shelf");
  const checkEl = document.getElementById("trophy-checklist");
  const badgeEl = document.getElementById("trophy-count-badge");
  if (!shelfEl || !checkEl) return;

  const awardsHistEl = document.getElementById("season-awards-history");
  if (awardsHistEl) {
    const hist = Array.isArray(state.seasonAwardsHistory) ? state.seasonAwardsHistory : [];
    awardsHistEl.innerHTML = hist.length === 0
      ? `<p class="muted" style="font-size:0.8rem;">Conclua uma temporada para registrar os vencedores da Bola de Ouro e Revelação Sub-21!</p>`
      : hist.map(a => `
          <div class="offer-card">
            <div>
              <strong>🏆 Temporada ${a.season}</strong>
              <p class="muted" style="margin:2px 0 0;font-size:0.78rem;">
                🥇 Bola de Ouro: <strong>${a.mvp.name}</strong> (${a.mvp.clubName}) &bull;
                🌟 Revelação: <strong>${a.youth.name}</strong> (${a.youth.clubName}) &bull;
                👔 Técnico: <strong>${a.coach.name}</strong>
              </p>
            </div>
          </div>
        `).join("");
  }

  const trophies = Array.isArray(state.trophies) ? state.trophies : [];
  if (badgeEl) {
    badgeEl.textContent = `🏆 ${trophies.length} ${trophies.length === 1 ? "Conquista" : "Conquistas"}`;
  }

  if (trophies.length === 0) {
    shelfEl.innerHTML = `
      <div style="grid-column:1 / -1;text-align:center;padding:18px 10px;">
        <div style="display:flex;justify-content:center;gap:14px;margin-bottom:8px;">
          ${renderTrophySVG("Liga", true)}
          ${renderTrophySVG("Copa", true)}
          ${renderTrophySVG("Libertadores", true)}
          ${renderTrophySVG("Mundial", true)}
        </div>
        <strong style="display:block;margin-bottom:4px;">Prateleira pronta para a primeira taça!</strong>
        <small class="muted">Conquiste títulos de Liga, Copa Nacional, Continental ou Mundial de Clubes para iluminar a Sala de Troféus.</small>
      </div>
    `;
  } else {
    shelfEl.innerHTML = trophies.map(label => {
      const matchSeason = label.match(/\(T\d+\)/);
      const seasonTag = matchSeason ? matchSeason[0].replace(/[()]/g, "") : `T${state.season}`;
      const cleanName = label.replace(/\(T\d+\)/, "").trim();
      return `
        <div class="trophy-card">
          ${renderTrophySVG(label, false)}
          <strong>${cleanName}</strong>
          <small>Temporada ${seasonTag.replace("T", "")} • ${state.clubName}</small>
        </div>
      `;
    }).join("");
  }

  const allLower = trophies.map(x => x.toLowerCase());
  const lm = getCurrentLeagueMeta();
  const milestones = [
    { label: `Título de Liga (${lm.isEuropean ? lm.leagueTitle : "Séries D–A"})`, done: allLower.some(x => x.includes("série") || x.includes("liga") || x.includes("premier") || x.includes("serie a") || x.includes("bundesliga") || x.includes("ligue 1") || x.includes("mls") || x.includes("j1") || x.includes("botola") || x.includes("saudi")) },
    { label: `Copa Nacional (${lm.cupName})`, done: allLower.some(x => x.includes("copa") || x.includes("cup") || x.includes("coppa") || x.includes("taça") || x.includes("pokal") || x.includes("coupe")) },
    { label: `Continental (${lm.intlCupName})`, done: allLower.some(x => x.includes("libertadores") || x.includes("champions")) },
    { label: "Mundial de Clubes", done: allLower.some(x => x.includes("mundial")) },
    { label: "Copa do Mundo de Seleções (T4+)", done: allLower.some(x => x.includes("copa do mundo")) }
  ];
  checkEl.innerHTML = milestones.map(m => `
    <div class="trophy-goal-pill ${m.done ? "done" : ""}">
      <span>${m.done ? "✅" : "🔒"}</span>
      <span>${m.label}</span>
    </div>
  `).join("");
}

function setLeagueCompView(comp = "league") {
  leagueCompView = comp;
  const panelLeague = document.getElementById("league-panel-league");
  const cardCup = document.getElementById("cup-card");
  const cardLib = document.getElementById("libertadores-card");
  const cardCwc = document.getElementById("worldcup-card");

  document.querySelectorAll("#league-comp-tabs .pill").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.comp === comp);
  });

  if (panelLeague) panelLeague.classList.toggle("hidden", comp !== "league");
  if (cardCup) cardCup.classList.toggle("hidden", comp !== "cup");
  if (cardLib) cardLib.classList.toggle("hidden", comp !== "lib" || !state.libertadores);
  if (cardCwc) cardCwc.classList.toggle("hidden", comp !== "cwc" || !state.worldCup);
}

function setViewingDivision(divIdx) {
  viewingDivIndex = divIdx;
  renderLeague();
}

function renderLeague() {
  const hasWorldDivs = Array.isArray(state.worldDivisions) && state.worldDivisions.length === 4;
  const leagueMeta = getCurrentLeagueMeta();
  if (viewingDivIndex === null || viewingDivIndex < 0 || viewingDivIndex > 3) {
    viewingDivIndex = state.divisionIndex ?? 3;
  }

  const divTabsEl = document.getElementById("league-div-tabs");
  const divCatalog = getDivisionsCatalog();
  if (divTabsEl) {
    if (hasWorldDivs && !leagueMeta.isEuropean) {
      const order = [3, 2, 1, 0]; // Série A, B, C, D
      divTabsEl.innerHTML = order.map(idx => {
        const d = divCatalog[idx];
        const isMine = idx === state.divisionIndex;
        return `<button type="button" class="pill ${viewingDivIndex === idx ? "active" : ""}" onclick="setViewingDivision(${idx})">${d.name}${isMine ? " ⭐" : ""}</button>`;
      }).join("");
    } else {
      divTabsEl.innerHTML = "";
    }
  }

  const shownDivMeta = divCatalog[viewingDivIndex] || divCatalog[3];
  const isPlayerDiv = leagueMeta.isEuropean || viewingDivIndex === state.divisionIndex;
  const shownClubs = (hasWorldDivs && !isPlayerDiv && !leagueMeta.isEuropean)
    ? state.worldDivisions[viewingDivIndex].clubs
    : state.clubs;

  const titleEl = document.getElementById("league-division-title");
  const hintEl = document.getElementById("league-zone-hint");
  const badgeEl = document.getElementById("league-season-badge");

  if (leagueMeta.isEuropean) {
    titleEl.textContent = `${leagueMeta.flag} Classificação — ${leagueMeta.leagueTitle}`;
    hintEl.textContent = `🏆 Top 2 ou campeão da ${leagueMeta.cupName}: vaga na ${leagueMeta.intlCupName}`;
    badgeEl.textContent = `Temporada ${state.season}`;
  } else if (state.mode === "career" || !isPlayerDiv) {
    titleEl.textContent = `🏆 Classificação — ${shownDivMeta.name} (${shownDivMeta.badge})`;
    const pText = shownDivMeta.promoteSlots > 0 ? `🟢 Top ${shownDivMeta.promoteSlots}: Acesso` : `🌎 Top 2: Vaga na Libertadores`;
    const rText = shownDivMeta.relegateSlots > 0 ? ` • 🔴 Últimos ${shownDivMeta.relegateSlots}: Rebaixamento` : "";
    hintEl.textContent = `${pText}${rText}${!isPlayerDiv ? " (acompanhamento em tempo real)" : ""}`;
    badgeEl.textContent = `Temporada ${state.season}`;
  } else {
    titleEl.textContent = "🏆 Classificação — Série A (Modo Desafio)";
    hintEl.textContent = "Modo Desafio em Turma (14 rodadas) • Use as abas ao lado para ver as outras séries!";
    badgeEl.textContent = "14 Rodadas";
  }

  const standings = sortClubsStandings(shownClubs);
  const tbody = document.querySelector("#standings-table tbody");
  tbody.innerHTML = standings.map((c, idx) => {
    const posNum = idx + 1;
    let zoneCls = "";
    if (state.mode === "career" || !isPlayerDiv) {
      if ((shownDivMeta.promoteSlots > 0 && posNum <= shownDivMeta.promoteSlots) || (shownDivMeta.id === "A" && posNum <= 2)) {
        zoneCls = "zone-promote";
      } else if (shownDivMeta.relegateSlots > 0 && posNum > standings.length - shownDivMeta.relegateSlots) {
        zoneCls = "zone-relegate";
      }
    }
    return `
    <tr class="${c.isPlayer ? "is-player-row" : ""} ${zoneCls}">
      <td><strong>${posNum}º</strong></td>
      <td>
        <span class="club-cell">
          ${renderCrestSVG(c.crest, c.short, 24)}
          ${c.isPlayer
            ? `<span>${c.name} ⭐</span>`
            : `<button type="button" class="club-link" onclick="openRivalDossier('${c.id}')" title="Clique para ver o elenco ou investigar o adversário">${c.name}</button>${c.fromClassPeer ? ` <small class="muted">(${c.fromClassPeer})</small>` : ""}`}
        </span>
      </td>
      <td><strong>${c.pts}</strong></td>
      <td>${c.p}</td>
      <td>${c.w}</td>
      <td>${c.d}</td>
      <td>${c.l}</td>
      <td>${c.gf}</td>
      <td>${c.ga}</td>
      <td>${c.gf - c.ga}</td>
    </tr>
  `;
  }).join("");

  const schedEl = document.getElementById("schedule-list");
  const pendingCup = getPendingCupInfo();
  const pendingLib = getPendingLibInfo();
  const timelineHtml = [];

  function renderKnockoutScheduleRow(tournament, stageMeta, roundMatches, isPending, cssCls, emoji) {
    if (!roundMatches) return "";
    const km = roundMatches.find(x => x.home === "player" || x.away === "player");
    if (!km) return "";
    const isHome = km.home === "player";
    const oppId = isHome ? km.away : km.home;
    const opp = oppId ? getClubById(oppId) : null;
    let rightHtml = `<span class="muted">${isHome ? "Casa" : "Fora"}</span>`;
    if (km.played) {
      const pg = isHome ? km.homeGoals : km.awayGoals;
      const og = isHome ? km.awayGoals : km.homeGoals;
      const won = km.winner === "player";
      const cls = won ? "result-win" : "result-loss";
      const penTxt = km.penalties
        ? ` (${isHome ? km.penalties.home : km.penalties.away}x${isHome ? km.penalties.away : km.penalties.home} pên.)`
        : "";
      rightHtml = `<span class="${cls}">${pg} x ${og}${penTxt}</span>`;
    }
    return `
      <div class="schedule-item ${cssCls} ${isPending ? "current" : ""}">
        <span class="schedule-club">
          <strong>${emoji} ${stageMeta.name}</strong> &bull; ${isHome ? "🏟️" : "✈️"}
          ${opp ? `${renderCrestSVG(opp.crest, opp.short, 22)}<span>${opp.name}</span>` : `<span class="muted">A definir</span>`}
        </span>
        ${rightHtml}
      </div>
    `;
  }

  state.schedule.forEach((roundMatches, idx) => {
    const m = roundMatches.find(x => x.home === "player" || x.away === "player");
    const isHome = m.home === "player";
    const opp = getClubById(isHome ? m.away : m.home);
    const rNum = idx + 1;
    let rightHtml = `<span class="muted">${isHome ? "Casa" : "Fora"}</span>`;
    if (m.played) {
      const pg = isHome ? m.homeGoals : m.awayGoals;
      const og = isHome ? m.awayGoals : m.homeGoals;
      const cls = pg > og ? "result-win" : pg === og ? "result-draw" : "result-loss";
      rightHtml = `<span class="${cls}">${pg} x ${og}</span>`;
    }
    const isCurrentLeague = rNum === state.round && !pendingCup && !pendingLib;
    timelineHtml.push(`
      <div class="schedule-item ${isCurrentLeague ? "current" : ""}">
        <span class="schedule-club">
          <strong>R${rNum}</strong> &bull; ${isHome ? "🏟️" : "✈️"}
          ${renderCrestSVG(opp.crest, opp.short, 22)}
          <span>${opp.name}</span>
        </span>
        ${rightHtml}
      </div>
    `);

    // Intercala Copa do Brasil (dinâmico: 5 fases de 32 times ou 3 fases de 8 times)
    if (state.cup) {
      const cupMeta = getCupSchedule().find(s => s.afterRound === rNum);
      if (cupMeta) {
        const isPendingThis = pendingCup && pendingCup.stageIdx === cupMeta.stageIndex;
        const row = renderKnockoutScheduleRow(
          "cup",
          cupMeta,
          state.cup.rounds[cupMeta.stageIndex],
          isPendingThis,
          "cup-item",
          "🇧🇷"
        );
        if (row) timelineHtml.push(row);
      }
    }

    // Intercala Libertadores (após R5, R9, R13)
    if (state.libertadores) {
      const libMeta = LIBERTADORES_SCHEDULE.find(s => s.afterRound === rNum);
      if (libMeta) {
        const isPendingThis = pendingLib && pendingLib.stageIdx === libMeta.stageIndex;
        const row = renderKnockoutScheduleRow(
          "lib",
          libMeta,
          state.libertadores.rounds[libMeta.stageIndex],
          isPendingThis,
          "lib-item",
          "🌎"
        );
        if (row) timelineHtml.push(row);
      }
    }
  });

  schedEl.innerHTML = timelineHtml.join("");

  renderCupBracket();
  renderLibertadoresBracket();
  renderWorldCupBracket();
  renderFifaWorldCupBracket();

  // Atualiza abas de competição dentro de Tabela & Jogos (sem rolagem infinita!)
  const btnLib = document.getElementById("btn-comp-lib");
  const btnCwc = document.getElementById("btn-comp-cwc");
  if (btnLib) btnLib.classList.toggle("hidden", !state.libertadores);
  if (btnCwc) btnCwc.classList.toggle("hidden", !state.worldCup);
  if (leagueCompView === "lib" && !state.libertadores) leagueCompView = "league";
  if (leagueCompView === "cwc" && !state.worldCup) leagueCompView = "league";
  setLeagueCompView(leagueCompView);
  const fwcLegacyCard = document.getElementById("fifa-wc-card");
  if (fwcLegacyCard) fwcLegacyCard.classList.add("hidden");
}

// ===================== 🌍 COPA DO MUNDO DE SELEÇÕES (MÚLTIPLOS DE 4) =====================
const FIFA_WC_STAGE_NAMES = ["Oitavas de Final", "Quartas de Final", "Semifinal", "Grande Final"];

function createFifaWorldCup(managedNationId = "nat_BR") {
  // Convocação FIFA: apenas jogadores ATUAIS (OVR 76+ e NÃO Lendas!)
  const eligibleCallups = state.squad
    .filter(p => !p.isLegend && p.ovr >= 76)
    .map(p => ({ id: p.id, name: p.name, nat: p.nat || "BR", role: getPlayerRole(p), ovr: p.ovr }));

  let fifaBonusTotal = 0;
  eligibleCallups.forEach(c => {
    const sqPlayer = state.squad.find(x => x.id === c.id);
    if (sqPlayer) {
      sqPlayer.value = Math.round((sqPlayer.value * 1.10) / 10000) * 10000;
      fifaBonusTotal += 150000;
    }
  });
  if (fifaBonusTotal > 0) {
    state.cash += fifaBonusTotal;
  }

  const rng = createRng(hashSeed(`${state.seed}_FIFAWC_S${state.season}`));
  const nations = WORLD_CUP_NATIONS.map(n => ({ ...n, crest: { ...n.crest } }));
  const shuffled = [...nations].sort(() => rng() - 0.5);

  const r16 = [];
  for (let i = 0; i < 16; i += 2) {
    r16.push({
      home: shuffled[i].id,
      away: shuffled[i + 1].id,
      homeGoals: null,
      awayGoals: null,
      penalties: null,
      played: false,
      winner: null
    });
  }

  state.fifaWorldCup = {
    season: state.season,
    managedNationId: nations.some(n => n.id === managedNationId) ? managedNationId : "nat_BR",
    inviteAccepted: false,
    formation: "4-3-3",
    tactic: "balanced",
    squad: [],
    squadNationId: null,
    nations,
    callups: eligibleCallups,
    fifaBonusTotal,
    rounds: [r16, [], [], []],
    currentStage: 0,
    finished: false,
    eliminated: false,
    championId: null,
    playerStatus: "Convite & Convocação"
  };
  ensureNationSquad(state.fifaWorldCup);

  if (eligibleCallups.length > 0) {
    addNews(`🌍 ANO DE COPA DO MUNDO! ${eligibleCallups.length} atleta(s) do seu elenco foram convocados (sem Lendas) — Bônus FIFA: +${formatMoney(fifaBonusTotal)}!`);
  } else {
    addNews(`🌍 ANO DE COPA DO MUNDO (T${state.season})! Você recebeu convite para comandar uma Seleção!`);
  }
}

function ensureNationSquad(wc) {
  if (!wc) return [];
  const nation = wc.nations.find(n => n.id === wc.managedNationId) || wc.nations[0];
  if (!wc.formation || !FORMATIONS_CATALOG[wc.formation]) wc.formation = "4-3-3";
  if (Array.isArray(wc.squad) && wc.squad.length >= 16 && wc.squadNationId === nation.id) {
    return wc.squad;
  }
  const natCode = nation.nat || "BR";
  const poolTargets = [
    { pos: "GOL", role: "GOL", count: 2 },
    { pos: "DEF", role: "ZAG", count: 6 },
    { pos: "MEI", role: "MC", count: 5 },
    { pos: "ATA", role: "CA", count: 5 }
  ];

  const myPlayers = (wc.callups || [])
    .filter(c => c.nat === natCode)
    .map(c => {
      const sq = state.squad.find(x => x.id === c.id);
      return {
        id: `wc_${c.id}`,
        name: c.name,
        pos: sq ? sq.pos : (c.role === "GOL" ? "GOL" : ["ZAG", "LAT"].includes(c.role) ? "DEF" : ["VOL", "MC", "MEI-A"].includes(c.role) ? "MEI" : "ATA"),
        role: c.role,
        ovr: c.ovr,
        fromClub: true,
        starter: false
      };
    });

  const realStars = [];
  if (typeof WORLD_SUPERSTARS_CLUBS !== "undefined") {
    WORLD_SUPERSTARS_CLUBS.forEach(cl => {
      (cl.players || []).forEach(p => {
        if (!p.isLegend && p.nat === natCode && !myPlayers.some(m => m.name === p.name)) {
          realStars.push({ id: `wc_rs_${p.id}`, name: p.name, pos: p.pos, role: p.role || p.pos, ovr: p.ovr, fromClub: false, starter: false });
        }
      });
    });
  }

  const rng = createRng(hashSeed(`NAT_SQUAD_${nation.id}_${wc.season || state.season}`));
  const natInfo = NATIONALITIES_CATALOG[natCode] || NATIONALITIES_CATALOG.BR;
  const usedNames = new Set([...myPlayers.map(p => p.name), ...realStars.map(p => p.name)]);

  const squad = [];
  let genIdx = 1;
  poolTargets.forEach(slot => {
    const picked = [];
    myPlayers.filter(p => p.pos === slot.pos).sort((a, b) => b.ovr - a.ovr).forEach(p => {
      if (picked.length < slot.count) picked.push(p);
    });
    realStars.filter(p => p.pos === slot.pos).sort((a, b) => b.ovr - a.ovr).forEach(p => {
      if (picked.length < slot.count && !picked.some(x => x.name === p.name)) picked.push(p);
    });
    while (picked.length < slot.count) {
      let genName = "";
      for (let tries = 0; tries < 10; tries++) {
        const fn = natInfo.first[Math.floor(rng() * natInfo.first.length)];
        const ln = natInfo.last[Math.floor(rng() * natInfo.last.length)];
        genName = `${fn} ${ln}`;
        if (!usedNames.has(genName)) break;
      }
      usedNames.add(genName);
      const roleChoices = ROLE_OPTIONS_BY_POS[slot.pos] || [slot.role];
      const genRole = roleChoices[Math.floor(rng() * roleChoices.length)];
      const genOvr = clamp((nation.ovr || 82) + Math.floor(rng() * 5) - 2, 74, 92);
      picked.push({ id: `wc_gen_${nation.nat}_${genIdx++}`, name: genName, pos: slot.pos, role: genRole, ovr: genOvr, fromClub: false, starter: false });
    }
    squad.push(...picked);
  });

  wc.squad = squad;
  wc.squadNationId = nation.id;
  autoSelectWcLineup(wc);
  return wc.squad;
}

function autoSelectWcLineup(wc) {
  if (!wc || !Array.isArray(wc.squad)) return;
  const form = FORMATIONS_CATALOG[wc.formation] || FORMATIONS_CATALOG["4-3-3"];
  wc.squad.forEach(p => { p.starter = false; });
  ["GOL", "DEF", "MEI", "ATA"].forEach(pos => {
    const req = form.counts[pos] || 0;
    wc.squad
      .filter(p => p.pos === pos)
      .sort((a, b) => b.ovr - a.ovr)
      .slice(0, req)
      .forEach(p => { p.starter = true; });
  });
}

function setWcFormation(formId) {
  if (!state.fifaWorldCup || !FORMATIONS_CATALOG[formId]) return;
  state.fifaWorldCup.formation = formId;
  ensureNationSquad(state.fifaWorldCup);
  autoSelectWcLineup(state.fifaWorldCup);
  saveState();
  renderWorldCupTab();
}

function setWcTactic(tactic) {
  if (!state.fifaWorldCup) return;
  state.fifaWorldCup.tactic = tactic;
  saveState();
  renderWorldCupTab();
}

function swapWcBenchPlayer(benchId) {
  const wc = state.fifaWorldCup;
  if (!wc || !Array.isArray(wc.squad)) return;
  const benchP = wc.squad.find(p => p.id === benchId && !p.starter);
  if (!benchP) return;
  const samePosStarters = wc.squad.filter(p => p.starter && p.pos === benchP.pos).sort((a, b) => a.ovr - b.ovr);
  if (samePosStarters.length === 0) return;
  const outP = samePosStarters[0];
  outP.starter = false;
  benchP.starter = true;
  showToast(`🔄 ${benchP.name} (OVR ${benchP.ovr}) entrou no lugar de ${outP.name}!`);
  saveState();
  renderWorldCupTab();
}

function renderWorldCupTab() {
  const navBtn = document.getElementById("nav-tab-worldcup");
  const wc = state.fifaWorldCup;
  if (navBtn) {
    navBtn.classList.toggle("hidden", !wc);
  }
  if (!wc) {
    const wcPane = document.getElementById("tab-worldcup");
    if (wcPane && wcPane.classList.contains("active")) {
      switchTab("dashboard");
    }
    return;
  }

  ensureNationSquad(wc);
  const getNat = id => wc.nations.find(n => n.id === id);
  const myNat = getNat(wc.managedNationId) || wc.nations[0];
  const pending = getPendingFifaWorldCupInfo();
  const oppNat = pending
    ? getNat(pending.match.home === wc.managedNationId ? pending.match.away : pending.match.home)
    : null;
  const canPick = wc.currentStage === 0 && !wc.finished && !wc.eliminated;
  const callups = wc.callups || [];
  const myClubInNat = callups.filter(c => c.nat === myNat.nat);
  const callupBoost = Math.min(3.5, myClubInNat.length * 0.8);
  const legendsCount = state.squad.filter(p => p.isLegend).length;

  const badgeEl = document.getElementById("wc-tab-status-badge");
  if (badgeEl) badgeEl.textContent = wc.playerStatus;

  const headerEl = document.getElementById("wc-tab-header");
  if (headerEl) {
    headerEl.innerHTML = `
      <div class="fwc-invite-banner" style="margin-bottom:0;">
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:12px;flex:1;min-width:240px;">
            ${renderCrestSVG(myNat.crest, myNat.short, 56)}
            <div>
              <strong style="font-size:1.05rem;display:block;">👔 ${state.managerName} no comando: ${myNat.name}</strong>
              <span style="font-size:0.84rem;opacity:0.9;">
                Convite oficial FIFA na Temporada ${wc.season} • Força efetiva da Seleção: <strong>${(myNat.ovr + callupBoost).toFixed(1)} OVR</strong>${callupBoost > 0 ? ` (+${callupBoost.toFixed(1)} dos seus convocados!)` : ""}
              </span>
            </div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            ${canPick ? `
              <select id="wc-tab-nation-select" class="select-input" style="font-size:0.86rem;padding:8px 10px;" onchange="selectFifaNation(this.value)">
                ${wc.nations.map(n => `<option value="${n.id}" ${n.id === wc.managedNationId ? "selected" : ""}>${n.name} (OVR ${n.ovr})</option>`).join("")}
              </select>
            ` : ""}
            ${pending ? `<button type="button" class="btn btn-primary" onclick="state.fifaWorldCup.inviteAccepted = true; playFifaWorldCupStage();">🌍 Jogar ${pending.stageName} ▶</button>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  const callupsEl = document.getElementById("wc-tab-callups");
  if (callupsEl) {
    callupsEl.innerHTML = callups.length === 0
      ? `<small class="muted">Nenhum atleta atual do ${state.clubName} (OVR 76+, sem Lendas) foi convocado nesta edição — você ainda comanda a Seleção normalmente!</small>`
      : `
        <div style="font-size:0.85rem;">
          <strong>✈️ Convocados do ${state.clubName} (sem Lendas): ${callups.length} atleta(s)</strong> &bull;
          Indenização FIFA recebida: <strong class="pos-val">+${formatMoney(wc.fifaBonusTotal || 0)}</strong> (+10% valorização)
        </div>
        <div class="wc-callup-pills">
          ${callups.map(c => `<span class="wc-callup-pill">${renderFlagSVG(c.nat)} <strong>${c.name}</strong> (${c.role} • OVR ${c.ovr})</span>`).join("")}
        </div>
        ${legendsCount > 0 ? `<small class="muted" style="display:block;margin-top:6px;">🏛️ ${legendsCount} Lenda(s) histórica(s) do clube não participam da convocação oficial.</small>` : ""}
      `;
  }

  // Esquema tático + Campinho 2D da Seleção
  const form = FORMATIONS_CATALOG[wc.formation] || FORMATIONS_CATALOG["4-3-3"];
  const formDesc = document.getElementById("wc-formation-desc");
  if (formDesc) formDesc.textContent = `${form.label} — ${form.desc}`;

  const formPicker = document.getElementById("wc-formation-picker");
  if (formPicker) {
    formPicker.innerHTML = Object.values(FORMATIONS_CATALOG).map(f => `
      <button type="button" class="pill ${f.id === wc.formation ? "active" : ""}" onclick="setWcFormation('${f.id}')">${f.id}</button>
    `).join("");
  }

  const pitchEl = document.getElementById("wc-pitch");
  if (pitchEl) {
    const starters = wc.squad.filter(p => p.starter);
    const renderWcRow = (pos) => {
      const players = starters.filter(p => p.pos === pos);
      return `<div class="pitch-row">${players.map(p => `
        <div class="pitch-player ${p.fromClub ? "from-club" : ""}" title="${p.name} (${p.role}, OVR ${p.ovr})${p.fromClub ? " — Convocado do seu clube!" : ""}">
          <div class="pitch-badge" style="background:${myNat.crest ? myNat.crest.primary : "#16a34a"};color:${myNat.crest && myNat.crest.primary === "#ffffff" ? "#0f172a" : "#ffffff"};">
            <span>${p.ovr}</span>
          </div>
          <span class="pitch-name">${p.name.split(" ")[0]}${p.fromClub ? " ⭐" : ""}</span>
          <small class="pitch-meta">${p.role}</small>
        </div>
      `).join("")}</div>`;
    };
    pitchEl.innerHTML = `
      <div class="pitch-line-mid"></div>
      <div class="pitch-circle"></div>
      <div class="pitch-box-top"></div>
      <div class="pitch-box-bottom"></div>
      ${renderWcRow("ATA")}
      ${renderWcRow("MEI")}
      ${renderWcRow("DEF")}
      ${renderWcRow("GOL")}
    `;
  }

  // Próximo jogo, Postura Tática e Banco de Reservas
  const nextBox = document.getElementById("wc-next-match-box");
  if (nextBox) {
    nextBox.innerHTML = pending
      ? `
        <div class="line-item"><span>Fase Atual</span><strong>${pending.stageName}</strong></div>
        <div class="line-item"><span>Confronto</span><strong>${renderFlagSVG(myNat.nat)} ${myNat.name} vs ${renderFlagSVG(oppNat.nat)} ${oppNat.name}</strong></div>
        <div class="line-item"><span>Força Adversária</span><strong>OVR ${oppNat.ovr} (${oppNat.style})</strong></div>
        <div class="line-item"><span>Prêmio por Vitória</span><strong class="pos-val">${pending.stage === 3 ? "+R$ 1.200.000 + Taça 🌍" : "+R$ 120.000"}</strong></div>
      `
      : `<div class="line-item"><span>Status na Copa</span><strong>${wc.playerStatus}</strong></div>`;
  }

  const currTactic = wc.tactic || "balanced";
  const tacEl = document.getElementById("wc-tactic-options");
  if (tacEl) {
    tacEl.innerHTML = `
      <button type="button" class="pill ${currTactic === "offensive" ? "active" : ""}" onclick="setWcTactic('offensive')">🔥 Ofensiva</button>
      <button type="button" class="pill ${currTactic === "balanced" ? "active" : ""}" onclick="setWcTactic('balanced')">⚖️ Equilibrada</button>
      <button type="button" class="pill ${currTactic === "defensive" ? "active" : ""}" onclick="setWcTactic('defensive')">🛡️ Defensiva</button>
    `;
  }

  const benchEl = document.getElementById("wc-bench-grid");
  if (benchEl) {
    const bench = wc.squad.filter(p => !p.starter).sort((a, b) => b.ovr - a.ovr);
    benchEl.innerHTML = bench.map(p => `
      <div class="bench-chip" onclick="swapWcBenchPlayer('${p.id}')" title="Clique para colocar ${p.name} como titular">
        <div class="bench-chip-top">
          <span class="pos-tag pos-${p.pos}">${p.role}</span>
          <strong>OVR ${p.ovr}</strong>
        </div>
        <div class="bench-chip-name">${p.name}${p.fromClub ? " ⭐" : ""}</div>
      </div>
    `).join("");
  }

  const bracketEl = document.getElementById("wc-tab-bracket");
  if (bracketEl) {
    bracketEl.innerHTML = FIFA_WC_STAGE_NAMES.map((stageName, sIdx) => {
      const matches = wc.rounds[sIdx] || [];
      if (matches.length === 0) {
        return `<div class="cup-stage-col"><h4>${stageName}</h4><div class="muted" style="font-size:0.78rem;">Aguardando classificados...</div></div>`;
      }
      return `
        <div class="cup-stage-col">
          <h4>${stageName}</h4>
          ${matches.map(m => {
            const h = getNat(m.home), a = getNat(m.away);
            const isMine = m.home === wc.managedNationId || m.away === wc.managedNationId;
            return `
              <div class="cup-match-box ${isMine ? "is-player" : ""}">
                <div class="cup-team-row ${m.winner === m.home ? "winner" : ""}">
                  <span>${renderFlagSVG(h.nat)} ${h.name}</span>
                  <strong>${m.played ? m.homeGoals : "–"}</strong>
                </div>
                <div class="cup-team-row ${m.winner === m.away ? "winner" : ""}">
                  <span>${renderFlagSVG(a.nat)} ${a.name}</span>
                  <strong>${m.played ? m.awayGoals : "–"}</strong>
                </div>
                ${m.penalties ? `<div class="cup-pen-note">Pênaltis: ${m.penalties.home} x ${m.penalties.away}</div>` : ""}
              </div>
            `;
          }).join("")}
          ${sIdx === 3 && wc.championId ? `<div class="cup-champion-banner">🌍🏆 CAMPEÃ MUNDIAL: ${getNat(wc.championId).name}</div>` : ""}
        </div>
      `;
    }).join("");
  }
}

function buildNationLineup(nation, clubCallups = []) {
  if (!nation) return [];
  const natCode = nation.nat || "BR";
  const slotsNeeded = [
    { pos: "GOL", role: "GOL", count: 1 },
    { pos: "DEF", role: "ZAG", count: 4 },
    { pos: "MEI", role: "MC", count: 3 },
    { pos: "ATA", role: "CA", count: 3 }
  ];

  // 1. Convocados do próprio clube (sem Lendas!)
  const myPlayers = (clubCallups || [])
    .filter(c => c.nat === natCode)
    .map(c => {
      const sq = state.squad.find(x => x.id === c.id);
      return {
        name: c.name,
        pos: sq ? sq.pos : (c.role === "GOL" ? "GOL" : ["ZAG", "LAT"].includes(c.role) ? "DEF" : ["VOL", "MC", "MEI-A"].includes(c.role) ? "MEI" : "ATA"),
        role: c.role,
        ovr: c.ovr,
        fromClub: true
      };
    });

  // 2. Craques reais atuais daquela nacionalidade (sem Lendas!)
  const realStars = [];
  if (typeof WORLD_SUPERSTARS_CLUBS !== "undefined") {
    WORLD_SUPERSTARS_CLUBS.forEach(cl => {
      (cl.players || []).forEach(p => {
        if (!p.isLegend && p.nat === natCode && !myPlayers.some(m => m.name === p.name)) {
          realStars.push({ name: p.name, pos: p.pos, role: p.role || p.pos, ovr: p.ovr, fromClub: false });
        }
      });
    });
  }

  const rng = createRng(hashSeed(`LINEUP_${nation.id}_${state.season}`));
  const natInfo = NATIONALITIES_CATALOG[natCode] || NATIONALITIES_CATALOG.BR;
  const usedNames = new Set([...myPlayers.map(p => p.name), ...realStars.map(p => p.name)]);

  const lineup = [];
  slotsNeeded.forEach(slot => {
    const picked = [];
    myPlayers.filter(p => p.pos === slot.pos).sort((a, b) => b.ovr - a.ovr).forEach(p => {
      if (picked.length < slot.count) picked.push(p);
    });
    realStars.filter(p => p.pos === slot.pos).sort((a, b) => b.ovr - a.ovr).forEach(p => {
      if (picked.length < slot.count && !picked.some(x => x.name === p.name)) picked.push(p);
    });
    while (picked.length < slot.count) {
      let genName = "";
      for (let tries = 0; tries < 8; tries++) {
        const fn = natInfo.first[Math.floor(rng() * natInfo.first.length)];
        const ln = natInfo.last[Math.floor(rng() * natInfo.last.length)];
        genName = `${fn} ${ln}`;
        if (!usedNames.has(genName)) break;
      }
      usedNames.add(genName);
      const roleChoices = ROLE_OPTIONS_BY_POS[slot.pos] || [slot.role];
      const genRole = roleChoices[Math.floor(rng() * roleChoices.length)];
      const genOvr = clamp((nation.ovr || 82) + Math.floor(rng() * 5) - 2, 74, 92);
      picked.push({ name: genName, pos: slot.pos, role: genRole, ovr: genOvr, fromClub: false });
    }
    lineup.push(...picked);
  });

  return lineup;
}

function setFifaWcTactic(tactic) {
  if (!state.fifaWorldCup) return;
  state.fifaWorldCup.tactic = tactic;
  saveState();
  openFifaWorldCupModal();
}

function acceptFifaWcInviteAndPlay(playNow = false) {
  if (!state.fifaWorldCup) return;
  state.fifaWorldCup.inviteAccepted = true;
  if (state.fifaWorldCup.playerStatus === "Convite & Convocação") {
    state.fifaWorldCup.playerStatus = FIFA_WC_STAGE_NAMES[state.fifaWorldCup.currentStage] || "Oitavas de Final";
  }
  saveState();
  document.getElementById("fifa-wc-modal").classList.add("hidden");
  renderAll();
  if (playNow) {
    playFifaWorldCupStage();
  }
}

function openFifaWorldCupModal() {
  const wc = state.fifaWorldCup;
  const modal = document.getElementById("fifa-wc-modal");
  if (!wc || !modal) return;
  const getNat = id => wc.nations.find(n => n.id === id);
  const myNat = getNat(wc.managedNationId) || wc.nations[0];
  const pending = getPendingFifaWorldCupInfo();
  const oppNat = pending
    ? getNat(pending.match.home === wc.managedNationId ? pending.match.away : pending.match.home)
    : null;

  const canPick = wc.currentStage === 0 && !wc.finished && !wc.eliminated;
  const callups = wc.callups || [];
  const myClubInNat = callups.filter(c => c.nat === myNat.nat);
  const legendsCount = state.squad.filter(p => p.isLegend).length;
  const callupBoost = Math.min(3.5, myClubInNat.length * 0.8);
  const lineup = buildNationLineup(myNat, callups);
  const currTactic = wc.tactic || "balanced";

  document.getElementById("fwc-modal-subtitle").textContent = wc.inviteAccepted
    ? `🌍 Central da Seleção • Copa do Mundo (T${wc.season})`
    : `📩 Convite Oficial FIFA • Copa do Mundo (T${wc.season})`;
  document.getElementById("fwc-modal-title").textContent = `${myNat.name} — Convocação & Escalação`;

  document.getElementById("fwc-modal-body").innerHTML = `
    <div class="fwc-invite-banner">
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
        ${renderCrestSVG(myNat.crest, myNat.short, 52)}
        <div style="flex:1;min-width:220px;">
          <strong style="font-size:1rem;display:block;">👔 Convite Oficial para Treinar na Copa do Mundo!</strong>
          <p style="font-size:0.84rem;margin-top:3px;opacity:0.92;">
            Pelo destaque no comando do <strong>${state.clubName}</strong>, a FIFA e as confederações convidaram você (<strong>${state.managerName}</strong>) para assumir uma Seleção no mata-mata da Copa do Mundo!
          </p>
        </div>
      </div>
      ${canPick ? `
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:10px;">
          <label for="fwc-modal-nation-select" style="font-size:0.84rem;font-weight:700;">🌍 Escolher Seleção:</label>
          <select id="fwc-modal-nation-select" class="select-input" style="font-size:0.84rem;padding:6px 10px;" onchange="selectFifaNation(this.value); openFifaWorldCupModal();">
            ${wc.nations.map(n => `<option value="${n.id}" ${n.id === wc.managedNationId ? "selected" : ""}>${n.name} (OVR ${n.ovr})</option>`).join("")}
          </select>
        </div>
      ` : ""}
    </div>

    <div style="margin-bottom:14px;">
      <strong style="font-size:0.9rem;">✈️ Convocação do seu Clube (${state.clubName})</strong>
      ${callups.length === 0
        ? `<p class="muted" style="font-size:0.82rem;margin-top:4px;">Nenhum atleta atual do seu clube atingiu OVR 76+ para convocação nesta edição (você ainda pode treinar sua Seleção normalmente!).</p>`
        : `
          <p style="font-size:0.82rem;margin-top:4px;">
            <strong>${callups.length} atleta(s) convocado(s)</strong> &bull;
            Indenização FIFA recebida: <strong class="pos-val">+${formatMoney(wc.fifaBonusTotal || 0)}</strong> (+10% valor de mercado).
          </p>
          <div class="wc-callup-pills">
            ${callups.map(c => `<span class="wc-callup-pill">${renderFlagSVG(c.nat)} <strong>${c.name}</strong> (${c.role} • OVR ${c.ovr})</span>`).join("")}
          </div>
        `}
      ${legendsCount > 0 ? `<small class="muted" style="display:block;margin-top:6px;">🏛️ Nota: ${legendsCount} Lenda(s) histórica(s) do elenco não participam da convocação oficial da Copa.</small>` : ""}
    </div>

    <div style="margin-bottom:14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <strong style="font-size:0.9rem;">⚽ Escalação Titular — ${myNat.name} (OVR ${(myNat.ovr + callupBoost).toFixed(1)}${callupBoost > 0 ? ` • +${callupBoost.toFixed(1)} dos seus convocados!` : ""})</strong>
        <span class="badge badge-info">4-3-3 Seleção</span>
      </div>
      <div class="fwc-lineup-grid">
        ${lineup.map(p => `
          <div class="fwc-player-row ${p.fromClub ? "from-club" : ""}">
            <span style="display:flex;align-items:center;gap:6px;min-width:0;">
              <span class="pos-tag pos-${p.pos}">${p.role}</span>
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.name}${p.fromClub ? " ⭐" : ""}</span>
            </span>
            <strong>${p.ovr}</strong>
          </div>
        `).join("")}
      </div>
      <small class="muted" style="display:block;margin-top:5px;">⭐ Jogadores destacados em dourado são convocados do seu próprio clube!</small>
    </div>

    ${pending ? `
      <div class="squad-summary-box">
        <div class="line-item">
          <span>⚔️ Próximo Jogo (${pending.stageName})</span>
          <strong>${renderFlagSVG(myNat.nat)} ${myNat.name} vs ${renderFlagSVG(oppNat.nat)} ${oppNat.name} (OVR ${oppNat.ovr})</strong>
        </div>
        <div style="margin-top:8px;">
          <small style="font-weight:700;display:block;">🎯 Postura Tática da Seleção:</small>
          <div class="fwc-tactic-pills">
            <button type="button" class="pill ${currTactic === "offensive" ? "active" : ""}" onclick="setFifaWcTactic('offensive')">🔥 Ofensiva</button>
            <button type="button" class="pill ${currTactic === "balanced" ? "active" : ""}" onclick="setFifaWcTactic('balanced')">⚖️ Equilibrada</button>
            <button type="button" class="pill ${currTactic === "defensive" ? "active" : ""}" onclick="setFifaWcTactic('defensive')">🛡️ Defensiva</button>
          </div>
        </div>
      </div>
    ` : `<div class="alert-banner" style="margin:0;">${wc.playerStatus}</div>`}
  `;

  document.getElementById("fwc-modal-footer").innerHTML = pending
    ? `
      <button type="button" class="btn btn-secondary" onclick="acceptFifaWcInviteAndPlay(false)">Confirmar Seleção &amp; Voltar</button>
      <button type="button" class="btn btn-primary" onclick="acceptFifaWcInviteAndPlay(true)">🌍 ${wc.inviteAccepted ? `Jogar ${pending.stageName} ▶` : `Aceitar Convite & Jogar ${pending.stageName} ▶`}</button>
    `
    : `<button type="button" class="btn btn-primary" onclick="document.getElementById('fifa-wc-modal').classList.add('hidden')">Fechar</button>`;

  modal.classList.remove("hidden");
}

function selectFifaNation(nationId) {
  if (!state.fifaWorldCup || state.fifaWorldCup.currentStage > 0 || state.fifaWorldCup.finished) return;
  if (!state.fifaWorldCup.nations.some(n => n.id === nationId)) return;
  state.fifaWorldCup.managedNationId = nationId;
  state.fifaWorldCup.squadNationId = null;
  ensureNationSquad(state.fifaWorldCup);
  const chosen = state.fifaWorldCup.nations.find(n => n.id === nationId);
  showToast(`🌍 Você assumiu o comando de: ${chosen.name}!`);
  saveState();
  renderAll();
}

function getPendingFifaWorldCupInfo() {
  const wc = state.fifaWorldCup;
  if (!wc || wc.finished || wc.eliminated) return null;
  const stage = wc.currentStage;
  if (stage < 0 || stage > 3) return null;
  const matches = wc.rounds[stage] || [];
  const match = matches.find(m => !m.played && (m.home === wc.managedNationId || m.away === wc.managedNationId));
  if (!match) return null;
  return { stage, stageName: FIFA_WC_STAGE_NAMES[stage], match };
}

function playFifaWorldCupStage() {
  const pending = getPendingFifaWorldCupInfo();
  if (!pending) return;
  const wc = state.fifaWorldCup;
  const { stage, stageName, match: myMatch } = pending;
  const getNat = id => wc.nations.find(n => n.id === id);

  const myNat = getNat(wc.managedNationId);
  const myClubCallups = (wc.callups || []).filter(c => c.nat === myNat.nat);
  const callupBoost = Math.min(3.5, myClubCallups.length * 0.8);

  const stageMatches = wc.rounds[stage];
  const winners = [];
  let myHomeClub = null, myAwayClub = null, myRes = null;

  stageMatches.forEach(m => {
    const h = getNat(m.home);
    const a = getNat(m.away);
    const hOvr = h.ovr + (m.home === wc.managedNationId ? callupBoost : 0);
    const aOvr = a.ovr + (m.away === wc.managedNationId ? callupBoost : 0);
    const hStyle = m.home === wc.managedNationId ? (wc.tactic || h.style) : h.style;
    const aStyle = m.away === wc.managedNationId ? (wc.tactic || a.style) : a.style;
    const res = simulateMatchResult(hOvr, aOvr, hStyle, aStyle);
    m.homeGoals = res.homeGoals;
    m.awayGoals = res.awayGoals;
    m.played = true;
    if (res.homeGoals === res.awayGoals) {
      m.penalties = simulatePenalties();
      m.winner = m.penalties.home > m.penalties.away ? m.home : m.away;
    } else {
      m.winner = res.homeGoals > res.awayGoals ? m.home : m.away;
    }
    winners.push(m.winner);
    if (m === myMatch) {
      myHomeClub = h;
      myAwayClub = a;
      myRes = res;
    }
  });

  if (stage < 3) {
    const nextRound = [];
    for (let i = 0; i < winners.length; i += 2) {
      nextRound.push({
        home: winners[i],
        away: winners[i + 1],
        homeGoals: null,
        awayGoals: null,
        penalties: null,
        played: false,
        winner: null
      });
    }
    wc.rounds[stage + 1] = nextRound;
  }

  const playerWon = myMatch.winner === wc.managedNationId;
  let bonusPrize = 0;
  if (playerWon) {
    if (stage < 3) {
      wc.currentStage = stage + 1;
      wc.playerStatus = FIFA_WC_STAGE_NAMES[stage + 1];
      bonusPrize = 120000;
      state.cash += bonusPrize;
    } else {
      wc.finished = true;
      wc.championId = wc.managedNationId;
      wc.playerStatus = `🏆 CAMPEÃO DA COPA DO MUNDO (${myNat.name})!`;
      bonusPrize = 1200000;
      state.cash += bonusPrize;
      state.members += 600;
      state.morale = 100;
      recordTrophy(`🌍 Copa do Mundo — ${myNat.name} (T${state.season})`);

      myClubCallups.forEach(c => {
        const p = state.squad.find(x => x.id === c.id);
        if (p && !p.isLegend) {
          p.ovr = Math.min(GAME_CONFIG.MAX_PLAYER_OVR, p.ovr + 1);
          p.pot = Math.max(p.pot, p.ovr);
          p.isStar = true;
          adjustPlayerSalaryForOvr(p, false);
        }
      });

      addNews(`🌍🏆 CAMPEÃO DO MUNDO! Sob seu comando, ${myNat.name} conquistou a Copa do Mundo (+${formatMoney(bonusPrize)} e +600 sócios)!`);
      addWorldNews({
        title: `🌍 ${myNat.name} É CAMPEÃ DA COPA DO MUNDO!`,
        desc: `Comandada por ${state.managerName}, venceu a Grande Final e eternizou a Taça na Sala de Troféus!`,
        club: myNat,
        showAvatar: false
      });
    }
  } else {
    wc.eliminated = true;
    wc.playerStatus = stage === 3 ? `🥈 Vice da Copa do Mundo (${myNat.name})` : `Eliminado nas ${stageName} (${myNat.name})`;
    for (let s = stage + 1; s <= 3; s++) {
      const rem = wc.rounds[s] || [];
      const wList = [];
      rem.forEach(m => {
        const h = getNat(m.home), a = getNat(m.away);
        const r = simulateMatchResult(h.ovr, a.ovr, h.style, a.style);
        m.homeGoals = r.homeGoals; m.awayGoals = r.awayGoals; m.played = true;
        if (r.homeGoals === r.awayGoals) {
          m.penalties = simulatePenalties();
          m.winner = m.penalties.home > m.penalties.away ? m.home : m.away;
        } else {
          m.winner = r.homeGoals > r.awayGoals ? m.home : m.away;
        }
        wList.push(m.winner);
      });
      if (s < 3 && wList.length >= 2) {
        const nxt = [];
        for (let i = 0; i < wList.length; i += 2) {
          nxt.push({ home: wList[i], away: wList[i + 1], homeGoals: null, awayGoals: null, penalties: null, played: false, winner: null });
        }
        wc.rounds[s + 1] = nxt;
      }
      if (s === 3 && wList[0]) {
        wc.championId = wList[0];
        wc.finished = true;
      }
    }
  }

  const dreEntry = {
    round: `Copa ${stageName}`,
    ticketRevenue: 0,
    attendance: 0,
    memberRevenue: 0,
    sponsorAndPrizes: bonusPrize,
    transferNet: 0,
    fixedCosts: 0,
    interestExpense: 0,
    netResult: bonusPrize,
    operationalNet: bonusPrize,
    endingCash: state.cash,
    isCup: true,
    isWorldCup: true,
    isFifaWc: true
  };

  saveState();
  openMatchModal({
    modalTitle: `🌍 Copa do Mundo — ${stageName}`,
    homeClub: myHomeClub,
    awayClub: myAwayClub,
    homeGoals: myRes.homeGoals,
    awayGoals: myRes.awayGoals,
    penalties: myMatch.penalties,
    isHome: false,
    dreEntry
  });
}

function renderFifaWorldCupBracket() {
  const card = document.getElementById("fifa-wc-card");
  if (!card) return;
  const wc = state.fifaWorldCup;
  if (!wc) {
    card.classList.add("hidden");
    return;
  }
  card.classList.remove("hidden");
  const getNat = id => wc.nations.find(n => n.id === id);
  const myNat = getNat(wc.managedNationId);

  const badge = document.getElementById("fifa-wc-status-badge");
  if (badge) badge.textContent = wc.playerStatus;

  const callupsEl = document.getElementById("fifa-wc-callups");
  if (callupsEl) {
    const list = wc.callups || [];
    callupsEl.innerHTML = list.length === 0
      ? `<div class="muted" style="font-size:0.84rem;">Nenhum jogador atual (OVR 76+, sem Lendas) do seu clube foi convocado nesta edição. Você ainda pode comandar sua Seleção!</div>`
      : `
        <div style="font-size:0.84rem;">
          <strong>✈️ Convocados do seu clube (sem Lendas): ${list.length} atleta(s)</strong> &bull;
          Bônus FIFA recebido: <strong class="pos-val">+${formatMoney(wc.fifaBonusTotal || 0)}</strong>
        </div>
        <div class="wc-callup-pills">
          ${list.map(c => `<span class="wc-callup-pill">${renderFlagSVG(c.nat)} <strong>${c.name}</strong> (${c.role} • OVR ${c.ovr})</span>`).join("")}
        </div>
      `;
  }

  const pickerEl = document.getElementById("fifa-wc-picker");
  if (pickerEl) {
    const canPick = wc.currentStage === 0 && !wc.finished && !wc.eliminated;
    pickerEl.innerHTML = canPick
      ? `
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
          <label for="fifa-wc-nation-select" style="font-size:0.84rem;font-weight:700;">🌍 Escolha a Seleção para comandar:</label>
          <select id="fifa-wc-nation-select" class="select-input" style="font-size:0.84rem;padding:6px 10px;" onchange="selectFifaNation(this.value)">
            ${wc.nations.map(n => `<option value="${n.id}" ${n.id === wc.managedNationId ? "selected" : ""}>${n.name} (OVR ${n.ovr})</option>`).join("")}
          </select>
          <button type="button" class="btn btn-secondary btn-sm" onclick="openFifaWorldCupModal()">📋 Convocação &amp; Escalação</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="playFifaWorldCupStage()">🌍 Jogar ${FIFA_WC_STAGE_NAMES[0]} ▶</button>
        </div>
      `
      : `
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
          <span class="badge badge-info">Comandando: ${myNat ? myNat.name : "—"}</span>
          <button type="button" class="btn btn-secondary btn-sm" onclick="openFifaWorldCupModal()">📋 Ver Escalação da Seleção</button>
          ${!wc.finished && !wc.eliminated ? `<button type="button" class="btn btn-primary btn-sm" onclick="playFifaWorldCupStage()">🌍 Jogar ${FIFA_WC_STAGE_NAMES[wc.currentStage]} ▶</button>` : ""}
        </div>
      `;
  }

  const bracketEl = document.getElementById("fifa-wc-bracket");
  if (bracketEl) {
    bracketEl.innerHTML = FIFA_WC_STAGE_NAMES.map((stageName, sIdx) => {
      const matches = wc.rounds[sIdx] || [];
      if (matches.length === 0) {
        return `<div class="cup-stage-col"><h4>${stageName}</h4><div class="muted" style="font-size:0.78rem;">Aguardando classificados...</div></div>`;
      }
      return `
        <div class="cup-stage-col">
          <h4>${stageName}</h4>
          ${matches.map(m => {
            const h = getNat(m.home), a = getNat(m.away);
            const isMine = m.home === wc.managedNationId || m.away === wc.managedNationId;
            return `
              <div class="cup-match-box ${isMine ? "is-player" : ""}">
                <div class="cup-team-row ${m.winner === m.home ? "winner" : ""}">
                  <span>${renderFlagSVG(h.nat)} ${h.name}</span>
                  <strong>${m.played ? m.homeGoals : "–"}</strong>
                </div>
                <div class="cup-team-row ${m.winner === m.away ? "winner" : ""}">
                  <span>${renderFlagSVG(a.nat)} ${a.name}</span>
                  <strong>${m.played ? m.awayGoals : "–"}</strong>
                </div>
                ${m.penalties ? `<div class="cup-pen-note">Pênaltis: ${m.penalties.home} x ${m.penalties.away}</div>` : ""}
              </div>
            `;
          }).join("")}
          ${sIdx === 3 && wc.championId ? `<div class="cup-champion-banner">🌍🏆 CAMPEÃ MUNDIAL: ${getNat(wc.championId).name}</div>` : ""}
        </div>
      `;
    }).join("");
  }
}

function renderWorldCupBracket() {
  const card = document.getElementById("worldcup-card");
  if (!card) return;
  if (!state.worldCup) {
    card.classList.add("hidden");
    return;
  }
  card.classList.remove("hidden");
  const badge = document.getElementById("cwc-status-badge");
  const bracketEl = document.getElementById("cwc-bracket");
  const pending = getPendingWorldCupInfo();

  if (state.worldCup.championId) {
    const champ = getClubById(state.worldCup.championId);
    badge.textContent = `🏆 Campeão Mundial: ${champ.name}`;
    badge.className = "badge badge-success";
  } else if (pending) {
    badge.textContent = `⚡ Sua vez: ${pending.match.name}!`;
    badge.className = "badge badge-warning";
  } else {
    badge.textContent = state.worldCup.playerStatus;
    badge.className = "badge badge-info";
  }

  bracketEl.innerHTML = state.worldCup.rounds.map((m, idx) => {
    const hc = m.home ? getClubById(m.home) : null;
    const ac = m.away ? getClubById(m.away) : null;
    const renderRow = (club, goals, isWinner) => {
      if (!club) return `<div class="cup-team-row"><span class="muted">Vencedor da Semifinal</span><span>-</span></div>`;
      return `
        <div class="cup-team-row ${isWinner ? "winner" : ""}">
          <span class="club-cell">${renderCrestSVG(club.crest, club.short, 20)}<span>${club.name}${club.isPlayer ? " ⭐" : ""}</span></span>
          <strong>${m.played ? goals : "-"}</strong>
        </div>
      `;
    };
    return `
      <div class="cup-round-col">
        <div class="cup-round-title" style="color:#f472b6;">
          <span>${m.name}</span>
          <span>Prêmio: ${formatMoney(m.prizeWin)}</span>
        </div>
        <div class="cup-match-card is-player-match">
          ${renderRow(hc, m.homeGoals, m.played && m.winner === m.home)}
          ${renderRow(ac, m.awayGoals, m.played && m.winner === m.away)}
          ${m.penalties ? `<div class="cup-pen-note">Pênaltis: ${m.penalties.home} x ${m.penalties.away}</div>` : ""}
        </div>
        ${idx === 1 && state.worldCup.championId ? `<div class="cup-champion-banner">🏆 CAMPEÃO MUNDIAL: ${getClubById(state.worldCup.championId).name}</div>` : ""}
      </div>
    `;
  }).join("");
}

function renderLibertadoresBracket() {
  const card = document.getElementById("libertadores-card");
  if (!card) return;
  if (!state.libertadores) {
    card.classList.add("hidden");
    return;
  }
  card.classList.remove("hidden");
  const badge = document.getElementById("lib-status-badge");
  const bracketEl = document.getElementById("lib-bracket");
  const pending = getPendingLibInfo();

  if (state.libertadores.championId) {
    const champ = getClubById(state.libertadores.championId);
    badge.textContent = `🌎 Campeão: ${champ.name}`;
    badge.className = "badge badge-success";
  } else if (pending) {
    badge.textContent = `⚡ Sua vez: ${pending.meta.name}!`;
    badge.className = "badge badge-warning";
  } else {
    badge.textContent = state.libertadores.playerStatus;
    badge.className = "badge badge-info";
  }

  const stageNames = ["Quartas (após R5)", "Semifinal (após R9)", "Grande Final (após R13)"];
  const stagePrizes = ["Prêmio: R$ 450k", "Prêmio: R$ 750k", "Título: R$ 1,5M"];

  bracketEl.innerHTML = state.libertadores.rounds.map((matches, sIdx) => `
    <div class="cup-round-col">
      <div class="cup-round-title" style="color:#7dd3fc;">
        <span>${stageNames[sIdx]}</span>
        <span>${stagePrizes[sIdx]}</span>
      </div>
      ${matches.map(m => {
        const hc = m.home ? getClubById(m.home) : null;
        const ac = m.away ? getClubById(m.away) : null;
        const isPlayerMatch = m.home === "player" || m.away === "player";
        const renderTeamRow = (club, goals, isWinner) => {
          if (!club) return `<div class="cup-team-row"><span class="muted">A definir</span><span>-</span></div>`;
          return `
            <div class="cup-team-row ${isWinner ? "winner" : ""}">
              <span class="club-cell">
                ${renderCrestSVG(club.crest, club.short, 20)}
                <span>${club.name}${club.isPlayer ? " ⭐" : ""}</span>
              </span>
              <strong>${m.played ? goals : "-"}</strong>
            </div>
          `;
        };
        return `
          <div class="cup-match-card ${isPlayerMatch ? "is-player-match" : ""}">
            ${renderTeamRow(hc, m.homeGoals, m.played && m.winner === m.home)}
            ${renderTeamRow(ac, m.awayGoals, m.played && m.winner === m.away)}
            ${m.penalties ? `<div class="cup-pen-note">Pênaltis: ${m.penalties.home} x ${m.penalties.away}</div>` : ""}
          </div>
        `;
      }).join("")}
      ${sIdx === 2 && state.libertadores.championId ? `<div class="cup-champion-banner">🌎 Campeão da Libertadores: ${getClubById(state.libertadores.championId).name}</div>` : ""}
    </div>
  `).join("");
}

function renderCupBracket() {
  if (!state.cup) return;
  const badge = document.getElementById("cup-status-badge");
  const subtitleEl = document.getElementById("cup-subtitle");
  const bracketEl = document.getElementById("cup-bracket");
  const pending = getPendingCupInfo();
  const cupSched = getCupSchedule();
  const is32 = state.cup.rounds.length === 5;
  const lastIdx = state.cup.rounds.length - 1;

  if (subtitleEl) {
    subtitleEl.textContent = is32
      ? "Todos os 32 clubes das 4 divisões! Jogo único com pênaltis em caso de empate (após R2, R5, R8, R11 e R13)."
      : "Jogo único com pênaltis em caso de empate! Disputada após as rodadas 4 (Quartas), 8 (Semifinal) e 12 (Final).";
  }

  if (state.cup.championId) {
    const champ = getClubById(state.cup.championId);
    badge.textContent = `🏆 Campeão: ${champ.name}`;
    badge.className = "badge badge-success";
  } else if (pending) {
    badge.textContent = `⚡ Sua vez: ${pending.meta.name}!`;
    badge.className = "badge badge-warning";
  } else {
    badge.textContent = `Status: ${state.cup.playerStatus}`;
    badge.className = "badge badge-info";
  }

  bracketEl.innerHTML = state.cup.rounds.map((matches, sIdx) => {
    const meta = cupSched[sIdx];
    const prizeLabel = `Prêmio: ${formatMoney(meta.prizeWin)}`;
    // Coloca o confronto do jogador primeiro na coluna para fácil visualização na 1ª Fase (16 jogos)
    const ordered = [...matches].sort((a, b) => {
      const aP = a.home === "player" || a.away === "player" ? 1 : 0;
      const bP = b.home === "player" || b.away === "player" ? 1 : 0;
      return bP - aP;
    });
    return `
    <div class="cup-round-col">
      <div class="cup-round-title">
        <span>${meta.name} (após R${meta.afterRound})</span>
        <span>${prizeLabel}</span>
      </div>
      ${ordered.map(m => {
        const hc = m.home ? getClubById(m.home) : null;
        const ac = m.away ? getClubById(m.away) : null;
        const isPlayerMatch = m.home === "player" || m.away === "player";
        const renderTeamRow = (club, goals, isWinner) => {
          if (!club) return `<div class="cup-team-row"><span class="muted">A definir</span><span>-</span></div>`;
          return `
            <div class="cup-team-row ${isWinner ? "winner" : ""}">
              <span class="club-cell">
                ${renderCrestSVG(club.crest, club.short, 20)}
                <span>${club.name}${club.isPlayer ? " ⭐" : ""}</span>
              </span>
              <strong>${m.played ? goals : "-"}</strong>
            </div>
          `;
        };
        return `
          <div class="cup-match-card ${isPlayerMatch ? "is-player-match" : ""}">
            ${renderTeamRow(hc, m.homeGoals, m.played && m.winner === m.home)}
            ${renderTeamRow(ac, m.awayGoals, m.played && m.winner === m.away)}
            ${m.penalties ? `<div class="cup-pen-note">Pênaltis: ${m.penalties.home} x ${m.penalties.away}</div>` : ""}
          </div>
        `;
      }).join("")}
      ${sIdx === lastIdx && state.cup.championId ? `<div class="cup-champion-banner">🏆 Campeão da Copa do Brasil: ${getClubById(state.cup.championId).name}</div>` : ""}
    </div>
  `;
  }).join("");
}

function buildWorldCatalogEntries() {
  const entries = [];
  const ownedNames = new Set(state.squad.map(p => p.name.toLowerCase()));
  const currentLeagueByName = new Map();
  state.clubs.forEach(c => { if (!c.isPlayer) currentLeagueByName.set(c.name, c); });

  // 1. Clubes e Craques Mundiais por País / Liga (Europa / EUA / Arábia / América do Sul)
  WORLD_SUPERSTARS_CLUBS.forEach(wc => {
    wc.players.forEach(p => {
      entries.push({
        key: `world|${wc.id}|${p.id}`,
        league: wc.league || "🌎 Mundo",
        player: { ...p, goals: 0 },
        club: { id: wc.id, name: wc.name, short: wc.short, crest: wc.crest, divisionTag: wc.league || "🌎 Mundial" },
        isMine: ownedNames.has(p.name.toLowerCase()),
        isWorldStar: p.ovr >= 84,
        leagueClubId: null
      });
    });
  });

  // 2. Todos os clubes brasileiros vivos nas 4 divisões (refletindo acessos/rebaixamentos reais!)
  if (Array.isArray(state.worldDivisions) && state.worldDivisions.length === 4) {
    [3, 2, 1, 0].forEach(dIdx => {
      const div = state.worldDivisions[dIdx];
      if (!div || !Array.isArray(div.clubs)) return;
      div.clubs.forEach(c => {
        if (c.isPlayer || !Array.isArray(c.roster)) return;
        const isCurrentDiv = dIdx === state.divisionIndex;
        c.roster.forEach(p => {
          entries.push({
            key: `div|${div.id}|${c.name}|${p.name}`,
            league: `🇧🇷 Brasil (${div.name})`,
            player: p,
            club: { id: c.id, name: `${c.name} (${div.name})`, rawName: c.name, short: c.short, crest: c.crest },
            isMine: ownedNames.has(p.name.toLowerCase()),
            isWorldStar: p.name === "Neymar Jr" || p.ovr >= 84,
            leagueClubId: isCurrentDiv ? c.id : null
          });
        });
      });
    });
  } else {
    const seenClubs = new Set();
    DIVISIONS_CATALOG.forEach(div => {
      const divRng = createRng(hashSeed(`WORLD_DIV_${div.id}`));
      div.clubs.forEach(c => {
        if (seenClubs.has(c.name)) return;
        seenClubs.add(c.name);
        const liveClub = currentLeagueByName.get(c.name);
        const clubRef = liveClub || {
          ...c,
          id: `cat_${div.id}_${c.id}`,
          crest: generateRandomCrest(divRng, c.color)
        };
        const roster = (liveClub && Array.isArray(liveClub.roster))
          ? liveClub.roster
          : buildRivalRoster(clubRef, divRng);
        roster.forEach(p => {
          entries.push({
            key: `div|${div.id}|${clubRef.name}|${p.name}`,
            player: p,
            club: { id: clubRef.id, name: `${clubRef.name} (${div.name})`, rawName: clubRef.name, short: clubRef.short, crest: clubRef.crest },
            isMine: ownedNames.has(p.name.toLowerCase()),
            isWorldStar: p.name === "Neymar Jr" || p.ovr >= 84,
            leagueClubId: liveClub ? liveClub.id : null
          });
        });
      });
    });
    // Inclui também clubes da liga atual que não estejam em DIVISIONS_CATALOG (ex: times da turma no Modo Desafio)
    state.clubs.forEach(c => {
      if (c.isPlayer || seenClubs.has(c.name) || !Array.isArray(c.roster)) return;
      seenClubs.add(c.name);
      c.roster.forEach(p => {
        entries.push({
          key: `league|${c.id}|${p.id}`,
          league: "🏆 Liga Atual",
          player: p,
          club: { id: c.id, name: c.name, rawName: c.name, short: c.short, crest: c.crest },
          isMine: ownedNames.has(p.name.toLowerCase()),
          isWorldStar: p.ovr >= 84,
          leagueClubId: c.id
        });
      });
    });
  }

  return entries;
}

let _lastWorldEntriesCache = [];

function renderStats() {
  const leagueSel = document.getElementById("stats-league-filter");
  const clubSel = document.getElementById("stats-club-filter");
  const posSel = document.getElementById("stats-pos-filter");
  const sortSel = document.getElementById("stats-sort-filter");
  const searchEl = document.getElementById("stats-search-input");
  const tbody = document.querySelector("#stats-table tbody");
  const winBadge = document.getElementById("stats-window-badge");
  if (!clubSel || !tbody) return;

  const windowOpen = isTransferWindowOpen();
  const nextWin = getNextTransferWindowRound();
  if (winBadge) {
    winBadge.textContent = windowOpen
      ? `🟢 Janela ABERTA (R${state.round})`
      : nextWin ? `🔒 Janela FECHADA (reabre R${nextWin})` : "🔒 Janela FECHADA";
    winBadge.className = `badge ${windowOpen ? "badge-success" : "badge-danger"}`;
  }

  let allPlayers = [];
  let clubOptions = [];

  if (statsScope === "world") {
    _lastWorldEntriesCache = buildWorldCatalogEntries();
    allPlayers = _lastWorldEntriesCache;

    if (leagueSel) {
      leagueSel.classList.remove("hidden");
      const prevLeague = leagueSel.value || "ALL";
      const leagues = Array.from(new Set(allPlayers.map(it => it.league || "🌎 Mundo")));
      leagueSel.innerHTML = `<option value="ALL">🌍 Todas as Ligas (${leagues.length})</option>` +
        leagues.map(lg => `<option value="${lg}">${lg}</option>`).join("");
      if ([...leagueSel.options].some(o => o.value === prevLeague)) leagueSel.value = prevLeague;
      const selLg = leagueSel.value;
      if (selLg !== "ALL") allPlayers = allPlayers.filter(it => (it.league || "🌎 Mundo") === selLg);
    }

    const clubMap = new Map();
    allPlayers.forEach(it => { if (!clubMap.has(it.club.id)) clubMap.set(it.club.id, it.club.name); });
    clubOptions = Array.from(clubMap.entries()).map(([id, name]) => ({ id, name }));
  } else {
    if (leagueSel) leagueSel.classList.add("hidden");
    const playerClub = getClubById("player");
    state.squad.forEach(p => {
      allPlayers.push({ player: p, club: playerClub, isMine: true, leagueClubId: "player" });
    });
    state.clubs.forEach(c => {
      if (c.isPlayer || !Array.isArray(c.roster)) return;
      c.roster.forEach(p => {
        allPlayers.push({ player: p, club: c, isMine: false, leagueClubId: c.id });
      });
    });
    clubOptions = state.clubs.map(c => ({ id: c.id, name: `${c.name}${c.isPlayer ? " (Seu Clube)" : ""}` }));
  }

  const prevClubVal = clubSel.value || "ALL";
  clubSel.innerHTML = `<option value="ALL">Todos os Clubes (${clubOptions.length})</option>` +
    clubOptions.map(o => `<option value="${o.id}">${o.name}</option>`).join("");
  if ([...clubSel.options].some(o => o.value === prevClubVal)) clubSel.value = prevClubVal;

  const selectedClub = clubSel.value;
  const selectedPos = posSel ? posSel.value : "ALL";
  const sortBy = sortSel ? sortSel.value : (statsScope === "world" ? "ovr" : "goals");
  const query = normalizeSearchText(searchEl ? searchEl.value : "");

  const filtered = allPlayers.filter(item => {
    if (selectedClub !== "ALL" && item.club.id !== selectedClub) return false;
    if (selectedPos !== "ALL" && item.player.pos !== selectedPos) return false;
    if (query) {
      const hay = normalizeSearchText(`${item.player.name} ${item.club.name} ${getPlayerRole(item.player)}`);
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (sortBy === "goals") {
      if ((b.player.goals || 0) !== (a.player.goals || 0)) return (b.player.goals || 0) - (a.player.goals || 0);
      return b.player.ovr - a.player.ovr;
    }
    if (sortBy === "value") return b.player.value - a.player.value;
    return b.player.ovr - a.player.ovr;
  });

  const mult = state.staff && state.staff.scout ? 1.15 : 1.25;

  tbody.innerHTML = filtered.length === 0
    ? `<tr><td colspan="9" class="muted">Nenhum jogador encontrado para esse filtro.</td></tr>`
    : filtered.slice(0, 120).map((item, idx) => {
      const p = item.player;
      const c = item.club;
      const role = getPlayerRole(p);
      const offerPrice = item.isWorldStar
        ? p.value
        : Math.round((p.value * mult) / 10000) * 10000;
      const canOffer = !item.isMine && windowOpen && state.cash >= offerPrice;

      let actionHtml = `<span class="badge badge-success">No Seu Elenco</span>`;
      if (!item.isMine) {
        if (!windowOpen) {
          actionHtml = `<button class="btn btn-ghost btn-sm" disabled>🔒 Fechada</button>`;
        } else if (item.leagueClubId && statsScope === "league") {
          actionHtml = `<button class="btn btn-primary btn-sm" onclick="makeRivalOffer('${item.leagueClubId}','${p.id}')" ${!canOffer ? "disabled" : ""} title="Proposta direta ao rival">💸 ${formatMoney(offerPrice)}</button>`;
        } else {
          actionHtml = `<button class="btn btn-primary btn-sm" onclick="makeWorldOffer('${safeAttrEncode(item.key)}')" ${!canOffer ? "disabled" : ""} title="Negociação internacional / outra divisão">🌍 ${formatMoney(offerPrice)}</button>`;
        }
      }

      const detailCall = item.isMine
        ? `openPlayerDetail('squad','${p.id}')`
        : (item.leagueClubId && statsScope === "league")
          ? `openPlayerDetail('rival','${item.leagueClubId}','${p.id}')`
          : `openPlayerDetail('world','${safeAttrEncode(item.key)}')`;

      return `
        <tr class="${item.isMine ? "is-player-row" : ""}">
          <td><strong>${idx + 1}º</strong></td>
          <td><span class="player-name-cell">${renderFlagSVG(p.nat)}<button type="button" class="player-link" onclick="${detailCall}">${p.name}</button>${p.isLegend ? ' <span class="badge badge-warning">🏛️ Lenda</span>' : item.isWorldStar ? ' <span class="badge badge-warning">⭐ Craque</span>' : ""}</span></td>
          <td><span class="club-cell">${renderCrestSVG(c.crest, c.short, 20)}<span>${c.name}</span></span></td>
          <td><span class="pos-tag pos-${p.pos}" title="${ROLE_LABELS[role] || role}">${role}</span></td>
          <td>${p.age}</td>
          <td><span class="ovr-pill">${p.ovr}</span></td>
          <td><strong>${p.goals || 0}</strong></td>
          <td>${formatMoney(p.value)}</td>
          <td>${actionHtml}</td>
        </tr>
      `;
    }).join("");
}

function makeWorldOffer(encodedKey) {
  if (!isTransferWindowOpen()) {
    showToast("🔒 Janela de transferências fechada! Aguarde a próxima janela.");
    return;
  }
  if (isSquadFull()) {
    showToast(`🚫 Elenco no limite (${state.squad.length}/${GAME_CONFIG.MAX_SQUAD_SIZE})! Venda um jogador no Elenco antes de contratar.`);
    return;
  }
  const key = decodeURIComponent(encodedKey);
  const entry = _lastWorldEntriesCache.find(e => e.key === key);
  if (!entry || entry.isMine) return;

  const p = entry.player;
  const reqCheck = checkPlayerNegotiationRequirements(p);
  if (!reqCheck.ok) {
    showToast(reqCheck.msg);
    return;
  }
  const mult = state.staff && state.staff.scout ? 1.15 : 1.25;
  const price = entry.isWorldStar ? p.value : Math.round((p.value * mult) / 10000) * 10000;
  if (state.cash < price) {
    showToast("Caixa insuficiente para essa contratação!");
    return;
  }

  const mediaNote = entry.isWorldStar
    ? "\n\n⭐ EFEITO MÍDIA: Gera +400 sócios e +8% moral na hora, mas atenção ao salário alto!"
    : "";
  if (!confirm(`Contratar ${p.name} (OVR ${p.ovr}, salário ${formatMoney(p.salary)}/rod.) do ${entry.club.name} por ${formatMoney(price)}?${mediaNote}`)) {
    return;
  }

  state.cash -= price;
  state.transferNetRound -= price;

  // Se o clube também estiver na liga atual, remove do elenco rival
  if (entry.leagueClubId) {
    const rival = getClubById(entry.leagueClubId);
    if (rival && Array.isArray(rival.roster)) {
      const rIdx = rival.roster.findIndex(x => x.name === p.name);
      if (rIdx >= 0) {
        rival.roster.splice(rIdx, 1);
        rival.ovr = Math.max(54, Math.round((rival.ovr - 0.7) * 10) / 10);
      }
    }
  }

  state.squad.push({
    ...p,
    id: `p_${state.nextPlayerId++}`,
    starter: false,
    energy: 95,
    goals: p.goals || 0,
    injuredRounds: 0,
    fromYouth: false
  });

  if (entry.isWorldStar) {
    state.members += 400;
    state.morale = clamp(state.morale + 8, 15, 100);
    addNews(`🌟 CONTRATAÇÃO HISTÓRICA! ${p.name} (OVR ${p.ovr}) chegou por ${formatMoney(price)}! +400 sócios e festa da torcida!`);
    showToast(`🌟 ${p.name} anunciado! +400 sócios-torcedores!`);
  } else {
    addNews(`🔄 Reforço anunciado! ${p.name} (OVR ${p.ovr}) veio do ${entry.club.name} por ${formatMoney(price)}.`);
    showToast(`🎉 ${p.name} contratado!`);
  }

  saveState();
  renderAll();
}

function makeRivalOffer(clubId, playerId) {
  if (!isTransferWindowOpen()) {
    showToast("🔒 Janela de transferências fechada! Aguarde a próxima janela.");
    return;
  }
  if (isSquadFull()) {
    showToast(`🚫 Elenco no limite (${state.squad.length}/${GAME_CONFIG.MAX_SQUAD_SIZE})! Venda um jogador no Elenco antes de contratar.`);
    return;
  }
  const rival = getClubById(clubId);
  if (!rival || rival.isPlayer || !Array.isArray(rival.roster)) return;
  const idx = rival.roster.findIndex(p => p.id === playerId);
  if (idx === -1) return;
  const target = rival.roster[idx];
  const reqCheck = checkPlayerNegotiationRequirements(target);
  if (!reqCheck.ok) {
    showToast(reqCheck.msg);
    return;
  }

  const mult = state.staff && state.staff.scout ? 1.15 : 1.25;
  const offerPrice = Math.round((target.value * mult) / 10000) * 10000;
  if (state.cash < offerPrice) {
    showToast("Caixa insuficiente para essa proposta!");
    return;
  }

  if (!confirm(`Enviar proposta de ${formatMoney(offerPrice)} ao ${rival.name} por ${target.name} (OVR ${target.ovr})?`)) {
    return;
  }

  // Chance de o rival aceitar (craque máximo é um pouco mais difícil de liberar)
  const maxRivalOvr = Math.max(...rival.roster.map(p => p.ovr));
  const acceptChance = target.ovr >= maxRivalOvr ? 0.68 : 0.85;
  if (Math.random() > acceptChance) {
    showToast(`❌ O ${rival.name} recusou liberar ${target.name} nesta investida! Você pode tentar de novo.`);
    addNews(`Negociação: ${rival.name} recusou proposta de ${formatMoney(offerPrice)} por ${target.name}.`);
    saveState();
    renderAll();
    return;
  }

  state.cash -= offerPrice;
  state.transferNetRound -= offerPrice;
  rival.roster.splice(idx, 1);
  rival.ovr = Math.max(54, Math.round((rival.ovr - 0.7) * 10) / 10);

  state.squad.push({
    ...target,
    id: `p_${state.nextPlayerId++}`,
    starter: false,
    energy: 95,
    injuredRounds: 0
  });

  addNews(`💣 CONTRATAÇÃO DE RIVAL! ${target.name} (OVR ${target.ovr}) deixou o ${rival.name} e assinou por ${formatMoney(offerPrice)}!`);
  showToast(`🎉 ${rival.name} aceitou! ${target.name} agora é do ${state.clubName}!`);
  saveState();
  renderAll();
}

// ===================== NAVEGAÇÃO E EVENTOS INICIAIS =====================
function switchTab(tabName) {
  document.querySelectorAll(".nav-tab").forEach(t => t.classList.toggle("active", t.dataset.tab === tabName));
  document.querySelectorAll(".tab-pane").forEach(p => p.classList.toggle("active", p.id === `tab-${tabName}`));
  window.scrollTo(0, 0);
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  window.scrollTo(0, 0);
}

function resetToSetup() {
  localStorage.removeItem(STORAGE_KEY);
  state = null;
  document.getElementById("btn-continue-saved").classList.add("hidden");
  const landing = document.getElementById("setup-landing");
  const wizard = document.getElementById("setup-wizard");
  if (landing) landing.classList.remove("hidden");
  if (wizard) wizard.classList.add("hidden");
  showScreen("setup-screen");
}

document.addEventListener("DOMContentLoaded", () => {
  // Carrega tema visual salvo (padrão: original)
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "original";
  applyVisualTheme(savedTheme);
  document.querySelectorAll(".theme-select").forEach(sel => {
    sel.addEventListener("change", e => {
      applyVisualTheme(e.target.value);
      showToast(`Visual alterado para: ${e.target.options[e.target.selectedIndex].text}`);
    });
  });

  // Criador de Escudo interativo na tela inicial
  const builderCrest = {
    shape: "classic",
    pattern: "vstripes",
    icon: "initials",
    primary: "#10b981",
    secondary: "#ffffff",
    iconColor: "#facc15"
  };

  const clubNameInput = document.getElementById("club-name");
  const crestPreviewEl = document.getElementById("crest-preview");
  const shapePickerEl = document.getElementById("crest-shape-picker");
  const patternPickerEl = document.getElementById("crest-pattern-picker");
  const iconPickerEl = document.getElementById("crest-icon-picker");
  const primaryPickerEl = document.getElementById("color-picker");
  const secondaryPickerEl = document.getElementById("secondary-color-picker");
  const iconColorPickerEl = document.getElementById("icon-color-picker");

  function renderCrestBuilderUI() {
    const initials = getInitials(clubNameInput.value || "CG");
    crestPreviewEl.innerHTML = renderCrestSVG(builderCrest, initials, 84);

    shapePickerEl.innerHTML = CREST_OPTIONS.shapes.map(s => `
      <button type="button" class="mini-pill ${builderCrest.shape === s.id ? "active" : ""}" data-shape="${s.id}">${s.label}</button>
    `).join("");

    patternPickerEl.innerHTML = CREST_OPTIONS.patterns.map(p => `
      <button type="button" class="mini-pill ${builderCrest.pattern === p.id ? "active" : ""}" data-pattern="${p.id}">${p.label}</button>
    `).join("");

    iconPickerEl.innerHTML = CREST_OPTIONS.icons.map(ic => `
      <button type="button" class="mini-pill ${builderCrest.icon === ic.id ? "active" : ""}" data-icon="${ic.id}">${ic.label}</button>
    `).join("");

    primaryPickerEl.innerHTML = CREST_OPTIONS.primaryColors.map(c => `
      <button type="button" class="color-swatch ${builderCrest.primary === c ? "selected" : ""}" data-color="${c}" style="--swatch:${c}" title="${c}"></button>
    `).join("");

    secondaryPickerEl.innerHTML = CREST_OPTIONS.secondaryColors.map(c => `
      <button type="button" class="color-swatch ${builderCrest.secondary === c ? "selected" : ""}" data-color="${c}" style="--swatch:${c}" title="${c}"></button>
    `).join("");

    iconColorPickerEl.innerHTML = CREST_OPTIONS.secondaryColors.map(c => `
      <button type="button" class="color-swatch ${builderCrest.iconColor === c ? "selected" : ""}" data-color="${c}" style="--swatch:${c}" title="${c}"></button>
    `).join("");
  }

  shapePickerEl.addEventListener("click", e => {
    const btn = e.target.closest("[data-shape]");
    if (!btn) return;
    builderCrest.shape = btn.dataset.shape;
    renderCrestBuilderUI();
  });

  patternPickerEl.addEventListener("click", e => {
    const btn = e.target.closest("[data-pattern]");
    if (!btn) return;
    builderCrest.pattern = btn.dataset.pattern;
    renderCrestBuilderUI();
  });

  iconPickerEl.addEventListener("click", e => {
    const btn = e.target.closest("[data-icon]");
    if (!btn) return;
    builderCrest.icon = btn.dataset.icon;
    renderCrestBuilderUI();
  });

  primaryPickerEl.addEventListener("click", e => {
    const btn = e.target.closest("[data-color]");
    if (!btn) return;
    builderCrest.primary = btn.dataset.color;
    renderCrestBuilderUI();
  });

  secondaryPickerEl.addEventListener("click", e => {
    const btn = e.target.closest("[data-color]");
    if (!btn) return;
    builderCrest.secondary = btn.dataset.color;
    renderCrestBuilderUI();
  });

  iconColorPickerEl.addEventListener("click", e => {
    const btn = e.target.closest("[data-color]");
    if (!btn) return;
    builderCrest.iconColor = btn.dataset.color;
    renderCrestBuilderUI();
  });

  clubNameInput.addEventListener("input", () => {
    crestPreviewEl.innerHTML = renderCrestSVG(builderCrest, getInitials(clubNameInput.value || "CG"), 84);
  });

  document.getElementById("btn-random-crest").addEventListener("click", () => {
    const rnd = generateRandomCrest(Math.random);
    Object.assign(builderCrest, rnd);
    renderCrestBuilderUI();
  });

  renderCrestBuilderUI();

  // Verifica se existe jogo salvo
  const saved = loadState();
  const btnContinue = document.getElementById("btn-continue-saved");
  if (saved) {
    btnContinue.classList.remove("hidden");
    const savedTotal = getTotalRounds(saved);
    btnContinue.textContent = `▶ Continuar: ${saved.clubName} (Rodada ${Math.min(saved.round, savedTotal)}/${savedTotal})`;
    btnContinue.addEventListener("click", () => {
      state = saved;
      showScreen("game-screen");
      renderAll();
    });
  }

  // Navegação Menu Principal <-> Assistente de Novo Jogo
  const landingEl = document.getElementById("setup-landing");
  const wizardEl = document.getElementById("setup-wizard");
  const btnStartWiz = document.getElementById("btn-start-wizard");
  const btnBackLand = document.getElementById("btn-back-landing");
  if (btnStartWiz && landingEl && wizardEl) {
    btnStartWiz.addEventListener("click", () => {
      landingEl.classList.add("hidden");
      wizardEl.classList.remove("hidden");
      window.scrollTo(0, 0);
    });
  }
  if (btnBackLand && landingEl && wizardEl) {
    btnBackLand.addEventListener("click", () => {
      wizardEl.classList.add("hidden");
      landingEl.classList.remove("hidden");
      window.scrollTo(0, 0);
    });
  }

  // Seletor de modo de jogo (4 modos!)
  let selectedMode = "challenge";
  const br26DivGroup = document.getElementById("setup-br2026-div-group");
  const countryGroup = document.getElementById("setup-country-league-group");
  const setupMapCard = document.getElementById("setup-map-preview-card");
  const clubNameGroup = document.getElementById("setup-club-name-group");
  const clubNameFieldEl = document.getElementById("club-name");
  const crestBuilderBox = document.getElementById("setup-crest-builder");
  const ufStadiumRow = document.getElementById("setup-uf-stadium-row");
  const wcNationPicker = document.getElementById("setup-wc-nation-picker");
  const wcNationSel = document.getElementById("setup-wc-nation");
  const managerLabelEl = document.getElementById("setup-manager-label");

  if (wcNationSel && typeof WORLD_CUP_NATIONS !== "undefined") {
    wcNationSel.innerHTML = WORLD_CUP_NATIONS.map(n =>
      `<option value="${n.id}">${n.name} (${n.short}) — OVR ${n.ovr}</option>`
    ).join("");
  }

  window.updateSetupWorldCupPreview = function() {
    if (!wcNationSel || typeof WORLD_CUP_NATIONS === "undefined") return;
    const nat = WORLD_CUP_NATIONS.find(n => n.id === wcNationSel.value) || WORLD_CUP_NATIONS[0];
    const badge = document.getElementById("setup-wc-nation-badge");
    const crestBox = document.getElementById("setup-wc-crest-preview");
    const mapWrap = document.getElementById("setup-wc-worldmap-wrap");
    if (badge) badge.textContent = `${nat.name} (${nat.short}) • OVR ${nat.ovr}`;
    if (crestBox) {
      crestBox.innerHTML = `
        ${renderCrestSVG(nat.crest, nat.short, 44)}
        <div style="font-size:0.8rem;">
          <strong>${nat.name}</strong>
          <div class="muted">${renderFlagSVG(nat.nat)} Estilo: ${nat.style} • OVR ${nat.ovr}</div>
        </div>
      `;
    }
    if (mapWrap && typeof renderCountrySelectorMapSVG === "function") {
      const isoMap = { EN: "GB" };
      const iso = isoMap[nat.nat] || nat.nat;
      let svgHtml = renderCountrySelectorMapSVG("WORLD", iso);
      svgHtml = svgHtml.replaceAll("selectSetupRegion(", "void(");
      mapWrap.innerHTML = svgHtml;
      if (typeof initSvgMapPan === "function") initSvgMapPan(mapWrap);
    }
  };
  if (wcNationSel) wcNationSel.addEventListener("change", () => window.updateSetupWorldCupPreview());

  window.updateSetupCountryMap = function(preserveRegion = false) {
    const countrySel = document.getElementById("setup-country-league");
    const ufSel = document.getElementById("setup-club-uf");
    const mapWrap = document.getElementById("setup-map-svg-wrap");
    const mapTitle = document.getElementById("setup-map-title");
    const mapBadge = document.getElementById("setup-map-selected-badge");
    if (!ufSel || !mapWrap || typeof getCountryRegionsList !== "function") return;

    const effectiveCountry = (countrySel && countrySel.value) || "BR";
    const regions = getCountryRegionsList(effectiveCountry);
    if (!regions.length) return;

    const prevVal = preserveRegion ? ufSel.value : "";
    const defaultVal = effectiveCountry === "BR" ? "SP" : regions[0].id;
    const chosenVal = regions.some(r => r.id === prevVal || r.s === prevVal) ? prevVal : defaultVal;

    ufSel.innerHTML = regions.map(r =>
      `<option value="${r.id}" ${r.id === chosenVal ? "selected" : ""}>${r.s} — ${r.n}</option>`
    ).join("");
    ufSel.value = chosenVal;

    const activeReg = regions.find(r => r.id === chosenVal) || regions[0];
    const countryLabel = effectiveCountry === "BR"
      ? "🇧🇷 Brasil"
      : (typeof WORLD_MAPS_DATA !== "undefined" && WORLD_MAPS_DATA[effectiveCountry])
        ? `${WORLD_MAPS_DATA[effectiveCountry].flag} ${WORLD_MAPS_DATA[effectiveCountry].name}`
        : effectiveCountry;

    if (mapTitle) mapTitle.textContent = `🗺️ Mapa Interativo — ${countryLabel}`;
    if (mapBadge) mapBadge.textContent = `📍 ${activeReg.n} (${activeReg.s})`;
    if (typeof renderCountrySelectorMapSVG === "function") {
      mapWrap.innerHTML = renderCountrySelectorMapSVG(effectiveCountry, activeReg.id);
      if (typeof initSvgMapPan === "function") initSvgMapPan(mapWrap);
    }
  };

  window.selectSetupRegion = function(regionId) {
    const ufSel = document.getElementById("setup-club-uf");
    if (ufSel) {
      ufSel.value = regionId;
      window.updateSetupCountryMap(true);
    }
  };

  const updateModeFields = () => {
    const countrySel = document.getElementById("setup-country-league");
    const curCountry = (countrySel && countrySel.value) || "BR";
    const isWc = selectedMode === "worldcup_only";
    if (br26DivGroup) br26DivGroup.classList.toggle("hidden", !(selectedMode === "br2026" && curCountry === "BR"));
    if (countryGroup) countryGroup.classList.toggle("hidden", isWc);
    if (setupMapCard) setupMapCard.classList.toggle("hidden", isWc);
    if (clubNameGroup) clubNameGroup.classList.toggle("hidden", isWc);
    if (clubNameFieldEl) clubNameFieldEl.required = !isWc;
    if (crestBuilderBox) crestBuilderBox.classList.toggle("hidden", isWc);
    if (ufStadiumRow) ufStadiumRow.classList.toggle("hidden", isWc);
    if (wcNationPicker) wcNationPicker.classList.toggle("hidden", !isWc);
    if (managerLabelEl) managerLabelEl.textContent = isWc ? "Nome do Técnico da Seleção" : "Nome do Aluno ou Dupla";
    if (isWc) {
      window.updateSetupWorldCupPreview();
    } else {
      window.updateSetupCountryMap(true);
    }
  };

  const countrySelEl = document.getElementById("setup-country-league");
  if (countrySelEl) countrySelEl.addEventListener("change", () => {
    updateModeFields();
    window.updateSetupCountryMap(false);
  });
  const ufSelEl = document.getElementById("setup-club-uf");
  if (ufSelEl) ufSelEl.addEventListener("change", () => window.updateSetupCountryMap(true));
  window.updateSetupCountryMap(false);
  document.querySelectorAll("#game-mode-picker .choice-card").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#game-mode-picker .choice-card").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      selectedMode = btn.dataset.mode;
      updateModeFields();
    });
  });
  updateModeFields();

  // Form de início
  document.getElementById("setup-form").addEventListener("submit", async e => {
    e.preventDefault();
    const managerName = document.getElementById("manager-name").value;
    const clubName = document.getElementById("club-name").value;
    const seed = document.getElementById("class-seed").value;
    const useClassOpps = document.getElementById("use-class-opponents").checked;
    const countryLeagueEl = document.getElementById("setup-country-league");
    const countryLeague = countryLeagueEl ? countryLeagueEl.value : "BR";
    const br26DivEl = document.getElementById("setup-br2026-div");
    const br2026StartDiv = br26DivEl ? Number(br26DivEl.value) : 0;
    const clubUfEl = document.getElementById("setup-club-uf");
    const clubUf = clubUfEl ? clubUfEl.value : "SP";
    const stadiumNameEl = document.getElementById("setup-stadium-name");
    const stadiumName = stadiumNameEl ? stadiumNameEl.value : "";
    const wcNationId = wcNationSel ? wcNationSel.value : "nat_BR";

    let classOpponents = [];
    if (useClassOpps && countryLeague === "BR" && selectedMode !== "br2026" && selectedMode !== "worldcup_only") {
      showToast("Buscando times criados pelos colegas na planilha...");
      classOpponents = await fetchClassOpponentsList(clubName, managerName);
    }

    createNewGame({
      managerName,
      clubName,
      clubColor: builderCrest.primary,
      clubCrest: { ...builderCrest },
      seed,
      mode: selectedMode,
      countryLeague,
      br2026StartDiv,
      clubUf,
      stadiumName,
      wcNationId,
      classOpponents
    });
    showScreen("game-screen");
    switchTab(selectedMode === "worldcup_only" ? "worldcup" : "dashboard");
    renderAll();
  });

  // Abas
  document.querySelectorAll(".nav-tab").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll("[data-goto-tab]").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.gotoTab));
  });

  // Botão reiniciar
  document.getElementById("btn-reset-game").addEventListener("click", () => {
    if (confirm("Deseja reiniciar a temporada e voltar à tela inicial?")) {
      resetToSetup();
    }
  });

  // Tática e treino
  document.querySelectorAll("#tactic-options .choice-card").forEach(btn => {
    btn.addEventListener("click", () => {
      state.tactic = btn.dataset.tactic;
      saveState();
      renderAll();
    });
  });
  document.querySelectorAll("#training-options .choice-card").forEach(btn => {
    btn.addEventListener("click", () => {
      state.training = btn.dataset.training;
      saveState();
      renderAll();
    });
  });

  // Auto-escalar
  document.getElementById("btn-auto-lineup").addEventListener("click", () => {
    autoSelectLineup();
    showToast("11 melhores jogadores escalados automaticamente!");
    saveState();
    renderAll();
  });

  // Filtro mercado
  document.querySelectorAll("#market-filters .pill").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#market-filters .pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      marketFilter = btn.dataset.pos;
      renderMarketAndYouth();
    });
  });

  // Slider ingresso
  document.getElementById("ticket-slider").addEventListener("input", e => {
    state.ticketPrice = Number(e.target.value);
    state.ticketAdjusted = true;
    saveState();
    renderInfraAndMarketing();
    renderDashboard();
  });

  // Parâmetros de URL (?seed=TURMA&form=URL_GOOGLE_FORMS)
  applyUrlParamsOnLoad();

  // Botões de Progresso do Aluno
  document.getElementById("btn-open-progress").addEventListener("click", openProgressModal);
  document.getElementById("btn-close-progress").addEventListener("click", () => {
    document.getElementById("progress-modal").classList.add("hidden");
  });
  document.getElementById("btn-cloud-send").addEventListener("click", () => sendProgressToCloud(false));
  document.getElementById("btn-copy-progress-code").addEventListener("click", () => {
    const code = document.getElementById("progress-code-output").value;
    copyTextToClipboard(code, "Código de progresso copiado! Envie ao professor.");
  });
  document.getElementById("btn-copy-progress-text").addEventListener("click", () => {
    copyTextToClipboard(buildProgressPlainText(), "Resumo em texto copiado!");
  });
  document.getElementById("btn-send-google-form").addEventListener("click", sendToGoogleForms);
  document.getElementById("btn-download-save").addEventListener("click", downloadSaveJson);
  document.getElementById("btn-copy-full-save").addEventListener("click", copyFullSaveCode);

  // Carregar save (.json) ou via Código na tela inicial
  const inputImportSave = document.getElementById("input-import-save");
  document.getElementById("btn-import-save-setup").addEventListener("click", () => inputImportSave.click());
  document.getElementById("btn-import-code-setup").addEventListener("click", importSaveFromCode);
  inputImportSave.addEventListener("change", e => {
    const file = e.target.files[0];
    if (file) importSaveJsonFile(file);
    e.target.value = "";
  });

  // Filtros da aba Estatísticas & Guia Mundial
  ["stats-league-filter", "stats-club-filter", "stats-pos-filter", "stats-sort-filter"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("change", renderStats);
  });

  // Autonomia do Técnico
  const autoToggleEl = document.getElementById("coach-autonomy-toggle");
  if (autoToggleEl) {
    autoToggleEl.addEventListener("change", e => {
      state.coachAutonomy = e.target.checked;
      if (state.coachAutonomy) {
        autoSelectLineup(state, true);
      }
      saveState();
      showToast(state.coachAutonomy
        ? "🤖 Autonomia do Técnico ATIVADA! Ele já poupou quem está cansado (<65%) e cuidará da escalação."
        : "✋ Autonomia DESATIVADA! Você retomou o controle total.");
      renderAll();
    });
  }

  // Modal Dossiê do Rival
  document.getElementById("btn-close-rd").addEventListener("click", () => {
    document.getElementById("rival-dossier-modal").classList.add("hidden");
  });
  const searchStatsEl = document.getElementById("stats-search-input");
  if (searchStatsEl) searchStatsEl.addEventListener("input", renderStats);
  document.querySelectorAll("#stats-scope-pills .pill").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#stats-scope-pills .pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      statsScope = btn.dataset.scope;
      const sortSel = document.getElementById("stats-sort-filter");
      if (sortSel) sortSel.value = statsScope === "world" ? "ovr" : "goals";
      const clubSel = document.getElementById("stats-club-filter");
      if (clubSel) clubSel.value = "ALL";
      renderStats();
    });
  });

  document.getElementById("btn-close-pd").addEventListener("click", () => {
    document.getElementById("player-detail-modal").classList.add("hidden");
  });

  const btnCloseFwc = document.getElementById("btn-close-fwc");
  if (btnCloseFwc) {
    btnCloseFwc.addEventListener("click", () => {
      document.getElementById("fifa-wc-modal").classList.add("hidden");
    });
  }
  const btnCloseNeg = document.getElementById("btn-close-neg");
  if (btnCloseNeg) {
    btnCloseNeg.addEventListener("click", () => {
      document.getElementById("negotiation-modal").classList.add("hidden");
    });
  }
  const mktSearchEl = document.getElementById("market-search-input");
  if (mktSearchEl) {
    mktSearchEl.addEventListener("input", e => {
      marketSearchQuery = e.target.value || "";
      renderMarketAndYouth();
    });
  }

  // Debug Menu Secreto: 5 cliques no escudo ou Ctrl+Shift+D (PIN: PROF2026)
  let crestClickCount = 0;
  let crestClickTimer = null;
  document.getElementById("club-crest").addEventListener("click", () => {
    crestClickCount++;
    clearTimeout(crestClickTimer);
    crestClickTimer = setTimeout(() => { crestClickCount = 0; }, 1600);
    if (crestClickCount >= 5) {
      crestClickCount = 0;
      promptOpenDebugModal();
    }
  });
  document.addEventListener("keydown", e => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "d") {
      e.preventDefault();
      promptOpenDebugModal();
    }
  });
  document.getElementById("btn-close-debug").addEventListener("click", () => {
    document.getElementById("debug-modal").classList.add("hidden");
  });

  // Modal QR Code (tela inicial)
  document.getElementById("btn-open-qr").addEventListener("click", openQrModal);
  document.getElementById("btn-close-qr").addEventListener("click", () => {
    document.getElementById("qr-modal").classList.add("hidden");
  });
  document.getElementById("btn-copy-qr-url").addEventListener("click", () => {
    const url = document.getElementById("qr-modal-url").textContent;
    copyTextToClipboard(url, "Link do jogo copiado!");
  });

  // Painel do Professor
  document.getElementById("btn-open-teacher").addEventListener("click", openTeacherModal);
  document.getElementById("btn-close-teacher").addEventListener("click", () => {
    document.getElementById("teacher-modal").classList.add("hidden");
  });
  document.getElementById("btn-teacher-parse").addEventListener("click", importTeacherCodesFromTextarea);
  const inputTeacherJson = document.getElementById("input-teacher-json");
  document.getElementById("btn-teacher-import-json").addEventListener("click", () => inputTeacherJson.click());
  inputTeacherJson.addEventListener("change", e => {
    if (e.target.files && e.target.files.length > 0) {
      importTeacherJsonFiles(e.target.files);
    }
    e.target.value = "";
  });
  document.getElementById("btn-teacher-pull-cloud").addEventListener("click", pullTeacherRecordsFromCloud);
  document.getElementById("btn-copy-class-link").addEventListener("click", copyTeacherClassLink);
  document.getElementById("btn-copy-gas-script").addEventListener("click", copyGoogleAppsScriptTemplate);
  document.getElementById("btn-teacher-podium").addEventListener("click", openPodiumModal);
  const teacherLeagueFilterEl = document.getElementById("teacher-league-filter");
  if (teacherLeagueFilterEl) {
    teacherLeagueFilterEl.addEventListener("change", renderTeacherTable);
  }

  // Filtros do Elenco Completo
  document.querySelectorAll("#squad-pos-filter .pill").forEach(btn => {
    btn.addEventListener("click", () => {
      squadPosFilter = btn.dataset.pos || "ALL";
      document.querySelectorAll("#squad-pos-filter .pill").forEach(b => b.classList.toggle("active", b === btn));
      renderSquad();
    });
  });
  const sqStatusEl = document.getElementById("squad-status-filter");
  if (sqStatusEl) {
    sqStatusEl.addEventListener("change", e => {
      squadStatusFilter = e.target.value || "ALL";
      renderSquad();
    });
  }
  const sqSearchEl = document.getElementById("squad-search-input");
  if (sqSearchEl) {
    sqSearchEl.addEventListener("input", e => {
      squadSearchQuery = e.target.value || "";
      renderSquad();
    });
  }
  document.getElementById("btn-close-podium").addEventListener("click", () => {
    document.getElementById("podium-modal").classList.add("hidden");
  });
  document.getElementById("btn-teacher-export-csv").addEventListener("click", exportTeacherCsv);
  document.getElementById("btn-teacher-clear").addEventListener("click", () => {
    if (confirm("Limpar todos os alunos listados no Painel do Professor?")) {
      localStorage.removeItem(TEACHER_STORAGE_KEY);
      renderTeacherTable();
      showToast("Lista da turma limpa.");
    }
  });
});

// ===================== PROGRESSO, GOOGLE FORMS & PAINEL DO PROFESSOR =====================
function copyTextToClipboard(text, successMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => prompt("Copie o texto:", text));
  } else {
    prompt("Copie o texto:", text);
  }
}

function applyUrlParamsOnLoad() {
  try {
    const params = new URLSearchParams(window.location.search);
    const seedParam = params.get("seed");
    const formParam = params.get("form");
    const syncParam = params.get("sync");
    if (seedParam) {
      const seedEl = document.getElementById("class-seed");
      if (seedEl) seedEl.value = seedParam.trim().toUpperCase().slice(0, 20);
      const tSeedEl = document.getElementById("teacher-seed-input");
      if (tSeedEl) tSeedEl.value = seedParam.trim().toUpperCase().slice(0, 20);
    }
    if (formParam) {
      localStorage.setItem(FORM_URL_STORAGE_KEY, formParam.trim());
    }
    if (syncParam) {
      localStorage.setItem(SYNC_URL_STORAGE_KEY, syncParam.trim());
    }
  } catch (e) {
    // ignora erro de URL
  }
}

function getFinancialStatusInfo(s = state) {
  if (s.debugUsed) return { key: "debug", label: "🛠️ DEBUG", badge: "badge-danger" };
  if (s.bankrupt) return { key: "bankrupt", label: "🔴 Falido", badge: "badge-danger" };
  if (s.recoveryRounds > 0) return { key: "recovery", label: `🟠 Rec. Judicial (${s.recoveryRounds}/${GAME_CONFIG.MAX_RECOVERY_ROUNDS})`, badge: "badge-warning" };
  if (s.cash < 0) return { key: "alert", label: "🟡 Caixa Negativo", badge: "badge-warning" };
  return { key: "ok", label: "🟢 Saudável", badge: "badge-success" };
}

function buildProgressSnapshot(s = state) {
  const prevState = state;
  state = s;
  const scoreObj = calculateFinalScore();
  const pc = getClubById("player") || { pts: 0, w: 0, d: 0, l: 0 };
  const fin = getFinancialStatusInfo(s);
  const snap = {
    v: 1,
    seed: s.seed,
    league: s.countryLeague || "BR",
    manager: s.managerName,
    club: s.clubName,
    short: getInitials(s.clubName),
    crest: s.clubCrest,
    round: Math.min(s.round, getTotalRounds(s)),
    totalRounds: getTotalRounds(s),
    finished: Boolean(s.finished),
    bankrupt: Boolean(s.bankrupt),
    recoveryRounds: s.recoveryRounds || 0,
    pos: scoreObj.pos,
    pts: pc.pts,
    cup: s.cup ? s.cup.playerStatus : "—",
    cash: Math.round(s.cash),
    debt: Math.round(s.debt),
    assets: Math.round(scoreObj.totalAssets),
    members: s.members,
    morale: s.morale,
    score: scoreObj.total,
    statusKey: fin.key,
    statusLabel: fin.label,
    ts: new Date().toISOString()
  };
  state = prevState;
  return snap;
}

function encodeProgressCode(snap) {
  const json = JSON.stringify(snap);
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return "CGFC:" + btoa(bin);
}

function decodeProgressCode(rawCode) {
  const cleaned = rawCode.trim();
  const idx = cleaned.indexOf("CGFC:");
  if (idx === -1) return null;
  const payload = cleaned.slice(idx + 5).split(/\s+/)[0];
  try {
    const bin = atob(payload);
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const obj = JSON.parse(json);
    if (obj && obj.club && obj.manager) return obj;
  } catch (e) {
    return null;
  }
  return null;
}

function buildProgressPlainText() {
  const snap = buildProgressSnapshot(state);
  const code = encodeProgressCode(snap);
  return [
    `CLUBE GESTOR FC — CHECKPOINT`,
    `Turma: ${snap.seed} | Gestor: ${snap.manager} | Clube: ${snap.club}`,
    `Progresso: ${snap.bankrupt ? "FALIDO" : snap.finished ? "TEMPORADA FINALIZADA" : `Rodada ${snap.round}/${snap.totalRounds}`}`,
    `Liga: ${snap.pos}º (${snap.pts} pts) | Copa: ${snap.cup}`,
    `Caixa: ${formatMoney(snap.cash)} | Dívida: ${formatMoney(snap.debt)} | Situação: ${snap.statusLabel}`,
    `Score Parcial/Final: ${snap.score}/1000`,
    `Código para o Painel do Professor:`,
    code
  ].join("\n");
}

function openProgressModal() {
  if (!state) return;
  const snap = buildProgressSnapshot(state);
  const code = encodeProgressCode(snap);
  document.getElementById("progress-code-output").value = code;

  document.getElementById("progress-live-summary").innerHTML = `
    <div class="line-item"><span>Clube / Gestor</span><strong>${snap.club} (${snap.manager})</strong></div>
    <div class="line-item"><span>Progresso</span><strong>${snap.bankrupt ? "🚨 Falido" : snap.finished ? "🏁 Finalizado" : `Rodada ${snap.round}/${snap.totalRounds}`}</strong></div>
    <div class="line-item"><span>Desempenho</span><strong>${snap.pos}º na Liga (${snap.pts} pts) • Copa: ${snap.cup}</strong></div>
    <div class="line-item"><span>Situação Financeira</span><strong>${snap.statusLabel} (Caixa: ${formatMoney(snap.cash)})</strong></div>
    <div class="line-item total"><span>Score Empreendedor Atual</span><strong class="pos-val">${snap.score} / 1000</strong></div>
  `;

  const savedSyncUrl = getActiveSyncUrl();
  const savedFormUrl = localStorage.getItem(FORM_URL_STORAGE_KEY);
  const statusEl = document.getElementById("cloud-sync-status");
  statusEl.textContent = savedSyncUrl
    ? "✅ Conectado ao Google Drive do professor (também envia automaticamente ao fim de cada rodada)."
    : "ℹ️ Nenhuma planilha conectada ainda — clique no botão azul acima para informar o link do professor ou use o link da turma.";

  const hintEl = document.getElementById("google-form-hint");
  if (savedSyncUrl) {
    hintEl.innerHTML = `<strong>Sincronização ativa!</strong> Clique em <em>Enviar Automático para o Professor</em> para atualizar sua linha na planilha agora mesmo.`;
  } else if (savedFormUrl) {
    hintEl.innerHTML = `<strong>Google Forms conectado pela turma!</strong> Clique em <em>Enviar no Google Forms</em> para abrir o formulário já preenchido com seus dados.`;
  } else {
    hintEl.innerHTML = `<strong>Dica:</strong> copie o <em>Código de Progresso</em> para enviar ao professor, ou clique em <em>Baixar Save (.json)</em> para continuar em outro computador na próxima aula.`;
  }

  document.getElementById("progress-modal").classList.remove("hidden");
}

async function sendProgressToCloud(silent = false) {
  if (!state) return;
  let syncUrl = getActiveSyncUrl();
  if (!syncUrl) {
    if (silent) return;
    syncUrl = prompt("Cole a URL do Google Apps Script (/exec) fornecida pelo professor:");
    if (!syncUrl || !syncUrl.trim()) return;
    syncUrl = syncUrl.trim();
    localStorage.setItem(SYNC_URL_STORAGE_KEY, syncUrl);
  }

  const btn = document.getElementById("btn-cloud-send");
  const statusEl = document.getElementById("cloud-sync-status");
  if (!silent && btn) {
    btn.disabled = true;
    btn.textContent = "⏳ Enviando para o Google Drive...";
  }

  try {
    const snap = buildProgressSnapshot(state);
    const res = await fetch(syncUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(snap)
    });
    const data = await res.json();
    if (data && data.ok) {
      if (!silent) {
        showToast("✅ Progresso enviado com sucesso para o Drive do professor!");
        if (statusEl) statusEl.textContent = `✅ Último envio concluído às ${data.updatedAt || new Date().toLocaleTimeString("pt-BR")}.`;
      }
    } else if (!silent) {
      showToast("Não foi possível confirmar o envio. Verifique a URL do script.");
    }
  } catch (err) {
    if (!silent) {
      showToast("Erro de conexão ao enviar para o Drive. Tente novamente ou copie o código.");
      if (statusEl) statusEl.textContent = "⚠️ Falha ao conectar no Google Drive. Verifique se o script foi implantado como 'Qualquer pessoa'.";
    }
  } finally {
    if (!silent && btn) {
      btn.disabled = false;
      btn.textContent = "☁️ Enviar Automático para o Professor (Google Drive)";
    }
  }
}

function sendToGoogleForms() {
  let formUrl = localStorage.getItem(FORM_URL_STORAGE_KEY) || "";
  if (!formUrl) {
    formUrl = prompt("Cole a URL pré-preenchida do Google Forms fornecida pelo professor (ex.: https://docs.google.com/forms/d/e/.../viewform?usp=pp_url&entry.12345=):");
    if (!formUrl || !formUrl.trim()) return;
    formUrl = formUrl.trim();
    localStorage.setItem(FORM_URL_STORAGE_KEY, formUrl);
  }
  const text = buildProgressPlainText();
  const finalUrl = formUrl.endsWith("=")
    ? formUrl + encodeURIComponent(text)
    : formUrl + (formUrl.includes("?") ? "&" : "?") + "cgfc=" + encodeURIComponent(encodeProgressCode(buildProgressSnapshot(state)));

  copyTextToClipboard(text, "Resumo copiado e abrindo Google Forms!");
  window.open(finalUrl, "_blank", "noopener");
}

function downloadSaveJson() {
  if (!state) return;
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safeName = state.clubName.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 20);
  a.href = url;
  a.download = `ClubeGestor_${safeName}_R${Math.min(state.round, GAME_CONFIG.TOTAL_ROUNDS)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Arquivo de save (.json) baixado!");
}

function copyFullSaveCode() {
  if (!state) return;
  try {
    const json = JSON.stringify(state);
    const bytes = new TextEncoder().encode(json);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const code = "CGFCSAVE:" + btoa(bin);
    copyTextToClipboard(code, "🔑 Código de Save Completo copiado! Cole em 'Save via Código' em outro PC.");
  } catch (e) {
    showToast("Erro ao gerar código de save.");
  }
}

function importSaveFromCode() {
  const raw = prompt("Cole aqui o Código de Save Completo (começa com CGFCSAVE:...):");
  if (!raw || !raw.trim()) return;
  const cleaned = raw.trim();
  const idx = cleaned.indexOf("CGFCSAVE:");
  if (idx === -1) {
    showToast("Código inválido! Use o botão 'Copiar Código de Save Completo' dentro de Progresso.");
    return;
  }
  try {
    const payload = cleaned.slice(idx + 9).split(/\s+/)[0];
    const bin = atob(payload);
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!parsed || parsed.version !== 1 || !parsed.clubName || !Array.isArray(parsed.squad)) {
      showToast("Código de save corrompido ou incompatível.");
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    state = loadState();
    showScreen("game-screen");
    switchTab("dashboard");
    renderAll();
    showToast(`✅ Save de ${state.clubName} (Rodada ${Math.min(state.round, GAME_CONFIG.TOTAL_ROUNDS)}) restaurado!`);
  } catch (e) {
    showToast("Não foi possível decodificar o código de save. Verifique se copiou tudo.");
  }
}

function importSaveJsonFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!parsed || parsed.version !== 1 || !parsed.clubName || !Array.isArray(parsed.squad)) {
        showToast("Arquivo inválido! Selecione um save (.json) do Clube Gestor FC.");
        return;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      state = loadState();
      showScreen("game-screen");
      switchTab("dashboard");
      renderAll();
      showToast(`Save de ${state.clubName} carregado com sucesso!`);
    } catch (e) {
      showToast("Erro ao ler o arquivo de save.");
    }
  };
  reader.readAsText(file);
}

// ===================== PAINEL DO PROFESSOR =====================
function loadTeacherRecords() {
  try {
    const raw = localStorage.getItem(TEACHER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveTeacherRecords(list) {
  localStorage.setItem(TEACHER_STORAGE_KEY, JSON.stringify(list));
}

function getTeacherRecordKey(snap) {
  return `${snap.seed || ""}|${snap.manager || ""}|${snap.club || ""}`.toLowerCase();
}

function upsertTeacherRecord(snap) {
  const list = loadTeacherRecords();
  const key = getTeacherRecordKey(snap);
  const idx = list.findIndex(item => getTeacherRecordKey(item) === key);
  if (idx >= 0) list[idx] = snap;
  else list.push(snap);
  saveTeacherRecords(list);
}

function removeTeacherRecord(encodedKey) {
  const targetKey = decodeURIComponent(encodedKey);
  const list = loadTeacherRecords().filter(item => getTeacherRecordKey(item) !== targetKey);
  saveTeacherRecords(list);
  renderTeacherTable();
}

async function fetchClassOpponentsList(myClubName, myManagerName) {
  let pool = [];
  const syncUrl = getActiveSyncUrl();
  if (syncUrl) {
    try {
      const res = await fetch(syncUrl);
      const data = await res.json();
      if (data && data.ok && Array.isArray(data.records)) {
        pool = data.records;
      }
    } catch (e) {
      // fallback para cache local do painel
    }
  }
  if (pool.length === 0) pool = loadTeacherRecords();

  const myClubLow = (myClubName || "").trim().toLowerCase();
  const myMgrLow = (myManagerName || "").trim().toLowerCase();
  const seen = new Set();
  const filtered = [];
  for (const r of pool) {
    if (!r || !r.club) continue;
    const cLow = r.club.trim().toLowerCase();
    const mLow = (r.manager || "").trim().toLowerCase();
    if (cLow === myClubLow && mLow === myMgrLow) continue;
    if (seen.has(cLow)) continue;
    seen.add(cLow);
    filtered.push(r);
    if (filtered.length >= 7) break;
  }
  return filtered;
}

function openPlayerDetail(source, idOrKey, extraId = null) {
  let p = null;
  let clubLabel = state.clubName;
  let actionBtnHtml = "";

  if (source === "squad") {
    p = state.squad.find(x => x.id === idOrKey);
    clubLabel = `${state.clubName} (Seu Elenco)`;
    if (p) {
      const sellVal = Math.round(p.value * 0.9);
      actionBtnHtml = `
        <button type="button" class="btn btn-secondary btn-sm" onclick="toggleStarter('${p.id}');document.getElementById('player-detail-modal').classList.add('hidden');">
          ${p.starter ? "Enviar ao Banco" : "Escalar Titular"}
        </button>
        <button type="button" class="btn btn-danger btn-sm" onclick="document.getElementById('player-detail-modal').classList.add('hidden');sellPlayer('${p.id}');">
          Vender (${formatMoney(sellVal)})
        </button>
      `;
    }
  } else if (source === "market") {
    p = state.market.find(x => x.id === idOrKey);
    clubLabel = "Mercado Livre";
    if (p) {
      const price = getEffectiveMarketPrice(p);
      actionBtnHtml = `
        <button type="button" class="btn btn-primary btn-sm" onclick="document.getElementById('player-detail-modal').classList.add('hidden');buyPlayer('${p.id}');" ${!isTransferWindowOpen() || state.cash < price ? "disabled" : ""}>
          ${isTransferWindowOpen() ? `Contratar (${formatMoney(price)})` : "🔒 Janela Fechada"}
        </button>
      `;
    }
  } else if (source === "rival") {
    const rival = getClubById(idOrKey);
    if (rival && Array.isArray(rival.roster)) {
      p = rival.roster.find(x => x.id === extraId);
      clubLabel = rival.name;
      if (p) {
        const mult = state.staff && state.staff.scout ? 1.15 : 1.25;
        const offer = Math.round((p.value * mult) / 10000) * 10000;
        actionBtnHtml = `
          <button type="button" class="btn btn-primary btn-sm" onclick="document.getElementById('player-detail-modal').classList.add('hidden');makeRivalOffer('${rival.id}','${p.id}');" ${!isTransferWindowOpen() || state.cash < offer ? "disabled" : ""}>
            ${isTransferWindowOpen() ? `💸 Propor ${formatMoney(offer)}` : "🔒 Janela Fechada"}
          </button>
        `;
      }
    }
  } else if (source === "world") {
    const key = decodeURIComponent(idOrKey);
    const entry = _lastWorldEntriesCache.find(e => e.key === key);
    if (entry) {
      p = entry.player;
      clubLabel = entry.club.name;
      const mult = state.staff && state.staff.scout ? 1.15 : 1.25;
      const price = entry.isWorldStar ? p.value : Math.round((p.value * mult) / 10000) * 10000;
      actionBtnHtml = !entry.isMine ? `
        <button type="button" class="btn btn-primary btn-sm" onclick="document.getElementById('player-detail-modal').classList.add('hidden');makeWorldOffer('${idOrKey}');" ${!isTransferWindowOpen() || state.cash < price ? "disabled" : ""}>
          ${isTransferWindowOpen() ? `🌍 Negociar (${formatMoney(price)})` : "🔒 Janela Fechada"}
        </button>
      ` : `<span class="badge badge-success">No Seu Elenco</span>`;
    }
  }

  if (!p) return;

  const role = getPlayerRole(p);
  const nat = NATIONALITIES_CATALOG[p.nat] || NATIONALITIES_CATALOG.BR;
  const pot = p.pot || p.ovr;
  const growthRoom = Math.max(0, pot - p.ovr);
  const reqCheck = source !== "squad" ? checkPlayerNegotiationRequirements(p) : { ok: true };
  const attrs = ensurePlayerAttributes(p);
  const st = p.stats || { shots: 0, assists: 0, tackles: 0, dribbles: 0, saves: 0 };
  const attrList = [
    { label: "⚡ Ritmo", val: attrs.vel },
    { label: "🎯 Finalização", val: attrs.fin },
    { label: "🧠 Passe", val: attrs.pas },
    { label: "🕺 Drible", val: attrs.dri },
    { label: "🛡️ Defesa/Desarme", val: attrs.def },
    { label: "💪 Físico", val: attrs.fis }
  ];

  document.getElementById("pd-club-badge").textContent = clubLabel;
  document.getElementById("pd-name").innerHTML = `<span class="player-name-cell">${renderFlagSVG(p.nat)}<span>${p.name}</span></span>`;
  document.getElementById("pd-body").innerHTML = `
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
      <span class="pos-tag pos-${p.pos}">${role}</span>
      <span class="badge badge-neutral">${ROLE_LABELS[role] || role}</span>
      <span class="badge badge-info">${attrs.trait}</span>
      <span class="badge badge-neutral">${nat.name} • ${p.age}a</span>
      ${p.fromYouth ? `<span class="badge badge-success">🌱 Base</span>` : ""}
      ${p.injuredRounds > 0 ? `<span class="badge badge-danger">🏥 Lesionado (${p.injuredRounds} rod.)</span>` : ""}
    </div>

    <div class="pd-grid">
      <div class="pd-stat"><span>Força (OVR)</span><strong>${p.ovr}</strong></div>
      <div class="pd-stat"><span>Potencial (POT)</span><strong class="pos-val">${pot}</strong></div>
      <div class="pd-stat"><span>Margem Evolução</span><strong>+${growthRoom}</strong></div>
      <div class="pd-stat"><span>Jogos (Temp.)</span><strong>${p.matchesPlayed || 0}</strong></div>
      <div class="pd-stat"><span>⚽ Gols</span><strong>${p.goals || 0}</strong></div>
      <div class="pd-stat"><span>Energia</span><strong>${p.energy ?? 95}%</strong></div>
    </div>

    <div style="margin:12px 0;">
      <strong style="font-size:0.84rem;">📊 Atributos Técnicos &amp; Físicos</strong>
      <div class="attr-grid">
        ${attrList.map(a => `
          <div class="attr-row">
            <div class="attr-row-head"><span>${a.label}</span><strong>${a.val}</strong></div>
            <div class="attr-bar-wrap"><div class="attr-bar-fill" style="width:${Math.min(100, a.val)}%;"></div></div>
          </div>
        `).join("")}
      </div>
    </div>

    <div style="margin:12px 0;">
      <strong style="font-size:0.84rem;">📈 Estatísticas na Temporada</strong>
      <div class="stat-mini-grid">
        ${p.pos === "GOL"
          ? `<div class="stat-mini-box"><strong>${st.saves || 0}</strong><small>🧤 Defesas</small></div>`
          : `
            <div class="stat-mini-box"><strong>${st.shots || 0}</strong><small>🎯 Chutes ao Gol</small></div>
            <div class="stat-mini-box"><strong>${st.assists || 0}</strong><small>👟 Assistências</small></div>
            <div class="stat-mini-box"><strong>${st.dribbles || 0}</strong><small>🕺 Dribles</small></div>
            <div class="stat-mini-box"><strong>${st.tackles || 0}</strong><small>🛡️ Desarmes</small></div>
          `}
      </div>
    </div>

    <div class="squad-summary-box">
      <div class="line-item"><span>Valor de Mercado</span><strong class="pos-val">${formatMoney(p.value)}</strong></div>
      <div class="line-item"><span>Salário por Rodada</span><strong class="neg-val">${formatMoney(p.salary)}</strong></div>
      ${source !== "squad" ? `<div class="line-item"><span>Interesse em Assinar</span><strong class="${reqCheck.ok ? "pos-val" : "neg-val"}">${reqCheck.ok ? "✅ Aceita negociar" : "🔒 Exige mais estrutura/divisão"}</strong></div>` : ""}
    </div>
    ${!reqCheck.ok ? `<div class="alert-banner danger" style="margin:10px 0 0;font-size:0.82rem;">${reqCheck.msg}</div>` : ""}
  `;

  document.getElementById("pd-footer").innerHTML = `
    ${actionBtnHtml}
    <button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('player-detail-modal').classList.add('hidden');">Fechar</button>
  `;

  document.getElementById("player-detail-modal").classList.remove("hidden");
}

let _debugUnlocked = false;
const DEBUG_PIN = "PROF2026";

function promptOpenDebugModal() {
  if (!state) {
    showToast("Inicie ou carregue um jogo antes de abrir o Debug Menu.");
    return;
  }
  if (!_debugUnlocked) {
    const typed = prompt("🛠️ Código do Professor para abrir o Debug Menu:");
    if (!typed || typed.trim().toUpperCase() !== DEBUG_PIN) {
      if (typed !== null) showToast("Código incorreto.");
      return;
    }
    _debugUnlocked = true;
  }
  document.getElementById("debug-modal").classList.remove("hidden");
}

function debugAction(action, arg = null) {
  if (!state) return;
  state.debugUsed = true;

  switch (action) {
    case "addCash1M":
      state.cash += 1000000;
      showToast("🛠️ +R$ 1.000.000 adicionados ao caixa.");
      break;
    case "addCash5M":
      state.cash += 5000000;
      showToast("🛠️ +R$ 5.000.000 adicionados ao caixa.");
      break;
    case "forceCrisis":
      state.cash = -600000;
      showToast("🛠️ Caixa ajustado para -R$ 600.000 (teste de Recuperação Judicial).");
      break;
    case "clearDebt":
      state.debt = 0;
      showToast("🛠️ Dívida zerada.");
      break;
    case "addMembers":
      state.members += 1000;
      showToast("🛠️ +1.000 sócios-torcedores.");
      break;
    case "maxMorale":
      state.morale = 100;
      showToast("🛠️ Moral da torcida em 100%.");
      break;
    case "maxEnergy":
      state.squad.forEach(p => { p.energy = 100; p.injuredRounds = 0; });
      showToast("🛠️ Energia 100% e lesionados curados.");
      break;
    case "maxInfra":
      Object.keys(INFRA_CATALOG).forEach(k => {
        state.infra[k] = INFRA_CATALOG[k].levels.length;
      });
      showToast("🛠️ Toda a infraestrutura elevada ao Nível 4!");
      break;
    case "maxStadiumSectors":
      state.stadiumSectors = { north: 3, south: 3, east: 3, west: 3, roof: 2 };
      showToast("🛠️ 🏟️ Todos os setores do Estádio (Norte, Sul, Leste, Oeste + Teto Retrátil) construídos!");
      break;
    case "maxCtModules":
      state.ctModules = { gym: 3, pool: 3, hotel: 3, dorm: 3, video: 3 };
      showToast("🛠️ 🏋️ Todos os 5 prédios do CT (Academia, Piscina, Hotel, Alojamento e Vídeo) construídos!");
      break;
    case "boostSquad":
      state.squad.forEach(p => {
        p.ovr = Math.min(GAME_CONFIG.DEBUG_MAX_PLAYER_OVR, p.ovr + 5);
        p.pot = Math.max(p.pot, p.ovr);
        adjustPlayerSalaryForOvr(p, false);
      });
      showToast(`🛠️ +5 OVR aplicado em todo o elenco (teto Debug: ${GAME_CONFIG.DEBUG_MAX_PLAYER_OVR}).`);
      break;
    case "openWindow":
      state.round = 7;
      refreshMarket();
      showToast("🛠️ Avançado para Rodada 7 (Janela ABERTA).");
      break;
    case "triggerDilemma": {
      document.getElementById("debug-modal").classList.add("hidden");
      const pick = MANAGEMENT_DILEMMAS[Math.floor(Math.random() * MANAGEMENT_DILEMMAS.length)];
      const modal = document.getElementById("event-modal");
      document.getElementById("event-modal-title").textContent = pick.title;
      document.getElementById("event-modal-desc").textContent = pick.desc;
      const choicesEl = document.getElementById("event-modal-choices");
      choicesEl.innerHTML = "";
      pick.choices.forEach(ch => {
        const btn = document.createElement("button");
        btn.className = "event-choice-btn";
        btn.innerHTML = `<strong>${ch.label}</strong><small>${ch.sub}</small>`;
        btn.onclick = () => {
          const msg = ch.effect(state);
          addNews(msg);
          showToast(msg);
          saveState();
          modal.classList.add("hidden");
          renderAll();
        };
        choicesEl.appendChild(btn);
      });
      modal.classList.remove("hidden");
      return;
    }
    case "jumpToEnd": {
      // Simula rapidamente todas as rodadas restantes da Liga até R14
      while (!state.finished && state.round <= getTotalRounds()) {
        const rIdx = state.round - 1;
        const rMatches = state.schedule[rIdx];
        if (rMatches) {
          rMatches.forEach(m => {
            if (m.played) return;
            const hc = getClubById(m.home);
            const ac = getClubById(m.away);
            const hOvr = hc.isPlayer ? getTeamEffectiveOvr() : hc.ovr;
            const aOvr = ac.isPlayer ? getTeamEffectiveOvr() : ac.ovr;
            const res = simulateMatchResult(hOvr, aOvr, hc.isPlayer ? state.tactic : hc.style, ac.isPlayer ? state.tactic : ac.style);
            m.homeGoals = res.homeGoals;
            m.awayGoals = res.awayGoals;
            m.played = true;
            applyMatchToStandings(hc, ac, res.homeGoals, res.awayGoals);
          });
        }
        simulateOtherDivisionsRound(rIdx);
        state.round++;
      }
      state.finished = true;
      state.cup.pendingStage = null;
      if (state.libertadores) state.libertadores.pendingStage = null;
      document.getElementById("debug-modal").classList.add("hidden");
      saveState();
      renderAll();
      openEndSeasonModal();
      return;
    }
    case "setDiv": {
      const targetDiv = clamp(Number(arg), 0, 3);
      const oldDiv = state.divisionIndex;
      state.mode = "career";
      state.divisionIndex = targetDiv;
      viewingDivIndex = targetDiv;
      if (Array.isArray(state.worldDivisions) && state.worldDivisions[targetDiv] && oldDiv !== targetDiv) {
        const pClub = getClubById("player");
        const src = state.worldDivisions[oldDiv];
        const dest = state.worldDivisions[targetDiv];
        if (src && dest) {
          // Troca limpa: envia o último clube da divisão destino para a divisão antiga (ambas ficam com 8 clubes!)
          const swapped = dest.clubs.find(c => !c.isPlayer);
          src.clubs = src.clubs.filter(c => c.id !== "player");
          dest.clubs = dest.clubs.filter(c => c.id !== "player" && (!swapped || c.id !== swapped.id));
          if (swapped) src.clubs.push(swapped);
          dest.clubs.unshift(pClub);
          src.schedule = generateSchedule(src.clubs.map(c => c.id));
          dest.schedule = generateSchedule(dest.clubs.map(c => c.id));
          state.clubs = dest.clubs;
          state.schedule = dest.schedule;
        }
      }
      refreshMarket();
      showToast(`🛠️ Movido para ${DIVISIONS_CATALOG[targetDiv].name}!`);
      break;
    }
    case "enableLib": {
      const pClub = getClubById("player");
      state.libertadores = createLibertadoresBracket(pClub, state.seed, state.season || 1);
      state.libertadores.pendingStage = 0;
      showToast("🛠️ Copa Libertadores ativada (Quartas prontas para jogar)!");
      break;
    }
    case "enableWorldCup": {
      const pClub = getClubById("player");
      state.worldCup = createClubWorldCup(pClub, state.seed, state.season || 1);
      showToast(`🛠️ Mundial de Clubes ativado! Final europeia aguarda: ${state.worldCup.euroChampion.name}!`);
      break;
    }
    case "enableFifaWorldCup": {
      createFifaWorldCup("nat_BR");
      document.getElementById("debug-modal").classList.add("hidden");
      saveState();
      renderAll();
      switchTab("worldcup");
      showToast("🛠️ 🌍 Copa do Mundo ATIVADA! Aba 🌍 Copa do Mundo aberta no início do menu!");
      return;
    }
    case "makeStar": {
      const cand = state.squad.find(p => !p.isStar && p.pos === "ATA") || state.squad.find(p => !p.isStar);
      if (cand) {
        cand.ovr = Math.max(cand.ovr, 81);
        cand.pot = Math.max(cand.pot, cand.ovr);
        checkPlayerStarPromotions();
      }
      break;
    }
    case "addTestTrophy": {
      const samples = [
        `🏆 Série A (T${state.season})`,
        `🏆 Copa do Brasil (T${state.season})`,
        `🌎 Copa Libertadores (T${state.season})`,
        `🏆 Mundial de Clubes (T${state.season})`
      ];
      const nextT = samples.find(t => !(state.trophies || []).includes(t)) || `🏆 Troféu Especial #${(state.trophies || []).length + 1} (T${state.season})`;
      recordTrophy(nextT);
      showToast(`🛠️ Troféu adicionado à Sala de Troféus: ${nextT}`);
      break;
    }
    case "forceHalftimeDecision":
      state.debugForceHalftime = true;
      showToast("🛠️ ⚡ Decisão de Intervalo garantida na próxima partida!");
      break;
    case "levelUpCoach": {
      if (!state.coachBonusLevels) state.coachBonusLevels = {};
      state.coachBonusLevels[state.coachId] = (state.coachBonusLevels[state.coachId] || 0) + 1;
      showToast(`🛠️ 📈 Técnico evoluiu para o Nível ${getCoachLevel(state.coachId)} (+${getCoachEvolvedOvr(state.coachId).toFixed(2)} OVR acumulado)!`);
      break;
    }
    case "seedPlayerStats":
      state.squad.forEach(p => {
        if (!p.stats) p.stats = { shots: 0, assists: 0, tackles: 0, dribbles: 0, saves: 0 };
        p.stats.shots += randInt(5, 18);
        p.stats.assists += randInt(1, 8);
        p.stats.tackles += randInt(6, 22);
        p.stats.dribbles += randInt(5, 20);
        if (p.pos === "GOL") p.stats.saves += randInt(15, 40);
      });
      showToast("🛠️ 📊 Estatísticas de temporada geradas! Clique em qualquer jogador do Elenco para ver.");
      break;
    case "triggerUltrasProtest":
      state.ultrasPressure = 85;
      showToast("🛠️ 🥁 Pressão da Torcida Organizada elevada para 85% (Protesto ativo no Painel)!");
      break;
    case "lowTeamMorale":
      state.teamMorale = 35;
      showToast("🛠️ 📉 Moral Interna do Vestiário reduzida para 35%!");
      break;
    case "generateIncomingOffer": {
      const off = typeof createIncomingOfferForSquad === "function" ? createIncomingOfferForSquad(state, true) : null;
      if (off) {
        if (!Array.isArray(state.incomingOffers)) state.incomingOffers = [];
        state.incomingOffers.push(off);
        showToast(`🛠️ 📨 Oferta gerada: ${off.buyerClub} ofereceu ${formatMoney(off.offerPrice)} por ${off.playerName}!`);
      } else {
        showToast("🛠️ Nenhum atleta elegível para gerar oferta agora.");
      }
      break;
    }
    case "expireOneContract": {
      const target = state.squad.find(p => !p.loanIn && (p.contractSeasons ?? 2) > 1);
      if (target) {
        target.contractSeasons = 1;
        showToast(`🛠️ 📄 Contrato de ${target.name} reduzido para 1 temporada (botão Renovar ativo no Elenco)!`);
      } else {
        showToast("🛠️ Já existe contrato a vencer no elenco.");
      }
      break;
    }
    case "triggerPressConference":
      document.getElementById("debug-modal").classList.add("hidden");
      openPressConference("loss");
      return;
    case "evaluateBoardGoalsNow":
      evaluateSeasonBoardGoals(true);
      break;
    case "triggerSeasonGala": {
      const aw = runSeasonAwardsGala(true);
      if (aw) {
        showToast(`🏆 Gala T${aw.season}! Bola de Ouro: ${aw.mvp.name} (${aw.mvp.clubName}) • Revelação: ${aw.youth.name}!`);
      }
      break;
    }
    case "toggleSquadLimit":
      state.debugNoSquadLimit = !state.debugNoSquadLimit;
      showToast(state.debugNoSquadLimit
        ? "🛠️ Limite de 30 jogadores REMOVIDO (modo sem limite ativo)."
        : "🛠️ Limite de 30 jogadores RESTAURADO.");
      break;
  }

  saveState();
  renderAll();
}

// ===================== DOSSIÊ & INVESTIGAÇÃO DE TIME RIVAL =====================
function getScoutCost() {
  return state.staff && state.staff.analyst ? 15000 : 35000;
}

function openRivalDossier(clubId) {
  const club = getClubById(clubId);
  if (!club || club.isPlayer) return;

  const scoutData = state.scoutedClubs && state.scoutedClubs[club.id];
  const cost = getScoutCost();

  document.getElementById("rd-crest").innerHTML = renderCrestSVG(club.crest, club.short, 44);
  document.getElementById("rd-name").textContent = club.name;
  document.getElementById("rd-meta").textContent = `OVR ${club.ovr} • Prestígio ${club.prestige || 70}`;

  const tacticLabels = { offensive: "🔥 Ofensiva", balanced: "⚖️ Equilibrada", defensive: "🛡️ Defensiva" };
  let intelHtml = "";
  if (scoutData) {
    intelHtml = `
      <div class="profile-banner" style="margin-bottom:14px;">
        <strong>✅ Relatório de Inteligência Desbloqueado!</strong>
        <div style="margin-top:6px;font-size:0.88rem;">
          • <strong>Postura do Adversário:</strong> ${tacticLabels[club.style] || "Equilibrada"}<br/>
          • <strong>Ponto Fraco Detectado:</strong> ${scoutData.weakness}<br/>
          • <strong>Contra-Tática Recomendada:</strong> <span class="badge badge-success">${tacticLabels[scoutData.recommendedTactic]}</span>
          <em>(usar esta postura contra o ${club.name} dá <strong>+1.8 de vantagem tática</strong>!)</em>
        </div>
      </div>
    `;
  } else {
    intelHtml = `
      <div class="challenge-info-box" style="margin-bottom:14px;">
        <strong>🔒 Análise Tática Confidencial</strong>
        <p style="margin-top:4px;">Envie um olheiro para investigar os defeitos do <strong>${club.name}</strong> e descobrir a contra-tática ideal (+1.8 de vantagem em campo!).</p>
        <button type="button" class="btn btn-primary btn-sm" style="margin-top:8px;" onclick="investigateRival('${club.id}')" ${state.cash < cost ? "disabled" : ""}>
          🔍 Investigar Adversário (${formatMoney(cost)}${state.staff && state.staff.analyst ? " — desconto Analista!" : ""})
        </button>
      </div>
    `;
  }

  const roster = Array.isArray(club.roster) ? club.roster : [];
  const rosterHtml = roster.length === 0
    ? `<p class="muted">Elenco completo indisponível para clubes convidados internacionais.</p>`
    : `
      <h3 style="margin-bottom:8px;">👥 Principais Jogadores do ${club.name}</h3>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Jogador</th><th>Pos</th><th>Idade</th><th>OVR</th><th>⚽ Gols</th><th>Valor</th></tr></thead>
          <tbody>
            ${roster.map(p => `
              <tr>
                <td><span class="player-name-cell">${renderFlagSVG(p.nat)}<strong>${p.name}</strong></span></td>
                <td><span class="pos-tag pos-${p.pos}">${getPlayerRole(p)}</span></td>
                <td>${p.age}</td>
                <td><span class="ovr-pill">${p.ovr}</span></td>
                <td><strong>${p.goals || 0}</strong></td>
                <td>${formatMoney(p.value)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

  document.getElementById("rd-body").innerHTML = `
    <div class="squad-summary-box" style="margin-bottom:12px;">
      <div class="line-item"><span>Campanha Atual</span><strong>${club.pts || 0} pts (${club.w || 0}V ${club.d || 0}E ${club.l || 0}D) • SG ${(club.gf || 0) - (club.ga || 0)}</strong></div>
    </div>
    ${intelHtml}
    ${rosterHtml}
  `;

  document.getElementById("rd-footer").innerHTML = `
    <button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('rival-dossier-modal').classList.add('hidden');">Fechar</button>
  `;
  document.getElementById("rival-dossier-modal").classList.remove("hidden");
}

function investigateRival(clubId) {
  const club = getClubById(clubId);
  if (!club) return;
  const cost = getScoutCost();
  if (state.cash < cost) {
    showToast("Caixa insuficiente para investigar este adversário!");
    return;
  }
  state.cash -= cost;
  state.transferNetRound -= cost;

  const map = {
    offensive: {
      weakness: "Linha defensiva muito adiantada — deixa espaço nas costas para contra-ataques rápidos!",
      recommendedTactic: "defensive"
    },
    defensive: {
      weakness: "Time recuado demais — sofre quando pressionado com posse e ataque constante!",
      recommendedTactic: "offensive"
    },
    balanced: {
      weakness: "Meio-campo oscila sob marcação forte — manter equilíbrio e controle de jogo neutraliza o rival!",
      recommendedTactic: "balanced"
    }
  };
  const intel = map[club.style] || map.balanced;
  if (!state.scoutedClubs) state.scoutedClubs = {};
  state.scoutedClubs[club.id] = {
    season: state.season || 1,
    weakness: intel.weakness,
    recommendedTactic: intel.recommendedTactic
  };

  addNews(`🔍 Inteligência: Dossiê do ${club.name} concluído por ${formatMoney(cost)}! Contra-tática revelada.`);
  showToast(`✅ Dossiê do ${club.name} desbloqueado!`);
  saveState();
  renderAll();
  openRivalDossier(club.id);
}

function openQrModal() {
  const currentUrl = window.location.href.startsWith("http")
    ? window.location.href.split("#")[0]
    : "https://felipefdo.github.io/Fut-Empreenda/";
  document.getElementById("qr-modal-img").src =
    `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(currentUrl)}`;
  document.getElementById("qr-modal-url").textContent = currentUrl;
  document.getElementById("qr-modal").classList.remove("hidden");
}

function openTeacherModal() {
  const savedSync = getActiveSyncUrl();
  if (savedSync) document.getElementById("teacher-sync-url").value = savedSync;
  const savedForm = localStorage.getItem(FORM_URL_STORAGE_KEY);
  if (savedForm) document.getElementById("teacher-form-url").value = savedForm;
  renderTeacherTable();
  document.getElementById("teacher-modal").classList.remove("hidden");
}

async function pullTeacherRecordsFromCloud() {
  const inputEl = document.getElementById("teacher-sync-url");
  const syncUrl = (inputEl.value || getActiveSyncUrl() || "").trim();
  if (!syncUrl) {
    showToast("Cole primeiro a URL do App da Web (/exec) do seu Google Apps Script!");
    inputEl.focus();
    return;
  }
  localStorage.setItem(SYNC_URL_STORAGE_KEY, syncUrl);

  const btn = document.getElementById("btn-teacher-pull-cloud");
  btn.disabled = true;
  btn.textContent = "⏳ Puxando do Drive...";

  try {
    const res = await fetch(syncUrl);
    const data = await res.json();
    if (!data || !data.ok || !Array.isArray(data.records)) {
      showToast("Resposta inesperada do Google Drive. Confira se implantou o script corretamente.");
      return;
    }
    data.records.forEach(snap => {
      if (snap && snap.club && snap.manager) upsertTeacherRecord(snap);
    });
    renderTeacherTable();
    showToast(`✅ ${data.records.length} equipe(s) sincronizada(s) do Google Drive!`);
  } catch (err) {
    showToast("Erro ao puxar do Google Drive. Confira a URL e se o acesso está como 'Qualquer pessoa'.");
  } finally {
    btn.disabled = false;
    btn.textContent = "🔄 Puxar do Google Drive";
  }
}

function copyGoogleAppsScriptTemplate() {
  const scriptCode = `const SHEET_NAME = "Turma";
const HEADERS = ["Chave","AtualizadoEm","Turma","Gestor","Clube","Rodada","PosicaoLiga","PontosLiga","Copa","Caixa","Divida","Patrimonio","Socios","Moral","Situacao","Score","PayloadJSON"];

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  try {
    const snap = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (!snap.club || !snap.manager) return jsonResponse_({ ok: false, error: "Incompleto" });
    const sheet = getOrCreateSheet_();
    const key = (String(snap.seed || "") + "|" + snap.manager + "|" + snap.club).toLowerCase();
    const nowStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss");
    const prog = snap.bankrupt ? "Falido" : snap.finished ? "Finalizado" : ("R" + snap.round + "/" + snap.totalRounds);
    const row = [key, nowStr, snap.seed || "", snap.manager, snap.club, prog, (snap.pos || "-") + "º", snap.pts || 0, snap.cup || "—", snap.cash || 0, snap.debt || 0, snap.assets || 0, snap.members || 0, (snap.morale || 0) + "%", snap.statusLabel || "", snap.score || 0, JSON.stringify(snap)];
    const lastRow = sheet.getLastRow();
    let targetRow = -1;
    if (lastRow > 1) {
      const keys = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      for (let i = 0; i < keys.length; i++) {
        if (String(keys[i][0]).toLowerCase() === key) { targetRow = i + 2; break; }
      }
    }
    if (targetRow > 0) sheet.getRange(targetRow, 1, 1, row.length).setValues([row]);
    else sheet.appendRow(row);
    return jsonResponse_({ ok: true, updatedAt: nowStr });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

function doGet() {
  try {
    const sheet = getOrCreateSheet_();
    const lastRow = sheet.getLastRow();
    const records = [];
    if (lastRow > 1) {
      const data = sheet.getRange(2, 17, lastRow - 1, 1).getValues();
      for (let i = 0; i < data.length; i++) {
        if (!data[i][0]) continue;
        try { records.push(JSON.parse(data[i][0])); } catch (e) {}
      }
    }
    return jsonResponse_({ ok: true, count: records.length, records });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}`;
  copyTextToClipboard(scriptCode, "Script copiado! Cole em Planilhas Google -> Extensões -> Apps Script.");
}

function importTeacherCodesFromTextarea() {
  const box = document.getElementById("teacher-import-codes");
  const raw = box.value || "";
  const matches = raw.match(/CGFC:[A-Za-z0-9+/=]+/g) || [];
  let added = 0;
  matches.forEach(code => {
    const snap = decodeProgressCode(code);
    if (snap) {
      upsertTeacherRecord(snap);
      added++;
    }
  });
  if (added === 0) {
    showToast("Nenhum código CGFC:... válido encontrado.");
    return;
  }
  box.value = "";
  renderTeacherTable();
  showToast(`${added} registro(s) importado(s) para o Painel da Turma!`);
}

function importTeacherJsonFiles(files) {
  let count = 0;
  Array.from(files).forEach(file => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (parsed && parsed.version === 1 && parsed.clubName) {
          const snap = buildProgressSnapshot(parsed);
          upsertTeacherRecord(snap);
          count++;
          renderTeacherTable();
          showToast(`${count} save(s) adicionado(s) ao painel!`);
        }
      } catch (e) {
        // ignora arquivo inválido
      }
    };
    reader.readAsText(file);
  });
}

function copyTeacherClassLink() {
  const seed = (document.getElementById("teacher-seed-input").value || "TURMA-2026").trim().toUpperCase();
  const syncUrl = (document.getElementById("teacher-sync-url").value || "").trim();
  const formUrl = (document.getElementById("teacher-form-url").value || "").trim();
  if (syncUrl) localStorage.setItem(SYNC_URL_STORAGE_KEY, syncUrl);
  if (formUrl) localStorage.setItem(FORM_URL_STORAGE_KEY, formUrl);

  const base = window.location.origin + window.location.pathname;
  const params = new URLSearchParams();
  params.set("seed", seed);
  if (syncUrl) params.set("sync", syncUrl);
  if (formUrl) params.set("form", formUrl);
  const fullLink = `${base}?${params.toString()}`;
  copyTextToClipboard(fullLink, "Link da turma (com Drive conectado) copiado! Envie aos alunos.");
}

function exportTeacherCsv() {
  const list = loadTeacherRecords().sort((a, b) => b.score - a.score);
  if (list.length === 0) {
    showToast("Nenhum aluno na tabela para exportar.");
    return;
  }
  const header = ["Posicao_Turma", "Turma", "Gestor", "Clube", "Rodada", "Posicao_Liga", "Pontos_Liga", "Copa", "Caixa", "Divida", "Patrimonio", "Socios", "Moral", "Situacao", "Score"];
  const rows = list.map((r, i) => [
    i + 1,
    r.seed,
    r.manager,
    r.club,
    r.bankrupt ? "Falido" : r.finished ? "Finalizado" : `R${r.round}/${r.totalRounds}`,
    `${r.pos}o`,
    r.pts,
    r.cup,
    r.cash,
    r.debt,
    r.assets,
    r.members,
    `${r.morale}%`,
    r.statusLabel.replace(/^[^\w]+/, ""),
    r.score
  ]);
  const csv = "\uFEFF" + [header, ...rows].map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(";")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Ranking_Turma_ClubeGestorFC.csv";
  a.click();
  URL.revokeObjectURL(url);
  showToast("Planilha CSV exportada!");
}

function getFilteredTeacherRecords() {
  const filterEl = document.getElementById("teacher-league-filter");
  const leagueFilter = filterEl ? filterEl.value : "ALL";
  const all = loadTeacherRecords().sort((a, b) => b.score - a.score);
  if (leagueFilter === "ALL") return all;
  return all.filter(r => (r.league || "BR") === leagueFilter);
}

function renderTeacherTable() {
  const list = getFilteredTeacherRecords();
  document.getElementById("teacher-count").textContent = list.length;
  const tbody = document.querySelector("#teacher-table tbody");

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" class="muted">Nenhum aluno encontrado neste filtro. Puxe do Google Drive ou cole os códigos <code>CGFC:...</code> acima.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map((r, idx) => {
    const badgeCls = r.statusKey === "bankrupt" ? "badge-danger" : r.statusKey === "ok" ? "badge-success" : "badge-warning";
    const progText = r.bankrupt ? "🚨 Falido" : r.finished ? "🏁 Finalizado" : `R${r.round}/${r.totalRounds}`;
    const lm = PLAYABLE_LEAGUES_CATALOG[r.league || "BR"] || PLAYABLE_LEAGUES_CATALOG.BR;
    return `
      <tr>
        <td><strong>${idx + 1}º</strong></td>
        <td>
          <div class="club-cell">
            ${renderCrestSVG(r.crest, r.short || "CG", 24)}
            <div>
              <strong>${r.club}</strong> <span class="badge badge-neutral" style="font-size:0.68rem;">${lm.shortLabel}</span>
              <div class="muted" style="font-size:0.76rem;">${r.manager}</div>
            </div>
          </div>
        </td>
        <td><span class="seed-pill">${r.seed}</span></td>
        <td>${progText}</td>
        <td><strong>${r.pos}º</strong> (${r.pts} pts)<div class="muted" style="font-size:0.75rem;">${r.cup}</div></td>
        <td>
          <div class="${r.cash < 0 ? "neg-val" : "pos-val"}"><strong>${formatMoney(r.cash)}</strong></div>
          <div class="muted" style="font-size:0.75rem;">Dív: ${formatMoney(r.debt)}</div>
        </td>
        <td><span class="badge ${badgeCls}">${r.statusLabel}</span></td>
        <td><strong style="font-size:1.05rem;">${r.score}</strong></td>
        <td><button class="btn btn-ghost btn-sm" onclick="removeTeacherRecord('${safeAttrEncode(getTeacherRecordKey(r))}')" title="Remover">✕</button></td>
      </tr>
    `;
  }).join("");
}

function openPodiumModal() {
  const list = getFilteredTeacherRecords();
  if (list.length === 0) {
    showToast("Nenhuma equipe encontrada para este filtro de liga! Puxe do Drive ou mude o filtro.");
    return;
  }

  const top3 = [list[1] || null, list[0] || null, list[2] || null]; // Ordem visual: 2º, 1º, 3º
  const medals = ["🥈 2º Lugar", "🥇 1º Lugar", "🥉 3º Lugar"];
  const rankClasses = ["rank-2", "rank-1", "rank-3"];

  const bestCash = [...list].sort((a, b) => b.cash - a.cash)[0];
  const bestSport = [...list].sort((a, b) => (b.pts || 0) - (a.pts || 0))[0];
  const bestFans = [...list].sort((a, b) => (b.members || 0) - (a.members || 0))[0];
  const bestAssets = [...list].sort((a, b) => (b.assets || 0) - (a.assets || 0))[0];

  const body = document.getElementById("podium-modal-body");
  body.innerHTML = `
    <div class="podium-stage">
      ${top3.map((r, i) => {
        if (!r) {
          return `<div class="podium-col ${rankClasses[i]}"><div class="podium-medal">${medals[i]}</div><div class="muted">Aguardando equipe</div></div>`;
        }
        return `
          <div class="podium-col ${rankClasses[i]}">
            <div class="podium-medal">${medals[i]}</div>
            ${renderCrestSVG(r.crest, r.short || "CG", i === 1 ? 82 : 64)}
            <strong style="font-size:${i === 1 ? "1.15rem" : "1rem"};">${r.club}</strong>
            <span class="muted">${r.manager} &bull; ${(PLAYABLE_LEAGUES_CATALOG[r.league || "BR"] || PLAYABLE_LEAGUES_CATALOG.BR).shortLabel} &bull; ${r.seed}</span>
            <div class="podium-score">${r.score} pts</div>
            <span class="badge ${r.statusKey === "bankrupt" ? "badge-danger" : "badge-success"}">${r.pos}º na Liga • ${formatMoney(r.cash)}</span>
          </div>
        `;
      }).join("")}
    </div>

    <h3 style="margin-bottom:10px;">🏅 Prêmios Especiais da Turma</h3>
    <div class="awards-grid">
      <div class="award-card">
        <span>💰 Maior Caixa</span>
        <strong>${bestCash.club}</strong>
        <small>${bestCash.manager} • ${formatMoney(bestCash.cash)}</small>
      </div>
      <div class="award-card">
        <span>⚽ Melhor Campanha</span>
        <strong>${bestSport.club}</strong>
        <small>${bestSport.manager} • ${bestSport.pts} pts (${bestSport.pos}º)</small>
      </div>
      <div class="award-card">
        <span>📣 Maior Torcida</span>
        <strong>${bestFans.club}</strong>
        <small>${bestFans.manager} • ${(bestFans.members || 0).toLocaleString("pt-BR")} sócios</small>
      </div>
      <div class="award-card">
        <span>🏗️ Maior Patrimônio</span>
        <strong>${bestAssets.club}</strong>
        <small>${bestAssets.manager} • ${formatMoney(bestAssets.assets || 0)}</small>
      </div>
    </div>
  `;

  document.getElementById("podium-modal").classList.remove("hidden");
}
