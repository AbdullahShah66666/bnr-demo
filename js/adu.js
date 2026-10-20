/* ADU section (#adu): "What would you use it for?" Vanilla JS, no library, no autoplay. Selection is by click, tap, keys or swipe, never by hover.
   TO ADD A PHOTO: fill the entry in ADU_PHOTOS (src and alt are required, focus is the crop point). No markup edit. */
(function () {
  "use strict";
  var P = { src: "", srcset: "", avif: "", width: 1200, height: 900, alt: "", focus: "50% 50%" };
  var ADU_PHOTOS = { rental: P, family: P, office: P, guest: P };
  var sec = document.getElementById("adu");
  if (!sec) return;
  var sel = sec.querySelector(".sel"), hl = sec.querySelector(".use-hl"), stage = sec.querySelector(".adu__stage");
  var tabs = [].slice.call(sel.querySelectorAll(".sel__btn")), panels = [].slice.call(sec.querySelectorAll(".use"));
  var slots = [].slice.call(stage.querySelectorAll(".pslot")), lot = sec.querySelector(".lot"), live = sec.querySelector(".adu__live");
  var wbox = sec.querySelector(".stm__w"), cta = sec.querySelector(".adu__cta");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var cur = -1, n = tabs.length, seq = 0;
  if (/[?&]contrast=1/.test(location.search)) sec.classList.add("is-contrast");

  tabs.forEach(function (t, i) {
    var k = t.getAttribute("data-use");
    t.id = "tab-" + k; t.setAttribute("role", "tab"); t.setAttribute("aria-controls", "use-" + k);
    panels[i].setAttribute("role", "tabpanel"); panels[i].setAttribute("aria-labelledby", t.id);
    var e = ADU_PHOTOS[k], fig = slots[i];
    if (!e || !e.src) return;
    if (!e.alt) console.warn("[adu] slot adu-" + k + " has a photo but no alt text. Add alt in ADU_PHOTOS.");
    var pic = document.createElement("picture"), img = new Image(), sz = "(min-width: 1100px) 56vw, 92vw";
    pic.className = "pslot__img";
    if (e.avif) { var s = document.createElement("source"); s.type = "image/avif"; s.srcset = e.avif; s.sizes = sz; pic.appendChild(s); }
    img.src = e.src; if (e.srcset) img.srcset = e.srcset;
    img.sizes = sz; img.alt = e.alt || ""; img.width = e.width; img.height = e.height; img.loading = "lazy"; img.decoding = "async";
    img.style.objectPosition = e.focus || "50% 50%";
    pic.appendChild(img); fig.appendChild(pic); fig.classList.add("is-filled");
    requestAnimationFrame(function () { pic.classList.add("is-on"); });
  });
  sel.setAttribute("role", "tablist"); sel.setAttribute("aria-label", "What would you use it for?");
  panels.forEach(function (p) { [].slice.call(p.querySelectorAll(".use__l li")).forEach(function (li, j) { li.style.setProperty("--i", j + 2); }); p.querySelector(".use__d").style.setProperty("--i", 1); });

  function place(anim) {
    var t = tabs[cur]; if (!t) return;
    if (!anim) hl.classList.add("no-anim");
    hl.style.setProperty("--hx", t.offsetLeft + "px"); hl.style.setProperty("--hy", t.offsetTop + "px");
    hl.style.setProperty("--hw", t.offsetWidth + "px"); hl.style.setProperty("--hh", t.offsetHeight + "px");
    if (!anim) { void hl.offsetWidth; requestAnimationFrame(function () { hl.classList.remove("no-anim"); }); }
  }
  function morph(word) {
    var old = wbox.querySelector(".stm__cur");
    if (reduce) { old.textContent = word; return; }
    wbox.querySelectorAll(".stm__in").forEach(function (x) { x.remove(); });
    var nw = document.createElement("span"); nw.className = "stm__in"; nw.textContent = word; wbox.appendChild(nw);
    var my = ++seq; old.classList.add("is-out");
    requestAnimationFrame(function () { requestAnimationFrame(function () { nw.classList.add("is-in"); }); });
    setTimeout(function () { if (my !== seq) return; old.textContent = word; old.className = "stm__cur"; old.style.transition = "none"; void old.offsetWidth; old.style.transition = ""; nw.remove(); }, 640);
  }
  function set(i, user) {
    if (i === cur) return;
    var first = cur < 0; cur = i;
    var k = tabs[i].getAttribute("data-use"), word = tabs[i].getAttribute("data-word");
    tabs.forEach(function (t, j) { t.setAttribute("aria-selected", j === i ? "true" : "false"); t.tabIndex = j === i ? 0 : -1; });
    panels.forEach(function (p, j) { p.hidden = j !== i; });
    slots.forEach(function (f, j) { f.classList.toggle("is-act", j === i); });
    lot.setAttribute("data-use", k);
    if (first) wbox.querySelector(".stm__cur").textContent = word; else morph(word);
    if (user && live) live.textContent = "Planned for " + word + ".";
    place(!first);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { set(i, true); });
    t.addEventListener("keydown", function (e) {
      var k = e.key, j = k === "ArrowRight" || k === "ArrowDown" ? i + 1 : k === "ArrowLeft" || k === "ArrowUp" ? i - 1 : k === "Home" ? 0 : k === "End" ? n - 1 : null;
      if (j === null) return;
      e.preventDefault(); tabs[(j + n) % n].focus();
    });
  });
  var m = /[?&]use=(rental|family|office|guest)(&|$)/.exec(location.search);
  set(m ? tabs.map(function (t) { return t.getAttribute("data-use"); }).indexOf(m[1]) : 0, false);
  if ("ResizeObserver" in window) new ResizeObserver(function () { place(false); }).observe(sel);
  window.addEventListener("resize", function () { place(false); });

  /* first reveal: the stage wipes in and the plan draws */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { sec.classList.add("is-run"); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(stage);
  } else sec.classList.add("is-run");

  /* swipe on the stage */
  var x0 = null, y0 = 0;
  stage.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener("touchend", function (e) {
    if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) set((cur + (dx < 0 ? 1 : -1) + n) % n, true);
  });

  /* the button drifts up to 6px toward a fine pointer within 80px */
  if (fine && !reduce && cta) {
    var raf = 0, px = 0, py = 0, cx = 0, cy = 0, inside = false;
    function tick() {
      raf = 0; var r = cta.getBoundingClientRect(), mx = r.left + r.width / 2 - cx, my = r.top + r.height / 2 - cy;
      var dx = px - mx, dy = py - my, d = Math.sqrt(dx * dx + dy * dy) || 1, s = inside && d < 80 + r.width / 2 ? 6 * Math.max(0, 1 - Math.max(0, d - r.width / 2) / 80) : 0;
      var gx = dx / d * s, gy = dy / d * s; cx += (gx - cx) * 0.2; cy += (gy - cy) * 0.2;
      cta.style.translate = cx.toFixed(2) + "px " + cy.toFixed(2) + "px";
      if (Math.abs(gx - cx) + Math.abs(gy - cy) > 0.05) raf = requestAnimationFrame(tick); else { cx = gx; cy = gy; cta.style.translate = cx + "px " + cy + "px"; }
    }
    sec.addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; inside = true; if (!raf) raf = requestAnimationFrame(tick); });
    sec.addEventListener("pointerleave", function () { inside = false; if (!raf) raf = requestAnimationFrame(tick); });
  }
})();
