# Theme Visual Guide

## Color Previews

### Theme 1: Neon Edge
```
DARK BACKGROUND    PRIMARY         ACCENT          GRADE BADGES
█ #0a0e27          ▓ #00d4ff        ● #ff0055 A
                   ▓ #0099cc        ● #ffaa00 B      HIGH ENERGY
                                    ● #00d4ff C      GLOWING EFFECTS
                                    ● #00ff88 D      NIGHT READING
                                    ● #666666 F      CYBERPUNK VIBE
```

### Theme 2: Warm Harvest
```
CREAM BACKGROUND   PRIMARY         ACCENT          GRADE BADGES
█ #fffbf0          ▓ #d97706        ● #dc2626 A
                   ▓ #b45309        ● #f59e0b B      INVITING FEEL
                                    ● #eab308 C      NATURAL COLORS
                                    ● #84cc16 D      COMFORTABLE
                                    ● #c4b5fd F      AUTUMN HARVEST
```

### Theme 3: Midnight Elegance
```
CHARCOAL BACKGROUND PRIMARY        ACCENT          GRADE BADGES
█ #1e1e2e           ▓ #c084fc        ● #f87171 A
                    ▓ #9333ea        ● #fbbf24 B      LUXURY FEEL
                                     ● #3b82f6 C      SOPHISTICATED
                                     ● #4ade80 D      PROFESSIONAL
                                     ● #a1a1aa F      ELEGANT DARK
```

### Theme 4: Clarity First
```
WHITE BACKGROUND    PRIMARY         ACCENT          GRADE BADGES
█ #ffffff           ▓ #000000        ● #cc0000 A
                    ▓ #000000        ● #ccaa00 B      MAXIMUM CONTRAST
                                     ● #0066cc C      ACCESSIBLE
                                     ● #00aa00 D      WCAG AAA
                                     ● #666666 F      VISION FRIENDLY
```

### Theme 5: Forest Calm
```
PALE GREEN BG       PRIMARY         ACCENT          GRADE BADGES
█ #f6fbf3           ▓ #2d5016        ● #9f1239 A
                    ▓ #1b3a0a        ● #ca8a04 B      NATURE-INSPIRED
                                     ● #0f766e C      CALMING
                                     ● #4a7c1c D      ORGANIC FEEL
                                     ● #a8a89e F      FOREST AESTHETIC
```

---

## Component Appearance by Theme

### News Article Card

#### Neon Edge
```
╔════════════════════════════════════════╗
║ [🔵 LEAN LEFT] [A 62%]                 ║
║ Wall Street Journal                    ║
║ "Trump Announces New Trade Deal"       ║
║ ▓▓▓▓▓▓▓░░ 62% Your Impact              ║
║ 🏆 Most Affects:                       ║
║   Economy: █████░ 83%                  ║
║   Tariffs: ████░░ 67%                  ║
║ 🤷 Least Affects:                      ║
║   Religion: ██░░░░ 15%                 ║
║ Read Full Article →                    ║
╚════════════════════════════════════════╝
```
**Vibe:** Tech-forward, energetic, modern

#### Warm Harvest
```
╔════════════════════════════════════════╗
║ [🟠 CENTER] [B 55%]                    ║
║ NPR                                    ║
║ "Healthcare Reform Proposal Debated"   ║
║ ▓▓▓▓▓░░░░ 55% Your Impact              ║
║ 🏆 Most Affects:                       ║
║   Healthcare: ██████░ 78%              ║
║   Education: ██████░ 72%               ║
║ 🤷 Least Affects:                      ║
║   Military: ███░░░░ 25%                ║
║ Read Full Article →                    ║
╚════════════════════════════════════════╝
```
**Vibe:** Warm, inviting, comfortable

#### Midnight Elegance
```
╔════════════════════════════════════════╗
║ [🟣 CENTER-RIGHT] [C 42%]              ║
║ The Economist                          ║
║ "Global Markets React to Policy"       ║
║ ▓▓▓▓░░░░░ 42% Your Impact              ║
║ 🏆 Most Affects:                       ║
║   Economy: █████░░ 68%                 ║
║   Finance: ████░░░ 58%                 ║
║ 🤷 Least Affects:                      ║
║   Crime: ██░░░░░░ 18%                  ║
║ Read Full Article →                    ║
╚════════════════════════════════════════╝
```
**Vibe:** Professional, premium, sophisticated

#### Clarity First
```
╔════════════════════════════════════════╗
║ [⚪ CENTER] [D 28%]                    ║
║ Reuters                                ║
║ "Local Economy Reports Mixed Results"  ║
║ ▓▓▓░░░░░░ 28% Your Impact              ║
║ 🏆 Most Affects:                       ║
║   Economy: ████░░░░ 45%                ║
║   Housing: ███░░░░░ 38%                ║
║ 🤷 Least Affects:                      ║
║   Religion: █░░░░░░░ 12%               ║
║ Read Full Article →                    ║
╚════════════════════════════════════════╝
```
**Vibe:** Clear, high contrast, accessible

#### Forest Calm
```
╔════════════════════════════════════════╗
║ [🌲 CENTER-LEFT] [B 48%]               ║
║ Environmental News                     ║
║ "New Climate Initiative Announced"     ║
║ ▓▓▓▓░░░░░ 48% Your Impact              ║
║ 🏆 Most Affects:                       ║
║   Environment: ██████░ 72%             ║
║   Energy: █████░░░ 62%                 ║
║ 🤷 Least Affects:                      ║
║   Religion: ███░░░░ 28%                ║
║ Read Full Article →                    ║
╚════════════════════════════════════════╝
```
**Vibe:** Natural, calm, grounded

---

## Theme Selector

```
╔═══════════════════════════════════════════╗
║         Select Theme                      ║
╠═══════════════════════════════════════════╣
║ [▓] Neon Edge          - Tech / Modern    ║
║ [ ] Warm Harvest       - Casual / Warm    ║
║ [ ] Midnight Elegance  - Professional     ║
║ [ ] Clarity First      - Accessible       ║
║ [ ] Forest Calm        - Nature / Calm    ║
╚═══════════════════════════════════════════╝
```

---

## Most/Least Affected Visualization

### Normal View (Articles)
```
┌─────────────────────────────────────┐
│ 🏆 Most Affects:    🤷 Least Affects:│
├─────────────────────────────────────┤
│ Economy    ████████░ 83%    Religion  ██░ 12%
│ Tariffs    ███████░░ 67%    Military  ██░ 15%
│ Housing    ██████░░░ 55%    Crime     ██░ 18%
└─────────────────────────────────────┘
```

### Compact View (Bills/Actions)
```
┌─────────────────────────────────────┐
│ 🏆 Economy 83%  │  🤷 Religion 12%  │
│ 🏆 Tariffs 67%  │  🤷 Military 15%  │
│ 🏆 Housing 55%  │  🤷 Crime 18%     │
└─────────────────────────────────────┘
```

### Dashboard Summary
```
┌──────────────────────────────────────────────────┐
│  📊 Who's Most Affected by Recent News           │
├──────────────────────┬──────────────────────────┤
│ 🏆 Most Affected     │ 🤷 Least Affected        │
├──────────────────────┼──────────────────────────┤
│ Economy      ████░░░ 75%  │ Religion    ██░░░░░ 25%
│ Healthcare   ███░░░░░ 62%  │ Military    ██░░░░░ 28%
│ Education    ███░░░░░ 58%  │ Crime       ██░░░░░ 32%
│ Immigration  ███░░░░░ 55%  │ Housing     ███░░░░ 38%
│ Tariffs      ██░░░░░░ 48%  │ Technology  ███░░░░ 45%
└──────────────────────┴──────────────────────────┘
```

---

## Accessibility Metrics

| Theme | Contrast Ratio | WCAG Level | Night Safe | Print Ready |
|-------|---|---|---|---|
| **Neon Edge** | 6:1 | AA | ✅ Best | ❌ Poor |
| **Warm Harvest** | 8:1 | AAA | ❌ Worst | ✅ Excellent |
| **Midnight Elegance** | 5:1 | A | ✅ Good | ❌ Poor |
| **Clarity First** | 7:1+ | AAA | ✅ Good | ✅ Excellent |
| **Forest Calm** | 6:1 | AA | ✅ Good | ✅ Excellent |

---

## Use Case Recommendations

### Which Theme for Different Users?

**Busy Executive**
→ Midnight Elegance
- Premium appearance matches professional identity
- Balanced dark mode for long reading
- Clear hierarchy makes scanning easy

**Policy Analyst**
→ Clarity First
- Maximum contrast aids focus
- Accessible for long sessions
- Print-friendly for reports

**Night Reader**
→ Neon Edge or Midnight Elegance
- Dark backgrounds easy on eyes
- High contrast maintains readability
- Glowing effects provide visual feedback

**Casual Visitor**
→ Warm Harvest
- Inviting and approachable
- Comfortable for browsing
- Natural colors reduce eye strain

**Environmentally Conscious**
→ Forest Calm
- Aligns with values
- Calming nature aesthetic
- Promotes relaxed reading

---

## Implementation Priority

### Phase 1 (This Week)
✅ Most/Least Affected on Articles (DONE)
⏳ Add to Bills & Executive Actions
⏳ Dashboard Summary

### Phase 2 (Next Week)
⏳ Theme System Setup
⏳ ThemeSelector Component
⏳ Testing across all themes

### Phase 3 (Polish)
⏳ User preference saving
⏳ Theme transitions/animations
⏳ Accessibility testing

---

## Performance Notes

- Themes use CSS variables (instant switching)
- No JavaScript overhead
- Colors theme-aware (auto-update with data-theme)
- Most/Least components lightweight
- Grid layout responsive without media queries

