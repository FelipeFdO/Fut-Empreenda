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
