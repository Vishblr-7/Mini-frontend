export const theme = {
  colors: {
    primary: {
      main: '#2563EB',
      light: '#60A5FA',
      dark: '#1D4ED8',
      contrast: '#FFFFFF',
    },
    neutral: {
      background: '#F7F8FA',
      text: '#111827',
      muted: '#6B7280',
      border: '#E5E7EB',
    }
  },
  radius: {
    card: '12px',
    button: '10px',
    sm: '6px',
  },
  shadows: {
    card: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    cardHover: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    button: '0 2px 4px rgba(37, 99, 235, 0.1)',
    buttonHover: '0 4px 6px rgba(37, 99, 235, 0.2)',
  },
  typography: {
    heading: {
      fontFamily: 'Poppins, system-ui, sans-serif',
      h1: { fontSize: '2.25rem', lineHeight: '2.5rem', fontWeight: '700' },
      h2: { fontSize: '1.875rem', lineHeight: '2.25rem', fontWeight: '600' },
      h3: { fontSize: '1.5rem', lineHeight: '2rem', fontWeight: '600' },
    },
    body: {
      fontFamily: 'Inter, system-ui, sans-serif',
      base: { fontSize: '1rem', lineHeight: '1.5rem' },
      sm: { fontSize: '0.875rem', lineHeight: '1.25rem' },
      xs: { fontSize: '0.75rem', lineHeight: '1rem' },
    }
  },
  spacing: {
    container: {
      padding: '1.5rem',
      maxWidth: '80rem',
    },
    stack: {
      sm: '0.75rem',
      md: '1.25rem',
      lg: '2rem',
    }
  },
  transitions: {
    base: 'all 0.2s ease-in-out',
    slow: 'all 0.3s ease-in-out',
  }
} as const;

export type Theme = typeof theme;