import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          ink: "#0f172a",
          primary: "#1d4ed8",
          accent: "#06b6d4"
        }
      }
    }
  },
  plugins: []
};

export default config;