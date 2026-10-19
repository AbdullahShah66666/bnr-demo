/* "Who we are" (#about): a four-step list that swaps one photo slot. Vanilla JS, no library.
   TO ADD A PHOTO: fill one entry below (src is the minimum; alt is required). Nothing else changes, no markup edit.
     { slot: 'about-1', src: 'assets/about-1.webp', alt: 'Describe the photo', focus: '50% 40%' }
   Optional per entry: srcset (webp widths), avif (avif srcset), width, height (the file's real size), caption. */
(function () {
  "use strict";
  var ABOUT_PHOTOS = [
    { slot: "about-1", src: "", srcset: "", avif: "", width: 1600, height: 2000, alt: "", focus: "50% 40%", caption: "" }, /* Free consultation */
    { slot: "about-2", src: "", srcset: "", avif: "", width: 1600, height: 2000, alt: "", focus: "50% 40%", caption: "" }, /* Design and quote */
    { slot: "about-3", src: "", srcset: "", avif: "", width: 1600, height: 2000, alt: "", focus: "50% 40%", caption: "" }, /* Build */
    { slot: "about-4", src: "", srcset: "", avif: "", width: 1600, height: 2000, alt: "", focus: "50% 40%", caption: "" }  /* Walkthrough */
  ];
  var SIZES = "(min-width: 901px) 40vw, 92vw", EVERY = 6500;

  var root = document.getElementById("about"), fig = root && root.querySelector(".pslot");
  if (!root || !fig) return;
  var rows = [].slice.call(root.querySelectorAll(".srow")), num = fig.querySelector(".pslot__num");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var cur = 0, touched = false, hover = false, inView = false, timer = 0;

  /* build one picture per filled entry; empty entries leave the frame as it is */
  var pics = ABOUT_PHOTOS.map(function (e) {
    if (!e.src) return null;
    if (!e.alt) console.warn("[about] slot " + e.slot + " has a photo but no alt text. Add alt in ABOUT_PHOTOS.");
    var pic = document.createElement("picture"), img = new Image();
    pic.className = "pslot__img";
    if (e.avif) { var s = document.createElement("source"); s.type = "image/avif"; s.srcset = e.avif; s.sizes = SIZES; pic.appendChild(s); }
    img.src = e.src; if (e.srcset) img.srcset = e.srcset;
    img.sizes = SIZES; img.alt = e.alt || ""; img.width = e.width; img.height = e.height;
    img.loading = "lazy"; img.decoding = "async"; img.style.objectPosition = e.focus || "50% 50%";
    pic.appendChild(img); fig.appendChild(pic);
    if (e.caption) { var c = document.createElement("figcaption"); c.textContent = e.caption; pic.appendChild(c); }
    return pic;
  });

  function show(i) {
    cur = i;
    rows.forEach(function (r, k) {
      var on = k === i; r.classList.toggle("is-on", on);
      r.querySelector(".srow__btn").setAttribute("aria-expanded", String(on));
    });
    fig.setAttribute("data-slot", ABOUT_PHOTOS[i].slot);
    if (num) num.textContent = "0" + (i + 1);
    pics.forEach(function (p, k) { if (p) p.classList.toggle("is-on", k === i); });
    fig.classList.toggle("is-filled", !!pics[i]);
    redraw();
  }
  function redraw() { fig.classList.remove("is-draw"); void fig.offsetWidth; fig.classList.add("is-draw"); } /* redraw the corner ticks */
  function pick(i) { if (i !== cur) show(i); }

  rows.forEach(function (r, i) {
    var btn = r.querySelector(".srow__btn");
    r.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { touched = true; pick(i); } });
    btn.addEventListener("focus", function () { touched = true; pick(i); });
    btn.addEventListener("click", function () { touched = true; pick(i); });
    btn.addEventListener("keydown", function (e) {
      var k = e.key, n = k === "ArrowDown" || k === "ArrowRight" ? i + 1 : k === "ArrowUp" || k === "ArrowLeft" ? i - 1 : k === "Home" ? 0 : k === "End" ? rows.length - 1 : null;
      if (n === null) return; e.preventDefault(); rows[(n + rows.length) % rows.length].querySelector(".srow__btn").focus();
    });
  });

  /* auto advance: only while the section is on screen, never after the visitor has used the list, paused on hover, off for reduced motion */
  function tick() { if (!touched && !hover && inView && !reduce.matches) show((cur + 1) % rows.length); }
  root.addEventListener("mouseenter", function () { hover = true; });
  root.addEventListener("mouseleave", function () { hover = false; });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { inView = es[0].isIntersecting; if (inView && !timer) { timer = setInterval(tick, EVERY); redraw(); } }, { threshold: 0.4 }).observe(root);
  }
  show(0);
})();
