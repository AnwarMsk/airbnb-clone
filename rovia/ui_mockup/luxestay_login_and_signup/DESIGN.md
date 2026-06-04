---
name: Premium Short-Term Rental Design System
colors:
  surface: '#fcf9f8'
  surface-dim: '#dcd9d9'
  surface-bright: '#fcf9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f2'
  surface-container: '#f0eded'
  surface-container-high: '#eae7e7'
  surface-container-highest: '#e5e2e1'
  on-surface: '#1c1b1b'
  on-surface-variant: '#59413e'
  inverse-surface: '#313030'
  inverse-on-surface: '#f3f0ef'
  outline: '#8d706d'
  outline-variant: '#e1bfbb'
  surface-tint: '#b12b27'
  primary: '#ae2925'
  on-primary: '#ffffff'
  primary-container: '#d0423a'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffb4ab'
  secondary: '#386569'
  on-secondary: '#ffffff'
  secondary-container: '#b9e8eb'
  on-secondary-container: '#3c6a6d'
  tertiary: '#5d5c5a'
  on-tertiary: '#ffffff'
  tertiary-container: '#767472'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad6'
  primary-fixed-dim: '#ffb4ab'
  on-primary-fixed: '#410002'
  on-primary-fixed-variant: '#8f1013'
  secondary-fixed: '#bcebee'
  secondary-fixed-dim: '#a0cfd2'
  on-secondary-fixed: '#002022'
  on-secondary-fixed-variant: '#1e4d50'
  tertiary-fixed: '#e5e2df'
  tertiary-fixed-dim: '#c9c6c3'
  on-tertiary-fixed: '#1c1b1a'
  on-tertiary-fixed-variant: '#484745'
  background: '#fcf9f8'
  on-background: '#1c1b1b'
  surface-variant: '#e5e2e1'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  gutter-desktop: 32px
  margin-desktop: 64px
  gutter-mobile: 16px
  margin-mobile: 20px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
  stack-xl: 64px
---

## Brand & Style

The brand personality is rooted in **modern hospitality**: sophisticated yet approachable, professional yet warm. The design system prioritizes a "high-end sanctuary" feel, aimed at travelers who value aesthetics and seamless utility. 

The visual style is **refined Minimalism** with a touch of **warmth**. It leverages heavy whitespace to reduce cognitive load and high-quality typography to establish authority. The interface avoids clutter, using generous padding and subtle transitions to evoke a sense of calm and luxury. Every interaction should feel intentional, frictionless, and premium.

## Colors

The palette is anchored by a sophisticated **Coral** primary accent, chosen to feel vibrant and welcoming without being aggressive. This is balanced by a **Deep Teal** secondary color used for high-contrast elements or status-driven accents.

The background is never pure white; instead, it utilizes **Soft Whites** and **Warm Neutrals** (Greige) to soften the screen's glare and provide a more "tactile" or "editorial" feel. Text is rendered in a deep Charcoal rather than black to maintain a premium, softer contrast.

- **Primary (Coral):** Used for CTA buttons, active states, and brand highlights.
- **Secondary (Teal):** Used for secondary actions, deep-link icons, or success indicators.
- **Tertiary (Warm Neutral):** Used for section backgrounds, card surfaces, and subtle separation.
- **Neutral:** Used for body text, headers, and structural borders.

## Typography

This design system utilizes **Inter** exclusively to achieve a systematic, clean, and highly legible look. The typographic hierarchy is designed for high scanning efficiency, which is critical for property listings and booking details.

- **Scale:** Use tight tracking (letter-spacing) on larger headlines to create a more compact, premium editorial feel.
- **Weight:** Reserve 700 weight for Display sizes and 600 for Headlines. Body text should remain at 400 for maximum readability.
- **Color:** Use 100% opacity for primary headings and 70% opacity for secondary body text to create hierarchy without introducing too many new colors.

## Layout & Spacing

The design system uses a **12-column fluid grid** for desktop and a **4-column fluid grid** for mobile. 

The layout philosophy is defined by **generous whitespace**. Elements are grouped using a stack-based approach with an 8px base unit. 
- **Desktop:** 32px gutters provide a "breathable" feel between property cards and UI components.
- **Content Max-Width:** 1280px for standard pages, while search results may use a wider 1440px canvas.
- **Safe Zones:** Use `stack-xl` (64px) to separate major sections, such as "Recommended Stays" and "Explore Destinations," to reinforce the minimalist aesthetic.

## Elevation & Depth

To maintain a clean and bright aesthetic, depth is created through **Ambient Shadows** and **Tonal Layers** rather than heavy borders.

- **Surfaces:** Most surfaces use a subtle `tertiary` background color to separate them from the main canvas.
- **Shadows:** Use a "Soft Float" shadow for interactive cards and modals: `0px 4px 20px rgba(0, 0, 0, 0.05)`. This shadow should be nearly imperceptible, adding just enough depth to signify interactivity.
- **Active States:** When an item is hovered, the shadow should slightly expand and soften further (`0px 8px 30px rgba(0, 0, 0, 0.08)`) to create a "lifting" effect.

## Shapes

The design system uses a **Rounded** shape language to evoke friendliness and safety. 
- **Standard UI elements** (Inputs, Buttons, Small Cards) use a **16px** (1rem) corner radius.
- **Large containers** (Property Hero images, Modal windows) use **24px** (1.5rem) to emphasize the soft, modern aesthetic.
- **Interactive pills** (Filters, Category chips) may use a full pill radius to differentiate them from functional inputs.

## Components

### Buttons
Primary buttons use the Coral background with white text and a 16px radius. They should have a minimum height of 48px to ensure accessibility. Secondary buttons use a ghost style with a subtle neutral border.

### Cards
Property cards are the core component. They feature 16px rounded corners on the image and container. No border; use the "Soft Float" shadow on hover. Content within cards (price, rating, title) should use `stack-sm` spacing.

### Input Fields
Search bars and booking inputs use a 16px radius with a light neutral fill (#F2F2F2) rather than a border. On focus, the background turns white with a 1px primary coral border.

### Chips & Filters
Horizontal scrolling chips for property categories (e.g., "Beachfront," "Cabins") should use 12px font size, 600 weight, and a full pill-shaped radius.

### Icons
Use a consistent 2px stroke weight for all icons. Icons should be sleek and linear, never filled unless in an active state. Maintain a consistent 24x24px bounding box for all primary navigation icons.