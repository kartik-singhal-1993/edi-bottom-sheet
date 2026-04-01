(function () {
  'use strict';

  const sheet = document.querySelector('.bottom-sheet');
  const overlay = document.querySelector('.overlay');
  const dragHandle = document.querySelector('.drag-handle');
  const sheetContent = document.querySelector('.sheet-content');
  const ctaBtn = document.querySelector('.cta-btn');

  const DISMISS_THRESHOLD = 120; // px dragged down
  const VELOCITY_THRESHOLD = 0.5; // px/ms (flick)

  const state = {
    isDragging: false,
    pendingFromContent: false,
    startY: 0,
    dragDelta: 0,
    velocity: 0,
    lastY: 0,
    lastTime: 0,
  };

  // ── Open / Close ────────────────────────────────────────────────

  function openSheet() {
    overlay.classList.add('visible');
    sheet.classList.add('open');
  }

  function closeSheet() {
    overlay.classList.remove('visible');
    sheet.classList.remove('open');
    sheet.addEventListener('transitionend', resetTransform, { once: true });
  }

  function resetTransform() {
    sheet.style.transform = '';
    sheet.style.transition = '';
    sheet.style.willChange = '';
  }

  // ── Helpers ─────────────────────────────────────────────────────

  function getY(e) {
    return e.touches ? e.touches[0].clientY : e.clientY;
  }

  function setDragTransform(deltaY) {
    // Always keep the centering translateX alongside the drag offset
    sheet.style.transform = `translateX(-50%) translateY(${deltaY}px)`;
  }

  function rubberBand(delta) {
    if (delta <= DISMISS_THRESHOLD) return delta;
    return DISMISS_THRESHOLD + Math.sqrt(delta - DISMISS_THRESHOLD) * 10;
  }

  // ── Drag Start ───────────────────────────────────────────────────

  function onDragStart(e) {
    const fromHandle = e.target.closest('.drag-handle');
    const fromContent = !fromHandle && e.target.closest('.sheet-content');

    if (fromContent) {
      // Only engage drag from content if scrolled to the very top
      if (sheetContent.scrollTop > 0) return;
      state.pendingFromContent = true;
    } else if (!fromHandle) {
      return;
    }

    state.startY = getY(e);
    state.lastY = state.startY;
    state.lastTime = Date.now();
    state.dragDelta = 0;
    state.velocity = 0;

    if (!fromContent) {
      // Handle drag: engage immediately
      state.isDragging = true;
      sheet.style.transition = 'none';
      sheet.style.willChange = 'transform';
    }

    document.addEventListener('mousemove', onDragMove);
    document.addEventListener('mouseup', onDragEnd);
    document.addEventListener('touchmove', onDragMove, { passive: false });
    document.addEventListener('touchend', onDragEnd);
  }

  // ── Drag Move ────────────────────────────────────────────────────

  function onDragMove(e) {
    const y = getY(e);
    const delta = y - state.startY;

    // Resolve pending content drag: only engage if direction is downward
    if (state.pendingFromContent) {
      if (delta > 4) {
        state.pendingFromContent = false;
        state.isDragging = true;
        sheet.style.transition = 'none';
        sheet.style.willChange = 'transform';
      } else if (delta < -4) {
        // User is scrolling up — cancel
        state.pendingFromContent = false;
        cleanupListeners();
        return;
      } else {
        return; // Still deciding
      }
    }

    if (!state.isDragging) return;

    // Prevent page scroll during sheet drag
    if (e.cancelable) e.preventDefault();

    state.dragDelta = Math.max(0, delta); // no upward drag
    const damped = rubberBand(state.dragDelta);
    setDragTransform(damped);

    // Track velocity for flick detection
    const now = Date.now();
    const elapsed = Math.max(1, now - state.lastTime);
    state.velocity = (y - state.lastY) / elapsed;
    state.lastY = y;
    state.lastTime = now;
  }

  // ── Drag End ─────────────────────────────────────────────────────

  function onDragEnd() {
    state.pendingFromContent = false;

    if (!state.isDragging) {
      cleanupListeners();
      return;
    }

    state.isDragging = false;
    cleanupListeners();

    const shouldDismiss =
      state.dragDelta > DISMISS_THRESHOLD ||
      state.velocity > VELOCITY_THRESHOLD;

    // Re-enable transition in next frame so the browser batches correctly
    requestAnimationFrame(() => {
      sheet.style.transition = '';
      sheet.style.willChange = '';

      if (shouldDismiss) {
        closeSheet();
      } else {
        // Snap back to fully open
        sheet.style.transform = 'translateX(-50%) translateY(0)';
      }
    });
  }

  function cleanupListeners() {
    document.removeEventListener('mousemove', onDragMove);
    document.removeEventListener('mouseup', onDragEnd);
    document.removeEventListener('touchmove', onDragMove);
    document.removeEventListener('touchend', onDragEnd);
  }

  // ── Event Bindings ───────────────────────────────────────────────

  dragHandle.addEventListener('mousedown', onDragStart);
  dragHandle.addEventListener('touchstart', onDragStart, { passive: true });

  sheetContent.addEventListener('mousedown', onDragStart);
  sheetContent.addEventListener('touchstart', onDragStart, { passive: true });

  overlay.addEventListener('click', closeSheet);
  ctaBtn.addEventListener('click', closeSheet);

  // ── Auto-open on load ────────────────────────────────────────────

  window.addEventListener('DOMContentLoaded', () => {
    requestAnimationFrame(() => setTimeout(openSheet, 80));
  });

}());
