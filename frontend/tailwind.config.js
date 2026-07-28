/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        sans: ['"Poppins"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        cream: {
          50: "#fefcf9",
          100: "#fbf5ec",
          200: "#f5e9d7",
          300: "#efdcc0",
        },
        brown: {
          200: "#e0cbb8",
          300: "#9c7856",
          400: "#7a5537",
          500: "#5e3d24",
          600: "#4a2f1a",
          700: "#3a2213",
        },
        brand: {
          50: "#fdf2f6",
          100: "#fce4ec",
          200: "#f8c9db",
          300: "#f2a1c0",
          400: "#e97ba6",
          500: "#dd5c8f",
          600: "#c73d73",
          700: "#a12d5b",
        },
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-18px) rotate(6deg)" },
        },
        sway: {
          "0%, 100%": { transform: "rotate(-6deg)" },
          "50%": { transform: "rotate(6deg)" },
        },
        bloom: {
          "0%": { transform: "scale(0.6)", opacity: "0" },
          "60%": { transform: "scale(1.1)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        pop: {
          "0%": { transform: "scale(0.85)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        spinSlow: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        confetti: {
          "0%": { transform: "translateY(-10%) rotate(0deg)", opacity: "1" },
          "100%": { transform: "translateY(120vh) rotate(720deg)", opacity: "0" },
        },
        fadeUp: {
          "0%": { transform: "translateY(24px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        sway: "sway 5s ease-in-out infinite",
        bloom: "bloom 0.6s ease-out",
        pop: "pop 0.3s ease-out",
        "spin-slow": "spinSlow 22s linear infinite",
        confetti: "confetti 2.5s ease-in forwards",
        "fade-up": "fadeUp 0.6s ease-out both",
        "fade-in": "fadeIn 0.8s ease-out both",
      },
    },
  },
  plugins: [],
};
