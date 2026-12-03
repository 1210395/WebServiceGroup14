/**
 * Pointer and reveal behaviour. Everything in here is an enhancement: with
 * reduced motion, a coarse pointer, or no JS at all the page is still complete,
 * so nothing below guards anything but feel.
 */

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(pointer: fine)');

const lerp = (from, to, amount) => from + (to - from) * amount;

/**
 * A ring that trails the pointer. It does NOT replace the pointer: the native
 * arrow stays visible, because a drawn cursor that fails leaves the visitor
 * with nothing to aim with.
 */
function cursorRing() {
  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  document.body.append(ring);
  document.documentElement.classList.add('cursor-away');

  let targetX = innerWidth / 2;
  let targetY = innerHeight / 2;
  let ringX = targetX;
  let ringY = targetY;
  let frame = null;

  const draw = () => {
    ringX = lerp(ringX, targetX, 0.18);
    ringY = lerp(ringY, targetY, 0.18);
    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
    frame = requestAnimationFrame(draw);
  };

  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    targetX = event.clientX;
    targetY = event.clientY;
    if (frame === null) frame = requestAnimationFrame(draw);
    document.documentElement.classList.remove('cursor-away');

    const interactive = event.target.closest('a, button, input, select, [role="button"]');
    ring.classList.toggle('is-active', Boolean(interactive));
  }, { passive: true });

  addEventListener('pointerdown', () => ring.classList.add('is-down'), { passive: true });
  addEventListener('pointerup', () => ring.classList.remove('is-down'), { passive: true });
  document.addEventListener('mouseleave', () => document.documentElement.classList.add('cursor-away'));
  document.addEventListener('mouseenter', () => document.documentElement.classList.remove('cursor-away'));
}

/** Buttons lean a few pixels toward the pointer, then settle back. */
function magneticButtons() {
  const PULL = 0.25;
  const MAX = 7;
  let frame = null;

  document.addEventListener('pointermove', (event) => {
    const button = event.target.closest('.btn, .pill, .ghost');
    if (!button) return;
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const box = button.getBoundingClientRect();
      const dx = Math.max(-MAX, Math.min(MAX, (event.clientX - (box.left + box.width / 2)) * PULL));
      const dy = Math.max(-MAX, Math.min(MAX, (event.clientY - (box.top + box.height / 2)) * PULL));
      button.style.setProperty('--pull-x', dx.toFixed(1) + 'px');
      button.style.setProperty('--pull-y', dy.toFixed(1) + 'px');
    });
  }, { passive: true });

  document.addEventListener('pointerout', (event) => {
    const button = event.target.closest('.btn, .pill, .ghost');
    if (!button) return;
    button.style.setProperty('--pull-x', '0px');
    button.style.setProperty('--pull-y', '0px');
  }, { passive: true });
}

/** A soft brass wash follows the pointer across each card. */
function cardSpotlight() {
  let frame = null;
  document.addEventListener('pointermove', (event) => {
    const card = event.target.closest('.card');
    if (!card) return;
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const box = card.getBoundingClientRect();
      card.style.setProperty('--mx', (((event.clientX - box.left) / box.width) * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (((event.clientY - box.top) / box.height) * 100).toFixed(1) + '%');
    });
  }, { passive: true });
}

/** Hero lines rise and sharpen on load, one after another. */
function revealHero() {
  const lines = document.querySelectorAll('.hero__words > *, .hero__dial');
  lines.forEach((node, i) => {
    node.classList.add('rise');
    setTimeout(() => node.classList.add('risen'), 90 + i * 110);
  });
}

function init() {
  revealHero();
  if (reduced.matches) return;
  if (finePointer.matches) {
    cursorRing();
    magneticButtons();
    cardSpotlight();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
