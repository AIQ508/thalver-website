# THALVER AIRLINES — Design System

## Brand direction

THALVER uses a quiet, precise aviation identity built around deep navy, cool white, glacier blue and cyan. The declared brand reference is HSV `192 / 75 / 100` (approximately `#40D9FF`). The interface also uses the established `#7F9DFF` and `#9BE8F4` accents for contrast and hierarchy. The Stellar Sky Alliance keeps its supplied blue and black logo unchanged and remains visually distinct from THALVER.

The site represents a fictional aviation project. Fleet model names, member, airport and membership content must remain clearly identified as virtual world-building. Public fleet pages must list civil aircraft model names only; do not publish fleet counts, airline allocations, or special/military aircraft data.

## Color tokens

| Token | Value | Use |
|---|---|---|
| `--bg` | `#080D1B` | Main page background |
| `--panel` | `#101A30` | Panels and cards |
| `--panel2` | `#14213C` | Raised surfaces |
| `--white` | `#F3F6FF` | Primary text |
| `--muted` | `#9BAAC7` | Supporting text |
| `--blue` | `#7F9DFF` | Main UI accent |
| `--cyan` | `#9BE8F4` | Secondary accent and routes |
| Signature cyan | `#40D9FF` | Brand reference color |
| `--line` | `rgba(190,208,255,.13)` | Borders and dividers |

Alliance pages use the original logo image on a white field so its original colors remain legible. Do not recolor, redraw or substitute it for the THALVER primary logo.

## Typography

- UI font stack: `Inter`, `Segoe UI`, `Arial`, sans-serif.
- Body copy: 15px with 1.6 line height.
- Eyebrows and compact labels: 9–11px with expanded letter spacing.
- Page titles and hero titles use responsive `clamp()` sizes, medium or regular weight, and tight line height.
- Chinese text relaxes negative letter spacing for readability.

## Layout and spacing

- Main content width: 1,240px maximum, with 24px desktop side gutters and 15px mobile side gutters.
- Section spacing: 72px desktop, 52px mobile.
- Card grids use 16px gaps and collapse from three or four columns to two, then one where appropriate.
- Common card radius: 22px; controls use pill shapes or 12px form-field corners.
- Use clear alignment and open space. Avoid repeating the same card layout when a section benefits from a different composition.

## Components

- Buttons: high-contrast gradient primary action, transparent outlined secondary action, pill radius, visible keyboard focus.
- Filters: outlined pill buttons with `aria-pressed` and a visible active state.
- Fleet directory: civil aircraft model names only; no unit counts or airline assignment figures.
- Tables: right-aligned numeric values, left-aligned model names, horizontal scrolling on narrow screens.
- Forms: dark surface, clear labels, visible focus border, and a full-width mobile layout.
- Dialogs: native `<dialog>` with labelled heading and an explicit close action.
- Alliance member cards: equal visual weight; the THALVER group is one alliance member.

## Motion

- Page entrance: a short 450ms fade with a slight vertical offset.
- Control feedback: approximately 220ms for color, border and transform.
- Avoid continuous motion, scroll hijacking and large parallax effects.
- Honour `prefers-reduced-motion: reduce`; disable smooth scrolling and reduce animation and transition duration.

## Responsive breakpoints

- `1100px`: tablet header may wrap.
- `900px`: compact navigation and two-column card grids.
- `650px`: mobile navigation, single-column primary content, reduced page gutters and stacked forms.

## Accessibility rules

- Keep the skip link, semantic landmarks, heading order and keyboard-operable controls.
- Keep the 2px `:focus-visible` outline; do not remove it for visual polish.
- Provide meaningful alternative text for logos and illustrations.
- Preserve readable contrast and do not communicate status by color alone.
- Mark abstract network artwork as illustrative and never present it as geographic airport data.
- Keep virtual service and membership disclaimers near the relevant content.
