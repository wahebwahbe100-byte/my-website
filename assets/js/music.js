(function () {
  'use strict';
  const audio = document.getElementById('wahebDesktopMusic');
  const button = document.getElementById('wahebMusicControl');
  const status = document.getElementById('wahebMusicStatus');
  if (!audio || !button || !status) return;

  const desktop = window.matchMedia('(min-width: 769px)');
  let enabled = true; // Music is ON by default.

  audio.loop = true;
  audio.volume = 0.45;
  audio.muted = false;

  function draw() {
    const actuallyPlaying = !audio.paused && !audio.ended;
    button.classList.toggle('is-playing', enabled);
    button.classList.toggle('is-on', enabled);
    button.setAttribute('aria-pressed', enabled ? 'true' : 'false');

    if (!enabled) {
      status.textContent = 'Musik AUS';
      button.setAttribute('aria-label', 'Musik einschalten');
      return;
    }

    button.setAttribute('aria-label', 'Musik ausschalten');
    status.textContent = actuallyPlaying ? 'Musik läuft' : 'Musik EIN · Klicken für Ton';
  }

  function playNow() {
    if (!desktop.matches || !enabled) return;
    audio.muted = false;
    audio.volume = 0.45;
    const p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(draw).catch(draw);
    } else {
      draw();
    }
  }

  function stopNow() {
    enabled = false;
    audio.pause();
    draw();
  }

  // One button press always does the expected thing:
  // if sound is blocked/paused it STARTS; if sound is already playing it STOPS.
  button.addEventListener('click', function (event) {
    event.preventDefault();
    event.stopPropagation();
    if (!desktop.matches) return;

    if (audio.paused || audio.ended) {
      enabled = true;
      playNow();
    } else {
      stopNow();
    }
  });

  // If browser blocks autoplay, the first normal user gesture anywhere starts the sound.
  document.addEventListener('pointerdown', function (event) {
    if (!desktop.matches || !enabled || !audio.paused || button.contains(event.target)) return;
    playNow();
  }, true);

  document.addEventListener('keydown', function (event) {
    if (!desktop.matches || !enabled || !audio.paused) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target && /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    playNow();
  }, true);

  audio.addEventListener('playing', draw);
  audio.addEventListener('pause', draw);
  audio.addEventListener('canplay', function () { if (enabled) playNow(); });
  audio.addEventListener('error', function () { status.textContent = 'Audiofehler'; });

  function applyDevice() {
    button.hidden = !desktop.matches;
    if (!desktop.matches) {
      audio.pause();
      return;
    }
    enabled = true;
    draw();
    playNow();
  }

  if (desktop.addEventListener) desktop.addEventListener('change', applyDevice);
  else if (desktop.addListener) desktop.addListener(applyDevice);

  // ON from the first frame + several immediate autoplay attempts.
  draw();
  applyDevice();
  setTimeout(playNow, 60);
  setTimeout(playNow, 400);
  window.addEventListener('load', playNow, { once: true });
  window.addEventListener('pageshow', playNow);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && enabled) playNow();
  });
})();
