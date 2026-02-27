/**
 * radar.js — Radar rendering engine for Intellibike.
 *
 * Draws the radar grid, distance rings, bike triangle, and detected objects
 * onto a <canvas> element.
 */

const Radar = (() => {
  // ─── Configuration ───────────────────────────────────────────────
  const MAX_DISTANCE = 6;          // meters — outer boundary of the radar
  const RING_DISTANCES = [1, 3, MAX_DISTANCE]; // distance rings to draw
  const ANGLE_GUIDES = 12;         // number of angular guide lines (every 30°)

  // Zone colors
  const COLORS = {
    danger:      'rgba(239, 68, 68, 1)',     // red
    dangerGlow:  'rgba(239, 68, 68, 0.45)',
    dangerFill:  'rgba(239, 68, 68, 0.06)',
    caution:     'rgba(234, 179, 8, 1)',      // yellow
    cautionGlow: 'rgba(234, 179, 8, 0.35)',
    cautionFill: 'rgba(234, 179, 8, 0.04)',
    safe:        'rgba(107, 114, 128, 1)',    // grey
    safeGlow:    'rgba(107, 114, 128, 0.25)',
    safeFill:    'rgba(107, 114, 128, 0.03)',
    grid:        'rgba(100, 116, 139, 0.25)',
    gridText:    'rgba(148, 163, 184, 0.7)',
    bikeFill:    'rgba(59, 130, 246, 0.35)',
    bikeStroke:  'rgba(96, 165, 250, 0.9)',
    background:  '#0f172a',
    sweepLine:   'rgba(59, 130, 246, 0.15)',
  };

  // Bike triangle size in meters (approximate a real bike ~1.7 m long, ~0.6 m wide)
  const BIKE_LENGTH = 0.45;  // half-length from center (nose to center)
  const BIKE_WIDTH  = 0.18;  // half-width at the rear

  // ─── State ───────────────────────────────────────────────────────
  let canvas, ctx;
  let centerX, centerY, radarRadius;
  let sweepAngle = 0; // for animation

  // ─── Initialization ──────────────────────────────────────────────
  function init(canvasElement) {
    canvas = canvasElement;
    ctx = canvas.getContext('2d');
    _recalcLayout();
  }

  function _recalcLayout() {
    centerX = canvas.width / 2;
    centerY = canvas.height / 2;
    radarRadius = Math.min(centerX, centerY) - 30; // leave margin for labels
  }

  // ─── Coordinate conversion ───────────────────────────────────────
  /** Convert distance in meters to pixel radius on the radar. */
  function distToPixel(distMeters) {
    return (distMeters / MAX_DISTANCE) * radarRadius;
  }

  /**
   * Convert (angle°, distance m) to canvas (x, y).
   * 0° = up (12 o'clock), clockwise positive.
   */
  function polarToCanvas(angleDeg, distMeters) {
    const rad = (angleDeg - 90) * (Math.PI / 180); // rotate so 0° is up
    const r = distToPixel(distMeters);
    return {
      x: centerX + r * Math.cos(rad),
      y: centerY + r * Math.sin(rad),
    };
  }

  // ─── Zone helpers ────────────────────────────────────────────────
  function getZone(distance) {
    if (distance < 1) return 'danger';
    if (distance <= 3) return 'caution';
    return 'safe';
  }

  function getDotColor(zone) {
    return COLORS[zone];
  }

  function getGlowColor(zone) {
    return COLORS[zone + 'Glow'];
  }

  // ─── Drawing: background ─────────────────────────────────────────
  function _drawBackground() {
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // ─── Drawing: zone fills (concentric circles with tinted backgrounds) ──
  function _drawZoneFills() {
    // Draw from outermost to innermost so inner fills overlay outer
    const zones = [
      { dist: MAX_DISTANCE, fill: COLORS.safeFill },
      { dist: 3,            fill: COLORS.cautionFill },
      { dist: 1,            fill: COLORS.dangerFill },
    ];

    for (const zone of zones) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, distToPixel(zone.dist), 0, Math.PI * 2);
      ctx.fillStyle = zone.fill;
      ctx.fill();
    }
  }

  // ─── Drawing: angular guide lines ────────────────────────────────
  function _drawAngularGuides() {
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 0.5;

    for (let i = 0; i < ANGLE_GUIDES; i++) {
      const angleDeg = (360 / ANGLE_GUIDES) * i;
      const outer = polarToCanvas(angleDeg, MAX_DISTANCE);

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(outer.x, outer.y);
      ctx.stroke();
    }
  }

  // ─── Drawing: distance rings ─────────────────────────────────────
  function _drawDistanceRings() {
    for (const dist of RING_DISTANCES) {
      const r = distToPixel(dist);

      // Ring stroke
      ctx.beginPath();
      ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
      if (dist === 1) {
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.35)';
        ctx.lineWidth = 1.5;
      } else if (dist === 3) {
        ctx.strokeStyle = 'rgba(234, 179, 8, 0.3)';
        ctx.lineWidth = 1.5;
      } else {
        ctx.strokeStyle = COLORS.grid;
        ctx.lineWidth = 1;
      }
      ctx.stroke();

      // Label
      ctx.fillStyle = COLORS.gridText;
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${dist} m`, centerX + r + 4, centerY);
    }
  }

  // ─── Drawing: sweep line (animated) ──────────────────────────────
  function _drawSweep() {
    const endPoint = polarToCanvas(sweepAngle, MAX_DISTANCE);

    // Gradient sweep trail line
    const grad = ctx.createLinearGradient(centerX, centerY, endPoint.x, endPoint.y);
    grad.addColorStop(0, 'rgba(59, 130, 246, 0)');
    grad.addColorStop(1, 'rgba(59, 130, 246, 0.25)');

    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(endPoint.x, endPoint.y);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Sweep fade arc (trailing 30°) — draw as a filled wedge
    const trailDeg = 30;
    const startRad = ((sweepAngle - trailDeg) - 90) * (Math.PI / 180);
    const endRad   = (sweepAngle - 90) * (Math.PI / 180);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radarRadius, startRad, endRad);
    ctx.closePath();

    // Use a radial gradient for the fade effect
    const rGrad = ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, radarRadius
    );
    rGrad.addColorStop(0, 'rgba(59, 130, 246, 0)');
    rGrad.addColorStop(0.5, 'rgba(59, 130, 246, 0.05)');
    rGrad.addColorStop(1, 'rgba(59, 130, 246, 0.1)');

    ctx.fillStyle = rGrad;
    ctx.fill();
    ctx.restore();
  }

  // ─── Drawing: bike triangle ──────────────────────────────────────
  function _drawBike() {
    // Triangle vertices: nose (front), left-rear, right-rear
    const nose = polarToCanvas(0, BIKE_LENGTH);           // straight ahead
    const rearLeft = polarToCanvas(225, BIKE_WIDTH * 1.4);  // back-left
    const rearRight = polarToCanvas(135, BIKE_WIDTH * 1.4); // back-right

    ctx.beginPath();
    ctx.moveTo(nose.x, nose.y);
    ctx.lineTo(rearLeft.x, rearLeft.y);
    ctx.lineTo(rearRight.x, rearRight.y);
    ctx.closePath();

    ctx.fillStyle = COLORS.bikeFill;
    ctx.fill();

    ctx.strokeStyle = COLORS.bikeStroke;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Small center dot
    ctx.beginPath();
    ctx.arc(centerX, centerY, 3, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.bikeStroke;
    ctx.fill();
  }

  // ─── Drawing: detected objects ───────────────────────────────────
  function _drawObjects(readings) {
    for (const r of readings) {
      const zone = getZone(r.distance);
      const pos = polarToCanvas(r.angle, r.distance);

      // Dot size: closer = larger (6px at 0m, 3px at MAX_DISTANCE)
      const baseSize = 3 + 3 * (1 - Math.min(r.distance, MAX_DISTANCE) / MAX_DISTANCE);

      // Outer glow
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, baseSize + 4, 0, Math.PI * 2);
      ctx.fillStyle = getGlowColor(zone);
      ctx.fill();

      // Inner dot
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, baseSize, 0, Math.PI * 2);
      ctx.fillStyle = getDotColor(zone);
      ctx.fill();

      // Extra pulse ring for danger zone
      if (zone === 'danger') {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, baseSize + 8, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.2)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  // ─── Drawing: cardinal labels ────────────────────────────────────
  function _drawCardinals() {
    const labels = [
      { text: 'N', angle: 0 },
      { text: 'E', angle: 90 },
      { text: 'S', angle: 180 },
      { text: 'W', angle: 270 },
    ];

    ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const label of labels) {
      const pos = polarToCanvas(label.angle, MAX_DISTANCE + 0.35);
      ctx.fillText(label.text, pos.x, pos.y);
    }
  }

  // ─── Main render ─────────────────────────────────────────────────
  function render(readings) {
    _recalcLayout();
    _drawBackground();
    _drawZoneFills();
    _drawAngularGuides();
    _drawDistanceRings();
    _drawSweep();
    _drawBike();
    _drawObjects(readings);
    _drawCardinals();

    // Advance sweep
    sweepAngle = (sweepAngle + 1.2) % 360;
  }

  // ─── Public API ──────────────────────────────────────────────────
  return {
    init,
    render,
    polarToCanvas,
    distToPixel,
    getZone,
    MAX_DISTANCE,
  };
})();
