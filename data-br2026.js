// Catálogo Modular — Brasileirão Completo 2026 (80 clubes reais nas Séries A, B, C e D)
// Cada clube traz UF (estado) e nome do estádio para já preparar a Fase 2 (Mapa & Logística de Viagens)!

const BR2026_DIVISIONS = [
  {
    id: "D", name: "Série D (2026)", badge: "4ª Divisão • 20 Clubes",
    ovrOffset: -10, initialCash: 650000, initialMembers: 650,
    tvQuota: 35000, tvScale: 0.65, promoteSlots: 4, relegateSlots: 0,
    promotionPrize: 450000, titlePrize: 650000
  },
  {
    id: "C", name: "Série C (2026)", badge: "3ª Divisão • 20 Clubes",
    ovrOffset: -6, initialCash: 950000, initialMembers: 1300,
    tvQuota: 58000, tvScale: 0.85, promoteSlots: 4, relegateSlots: 4,
    promotionPrize: 750000, titlePrize: 950000
  },
  {
    id: "B", name: "Série B (2026)", badge: "2ª Divisão • 20 Clubes",
    ovrOffset: -2, initialCash: 1450000, initialMembers: 2400,
    tvQuota: 95000, tvScale: 1.15, promoteSlots: 4, relegateSlots: 4,
    promotionPrize: 1200000, titlePrize: 1500000
  },
  {
    id: "A", name: "Série A (2026)", badge: "Elite • 20 Clubes",
    ovrOffset: 2, initialCash: 2200000, initialMembers: 4200,
    tvQuota: 165000, tvScale: 1.55, promoteSlots: 0, relegateSlots: 4,
    promotionPrize: 0, titlePrize: 2500000
  }
];

const BR2026_CLUBS_BY_DIV = {
  // 20 clubes — Série A (index 3)
  3: [
    { id: "br26_fla", name: "Flamengo", short: "FLA", uf: "RJ", stadium: "Maracanã", color: "#dc2626", ovr: 82, style: "offensive", prestige: 96 },
    { id: "br26_pal", name: "Palmeiras", short: "PAL", uf: "SP", stadium: "Allianz Parque", color: "#15803d", ovr: 82, style: "balanced", prestige: 95 },
    { id: "br26_bot", name: "Botafogo", short: "BOT", uf: "RJ", stadium: "Nilton Santos", color: "#0f172a", ovr: 80, style: "offensive", prestige: 90 },
    { id: "br26_cam", name: "Atlético-MG", short: "CAM", uf: "MG", stadium: "Arena MRV", color: "#1e293b", ovr: 79, style: "offensive", prestige: 89 },
    { id: "br26_int", name: "Internacional", short: "INT", uf: "RS", stadium: "Beira-Rio", color: "#b91c1c", ovr: 79, style: "balanced", prestige: 88 },
    { id: "br26_sao", name: "São Paulo", short: "SAO", uf: "SP", stadium: "MorumBIS", color: "#dc2626", ovr: 78, style: "balanced", prestige: 91 },
    { id: "br26_cru", name: "Cruzeiro", short: "CRU", uf: "MG", stadium: "Mineirão", color: "#1d4ed8", ovr: 78, style: "balanced", prestige: 88 },
    { id: "br26_cor", name: "Corinthians", short: "COR", uf: "SP", stadium: "Neo Química Arena", color: "#0f172a", ovr: 78, style: "offensive", prestige: 92 },
    { id: "br26_bah", name: "Bahia", short: "BAH", uf: "BA", stadium: "Arena Fonte Nova", color: "#2563eb", ovr: 77, style: "offensive", prestige: 84 },
    { id: "br26_for", name: "Fortaleza", short: "FOR", uf: "CE", stadium: "Arena Castelão", color: "#1d4ed8", ovr: 77, style: "balanced", prestige: 83 },
    { id: "br26_flu", name: "Fluminense", short: "FLU", uf: "RJ", stadium: "Maracanã", color: "#991b1b", ovr: 76, style: "offensive", prestige: 86 },
    { id: "br26_gre", name: "Grêmio", short: "GRE", uf: "RS", stadium: "Arena do Grêmio", color: "#0284c7", ovr: 76, style: "defensive", prestige: 88 },
    { id: "br26_vas", name: "Vasco da Gama", short: "VAS", uf: "RJ", stadium: "São Januário", color: "#0f172a", ovr: 75, style: "balanced", prestige: 85 },
    { id: "br26_san", name: "Santos", short: "SAN", uf: "SP", stadium: "Vila Belmiro", color: "#334155", ovr: 76, style: "offensive", prestige: 89 },
    { id: "br26_rbb", name: "RB Bragantino", short: "RBB", uf: "SP", stadium: "Nabi Abi Chedid", color: "#e11d48", ovr: 75, style: "offensive", prestige: 78 },
    { id: "br26_vit", name: "Vitória", short: "VIT", uf: "BA", stadium: "Barradão", color: "#dc2626", ovr: 74, style: "defensive", prestige: 77 },
    { id: "br26_juv", name: "Juventude", short: "JUV", uf: "RS", stadium: "Alfredo Jaconi", color: "#16a34a", ovr: 73, style: "defensive", prestige: 74 },
    { id: "br26_cea", name: "Ceará", short: "CEA", uf: "CE", stadium: "Arena Castelão", color: "#0f172a", ovr: 74, style: "balanced", prestige: 78 },
    { id: "br26_spo", name: "Sport Recife", short: "SPO", uf: "PE", stadium: "Ilha do Retiro", color: "#b91c1c", ovr: 74, style: "offensive", prestige: 79 },
    { id: "br26_mir", name: "Mirassol", short: "MIR", uf: "SP", stadium: "Maião", color: "#eab308", ovr: 73, style: "balanced", prestige: 73 }
  ],
  // 20 clubes — Série B (index 2)
  2: [
    { id: "br26_cap", name: "Athletico-PR", short: "CAP", uf: "PR", stadium: "Ligga Arena", color: "#dc2626", ovr: 74, style: "balanced", prestige: 82 },
    { id: "br26_cfc", name: "Coritiba", short: "CFC", uf: "PR", stadium: "Couto Pereira", color: "#15803d", ovr: 72, style: "balanced", prestige: 78 },
    { id: "br26_goi", name: "Goiás", short: "GOI", uf: "GO", stadium: "Serrinha", color: "#16a34a", ovr: 72, style: "defensive", prestige: 76 },
    { id: "br26_amg", name: "América-MG", short: "AMG", uf: "MG", stadium: "Independência", color: "#15803d", ovr: 72, style: "balanced", prestige: 75 },
    { id: "br26_acg", name: "Atlético-GO", short: "ACG", uf: "GO", stadium: "Antônio Accioly", color: "#dc2626", ovr: 71, style: "offensive", prestige: 74 },
    { id: "br26_cri", name: "Criciúma", short: "CRI", uf: "SC", stadium: "Heriberto Hülse", color: "#eab308", ovr: 71, style: "balanced", prestige: 74 },
    { id: "br26_cui", name: "Cuiabá", short: "CUI", uf: "MT", stadium: "Arena Pantanal", color: "#eab308", ovr: 71, style: "defensive", prestige: 73 },
    { id: "br26_nov", name: "Novorizontino", short: "NOV", uf: "SP", stadium: "Jorjão", color: "#facc15", ovr: 71, style: "balanced", prestige: 71 },
    { id: "br26_vil", name: "Vila Nova", short: "VIL", uf: "GO", stadium: "OBA", color: "#dc2626", ovr: 70, style: "balanced", prestige: 72 },
    { id: "br26_ava", name: "Avaí", short: "AVA", uf: "SC", stadium: "Ressacada", color: "#2563eb", ovr: 70, style: "balanced", prestige: 72 },
    { id: "br26_ope", name: "Operário-PR", short: "OPE", uf: "PR", stadium: "Germano Krüger", color: "#0f172a", ovr: 69, style: "defensive", prestige: 69 },
    { id: "br26_cha", name: "Chapecoense", short: "CHA", uf: "SC", stadium: "Arena Condá", color: "#16a34a", ovr: 69, style: "defensive", prestige: 72 },
    { id: "br26_crb", name: "CRB", short: "CRB", uf: "AL", stadium: "Rei Pelé", color: "#dc2626", ovr: 69, style: "balanced", prestige: 70 },
    { id: "br26_pay", name: "Paysandu", short: "PAY", uf: "PA", stadium: "Curuzu", color: "#0284c7", ovr: 69, style: "offensive", prestige: 73 },
    { id: "br26_rem", name: "Remo", short: "REM", uf: "PA", stadium: "Baenão", color: "#1e3a8a", ovr: 69, style: "offensive", prestige: 73 },
    { id: "br26_ama", name: "Amazonas", short: "AMA", uf: "AM", stadium: "Arena da Amazônia", color: "#eab308", ovr: 68, style: "balanced", prestige: 68 },
    { id: "br26_bsp", name: "Botafogo-SP", short: "BSP", uf: "SP", stadium: "Santa Cruz", color: "#dc2626", ovr: 68, style: "defensive", prestige: 68 },
    { id: "br26_fer", name: "Ferroviária", short: "FER", uf: "SP", stadium: "Fonte Luminosa", color: "#7c2d12", ovr: 68, style: "balanced", prestige: 68 },
    { id: "br26_vol", name: "Volta Redonda", short: "VOL", uf: "RJ", stadium: "Raulino de Oliveira", color: "#eab308", ovr: 68, style: "offensive", prestige: 67 },
    { id: "br26_ath", name: "Athletic-MG", short: "ATH", uf: "MG", stadium: "Arena Sicredi", color: "#0f172a", ovr: 68, style: "offensive", prestige: 66 }
  ],
  // 20 clubes — Série C (index 1)
  1: [
    { id: "br26_pon", name: "Ponte Preta", short: "PON", uf: "SP", stadium: "Moisés Lucarelli", color: "#0f172a", ovr: 67, style: "balanced", prestige: 70 },
    { id: "br26_gua", name: "Guarani", short: "GUA", uf: "SP", stadium: "Brinco de Ouro", color: "#15803d", ovr: 67, style: "balanced", prestige: 70 },
    { id: "br26_itu", name: "Ituano", short: "ITU", uf: "SP", stadium: "Novelli Júnior", color: "#dc2626", ovr: 66, style: "balanced", prestige: 66 },
    { id: "br26_bru", name: "Brusque", short: "BRU", uf: "SC", stadium: "Augusto Bauer", color: "#eab308", ovr: 66, style: "defensive", prestige: 65 },
    { id: "br26_nau", name: "Náutico", short: "NAU", uf: "PE", stadium: "Aflitos", color: "#dc2626", ovr: 66, style: "offensive", prestige: 69 },
    { id: "br26_fig", name: "Figueirense", short: "FIG", uf: "SC", stadium: "Orlando Scarpelli", color: "#0f172a", ovr: 65, style: "balanced", prestige: 68 },
    { id: "br26_abc", name: "ABC", short: "ABC", uf: "RN", stadium: "Frasqueirão", color: "#1e293b", ovr: 65, style: "defensive", prestige: 66 },
    { id: "br26_csa", name: "CSA", short: "CSA", uf: "AL", stadium: "Rei Pelé", color: "#1d4ed8", ovr: 65, style: "balanced", prestige: 66 },
    { id: "br26_bpb", name: "Botafogo-PB", short: "BPB", uf: "PB", stadium: "Almeidão", color: "#0f172a", ovr: 66, style: "offensive", prestige: 65 },
    { id: "br26_sbe", name: "São Bernardo", short: "SBE", uf: "SP", stadium: "1º de Maio", color: "#eab308", ovr: 66, style: "balanced", prestige: 64 },
    { id: "br26_lon", name: "Londrina", short: "LON", uf: "PR", stadium: "Estádio do Café", color: "#0284c7", ovr: 65, style: "balanced", prestige: 66 },
    { id: "br26_ypi", name: "Ypiranga-RS", short: "YPI", uf: "RS", stadium: "Colosso da Lagoa", color: "#eab308", ovr: 65, style: "defensive", prestige: 63 },
    { id: "br26_cax", name: "Caxias", short: "CAX", uf: "RS", stadium: "Centenário", color: "#7c2d12", ovr: 65, style: "defensive", prestige: 64 },
    { id: "br26_con", name: "Confiança", short: "CON", uf: "SE", stadium: "Batistão", color: "#2563eb", ovr: 64, style: "balanced", prestige: 63 },
    { id: "br26_tom", name: "Tombense", short: "TOM", uf: "MG", stadium: "Almeidão-MG", color: "#dc2626", ovr: 64, style: "defensive", prestige: 62 },
    { id: "br26_flo", name: "Floresta", short: "FLO", uf: "CE", stadium: "PV", color: "#16a34a", ovr: 63, style: "defensive", prestige: 61 },
    { id: "br26_ret", name: "Retrô", short: "RET", uf: "PE", stadium: "Arena Pernambuco", color: "#1d4ed8", ovr: 64, style: "offensive", prestige: 62 },
    { id: "br26_ana", name: "Anápolis", short: "ANA", uf: "GO", stadium: "Jonas Duarte", color: "#dc2626", ovr: 63, style: "balanced", prestige: 61 },
    { id: "br26_mar", name: "Maringá", short: "MAR", uf: "PR", stadium: "Willie Davids", color: "#16a34a", ovr: 64, style: "offensive", prestige: 62 },
    { id: "br26_ita", name: "Itabaiana", short: "ITA", uf: "SE", stadium: "Etelvino Mendonça", color: "#1d4ed8", ovr: 63, style: "defensive", prestige: 60 }
  ],
  // 20 clubes — Série D (index 0)
  0: [
    { id: "br26_stc", name: "Santa Cruz", short: "STC", uf: "PE", stadium: "Arruda", color: "#dc2626", ovr: 63, style: "offensive", prestige: 68 },
    { id: "br26_por", name: "Portuguesa", short: "POR", uf: "SP", stadium: "Canindé", color: "#dc2626", ovr: 62, style: "balanced", prestige: 66 },
    { id: "br26_par", name: "Paraná Clube", short: "PAR", uf: "PR", stadium: "Vila Capanema", color: "#1d4ed8", ovr: 62, style: "balanced", prestige: 65 },
    { id: "br26_arn", name: "América-RN", short: "ARN", uf: "RN", stadium: "Arena das Dunas", color: "#dc2626", ovr: 62, style: "offensive", prestige: 64 },
    { id: "br26_sam", name: "Sampaio Corrêa", short: "SAM", uf: "MA", stadium: "Castelão-MA", color: "#eab308", ovr: 62, style: "balanced", prestige: 64 },
    { id: "br26_bra", name: "Brasiliense", short: "BRA", uf: "DF", stadium: "Boca do Jacaré", color: "#eab308", ovr: 61, style: "offensive", prestige: 62 },
    { id: "br26_tre", name: "Treze", short: "TRE", uf: "PB", stadium: "Amigão", color: "#0f172a", ovr: 61, style: "balanced", prestige: 61 },
    { id: "br26_man", name: "Manaus FC", short: "MAN", uf: "AM", stadium: "Arena da Amazônia", color: "#16a34a", ovr: 61, style: "balanced", prestige: 61 },
    { id: "br26_ferc", name: "Ferroviário", short: "FAC", uf: "CE", stadium: "PV", color: "#dc2626", ovr: 61, style: "offensive", prestige: 61 },
    { id: "br26_apa", name: "Aparecidense", short: "APA", uf: "GO", stadium: "Aníbal Toledo", color: "#1d4ed8", ovr: 61, style: "defensive", prestige: 60 },
    { id: "br26_sjo", name: "São José-RS", short: "SJO", uf: "RS", stadium: "Passo d'Areia", color: "#2563eb", ovr: 61, style: "defensive", prestige: 60 },
    { id: "br26_joi", name: "Joinville", short: "JOI", uf: "SC", stadium: "Arena Joinville", color: "#dc2626", ovr: 60, style: "balanced", prestige: 62 },
    { id: "br26_ili", name: "Inter de Limeira", short: "ILI", uf: "SP", stadium: "Limeirão", color: "#0f172a", ovr: 60, style: "balanced", prestige: 60 },
    { id: "br26_asa", name: "ASA", short: "ASA", uf: "AL", stadium: "Coaracy da Mata", color: "#1e293b", ovr: 60, style: "defensive", prestige: 59 },
    { id: "br26_alt", name: "Altos", short: "ALT", uf: "PI", stadium: "Lindolfo Monteiro", color: "#16a34a", ovr: 60, style: "balanced", prestige: 59 },
    { id: "br26_tun", name: "Tuna Luso", short: "TUN", uf: "PA", stadium: "Souza", color: "#15803d", ovr: 60, style: "offensive", prestige: 60 },
    { id: "br26_ser", name: "Sergipe", short: "SER", uf: "SE", stadium: "Batistão", color: "#dc2626", ovr: 59, style: "balanced", prestige: 59 },
    { id: "br26_rio", name: "Rio Branco-ES", short: "RBR", uf: "ES", stadium: "Kléber Andrade", color: "#0f172a", ovr: 59, style: "defensive", prestige: 59 },
    { id: "br26_novi", name: "Nova Iguaçu", short: "NIG", uf: "RJ", stadium: "Laranjão", color: "#f97316", ovr: 60, style: "offensive", prestige: 60 },
    { id: "br26_cen", name: "Central", short: "CEN", uf: "PE", stadium: "Lacerdão", color: "#1e293b", ovr: 59, style: "defensive", prestige: 59 }
  ]
};
