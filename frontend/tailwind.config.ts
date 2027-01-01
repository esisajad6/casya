import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4fc",
          100: "#d9e8fa",
          200: "#b3d1f5",
          300: "#7fb0ec",
          400: "#3d8bdb",
          500: "#0071dc",
          600: "#005fb8",
          700: "#004c94",
          800: "#053063",
          900: "#031f42",
          950: "#02162f",
        },
        accent: {
          400: "#f7c04d",
          500: "#f0ad28",
          600: "#d99a16",
        },
        ink: "#333f4e",
        paper: "#f6f6f6",
      },
      fontFamily: {
        sans: ["Vazirmatn Variable", "Tahoma", "Arial", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 24px rgba(3, 31, 66, 0.08)",
        lift: "0 10px 36px rgba(3, 31, 66, 0.14)",
      },
      borderRadius: {
        card: "1rem",
      },
    },
  },
} satisfies Config;
