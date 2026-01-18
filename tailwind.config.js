/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./*.js",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#6366f1',
        secondary: '#8b5cf6',
        'text-main': '#0f172a',
        'text-muted': '#64748b',
      },
      borderRadius: {
        'xl': '24px',
        'lg': '16px',
        'md': '12px',
      },
      backgroundImage: {
        'grad-hero': 'linear-gradient(135deg, #fef2f2 0%, #fffbeb 100%)',
        'grad-brand': 'linear-gradient(135deg, #ef4444 0%, #f59e0b 100%)',
      }
    },
  },
  plugins: [],
}
