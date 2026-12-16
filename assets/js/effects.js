(function () {
  const hero = document.getElementById('home');
  if (!hero) return;

  const layers = Array.from(hero.querySelectorAll('.sakalli-network-layer'));
  if (!layers.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let rafId = 0;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let heroVisible = true;

  function applyFrame() {
    rafId = 0;
    if (!heroVisible) return;

    currentX += (targetX - currentX) * 0.11;
    currentY += (targetY - currentY) * 0.11;

    layers.forEach((layer, index) => {
      const depth = Number(layer.dataset.depth || 0.5);
      const direction = index % 2 === 0 ? 1 : -1;
      const moveX = currentX * 26 * depth * direction;
      const moveY = currentY * 18 * depth;
      const rotate = currentX * 0.5 * depth * direction;

      layer.style.transform = `translate3d(${moveX.toFixed(2)}px, ${moveY.toFixed(2)}px, 0) rotate(${rotate.toFixed(3)}deg)`;
    });

    const stillMoving = Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001;
    if (stillMoving) rafId = requestAnimationFrame(applyFrame);
  }

  function requestFrame() {
    if (!rafId && heroVisible) rafId = requestAnimationFrame(applyFrame);
  }

  function updatePointer(event) {
    const rect = hero.getBoundingClientRect();
    targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    hero.classList.add('is-pointer-active');
    requestFrame();
  }

  function resetPointer() {
    targetX = 0;
    targetY = 0;
    hero.classList.remove('is-pointer-active');
    requestFrame();
  }

  hero.addEventListener('pointermove', updatePointer, { passive: true });
  hero.addEventListener('pointerleave', resetPointer, { passive: true });
  window.addEventListener('blur', resetPointer);

  if ('IntersectionObserver' in window) {
    const visibilityObserver = new IntersectionObserver((entries) => {
      heroVisible = entries[0]?.isIntersecting ?? true;
      if (!heroVisible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (heroVisible) {
        requestFrame();
      }
    }, { threshold: 0 });
    visibilityObserver.observe(hero);
  }

  window.addEventListener('pagehide', () => {
    if (rafId) cancelAnimationFrame(rafId);
  }, { once: true });
})();

(function () {
  const cards = document.querySelectorAll('[data-project-card]');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!cards.length || !finePointer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  cards.forEach((card) => {
    let rafId = 0;
    let latestEvent = null;

    const renderTilt = () => {
      rafId = 0;
      if (!latestEvent) return;

      const rect = card.getBoundingClientRect();
      const x = (latestEvent.clientX - rect.left) / rect.width;
      const y = (latestEvent.clientY - rect.top) / rect.height;
      card.style.setProperty('--ry', `${(x - 0.5) * 4.2}deg`);
      card.style.setProperty('--rx', `${(0.5 - y) * 3.4}deg`);
      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
    };

    card.addEventListener('pointermove', (event) => {
      latestEvent = event;
      if (!rafId) rafId = requestAnimationFrame(renderTilt);
    }, { passive: true });

    card.addEventListener('pointerleave', () => {
      latestEvent = null;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '50%');
    }, { passive: true });
  });
})();

(function initProjectScreenshots() {
  const shots = document.querySelectorAll('.waheb-project-shot[data-sources]');

  shots.forEach((img) => {
    const preview = img.closest('.waheb-project-preview');
    const sources = (img.dataset.sources || '').split('|').filter(Boolean);
    let index = Math.max(0, sources.indexOf(img.getAttribute('src')));

    if (preview) preview.classList.add('is-loading');

    const showLoaded = () => {
      img.classList.add('is-loaded');
      if (preview) {
        preview.classList.remove('is-loading');
        preview.classList.add('has-shot');
      }
    };

    const loadNext = () => {
      index += 1;
      if (index < sources.length) {
        img.classList.remove('is-loaded');
        img.src = sources[index];
        return;
      }
      if (preview) preview.classList.remove('is-loading');
      img.style.display = 'none';
    };

    img.addEventListener('load', () => {
      if (img.naturalWidth >= 500 && img.naturalHeight >= 280) {
        showLoaded();
      } else {
        loadNext();
      }
    });

    img.addEventListener('error', loadNext);

    if (img.complete) {
      if (img.naturalWidth >= 500 && img.naturalHeight >= 280) showLoaded();
      else loadNext();
    }
  });
})();

(function initProjectScrollEffects() {
  const section = document.getElementById('projects');
  if (!section) return;

  const cards = Array.from(section.querySelectorAll('[data-project-card]'));
  if (!cards.length) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    cards.forEach((card) => card.classList.add('project-reveal-in', 'project-motion-done'));
    return;
  }

  section.classList.add('projects-motion-ready');

  cards.forEach((card, index) => {
    const preview = card.querySelector('.waheb-project-preview');
    if (preview && !preview.querySelector('.waheb-project-gradient-wipe')) {
      const wipe = document.createElement('span');
      wipe.className = 'waheb-project-gradient-wipe';
      wipe.setAttribute('aria-hidden', 'true');
      preview.appendChild(wipe);
    }

    card.style.setProperty('--reveal-x', index % 2 ? '18px' : '-18px');
    card.style.setProperty('--reveal-delay', `${index % 2 ? 65 : 0}ms`);
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const card = entry.target;
      card.classList.add('project-reveal-in');
      observer.unobserve(card);

      window.setTimeout(() => {
        card.classList.add('project-motion-done');
      }, 950);
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -5% 0px'
  });

  cards.forEach((card) => revealObserver.observe(card));
})();
