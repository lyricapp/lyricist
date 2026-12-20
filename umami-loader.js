/* Medición de visitas con Umami Cloud (plan Hobby gratuito).
   Sin cookies y sin datos personales: Umami cuenta visitas y páginas con una
   sesión anónima (hash de sitio + IP + navegador con sal rotativa; la IP no
   se guarda). No se envían parámetros de búsqueda ni el fragmento (#) de la
   URL, y se respeta la señal Do Not Track del navegador.

   El website ID es un identificador público del sitio (va en el código de la
   página, no es un secreto). Mientras no tenga formato de UUID, este cargador
   no hace nada: la app se comporta exactamente igual sin medición.

   Carga diferida y a prueba de fallos: el script de Umami se añade sin
   bloquear el render y cualquier fallo (sin conexión, bloqueador, Umami
   caído) se ignora en silencio; la app nunca depende de la medición. */
(function () {
  try {
    var UMAMI_WEBSITE_ID = "fed94917-7184-42a9-bfc7-4b34c4bad581";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(UMAMI_WEBSITE_ID)) return;
    window.umamiConfig = {
      websiteId: UMAMI_WEBSITE_ID,
      hostUrl: "https://cloud.umami.is",
      excludeSearch: true,
      excludeHash: true,
      doNotTrack: true
    };
    var s = document.createElement("script");
    s.defer = true;
    s.src = "https://cloud.umami.is/script.js";
    s.setAttribute("data-website-id", UMAMI_WEBSITE_ID);
    s.setAttribute("data-exclude-search", "true");
    s.setAttribute("data-exclude-hash", "true");
    s.setAttribute("data-do-not-track", "true");
    s.onerror = function () { /* sin medición, la app sigue igual */ };
    document.head.appendChild(s);
  } catch (e) { /* la medición nunca debe romper la app */ }
})();
