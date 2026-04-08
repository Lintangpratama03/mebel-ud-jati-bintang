/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f7f2ea",
          100: "#efe4d0",
          200: "#ddc49f",
          300: "#cba36e",
          400: "#ba8546",
          500: "#8d5f30",
          600: "#704b25",
          700: "#54371b",
          800: "#392311",
          900: "#211208"
        }
      },
      fontFamily: {
        sans: ["Manrope", "sans-serif"],
        display: ["Fraunces", "serif"]
      },
      boxShadow: {
        soft: "0 18px 40px rgba(42, 27, 12, 0.08)"
      }
    }
  },
  plugins: []
};
