import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { ink: "#103e3c", paper: "#f7f6f0" },
      fontFamily: {
        sans: ["Vazirmatn Variable", "Tahoma", "Arial", "sans-serif"],
      },
    },
  },
} satisfies Config;
