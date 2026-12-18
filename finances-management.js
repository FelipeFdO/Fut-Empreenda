// Fase 6: Patrocínios por Espaço + Naming Rights, Atraso de Salários, Corte de CT, Torcida Organizada & Negociação de Contrato

const EXTRA_SPONSOR_SLOTS = {
  sleeve: {
    id: "sleeve",
    title: "👕 Patrocínio de Manga",
    offers: [
      { id: "sl_logi", name: "LogiExpress Entregas", fixedPerRound: 32000, upfront: 40000, duration: 8, minMorale: 0 },
      { id: "sl_neo", name: "NeoBank Digital", fixedPerRound: 48000, upfront: 75000, duration: 8, minMorale: 65 }
    ]
  },
  back: {
    id: "back",
    title: "🔙 Patrocínio nas Costas",
    offers: [
      { id: "bk_sup", name: "SuperMercados União", fixedPerRound: 40000, upfront: 55000, duration: 8, minMorale: 0 },
      { id: "bk_sol", name: "SolBrasil Energia", fixedPerRound: 58000, upfront: 95000, duration: 8, minMorale: 70 }
    ]
  },
  shorts: {
    id: "shorts",
    title: "🩳 Calção & Placas de Campo",
    offers: [
      { id: "sh_auto", name: "AutoPeças Nacional", fixedPerRound: 26000, upfront: 30000, duration: 8, minMorale: 0 },
      { id: "sh_bet", name: "ArenaPlay Placas LED", fixedPerRound: 45000, upfront: 65000, duration: 8, minMorale: 55 }
    ]
  },
  naming: {
    id: "naming",
    title: "🏟️ Naming Rights do Estádio (Muda o Nome da Arena!)",
    offers: [
      { id: "nm_ml", name: "MercadoLivre", arenaName: "MercadoLivre Arena", fixedPerRound: 95000, upfront: 380000, duration: 12, minMorale: 60, minStadium: 1 },
      { id: "nm_itau", name: "Itaú Global", arenaName: "Arena Itaú", fixedPerRound: 135000, upfront: 580000, duration: 12, minMorale: 72, minStadium: 2 }
    ]
  }
};

function evaluateContractNegotiation(player, offerPrice, offerSalary, clubState, overrideFairPrice = null) {
  const fairPrice = overrideFairPrice != null
    ? overrideFairPrice
    : (typeof getEffectiveMarketPrice === "function" ? getEffectiveMarketPrice(player) : player.value);
  const fairSalary = player.salary || 15000;
  const req = typeof checkPlayerNegotiationRequirements === "function"
    ? checkPlayerNegotiationRequirements(player)
    : { ok: true };

  if (!req.ok) {
    return { status: "rejected", msg: req.msg };
  }

  const priceRatio = offerPrice / Math.max(1, fairPrice);
  const salRatio = offerSalary / Math.max(1, fairSalary);
  const combined = priceRatio * 0.55 + salRatio * 0.45;

  if (combined >= 0.96 && priceRatio >= 0.85 && salRatio >= 0.9) {
    return {
      status: "accepted",
      msg: `✅ ${player.name} e seu empresário ACEITARAM a proposta! (${formatMoney(offerPrice)} + salário ${formatMoney(offerSalary)}/rod.)`
    };
  }
  if (combined >= 0.80) {
    const counterPrice = Math.round((fairPrice * 0.98) / 10000) * 10000;
    const counterSal = Math.round((fairSalary * 1.05) / 500) * 500;
    return {
      status: "counter",
      counterPrice,
      counterSal,
      msg: `🤝 ${player.name} gostou do projeto, mas fez CONTRAPROPOSTA: ${formatMoney(counterPrice)} de compra e salário de ${formatMoney(counterSal)}/rod.`
    };
  }
  return {
    status: "rejected",
    msg: `❌ ${player.name} achou a proposta muito baixa e encerrou a conversa por enquanto! (Valor de referência: ${formatMoney(fairPrice)}, salário: ${formatMoney(fairSalary)}/rod.)`
  };
}

// ===================== EQUIPE DE SUPORTE & OPERAÇÃO DO CLUBE =====================
const STAFF_SUPPORT_INFO = {
  fitness: { role: "Auxiliar Físico", max: 3, bonusText: "+2% energia/rod. por auxiliar" },
  analyst: { role: "Analista Jr.", max: 3, bonusText: "+0.3 OVR tático por auxiliar" },
  scout: { role: "Olheiro de Campo", max: 3, bonusText: "+2% desconto extra no mercado por auxiliar" },
  assistant: { role: "Auxiliar de Campo", max: 3, bonusText: "+0.25 OVR em jogo por auxiliar" },
  gk_coach: { role: "Auxiliar de Goleiros", max: 3, bonusText: "+0.2 OVR defensivo por auxiliar" },
  physio: { role: "Fisioterapeuta Aux.", max: 3, bonusText: "-5% fadiga/risco de lesão por auxiliar" },
  psychologist: { role: "Assistente de Vestiário", max: 3, bonusText: "+1% moral interna e -2% pressão organizada" }
};

const CLUB_OPS_CATALOG = [
  {
    id: "cleaning",
    icon: "🧹",
    name: "Limpeza & Manutenção da Arena",
    desc: "Mantém o estádio limpo, gramado conservado e banheiros em dia. Se o estádio crescer sem equipe suficiente, a torcida reclama!",
    baseSalary: 5500,
    hireCost: 15000,
    max: 5,
    effectText: "Evita reclamações da torcida e dá +3% bilheteria por funcionário"
  },
  {
    id: "marketing",
    icon: "📢",
    name: "Marketing & Sócio-Torcedor",
    desc: "Cuida de redes sociais, campanhas de sócios e ativações comerciais do clube.",
    baseSalary: 6500,
    hireCost: 18000,
    max: 5,
    effectText: "+18% novos sócios nas vitórias e +R$ 6.000/rod. de receita comercial por func."
  },
  {
    id: "security",
    icon: "🛡️",
    name: "Segurança & Bilheteria",
    desc: "Organiza acessos, catracas e segurança em dias de jogo, evitando tumultos e perdas na portaria.",
    baseSalary: 6000,
    hireCost: 16000,
    max: 5,
    effectText: "+3% receita de bilheteria e protege a moral em jogos em casa"
  },
  {
    id: "finance",
    icon: "💼",
    name: "Financeiro & Jurídico",
    desc: "Negocia dívidas, reduz juros bancários e otimiza despesas fixas de manutenção do clube.",
    baseSalary: 7000,
    hireCost: 20000,
    max: 5,
    effectText: "-1% juros de empréstimo (até mín. 3%) e -3% manutenção de CT/Estádio por func."
  }
];

// Curva exponencial de evolução do técnico (evita evoluir rápido demais)
function getCoachWinsForNextLevel(level) {
  return Math.round(5 * Math.pow(1.6, Math.max(0, level - 1)));
}

function getCoachProgressionInfo(coachId, clubState) {
  const wins = (clubState && clubState.coachWins && clubState.coachWins[coachId]) || 0;
  const extra = (clubState && clubState.coachBonusLevels && clubState.coachBonusLevels[coachId]) || 0;
  const maxLvl = 10;
  let lvl = 1;
  let remaining = wins;
  let reqNext = getCoachWinsForNextLevel(lvl);
  while (lvl < maxLvl && remaining >= reqNext) {
    remaining -= reqNext;
    lvl++;
    reqNext = getCoachWinsForNextLevel(lvl);
  }
  const finalLevel = Math.min(maxLvl, lvl + extra);
  const nextReq = finalLevel >= maxLvl ? 0 : getCoachWinsForNextLevel(finalLevel);
  const progressWins = finalLevel >= maxLvl ? 0 : Math.min(remaining, nextReq);
  const pct = finalLevel >= maxLvl ? 100 : Math.round((progressWins / Math.max(1, nextReq)) * 100);
  const evolvedOvr = Math.round((finalLevel - 1) * 0.25 * 100) / 100;
  return {
    level: finalLevel,
    maxLevel: maxLvl,
    winsAtClub: wins,
    progressWins,
    nextReq,
    pct,
    evolved: finalLevel > 1,
    evolvedOvr
  };
}

// ===================== PACOTE 1: PROPOSTAS, EMPRÉSTIMOS E CONTRATOS =====================
const BUYER_CLUBS_POOL = [
  { name: "Flamengo", league: "🇧🇷 Série A" },
  { name: "Palmeiras", league: "🇧🇷 Série A" },
  { name: "Botafogo", league: "🇧🇷 Série A" },
  { name: "Atlético-MG", league: "🇧🇷 Série A" },
  { name: "Benfica", league: "🇵🇹 Liga Portugal" },
  { name: "FC Porto", league: "🇵🇹 Liga Portugal" },
  { name: "Sevilla", league: "🇪🇸 La Liga" },
  { name: "Brighton", league: "🏴󠁧󠁢󠁥󠁮󠁧󠁿 Premier League" },
  { name: "Ajax", league: "🇳🇱 Eredivisie" },
  { name: "Al-Hilal", league: "🇸🇦 Saudi Pro League" },
  { name: "Inter Miami", league: "🇺🇸 MLS" },
  { name: "River Plate", league: "🇦🇷 Liga Argentina" }
];

const LOAN_PARTNER_CLUBS = [
  "Ponte Preta", "Guarani", "Ceará", "Goiás", "Avaí", "Vila Nova",
  "Novorizontino", "CRB", "Paysandu", "América-MG", "Náutico", "Figueirense"
];

function createIncomingOfferForSquad(clubState, forced = false) {
  if (!clubState || !Array.isArray(clubState.squad) || clubState.squad.length <= 12) return null;
  const existing = clubState.incomingOffers || [];
  if (!forced && existing.length >= 2) return null;
  const offeredIds = new Set(existing.map(o => o.playerId));
  const candidates = clubState.squad.filter(p => !p.loanIn && !offeredIds.has(p.id));
  if (candidates.length === 0) return null;

  // Prioriza destaques (OVR alto, artilheiros ou jovens com alto potencial)
  candidates.sort((a, b) => {
    const scoreA = a.ovr + (a.goals || 0) * 1.5 + (a.age <= 22 ? 6 : 0) + (a.isStar ? 5 : 0);
    const scoreB = b.ovr + (b.goals || 0) * 1.5 + (b.age <= 22 ? 6 : 0) + (b.isStar ? 5 : 0);
    return scoreB - scoreA;
  });
  const topSlice = candidates.slice(0, Math.min(6, candidates.length));
  const target = topSlice[Math.floor(Math.random() * topSlice.length)];
  const buyers = BUYER_CLUBS_POOL.filter(b => b.name.toLowerCase() !== (clubState.clubName || "").toLowerCase());
  const buyer = buyers[Math.floor(Math.random() * buyers.length)] || BUYER_CLUBS_POOL[0];
  const mult = 1.08 + Math.random() * 0.28; // 108% a 136% do valor de mercado
  const offerPrice = Math.max(80000, Math.round((target.value * mult) / 10000) * 10000);
  return {
    id: `off_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
    playerId: target.id,
    playerName: target.name,
    playerPos: target.pos,
    playerOvr: target.ovr,
    playerAge: target.age,
    baseValue: target.value,
    buyerClub: buyer.name,
    buyerLeague: buyer.league,
    offerPrice,
    counterTried: false,
    roundCreated: clubState.round || 1
  };
}

function getRenewalTerms(player) {
  const growthBoost = Math.max(0, (player.ovr - 65) * 0.008);
  const newSalary = Math.max(player.salary + 1000, Math.round((player.salary * (1.12 + growthBoost)) / 500) * 500);
  const bonusFee = Math.max(15000, Math.round((player.value * 0.05) / 5000) * 5000);
  return { newSalary, bonusFee, addSeasons: 2 };
}

// ===================== PACOTE 2: METAS DO CONSELHO & COLETIVA DE IMPRENSA =====================
function generateSeasonBoardGoals(clubState) {
  const divIdx = (clubState && typeof clubState.divisionIndex === "number") ? clubState.divisionIndex : 1;
  const totalClubs = (clubState && Array.isArray(clubState.clubs)) ? clubState.clubs.length : 8;
  const targetPos = totalClubs >= 16 ? (divIdx >= 3 ? 6 : 4) : (divIdx >= 3 ? 3 : 4);
  const targetCash = [450000, 650000, 900000, 1400000][divIdx] || 600000;
  const rewardScale = [0.7, 0.9, 1.15, 1.5][divIdx] || 1.0;

  return [
    {
      id: "goal_position",
      icon: "🏆",
      title: `Terminar no Top ${targetPos} da Liga`,
      target: targetPos,
      reward: Math.round((180000 * rewardScale) / 10000) * 10000,
      trustGain: 8
    },
    {
      id: "goal_cash",
      icon: "💰",
      title: `Fechar com Caixa ≥ ${typeof formatMoney === "function" ? formatMoney(targetCash) : "R$ " + targetCash}`,
      target: targetCash,
      reward: Math.round((150000 * rewardScale) / 10000) * 10000,
      trustGain: 7
    },
    {
      id: "goal_youth",
      icon: "🌱",
      title: "Dar 3+ jogos a um jovem (≤ 22 anos)",
      target: 3,
      reward: Math.round((120000 * rewardScale) / 10000) * 10000,
      trustGain: 6
    }
  ];
}

function checkBoardGoalStatus(goal, clubState, currentRank) {
  if (!goal || !clubState) return { met: false, progressText: "" };
  if (goal.id === "goal_position") {
    const met = currentRank > 0 && currentRank <= goal.target;
    return { met, progressText: `Posição atual: ${currentRank}º (meta: até ${goal.target}º)` };
  }
  if (goal.id === "goal_cash") {
    const met = (clubState.cash || 0) >= goal.target;
    return { met, progressText: `Caixa atual: ${typeof formatMoney === "function" ? formatMoney(clubState.cash) : clubState.cash}` };
  }
  if (goal.id === "goal_youth") {
    const bestYouth = (clubState.squad || [])
      .filter(p => (p.age || 25) <= 22)
      .reduce((max, p) => Math.max(max, p.matchesPlayed || 0), 0);
    const met = bestYouth >= goal.target;
    return { met, progressText: `Melhor jovem: ${bestYouth}/${goal.target} jogos` };
  }
  return { met: false, progressText: "" };
}

const PRESS_CONFERENCE_SCENARIOS = [
  {
    id: "big_win",
    trigger: "win",
    title: "🎙️ Vitória de Peso no Campeonato!",
    question: "Presidente, grande atuação do time hoje! A torcida já começa a sonhar alto na tabela. Qual é o seu recado na entrevista coletiva?",
    options: [
      {
        label: "🤝 Elogiar o grupo e manter os pés no chão",
        effectDesc: "+5% Moral Interna • -6% Pressão da Organizada",
        teamMorale: 5, fanMorale: 1, ultras: -6, members: 20, boostYouth: false
      },
      {
        label: "📣 Jogar para a torcida e prometer brigar pelo título!",
        effectDesc: "+6% Moral da Torcida • +120 Sócios • +6% Pressão da Organizada",
        teamMorale: 0, fanMorale: 6, ultras: 6, members: 120, boostYouth: false
      },
      {
        label: "🔥 Cobrar ainda mais foco e intensidade nos treinos",
        effectDesc: "+1 OVR para 2 atletas no treino • -2% Moral Interna",
        teamMorale: -2, fanMorale: 2, ultras: -2, members: 0, boostYouth: true
      }
    ]
  },
  {
    id: "tough_loss",
    trigger: "loss",
    title: "🎙️ Clima Quente Após Derrota!",
    question: "Presidente, resultado duro e cobrança forte na saída do estádio. Como você responde aos jornalistas e à torcida?",
    options: [
      {
        label: "🛡️ Assumir a responsabilidade e blindar os jogadores",
        effectDesc: "+6% Moral Interna • -5% Pressão da Organizada",
        teamMorale: 6, fanMorale: -1, ultras: -5, members: 0, boostYouth: false
      },
      {
        label: "🔥 Cobrar postura diferente e resposta imediata em campo",
        effectDesc: "+4% Moral da Torcida • +1 OVR em 2 atletas • -4% Moral Interna",
        teamMorale: -4, fanMorale: 4, ultras: -3, members: 0, boostYouth: true
      },
      {
        label: "📢 Pedir apoio da arquibancada e anunciar mobilização",
        effectDesc: "+5% Moral da Torcida • +80 Sócios • +4% Pressão se tropeçar",
        teamMorale: 1, fanMorale: 5, ultras: 4, members: 80, boostYouth: false
      }
    ]
  },
  {
    id: "classic_draw",
    trigger: "any",
    title: "🎙️ Clássico Equilibrado — Entrevista Pós-Jogo",
    question: "Um duelo tenso e muito disputado! Qual mensagem você deixa para o vestiário e para os sócios-torcedores?",
    options: [
      {
        label: "🤝 Valorizar a entrega tática da equipe",
        effectDesc: "+4% Moral Interna • -4% Pressão da Organizada",
        teamMorale: 4, fanMorale: 1, ultras: -4, members: 30, boostYouth: false
      },
      {
        label: "🔥 Dizer que o clube precisa ser mais agressivo para vencer",
        effectDesc: "+1 OVR em 2 atletas • +2% Moral da Torcida • -3% Moral Interna",
        teamMorale: -3, fanMorale: 2, ultras: -1, members: 0, boostYouth: true
      },
      {
        label: "📣 Exaltar a festa da torcida e convocar casa cheia no próximo jogo",
        effectDesc: "+5% Moral da Torcida • +100 Sócios • +3% Pressão",
        teamMorale: 0, fanMorale: 5, ultras: 3, members: 100, boostYouth: false
      }
    ]
  }
];

// ===================== PACOTE 3: UNIFORMES SVG, VENDA DE CAMISAS & BOLA DE OURO =====================
const KIT_PATTERNS = [
  { id: "solid", label: "Liso Clássico" },
  { id: "vstripes", label: "Listras Verticais" },
  { id: "hstripes", label: "Listras Horizontais" },
  { id: "sash", label: "Faixa Diagonal" },
  { id: "tricolor", label: "Tricolor" },
  { id: "halves", label: "Meio a Meio" }
];

function renderJerseySVG(kit, sponsorText = "", shortName = "FC", size = 150) {
  const k = kit || { pattern: "vstripes", primary: "#16a34a", secondary: "#ffffff", accent: "#facc15" };
  const uid = `kit_${Math.random().toString(36).slice(2, 8)}`;
  let patMarkup = "";
  if (k.pattern === "vstripes") {
    patMarkup = `
      <rect x="42" y="18" width="12" height="92" fill="${k.secondary}" opacity="0.92"/>
      <rect x="64" y="18" width="12" height="92" fill="${k.secondary}" opacity="0.92"/>
      <rect x="86" y="18" width="12" height="92" fill="${k.secondary}" opacity="0.92"/>
    `;
  } else if (k.pattern === "hstripes") {
    patMarkup = `
      <rect x="28" y="34" width="84" height="12" fill="${k.secondary}" opacity="0.92"/>
      <rect x="28" y="56" width="84" height="12" fill="${k.secondary}" opacity="0.92"/>
      <rect x="28" y="78" width="84" height="12" fill="${k.secondary}" opacity="0.92"/>
    `;
  } else if (k.pattern === "sash") {
    patMarkup = `<polygon points="34,20 52,20 108,108 90,108" fill="${k.secondary}" opacity="0.94"/>`;
  } else if (k.pattern === "tricolor") {
    patMarkup = `
      <rect x="28" y="46" width="84" height="14" fill="${k.secondary}" opacity="0.95"/>
      <rect x="28" y="60" width="84" height="12" fill="${k.accent}" opacity="0.95"/>
    `;
  } else if (k.pattern === "halves") {
    patMarkup = `<rect x="70" y="18" width="46" height="92" fill="${k.secondary}" opacity="0.94"/>`;
  }

  const sp = (sponsorText || "").slice(0, 14);
  const sh = (shortName || "FC").slice(0, 3).toUpperCase();
  return `
    <svg viewBox="0 0 140 124" width="${size}" height="${Math.round(size * 0.88)}" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:0 auto;filter:drop-shadow(0 6px 12px rgba(0,0,0,0.35));">
      <defs>
        <clipPath id="${uid}">
          <path d="M46,16 L58,24 L82,24 L94,16 L124,32 L114,56 L98,48 L98,110 L42,110 L42,48 L26,56 L16,32 Z" />
        </clipPath>
      </defs>
      <g clip-path="url(#${uid})">
        <rect x="14" y="14" width="112" height="98" fill="${k.primary}"/>
        ${patMarkup}
      </g>
      <path d="M46,16 L58,24 L82,24 L94,16 L124,32 L114,56 L98,48 L98,110 L42,110 L42,48 L26,56 L16,32 Z" fill="none" stroke="${k.accent}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M56,22 Q70,32 84,22" fill="none" stroke="${k.accent}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="84" cy="42" r="7" fill="${k.accent}" stroke="#0f172a" stroke-width="1.2"/>
      <text x="84" y="44.5" text-anchor="middle" font-size="6.2" font-weight="800" fill="#0f172a">${sh}</text>
      ${sp ? `<rect x="46" y="57" width="48" height="14" rx="3" fill="rgba(15,23,42,0.72)"/><text x="70" y="66.5" text-anchor="middle" font-size="6.8" font-weight="700" fill="#f8fafc">${sp}</text>` : ""}
    </svg>
  `;
}

function computeShirtSalesRanking(clubState) {
  if (!clubState || !Array.isArray(clubState.squad)) return [];
  const shopLvl = (clubState.infra && clubState.infra.club_shop) || 1;
  const mktCount = (clubState.clubOps && clubState.clubOps.marketing) || 0;
  const memberFactor = Math.max(0.6, (clubState.members || 700) / 1500);
  const mult = (1 + (shopLvl - 1) * 0.28) * (1 + mktCount * 0.12) * memberFactor;

  return clubState.squad.map(p => {
    const baseDemand = Math.max(8, (p.ovr - 52) * 2.4) + (p.goals || 0) * 6 + (p.isStar ? 45 : 0) + (p.isLegend ? 85 : 0) + (p.starter ? 10 : 0);
    const units = Math.max(5, Math.round(baseDemand * mult));
    const revenue = units * 95; // margem líquida por camisa vendida
    return { player: p, units, revenue };
  }).sort((a, b) => b.units - a.units);
}

function computeSeasonAwards(clubState) {
  if (!clubState) return null;
  const all = [];
  (clubState.squad || []).forEach(p => all.push({ player: p, clubName: clubState.clubName, isPlayerClub: true }));
  (clubState.clubs || []).forEach(c => {
    if (c.isPlayer || !Array.isArray(c.roster)) return;
    c.roster.forEach(p => all.push({ player: p, clubName: c.name, isPlayerClub: false }));
  });
  if (all.length === 0) return null;

  const scoreOf = it => it.player.ovr + (it.player.goals || 0) * 2.2 + ((it.player.stats && it.player.stats.assists) || 0) * 1.4 + (it.player.isStar ? 3 : 0);
  all.sort((a, b) => scoreOf(b) - scoreOf(a));
  const mvp = all[0];

  const youths = all.filter(it => (it.player.age || 25) <= 21);
  youths.sort((a, b) => scoreOf(b) - scoreOf(a));
  const bestYouth = youths[0] || all[Math.min(1, all.length - 1)];

  const topCoach = typeof getCurrentCoach === "function" ? getCurrentCoach() : { name: "Técnico do Clube" };
  return {
    season: clubState.season || 1,
    mvp: { name: mvp.player.name, clubName: mvp.clubName, ovr: mvp.player.ovr, goals: mvp.player.goals || 0, isPlayerClub: mvp.isPlayerClub, playerId: mvp.player.id },
    youth: { name: bestYouth.player.name, clubName: bestYouth.clubName, ovr: bestYouth.player.ovr, age: bestYouth.player.age, isPlayerClub: bestYouth.isPlayerClub, playerId: bestYouth.player.id },
    coach: { name: topCoach.name, clubName: clubState.clubName }
  };
}
