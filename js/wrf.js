/* Why (#why), Reviews (#reviews) and FAQ (#faq). Vanilla JS, no library, no autoplay. Each effect is switched by a word in the section's data-fx.
   HOW TO ADD A REAL REVIEW: add one object to REVIEWS (all of name, city, source and text are needed, plus a url for the review).
     { name: "Maria S.", city: "Bellevue", service: "Kitchen", text: "Their words.", source: "google", url: "https://...", date: "2026-10" }
   With REVIEWS empty and DEMO_PLACEHOLDERS true the deck shows clearly marked sample cards. Set DEMO_PLACEHOLDERS to false for launch with no reviews. */
(function () {
  "use strict";
  var DEMO_PLACEHOLDERS = true;
  var REVIEWS = [
    // { name: "", city: "", service: "", text: "", source: "google|yelp|angi|direct", url: "", date: "" }
  ];
  var RATINGS = { google: { score: "", count: "", url: "" }, yelp: { score: "", count: "", url: "" }, angi: { score: "", count: "", url: "" } };
  var EASE = "cubic-bezier(0.2, 0.7, 0.1, 1)";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function has(sec, k) { return (" " + (sec.getAttribute("data-fx") || "") + " ").indexOf(" " + k + " ") > -1; }
  var why = $("#why"), rv = $("#reviews"), fq = $("#faq"), vis = {};

  /* which sections are on screen: pointer effects only run for those */
  if ("IntersectionObserver" in window) {
    var vo = new IntersectionObserver(function (es) { es.forEach(function (e) { vis[e.target.id] = e.isIntersecting; }); }, { threshold: 0 });
    [why, rv, fq].forEach(function (s) { if (s) vo.observe(s); });
  } else { [why, rv, fq].forEach(function (s) { if (s) vis[s.id] = true; }); }

  /* why: a numeral fills with gold while its panel crosses the middle of the screen */
  if (why && has(why, "numeral") && "IntersectionObserver" in window) {
    var lo = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("is-lit", e.isIntersecting); }); }, { rootMargin: "-42% 0px -42% 0px" });
    $$(".why__p", why).forEach(function (p) { lo.observe(p); });
  }

  /* shared pointer effects: a faint glow inside a card or list, and buttons that drift toward a fine pointer */
  if (fine && !reduce) {
    var host = null, mx = 0, my = 0, sraf = 0;
    [why, rv, fq].forEach(function (sec) {
      if (!sec || !has(sec, "spot")) return;
      sec.addEventListener("pointermove", function (e) {
        var h = e.target.closest && e.target.closest("[data-spot]");
        if (host && host !== h) host.classList.remove("is-spot");
        host = h; if (!h) return; mx = e.clientX; my = e.clientY; h.classList.add("is-spot");
        if (!sraf) sraf = requestAnimationFrame(function () { sraf = 0; if (!host) return; var r = host.getBoundingClientRect(); host.style.setProperty("--mx", (mx - r.left) + "px"); host.style.setProperty("--my", (my - r.top) + "px"); });
      });
      sec.addEventListener("pointerleave", function () { if (host) host.classList.remove("is-spot"); host = null; });
    });
    var mags = [], px = 0, py = 0, inside = false, mraf = 0;
    [why, rv, fq].forEach(function (sec) { if (sec && has(sec, "magnet")) $$(".why__cta, .fq__cta, .rvw__b", sec).forEach(function (el) { mags.push({ el: el, sec: sec.id, x: 0, y: 0 }); }); });
    var tick = function () {
      mraf = 0; var busy = false;
      mags.forEach(function (m) {
        if (!vis[m.sec]) return;
        var r = m.el.getBoundingClientRect(), cx = r.left + r.width / 2 - m.x, cy = r.top + r.height / 2 - m.y, dx = px - cx, dy = py - cy, d = Math.sqrt(dx * dx + dy * dy) || 1, half = Math.max(r.width, r.height) / 2;
        var s = inside && d < half + 80 ? 6 * Math.max(0, 1 - Math.max(0, d - half) / 80) : 0, gx = dx / d * s, gy = dy / d * s;
        m.x += (gx - m.x) * 0.2; m.y += (gy - m.y) * 0.2;
        if (Math.abs(gx - m.x) + Math.abs(gy - m.y) > 0.05) busy = true; else { m.x = gx; m.y = gy; }
        m.el.style.translate = m.x.toFixed(2) + "px " + m.y.toFixed(2) + "px";
      });
      if (busy) mraf = requestAnimationFrame(tick);
    };
    if (mags.length) {
      document.addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; inside = true; if (!mraf) mraf = requestAnimationFrame(tick); }, { passive: true });
      document.addEventListener("pointerleave", function () { inside = false; if (!mraf) mraf = requestAnimationFrame(tick); });
    }
  }

  /* reviews: a layered deck. Real cards come only from REVIEWS. */
  if (rv) (function () {
    var deck = $(".rvw__deck", rv), ini = $(".rvw__ini", rv), ctl = $(".rvw__ctl", rv), live = $(".rvw__live", rv), count = $(".rvw__count", rv), lede = $(".lede", rv);
    var data = [], ph = false, cur = 0, cards = [], dots = [];
    REVIEWS.forEach(function (r, i) {
      var miss = ["name", "city", "source", "text", "url"].filter(function (k) { return !r || !r[k]; });
      if (miss.length) console.warn("[reviews] review " + (i + 1) + " is missing: " + miss.join(", "));
      if (r && r.name && r.city && r.source && r.text) data.push(r);
    });
    if (!data.length) {
      if (DEMO_PLACEHOLDERS) { ph = true; for (var k = 0; k < 4; k++) data.push({ name: "Client name", city: "City", service: "Service", text: "Your client's words will appear here, in their own voice.", source: "" }); }
      else { rv.classList.add("is-compact"); if (lede) lede.textContent = "Read what homeowners say about us."; return; }
    }
    var n = data.length;
    function initials(name) { var p = name.replace(/[^A-Za-z\s]/g, "").trim().split(/\s+/); return ((p[0] || "?")[0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase(); }
    var names = { google: "Google", yelp: "Yelp", angi: "Angi", direct: "Direct" };
    data.forEach(function (r, i) {
      var c = document.createElement("article"); c.className = "rvw__card"; c.setAttribute("role", "group"); c.setAttribute("aria-roledescription", "slide"); c.setAttribute("aria-label", "Review " + (i + 1) + " of " + n);
      var meta = ph ? "City, Service" : r.city + (r.service ? ", " + r.service : "") + (r.source && names[r.source] ? " on " + names[r.source] : "");
      c.innerHTML = (ph ? '<span class="rvw__tag">Sample layout</span>' : "") + '<p class="rvw__q"></p><div class="rvw__who"><b></b><span></span></div>';
      c.querySelector(".rvw__q").textContent = r.text; c.querySelector("b").textContent = r.name; c.querySelector(".rvw__who span").textContent = meta;
      if (ph) { c.setAttribute("data-placeholder", ""); c.setAttribute("data-nosnippet", ""); c.setAttribute("aria-hidden", "true"); }
      deck.appendChild(c); cards.push(c);
      var d = document.createElement("button"); d.type = "button"; d.className = "rvw__i"; d.textContent = ph ? String(i + 1) : initials(r.name);
      if (ph) { d.setAttribute("aria-hidden", "true"); d.tabIndex = -1; } else d.setAttribute("aria-label", "Show the review from " + r.name);
      d.addEventListener("click", function () { go(i); }); ini.appendChild(d); dots.push(d);
    });
    if (ph) { deck.setAttribute("aria-hidden", "true"); deck.removeAttribute("tabindex"); ini.setAttribute("aria-hidden", "true"); }
    /* a rating shows only when both the score and the count are filled in */
    var rate = $(".rvw__rate", rv), shown = [];
    Object.keys(RATINGS).forEach(function (k) { var x = RATINGS[k]; if (x && x.score && x.count) shown.push(x.score + " out of 5 from " + x.count + " reviews on " + names[k]); });
    if (rate && shown.length) { rate.textContent = shown.join(". "); rate.hidden = false; rate.removeAttribute("data-confirm"); }

    function draw(prev, dir) {
      cards.forEach(function (c, k) {
        var d = (k - cur + n) % n, pos = d < 3 ? String(d) : "x";
        c.classList.toggle("is-top", d === 0);
        if (!ph) c.setAttribute("aria-hidden", d === 0 ? "false" : "true");
        if (prev === null) { c.dataset.pos = pos; return; }
        if (dir < 0 && d === 0 && !reduce) { c.classList.add("no-anim"); c.dataset.pos = "exit"; void c.offsetWidth; requestAnimationFrame(function () { c.classList.remove("no-anim"); c.dataset.pos = "0"; }); }
        else if (dir > 0 && k === prev && !reduce) { c.dataset.pos = "exit"; setTimeout(function () { c.classList.add("no-anim"); c.dataset.pos = pos; void c.offsetWidth; c.classList.remove("no-anim"); }, 640); }
        else c.dataset.pos = pos;
      });
      dots.forEach(function (d, k) { if (k === cur) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
      if (count) count.innerHTML = "<b>" + (cur < 9 ? "0" : "") + (cur + 1) + "</b> / " + (n < 10 ? "0" : "") + n;
    }
    function go(to) {
      var t = ((to % n) + n) % n; if (t === cur || n < 2) return;
      var prev = cur, dir = ((t - cur + n) % n) <= n / 2 ? 1 : -1; cur = t; draw(prev, dir);
      if (live && !ph) live.textContent = data[cur].name + ", review " + (cur + 1) + " of " + n;
    }
    draw(null, 0);
    if (n < 2 && ctl) ctl.hidden = true;
    $(".rvw__prev", rv).addEventListener("click", function () { go(cur - 1); });
    $(".rvw__next", rv).addEventListener("click", function () { go(cur + 1); });
    deck.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); } });
    var x0 = null, y0 = 0;
    deck.addEventListener("pointerdown", function (e) { x0 = e.clientX; y0 = e.clientY; });
    deck.addEventListener("pointerup", function (e) { if (x0 === null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) go(cur + (dx < 0 ? 1 : -1)); });
    deck.addEventListener("pointercancel", function () { x0 = null; });
  })();

  /* faq: native details, enhanced with a height animation. One row open at a time. */
  if (fq) {
    var rows = $$("details.fq__row", fq).filter(function (r) { return !r.hidden; });
    rows.forEach(function (r) { r.removeAttribute("name"); r._t = 0; r._w = r.open; });
    var openRow = function (r) {
      var a = $(".fq__a", r); ++r._t; r._w = true; a.getAnimations().forEach(function (x) { x.cancel(); }); r.open = true;
      if (reduce) return;
      var h = a.scrollHeight; a.animate([{ height: "0px" }, { height: h + "px" }], { duration: 400, easing: EASE });
      a.firstElementChild.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 400, delay: 60, easing: EASE, fill: "backwards" });
    };
    var closeRow = function (r) {
      var a = $(".fq__a", r), t = ++r._t; r._w = false; a.getAnimations().forEach(function (x) { x.cancel(); });
      if (reduce || !r.open) { r.open = false; return; }
      a.animate([{ height: a.offsetHeight + "px" }, { height: "0px" }], { duration: 300, easing: EASE }).onfinish = function () { if (r._t === t) r.open = false; };
    };
    rows.forEach(function (r) {
      $("summary", r).addEventListener("click", function (e) {
        e.preventDefault();
        if (r._w) { closeRow(r); return; }
        rows.forEach(function (o) { if (o !== r && o._w) closeRow(o); });
        openRow(r);
      });
    });
  }
})();
