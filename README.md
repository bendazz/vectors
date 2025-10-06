# Vectors 101 — Interactive Vector Drawer

A tiny, framework-free web app to help students visualize 2D vectors. Enter coordinates and see the vector drawn from the origin with axes, grid, and projections. You can also generate a random vector.

## Features
- Light theme, accessible contrast
- Plain HTML/CSS/JS — no build step
- Auto-scaling axes so the vector fits the canvas
- Crisp rendering on high-DPI displays
- Random vector button for quick exploration

## Files
- `index.html` — main page
- `styles.css` — light theme styles
- `script.js` — drawing logic (canvas)

## How to run
Open `index.html` directly in your browser, or serve the folder with any static server.

Optional: using Python's simple server

```bash
python3 -m http.server 8080
```

Then visit http://localhost:8080/

## Next ideas
- Show magnitude |v| and angle θ
- Decompose into unit vector and magnitude
- Allow dragging the tip to update coordinates
- Add vector addition/subtraction with multiple arrows