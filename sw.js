/* Fix para iOS v2: versión tranquila, sin bucles ni saltos */
(function () {
  'use strict';

  // 1) CSS inyectado: el textarea tiene su propio scroll interno
  var style = document.createElement('style');
  style.textContent = [
    'textarea {',
    '  max-height: 45vh;',
    '  overflow-y: auto;',
    '  -webkit-overflow-scrolling: touch;',
    '  resize: none;',
    '  word-wrap: break-word;',
    '  overflow-wrap: break-word;',
    '}',
    'form, .form, .song-form {',
    '  padding-bottom: calc(1rem + env(safe-area-inset-bottom));',
    '}'
  ].join('\n');
  document.head.appendChild(style);

  var vv = window.visualViewport;
  if (!vv) return;

  var focused = null;
  var timer = null;

  function isField(el) {
    return el && (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT' || el.isContentEditable === true);
  }

  // Solo movemos la página si el campo queda tapado por el teclado
  function ensureVisible() {
    if (!focused || !isField(focused)) return;
    var keyboard = window.innerHeight - vv.height;
    if (keyboard < 80) return; // teclado cerrado
    var rect = focused.getBoundingClientRect();
    var limit = vv.height - 24;
    if (rect.bottom > limit) {
      window.scrollBy(0, rect.bottom - limit); // sin animación: evita el temblor
    }
  }

  function debouncedEnsure() {
    clearTimeout(timer);
    timer = setTimeout(ensureVisible, 150);
  }

  document.addEventListener('focusin', function (e) {
    if (isField(e.target)) {
      focused = e.target;
      setTimeout(ensureVisible, 250);
    }
  });

  document.addEventListener('focusout', function () {
    focused = null;
  });

  // Solo el evento resize (abrir/cerrar teclado). NO escuchamos scroll
  // ni selectionchange ni input: ahí estaba el bucle que volvía loca la hoja.
  vv.addEventListener('resize', debouncedEnsure);
})();
