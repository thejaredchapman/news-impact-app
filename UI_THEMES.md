# 5 New UI Themes for News Impact App

## Theme System Overview
Each theme is a complete color palette that can be toggled via `data-theme` attribute on `<html>`. All themes maintain accessibility standards and work with existing component structure.

---

## Theme 1: "Neon Edge" (Modern & Bold)
**Target Users:** Tech-savvy, design-forward users who like vibrant feedback
**Vibe:** Cyberpunk meets modern tech, high contrast, energetic

### Color Palette
```css
/* Primary Colors */
--primary: #00d4ff;        /* Bright cyan */
--primary-dark: #0099cc;   /* Cyan dark */
--primary-light: #66e6ff;  /* Cyan light */

/* Accent Colors */
--accent-blue: #0088ff;    /* Electric blue */
--accent-red: #ff0055;     /* Hot pink/magenta */
--accent-purple: #a500ff;  /* Neon purple */
--accent-green: #00ff88;   /* Neon green */
--accent-yellow: #ffdd00;  /* Bright yellow */

/* Backgrounds */
--bg-primary: #0a0e27;     /* Deep navy */
--bg-secondary: #1a1f3a;   /* Slightly lighter navy */
--bg-tertiary: #252d4a;    /* Medium navy */

/* Text */
--text-primary: #e0e6ff;   /* Light blue-white */
--text-secondary: #a0a8d8; /* Medium blue-gray */

/* Status Colors */
--status-success: #00ff88;  /* Bright green */
--status-warning: #ffaa00;  /* Bright orange */
--status-error: #ff0055;    /* Hot pink */
--status-info: #00d4ff;     /* Bright cyan */

/* Borders */
--border-light: #3a4460;    /* Medium-light blue-gray */
--border-focus: #00d4ff;    /* Cyan glow */

/* Radius & Shadows */
--radius: 8px;
--shadow-glow: 0 0 20px rgba(0, 212, 255, 0.3);
--shadow-deep: 0 8px 32px rgba(0, 0, 0, 0.5);
```

### Visual Features
- Glowing effects on interactive elements
- High contrast for readability
- Animated borders on focus
- Grade badges: A=#ff0055, B=#ffaa00, C=#00d4ff, D=#00ff88, F=#666

---

## Theme 2: "Warm Harvest" (Warm & Approachable)
**Target Users:** Casual users, news enthusiasts, comfort-focused
**Vibe:** Autumn harvest, inviting warmth, organic feel

### Color Palette
```css
/* Primary Colors */
--primary: #d97706;        /* Warm orange */
--primary-dark: #b45309;   /* Dark orange */
--primary-light: #f59e0b;  /* Light orange */

/* Accent Colors */
--accent-blue: #7c3aed;    /* Rich purple */
--accent-red: #dc2626;     /* Warm red */
--accent-purple: #a78bfa;  /* Soft purple */
--accent-green: #84cc16;   /* Warm green */
--accent-yellow: #eab308;  /* Golden yellow */

/* Backgrounds */
--bg-primary: #fffbf0;     /* Warm cream */
--bg-secondary: #fef3c7;   /* Light cream */
--bg-tertiary: #fde68a;    /* Softer cream */

/* Text */
--text-primary: #78350f;   /* Deep brown */
--text-secondary: #a16207; /* Medium brown */

/* Status Colors */
--status-success: #84cc16;  /* Warm green */
--status-warning: #f59e0b;  /* Warm orange */
--status-error: #dc2626;    /* Warm red */
--status-info: #7c3aed;     /* Purple */

/* Borders */
--border-light: #f5d5b8;    /* Light tan */
--border-focus: #d97706;    /* Warm orange */

/* Radius & Shadows */
--radius: 12px;
--shadow-glow: none;
--shadow-deep: 0 4px 16px rgba(139, 92, 246, 0.15);
```

### Visual Features
- Rounded corners everywhere
- Soft shadows
- Warm color transitions
- Natural typography
- Grade badges: A=#dc2626, B=#f59e0b, C=#eab308, D=#84cc16, F=#c4b5fd

---

## Theme 3: "Midnight Elegance" (Dark & Sophisticated)
**Target Users:** Professional users, analysts, night readers
**Vibe:** Premium dark mode, elegant contrast, executive feel

### Color Palette
```css
/* Primary Colors */
--primary: #c084fc;        /* Luxury purple */
--primary-dark: #9333ea;   /* Deep purple */
--primary-light: #ddd6fe;  /* Light purple */

/* Accent Colors */
--accent-blue: #3b82f6;    /* Rich blue */
--accent-red: #f87171;     /* Soft red */
--accent-purple: #c084fc;  /* Luxury purple */
--accent-green: #4ade80;   /* Soft green */
--accent-yellow: #fbbf24;  /* Gold */

/* Backgrounds */
--bg-primary: #1e1e2e;     /* Near black */
--bg-secondary: #2a2a3e;   /* Charcoal */
--bg-tertiary: #3a3a4e;    /* Medium charcoal */

/* Text */
--text-primary: #f5f3ff;   /* Near white */
--text-secondary: #d8d4f0; /* Light gray-purple */

/* Status Colors */
--status-success: #4ade80;  /* Soft green */
--status-warning: #fbbf24;  /* Gold */
--status-error: #f87171;    /* Soft red */
--status-info: #3b82f6;     /* Blue */

/* Borders */
--border-light: #4a4a5e;    /* Medium gray */
--border-focus: #c084fc;    /* Luxury purple */

/* Radius & Shadows */
--radius: 8px;
--shadow-glow: 0 0 16px rgba(192, 132, 252, 0.2);
--shadow-deep: 0 8px 32px rgba(0, 0, 0, 0.6);
```

### Visual Features
- Luxury purple accents
- Subtle glows on interactive elements
- Premium typography
- Glass-morphism effects (semi-transparent overlays)
- Grade badges: A=#f87171, B=#fbbf24, C=#3b82f6, D=#4ade80, F=#a1a1aa

---

## Theme 4: "Clarity First" (Accessible & Minimal)
**Target Users:** Accessibility-focused, vision impaired users, minimalists
**Vibe:** Maximum contrast, clear hierarchy, distraction-free

### Color Palette
```css
/* Primary Colors */
--primary: #000000;        /* Pure black */
--primary-dark: #000000;   /* Pure black */
--primary-light: #333333;  /* Near black */

/* Accent Colors */
--accent-blue: #0066cc;    /* High contrast blue */
--accent-red: #cc0000;     /* High contrast red */
--accent-purple: #6600cc;  /* High contrast purple */
--accent-green: #00aa00;   /* High contrast green */
--accent-yellow: #ccaa00;  /* High contrast yellow */

/* Backgrounds */
--bg-primary: #ffffff;     /* Pure white */
--bg-secondary: #f0f0f0;   /* Light gray */
--bg-tertiary: #e0e0e0;    /* Medium gray */

/* Text */
--text-primary: #000000;   /* Pure black */
--text-secondary: #333333; /* Near black */

/* Status Colors */
--status-success: #00aa00;  /* High contrast green */
--status-warning: #ccaa00;  /* High contrast yellow */
--status-error: #cc0000;    /* High contrast red */
--status-info: #0066cc;     /* High contrast blue */

/* Borders */
--border-light: #000000;    /* Pure black */
--border-focus: #0066cc;    /* High contrast blue */

/* Radius & Shadows */
--radius: 4px;
--shadow-glow: none;
--shadow-deep: 0 2px 8px rgba(0, 0, 0, 0.25);
```

### Visual Features
- WCAG AAA contrast compliance (7:1 ratio)
- No subtle colors or decorative elements
- Clear focus indicators
- Large, readable fonts
- Grade badges: A=#cc0000, B=#ccaa00, C=#0066cc, D=#00aa00, F=#666666

---

## Theme 5: "Forest Calm" (Bonus - Nature-Inspired)
**Target Users:** Nature-focused, earth-conscious users, wellness readers
**Vibe:** Natural, calming, connected to nature

### Color Palette
```css
/* Primary Colors */
--primary: #2d5016;        /* Deep forest green */
--primary-dark: #1b3a0a;   /* Dark forest */
--primary-light: #4a7c1c;  /* Light forest */

/* Accent Colors */
--accent-blue: #0f766e;    /* Teal */
--accent-red: #9f1239;     /* Wine red */
--accent-purple: #6b4226;  /* Earth brown */
--accent-green: #4a7c1c;   /* Forest green */
--accent-yellow: #ca8a04;  /* Honey gold */

/* Backgrounds */
--bg-primary: #f6fbf3;     /* Natural off-white */
--bg-secondary: #e8f5e2;   /* Pale green */
--bg-tertiary: #d4ead0;    /* Soft green */

/* Text */
--text-primary: #1b3a0a;   /* Deep green */
--text-secondary: #3f5f2e; /* Medium green */

/* Status Colors */
--status-success: #4a7c1c;  /* Forest green */
--status-warning: #ca8a04;  /* Honey gold */
--status-error: #9f1239;    /* Wine red */
--status-info: #0f766e;     /* Teal */

/* Borders */
--border-light: #c1ddb8;    /* Light green-gray */
--border-focus: #2d5016;    /* Deep forest */

/* Radius & Shadows */
--radius: 10px;
--shadow-glow: 0 0 12px rgba(45, 80, 22, 0.15);
--shadow-deep: 0 4px 12px rgba(27, 58, 10, 0.1);
```

### Visual Features
- Organic rounded corners
- Soft, natural shadows
- Leaf/plant patterns in subtle backgrounds
- Warm typography
- Grade badges: A=#9f1239, B=#ca8a04, C=#0f766e, D=#4a7c1c, F=#a8a89e

---

## Implementation in CSS

### Add to App.css
```css
/* Theme declarations */
html[data-theme="neon"] {
  --primary: #00d4ff;
  --primary-dark: #0099cc;
  /* ... all variables ... */
}

html[data-theme="warm"] {
  --primary: #d97706;
  --primary-dark: #b45309;
  /* ... all variables ... */
}

html[data-theme="midnight"] {
  --primary: #c084fc;
  --primary-dark: #9333ea;
  /* ... all variables ... */
}

html[data-theme="clarity"] {
  --primary: #000000;
  --primary-dark: #000000;
  /* ... all variables ... */
}

html[data-theme="forest"] {
  --primary: #2d5016;
  --primary-dark: #1b3a0a;
  /* ... all variables ... */
}
```

### Usage in React
```javascript
// In App.jsx or Settings component
const [theme, setTheme] = useState(() =>
  localStorage.getItem('theme') || 'midnight'  // Default to current
);

useEffect(() => {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
}, [theme]);

// Theme selector component
const THEMES = [
  { id: 'neon', name: 'Neon Edge', category: 'Modern & Bold' },
  { id: 'warm', name: 'Warm Harvest', category: 'Warm & Approachable' },
  { id: 'midnight', name: 'Midnight Elegance', category: 'Dark & Sophisticated' },
  { id: 'clarity', name: 'Clarity First', category: 'Accessible & Minimal' },
  { id: 'forest', name: 'Forest Calm', category: 'Nature-Inspired' },
];

return (
  <div className="theme-selector">
    {THEMES.map(t => (
      <button
        key={t.id}
        onClick={() => setTheme(t.id)}
        className={`theme-option ${theme === t.id ? 'active' : ''}`}
      >
        {t.name}
      </button>
    ))}
  </div>
);
```

---

## Theme Comparison Matrix

| Feature | Neon | Warm | Midnight | Clarity | Forest |
|---------|------|------|----------|---------|--------|
| Dark Mode | Yes | No | Yes | No | No |
| High Contrast | Very | Medium | High | Very High | Low |
| Glow Effects | Yes | No | Yes | No | Subtle |
| Readability | High | Very High | High | Very High | Very High |
| Accessibility | Good | Excellent | Good | Excellent | Excellent |
| Professional | Medium | High | Very High | Very High | High |
| Modern Feel | Very High | Medium | High | Medium | Medium |
| Warmth | Low | Very High | Low | Low | High |
| Nighttime Use | Best | Worst | Best | Good | Good |
| Print-Friendly | Poor | Excellent | Poor | Excellent | Excellent |

---

## Recommended Use Cases

**Neon Edge**
- Tech-focused users
- Late night reading (blue light aware)
- Users who want maximum interactivity feedback
- Gaming/energetic mood

**Warm Harvest**
- Daytime reading
- Casual browsing
- Users who prefer warm colors
- Print-friendly reading

**Midnight Elegance**
- Professional analysts
- Serious policy tracking
- Night reading (balanced contrast)
- Default recommendation for most users

**Clarity First**
- Users with vision impairments
- Accessibility mandate compliance
- Maximum usability focus
- Legal/compliance environments

**Forest Calm**
- Environmental/climate readers
- Wellness-focused users
- Natural light reading
- Relaxing browsing sessions

---

## Grade Color Mapping by Theme

### Neon Edge
- A: #ff0055 (Hot pink)
- B: #ffaa00 (Bright orange)
- C: #00d4ff (Cyan)
- D: #00ff88 (Neon green)
- F: #666666 (Gray)

### Warm Harvest
- A: #dc2626 (Warm red)
- B: #f59e0b (Warm orange)
- C: #eab308 (Golden)
- D: #84cc16 (Green)
- F: #c4b5fd (Light purple)

### Midnight Elegance
- A: #f87171 (Soft red)
- B: #fbbf24 (Gold)
- C: #3b82f6 (Blue)
- D: #4ade80 (Soft green)
- F: #a1a1aa (Gray)

### Clarity First
- A: #cc0000 (Red)
- B: #ccaa00 (Gold)
- C: #0066cc (Blue)
- D: #00aa00 (Green)
- F: #666666 (Gray)

### Forest Calm
- A: #9f1239 (Wine)
- B: #ca8a04 (Honey)
- C: #0f766e (Teal)
- D: #4a7c1c (Forest)
- F: #a8a89e (Taupe)

---

## Next Steps

1. Add theme variables to `App.css`
2. Create `ThemeSelector` component
3. Update `App.jsx` to support theme switching
4. Test theme switching with all components
5. Update Settings/Profile page to include theme selector
6. Store theme preference in localStorage

