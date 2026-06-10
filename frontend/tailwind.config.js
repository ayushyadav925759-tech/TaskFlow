/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4F46E5', // indigo-600
          light: '#6366F1', // indigo-500
          dark: '#4338CA', // indigo-700
        },
        bg: '#F8FAFC', // slate-50
        card: '#FFFFFF',
        text: {
          DEFAULT: '#1E293B', // slate-800
          muted: '#64748B', // slate-500
        },
        danger: '#EF4444', // red-500
        success: '#22C55E', // green-500
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
