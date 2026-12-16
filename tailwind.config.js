/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        fujitsu: {
          red: '#E4002B',
          'red-hover': '#C00025',
        },
        charcoal: '#333333',
        'dark-grey': '#666666',
        'medium-grey': '#999999',
        'light-grey': '#F5F5F5',
        success: '#00875A',
        warning: '#FFAB00',
        error: '#DE350B',
        info: '#0065FF',
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
      },
      borderRadius: {
        card: '6px',
        input: '4px',
      },
      boxShadow: {
        sm: '0 1px 3px rgba(0,0,0,0.1)',
        md: '0 4px 12px rgba(0,0,0,0.1)',
      },
    },
  },
  plugins: [],
}
