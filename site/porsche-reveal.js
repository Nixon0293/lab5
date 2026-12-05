(() => {
  const section = document.querySelector('#porsche-reveal');
  const frame = section.querySelector('.porsche-reveal__frame');
  const photo = frame.querySelector('img');
  const touchLayout = matchMedia('(max-width: 760px), (pointer: coarse)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let pendingFrame = 0;
  let geometry;
  let lastProgress;
  let lastFrameTime;

  function measure() {
    geometry = undefined;
    lastProgress = undefined;
    lastFrameTime = undefined;
    schedule();
  }

  function renderReveal(now) {
    const bounds = section.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= innerHeight) return;
    if (!geometry) {
      const width = frame.clientWidth;
      const height = frame.clientHeight;
      const imageWidth = photo.naturalWidth;
      const imageHeight = photo.naturalHeight;
      if (!width || !height || !imageWidth || !imageHeight) return;
      const cover = Math.max(width / imageWidth, height / imageHeight);
      const x = width / 2 - imageWidth * cover * .115;
      const y = height / 2 - imageHeight * cover * .08;
      geometry = {
        x, y, width, height,
        stickyTop: parseFloat(getComputedStyle(frame).top) || 0,
        travel: Math.max(1, bounds.height - frame.offsetHeight),
        radius: Math.hypot(width, height) * .56
      };
      section.style.setProperty('--headlight-origin', x + 'px ' + y + 'px');
    }

    const { x, y, width, height, stickyTop, travel, radius } = geometry;
    const target = Math.min(1, Math.max(0, (stickyTop - bounds.top) / travel));
    let progress = target;
    const touch = touchLayout.matches;
    if (touch && lastProgress !== undefined && Math.abs(target - lastProgress) > .001) {
      const elapsed = Math.max(16, Math.min(50, now - lastFrameTime));
      progress = lastProgress + (target - lastProgress) * (1 - Math.exp(-elapsed / 105));
      schedule();
    }
    lastFrameTime = now;
    if (progress === lastProgress) return;
    lastProgress = progress;
    const push = Math.min(1, progress / (touch ? .72 : .55));
    const revealStart = touch ? .16 : .24;
    const reveal = Math.max(0, (progress - revealStart) / (1 - revealStart));
    const easedPush = push * push * (3 - 2 * push);
    const easedReveal = reveal * reveal * (3 - 2 * reveal);
    const shiftX = (width / 2 - x) * easedPush;
    const shiftY = (height / 2 - y) * easedPush;
    section.style.setProperty('--headlight-shift', shiftX + 'px ' + shiftY + 'px');
    section.style.setProperty('--reveal-spot', (x + shiftX) + 'px ' + (y + shiftY) + 'px');
    section.style.setProperty('--portal-radius', radius * easedReveal + 'px');
    section.style.setProperty('--headlight-zoom', String(1 + 4 * easedPush));
  }

  function render(now) {
    pendingFrame = 0;
    if (!reducedMotion.matches) renderReveal(now);
  }

  function schedule() {
    if (!reducedMotion.matches && !pendingFrame) pendingFrame = requestAnimationFrame(render);
  }

  function applyPreference() {
    section.classList.toggle('is-scroll-reveal', !reducedMotion.matches);
    measure();
  }

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', measure);
  photo.addEventListener('load', measure);
  touchLayout.addEventListener('change', measure);
  reducedMotion.addEventListener('change', applyPreference);
  const rail = document.querySelector('#model-rail');
  const controls = document.querySelector('.gallery-controls');
  const [previous, next] = controls.querySelectorAll('button');

  function updateControls() {
    previous.disabled = rail.scrollLeft <= 2;
    next.disabled = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 2;
  }

  controls.hidden = false;
  controls.addEventListener('click', event => {
    const button = event.target.closest('[data-gallery-step]');
    if (!button) return;
    const [first, second] = rail.querySelectorAll('.model-preview');
    const step = second.offsetLeft - first.offsetLeft;
    rail.scrollBy({
      left: Number(button.dataset.galleryStep) * step,
      behavior: reducedMotion.matches ? 'instant' : 'smooth'
    });
  });
  rail.addEventListener('scroll', updateControls, { passive: true });
  new ResizeObserver(updateControls).observe(rail);
  updateControls();

  applyPreference();
})();
