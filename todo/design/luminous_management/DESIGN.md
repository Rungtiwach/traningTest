---
name: Luminous Management
colors:
  surface: '#fbf9f8'
  surface-dim: '#dbd9d9'
  surface-bright: '#fbf9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f3f3'
  surface-container: '#efeded'
  surface-container-high: '#eae8e7'
  surface-container-highest: '#e4e2e2'
  on-surface: '#1b1c1c'
  on-surface-variant: '#4f4446'
  inverse-surface: '#303030'
  inverse-on-surface: '#f2f0f0'
  outline: '#817476'
  outline-variant: '#d3c3c5'
  surface-tint: '#78555e'
  primary: '#78555e'
  on-primary: '#ffffff'
  primary-container: '#ffd1dc'
  on-primary-container: '#7a5761'
  inverse-primary: '#e7bbc6'
  secondary: '#516161'
  on-secondary: '#ffffff'
  secondary-container: '#d4e6e5'
  on-secondary-container: '#576867'
  tertiary: '#625f50'
  on-tertiary: '#ffffff'
  tertiary-container: '#e2ddcb'
  on-tertiary-container: '#646152'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffd9e2'
  primary-fixed-dim: '#e7bbc6'
  on-primary-fixed: '#2d141c'
  on-primary-fixed-variant: '#5e3e47'
  secondary-fixed: '#d4e6e5'
  secondary-fixed-dim: '#b8cac9'
  on-secondary-fixed: '#0e1e1e'
  on-secondary-fixed-variant: '#3a4a49'
  tertiary-fixed: '#e8e2d0'
  tertiary-fixed-dim: '#ccc6b5'
  on-tertiary-fixed: '#1e1c11'
  on-tertiary-fixed-variant: '#4a4739'
  background: '#fbf9f8'
  on-background: '#1b1c1c'
  surface-variant: '#e4e2e2'
typography:
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1.4'
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.4'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 48px
  xl: 80px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 64px
---

## Brand & Style
The design system evolves into a "Cute Minimalist" aesthetic, blending the clarity of enterprise software with a warm, approachable personality. The target audience includes modern teams who value mental clarity and a stress-free workspace. 

The visual narrative is driven by **soft minimalism**: high levels of whitespace, reduced visual noise, and subtle, rounded forms. It avoids the coldness of traditional corporate tools by introducing a "kawaii" sensibility—expressed through generous proportions, a gentle pastel palette, and playful but disciplined motion. The emotional response should be one of "calm delight."

## Colors
The palette is built on "Mochi Pastels"—soft, desaturated hues that provide a sense of comfort without sacrificing accessibility.

- **Primary (Soft Pink):** Used for primary actions and brand moments. It is warm and inviting.
- **Secondary (Mint Green):** Used for success states, secondary accents, and balance.
- **Tertiary (Warm Beach):** Used for subtle background containers and highlighting non-interactive informational areas.
- **Neutral:** A soft charcoal-grey instead of pure black is used for typography to maintain high readability while softening the visual "bite."

Backgrounds should remain primarily white (`#FFFFFF`) to ensure the minimalist feel, with pastels used as functional accents or soft surface washes.

## Typography
This design system utilizes **Plus Jakarta Sans** for its inherent friendliness and modern, geometric clarity. The "cute" factor is achieved through slightly tighter letter-spacing on headlines and generous line-heights for body text to ensure a breezy, open feel.

Headlines should be bold and impactful, acting as anchors in the minimalist layout. Body text is kept clean and legible with ample vertical breathing room. Avoid all-caps styling to keep the tone conversational and gentle.

## Layout & Spacing
The layout follows a **Fluid Grid** model with significantly increased internal padding to emphasize the minimalist theme. 

- **Breathing Room:** Use the `lg` (48px) and `xl` (80px) spacing units to separate major sections. The goal is "less on screen, more space to think."
- **Grid:** A 12-column grid for desktop with 24px gutters. For mobile, shift to a single-column layout with 16px side margins.
- **Alignment:** Content should be centered in large viewports to maintain a "contained" and tidy appearance.

## Elevation & Depth
Depth is created through **Ambient Shadows** and **Tonal Layers** rather than heavy borders or dark drop-shadows.

- **Shadows:** Use extremely soft, low-opacity shadows (e.g., `rgba(0, 0, 0, 0.04)`) with high blur radii (20px+) to make elements appear as if they are floating gently on a cloud.
- **Layers:** Use the Tertiary color (Warm Beach) or Secondary color (Mint) as a flat background fill for cards to distinguish them from the main page background without needing a border.
- **Outlines:** If a border is required, use a 1px weight in a color only slightly darker than the background (e.g., a very pale grey or a darkened version of the pastel).

## Shapes
Shapes are highly approachable and soft. The system avoids sharp corners entirely.

The **Rounded** setting (0.5rem base) applies to most small components, while larger containers like cards and modals should use `rounded-xl` (1.5rem) to enhance the "cute" and "friendly" aesthetic. Buttons may occasionally use a full pill-shape (circular ends) for primary calls to action.

## Components
- **Buttons:** Large, "squishy" appearance. Use Primary Pink for main actions with white text. Use 0.5rem padding top/bottom and 1.5rem left/right. 
- **Chips:** Always pill-shaped. Use Secondary Mint or Tertiary Beach backgrounds with a slightly darker text color for a soft-label look.
- **Lists:** High row height (64px+) with generous horizontal padding. Use soft dividers or simply whitespace to separate items.
- **Input Fields:** Thick 2px borders in a very light grey that turn Primary Pink on focus. Backgrounds should be pure white.
- **Cards:** No borders. Use the softest ambient shadow and `rounded-xl` corners. 
- **Checkboxes/Radios:** Slightly oversized (20px) to make them feel more tactile and friendly. Use the Secondary color for the "checked" state.
- **Illustrations:** Use "Spot Illustrations" with thin lines and pastel fills to reinforce the cute, minimalist narrative.