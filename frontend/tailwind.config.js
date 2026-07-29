/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#fef2f1",
          100: "#fde3e0",
          200: "#f9c2bc",
          300: "#f29a90",
          400: "#ea6a5c",
          DEFAULT: "#E23B2E",
          500: "#E23B2E",
          600: "#C62E22",
          700: "#A5251B",
          dark: "#A5251B",
        },
        admin: {
          50: "#fdf2f2",
          100: "#fbe2e1",
          200: "#f4b8b7",
          300: "#e58685",
          400: "#c94443",
          500: "#a41f1e",
          DEFAULT: "#7f1d1d",
          600: "#7f1d1d",
          700: "#5c1414",
          800: "#3f0d0d",
          dark: "#3f0d0d",
        },
        surface: "#ffffff",
        canvas: "#faf9f8",
        border: "#e7e5e4",
        muted: "#78716c",
        success: "#16a34a",
        warning: "#d97706",
        danger: "#dc2626",
        info: "#2563eb",
      },
      borderRadius: {
        card: "20px",
      },
      boxShadow: {
        xs: "0 1px 2px rgba(15, 15, 15, 0.04)",
        sm: "0 1px 2px rgba(15,15,15,.04), 0 4px 10px rgba(15,15,15,.05)",
        md: "0 2px 4px rgba(15,15,15,.04), 0 10px 24px rgba(15,15,15,.08)",
        lg: "0 4px 8px rgba(15,15,15,.05), 0 20px 40px rgba(15,15,15,.10)",
        brand: "0 10px 24px rgba(226,59,46,.28)",
        focus: "0 0 0 4px rgba(226,59,46,.14)",
        admin: "0 10px 24px rgba(127,29,29,.35)",
      },
      maxWidth: {
        container: "1120px",
      },
      keyframes: {
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.6s infinite",
      },
    },
  },
  plugins: [],
};
