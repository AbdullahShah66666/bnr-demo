/* Services (#services): refined cards. Vanilla JS, no library. Effects are switched by data-fx on the section.
   TO ADD A PHOTO: fill the entry in SERVICE_PHOTOS (src and alt are required, focus is the crop point). No markup edit. */
(function () {
  "use strict";
  var SERVICE_PHOTOS = {
    kitchen: { src: "", srcset: "", avif: "", width: 1200, height: 1500, alt: "", focus: "50% 50%" },
    bathroom: { src: "", srcset: "", avif: "", width: 1200, height: 1500, alt: "", focus: "50% 50%" },
    adu: { src: "", srcset: "", avif: "", width: 1200, height: 1500, alt: "", focus: "50% 50%" },
    deck: { src: "", srcset: "", avif: "", width: 1200, height: 1500, alt: "", focus: "50% 50%" },
    siding: { src: "", srcset: "", avif: "", width: 1200, height: 1500, alt: "", focus: "50% 50%" },
    "flooring-painting": { src: "", srcset: "", avif: "", width: 1200, height: 1500, alt: "", focus: "50% 50%" }
  };
  var sec = document.getElementById("services");
  if (!sec) return;
  var v = sec.getAttribute("data-variant"), fx = " " + (sec.getAttribute("data-fx") || "") + " ";
  function has(k) { return fx.indexOf(" " + k + " ") > -1; }
  function mq(q) { return matchMedia(q).matches; }
  var reduce = mq("(prefers-reduced-motion: reduce)"), fine = mq("(hover: hover) and (pointer: fine)");
  var wide = matchMedia("(min-width: 1100px)");

  Object.keys(SERVICE_PHOTOS).forEach(function (k) {
    var e = SERVICE_PHOTOS[k], fig = sec.querySelector('.pslot[data-slot="svc-' + k + '"]');
    if (!fig || !e.src) return;
    if (!e.alt) console.warn("[services] slot svc-" + k + " has a photo but no alt text. Add alt in SERVICE_PHOTOS.");
    var pic = document.createElement("picture"), img = new Image(), sz = "(min-width: 1100px) 40vw, 92vw";
    pic.className = "pslot__img";
    if (e.avif) { var s = document.createElement("source"); s.type = "image/avif"; s.srcset = e.avif; s.sizes = sz; pic.appendChild(s); }
    img.src = e.src; if (e.srcset) img.srcset = e.srcset;
    img.sizes = sz; img.alt = e.alt || ""; img.width = e.width; img.height = e.height; img.loading = "lazy"; img.decoding = "async";
    img.style.objectPosition = e.focus || "50% 50%";
    pic.appendChild(img); fig.appendChild(pic); fig.classList.add("is-filled");
    requestAnimationFrame(function () { pic.classList.add("is-on"); });
  });

  var seen = false;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { if (es[0].isIntersecting && !seen) { seen = true; sec.classList.add("is-run"); } }, { threshold: 0.1 }).observe(sec);
  } else { sec.classList.add("is-run"); }

  /* spotlight glow: one listener, one frame at a time, off on touch and reduced motion */
  if (has("spot") && fine && !reduce) {
    var hot = null, raf = 0, mx = 0, my = 0;
    sec.addEventListener("pointermove", function (e) {
      var h = e.target.closest && e.target.closest(".glow");
      if (hot && hot !== h) hot.classList.remove("is-spot");
      hot = h; if (!h) return;
      mx = e.clientX; my = e.clientY; h.classList.add("is-spot");
      if (!raf) raf = requestAnimationFrame(function () {
        raf = 0; if (!hot) return; var r = hot.getBoundingClientRect();
        hot.style.setProperty("--mx", (mx - r.left) + "px"); hot.style.setProperty("--my", (my - r.top) + "px");
      });
    });
    sec.addEventListener("pointerleave", function () { if (hot) hot.classList.remove("is-spot"); hot = null; });
  }

  if (v === "c" && !reduce) {
    [].slice.call(sec.querySelectorAll(".cx__card")).forEach(function (c) {
      var t = 0;
      c.addEventListener("pointerenter", function (e) {
        if (e.pointerType !== "mouse") return;
        c.classList.remove("is-redraw"); void c.offsetWidth; c.classList.add("is-redraw");
        clearTimeout(t); t = setTimeout(function () { c.classList.remove("is-redraw"); }, 1300);
      });
    });
  }
})();
