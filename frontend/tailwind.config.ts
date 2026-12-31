import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef6f5",
          100: "#d7e9e6",
          200: "#b3d3ce",
          300: "#84b5af",
          400: "#52948d",
          500: "#337671",
          600: "#22605d",
          700: "#1b4d4b",
          800: "#163f3d",
          900: "#103e3c",
          950: "#0b2c2a",
        },
        accent: {
          400: "#d9b45b",
          500: "#c9a13f",
          600: "#a9862f",
        },
        ink: "#103e3c",
        paper: "#f7f6f0",
      },
      fontFamily: {
        sans: ["Vazirmatn Variable", "Tahoma", "Arial", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 24px rgba(16, 62, 60, 0.08)",
        lift: "0 10px 36px rgba(16, 62, 60, 0.14)",
      },
      borderRadius: {
        card: "1rem",
      },
    },
  },
} satisfies Config;
