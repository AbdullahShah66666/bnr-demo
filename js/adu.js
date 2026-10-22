/* ADU section (#adu): "What would you use it for?" Vanilla JS, no library, no autoplay. Selection is by click, tap, keys or swipe, never by hover.
   TO ADD A PHOTO: fill the entry in ADU_PHOTOS (src and alt are required, focus is the crop point). No markup edit. */
(function () {
  "use strict";
  var P = { src: "", srcset: "", avif: "", width: 1200, height: 900, alt: "", focus: "50% 50%" };
  var ADU_PHOTOS = { rental: P, family: P, office: P, guest: P };
  var sec = document.getElementById("adu");
  if (!sec) return;
  var sel = sec.querySelector(".sel"), hl = sec.querySelector(".use-hl"), stage = sec.querySelector(".adu__stage"), live = sec.querySelector(".adu__live");
  var tabs = [].slice.call(sel.querySelectorAll(".sel__btn")), slots = [].slice.call(stage.querySelectorAll(".pslot"));
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cur = -1, n = tabs.length;
  if (/[?&]contrast=1/.test(location.search)) sec.classList.add("is-contrast");

  tabs.forEach(function (t, i) {
    var k = t.getAttribute("data-use");
    t.id = "tab-" + k; t.setAttribute("role", "tab");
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
  stage.setAttribute("role", "tabpanel");

  function place(anim) {
    var t = tabs[cur]; if (!t) return;
    if (!anim) hl.classList.add("no-anim");
    hl.style.setProperty("--hx", t.offsetLeft + "px"); hl.style.setProperty("--hy", t.offsetTop + "px");
    hl.style.setProperty("--hw", t.offsetWidth + "px"); hl.style.setProperty("--hh", t.offsetHeight + "px");
    if (!anim) { void hl.offsetWidth; requestAnimationFrame(function () { hl.classList.remove("no-anim"); }); }
  }
  function set(i, user) {
    if (i === cur) return;
    var first = cur < 0; cur = i;
    tabs.forEach(function (t, j) { t.setAttribute("aria-selected", j === i ? "true" : "false"); t.tabIndex = j === i ? 0 : -1; });
    slots.forEach(function (f, j) { f.classList.toggle("is-act", j === i); });
    stage.setAttribute("aria-labelledby", tabs[i].id);
    if (!first && !reduce) { stage.classList.add("is-tick"); void stage.offsetWidth; requestAnimationFrame(function () { stage.classList.remove("is-tick"); }); } /* the corner ticks redraw */
    if (user && live) live.textContent = tabs[i].querySelector(".sel__name").textContent + " selected";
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

  /* first reveal: the frame wipes in */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { sec.classList.add("is-run"); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(stage);
  } else sec.classList.add("is-run");

  /* swipe on the frame */
  var x0 = null, y0 = 0;
  stage.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener("touchend", function (e) {
    if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) set((cur + (dx < 0 ? 1 : -1) + n) % n, true);
  });
})();
