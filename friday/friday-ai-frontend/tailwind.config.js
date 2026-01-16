/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        neon: "#00BFFF",
        hudDark: "#020617"
      },
      boxShadow: {
        neon: "0 0 20px #00BFFF"
      }
    }
  },
  plugins: []
};
