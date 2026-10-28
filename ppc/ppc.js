/* BNR PPC city pages. The three config lines below are injected by tools/ppc/build.py from ppc/config.json. Docs: docs/ppc-forms.md */
(function () {
  'use strict';
  var FORM = {"provider":"","endpoint":"","accessKey":"","thankYou":"/ppc/thank-you/"};
  var TRACKING = {"gtmId":"","gaId":"","adsConversion":""};
  var PHONE = (document.querySelector('.pill') || { textContent: '' }).textContent.replace('Call', '').trim();
  if (window.PPC_CONFIG) { // test hook, lets the audit set an endpoint without editing the file
    FORM = Object.assign({}, FORM, window.PPC_CONFIG.form); TRACKING = Object.assign({}, TRACKING, window.PPC_CONFIG.tracking);
  }
  var PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'msclkid', 'fbclid'];
  var KEY = 'bnr_ppc_first_touch';
  var form = document.querySelector('.lead-form');
  var dl = window.dataLayer = window.dataLayer || [];
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- first-touch campaign data, kept for the browser session ---- */
  function store(op, val) {
    try { return op === 'get' ? JSON.parse(sessionStorage.getItem(KEY) || 'null') : sessionStorage.setItem(KEY, JSON.stringify(val)); } catch (e) { return null; }
  }
  var q = new URLSearchParams(location.search), now = { params: {}, count: 0, referrer: document.referrer.slice(0, 300), landing_page: location.origin + location.pathname, first_seen: new Date().toISOString() };
  PARAMS.forEach(function (k) { var v = q.get(k); if (v) { now.params[k] = v.slice(0, 200); now.count++; } });
  var touch = store('get');
  if (!touch || (!touch.count && now.count)) { touch = now; store('set', touch); }

  /* ---- events ---- */
  function track(name, extra) {
    var e = { event: name, ppc_city: form ? form.elements.origin_city.value : '', ppc_page: location.pathname };
    PARAMS.forEach(function (k) { if (touch.params[k]) e[k] = touch.params[k]; });
    for (var k in extra) e[k] = extra[k];
    dl.push(e);
  }
  (function loadTags() { // nothing external loads while the ids are empty
    function s(src) { var t = document.createElement('script'); t.async = true; t.src = src; document.head.appendChild(t); }
    if (TRACKING.gtmId) { dl.push({ 'gtm.start': Date.now(), event: 'gtm.js' }); s('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(TRACKING.gtmId)); return; }
    var id = TRACKING.gaId || (TRACKING.adsConversion || '').split('/')[0];
    if (!id) return;
    window.gtag = function () { dl.push(arguments); };
    s('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id));
    gtag('js', new Date());
    if (TRACKING.gaId) gtag('config', TRACKING.gaId);
    if (TRACKING.adsConversion) gtag('config', TRACKING.adsConversion.split('/')[0]);
  })();
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="tel:"]');
    if (a) track('ppc_click_call', { ppc_link_location: a.closest('.callbar') ? 'callbar' : a.closest('header') ? 'header' : a.closest('.hero') ? 'hero' : 'page' });
  });

  if (!form) { // shared thank-you page
    track('ppc_thank_you', { ppc_city: new URLSearchParams(location.search).get('c') || '' });
    if (window.gtag && TRACKING.adsConversion) gtag('event', 'conversion', { send_to: TRACKING.adsConversion });
    return;
  }
  track('ppc_view');

  /* ---- hidden attribution fields ---- */
  form.elements.origin_page.value = location.origin + location.pathname;
  var hidden = { referrer: touch.referrer, landing_page: touch.landing_page, first_seen: touch.first_seen };
  PARAMS.forEach(function (k) { hidden[k] = touch.params[k] || ''; });
  Object.keys(hidden).forEach(function (k) {
    var i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = hidden[k]; form.appendChild(i);
  });

  /* ---- jump to the form (service cards, final call to action, call bar) ---- */
  var card = document.getElementById('consultation');
  function toForm(chip, focusId) {
    if (chip !== null) {
      [].forEach.call(form.querySelectorAll('input[name=service]'), function (r) { r.checked = r.value === chip; });
    }
    var f = focusId && document.getElementById(focusId);
    if (f) f.focus({ preventScroll: true });
    card.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href="#consultation"]');
    if (!a) return;
    ev.preventDefault();
    toForm(a.getAttribute('data-chip'), a.hasAttribute('data-chip') ? 'phone' : a.getAttribute('data-focus'));
  });
  var addBtn = form.querySelector('.addemail');
  if (addBtn) addBtn.addEventListener('click', function () {
    var f = form.querySelector('.field--email'); f.hidden = false; addBtn.hidden = true; f.querySelector('input').focus();
  });

  /* ---- sticky bar (phones): after the form leaves, never over the form, the closing section or the keyboard ---- */
  var bar = document.getElementById('callbar'), closing = document.getElementById('closing');
  if (bar && 'IntersectionObserver' in window) {
    var seen = { card: true, closing: false }, typing = false;
    var paint = function () {
      var on = !seen.card && !seen.closing && !typing;
      bar.classList.toggle('is-on', on);
      [].forEach.call(bar.querySelectorAll('a'), function (a) { a.tabIndex = on ? 0 : -1; });
    };
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { seen[e.target === card ? 'card' : 'closing'] = e.isIntersecting; }); paint(); });
    io.observe(card); io.observe(closing);
    document.addEventListener('focusin', function (e) { typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName); paint(); });
    document.addEventListener('focusout', function () { typing = false; paint(); });
  }

  /* ---- form ---- */
  var btn = form.querySelector('.submit'), slot = form.querySelector('.slot'), msg = form.querySelector('.msg');
  var label = btn.textContent, loadedAt = Date.now(), started = false, busy = false;
  var emailMode = form.getAttribute('data-email') || 'off';
  form.addEventListener('input', function () { if (!started) { started = true; track('ppc_form_start'); } });

  var RULES = {
    name: function (v) { return v.trim().length > 1 || 'Enter your name'; },
    phone: function (v) { return v.replace(/\D/g, '').length >= 10 || 'Enter a phone number with area code'; },
    email: function (v) { return (!v.trim() && emailMode !== 'required') || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Enter a valid email'; }
  };
  function validate() {
    var first = null;
    Object.keys(RULES).forEach(function (n) {
      var el = form.elements[n]; if (!el) return;
      var err = document.getElementById(n + '-err'), r = RULES[n](el.value);
      err.textContent = r === true ? '' : r;
      if (r === true) { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); }
      else { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', err.id); first = first || el; }
    });
    return first;
  }
  function say(text, isErr) {
    msg.textContent = text; msg.classList.toggle('is-error', !!isErr); slot.classList.toggle('is-msg', !!text);
  }
  function showOk(real) {
    form.style.visibility = 'hidden';
    card.querySelector('.ok').hidden = false;
    if (real) setTimeout(function () { location.assign(FORM.thankYou + '?c=' + encodeURIComponent(form.getAttribute('data-slug'))); }, 450);
  }
  form.addEventListener('submit', function (ev) {
    ev.preventDefault(); // personal data never goes into the URL
    if (busy) return;
    var bad = validate();
    if (bad) { bad.focus(); say(''); return; }
    if (!FORM.endpoint) { say('This demo form does not send yet. Please call ' + PHONE + '.', false); return; }
    var data = {}; [].forEach.call(form.elements, function (el) {
      if (el.name && el.name !== 'website' && (el.type !== 'radio' || el.checked)) data[el.name] = el.value;
    });
    if (form.elements.website.value || Date.now() - loadedAt < 3000) return showOk(false); // spam: look done, send nothing, no event
    busy = true; btn.disabled = true; btn.textContent = 'Sending'; say('');
    var body = FORM.provider === 'web3forms' ? Object.assign({ access_key: FORM.accessKey, subject: 'PPC lead: ' + data.origin_city, from_name: 'BNR PPC page' }, data) : data;
    var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { ctl && ctl.abort(); }, 10000);
    fetch(FORM.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.success === false) throw new Error('bad'); }); })
      .then(function () { clearTimeout(t); track('ppc_form_submit_success', { ppc_service: data.service || '' }); showOk(true); })
      .catch(function () {
        clearTimeout(t); busy = false; btn.disabled = false; btn.textContent = label;
        say('Your request was not sent. Please try again or call ' + PHONE + '.', true);
      });
  });
})();

/* ---- reveal on scroll: one observer, runs once per element, below-the-fold only (CSS in ppc.css, data-rv vocabulary: rise, words, stagger, scale, hair) ---- */
(function () {
  'use strict';
  var els = [].slice.call(document.querySelectorAll('[data-rv]'));
  if (!els.length || !('IntersectionObserver' in window) || location.hash || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  document.documentElement.classList.add('js');
  var hidden = [], vh = innerHeight;
  var io = new IntersectionObserver(function (en) {
    show(en.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; }));
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  function show(list) {
    list.forEach(function (e) {
      io.unobserve(e); e.classList.add('rv-go'); e.classList.remove('rv-h');
      var k = hidden.indexOf(e); if (k > -1) hidden.splice(k, 1);
    });
    if (list.length) setTimeout(function () { list.forEach(function (e) { e.classList.remove('rv-go'); }); }, 1500);
  }
  function words(el) { // the heading keeps its text for screen readers; the visible words are aria-hidden spans
    var h = el.querySelector('h2'), t = h.textContent, sr = document.createElement('span');
    sr.className = 'sr'; sr.textContent = t; h.textContent = ''; h.appendChild(sr);
    t.trim().split(/\s+/).forEach(function (w, i) {
      var o = document.createElement('span'), n = document.createElement('i');
      o.className = 'w'; o.setAttribute('aria-hidden', 'true'); n.textContent = w; n.style.setProperty('--d', Math.min(80 + i * 40, 400) + 'ms');
      o.appendChild(n); h.appendChild(o); h.appendChild(document.createTextNode(' '));
    });
  }
  var tops = els.map(function (e) { return e.getBoundingClientRect().top; });
  els.forEach(function (e, i) {
    if (tops[i] < vh) return; // first screen is never hidden
    var kind = e.getAttribute('data-rv');
    if (kind === 'stagger') [].forEach.call(e.children, function (c, j) { c.style.setProperty('--d', Math.min(j * 60, 360) + 'ms'); });
    if (kind === 'words') words(e);
    e.classList.add('rv-h'); hidden.push(e); io.observe(e);
  });
  function sweep() { show(hidden.filter(function (e) { return e.getBoundingClientRect().top < innerHeight * 0.88; })); }
  setTimeout(function () { sweep(); var t = setInterval(function () { sweep(); if (!hidden.length) clearInterval(t); }, 1000); }, 2500);
  addEventListener('hashchange', function () { show(hidden.slice()); });
})();

/* FAQ: one row open at a time, rows slide open and shut (native details stays the base, so no JS and reduced motion still work) */
(function () {
  var list = document.querySelector('.faq__list'); if (!list || !list.animate) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function done(d) {
    var p = d.querySelector('p'); if (!d._a) return;
    var opening = d._a.__o; d._a = null; p.style.overflow = '';
    if (!opening) { d.open = false; d.classList.remove('is-closing'); }
  }
  function settle(d) { if (d._a) { var a = d._a; a.onfinish = a.oncancel = null; a.cancel(); done(d); } }
  function run(d, opening) {
    var p = d.querySelector('p'), pad = getComputedStyle(p).paddingBottom, h;
    if (opening) { d.open = true; h = p.scrollHeight; } else { h = p.offsetHeight; d.classList.add('is-closing'); }
    p.style.overflow = 'hidden';
    var full = { height: h + 'px', paddingBottom: pad, opacity: 1 }, none = { height: '0px', paddingBottom: '0px', opacity: 0 };
    var a = p.animate(opening ? [none, { opacity: 1, offset: 0.6 }, full] : [full, { opacity: 0, offset: 0.5 }, none], { duration: opening ? 420 : 300, easing: 'cubic-bezier(.2,.7,.1,1)' });
    a.__o = opening; d._a = a;
    a.onfinish = function () { done(d); if (opening) d.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
  }
  list.addEventListener('click', function (e) {
    var s = e.target.closest && e.target.closest('summary'); if (!s || s.parentNode.tagName !== 'DETAILS') return;
    var d = s.parentNode, all = [].slice.call(list.querySelectorAll('details'));
    e.preventDefault();
    if (reduce.matches) { if (!d.open) all.forEach(function (o) { o.open = false; }); d.open = !d.open; return; }
    settle(d);
    var opening = !d.open;
    if (opening) all.forEach(function (o) { if (o !== d) { settle(o); if (o.open) run(o, false); } });
    run(d, opening);
  });
})();
