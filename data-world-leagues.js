// Catálogo Mundial de 12 Novas Ligas Jogáveis (completando 16 países nos 5 continentes!)
// Integrado ao PLAYABLE_LEAGUES_CATALOG e aos mapas vetoriais de data-world-maps.js

const EXTRA_WORLD_LEAGUES = {
  AR: {
    id: "AR",
    flag: "🇦🇷",
    shortLabel: "🇦🇷 ARG",
    continent: "SA",
    name: "Argentina (Liga Profesional)",
    leagueTitle: "Liga Profesional Argentina",
    cupName: "Copa Argentina",
    intlCupName: "Copa Libertadores",
    isEuropean: true,
    initialCash: 1650000,
    initialMembers: 2800,
    tvQuota: 115000,
    prizeTitle: 1100000,
    squadOvrBoost: 4,
    rivals: [
      { id: "ar_riv", name: "River Plate", short: "RIV", color: "#dc2626", ovr: 81, style: "offensive", prestige: 95 },
      { id: "ar_boc", name: "Boca Juniors", short: "BOC", color: "#1d4ed8", ovr: 80, style: "balanced", prestige: 96 },
      { id: "ar_rac", name: "Racing Club", short: "RAC", color: "#38bdf8", ovr: 79, style: "offensive", prestige: 88 },
      { id: "ar_ind", name: "Independiente", short: "IND", color: "#b91c1c", ovr: 76, style: "balanced", prestige: 89 },
      { id: "ar_est", name: "Estudiantes", short: "EST", color: "#dc2626", ovr: 77, style: "defensive", prestige: 86 },
      { id: "ar_vel", name: "Vélez Sarsfield", short: "VEL", color: "#2563eb", ovr: 77, style: "offensive", prestige: 84 },
      { id: "ar_slo", name: "San Lorenzo", short: "SLO", color: "#1e3a8a", ovr: 75, style: "defensive", prestige: 85 },
      { id: "ar_tal", name: "Talleres", short: "TAL", color: "#1d4ed8", ovr: 76, style: "offensive", prestige: 80 },
      { id: "ar_ros", name: "Rosario Central", short: "ROS", color: "#eab308", ovr: 75, style: "balanced", prestige: 81 },
      { id: "ar_new", name: "Newell's Old Boys", short: "NOB", color: "#dc2626", ovr: 74, style: "balanced", prestige: 80 },
      { id: "ar_lan", name: "Lanús", short: "LAN", color: "#7f1d1d", ovr: 74, style: "defensive", prestige: 78 }
    ]
  },

  US: {
    id: "US",
    flag: "🇺🇸",
    shortLabel: "🇺🇸 EUA",
    continent: "NA",
    name: "Estados Unidos (MLS)",
    leagueTitle: "Major League Soccer (MLS)",
    cupName: "US Open Cup",
    intlCupName: "Concacaf Champions Cup",
    isEuropean: true,
    initialCash: 2100000,
    initialMembers: 3000,
    tvQuota: 135000,
    prizeTitle: 1250000,
    squadOvrBoost: 4,
    rivals: [
      { id: "us_mia", name: "Inter Miami", short: "MIA", color: "#ec4899", ovr: 81, style: "offensive", prestige: 90 },
      { id: "us_lafc", name: "LAFC", short: "LAF", color: "#eab308", ovr: 79, style: "offensive", prestige: 85 },
      { id: "us_lag", name: "LA Galaxy", short: "LAG", color: "#1d4ed8", ovr: 78, style: "offensive", prestige: 86 },
      { id: "us_clb", name: "Columbus Crew", short: "CLB", color: "#facc15", ovr: 78, style: "balanced", prestige: 82 },
      { id: "us_cin", name: "FC Cincinnati", short: "CIN", color: "#f97316", ovr: 77, style: "balanced", prestige: 80 },
      { id: "us_sea", name: "Seattle Sounders", short: "SEA", color: "#16a34a", ovr: 77, style: "balanced", prestige: 84 },
      { id: "us_nyc", name: "New York City FC", short: "NYC", color: "#38bdf8", ovr: 76, style: "offensive", prestige: 81 },
      { id: "us_nyrb", name: "NY Red Bulls", short: "NYR", color: "#dc2626", ovr: 75, style: "defensive", prestige: 79 },
      { id: "us_atl", name: "Atlanta United", short: "ATL", color: "#991b1b", ovr: 75, style: "offensive", prestige: 82 },
      { id: "us_phi", name: "Philadelphia Union", short: "PHI", color: "#1e3a8a", ovr: 75, style: "defensive", prestige: 78 },
      { id: "us_orl", name: "Orlando City", short: "ORL", color: "#7c3aed", ovr: 74, style: "balanced", prestige: 77 }
    ]
  },

  MX: {
    id: "MX",
    flag: "🇲🇽",
    shortLabel: "🇲🇽 MEX",
    continent: "NA",
    name: "México (Liga MX)",
    leagueTitle: "Liga MX (México)",
    cupName: "Copa MX",
    intlCupName: "Concacaf Champions Cup",
    isEuropean: true,
    initialCash: 1850000,
    initialMembers: 2900,
    tvQuota: 125000,
    prizeTitle: 1180000,
    squadOvrBoost: 4,
    rivals: [
      { id: "mx_ame", name: "Club América", short: "AME", color: "#eab308", ovr: 80, style: "offensive", prestige: 92 },
      { id: "mx_mty", name: "Monterrey", short: "MTY", color: "#1e3a8a", ovr: 79, style: "balanced", prestige: 88 },
      { id: "mx_tig", name: "Tigres UANL", short: "TIG", color: "#f59e0b", ovr: 79, style: "offensive", prestige: 88 },
      { id: "mx_caz", name: "Cruz Azul", short: "CAZ", color: "#2563eb", ovr: 78, style: "balanced", prestige: 87 },
      { id: "mx_chi", name: "Chivas Guadalajara", short: "CHI", color: "#dc2626", ovr: 77, style: "offensive", prestige: 90 },
      { id: "mx_tol", name: "Toluca", short: "TOL", color: "#b91c1c", ovr: 77, style: "offensive", prestige: 84 },
      { id: "mx_pac", name: "Pachuca", short: "PAC", color: "#1d4ed8", ovr: 76, style: "balanced", prestige: 83 },
      { id: "mx_pum", name: "Pumas UNAM", short: "PUM", color: "#ca8a04", ovr: 75, style: "balanced", prestige: 85 },
      { id: "mx_leo", name: "Club León", short: "LEO", color: "#16a34a", ovr: 75, style: "offensive", prestige: 81 },
      { id: "mx_san", name: "Santos Laguna", short: "SAN", color: "#15803d", ovr: 74, style: "defensive", prestige: 79 },
      { id: "mx_atl", name: "Atlas", short: "ATS", color: "#dc2626", ovr: 73, style: "defensive", prestige: 78 }
    ]
  },

  DE: {
    id: "DE",
    flag: "🇩🇪",
    shortLabel: "🇩🇪 ALE",
    continent: "EU",
    name: "Alemanha (Bundesliga)",
    leagueTitle: "Bundesliga (Alemanha)",
    cupName: "DFB-Pokal",
    intlCupName: "UEFA Champions League",
    isEuropean: true,
    initialCash: 2250000,
    initialMembers: 3500,
    tvQuota: 148000,
    prizeTitle: 1420000,
    squadOvrBoost: 7,
    rivals: [
      { id: "de_bay", name: "Bayern de Munique", short: "BAY", color: "#dc2626", ovr: 86, style: "offensive", prestige: 98 },
      { id: "de_lev", name: "Bayer Leverkusen", short: "LEV", color: "#b91c1c", ovr: 84, style: "offensive", prestige: 91 },
      { id: "de_bvb", name: "Borussia Dortmund", short: "BVB", color: "#eab308", ovr: 83, style: "offensive", prestige: 94 },
      { id: "de_rbl", name: "RB Leipzig", short: "RBL", color: "#ef4444", ovr: 81, style: "offensive", prestige: 87 },
      { id: "de_stu", name: "VfB Stuttgart", short: "STU", color: "#dc2626", ovr: 80, style: "balanced", prestige: 84 },
      { id: "de_fra", name: "Eintracht Frankfurt", short: "SGE", color: "#1f2937", ovr: 79, style: "balanced", prestige: 85 },
      { id: "de_fre", name: "SC Freiburg", short: "SCF", color: "#991b1b", ovr: 77, style: "defensive", prestige: 80 },
      { id: "de_wol", name: "Wolfsburg", short: "WOB", color: "#16a34a", ovr: 77, style: "balanced", prestige: 81 },
      { id: "de_bmg", name: "Borussia M'gladbach", short: "BMG", color: "#15803d", ovr: 76, style: "offensive", prestige: 82 },
      { id: "de_wer", name: "Werder Bremen", short: "SVW", color: "#16a34a", ovr: 76, style: "balanced", prestige: 81 },
      { id: "de_hof", name: "Hoffenheim", short: "TSG", color: "#2563eb", ovr: 75, style: "offensive", prestige: 78 }
    ]
  },

  FR: {
    id: "FR",
    flag: "🇫🇷",
    shortLabel: "🇫🇷 FRA",
    continent: "EU",
    name: "França (Ligue 1)",
    leagueTitle: "Ligue 1 (França)",
    cupName: "Coupe de France",
    intlCupName: "UEFA Champions League",
    isEuropean: true,
    initialCash: 2100000,
    initialMembers: 3100,
    tvQuota: 138000,
    prizeTitle: 1350000,
    squadOvrBoost: 6,
    rivals: [
      { id: "fr_psg", name: "Paris Saint-Germain", short: "PSG", color: "#1e3a8a", ovr: 85, style: "offensive", prestige: 96 },
      { id: "fr_mon", name: "AS Monaco", short: "ASM", color: "#dc2626", ovr: 81, style: "offensive", prestige: 88 },
      { id: "fr_om", name: "Olympique de Marseille", short: "OM", color: "#38bdf8", ovr: 80, style: "offensive", prestige: 90 },
      { id: "fr_lil", name: "LOSC Lille", short: "LIL", color: "#b91c1c", ovr: 79, style: "balanced", prestige: 85 },
      { id: "fr_ol", name: "Olympique Lyonnais", short: "OL", color: "#2563eb", ovr: 79, style: "offensive", prestige: 88 },
      { id: "fr_nic", name: "OGC Nice", short: "NIC", color: "#dc2626", ovr: 78, style: "defensive", prestige: 82 },
      { id: "fr_len", name: "RC Lens", short: "LEN", color: "#eab308", ovr: 78, style: "balanced", prestige: 82 },
      { id: "fr_ren", name: "Stade Rennais", short: "REN", color: "#b91c1c", ovr: 77, style: "balanced", prestige: 81 },
      { id: "fr_bre", name: "Stade Brestois", short: "BRE", color: "#ef4444", ovr: 76, style: "defensive", prestige: 78 },
      { id: "fr_str", name: "RC Strasbourg", short: "STR", color: "#2563eb", ovr: 75, style: "balanced", prestige: 77 },
      { id: "fr_nan", name: "FC Nantes", short: "NAN", color: "#facc15", ovr: 74, style: "defensive", prestige: 80 }
    ]
  },

  PT: {
    id: "PT",
    flag: "🇵🇹",
    shortLabel: "🇵🇹 POR",
    continent: "EU",
    name: "Portugal (Liga Portugal)",
    leagueTitle: "Liga Portugal Betclic",
    cupName: "Taça de Portugal",
    intlCupName: "UEFA Champions League",
    isEuropean: true,
    initialCash: 1850000,
    initialMembers: 2900,
    tvQuota: 122000,
    prizeTitle: 1200000,
    squadOvrBoost: 5,
    rivals: [
      { id: "pt_ben", name: "SL Benfica", short: "SLB", color: "#dc2626", ovr: 82, style: "offensive", prestige: 93 },
      { id: "pt_spo", name: "Sporting CP", short: "SCP", color: "#16a34a", ovr: 82, style: "offensive", prestige: 91 },
      { id: "pt_por", name: "FC Porto", short: "FCP", color: "#1d4ed8", ovr: 81, style: "balanced", prestige: 93 },
      { id: "pt_bra", name: "SC Braga", short: "SCB", color: "#b91c1c", ovr: 78, style: "offensive", prestige: 84 },
      { id: "pt_vit", name: "Vitória SC", short: "VSC", color: "#334155", ovr: 76, style: "balanced", prestige: 80 },
      { id: "pt_fam", name: "FC Famalicão", short: "FAM", color: "#2563eb", ovr: 74, style: "balanced", prestige: 75 },
      { id: "pt_mor", name: "Moreirense", short: "MOR", color: "#15803d", ovr: 74, style: "defensive", prestige: 74 },
      { id: "pt_gil", name: "Gil Vicente", short: "GIL", color: "#dc2626", ovr: 73, style: "balanced", prestige: 74 },
      { id: "pt_rio", name: "Rio Ave", short: "RIO", color: "#16a34a", ovr: 73, style: "defensive", prestige: 75 },
      { id: "pt_est", name: "Estoril Praia", short: "EST", color: "#eab308", ovr: 72, style: "offensive", prestige: 74 },
      { id: "pt_boa", name: "Boavista", short: "BOA", color: "#1f2937", ovr: 72, style: "defensive", prestige: 77 }
    ]
  },

  SAU: {
    id: "SAU",
    flag: "🇸🇦",
    shortLabel: "🇸🇦 ARA",
    continent: "AS",
    name: "Arábia Saudita (Saudi Pro League)",
    leagueTitle: "Saudi Pro League",
    cupName: "King's Cup",
    intlCupName: "AFC Champions League",
    isEuropean: true,
    initialCash: 2800000,
    initialMembers: 2600,
    tvQuota: 165000,
    prizeTitle: 1600000,
    squadOvrBoost: 6,
    rivals: [
      { id: "sa_hil", name: "Al-Hilal", short: "HIL", color: "#1d4ed8", ovr: 83, style: "offensive", prestige: 93 },
      { id: "sa_nas", name: "Al-Nassr", short: "NAS", color: "#eab308", ovr: 82, style: "offensive", prestige: 92 },
      { id: "sa_itt", name: "Al-Ittihad", short: "ITT", color: "#f59e0b", ovr: 81, style: "balanced", prestige: 89 },
      { id: "sa_ahl", name: "Al-Ahli Saudi", short: "AHL", color: "#16a34a", ovr: 80, style: "offensive", prestige: 87 },
      { id: "sa_sha", name: "Al-Shabab", short: "SHA", color: "#334155", ovr: 77, style: "balanced", prestige: 82 },
      { id: "sa_ett", name: "Al-Ettifaq", short: "ETT", color: "#15803d", ovr: 76, style: "balanced", prestige: 80 },
      { id: "sa_qad", name: "Al-Qadsiah", short: "QAD", color: "#dc2626", ovr: 76, style: "offensive", prestige: 79 },
      { id: "sa_taa", name: "Al-Taawoun", short: "TAA", color: "#ca8a04", ovr: 75, style: "defensive", prestige: 78 },
      { id: "sa_fat", name: "Al-Fateh", short: "FAT", color: "#2563eb", ovr: 74, style: "balanced", prestige: 76 },
      { id: "sa_fay", name: "Al-Fayha", short: "FAY", color: "#f97316", ovr: 73, style: "defensive", prestige: 75 },
      { id: "sa_dam", name: "Damac FC", short: "DAM", color: "#b91c1c", ovr: 73, style: "defensive", prestige: 74 }
    ]
  },

  JP: {
    id: "JP",
    flag: "🇯🇵",
    shortLabel: "🇯🇵 JAP",
    continent: "AS",
    name: "Japão (J1 League)",
    leagueTitle: "Meiji Yasuda J1 League",
    cupName: "Emperor's Cup",
    intlCupName: "AFC Champions League",
    isEuropean: true,
    initialCash: 1700000,
    initialMembers: 2700,
    tvQuota: 118000,
    prizeTitle: 1120000,
    squadOvrBoost: 4,
    rivals: [
      { id: "jp_kob", name: "Vissel Kobe", short: "KOB", color: "#991b1b", ovr: 78, style: "offensive", prestige: 86 },
      { id: "jp_hir", name: "Sanfrecce Hiroshima", short: "HIR", color: "#7c3aed", ovr: 77, style: "balanced", prestige: 83 },
      { id: "jp_mar", name: "Yokohama F. Marinos", short: "YFM", color: "#1d4ed8", ovr: 77, style: "offensive", prestige: 86 },
      { id: "jp_kaw", name: "Kawasaki Frontale", short: "KAW", color: "#0284c7", ovr: 77, style: "offensive", prestige: 85 },
      { id: "jp_ura", name: "Urawa Red Diamonds", short: "URA", color: "#dc2626", ovr: 76, style: "balanced", prestige: 87 },
      { id: "jp_kas", name: "Kashima Antlers", short: "KAS", color: "#b91c1c", ovr: 76, style: "balanced", prestige: 86 },
      { id: "jp_gam", name: "Gamba Osaka", short: "GAM", color: "#1e3a8a", ovr: 75, style: "balanced", prestige: 82 },
      { id: "jp_cer", name: "Cerezo Osaka", short: "CER", color: "#ec4899", ovr: 75, style: "offensive", prestige: 80 },
      { id: "jp_tok", name: "FC Tokyo", short: "FCT", color: "#2563eb", ovr: 74, style: "balanced", prestige: 81 },
      { id: "jp_nag", name: "Nagoya Grampus", short: "NAG", color: "#ea580c", ovr: 74, style: "defensive", prestige: 80 },
      { id: "jp_fuk", name: "Avispa Fukuoka", short: "FUK", color: "#1e40af", ovr: 73, style: "defensive", prestige: 76 }
    ]
  },

  CN: {
    id: "CN",
    flag: "🇨🇳",
    shortLabel: "🇨🇳 CHN",
    continent: "AS",
    name: "China (Super League)",
    leagueTitle: "Chinese Super League",
    cupName: "CFA Cup",
    intlCupName: "AFC Champions League",
    isEuropean: true,
    initialCash: 1750000,
    initialMembers: 2500,
    tvQuota: 115000,
    prizeTitle: 1100000,
    squadOvrBoost: 3,
    rivals: [
      { id: "cn_shp", name: "Shanghai Port", short: "SHP", color: "#dc2626", ovr: 77, style: "offensive", prestige: 85 },
      { id: "cn_shs", name: "Shanghai Shenhua", short: "SHS", color: "#1d4ed8", ovr: 76, style: "balanced", prestige: 84 },
      { id: "cn_sha", name: "Shandong Taishan", short: "SDT", color: "#f97316", ovr: 76, style: "balanced", prestige: 84 },
      { id: "cn_bjg", name: "Beijing Guoan", short: "BJG", color: "#16a34a", ovr: 75, style: "offensive", prestige: 83 },
      { id: "cn_che", name: "Chengdu Rongcheng", short: "CDR", color: "#b91c1c", ovr: 75, style: "offensive", prestige: 79 },
      { id: "cn_zhe", name: "Zhejiang FC", short: "ZHE", color: "#15803d", ovr: 74, style: "balanced", prestige: 77 },
      { id: "cn_tia", name: "Tianjin Jinmen Tiger", short: "TJT", color: "#2563eb", ovr: 73, style: "defensive", prestige: 76 },
      { id: "cn_wuh", name: "Wuhan Three Towns", short: "WTT", color: "#1e40af", ovr: 73, style: "balanced", prestige: 78 },
      { id: "cn_hen", name: "Henan FC", short: "HEN", color: "#dc2626", ovr: 72, style: "defensive", prestige: 75 },
      { id: "cn_cha", name: "Changchun Yatai", short: "CCY", color: "#991b1b", ovr: 72, style: "defensive", prestige: 74 },
      { id: "cn_qin", name: "Qingdao Hainiu", short: "QDH", color: "#ea580c", ovr: 71, style: "balanced", prestige: 73 }
    ]
  },

  EG: {
    id: "EG",
    flag: "🇪🇬",
    shortLabel: "🇪🇬 EGI",
    continent: "AF",
    name: "Egito (Premier League)",
    leagueTitle: "Egyptian Premier League",
    cupName: "Egypt Cup",
    intlCupName: "CAF Champions League",
    isEuropean: true,
    initialCash: 1500000,
    initialMembers: 2600,
    tvQuota: 105000,
    prizeTitle: 1000000,
    squadOvrBoost: 3,
    rivals: [
      { id: "eg_ahl", name: "Al Ahly SC", short: "AHL", color: "#dc2626", ovr: 79, style: "offensive", prestige: 93 },
      { id: "eg_pyr", name: "Pyramids FC", short: "PYR", color: "#1d4ed8", ovr: 77, style: "offensive", prestige: 83 },
      { id: "eg_zam", name: "Zamalek SC", short: "ZAM", color: "#b91c1c", ovr: 77, style: "balanced", prestige: 90 },
      { id: "eg_mas", name: "Al Masry", short: "MAS", color: "#16a34a", ovr: 74, style: "balanced", prestige: 79 },
      { id: "eg_fut", name: "Modern Sport FC", short: "MOD", color: "#dc2626", ovr: 74, style: "defensive", prestige: 77 },
      { id: "eg_cer", name: "Ceramica Cleopatra", short: "CER", color: "#ca8a04", ovr: 73, style: "balanced", prestige: 76 },
      { id: "eg_smo", name: "Smouha SC", short: "SMO", color: "#2563eb", ovr: 73, style: "defensive", prestige: 76 },
      { id: "eg_enp", name: "ENPPI SC", short: "ENP", color: "#1e3a8a", ovr: 72, style: "defensive", prestige: 75 },
      { id: "eg_itt", name: "Al Ittihad Alexandria", short: "ITT", color: "#15803d", ovr: 72, style: "balanced", prestige: 77 },
      { id: "eg_ism", name: "Ismaily SC", short: "ISM", color: "#eab308", ovr: 72, style: "offensive", prestige: 80 },
      { id: "eg_zed", name: "ZED FC", short: "ZED", color: "#16a34a", ovr: 71, style: "balanced", prestige: 74 }
    ]
  },

  MA: {
    id: "MA",
    flag: "🇲🇦",
    shortLabel: "🇲🇦 MAR",
    continent: "AF",
    name: "Marrocos (Botola Pro)",
    leagueTitle: "Botola Pro Inwi (Marrocos)",
    cupName: "Taça do Trono",
    intlCupName: "CAF Champions League",
    isEuropean: true,
    initialCash: 1450000,
    initialMembers: 2500,
    tvQuota: 102000,
    prizeTitle: 980000,
    squadOvrBoost: 3,
    rivals: [
      { id: "ma_wyd", name: "Wydad Casablanca", short: "WAC", color: "#dc2626", ovr: 78, style: "offensive", prestige: 89 },
      { id: "ma_raj", name: "Raja Casablanca", short: "RCA", color: "#16a34a", ovr: 78, style: "offensive", prestige: 90 },
      { id: "ma_far", name: "AS FAR Rabat", short: "FAR", color: "#15803d", ovr: 77, style: "balanced", prestige: 86 },
      { id: "ma_ber", name: "RS Berkane", short: "RSB", color: "#f97316", ovr: 76, style: "defensive", prestige: 83 },
      { id: "ma_fus", name: "FUS Rabat", short: "FUS", color: "#b91c1c", ovr: 74, style: "balanced", prestige: 79 },
      { id: "ma_mas", name: "MAS Fès", short: "MAS", color: "#eab308", ovr: 73, style: "balanced", prestige: 78 },
      { id: "ma_tan", name: "Ittihad Tanger", short: "IRT", color: "#2563eb", ovr: 73, style: "defensive", prestige: 77 },
      { id: "ma_aga", name: "Hassania Agadir", short: "HUS", color: "#dc2626", ovr: 72, style: "balanced", prestige: 76 },
      { id: "ma_saf", name: "Olympic Safi", short: "OCS", color: "#1d4ed8", ovr: 72, style: "defensive", prestige: 75 },
      { id: "ma_tet", name: "Moghreb Tétouan", short: "MAT", color: "#ef4444", ovr: 71, style: "balanced", prestige: 76 },
      { id: "ma_tou", name: "Union Touarga", short: "UTS", color: "#ca8a04", ovr: 71, style: "offensive", prestige: 74 }
    ]
  },

  ZA: {
    id: "ZA",
    flag: "🇿🇦",
    shortLabel: "🇿🇦 AFS",
    continent: "AF",
    name: "África do Sul (Premiership)",
    leagueTitle: "Betway Premiership (África do Sul)",
    cupName: "Nedbank Cup",
    intlCupName: "CAF Champions League",
    isEuropean: true,
    initialCash: 1500000,
    initialMembers: 2550,
    tvQuota: 105000,
    prizeTitle: 1000000,
    squadOvrBoost: 3,
    rivals: [
      { id: "za_sun", name: "Mamelodi Sundowns", short: "SUN", color: "#eab308", ovr: 78, style: "offensive", prestige: 89 },
      { id: "za_pir", name: "Orlando Pirates", short: "PIR", color: "#1f2937", ovr: 77, style: "offensive", prestige: 88 },
      { id: "za_kai", name: "Kaizer Chiefs", short: "KAI", color: "#f59e0b", ovr: 76, style: "balanced", prestige: 89 },
      { id: "za_ste", name: "Stellenbosch FC", short: "STE", color: "#7f1d1d", ovr: 75, style: "balanced", prestige: 79 },
      { id: "za_sup", name: "SuperSport United", short: "SSU", color: "#2563eb", ovr: 74, style: "defensive", prestige: 80 },
      { id: "za_ctc", name: "Cape Town City", short: "CTC", color: "#0284c7", ovr: 74, style: "offensive", prestige: 78 },
      { id: "za_sek", name: "Sekhukhune United", short: "SEK", color: "#dc2626", ovr: 73, style: "defensive", prestige: 76 },
      { id: "za_ama", name: "AmaZulu FC", short: "AMA", color: "#16a34a", ovr: 73, style: "balanced", prestige: 77 },
      { id: "za_tsg", name: "TS Galaxy", short: "TSG", color: "#b91c1c", ovr: 72, style: "defensive", prestige: 75 },
      { id: "za_arr", name: "Golden Arrows", short: "ARR", color: "#15803d", ovr: 72, style: "balanced", prestige: 75 },
      { id: "za_pol", name: "Polokwane City", short: "POL", color: "#f97316", ovr: 71, style: "defensive", prestige: 74 }
    ]
  }
};

if (typeof PLAYABLE_LEAGUES_CATALOG !== "undefined") {
  Object.assign(PLAYABLE_LEAGUES_CATALOG, EXTRA_WORLD_LEAGUES);
}

// Clubes reais extras para completar 18 clubes (34 rodadas) no modo "Ligas Completas do Mundo (2026)"
const EXTRA_FULL_LEAGUE_CLUBS = {
  ES: [
    { id: "es_sev", name: "Sevilla FC", short: "SEV", color: "#dc2626", ovr: 76, style: "balanced", prestige: 84 },
    { id: "es_val", name: "Valencia CF", short: "VAL", color: "#f97316", ovr: 76, style: "balanced", prestige: 84 },
    { id: "es_gir", name: "Girona FC", short: "GIR", color: "#ef4444", ovr: 78, style: "offensive", prestige: 79 },
    { id: "es_cel", name: "Celta de Vigo", short: "CEL", color: "#38bdf8", ovr: 75, style: "offensive", prestige: 78 },
    { id: "es_osa", name: "CA Osasuna", short: "OSA", color: "#b91c1c", ovr: 74, style: "defensive", prestige: 76 },
    { id: "es_mal", name: "RCD Mallorca", short: "MLL", color: "#dc2626", ovr: 74, style: "defensive", prestige: 75 },
    { id: "es_get", name: "Getafe CF", short: "GET", color: "#2563eb", ovr: 73, style: "defensive", prestige: 75 },
    { id: "es_ray", name: "Rayo Vallecano", short: "RAY", color: "#ef4444", ovr: 73, style: "offensive", prestige: 75 },
    { id: "es_esp", name: "RCD Espanyol", short: "ESP", color: "#3b82f6", ovr: 72, style: "balanced", prestige: 77 },
    { id: "es_ala", name: "Deportivo Alavés", short: "ALA", color: "#1d4ed8", ovr: 72, style: "defensive", prestige: 74 }
  ],
  EN: [
    { id: "en_avl", name: "Aston Villa", short: "AVL", color: "#7f1d1d", ovr: 81, style: "offensive", prestige: 86 },
    { id: "en_new", name: "Newcastle United", short: "NEW", color: "#1f2937", ovr: 80, style: "balanced", prestige: 85 },
    { id: "en_bha", name: "Brighton & Hove", short: "BHA", color: "#2563eb", ovr: 78, style: "offensive", prestige: 80 },
    { id: "en_whu", name: "West Ham United", short: "WHU", color: "#7f1d1d", ovr: 77, style: "balanced", prestige: 82 },
    { id: "en_ful", name: "Fulham FC", short: "FUL", color: "#334155", ovr: 76, style: "balanced", prestige: 78 },
    { id: "en_cry", name: "Crystal Palace", short: "CRY", color: "#1d4ed8", ovr: 76, style: "defensive", prestige: 78 },
    { id: "en_bre", name: "Brentford FC", short: "BRE", color: "#dc2626", ovr: 75, style: "offensive", prestige: 76 },
    { id: "en_nfo", name: "Nottingham Forest", short: "NFO", color: "#b91c1c", ovr: 75, style: "defensive", prestige: 80 },
    { id: "en_eve", name: "Everton FC", short: "EVE", color: "#1e40af", ovr: 74, style: "defensive", prestige: 82 },
    { id: "en_wol", name: "Wolverhampton", short: "WOL", color: "#eab308", ovr: 74, style: "balanced", prestige: 77 }
  ],
  IT: [
    { id: "it_ata", name: "Atalanta BC", short: "ATA", color: "#1d4ed8", ovr: 82, style: "offensive", prestige: 86 },
    { id: "it_fio", name: "ACF Fiorentina", short: "FIO", color: "#7c3aed", ovr: 78, style: "offensive", prestige: 83 },
    { id: "it_bol", name: "Bologna FC", short: "BOL", color: "#991b1b", ovr: 78, style: "balanced", prestige: 81 },
    { id: "it_tor", name: "Torino FC", short: "TOR", color: "#7f1d1d", ovr: 75, style: "defensive", prestige: 80 },
    { id: "it_udi", name: "Udinese Calcio", short: "UDI", color: "#334155", ovr: 74, style: "defensive", prestige: 77 },
    { id: "it_gen", name: "Genoa CFC", short: "GEN", color: "#b91c1c", ovr: 74, style: "balanced", prestige: 78 },
    { id: "it_cag", name: "Cagliari Calcio", short: "CAG", color: "#991b1b", ovr: 73, style: "defensive", prestige: 76 },
    { id: "it_par", name: "Parma Calcio", short: "PAR", color: "#eab308", ovr: 73, style: "offensive", prestige: 78 },
    { id: "it_ver", name: "Hellas Verona", short: "VER", color: "#ca8a04", ovr: 72, style: "defensive", prestige: 75 },
    { id: "it_lec", name: "US Lecce", short: "LEC", color: "#dc2626", ovr: 72, style: "defensive", prestige: 74 }
  ],
  AR: [
    { id: "ar_arg", name: "Argentinos Juniors", short: "ARG", color: "#dc2626", ovr: 74, style: "offensive", prestige: 79 },
    { id: "ar_hur", name: "Huracán", short: "HUR", color: "#ef4444", ovr: 74, style: "balanced", prestige: 78 },
    { id: "ar_def", name: "Defensa y Justicia", short: "DYJ", color: "#16a34a", ovr: 73, style: "offensive", prestige: 76 },
    { id: "ar_bel", name: "Belgrano", short: "BEL", color: "#38bdf8", ovr: 73, style: "defensive", prestige: 76 },
    { id: "ar_god", name: "Godoy Cruz", short: "GOD", color: "#2563eb", ovr: 73, style: "balanced", prestige: 75 },
    { id: "ar_uni", name: "Unión Santa Fe", short: "UNI", color: "#dc2626", ovr: 72, style: "defensive", prestige: 74 }
  ],
  US: [
    { id: "us_aus", name: "Austin FC", short: "AUS", color: "#16a34a", ovr: 74, style: "balanced", prestige: 76 },
    { id: "us_por", name: "Portland Timbers", short: "POR", color: "#15803d", ovr: 74, style: "offensive", prestige: 78 },
    { id: "us_hou", name: "Houston Dynamo", short: "HOU", color: "#f97316", ovr: 74, style: "balanced", prestige: 77 },
    { id: "us_min", name: "Minnesota United", short: "MIN", color: "#64748b", ovr: 73, style: "defensive", prestige: 75 },
    { id: "us_dal", name: "FC Dallas", short: "DAL", color: "#dc2626", ovr: 73, style: "offensive", prestige: 76 },
    { id: "us_skc", name: "Sporting Kansas City", short: "SKC", color: "#38bdf8", ovr: 73, style: "balanced", prestige: 77 }
  ],
  MX: [
    { id: "mx_tij", name: "Club Tijuana", short: "TIJ", color: "#dc2626", ovr: 73, style: "offensive", prestige: 76 },
    { id: "mx_nec", name: "Necaxa", short: "NEC", color: "#ef4444", ovr: 73, style: "balanced", prestige: 76 },
    { id: "mx_pue", name: "Club Puebla", short: "PUE", color: "#2563eb", ovr: 72, style: "defensive", prestige: 74 },
    { id: "mx_asl", name: "Atlético San Luis", short: "ASL", color: "#b91c1c", ovr: 73, style: "balanced", prestige: 74 },
    { id: "mx_que", name: "Querétaro FC", short: "QUE", color: "#1e3a8a", ovr: 71, style: "defensive", prestige: 73 },
    { id: "mx_jua", name: "FC Juárez", short: "JUA", color: "#16a34a", ovr: 71, style: "defensive", prestige: 72 }
  ],
  DE: [
    { id: "de_uni", name: "Union Berlin", short: "FCU", color: "#dc2626", ovr: 75, style: "defensive", prestige: 79 },
    { id: "de_mai", name: "Mainz 05", short: "M05", color: "#b91c1c", ovr: 75, style: "balanced", prestige: 78 },
    { id: "de_aug", name: "FC Augsburg", short: "FCA", color: "#16a34a", ovr: 74, style: "defensive", prestige: 76 },
    { id: "de_hei", name: "1. FC Heidenheim", short: "HDH", color: "#1d4ed8", ovr: 74, style: "defensive", prestige: 75 },
    { id: "de_stp", name: "FC St. Pauli", short: "STP", color: "#78350f", ovr: 73, style: "balanced", prestige: 77 },
    { id: "de_boc", name: "VfL Bochum", short: "BOC", color: "#2563eb", ovr: 72, style: "defensive", prestige: 75 }
  ],
  FR: [
    { id: "fr_rei", name: "Stade de Reims", short: "SDR", color: "#dc2626", ovr: 75, style: "balanced", prestige: 78 },
    { id: "fr_tou", name: "Toulouse FC", short: "TFC", color: "#7c3aed", ovr: 75, style: "balanced", prestige: 77 },
    { id: "fr_aux", name: "AJ Auxerre", short: "AJA", color: "#2563eb", ovr: 73, style: "defensive", prestige: 76 },
    { id: "fr_monp", name: "Montpellier HSC", short: "MHS", color: "#ea580c", ovr: 73, style: "balanced", prestige: 77 },
    { id: "fr_ste", name: "AS Saint-Étienne", short: "ASS", color: "#16a34a", ovr: 73, style: "balanced", prestige: 82 },
    { id: "fr_hav", name: "Le Havre AC", short: "HAC", color: "#38bdf8", ovr: 72, style: "defensive", prestige: 74 }
  ],
  PT: [
    { id: "pt_cas", name: "Casa Pia AC", short: "CAS", color: "#1f2937", ovr: 72, style: "defensive", prestige: 73 },
    { id: "pt_aro", name: "FC Arouca", short: "ARO", color: "#eab308", ovr: 72, style: "balanced", prestige: 73 },
    { id: "pt_scl", name: "CD Santa Clara", short: "SCL", color: "#dc2626", ovr: 73, style: "balanced", prestige: 74 },
    { id: "pt_far", name: "SC Farense", short: "FAR", color: "#334155", ovr: 71, style: "defensive", prestige: 73 },
    { id: "pt_nac", name: "CD Nacional", short: "NAC", color: "#1f2937", ovr: 71, style: "balanced", prestige: 74 },
    { id: "pt_estA", name: "Estrela Amadora", short: "EST", color: "#b91c1c", ovr: 71, style: "defensive", prestige: 72 }
  ],
  SAU: [
    { id: "sa_rae", name: "Al-Raed", short: "RAE", color: "#dc2626", ovr: 72, style: "defensive", prestige: 74 },
    { id: "sa_kha", name: "Al-Khaleej", short: "KHA", color: "#eab308", ovr: 72, style: "balanced", prestige: 73 },
    { id: "sa_weh", name: "Al-Wehda", short: "WEH", color: "#b91c1c", ovr: 72, style: "defensive", prestige: 74 },
    { id: "sa_riy", name: "Al-Riyadh", short: "RIY", color: "#dc2626", ovr: 71, style: "defensive", prestige: 73 },
    { id: "sa_okh", name: "Al-Okhdood", short: "OKH", color: "#1d4ed8", ovr: 71, style: "defensive", prestige: 72 },
    { id: "sa_oro", name: "Al-Orobah", short: "ORO", color: "#16a34a", ovr: 71, style: "balanced", prestige: 72 }
  ],
  JP: [
    { id: "jp_mac", name: "Machida Zelvia", short: "MAC", color: "#2563eb", ovr: 75, style: "defensive", prestige: 76 },
    { id: "jp_ver", name: "Tokyo Verdy", short: "VER", color: "#16a34a", ovr: 74, style: "balanced", prestige: 78 },
    { id: "jp_kyo", name: "Kyoto Sanga", short: "KYO", color: "#7c3aed", ovr: 73, style: "balanced", prestige: 75 },
    { id: "jp_sho", name: "Shonan Bellmare", short: "SHO", color: "#22c55e", ovr: 72, style: "offensive", prestige: 74 },
    { id: "jp_rey", name: "Kashiwa Reysol", short: "REY", color: "#eab308", ovr: 73, style: "balanced", prestige: 77 },
    { id: "jp_alb", name: "Albirex Niigata", short: "ALB", color: "#f97316", ovr: 72, style: "offensive", prestige: 74 }
  ],
  CN: [
    { id: "cn_szp", name: "Shenzhen Peng City", short: "SZP", color: "#0284c7", ovr: 71, style: "balanced", prestige: 73 },
    { id: "cn_mei", name: "Meizhou Hakka", short: "MEI", color: "#dc2626", ovr: 71, style: "defensive", prestige: 72 },
    { id: "cn_qwc", name: "Qingdao West Coast", short: "QWC", color: "#1d4ed8", ovr: 71, style: "balanced", prestige: 72 },
    { id: "cn_can", name: "Cangzhou Lions", short: "CAN", color: "#2563eb", ovr: 70, style: "defensive", prestige: 72 },
    { id: "cn_nan", name: "Nantong Zhiyun", short: "NAN", color: "#1e40af", ovr: 70, style: "defensive", prestige: 71 },
    { id: "cn_dal", name: "Dalian Yingbo", short: "DAL", color: "#38bdf8", ovr: 71, style: "balanced", prestige: 73 }
  ],
  EG: [
    { id: "eg_pha", name: "Pharco FC", short: "PHA", color: "#f97316", ovr: 71, style: "defensive", prestige: 73 },
    { id: "eg_gou", name: "El Gouna FC", short: "GOU", color: "#38bdf8", ovr: 71, style: "balanced", prestige: 73 },
    { id: "eg_tal", name: "Tala'ea El Gaish", short: "TAL", color: "#dc2626", ovr: 71, style: "defensive", prestige: 74 },
    { id: "eg_nbe", name: "National Bank SC", short: "NBE", color: "#15803d", ovr: 71, style: "balanced", prestige: 73 },
    { id: "eg_pet", name: "Petrojet SC", short: "PET", color: "#2563eb", ovr: 70, style: "defensive", prestige: 73 },
    { id: "eg_har", name: "Haras El Hodoud", short: "HAR", color: "#b91c1c", ovr: 70, style: "defensive", prestige: 72 }
  ],
  MA: [
    { id: "ma_dif", name: "Difaâ El Jadida", short: "DHJ", color: "#16a34a", ovr: 71, style: "balanced", prestige: 74 },
    { id: "ma_sou", name: "JS Soualem", short: "JSS", color: "#eab308", ovr: 70, style: "defensive", prestige: 72 },
    { id: "ma_moh", name: "Chabab Mohammédia", short: "SCC", color: "#dc2626", ovr: 70, style: "balanced", prestige: 73 },
    { id: "ma_zem", name: "RCA Zemamra", short: "RCA", color: "#2563eb", ovr: 70, style: "defensive", prestige: 72 },
    { id: "ma_mek", name: "COD Meknès", short: "COD", color: "#b91c1c", ovr: 70, style: "balanced", prestige: 73 },
    { id: "ma_mag", name: "Moghreb Fès", short: "MAF", color: "#ca8a04", ovr: 71, style: "balanced", prestige: 74 }
  ],
  ZA: [
    { id: "za_chi", name: "Chippa United", short: "CHI", color: "#1d4ed8", ovr: 71, style: "defensive", prestige: 73 },
    { id: "za_roy", name: "Royal AM", short: "RAM", color: "#eab308", ovr: 71, style: "balanced", prestige: 74 },
    { id: "za_ric", name: "Richards Bay FC", short: "RIC", color: "#0284c7", ovr: 70, style: "defensive", prestige: 72 },
    { id: "za_mar", name: "Marumo Gallants", short: "MAR", color: "#16a34a", ovr: 70, style: "balanced", prestige: 73 },
    { id: "za_mag", name: "Magesi FC", short: "MAG", color: "#2563eb", ovr: 70, style: "defensive", prestige: 72 },
    { id: "za_cap", name: "Cape Town Spurs", short: "CTS", color: "#dc2626", ovr: 70, style: "offensive", prestige: 73 }
  ]
};

function getFullLeagueRivals(countryCode) {
  const base = (typeof PLAYABLE_LEAGUES_CATALOG !== "undefined" && PLAYABLE_LEAGUES_CATALOG[countryCode] && PLAYABLE_LEAGUES_CATALOG[countryCode].rivals)
    ? PLAYABLE_LEAGUES_CATALOG[countryCode].rivals
    : [];
  const extra = EXTRA_FULL_LEAGUE_CLUBS[countryCode] || [];
  return [...base, ...extra].slice(0, 17); // 17 rivais + clube do jogador = 18 clubes (34 rodadas)
}

