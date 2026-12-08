/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#F8FAFC",
          2: "#F1F5F9",
          3: "#E2E8F0",
        },
        ink: {
          DEFAULT: "#0F172A",
          2: "#334155",
          3: "#64748B",
          4: "#94A3B8",
        },
        forest: {
          DEFAULT: "#123163",
          2: "#1B458B",
          3: "#2563EB",
          4: "#60A5FA",
        },
        royal: {
          950: "#0A1B38",
          900: "#0D2349",
          800: "#123163",
          700: "#1B458B",
          600: "#2563EB",
          500: "#3B82F6",
          100: "#EEF4FF",
          50: "#F8FAFC",
        },
        saffron: {
          DEFAULT: "#C2410C",
          2: "#9A3412",
          3: "#EA580C",
          gold: "#D97706",
        },
        terra: {
          DEFAULT: "#C2410C",
          2: "#9A3412",
          3: "#EA580C",
        },
        mustard: {
          DEFAULT: "#D97706",
          2: "#B45309",
        },
        clay: "#64748B",
        sky: "#0284C7",
        plum: "#4F46E5",
        success: "#0D9488",
        warning: "#D97706",
        danger: "#DC2626",
        info: "#2563EB",
        line: {
          DEFAULT: "#E2E8F0",
          2: "#CBD5E1",
          3: "#94A3B8",
        },
      },
      fontFamily: {
        body: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ['"DM Sans"', "Inter", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
        devanagari: ['"Noto Sans Devanagari"', "system-ui", "sans-serif"],
        tamil: ['"Noto Sans Tamil"', "system-ui", "sans-serif"],
        bengali: ['"Noto Sans Bengali"', "system-ui", "sans-serif"],
        telugu: ['"Noto Sans Telugu"', "system-ui", "sans-serif"],
        kannada: ['"Noto Sans Kannada"', "system-ui", "sans-serif"],
        gurmukhi: ['"Noto Sans Gurmukhi"', "system-ui", "sans-serif"],
        gujarati: ['"Noto Sans Gujarati"', "system-ui", "sans-serif"],
      },
      borderRadius: {
        xs: "6px",
        sm: "10px",
        DEFAULT: "14px",
        md: "18px",
        lg: "24px",
        xl: "32px",
        pill: "999px",
      },
      boxShadow: {
        xs: "0 1px 2px rgba(22, 19, 15, .04)",
        sm: "0 2px 10px rgba(22, 19, 15, .05), 0 1px 2px rgba(22, 19, 15, .04)",
        DEFAULT:
          "0 10px 30px -10px rgba(22, 19, 15, .14), 0 2px 6px rgba(22, 19, 15, .04)",
        md: "0 10px 30px -10px rgba(22, 19, 15, .14), 0 2px 6px rgba(22, 19, 15, .04)",
        lg: "0 28px 60px -18px rgba(22, 19, 15, .2), 0 6px 16px rgba(22, 19, 15, .05)",
        xl: "0 48px 96px -28px rgba(22, 19, 15, .28)",
      },
      transitionTimingFunction: {
        DEFAULT: "cubic-bezier(.16, 1, .3, 1)",
        ease2: "cubic-bezier(.4, 0, .2, 1)",
      },
      maxWidth: {
        app: "1280px",
        narrow: "960px",
      },
      height: {
        nav: "68px",
      },
      keyframes: {
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "ring-pulse": {
          "0%": { transform: "scale(0.9)", opacity: "0.6" },
          "100%": { transform: "scale(1.6)", opacity: "0" },
        },
        "bounce-dot": {
          "0%, 60%, 100%": { transform: "translateY(0)", opacity: "0.4" },
          "30%": { transform: "translateY(-4px)", opacity: "1" },
        },
        "wave-bar": {
          "0%, 100%": { transform: "scaleY(0.4)" },
          "50%": { transform: "scaleY(1)" },
        },
      },
      animation: {
        "slide-up": "slide-up .3s var(--ease) both",
        "ring-pulse": "ring-pulse 1.8s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "bounce-dot": "bounce-dot 1.4s ease-in-out infinite",
        "wave-bar": "wave-bar 1s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
