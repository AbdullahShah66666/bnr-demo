/* BNR v4 behaviour. Vanilla JS, no dependencies. Loaded before hero-v4.js (it builds the announcement band that hero-v4.js then wires up).
   Everything degrades: without JS the content is all visible (the .js class on <html> gates every hidden-until-revealed state).
   CONFIG is the one place for things that change at launch. */
(function () {
  "use strict";

  var CONFIG = {
    formEndpoint: "",   /* POST target for the forms. Empty = demo mode (nothing is sent). Swap for a WordPress route, Contact Form 7 or Fluent Forms URL. */
    maxFileMb: 10,
    fileTypes: ["image/jpeg", "image/png", "image/webp", "image/heic", "application/pdf"]
  };

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  /* ---------- announcement band: the offer text comes from data-offer on .banner. Remove the attribute value and the band goes away. ---------- */
  (function banner() {
    var b = $(".banner");
    if (!b) return;
    var offer = (b.getAttribute("data-offer") || "").trim();
    if (!offer) { b.remove(); document.documentElement.style.setProperty("--banner-h", "0px"); return; }
    var track = $(".banner__track", b);
    if (!track) return;
    function item() { var s = document.createElement("span"); s.className = "banner__item"; s.textContent = offer; return s; }
    track.textContent = "";
    for (var g = 0; g < 2; g++) {
      var grp = document.createElement("div");
      grp.className = "banner__group";
      if (g) grp.setAttribute("aria-hidden", "true");
      for (var i = 0; i < 6; i++) grp.appendChild(item());
      track.appendChild(grp);
    }
  })();

  /* ---------- reveal, line draw, count up ---------- */
  $$(".art").forEach(function (a) { $$("path, rect, line, circle, ellipse, polyline", a).forEach(function (el, i) { el.style.setProperty("--i", Math.min(i, 24)); el.setAttribute("pathLength", "1"); }); });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); if (e.target.hasAttribute("data-count")) countUp(e.target); } });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    $$(".rv, .art, [data-count]").forEach(function (el) { io.observe(el); });
  } else {
    $$(".rv, .art").forEach(function (el) { el.classList.add("is-in"); });
  }
  function countUp(el) {
    var end = parseFloat(el.getAttribute("data-count")), suffix = el.getAttribute("data-suffix") || "";
    if (isNaN(end)) return;
    if (reduce.matches) { el.textContent = end + suffix; return; }
    var t0 = performance.now(), dur = 1300;
    (function step(now) {
      var p = clamp((now - t0) / dur, 0, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  $$("[data-count]").forEach(function (el) { if (!reduce.matches) el.textContent = "0" + (el.getAttribute("data-suffix") || ""); });

  /* ---------- before and after slider (a native range input, so keyboard and touch work for free) ---------- */
  $$(".ba").forEach(function (ba) {
    var r = $(".ba__range", ba);
    if (!r) return;
    function set() { ba.style.setProperty("--pos", r.value + "%"); r.setAttribute("aria-valuetext", r.value + " percent finished"); }
    r.addEventListener("input", set); set();
  });

  /* ---------- projects: data array, filter chips, pinned horizontal rail ---------- */
  (function projects() {
    var work = $(".work"), rail = work && $(".rail"), dataEl = $("#projects-data");
    if (!work || !rail || !dataEl) return;
    var items = [];
    try { items = JSON.parse(dataEl.textContent); } catch (e) { return; }
    var tpl = $("#art-templates");
    function art(name) { var t = tpl && tpl.content.querySelector('[data-art="' + name + '"]'); return t ? t.innerHTML : ""; }
    items.forEach(function (p) {
      var c = document.createElement("article");
      c.className = "pcard"; c.setAttribute("data-filter", p.filter);
      c.innerHTML = '<div class="pcard__art">' + art(p.art) + '<span class="pcard__flag">Placeholder</span></div>' +
        '<h3 class="pcard__type"></h3><p class="pcard__meta"></p>';
      c.querySelector(".pcard__type").textContent = p.type;
      c.querySelector(".pcard__meta").textContent = p.city + ". " + p.scope;
      rail.appendChild(c);
    });
    $$(".art", rail).forEach(function (a) { $$("path, rect, line, circle, ellipse, polyline", a).forEach(function (el, i) { el.style.setProperty("--i", Math.min(i, 24)); el.setAttribute("pathLength", "1"); }); if (io) io.observe(a); else a.classList.add("is-in"); });

    var dist = 0;
    function layout() {
      var pin = window.matchMedia("(min-width: 901px)").matches && !reduce.matches;
      if (!pin) { work.classList.remove("is-pinned"); rail.style.transform = ""; work.style.removeProperty("--rail-h"); return; }
      work.classList.add("is-pinned");
      rail.style.transform = "translate3d(0,0,0)";
      dist = Math.max(0, rail.scrollWidth - window.innerWidth);
      work.style.setProperty("--rail-h", (window.innerHeight + dist) + "px");
      update();
    }
    function update() {
      if (!work.classList.contains("is-pinned")) return;
      var run = work.offsetHeight - window.innerHeight;
      var p = run > 0 ? clamp(-work.getBoundingClientRect().top / run, 0, 1) : 0;
      rail.style.transform = "translate3d(" + (-p * dist).toFixed(1) + "px,0,0)";
    }
    window.addEventListener("scroll", function () { requestAnimationFrame(update); }, { passive: true });
    window.addEventListener("resize", layout);
    reduce.addEventListener && reduce.addEventListener("change", layout);

    var chips = $$(".chip", work);
    chips.forEach(function (ch) {
      ch.addEventListener("click", function () {
        var f = ch.getAttribute("data-f");
        chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === ch)); });
        $$(".pcard", rail).forEach(function (c) { c.hidden = !(f === "all" || c.getAttribute("data-filter") === f); });
        rail.scrollLeft = 0; layout();
        var live = $("#work-live"); if (live) live.textContent = $$(".pcard", rail).filter(function (c) { return !c.hidden; }).length + " projects shown";
      });
    });
    layout();
    window.addEventListener("load", layout);
  })();

  /* ---------- service area: the list and the pins light each other ---------- */
  (function area() {
    var lis = $$(".cities li[data-city]"), pins = $$(".map .pin[data-city]");
    if (!lis.length) return;
    function on(city, v) {
      lis.forEach(function (l) { if (l.getAttribute("data-city") === city) l.classList.toggle("is-on", v); });
      pins.forEach(function (p) { if (p.getAttribute("data-city") === city) p.classList.toggle("is-on", v); });
    }
    lis.forEach(function (l) { var c = l.getAttribute("data-city"); l.addEventListener("mouseenter", function () { on(c, true); }); l.addEventListener("mouseleave", function () { on(c, false); }); });
    pins.forEach(function (p) { var c = p.getAttribute("data-city"); p.addEventListener("mouseenter", function () { on(c, true); }); p.addEventListener("mouseleave", function () { on(c, false); }); });
  })();

  /* ---------- reviews: render from the data array if it has anything, else the "coming soon" block stays ---------- */
  (function reviews() {
    var host = $("#reviews-list"), dataEl = $("#reviews-data");
    if (!host || !dataEl) return;
    var items = []; try { items = JSON.parse(dataEl.textContent); } catch (e) { return; }
    if (!items.length) return;
    host.textContent = ""; host.className = "rev";
    var STAR = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.6l2.5 5.4 5.9.7-4.4 4 1.2 5.8L10 14.6l-5.2 2.9 1.2-5.8-4.4-4 5.9-.7L10 1.6Z" fill="currentColor"/></svg>';
    items.slice(0, 3).forEach(function (r) { /* each review: { name, city, text, stars } */
      var c = document.createElement("figure"); c.className = "rcard"; c.style.margin = "0";
      var n = Math.max(1, Math.min(5, parseInt(r.stars, 10) || 5));
      var st = document.createElement("span"); st.className = "stars"; st.setAttribute("role", "img"); st.setAttribute("aria-label", n + " out of 5 stars");
      st.innerHTML = new Array(n + 1).join(STAR);
      var q = document.createElement("blockquote"); q.textContent = r.text;
      var ci = document.createElement("cite"); ci.textContent = r.name + (r.city ? ", " + r.city : "");
      c.appendChild(st); c.appendChild(q); c.appendChild(ci); host.appendChild(c);
    });
  })();

  /* ---------- forms ---------- */
  $$(".form[data-form]").forEach(function (form) {
    var fields = $$("[data-req], [data-kind]", form);
    var qs = new URLSearchParams(location.search), svc = qs.get("service"), sel = $('select[name="service"]', form);
    var alias = { deck: "deck-siding", siding: "deck-siding" }; /* the Contact page still has one Deck or siding choice */
    if (svc && sel) { var opt = $$("option", sel).filter(function (o) { return o.value === svc || o.value === alias[svc]; })[0]; if (opt) sel.value = opt.value; }
    function check(el) {
      var v = (el.value || "").trim(), kind = el.getAttribute("data-kind"), msg = "";
      if (el.hasAttribute("data-req") && !v) msg = "Please fill this in.";
      else if (v && kind === "phone" && v.replace(/\D/g, "").length < 10) msg = "Enter a phone number with area code.";
      else if (v && kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = "Enter a valid email address.";
      else if (v && kind === "zip" && !/^\d{5}(-\d{4})?$/.test(v)) msg = "Enter a 5 digit ZIP code.";
      else if (kind === "file" && el.files && el.files[0]) {
        var f = el.files[0];
        if (CONFIG.fileTypes.indexOf(f.type) < 0) msg = "Use a JPG, PNG, WebP, HEIC or PDF file.";
        else if (f.size > CONFIG.maxFileMb * 1048576) msg = "The file is over " + CONFIG.maxFileMb + " MB.";
      }
      var err = el.id && $("#" + el.id + "-err", form);
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      if (err) err.textContent = msg;
      return !msg;
    }
    fields.forEach(function (el) { el.addEventListener("blur", function () { if (el.value || el.getAttribute("aria-invalid")) check(el); }); el.addEventListener("input", function () { if (el.getAttribute("aria-invalid") === "true") check(el); }); el.addEventListener("change", function () { if (el.getAttribute("data-kind") === "file") check(el); }); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var hp = $('input[name="company"]', form); if (hp && hp.value) return; /* honeypot: bots fill it, people never see it */
      var bad = fields.filter(function (el) { return !check(el); });
      if (bad.length) { bad[0].focus(); return; }
      var ok = $(".form__ok", form), msg = $(".form__ok-text", form);
      function done(sent) {
        if (msg) msg.textContent = sent ? "We have your details. Someone from the office will get back to you." : "Demo mode: this form is not connected yet, so nothing was sent. To reach the office now, call (425) 696-7586.";
        form.classList.add("is-done"); if (ok) { ok.setAttribute("tabindex", "-1"); ok.focus(); }
      }
      if (!CONFIG.formEndpoint) { done(false); return; }
      var btn = $('[type="submit"]', form); if (btn) btn.disabled = true;
      fetch(CONFIG.formEndpoint, { method: "POST", body: new FormData(form) })
        .then(function (r) { if (!r.ok) throw new Error("bad"); done(true); })
        .catch(function () { if (btn) btn.disabled = false; var s = $(".form__fail", form); if (s) { s.hidden = false; s.focus(); } });
    });
  });

  /* ---------- "Ask about your ADU" (and any link with data-service) pre-selects the project type in the closing form ---------- */
  $$("[data-service]").forEach(function (a) {
    a.addEventListener("click", function () { var s = $('.fin select[name="service"]'); if (s) s.value = a.getAttribute("data-service"); });
  });

  /* ---------- phone action bar: appears once the hero is behind you (landing) or after a short scroll (other pages) ---------- */
  (function mbar() {
    var bar = $(".mbar"), hero = $(".hero"), menu = $("#menu");
    if (!bar) return;
    document.body.classList.add("has-mbar");
    function upd() { var on = hero ? hero.getBoundingClientRect().bottom <= 0 : window.scrollY > 240; bar.classList.toggle("is-on", on); }
    window.addEventListener("scroll", function () { requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener("resize", upd); upd();
    if (menu && "MutationObserver" in window) new MutationObserver(function () { document.body.classList.toggle("menu-is-open", menu.classList.contains("is-open")); }).observe(menu, { attributes: true, attributeFilter: ["class"] });
  })();

  /* ---------- About hero: a small depth tilt (mouse only, no 3D library). Static for touch and reduced motion. ---------- */
  (function tilt() {
    var t = $(".tilt");
    if (!t || reduce.matches || !window.matchMedia("(hover: hover) and (min-width: 901px)").matches) return;
    var raf = 0, x = 0, y = 0;
    t.addEventListener("pointermove", function (e) { var r = t.getBoundingClientRect(); x = ((e.clientX - r.left) / r.width - 0.5) * 2; y = ((e.clientY - r.top) / r.height - 0.5) * 2; if (!raf) raf = requestAnimationFrame(function () { raf = 0; t.style.setProperty("--tx", x.toFixed(3)); t.style.setProperty("--ty", y.toFixed(3)); }); });
    t.addEventListener("pointerleave", function () { t.style.setProperty("--tx", 0); t.style.setProperty("--ty", 0); });
  })();
})();
