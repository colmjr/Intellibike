/**
 * main.js — Entry point for Intellibike Radar frontend.
 *
 * Wires up the canvas, controls, and animation loop.
 */

(function () {
  'use strict';

  // ─── DOM references ──────────────────────────────────────────────
  const canvas       = document.getElementById('radar-canvas');
  const btnAdd       = document.getElementById('btn-add');
  const btnClear     = document.getElementById('btn-clear');
  const btnReset     = document.getElementById('btn-reset');
  const inputAngle   = document.getElementById('input-angle');
  const inputDist    = document.getElementById('input-distance');
  const statTotal    = document.querySelector('#stat-total span');
  const statDanger   = document.querySelector('#stat-danger span');
  const statCaution  = document.querySelector('#stat-caution span');
  const statSafe     = document.querySelector('#stat-safe span');

  // ─── Initialize radar ────────────────────────────────────────────
  Radar.init(canvas);

  // ─── Stats update ────────────────────────────────────────────────
  function updateStats() {
    const counts = MockDatabase.getZoneCounts();
    statTotal.textContent   = counts.total;
    statDanger.textContent  = counts.danger;
    statCaution.textContent = counts.caution;
    statSafe.textContent    = counts.safe;
  }

  // ─── Controls ────────────────────────────────────────────────────
  btnAdd.addEventListener('click', () => {
    const angle = parseFloat(inputAngle.value);
    const dist  = parseFloat(inputDist.value);

    if (isNaN(angle) || isNaN(dist) || dist <= 0) {
      return; // silently ignore invalid input
    }

    MockDatabase.addReading(angle, dist);
    updateStats();
  });

  btnClear.addEventListener('click', () => {
    MockDatabase.clearReadings();
    updateStats();
  });

  btnReset.addEventListener('click', () => {
    MockDatabase.resetToDefault();
    updateStats();
  });

  // ─── Animation loop ──────────────────────────────────────────────
  function frame() {
    const readings = MockDatabase.getReadings();
    Radar.render(readings);
    requestAnimationFrame(frame);
  }

  // Kick off
  updateStats();
  requestAnimationFrame(frame);
})();
