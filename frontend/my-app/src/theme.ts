export const theme = {
  colors: {
    background: '#f8f7f4',
    panel: '#ffffff',
    text: '#1b1b1f',
    muted: '#62646a',
    border: '#e6e3db',
    accentAmber: '#f6b73c',
    accentTeal: '#1baaaa',
    accentTealSoft: 'rgba(27, 170, 170, 0.12)',
    accentAmberSoft: 'rgba(246, 183, 60, 0.16)',
  },
  fonts: {
    heading: "'Space Grotesk', 'Inter', system-ui, sans-serif",
    body: "'Inter', system-ui, sans-serif",
  },
  radii: {
    lg: '16px',
    md: '12px',
    sm: '8px',
  },
  shadow: '0 20px 70px -40px rgba(0, 0, 0, 0.3)',
  gradient: 'linear-gradient(135deg, rgba(27,170,170,0.12), rgba(246,183,60,0.18))',
  spacing: {
    xs: '8px',
    sm: '12px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
}

export type Theme = typeof theme
