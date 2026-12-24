(function () {
  var d = document.documentElement;
  var w = d.clientWidth || window.innerWidth || 0;
  var h = (window.visualViewport && window.visualViewport.height) || window.innerHeight || 0;

  var lastWidth, lastHeight;
  function setViewportTokens() {
    w = d.clientWidth || window.innerWidth || 0;
    h = (window.visualViewport && window.visualViewport.height) || window.innerHeight || 0;
    if (w > 0 && w !== lastWidth) d.style.setProperty("--px-vw", w * 0.01 + "px");
    if (!supportsSvh && h > 0 && h !== lastHeight) d.style.setProperty("--px-svh", h * 0.01 + "px");
    lastWidth = w;
    lastHeight = h;
  }

  var supportsSvh = false;
  try {
    supportsSvh = !!(window.CSS && CSS.supports && CSS.supports("height", "1svh"));
  } catch (e) {
    supportsSvh = false;
  }

  var reducedMotion = false;
  try {
    reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}

  setViewportTokens();

  d.classList.toggle("supports-svh", supportsSvh);
  d.classList.toggle("no-svh", !supportsSvh);

  if (/[?&]compat=legacy(?:=1|=true)?(?:&|$)/i.test(location.search || "")) {
    d.classList.add("compat-legacy");
  }

  if (/[?&]compat=static(?:=1|=true)?(?:&|$)/i.test(location.search || "")) {
    d.classList.add("compat-static-forced");
  }

  var coarse = false;
  var noHover = false;
  try {
    coarse = window.matchMedia("(pointer: coarse)").matches;
    noHover = window.matchMedia("(hover: none)").matches;
  } catch (e) {}

  if (w >= 1280 && coarse && noHover && !navigator.maxTouchPoints) {
    d.classList.add("compat-tv-like");
  }

  var staticLayout =
    d.classList.contains("compat-static-forced") ||
    d.classList.contains("compat-legacy") ||
    d.classList.contains("compat-tv-like") ||
    reducedMotion ||
    !supportsSvh;

  if (staticLayout) {
    d.classList.add("compat-static-layout");
  }

  var path = (location.pathname.indexOf("/panorama-studio/") === 0 ? location.pathname.slice(16) : location.pathname).replace(/\/+$/, "") || "/";
  if (path === "/" || path === "/index" || path === "/index.html") {
    if (!staticLayout) d.classList.add("site-preloader-pending");
  }

  window.__REALEVATE_SUPPORTS_SVH__ = supportsSvh;

  // Share this coalesced listener with the SPA. Its own handler is a fallback.
  window.__layoutViewportUnitsInit = true;
  var resizeFrame;
  function scheduleViewportUpdate() {
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(function () {
      resizeFrame = 0;
      setViewportTokens();
    });
  }
  window.addEventListener("resize", scheduleViewportUpdate);
  if (!supportsSvh && window.visualViewport) {
    window.visualViewport.addEventListener("resize", scheduleViewportUpdate);
  }

  function injectCompatCriticalCss() {
    var el = document.getElementById("realevate-compat-critical");
    if (el) return;
    el = document.createElement("style");
    el.id = "realevate-compat-critical";
    el.textContent =
      "html.no-svh{--compact-vw-as-svh:min(1,calc(var(--px-svh,1vh)*100/950px));}" +
      "@supports not (height:1svh){html,body{height:calc(var(--px-svh,1vh)*100);}" +
      "#page-stage,#selection-shell{height:calc(var(--px-svh,1vh)*100);}" +
      "body.selection-open #selection-shell{height:calc(var(--px-svh,1vh)*100);min-height:calc(var(--px-svh,1vh)*100);}" +
      ".hero-top{margin-top:calc(var(--px-svh,1vh)*-18);}}" +
      "html.compat-static-layout body:not(.is-ready) #page-stage .logo," +
      "html.compat-static-layout body:not(.is-ready) #page-stage .site-nav__actions," +
      "html.compat-static-layout body:not(.is-ready) #page-stage .our-selection-btn," +
      "html.compat-static-layout body:not(.is-ready) #page-stage .hero-content," +
      "html.compat-static-layout body:not(.is-ready) #page-stage .about-btn," +
      "html.compat-static-layout body:not(.is-ready) #page-stage .contact-btn," +
      "html.compat-static-layout body:not(.is-ready) #page-stage .site-footer>a," +
      "html.compat-static-layout body:not(.is-ready) #page-stage .site-footer>[data-footer-copyright]," +
      "html.compat-static-layout body:not(.is-ready) #page-stage .hero-section .marquee-reveal," +
      "html.compat-static-layout body.contact-page:not(.is-ready) #page-stage .contact-form-tabs," +
      "html.compat-static-layout body.contact-page:not(.is-ready) #page-stage #contact-form>div{visibility:visible!important;opacity:1!important;}" +
      "html.compat-static-layout body:not(.is-ready):not(.category-page):not(.about-page):not(.contact-page) #page-stage .hero-visual," +
      "html.compat-static-layout body:not(.is-ready):not(.category-page):not(.about-page):not(.contact-page) #page-stage .hero-visual img.hero-opening-media{clip-path:none!important;overflow:visible!important;transform:none!important;}";
    (document.head || document.documentElement).appendChild(el);
  }

  injectCompatCriticalCss();

  function revealStaticFallback() {
    d.classList.remove("site-preloader-pending", "home-opening-intro-pending");
    if (document.body) document.body.classList.add("is-ready");
    // Even if the main bundle is unavailable, the static page keeps its photos.
    document.querySelectorAll("img[data-gallery-src]").forEach(function (image) {
      image.src = image.getAttribute("data-gallery-src");
      image.removeAttribute("data-gallery-src");
    });
    var pre = document.getElementById("site-preloader");
    if (pre) pre.remove();
  }

  if (staticLayout) {
    d.classList.remove("home-opening-intro-pending");
    if (document.body) {
      revealStaticFallback();
    } else {
      document.addEventListener("DOMContentLoaded", revealStaticFallback, { once: true });
    }
  }

  window.setTimeout(function () {
    if (!document.body || !document.body.classList.contains("is-ready")) {
      revealStaticFallback();
    }
  }, 10000);
})();