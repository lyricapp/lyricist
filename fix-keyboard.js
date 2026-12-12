/* Fix para iOS: teclado tapando el texto y scroll atascado en textareas largas */
/* No modifica la app, solo gestiona el teclado y el scroll del texto */
(function () {
  'use strict';

  var vv = window.visualViewport;
  if (!vv) return; // Navegador sin soporte: no hacemos nada

  var focused = null;

  function isTextField(el) {
    if (!el) return false;
    var tag = el.tagName;
    return tag === 'TEXTAREA' || tag === 'INPUT' ||
      el.isContentEditable === true;
  }

  // Detecta cuándo cambia el tamaño visible (teclado abre/cierra)
  function onViewportResize() {
    if (!focused || !isTextField(focused)) return;

    // Altura del teclado aproximada
    var keyboardHeight = window.innerHeight - vv.height;
    if (keyboardHeight < 80) return; // Teclado cerrado

    // Aseguramos que el campo enfocado quede por encima del teclado
    var rect = focused.getBoundingClientRect();
    var margin = 20;
    var visibleBottom = vv.height - margin;

    if (rect.bottom > visibleBottom) {
      var offset = rect.bottom - visibleBottom;
      window.scrollBy({ top: offset, behavior: 'smooth' });
    }

    // Forzamos scroll interno del textarea hasta el cursor
    if (focused.tagName === 'TEXTAREA') {
      scrollCursorIntoView(focused);
    }
  }

  // En textareas, hacer scroll para que el cursor sea visible
  function scrollCursorIntoView(el) {
    try {
      var selectionEnd = el.selectionEnd;
      if (selectionEnd == null) return;

      // Calculamos la posición del cursor usando un textarea espejo
      var mirror = document.createElement('div');
      var style = window.getComputedStyle(el);
      ['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing',
       'paddingTop','paddingLeft','paddingRight','paddingBottom',
       'borderTopWidth','borderLeftWidth','borderRightWidth','borderBottomWidth',
       'boxSizing','width'].forEach(function (prop) {
        mirror.style[prop] = style[prop];
      });
      mirror.style.position = 'absolute';
      mirror.style.visibility = 'hidden';
      mirror.style.whiteSpace = 'pre-wrap';
      mirror.style.wordWrap = 'break-word';
      mirror.style.overflow = 'hidden';
      mirror.style.height = 'auto';

      var value = el.value.substring(0, selectionEnd);
      mirror.textContent = value;

      var span = document.createElement('span');
      span.textContent = '|';
      mirror.appendChild(span);

      document.body.appendChild(mirror);
      var cursorTop = span.offsetTop;
      document.body.removeChild(mirror);

      var visibleHeight = el.clientHeight;
      var scrollTop = el.scrollTop;

      if (cursorTop < scrollTop) {
        el.scrollTop = cursorTop;
      } else if (cursorTop > scrollTop + visibleHeight - 30) {
        el.scrollTop = cursorTop - visibleHeight + 30;
      }
    } catch (e) {
      // Silencioso: si falla, no rompemos la app
    }
  }

  // Cuando se enfoca un campo de texto
  document.addEventListener('focusin', function (e) {
    if (isTextField(e.target)) {
      focused = e.target;
      setTimeout(onViewportResize, 300);
    }
  });

  document.addEventListener('focusout', function () {
    focused = null;
  });

  // Al escribir o mover el cursor dentro de un textarea
  document.addEventListener('input', function (e) {
    if (e.target.tagName === 'TEXTAREA') {
      setTimeout(function () { scrollCursorIntoView(e.target); }, 50);
    }
  });

  document.addEventListener('selectionchange', function () {
    var el = document.activeElement;
    if (el && el.tagName === 'TEXTAREA') {
      scrollCursorIntoView(el);
    }
  });

  // Escuchamos los cambios del viewport (teclado)
  vv.addEventListener('resize', onViewportResize);
  vv.addEventListener('scroll', onViewportResize);
})();
