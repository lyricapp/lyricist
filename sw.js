/* Fix teclado iOS v3: SOLO CSS, sin manipular scroll por JS.
   Sin listeners de visualViewport, sin scrollBy. Nada de temblores. */
(function () {
  'use strict';

  if (document.getElementById('fix-keyboard-style')) return;

  var style = document.createElement('style');
  style.id = 'fix-keyboard-style';
  style.textContent = [
    /* El textarea tiene su propio scroll interno, así el usuario
       siempre llega al final del texto aunque el teclado esté abierto. */
    'textarea {',
    '  max-height: 40vh !important;',
    '  overflow-y: auto !important;',
    '  -webkit-overflow-scrolling: touch;',
    '  resize: none !important;',
    '  font-size: 16px !important;',
    '}',

    /* Cuando el teclado está abierto (algún campo tiene foco), damos
       margen inferior extra al body para poder scrollear hasta abajo
       sin que el teclado tape el texto. */
    'body:has(textarea:focus), body:has(input:focus) {',
    '  padding-bottom: 50vh !important;',
    '}',

    /* Evitar zoom automático al tocar inputs de texto */
    'input[type="text"], input[type="search"], input[type="email"],',
    'input[type="url"], input[type="tel"], input[type="password"] {',
    '  font-size: 16px !important;',
    '}'
  ].join('\n');

  document.head.appendChild(style);
})();
