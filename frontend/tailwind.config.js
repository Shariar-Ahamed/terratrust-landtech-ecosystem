/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gov: {
          primary: '#115E39',          // Official Deep Bangladesh Forest Green
          'primary-hover': '#0C4B2C',
          'primary-light': '#E5F3EB',    // Light Mint Tint
          'primary-dark': '#093B22',
          'nav-bg': '#0F5433',          // Government Navbar Deep Green
          bg: '#EDF5F0',                // Page Canvas Soft Sage/Mint Tint (NOT plain white)
          surface: '#FFFFFF',           // Card Surface White
          'surface-hover': '#F3F9F5',
          border: '#CFE0D5',            // Subtle Sage-Green Border
          'border-dark': '#B5CDC0',
          text: '#1C2E24',              // Charcoal Slate for maximum readability
          muted: '#526659',             // Muted Sage Slate
          success: '#1B7A46',
          'success-bg': '#E4F4EA',
          warning: '#9C5103',
          'warning-bg': '#FDF4E7',
          danger: '#B92D20',
          'danger-bg': '#FDEBEA',
          info: '#1A5A85',
          'info-bg': '#EAF3F9',
        }
      },
      fontFamily: {
        sans: ['"Noto Sans Bengali"', '"Hind Siliguri"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        bengali: ['"Noto Sans Bengali"', '"Hind Siliguri"', 'sans-serif'],
        heading: ['"Noto Sans Bengali"', '"Hind Siliguri"', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
