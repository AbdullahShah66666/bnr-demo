/* Services (#services): index list with one photo slot. Vanilla JS, no library. Effects are switched by data-fx on the section.
   TO ADD A PHOTO: fill the entry below (src is the minimum, alt is required). No markup edit.
     kitchen: { src: 'assets/svc-kitchen.webp', alt: 'Describe the photo', focus: '50% 40%' }
   Optional: srcset (webp widths), avif (avif srcset), width, height (the file's real size). */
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
  var fx = " " + (sec.getAttribute("data-fx") || "") + " ";
  function has(k) { return fx.indexOf(" " + k + " ") > -1; }
  function mq(q) { return matchMedia(q).matches; }
  var reduce = mq("(prefers-reduced-motion: reduce)"), fine = mq("(hover: hover) and (pointer: fine)");
  var phone = matchMedia("(max-width: 699px)"), wide = matchMedia("(min-width: 1100px)");
  var rows = [].slice.call(sec.querySelectorAll(".sx__row"));
  var btns = rows.map(function (r) { return r.querySelector(".sx__btn"); });
  var cur = -1;

  /* photos from one config */
  Object.keys(SERVICE_PHOTOS).forEach(function (k) {
    var e = SERVICE_PHOTOS[k], fig = sec.querySelector('.pslot[data-slot="svc-' + k + '"]');
    if (!fig || !e.src) return;
    if (!e.alt) console.warn("[services] slot svc-" + k + " has a photo but no alt text. Add alt in SERVICE_PHOTOS.");
    var pic = document.createElement("picture"), img = new Image(), sz = "(min-width: 1100px) 36vw, 92vw";
    pic.className = "pslot__img";
    if (e.avif) { var s = document.createElement("source"); s.type = "image/avif"; s.srcset = e.avif; s.sizes = sz; pic.appendChild(s); }
    img.src = e.src; if (e.srcset) img.srcset = e.srcset;
    img.sizes = sz; img.alt = e.alt || ""; img.width = e.width; img.height = e.height; img.loading = "lazy"; img.decoding = "async";
    img.style.objectPosition = e.focus || "50% 50%";
    pic.appendChild(img); fig.appendChild(pic); fig.classList.add("is-filled");
    requestAnimationFrame(function () { pic.classList.add("is-on"); });
  });

  /* which row is open */
  function set(i) {
    cur = i;
    rows.forEach(function (r, n) {
      var on = n === i;
      r.classList.toggle("is-active", on);
      btns[n].setAttribute("aria-expanded", on ? "true" : "false");
      if (on) { var f = r.querySelector(".pslot"); if (f) f.classList.add("is-draw"); }
    });
  }
  function layout() { if (phone.matches) set(-1); else if (cur < 0) set(0); }
  rows.forEach(function (r, i) {
    btns[i].addEventListener("click", function () { if (phone.matches) set(cur === i ? -1 : i); else set(i); });
    btns[i].addEventListener("focus", function () { if (!phone.matches) set(i); });
    r.querySelector(".sx__head").addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && !phone.matches) set(i); });
    btns[i].addEventListener("keydown", function (e) {
      var k = e.key, n = k === "ArrowDown" ? i + 1 : k === "ArrowUp" ? i - 1 : k === "Home" ? 0 : k === "End" ? rows.length - 1 : null;
      if (k === "Escape" && phone.matches) { set(-1); return; }
      if (n === null) return;
      e.preventDefault(); btns[(n + rows.length) % rows.length].focus();
    });
  });
  (phone.addEventListener ? phone.addEventListener("change", layout) : phone.addListener(layout));
  layout();
  if (phone.matches) set(-1);

  /* in view: play the line backdrop once, run the rolling word only while on screen */
  var seen = false, visible = false;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible && !seen) { seen = true; sec.classList.add("is-run"); }
    }, { threshold: 0.1 }).observe(sec);
  } else { sec.classList.add("is-run"); }

  /* fx-roll: one word in the lede rolls between the six nouns. The static sentence stays for crawlers and screen readers. */
  var lede = sec.querySelector(".sx__lede"), first = lede && lede.querySelector("[data-roll]");
  if (has("roll") && !reduce && first) {
    var words = ["kitchen", "bathroom", "ADU", "deck", "siding", "flooring"], k = 0, hold = false;
    var roll = document.createElement("span"), ri = document.createElement("span");
    roll.className = "sx__roll"; ri.className = "sx__ri"; ri.setAttribute("aria-hidden", "true");
    words.concat(words[0]).forEach(function (w) { var b = document.createElement("b"); b.textContent = w; ri.appendChild(b); });
    var sr = document.createElement("span"); sr.className = "sx__sr"; sr.textContent = first.textContent;
    roll.appendChild(sr); roll.appendChild(ri); first.replaceWith(roll);
    function wd(n) { return ri.children[n].getBoundingClientRect().width + "px"; }
    roll.style.width = wd(0);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { roll.style.width = wd(k); });
    var step = 100 / (words.length + 1);
    ri.addEventListener("transitionend", function () {
      if (k === words.length) { ri.style.transition = "none"; k = 0; ri.style.transform = "none"; void ri.offsetHeight; ri.style.transition = ""; }
    });
    lede.addEventListener("pointerenter", function () { hold = true; });
    lede.addEventListener("pointerleave", function () { hold = false; });
    setInterval(function () {
      if (!visible || hold || document.hidden) return;
      k += 1; ri.style.transform = "translateY(-" + (k * step) + "%)"; roll.style.width = wd(k);
    }, 2600);
  }

  /* pointer effects: one shared frame loop, off on touch and for reduced motion */
  if (!fine || reduce) return;
  var raf = 0, px = 0, py = 0, inside = false;
  var chips = has("magnet") ? [].slice.call(sec.querySelectorAll(".sx__chip")).map(function (el) { return { el: el, x: 0, y: 0 }; }) : [];
  var fc = null, fcx = 0, fcy = 0, fcOn = false;
  if (has("follow")) {
    fc = document.createElement("div"); fc.className = "sx__fc"; fc.setAttribute("aria-hidden", "true");
    fc.innerHTML = '<figure class="pslot is-draw" data-ratio="4:3"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i><span class="pslot__ico is-in"></span></figure><b></b>';
    document.body.appendChild(fc);
    [].slice.call(lede.querySelectorAll("a[data-svc]")).forEach(function (a) {
      a.addEventListener("pointerenter", function () {
        var row = sec.querySelector('.sx__row[data-svc="' + a.getAttribute("data-svc") + '"]');
        if (!row || !wide.matches) return;
        var src = row.querySelector(".pslot");
        var f = fc.querySelector(".pslot"), pic = f.querySelector("picture");
        if (pic) pic.remove();
        f.classList.remove("is-filled");
        fc.querySelector(".pslot__ico").innerHTML = row.querySelector(".pslot__ico").innerHTML;
        var sp = src.querySelector("picture");
        if (sp) { f.appendChild(sp.cloneNode(true)); f.classList.add("is-filled"); f.querySelector("picture").classList.add("is-on"); }
        fc.querySelector("b").textContent = row.querySelector(".sx__btn").textContent;
        cl = a; fcOn = true; fc.classList.add("is-on"); place(true); kick();
      });
      a.addEventListener("pointerleave", function () { fcOn = false; fc.classList.remove("is-on"); });
    });
  }
  var tx = 0, ty = 0, cl = null;
  function place(snap) {
    var w = 220, h = 205, r = cl.getBoundingClientRect();
    tx = px + 18; ty = Math.max(py + 18, r.bottom + 6);
    if (tx + w > innerWidth - 8) tx = px - 18 - w;
    if (ty + h > innerHeight - 8) ty = Math.min(py - 18 - h, r.top - 6 - h);
    if (snap) { fcx = tx; fcy = ty; }
  }
  function tick() {
    raf = 0; var busy = false;
    if (fc && fcOn) { fcx += (tx - fcx) * 0.15; fcy += (ty - fcy) * 0.15; fc.style.transform = "translate3d(" + fcx + "px," + fcy + "px,0)"; busy = Math.abs(tx - fcx) + Math.abs(ty - fcy) > 0.3; }
    chips.forEach(function (c) {
      var r = c.el.getBoundingClientRect(), cx = r.left + r.width / 2 - c.x, cy = r.top + r.height / 2 - c.y, dx = px - cx, dy = py - cy, d = Math.sqrt(dx * dx + dy * dy) || 1;
      var s = inside && d < 80 ? 6 * (1 - d / 80) : 0, gx = dx / d * s, gy = dy / d * s;
      c.x += (gx - c.x) * 0.2; c.y += (gy - c.y) * 0.2;
      if (Math.abs(gx - c.x) + Math.abs(gy - c.y) > 0.05) busy = true; else { c.x = gx; c.y = gy; }
      c.el.style.setProperty("--tx", c.x.toFixed(2) + "px"); c.el.style.setProperty("--ty", c.y.toFixed(2) + "px");
    });
    if (busy) raf = requestAnimationFrame(tick);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  sec.addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; inside = true; if (fcOn) place(false); if (fcOn || chips.length) kick(); });
  sec.addEventListener("pointerleave", function () { inside = false; if (chips.length) kick(); });
})();
