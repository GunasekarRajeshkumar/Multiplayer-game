export const theme = {
  primary: "#4A90E2",
  secondary: "#1C1C1E",
  accent: "#FFCC00",
  success: "#2ECC71",
  error: "#FF4E4E",
  surfaceLight: "#F4F6F8",
  surfaceDark: "#2A2A2D",
  gradientMain: "linear-gradient(135deg, #1C1C1E 0%, #2A2A2D 50%, #4A90E2 100%)",
  gradientLight: "linear-gradient(135deg, #E8EDF4 0%, #F6F9FC 100%)",
  gradientNeon: "linear-gradient(135deg, #4A90E2, #7F5AF0)",
  fonts: {
    heading: "#FFFFFF",
    body: "#DADCE1",
    muted: "rgba(255,255,255,0.6)",
  },
  gameColors: {
    pictionary: {
      canvas: "#FFFFFF",
      panel: "#F4F6F8",
      brushColors: {
        red: "#FF4B4B",
        blue: "#4A90E2",
        green: "#27AE60",
        yellow: "#F1C40F",
        purple: "#9B59B6",
        black: "#000000",
      },
      guessPanel: "#F7F9FC",
      correctHighlight: "#D4F6D4",
    },
    battleship: {
      ocean: "#0A2342",
      gridLines: "rgba(255,255,255,0.08)",
      ship: "#475569",
      hit: "#FF4E4E",
      miss: "#94A3B8",
      enemyFog: "#1E293B",
      myBoard: "#334155",
      turnIndicator: "#4A90E2",
    },
    cards: {
      table: "#064E3B",
      deepGreen: "#065F46",
      cardBorder: "#FFFFFF",
      red: "#FF4E4E",
      black: "#1C1C1E",
      chips: {
        blue: "#2D9CDB",
        red: "#EB5757",
        black: "#1C1C1E",
        gold: "#F2C94C",
      },
    },
  },
  shadows: {
    soft: "0 4px 12px rgba(0,0,0,0.25)",
    neonBlue: "0 0 10px #4A90E2",
    goldFocus: "0 0 8px #FFCC00",
  },
  borderRadius: "14px",
};

export type Theme = typeof theme;

