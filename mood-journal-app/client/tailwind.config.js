module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        ink: "var(--text)",
        sub: "var(--text-sub)",
        line: "var(--border)",
        primary: "var(--primary)",
        mood: {
          happy: "var(--mood-happy)",
          sad: "var(--mood-sad)",
          angry: "var(--mood-angry)",
          anxious: "var(--mood-anxious)",
          calm: "var(--mood-calm)",
          neutral: "var(--mood-neutral)",
        },
      },
      borderRadius: { card: "var(--radius-card)" },
      boxShadow: { soft: "var(--shadow-soft)" },
      screens: {
        'xs': '375px', // iPhone 13 Pro width
        'mobile': '390px', // iPhone 13 Pro max width
      },
      spacing: {
        'safe-top': 'env(safe-area-inset-top, 0px)',
        'safe-bottom': 'env(safe-area-inset-bottom, 0px)',
        'safe-left': 'env(safe-area-inset-left, 0px)',
        'safe-right': 'env(safe-area-inset-right, 0px)',
      },
      height: {
        'screen-mobile': '100dvh', // dynamic viewport height for mobile
        'header-mobile': 'calc(56px + env(safe-area-inset-top, 0px))',
      },
      minHeight: {
        'screen-mobile': '100dvh',
      },
      fontSize: {
        'display': ['1.875rem', { lineHeight: '2.5rem', letterSpacing: '-0.02em' }],
        'title-1': ['1.625rem', { lineHeight: '2.1875rem', letterSpacing: '-0.02em' }],
        'title-2': ['1.375rem', { lineHeight: '1.9375rem', letterSpacing: '-0.02em' }],
        'title-3': ['1.25rem', { lineHeight: '1.8125rem', letterSpacing: '-0.02em' }],
        'body-1': ['1.0625rem', { lineHeight: '1.59375rem', letterSpacing: '-0.01em' }],
        'body-2': ['1rem', { lineHeight: '1.5rem', letterSpacing: '-0.01em' }],
        'body-3': ['0.9375rem', { lineHeight: '1.40625rem', letterSpacing: '-0.01em' }],
        'caption-1': ['0.875rem', { lineHeight: '1.3125rem', letterSpacing: '-0.01em' }],
        'caption-2': ['0.8125rem', { lineHeight: '1.21875rem', letterSpacing: '0' }],
        'caption-3': ['0.75rem', { lineHeight: '1.125rem', letterSpacing: '0' }],
      },
      padding: {
        'mobile': '1rem',
        'mobile-lg': '1.5rem',
      },
      margin: {
        'mobile': '1rem',
        'mobile-lg': '1.5rem',
      },
    },
  },
  plugins: [],
};
