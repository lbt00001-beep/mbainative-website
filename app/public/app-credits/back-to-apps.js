(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.self !== window.top) return;

  function mountBackBar() {
    if (document.getElementById('mbai-back-to-apps-bar')) return;
    var bar = document.createElement('div');
    bar.id = 'mbai-back-to-apps-bar';
    bar.setAttribute('role', 'navigation');
    bar.setAttribute('aria-label', 'Volver al catálogo de aplicaciones');
    bar.style.cssText =
      'position:sticky;top:0;z-index:2147483000;display:flex;align-items:center;justify-content:space-between;' +
      'gap:12px;padding:7px 14px;background:#0d1524;border-bottom:1px solid #25344d;' +
      'font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:13px;line-height:1.2;';

    var link = document.createElement('a');
    link.href = '/aplicaciones';
    link.target = '_top';
    link.textContent = '← Volver a Aplicaciones';
    link.style.cssText =
      'display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:7px;' +
      'background:#1e293b;color:#f1f5f9;border:1px solid #334155;font-weight:600;' +
      'text-decoration:none;transition:background .15s,border-color .15s;';
    link.onmouseenter = function () {
      link.style.background = '#2563eb';
      link.style.borderColor = '#3b82f6';
    };
    link.onmouseleave = function () {
      link.style.background = '#1e293b';
      link.style.borderColor = '#334155';
    };

    var brand = document.createElement('span');
    brand.textContent = 'MBAI Native · Aplicaciones';
    brand.style.cssText = 'color:#94a3b8;font-size:12px;font-weight:500;';

    bar.appendChild(link);
    bar.appendChild(brand);

    var style = document.createElement('style');
    style.textContent = '@media print{#mbai-back-to-apps-bar{display:none!important}}';
    document.head.appendChild(style);
    document.body.prepend(bar);
  }

  // Wait for exported React apps to hydrate before adding a sibling navigation bar.
  var afterHydration = function () { requestAnimationFrame(function () { requestAnimationFrame(mountBackBar); }); };
  if (document.readyState === 'complete') afterHydration();
  else window.addEventListener('load', afterHydration, { once: true });
})();
