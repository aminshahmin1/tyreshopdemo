# AHMAD TYRES

Premium racing-inspired tyre shop website built with HTML5, CSS3, and vanilla JavaScript.

## Project Structure

```text
ahmad-tyres/
  index.html
  styles.css
  script.js
  README.md
  assets/
    images/
    icons/
    fonts/
    backgrounds/
    textures/
```

## Features

- Sticky glassmorphism header with responsive fullscreen mobile menu
- Full-screen F1-inspired hero with oversized background branding
- Floating dashboard-style service cards and telemetry widgets
- Pit stop service grid
- Touch-friendly tyre carousel with drag, swipe, and arrow controls
- Online tyre purchase form with live totals, buyer details, vehicle details, and appointment slot
- Dummy payment gateway simulation with generated payment reference
- Unique traceable order numbers saved in `localStorage` for workshop lookup
- Cinematic gallery using CSS placeholders ready for real photography
- Scroll reveal animations, hover lifts, red glow accents, and reduced-motion support
- Fully responsive layout for desktop, tablet, and mobile
- GitHub Pages compatible with no build tools or backend

## Assets

The current design uses CSS-generated automotive placeholders, carbon textures, tread patterns, and dashboard graphics so the page has no broken paths. Replace the placeholder blocks with real imagery later by adding files to:

- `assets/images`
- `assets/backgrounds`
- `assets/textures`
- `assets/icons`
- `assets/fonts`

## Run Locally

Open `index.html` directly in a browser, or serve the folder with any static file server.

```bash
python -m http.server 8765
```

Then visit `http://127.0.0.1:8765/`.
