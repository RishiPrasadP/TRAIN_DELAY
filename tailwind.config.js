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
          DEFAULT: '#142B4A',
          dark: '#0B192C',
          light: '#1E3E62',
          container: '#0e1c2f',
        },
        secondary: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          container: '#b3d1fd',
          fixed: '#d3e4ff',
        },
        tertiary: {
          container: '#00174b',
        },
        surface: {
          DEFAULT: '#F8FAFC',
          ground: '#F4F7FB',
          card: '#FFFFFF',
          'container-lowest': '#ffffff',
          'container-low': '#eff4ff',
          'container': '#e5eeff',
          'container-high': '#dce9ff',
          'container-highest': '#d3e4fe',
        },
        'on-surface': '#0b1c30',
        'on-surface-variant': '#44474c',
        'on-primary-container': '#77849c',
        muted: {
          DEFAULT: '#64748B',
          light: '#94A3B8',
        },
        border: {
          line: '#E2E8F0',
          subtle: '#CBD5E1',
        },
        rail: {
          green: '#10B981',
          'green-dark': '#065F46',
          'green-bg': '#ECFDF5',
          'green-border': '#A7F3D0',
          amber: '#F59E0B',
          'amber-dark': '#92400E',
          'amber-bg': '#FFFBEB',
          'amber-border': '#FDE68A',
          red: '#EF4444',
          'red-dark': '#991B1B',
          'red-bg': '#FEF2F2',
          'red-border': '#FECACA',
          blue: '#2563EB',
          'blue-bg': '#EFF6FF',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'Monaco', 'Courier New', 'monospace'],
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(11, 25, 44, 0.05), 0 1px 2px -1px rgba(11, 25, 44, 0.05)',
        'elevated': '0 4px 6px -1px rgba(11, 25, 44, 0.08), 0 2px 4px -2px rgba(11, 25, 44, 0.04)',
      }
    },
  },
  plugins: [],
}