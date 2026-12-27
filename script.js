(function () {
  'use strict';

  var STORAGE_KEY = 'theme';
  var root = document.documentElement;
  var themeToggle = document.getElementById('themeToggle');
  var themeLabel = document.getElementById('themeLabel');
  var copyFeedback = document.getElementById('copyFeedback');
  var feedbackTimerId = null;

  function announceFeedback(message) {
    if (!copyFeedback) {
      return;
    }

    if (feedbackTimerId) {
      window.clearTimeout(feedbackTimerId);
    }

    copyFeedback.textContent = message;
    feedbackTimerId = window.setTimeout(function () {
      copyFeedback.textContent = '';
      feedbackTimerId = null;
    }, 2000);
  }

  function syncThemeUI(theme) {
    var isDark = theme === 'dark';
    var nextAction = isDark ? 'Ubah ke mode terang' : 'Ubah ke mode gelap';

    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', nextAction);
      themeToggle.setAttribute('title', nextAction);
    }

    if (themeLabel) {
      themeLabel.textContent = isDark ? 'Terang' : 'Gelap';
    }
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    syncThemeUI(theme);

    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      /* Abaikan jika browser membatasi localStorage */
    }
  }

  syncThemeUI(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  function fallbackCopyText(text) {
    return new Promise(function (resolve, reject) {
      try {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        area.style.left = '-9999px';
        document.body.appendChild(area);
        area.select();
        var success = document.execCommand('copy');
        document.body.removeChild(area);
        if (success) {
          resolve();
        } else {
          reject(new Error('Gagal menyalin'));
        }
      } catch (err) {
        reject(err);
      }
    });
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopyText(text);
      });
    }
    return fallbackCopyText(text);
  }

  var copyButtons = document.querySelectorAll('[data-copy]');
  copyButtons.forEach(function (button) {
    var timerId = null;

    function scheduleReset() {
      if (timerId) {
        window.clearTimeout(timerId);
      }

      timerId = window.setTimeout(function () {
        var textSpan = button.querySelector('.btn-text');
        if (textSpan) {
          textSpan.textContent = 'Salin';
        }
        button.classList.remove('is-copied');
        timerId = null;
      }, 2000);
    }

    button.addEventListener('click', function () {
      var value = button.getAttribute('data-copy');
      var label = button.getAttribute('data-label') || 'Teks';
      var textSpan = button.querySelector('.btn-text');

      if (!value) {
        return;
      }

      copyToClipboard(value)
        .then(function () {
          if (textSpan) {
            textSpan.textContent = 'Tersalin';
          }
          button.classList.add('is-copied');
          announceFeedback(label + ' berhasil disalin ke papan klip.');
          scheduleReset();
        })
        .catch(function () {
          if (textSpan) {
            textSpan.textContent = 'Gagal';
          }
          button.classList.remove('is-copied');
          announceFeedback('Gagal menyalin ' + label.toLowerCase() + '.');
          scheduleReset();
        });
    });
  });
})();