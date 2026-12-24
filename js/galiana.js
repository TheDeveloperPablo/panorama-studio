(() => {
  const slides = [
    ['4.webp','Golf course'], ['0.webp','Accommodation'], ['3-intro.webp','Pool'],
    ['2-intro.webp','Spa'], ['1-intro.webp','Gym']
  ];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let busy = false;
  function activeHero() {
    if (document.hidden || reduced.matches || !document.body.matches('.is-ready:not(.selection-open):not(.home-logo-transition)')) return;
    return document.querySelector('#page-stage:not(.is-page-exiting) .hero-visual img.hero-opening-media[src*="galiana-"]');
  }
  async function advance() {
    const img = activeHero();
    if (!img || busy) return;
    busy = true;
    let layer;
    try {
      const current = slides.findIndex(([file])=>img.src.endsWith('galiana-'+file));
      const [file,label] = slides[(current+1)%slides.length];
      const next = new Image();
      next.decoding = 'async';
      next.src = 'assets/galiana-'+file;
      await next.decode();
      if (activeHero() !== img) return;
      layer = img.cloneNode(false);
      layer.removeAttribute('class');
      layer.alt = '';
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;z-index:1';
      img.parentNode.append(layer);
      img.src = next.src;
      img.alt = label+' · La Galiana Golf Resort';
      await layer.animate([{opacity:1},{opacity:0}],{duration:900,easing:'ease-in-out'}).finished;
    } catch { /* Keep the current slide if the next file is unavailable. */ }
    finally { layer?.remove(); busy = false; }
  }
  setInterval(advance,5000);
})();
