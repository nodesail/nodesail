import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      scale: {
        '130': '1.3',
      },
      colors: {
        'bg-base': 'var(--bg-color)',
        'text-base': 'var(--text-color)',
        'primary': 'var(--primary)',
        'primary-light': 'var(--primary-light)',
        'primary-dark': 'var(--primary-dark)',
        'secondary': 'var(--secondary)',
        'accent': 'var(--accent)',
        'ship-red': 'var(--ship-red)',
        'container-orange': 'var(--container-orange)',
        'sea-teal': 'var(--sea-teal)',
        'cloud-white': 'var(--cloud-white)',
        'deep-sea': 'var(--deep-sea)',
      },
      animation: {
        "wave": "wave 2s ease-in-out infinite",
        "ship-sail": "ship-sail 15s linear infinite",
        "float": "float 6s ease-in-out infinite",
        "pulse-subtle": "pulse-subtle 4s ease-in-out infinite",
        "scale-pulse": "scale-pulse 600ms ease-in-out 1",
        "spin-slow": "spin 2.5s linear infinite",
        "loading-bar": "loading-bar 1.5s ease-in-out infinite",
        "pulse-zoom": "pulse-zoom 0.4s ease-in-out 1",
      },
      keyframes: {
        wave: {
          "0%": { transform: "translateX(-100%)" },
          "50%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(100%)" },
        },
        "ship-sail": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100vw)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-5px) rotate(1deg)" },
        },
        "pulse-subtle": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.7" },
        },
        "scale-pulse": {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.3)" },
          "100%": { transform: "scale(1)" }
        },
        "loading-bar": {
          "0%": { transform: "translateX(-100%)" },
          "50%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(100%)" }
        },
        "pulse-zoom": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.25)" }
        }
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      boxShadow: {
        'soft': '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
        'glow': '0 0 15px 2px rgba(var(--accent), 0.3)',
        'inner-glow': 'inset 0 0 5px 2px rgba(var(--accent), 0.1)',
      },
      screens: {
        'xs': '475px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: '100%',
          },
        },
      },
    },
  },
  plugins: [
    typography,
  ],
};

export default config; 