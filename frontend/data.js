/**
 * data.js — Mock database of (angle, distance) detection pairs.
 *
 * Angle: degrees, 0° = directly ahead (12 o'clock), clockwise.
 * Distance: meters from the bike center.
 */

const MockDatabase = (() => {
  // Default dataset exercising all three zones
  const defaultData = [
    // Danger zone (< 1 m)
    { angle: 45,  distance: 0.4 },
    { angle: 150, distance: 0.7 },
    { angle: 270, distance: 0.9 },
    { angle: 0,   distance: 0.5 },   // edge case: 0°

    // Caution zone (1–3 m)
    { angle: 90,  distance: 1.0 },    // boundary: exactly 1 m
    { angle: 120, distance: 1.8 },
    { angle: 200, distance: 2.5 },
    { angle: 310, distance: 2.9 },
    { angle: 30,  distance: 1.5 },

    // Safe zone (> 3 m)
    { angle: 60,  distance: 3.0 },    // boundary: exactly 3 m
    { angle: 180, distance: 4.2 },
    { angle: 240, distance: 5.0 },
    { angle: 330, distance: 3.5 },
    { angle: 359, distance: 4.8 },   // edge case: 359°
  ];

  // Current active readings (mutable)
  let readings = JSON.parse(JSON.stringify(defaultData));

  return {
    /** Get all current readings. Returns a shallow copy. */
    getReadings() {
      return readings.map(r => ({ ...r }));
    },

    /** Add a new detection point. */
    addReading(angle, distance) {
      // Normalize angle to 0–359
      const a = ((angle % 360) + 360) % 360;
      const d = Math.max(0, distance);
      readings.push({ angle: a, distance: d });
    },

    /** Remove all readings. */
    clearReadings() {
      readings = [];
    },

    /** Reset to the default mock dataset. */
    resetToDefault() {
      readings = JSON.parse(JSON.stringify(defaultData));
    },

    /** Get counts by zone. */
    getZoneCounts() {
      let danger = 0, caution = 0, safe = 0;
      for (const r of readings) {
        if (r.distance < 1) danger++;
        else if (r.distance <= 3) caution++;
        else safe++;
      }
      return { danger, caution, safe, total: readings.length };
    }
  };
})();
