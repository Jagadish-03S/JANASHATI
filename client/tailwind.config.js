/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        janasathi: {
          navy: '#123B5D',
          'navy-dark': '#0c273e',
          'navy-light': '#1b5280',
          'navy-50': '#f0f5fa',
          'navy-100': '#dbe6f1',
          teal: '#0F8B83',
          'teal-light': '#17ab9f',
          'teal-dark': '#0a645e',
          'teal-50': '#eef9f8',
          'teal-100': '#d5f2f0',
          orange: '#F2A541',
          'orange-light': '#f8c47f',
          'orange-dark': '#d4831f',
          'orange-50': '#fef8f0',
          'orange-100': '#fdf0dc',
          bg: '#F6F8FA',
          surface: '#FFFFFF',
          text: '#172B3A',
          muted: '#718096',
          border: '#E2E8F0',
          'border-light': '#EDF2F7',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Manrope', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(18, 59, 93, 0.04), 0 1px 2px 0 rgba(18, 59, 93, 0.02)',
        'card': '0 4px 6px -1px rgba(18, 59, 93, 0.05), 0 2px 4px -1px rgba(18, 59, 93, 0.03)',
        'card-hover': '0 10px 25px -3px rgba(18, 59, 93, 0.08), 0 4px 6px -2px rgba(18, 59, 93, 0.04)',
        'modal': '0 20px 25px -5px rgba(18, 59, 93, 0.15), 0 10px 10px -5px rgba(18, 59, 93, 0.08)',
        'floating': '0 12px 30px -4px rgba(18, 59, 93, 0.22)',
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'pulse-subtle': 'pulseSubtle 2.5s infinite ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.65' },
        },
      },
    },
  },
  plugins: [],
}
