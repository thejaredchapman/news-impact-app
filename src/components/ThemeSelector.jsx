/**
 * Theme Selector Component
 * Allows users to switch between 5 UI themes
 */
export default function ThemeSelector({ currentTheme, onThemeChange }) {
  const themes = [
    {
      id: 'neon',
      name: 'Neon Edge',
      description: 'Modern & Bold',
      emoji: '⚡'
    },
    {
      id: 'warm',
      name: 'Warm Harvest',
      description: 'Warm & Approachable',
      emoji: '🍂'
    },
    {
      id: 'midnight',
      name: 'Midnight Elegance',
      description: 'Dark & Sophisticated',
      emoji: '🌙'
    },
    {
      id: 'clarity',
      name: 'Clarity First',
      description: 'Accessible & Minimal',
      emoji: '✨'
    },
    {
      id: 'forest',
      name: 'Forest Calm',
      description: 'Nature-Inspired',
      emoji: '🌲'
    },
  ];

  return (
    <div className="theme-selector-container">
      <h3 className="theme-selector-title">🎨 Choose Theme</h3>
      <div className="theme-selector-grid">
        {themes.map(theme => (
          <button
            key={theme.id}
            className={`theme-option ${currentTheme === theme.id ? 'active' : ''}`}
            onClick={() => onThemeChange(theme.id)}
            title={theme.description}
          >
            <span className="theme-emoji">{theme.emoji}</span>
            <span className="theme-name">{theme.name}</span>
            <span className="theme-desc">{theme.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
