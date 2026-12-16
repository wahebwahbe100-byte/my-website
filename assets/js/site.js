const pageSteps = document.querySelectorAll('.page-step');

const pageStepObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('page-show');
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

pageSteps.forEach((section, index) => {
  section.style.transitionDelay = `${Math.min(index * 0.08, 0.32)}s`;
  pageStepObserver.observe(section);
});

const animatedItems = document.querySelectorAll('.fade-up');

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('show');
  });
}, { threshold: 0.15 });

animatedItems.forEach((item) => observer.observe(item));

const typingElement = document.getElementById('typingText');

const typingLines = [
  {
    plain: 'design: "elegant",',
    html: '<span class="code-key">design</span>: <span class="code-value">"elegant"</span>,'
  },
  {
    plain: 'speed: "fast",',
    html: '<span class="code-key">speed</span>: <span class="code-value">"fast"</span>,'
  },
  {
    plain: 'mobile: true,',
    html: '<span class="code-key">mobile</span>: <span class="code-value">true</span>,'
  },
  {
    plain: 'trust: "strong",',
    html: '<span class="code-key">trust</span>: <span class="code-value">"strong"</span>,'
  }
];

let typingLineIndex = 0;
let typingCharIndex = 0;
let deleting = false;

function renderPartialHTML(fullHTML, visibleChars) {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = fullHTML;
  let count = 0;

  function walk(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent || '';
      if (count >= visibleChars) {
        node.textContent = '';
      } else if (count + text.length > visibleChars) {
        node.textContent = text.slice(0, visibleChars - count);
        count = visibleChars;
      } else {
        count += text.length;
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      [...node.childNodes].forEach(walk);
    }
  }

  [...wrapper.childNodes].forEach(walk);
  return wrapper.innerHTML;
}

function runTypingEffect() {
  if (!typingElement) return;
  const current = typingLines[typingLineIndex];
  const plainText = current.plain;

  if (!deleting) {
    typingCharIndex++;
    typingElement.innerHTML = renderPartialHTML(current.html, typingCharIndex);

    if (typingCharIndex >= plainText.length) {
      deleting = true;
      setTimeout(runTypingEffect, 1200);
      return;
    }
  } else {
    typingCharIndex--;
    typingElement.innerHTML = renderPartialHTML(current.html, typingCharIndex);

    if (typingCharIndex <= 0) {
      deleting = false;
      typingLineIndex = (typingLineIndex + 1) % typingLines.length;
    }
  }

  setTimeout(runTypingEffect, deleting ? 40 : 80);
}

runTypingEffect();

async function submitForm(event) {
  event.preventDefault();

  const form = event.target;
  const message = document.getElementById('formMessage');
  const button = document.getElementById('submitButton');
  const formData = new FormData(form);

  if (button) {
    button.disabled = true;
    button.textContent = 'Wird gesendet...';
  }

  if (message) {
    message.classList.add('hidden');
    message.textContent = '';
  }

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' }
    });

    const result = await response.json();

    if (response.ok && result.success) {
      form.reset();
      if (message) {
        message.textContent = 'Vielen Dank für Ihre Anfrage! Wir haben Ihre Nachricht erhalten und melden uns so schnell wie möglich bei Ihnen.';
        message.style.color = '#0ea5e9';
        message.classList.remove('hidden');
        message.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } else {
      throw new Error(result.message || 'Das Formular konnte nicht gesendet werden.');
    }
  } catch (error) {
    if (message) {
      message.textContent = 'Es gab ein Problem beim Senden. Bitte versuchen Sie es erneut oder kontaktieren Sie uns per WhatsApp.';
      message.style.color = '#ef4444';
      message.classList.remove('hidden');
      message.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = 'Anfrage senden';
    }
  }

  return false;
}

function toggleMobileMenu(trigger) {
  const menu = document.getElementById('mobileMenu');
  if (!menu) return;

  menu.classList.toggle('hidden');
  const isOpen = !menu.classList.contains('hidden');
  const button = trigger && trigger.classList ? trigger : document.querySelector('.it-chip-toggle');

  if (button) {
    button.classList.toggle('is-open', isOpen);
    button.setAttribute('aria-expanded', String(isOpen));
    button.setAttribute('aria-label', isOpen ? 'Menü schließen' : 'Menü öffnen');
  }
}

function setupSectionNavigation() {
  const bar = document.querySelector('.sakalli-nav-shell');
  const links = [...document.querySelectorAll('.sakalli-desktop-nav a[href^="#"], #mobileMenu a[href^="#"]')];
  const targets = new Set(links.map(link => link.hash));
  const sections = [...document.querySelectorAll('body > section[id]')]
    .filter(section => targets.has('#' + section.id));
  if (!bar || !sections.length) return;

  let current;
  let frame = 0;
  function update() {
    frame = 0;
    // Layout offsets stay stable while sections animate into view.
    const marker = window.scrollY + bar.offsetHeight + 48;
    let section = sections[0];
    for (const candidate of sections) {
      if (candidate.offsetTop > marker) break;
      section = candidate;
    }
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) {
      section = sections[sections.length - 1];
    }
    if (current === section) return;
    current = section;
    for (const link of links) {
      const active = link.hash === '#' + current.id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(document.body);
    for (const section of sections) observer.observe(section);
  }
  update();
}
setupSectionNavigation();

function setupWebsiteVideo() {
  const shell = document.querySelector('.startseite-video-shell');
  const video = shell ? shell.querySelector('video') : null;
  const playButton = shell ? shell.querySelector('.startseite-video-play') : null;
  if (!shell || !video || !playButton) return;

  shell.classList.add('mobile-clean-controls');
  video.muted = true;
  video.loop = true;
  video.autoplay = true;
  video.playsInline = true;
  video.removeAttribute('controls');
  video.controls = false;

  const startMutedAutoplay = () => {
    video.muted = true;
    video.loop = true;
    video.play().catch(() => {});
  };

  const updateState = () => {
    shell.classList.toggle('is-playing', !video.paused && !video.ended);
    playButton.textContent = '▶';
    playButton.setAttribute('aria-label', 'Video mit Ton von vorne starten');
  };

  const restartWithSound = (event) => {
    event.preventDefault();
    video.pause();
    video.currentTime = 0;
    video.muted = false;
    video.loop = false;
    video.controls = true;
    video.play().catch(() => {});
    updateState();
  };

  shell.addEventListener('click', restartWithSound);
  video.addEventListener('canplay', startMutedAutoplay, { once: true });
  video.addEventListener('play', updateState);
  video.addEventListener('pause', updateState);
  video.addEventListener('ended', updateState);
  startMutedAutoplay();
  updateState();
}

setupWebsiteVideo();



function setIphoneViewportHeight() {
  document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
}

setIphoneViewportHeight();
window.addEventListener('resize', setIphoneViewportHeight);
window.addEventListener('orientationchange', setIphoneViewportHeight);

function showWebsiteImagesImmediately() {
  const images = document.querySelectorAll('img[src*="website1."], img[src*="website2."], img[src*="website3."], img[src*="website4."], img[src*="business-site."], img[src*="booking-site."], img[src*="ecommerce-site."]');

  images.forEach((img) => {
    img.loading = 'eager';
    img.decoding = 'sync';
    img.fetchPriority = 'high';
    img.style.opacity = '1';
    img.style.visibility = 'visible';
    img.style.display = 'block';
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', showWebsiteImagesImmediately);
} else {
  showWebsiteImagesImmediately();
}

window.addEventListener('pageshow', showWebsiteImagesImmediately);
