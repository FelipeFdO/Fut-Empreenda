// Motor Visual 2D da Partida (Fase 3): 22 jogadores em campo (11x11), bola passando entre eles e eventos ao vivo!

const PITCH_2D_FORMATIONS = {
  "4-4-2": [
    [6, 50],
    [18, 16], [18, 38], [18, 62], [18, 84],
    [32, 18], [32, 40], [32, 60], [32, 82],
    [44, 36], [44, 64]
  ],
  "4-3-3": [
    [6, 50],
    [18, 15], [18, 38], [18, 62], [18, 85],
    [31, 26], [31, 50], [31, 74],
    [44, 20], [45, 50], [44, 80]
  ],
  "3-5-2": [
    [6, 50],
    [18, 24], [18, 50], [18, 76],
    [31, 12], [31, 32], [31, 50], [31, 68], [31, 88],
    [44, 36], [44, 64]
  ],
  "4-5-1": [
    [6, 50],
    [18, 16], [18, 38], [18, 62], [18, 84],
    [32, 14], [32, 32], [32, 50], [32, 68], [32, 86],
    [45, 50]
  ],
  "3-4-3": [
    [6, 50],
    [18, 24], [18, 50], [18, 76],
    [31, 18], [31, 40], [31, 60], [31, 82],
    [44, 20], [45, 50], [44, 80]
  ]
};

function getFormationCoords(formId, isRightSide = false) {
  const base = PITCH_2D_FORMATIONS[formId] || PITCH_2D_FORMATIONS["4-4-2"];
  return base.map(([x, y]) => ({
    x: isRightSide ? (100 - x) : x,
    y: isRightSide ? (100 - y) : y
  }));
}

function renderLivePitch22Players(pitchEl, homeClub, awayClub, homeForm = "4-4-2", awayForm = "4-4-2") {
  if (!pitchEl) return { homeDots: [], awayDots: [] };
  pitchEl.querySelectorAll(".live-player-dot").forEach(el => el.remove());

  const homeColor = (homeClub && homeClub.crest && homeClub.crest.primary) || (homeClub && homeClub.color) || "#10b981";
  const awayColor = (awayClub && awayClub.crest && awayClub.crest.primary) || (awayClub && awayClub.color) || "#ef4444";

  const homeCoords = getFormationCoords(homeForm, false);
  const awayCoords = getFormationCoords(awayForm, true);

  const makeDots = (coords, color, side) => coords.map((pt, idx) => {
    const dot = document.createElement("div");
    dot.className = `live-player-dot ${side} ${idx === 0 ? "gk" : ""}`;
    dot.style.left = `${pt.x}%`;
    dot.style.top = `${pt.y}%`;
    dot.style.background = idx === 0 ? "#facc15" : color;
    dot.dataset.baseX = pt.x;
    dot.dataset.baseY = pt.y;
    pitchEl.appendChild(dot);
    return dot;
  });

  return {
    homeDots: makeDots(homeCoords, homeColor, "home"),
    awayDots: makeDots(awayCoords, awayColor, "away")
  };
}

function animateLivePitchStep(dotsObj, ballEl, possessionTeam = "home", isGoal = false) {
  if (!dotsObj || !ballEl) return;
  const { homeDots, awayDots } = dotsObj;
  const shift = possessionTeam === "home" ? 7 : -7;

  const moveGroup = (dots, dirMult) => {
    dots.forEach((dot, idx) => {
      const bx = Number(dot.dataset.baseX);
      const by = Number(dot.dataset.baseY);
      if (idx === 0) return; // goleiro fica perto do gol
      const jitterX = (Math.random() - 0.5) * 4;
      const jitterY = (Math.random() - 0.5) * 6;
      const nx = Math.max(10, Math.min(90, bx + shift * dirMult + jitterX));
      const ny = Math.max(10, Math.min(90, by + jitterY));
      dot.style.left = `${nx.toFixed(1)}%`;
      dot.style.top = `${ny.toFixed(1)}%`;
    });
  };

  moveGroup(homeDots, 1);
  moveGroup(awayDots, 1);

  if (isGoal) {
    ballEl.style.left = possessionTeam === "home" ? "95%" : "5%";
    ballEl.style.top = `${42 + Math.random() * 16}%`;
    return;
  }

  // Bola vai diretamente para um jogador do time com a posse!
  const activeDots = possessionTeam === "home" ? homeDots : awayDots;
  if (activeDots.length > 1) {
    const targetDot = activeDots[1 + Math.floor(Math.random() * (activeDots.length - 1))];
    ballEl.style.left = targetDot.style.left;
    ballEl.style.top = targetDot.style.top;
  }
}

// Eventos dinâmicos no meio da partida
const MID_MATCH_RANDOM_EVENTS = [
  { min: 24, text: "🌧️ Chuva forte começa a cair! O gramado fica rápido e perigoso nas finalizações." },
  { min: 33, text: "🧤 DEFESA MILAGROSA! O goleiro voa no ângulo e evita um gol certo!" },
  { min: 52, text: "🟨 Cartão amarelo por entrada dura no meio-campo! O clima esquenta." },
  { min: 68, text: "⚡ Contra-ataque fulminante pela ponta! A torcida levanta das arquibancadas!" },
  { min: 79, text: "🎯 Bola na trave! Por centímetros não saiu mais um gol no jogo!" }
];
