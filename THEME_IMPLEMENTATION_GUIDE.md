# How to Implement Theme Switching

## Overview
This guide walks you through adding the 5 themes and a theme selector to your app so you can switch between them.

---

## Step 1: Add Theme CSS Variables to App.css

Add this at the **very beginning** of `src/App.css` (before all other styles):

```css
/* ========================
   THEME VARIABLES
   ======================== */

/* Default Theme (Midnight Elegance) */
:root {
  --primary: #c084fc;
  --primary-dark: #9333ea;
  --primary-light: #ddd6fe;
  --accent-blue: #3b82f6;
  --accent-red: #f87171;
  --accent-purple: #c084fc;
  --accent-green: #4ade80;
  --accent-yellow: #fbbf24;
  --bg-primary: #1e1e2e;
  --bg-secondary: #2a2a3e;
  --bg-tertiary: #3a3a4e;
  --text-primary: #f5f3ff;
  --text-secondary: #d8d4f0;
  --text-headline: #ffffff;
  --status-success: #4ade80;
  --status-warning: #fbbf24;
  --status-error: #f87171;
  --status-info: #3b82f6;
  --border-light: #4a4a5e;
  --border-focus: #c084fc;
  --radius: 8px;
  --shadow-glow: 0 0 16px rgba(192, 132, 252, 0.2);
  --shadow-deep: 0 8px 32px rgba(0, 0, 0, 0.6);
}

/* Theme 1: Neon Edge */
html[data-theme="neon"] {
  --primary: #00d4ff;
  --primary-dark: #0099cc;
  --primary-light: #66e6ff;
  --accent-blue: #0088ff;
  --accent-red: #ff0055;
  --accent-purple: #a500ff;
  --accent-green: #00ff88;
  --accent-yellow: #ffdd00;
  --bg-primary: #0a0e27;
  --bg-secondary: #1a1f3a;
  --bg-tertiary: #252d4a;
  --text-primary: #e0e6ff;
  --text-secondary: #a0a8d8;
  --text-headline: #ffffff;
  --status-success: #00ff88;
  --status-warning: #ffaa00;
  --status-error: #ff0055;
  --status-info: #00d4ff;
  --border-light: #3a4460;
  --border-focus: #00d4ff;
  --radius: 8px;
  --shadow-glow: 0 0 20px rgba(0, 212, 255, 0.3);
  --shadow-deep: 0 8px 32px rgba(0, 0, 0, 0.5);
}

/* Theme 2: Warm Harvest */
html[data-theme="warm"] {
  --primary: #d97706;
  --primary-dark: #b45309;
  --primary-light: #f59e0b;
  --accent-blue: #7c3aed;
  --accent-red: #dc2626;
  --accent-purple: #a78bfa;
  --accent-green: #84cc16;
  --accent-yellow: #eab308;
  --bg-primary: #fffbf0;
  --bg-secondary: #fef3c7;
  --bg-tertiary: #fde68a;
  --text-primary: #78350f;
  --text-secondary: #a16207;
  --text-headline: #451a03;
  --status-success: #84cc16;
  --status-warning: #f59e0b;
  --status-error: #dc2626;
  --status-info: #7c3aed;
  --border-light: #f5d5b8;
  --border-focus: #d97706;
  --radius: 12px;
  --shadow-glow: none;
  --shadow-deep: 0 4px 16px rgba(139, 92, 246, 0.15);
}

/* Theme 3: Midnight Elegance (DEFAULT) */
html[data-theme="midnight"] {
  --primary: #c084fc;
  --primary-dark: #9333ea;
  --primary-light: #ddd6fe;
  --accent-blue: #3b82f6;
  --accent-red: #f87171;
  --accent-purple: #c084fc;
  --accent-green: #4ade80;
  --accent-yellow: #fbbf24;
  --bg-primary: #1e1e2e;
  --bg-secondary: #2a2a3e;
  --bg-tertiary: #3a3a4e;
  --text-primary: #f5f3ff;
  --text-secondary: #d8d4f0;
  --text-headline: #ffffff;
  --status-success: #4ade80;
  --status-warning: #fbbf24;
  --status-error: #f87171;
  --status-info: #3b82f6;
  --border-light: #4a4a5e;
  --border-focus: #c084fc;
  --radius: 8px;
  --shadow-glow: 0 0 16px rgba(192, 132, 252, 0.2);
  --shadow-deep: 0 8px 32px rgba(0, 0, 0, 0.6);
}

/* Theme 4: Clarity First */
html[data-theme="clarity"] {
  --primary: #000000;
  --primary-dark: #000000;
  --primary-light: #333333;
  --accent-blue: #0066cc;
  --accent-red: #cc0000;
  --accent-purple: #6600cc;
  --accent-green: #00aa00;
  --accent-yellow: #ccaa00;
  --bg-primary: #ffffff;
  --bg-secondary: #f0f0f0;
  --bg-tertiary: #e0e0e0;
  --text-primary: #000000;
  --text-secondary: #333333;
  --text-headline: #000000;
  --status-success: #00aa00;
  --status-warning: #ccaa00;
  --status-error: #cc0000;
  --status-info: #0066cc;
  --border-light: #000000;
  --border-focus: #0066cc;
  --radius: 4px;
  --shadow-glow: none;
  --shadow-deep: 0 2px 8px rgba(0, 0, 0, 0.25);
}

/* Theme 5: Forest Calm */
html[data-theme="forest"] {
  --primary: #2d5016;
  --primary-dark: #1b3a0a;
  --primary-light: #4a7c1c;
  --accent-blue: #0f766e;
  --accent-red: #9f1239;
  --accent-purple: #6b4226;
  --accent-green: #4a7c1c;
  --accent-yellow: #ca8a04;
  --bg-primary: #f6fbf3;
  --bg-secondary: #e8f5e2;
  --bg-tertiary: #d4ead0;
  --text-primary: #1b3a0a;
  --text-secondary: #3f5f2e;
  --text-headline: #0d2818;
  --status-success: #4a7c1c;
  --status-warning: #ca8a04;
  --status-error: #9f1239;
  --status-info: #0f766e;
  --border-light: #c1ddb8;
  --border-focus: #2d5016;
  --radius: 10px;
  --shadow-glow: 0 0 12px rgba(45, 80, 22, 0.15);
  --shadow-deep: 0 4px 12px rgba(27, 58, 10, 0.1);
}

/* Grade Badge Colors */
html[data-theme="neon"] {
  --grade-a-color: #ff0055;
  --grade-b-color: #ffaa00;
  --grade-c-color: #00d4ff;
  --grade-d-color: #00ff88;
  --grade-f-color: #666666;
}

html[data-theme="warm"] {
  --grade-a-color: #dc2626;
  --grade-b-color: #f59e0b;
  --grade-c-color: #eab308;
  --grade-d-color: #84cc16;
  --grade-f-color: #c4b5fd;
}

html[data-theme="midnight"],
:root {
  --grade-a-color: #f87171;
  --grade-b-color: #fbbf24;
  --grade-c-color: #3b82f6;
  --grade-d-color: #4ade80;
  --grade-f-color: #a1a1aa;
}

html[data-theme="clarity"] {
  --grade-a-color: #cc0000;
  --grade-b-color: #ccaa00;
  --grade-c-color: #0066cc;
  --grade-d-color: #00aa00;
  --grade-f-color: #666666;
}

html[data-theme="forest"] {
  --grade-a-color: #9f1239;
  --grade-b-color: #ca8a04;
  --grade-c-color: #0f766e;
  --grade-d-color: #4a7c1c;
  --grade-f-color: #a8a89e;
}
```

---

## Step 2: Update App.jsx for Theme State

**File:** `src/App.jsx`

Add this to your imports:
```javascript
import { useEffect } from 'react';
```

Then update your App component to add theme state:

```javascript
function App() {
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('newsImpactProfile');
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  });

  // ADD THIS SECTION:
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('newsImpactTheme') || 'midnight';
  });

  // ADD THIS useEffect:
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('newsImpactTheme', theme);
  }, [theme]);

  // Keep all existing state and functions...
```

---

## Step 3: Create Theme Selector Component

**Create new file:** `src/components/ThemeSelector.jsx`

```javascript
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
      <h3 className="theme-selector-title">Choose Theme</h3>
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
```

---

## Step 4: Add CSS for Theme Selector

Add this to `src/App.css`:

```css
/* ========================
   THEME SELECTOR
   ======================== */
.theme-selector-container {
  background: var(--bg-secondary);
  border-radius: var(--radius);
  padding: 16px;
  margin: 16px 0;
  border: 1px solid var(--border-light);
}

.theme-selector-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 12px 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.theme-selector-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 8px;
}

.theme-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 12px 10px;
  background: var(--bg-primary);
  border: 2px solid var(--border-light);
  border-radius: var(--radius);
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: 'Lora', Georgia, serif;
}

.theme-option:hover {
  border-color: var(--primary);
  transform: translateY(-2px);
  box-shadow: var(--shadow-glow);
}

.theme-option.active {
  background: var(--primary);
  border-color: var(--primary);
  color: white;
}

.theme-emoji {
  font-size: 1.5rem;
  line-height: 1;
}

.theme-name {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-primary);
}

.theme-option.active .theme-name {
  color: white;
}

.theme-desc {
  font-size: 0.65rem;
  color: var(--text-secondary);
  text-align: center;
}

.theme-option.active .theme-desc {
  color: rgba(255, 255, 255, 0.8);
}

@media (max-width: 768px) {
  .theme-selector-grid {
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  }
}

@media (max-width: 480px) {
  .theme-selector-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
```

---

## Step 5: Add Theme Selector to Your App

Choose where to display it. Options:

### Option A: Add to Settings/Profile Page
```javascript
// In ProfileSetup.jsx or Settings component
<ThemeSelector currentTheme={theme} onThemeChange={setTheme} />
```

### Option B: Add to Dashboard Header
```javascript
// In App.jsx main render
import ThemeSelector from './components/ThemeSelector';

// In your JSX:
<ThemeSelector currentTheme={theme} onThemeChange={setTheme} />
```

### Option C: Add to Navigation Bar
```javascript
// Create a mini selector in top navigation
<div className="theme-mini-selector">
  <select
    value={theme}
    onChange={(e) => setTheme(e.target.value)}
    className="theme-dropdown"
  >
    <option value="neon">⚡ Neon Edge</option>
    <option value="warm">🍂 Warm Harvest</option>
    <option value="midnight">🌙 Midnight Elegance</option>
    <option value="clarity">✨ Clarity First</option>
    <option value="forest">🌲 Forest Calm</option>
  </select>
</div>
```

---

## Step 6: Optional - Add Theme Toggle Button

Simple button to cycle through themes:

```javascript
// Quick toggle button
function ThemeToggleButton({ theme, onThemeChange }) {
  const themes = ['midnight', 'neon', 'warm', 'clarity', 'forest'];
  const currentIndex = themes.indexOf(theme);
  const nextTheme = themes[(currentIndex + 1) % themes.length];

  const themeEmojis = {
    neon: '⚡',
    warm: '🍂',
    midnight: '🌙',
    clarity: '✨',
    forest: '🌲'
  };

  return (
    <button
      onClick={() => onThemeChange(nextTheme)}
      className="theme-toggle"
      title="Cycle theme"
    >
      {themeEmojis[theme]}
    </button>
  );
}
```

---

## How to Switch Themes

After implementing, you can switch themes by:

### Method 1: Theme Selector Component
Click buttons to select theme (persists on reload)

### Method 2: Developer Console
```javascript
// Temporarily change theme
document.documentElement.setAttribute('data-theme', 'neon');

// Or change and persist
localStorage.setItem('newsImpactTheme', 'forest');
location.reload();
```

### Method 3: URL Parameter (Advanced)
Add theme detection from URL:
```javascript
const urlTheme = new URLSearchParams(window.location.search).get('theme');
const [theme, setTheme] = useState(() =>
  urlTheme || localStorage.getItem('newsImpactTheme') || 'midnight'
);
```

---

## Testing Your Themes

Try each theme:

1. **Neon Edge** - Notice glowing effects, bright colors
2. **Warm Harvest** - Soft, warm, inviting feel
3. **Midnight Elegance** - Dark, professional, purple accents
4. **Clarity First** - Pure black/white, high contrast
5. **Forest Calm** - Green tones, natural aesthetic

---

## Troubleshooting

### Themes not changing?
- [ ] Reload page after changing theme
- [ ] Check browser console for errors
- [ ] Verify `data-theme` attribute in DevTools: `<html data-theme="neon">`

### Colors look wrong?
- [ ] Check CSS variables were copied correctly
- [ ] Verify no typos in theme names
- [ ] Clear browser cache and reload

### One theme looks broken?
- [ ] Some CSS might override theme variables
- [ ] Check existing styles use `var()` instead of hardcoded colors
- [ ] Update hardcoded colors to use CSS variables

---

## Complete Implementation Checklist

- [ ] Add theme CSS variables to App.css (all 5 themes)
- [ ] Add theme state to App.jsx
- [ ] Add useEffect to persist theme in localStorage
- [ ] Create ThemeSelector.jsx component
- [ ] Add theme selector CSS to App.css
- [ ] Import and use ThemeSelector in app
- [ ] Test each theme
- [ ] Verify theme persists on page reload
- [ ] Test on mobile (theme selector responsive)

---

## Result

After completing these steps:
- ✅ All 5 themes available
- ✅ Click to switch themes instantly
- ✅ Theme choice saved automatically
- ✅ All components adapt to theme colors
- ✅ Grade badges use theme-appropriate colors
- ✅ Most/Least affected bars use theme colors
- ✅ Professional appearance

**Try all 5 themes and pick your favorite!** 🎨

