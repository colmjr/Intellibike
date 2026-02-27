# Intellibike Radar Frontend — Proximity Visualization

A web-based radar display that visualizes nearby objects relative to the bicycle using distance and angle data. Objects are color-coded by proximity: red (< 1 m), yellow (1–3 m), grey (> 3 m).

## Setup

- [x] Initialize a frontend project in a `frontend/` directory (HTML + CSS + JS, no framework needed)
- [x] Create the entry point `index.html` with a canvas element for the radar display
- [x] Add a basic `style.css` for layout, dark background, and radar panel styling

## Mock Data Layer

- [x] Create `data.js` with a mock database of (angle, distance) pairs representing detected objects
- [x] Include a variety of entries: some < 1 m, some 1–3 m, some > 3 m to exercise all zones
- [x] Add a function to retrieve all current readings from the mock database

## Bike Model (Triangle Approximation)

- [x] In `radar.js`, define the bike as a triangle (three vertices) centered on the radar origin
- [x] Write a render function that draws the triangle on the canvas with a distinct fill/stroke
- [x] Scale the triangle so it is visually reasonable relative to the radar grid

## Radar Grid and Distance Rings

- [x] Draw concentric distance rings on the canvas (at minimum: 1 m, 3 m, and an outer boundary)
- [x] Label each ring with its distance
- [x] Color-code or style the zones: red fill/tint inside 1 m, yellow between 1–3 m, grey beyond 3 m
- [x] Draw angular guide lines (e.g., every 30° or 45°) for spatial reference

## Object Plotting

- [x] Convert each (angle, distance) pair from the mock database to (x, y) canvas coordinates
- [x] Draw each object as a dot on the radar
- [x] Color each dot based on its distance: red if < 1 m, yellow if 1–3 m, grey if > 3 m
- [x] Add a subtle glow or size variation so closer objects feel more prominent

## Interactivity and Polish

- [x] Add a legend explaining the color zones
- [x] Add a periodic refresh or animation loop that re-renders the radar (simulating live updates)
- [x] Optionally allow adding/removing mock data points via simple UI controls (button or input fields for angle + distance)

## Integration and Verification

- [x] Ensure the page loads cleanly with no console errors
- [x] Verify all three distance zones render correctly with sample data
- [x] Verify the bike triangle renders at the center of the radar
- [x] Test edge cases: object at 0°, object at 359°, object at exactly 1 m and 3 m boundaries
- [x] Run tests and verify
