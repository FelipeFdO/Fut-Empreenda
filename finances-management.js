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
