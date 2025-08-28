# Margdarshak AI (Static Prototype)

This is a static prototype of the Margdarshak AI website with multiple landing pages and shared styling.

## Getting Started

- Open `index.html` in your browser.
- Subpages:
  - `institutions.html`
  - `professionals.html`
  - `students.html`
  - `login.html`
  - `signup.html`

## Structure

- `index.html`: Main landing page with hero, features, stats, dashboard, resources, CTA.
- `styles.css`: Global theme and components used across all pages.
- `script.js`: Lightweight interactivity (animations, nav, counters, sidebar).
- `login.html` and `login-styles.css`: Auth UI (login).
- `signup.html`: Sign-up form (reuses login styles).

## Navigation

- Header Login and Sign Up buttons on `index.html` route to `login.html` and `signup.html`.
- Logos on subpages link back to `index.html`.

## Notes

- This prototype uses CDN assets (Google Fonts, Font Awesome, Chart.js).
- No backend is wired; forms show basic front-end handling. Replace with real endpoints later.
