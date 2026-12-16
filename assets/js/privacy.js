(function () {
  const notice = document.getElementById('wahebPrivacyNotice');
  const closeButton = document.getElementById('wahebPrivacyClose');
  if (!notice || !closeButton) return;

  const storageKey = 'wahebPrivacyNoticeClosed_v1';

  function openNotice() {
    notice.classList.add('is-visible');
    notice.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => closeButton.focus({ preventScroll: true }), 60);
  }

  function closeNotice() {
    notice.classList.remove('is-visible');
    notice.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    try {
      localStorage.setItem(storageKey, '1');
    } catch (e) {}
  }

  let alreadyClosed = false;
  try {
    alreadyClosed = localStorage.getItem(storageKey) === '1';
  } catch (e) {}

  if (!alreadyClosed) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', openNotice, { once: true });
    } else {
      openNotice();
    }
  }

  closeButton.addEventListener('click', closeNotice);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && notice.classList.contains('is-visible')) {
      closeNotice();
    }
  });
})();
