# Frontend Redesign: "NEON NOIR" Design Specification

## Design Philosophy

**"NEON NOIR"** - インサイダーゲームの感情体験を増幅する独自のビジュアルアイデンティティ。

### Why This Direction?

| Aspect | Current Problem | Neon Noir Solution |
|--------|-----------------|-------------------|
| **Mystery** | No atmosphere | Dark backgrounds create suspense |
| **Tension** | Flat, neutral UI | Dramatic glows and reveals |
| **Revelation** | Plain text changes | Animated, glowing dramatic moments |
| **Gaming Feel** | Generic app look | Vibrant neon accents, arcade energy |

### Core Visual Pillars

1. **DARK BASE** - Rich blacks with subtle purple undertones (not pure black)
2. **NEON ACCENTS** - Cyan for Citizens, Magenta for Insider, Gold for highlights
3. **GLOW EFFECTS** - Elements emit light via colored box-shadows
4. **ANGULAR GEOMETRY** - Shapes suggesting intrigue and tension
5. **DRAMATIC REVEALS** - High-impact animations for key moments

---

## Color System (OKLCH)

### Base Palette - Dark Theme

```css
:root {
  /* Deep backgrounds */
  --bg-deep: oklch(0.12 0.02 280);        /* Navy-black with purple tint */
  --bg-surface: oklch(0.16 0.02 280);     /* Card backgrounds */
  --bg-elevated: oklch(0.20 0.02 280);    /* Modals, elevated elements */

  /* Text */
  --text-primary: oklch(0.95 0 0);        /* Near-white */
  --text-secondary: oklch(0.65 0.02 280); /* Muted with tint */
  --text-muted: oklch(0.50 0.02 280);     /* Subtle text */

  /* Neon Accents (HIGH CHROMA) */
  --neon-cyan: oklch(0.85 0.20 195);      /* Citizen - safe, cool */
  --neon-magenta: oklch(0.70 0.25 350);   /* Insider - danger, hot */
  --neon-gold: oklch(0.80 0.18 85);       /* Highlights, important */
  --neon-lime: oklch(0.85 0.22 130);      /* Success, correct */
  --neon-red: oklch(0.65 0.25 25);        /* Error, urgent */

  /* Glow Colors (50% opacity for shadows) */
  --glow-cyan: oklch(0.70 0.25 195 / 0.5);
  --glow-magenta: oklch(0.60 0.30 350 / 0.5);
  --glow-gold: oklch(0.70 0.22 85 / 0.5);
  --glow-lime: oklch(0.70 0.25 130 / 0.5);
}
```

### Semantic Color Mapping

| Context | Color | Usage |
|---------|-------|-------|
| **Citizen** | `--neon-cyan` | Role display, citizen-related UI |
| **Insider** | `--neon-magenta` | Role display, danger indicators |
| **Success** | `--neon-lime` | Correct answers, positive feedback |
| **Warning** | `--neon-gold` | Timer warning, important highlights |
| **Error** | `--neon-red` | Urgent timer, errors |
| **Primary Action** | `--neon-cyan` | Main buttons, CTAs |

---

## Typography

### Font Stack

```tsx
// layout.tsx
import { Rajdhani, Geist, Geist_Mono } from "next/font/google";

const rajdhani = Rajdhani({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
```

### Type Scale

| Element | Font | Size | Weight | Style |
|---------|------|------|--------|-------|
| **Game Title** | Rajdhani | 4xl-6xl | Bold | Uppercase, tracking-wider |
| **Role Name** | Rajdhani | 4xl-5xl | Bold | Glow effect, uppercase |
| **Section Header** | Rajdhani | xl-2xl | SemiBold | - |
| **Card Title** | Rajdhani | lg-xl | SemiBold | - |
| **Body Text** | Geist Sans | base | Regular | - |
| **Timer** | Geist Mono | 2xl-3xl | Bold | Tabular nums |
| **Label/Caption** | Geist Sans | sm | Medium | - |

### Text Glow Effect

```css
.text-glow-cyan {
  text-shadow: 0 0 10px var(--glow-cyan),
               0 0 20px var(--glow-cyan),
               0 0 40px var(--glow-cyan);
}

.text-glow-magenta {
  text-shadow: 0 0 10px var(--glow-magenta),
               0 0 20px var(--glow-magenta),
               0 0 40px var(--glow-magenta);
}
```

---

## Animation System

### High-Impact Moments

1. **Role Reveal** (Most Dramatic)
   - Card fades in from darkness with scale
   - Role text glows intensely then settles
   - Insider: pulsing magenta, ominous feel
   - Citizen: calm cyan glow

2. **Result Announcement** (Climax)
   - Winner scales up with glow burst
   - Vote counts animate up sequentially
   - Insider reveal dramatic fade

3. **Page Transitions**
   - Cards stagger-reveal on load
   - Smooth fade transitions between phases

### Animation Classes

```css
/* Entrances */
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}

@keyframes glowReveal {
  0% { opacity: 0; filter: blur(10px); }
  50% { opacity: 1; filter: blur(0); }
  100% { opacity: 1; }
}

/* Continuous */
@keyframes neonPulse {
  0%, 100% { box-shadow: 0 0 5px var(--glow-cyan), 0 0 10px var(--glow-cyan); }
  50% { box-shadow: 0 0 15px var(--glow-cyan), 0 0 30px var(--glow-cyan); }
}

@keyframes urgentPulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.8; transform: scale(1.05); }
}

/* Utilities */
.animate-fade-in-up { animation: fadeInUp 0.5s ease-out forwards; }
.animate-scale-in { animation: scaleIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); }
.animate-glow-reveal { animation: glowReveal 0.8s ease-out forwards; }
.animate-neon-pulse { animation: neonPulse 2s ease-in-out infinite; }
.animate-urgent-pulse { animation: urgentPulse 0.5s ease-in-out infinite; }

/* Stagger delays */
.stagger-1 { animation-delay: 0.1s; }
.stagger-2 { animation-delay: 0.2s; }
.stagger-3 { animation-delay: 0.3s; }
.stagger-4 { animation-delay: 0.4s; }
.stagger-5 { animation-delay: 0.5s; }

/* Accessibility */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Component Specifications

### Card

**Current:** White background, subtle border
**New:** Dark glass with optional glow

```tsx
// Variants
const cardVariants = {
  default: "bg-bg-surface/80 backdrop-blur-md border border-white/10",
  elevated: "bg-bg-elevated/90 backdrop-blur-lg border border-white/15 shadow-lg",
  citizen: "bg-bg-surface/80 border border-neon-cyan/30 shadow-[0_0_20px_var(--glow-cyan)]",
  insider: "bg-bg-surface/80 border border-neon-magenta/30 shadow-[0_0_20px_var(--glow-magenta)]",
  success: "bg-bg-surface/80 border border-neon-lime/30 shadow-[0_0_15px_var(--glow-lime)]",
}
```

### Button

**Current:** Solid primary, basic hover
**New:** Neon glow, satisfying interactions

```tsx
const buttonVariants = {
  neon: `
    bg-neon-cyan text-bg-deep font-semibold
    shadow-[0_0_10px_var(--glow-cyan)]
    hover:shadow-[0_0_20px_var(--glow-cyan),0_0_40px_var(--glow-cyan)]
    hover:scale-[1.02]
    active:scale-[0.98]
    transition-all duration-200
  `,
  danger: `
    bg-neon-magenta text-white font-semibold
    shadow-[0_0_10px_var(--glow-magenta)]
    hover:shadow-[0_0_20px_var(--glow-magenta)]
    hover:scale-[1.02]
    active:scale-[0.98]
  `,
  ghost: `
    bg-transparent border border-neon-cyan/50 text-neon-cyan
    hover:bg-neon-cyan/10 hover:border-neon-cyan
    hover:shadow-[0_0_10px_var(--glow-cyan)]
  `,
  outline: `
    bg-transparent border border-white/20 text-text-primary
    hover:bg-white/5 hover:border-white/40
  `,
}
```

### Input

**Current:** Light background, subtle border
**New:** Dark with neon focus

```tsx
// Styling
`
  bg-bg-surface border border-white/10 text-text-primary
  placeholder:text-text-muted
  focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/20
  focus:shadow-[0_0_10px_var(--glow-cyan)]
  transition-all duration-200
`
```

### Timer

**Current:** Colored text only
**New:** Circular with glow ring

```tsx
interface TimerProps {
  timeRemaining: number;
  status: 'normal' | 'warning' | 'urgent';
}

// Visual treatment by status
const timerStyles = {
  normal: "text-neon-cyan ring-neon-cyan/30",
  warning: "text-neon-gold ring-neon-gold/30 animate-neon-pulse",
  urgent: "text-neon-red ring-neon-red/50 animate-urgent-pulse",
}
```

### Player Avatar

**New component** - Visual identity for players

```tsx
// Circular avatar with initial
// Background: gradient seeded by player name
// Optional glow ring for active/selected state
<div className="
  w-10 h-10 rounded-full
  bg-gradient-to-br from-neon-cyan/30 to-neon-magenta/30
  flex items-center justify-center
  text-text-primary font-bold
  ring-2 ring-white/10
">
  {initial}
</div>
```

---

## Screen-by-Screen Specifications

### 1. Name Form (Entry)

```
┌────────────────────────────────────────┐
│                                        │
│     ╔══════════════════════════╗      │
│     ║   INSIDER GAME           ║      │  ← Rajdhani Bold, glow
│     ║   インサイダーゲーム        ║      │
│     ╚══════════════════════════╝      │
│                                        │
│     ┌──────────────────────────┐      │
│     │ ニックネーム              │      │  ← Dark input
│     │ ░░░░░░░░░░░░░░░░░░░░░░   │      │
│     └──────────────────────────┘      │
│                                        │
│     ┌──────────────────────────┐      │
│     │      参 加 す る          │      │  ← Neon cyan button
│     └──────────────────────────┘      │
│                                        │
└────────────────────────────────────────┘
```

### 2. Role Reveal (Dramatic Moment)

**Citizen:**
```
┌────────────────────────────────────────┐
│                                        │
│      ╭─────────────────────────╮      │
│      │    あなたの役職          │      │
│      │                          │      │
│      │        市  民            │      │  ← CITIZEN in cyan
│      │                          │      │     with glow effect
│      │   質問してお題を当てましょう │      │
│      │                          │      │
│      │   [ 確 認 ]              │      │  ← Cyan neon button
│      ╰─────────────────────────╯      │
│                 ↑                      │
│        Card has cyan glow             │
└────────────────────────────────────────┘
```

**Insider:**
```
┌────────────────────────────────────────┐
│                                        │
│      ╭─────────────────────────╮      │
│      │    あなたの役職          │      │
│      │                          │      │
│      │     インサイダー          │      │  ← INSIDER in magenta
│      │                          │      │     with pulsing glow
│      │   ┌───────────────────┐  │      │
│      │   │  お題: ライオン    │  │      │  ← Topic revealed
│      │   └───────────────────┘  │      │
│      │                          │      │
│      │   [ 確 認 ]              │      │  ← Magenta button
│      ╰─────────────────────────╯      │
│                 ↑                      │
│        Card has magenta glow          │
└────────────────────────────────────────┘
```

### 3. Result Screen

```
┌────────────────────────────────────────┐
│                                        │
│     ╔══════════════════════════╗      │
│     ║   市民チームの勝利!       ║      │  ← Cyan glow, animated
│     ╚══════════════════════════╝      │
│                                        │
│     ┌──────────────────────────┐      │
│     │  正解: ライオン           │      │  ← Gold accent
│     └──────────────────────────┘      │
│                                        │
│     ┌──────────────────────────┐      │
│     │  インサイダーは...       │      │
│     │                          │      │
│     │      田中太郎             │      │  ← Magenta reveal
│     └──────────────────────────┘      │
│                                        │
│     ┌──────────────────────────┐      │
│     │  投票結果                │      │
│     │  ○ 田中太郎  ████ 3票     │      │  ← Vote bars animate
│     │  ○ 佐藤花子  ██ 2票       │      │
│     └──────────────────────────┘      │
│                                        │
│     [ 再戦する ]  [ ロビーに戻る ]    │
└────────────────────────────────────────┘
```

---

## Background Treatment

### Recommended: Mesh Gradient

```css
body {
  background-color: var(--bg-deep);
  background-image:
    radial-gradient(at 20% 30%, oklch(0.20 0.05 280 / 0.5) 0%, transparent 50%),
    radial-gradient(at 80% 70%, oklch(0.18 0.04 350 / 0.3) 0%, transparent 50%);
}
```

### Alternative: Subtle Grid Pattern

```css
body {
  background-color: var(--bg-deep);
  background-image:
    linear-gradient(var(--bg-surface) 1px, transparent 1px),
    linear-gradient(90deg, var(--bg-surface) 1px, transparent 1px);
  background-size: 40px 40px;
}
```

---

## Quality Checklist

- [ ] All colors use OKLCH with proper chroma (not grayscale)
- [ ] Rajdhani font loads correctly for display text
- [ ] Dark theme is default
- [ ] All buttons have glow on hover
- [ ] Cards have glass morphism effect
- [ ] Role reveal has dramatic animation
- [ ] Timer has visual urgency states
- [ ] `prefers-reduced-motion` respected
- [ ] Tests pass: `npm run test:ci`
- [ ] Build succeeds: `npm run build`

---

## Related Documents

- **Tasks**: [tasks.md](./tasks.md)
- **GitHub Issues**: #91-#98
