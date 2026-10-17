/* Scroll-scrubbed hero + header behaviour for hero v3. Copy of js/hero.js with two changes (marked "v3"):
   1) Safari and iPhone (WebKit) always get the lighter 720 file. In the Playwright check the 1080 file lagged far behind the
      scroll in WebKit (scroll at 85 percent showed the video at 67 percent), so the headline and the picture drifted apart.
   2) The announcement band gets a pause button (WCAG 2.2.2: motion longer than 5 seconds needs a way to stop it).
   hero.js itself is untouched. No dependencies. */
(function () {
  "use strict";

  var hero = document.querySelector(".hero");
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("menu");
  var scrim = document.querySelector(".menu-scrim");
  var closeBtn = document.querySelector(".menu__close");

  /* ---------- Mobile menu ---------- */
  var menuWasOpen = false;
  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".menu-toggle__label").textContent = open ? "Close" : "Menu";
    menu.classList.toggle("is-open", open);
    if (scrim) scrim.classList.toggle("is-open", open);
    header.classList.toggle("menu-open", open);
    document.documentElement.style.overflow = open ? "hidden" : "";
    /* v3 side panel: focus moves in on open and back to the Menu button on close (a short delay so Safari accepts it) */
    if (open && !menuWasOpen && closeBtn) setTimeout(function () { closeBtn.focus(); }, 60);
    else if (!open && menuWasOpen) toggle.focus({ preventScroll: true });
    menuWasOpen = open;
    if (menu.inert !== undefined) menu.inert = !open;
  }
  if (toggle && menu) {
    setMenu(false);
    toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    if (closeBtn) closeBtn.addEventListener("click", function () { setMenu(false); });
    if (scrim) scrim.addEventListener("click", function () { setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.matchMedia("(min-width: 901px)").addEventListener("change", function (e) { if (e.matches) setMenu(false); });
  }

  /* ---------- v3: pause button for the announcement band ---------- */
  var banner = document.querySelector(".banner");
  var pause = banner && banner.querySelector(".banner__pause");
  if (pause) {
    pause.addEventListener("click", function () {
      var paused = banner.classList.toggle("is-paused");
      pause.setAttribute("aria-pressed", String(paused));
      pause.setAttribute("aria-label", paused ? "Play announcement" : "Pause announcement");
    });
  }

  if (!hero) return;
  var video = hero.querySelector(".hero__video");
  var cue = hero.querySelector(".hero__cue");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Pick a video that this device can play and afford ---------- */
  var conn = navigator.connection || {};
  var ua = navigator.userAgent;
  var isApple = /safari/i.test(ua) && !/chrome|chromium|crios|android|fxios|edg/i.test(ua) || /iphone|ipad|ipod/i.test(ua); /* v3 */
  var wide = window.innerWidth > 900 && !conn.saveData && !isApple; /* v3: Apple devices get 720 */
  var canMp4 = video.canPlayType('video/mp4; codecs="avc1.42E01E"') !== "";
  video.src = canMp4 ? (wide ? "assets/hero-1080.mp4" : "assets/hero-720.mp4") : "assets/hero-720.webm";
  video.load();

  var ready = false, target = 0, cur = 0, raf = 0;
  var HOLD = 60;      /* svh of scroll at the end where the video sits on its last frame and the last line stays pinned */
  var vEnd = 0.76;    /* share of the runway used by the video, read from --runway */
  function readEnd() {
    var run = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--runway")) || 250;
    vEnd = Math.max(0.5, (run - HOLD) / run);
  }
  readEnd();
  window.addEventListener("resize", readEnd);
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  function paint(p) {
    if (cue) cue.classList.toggle("is-gone", p > 0.02);
  }

  function runwayProgress() {
    var r = hero.getBoundingClientRect();
    var run = hero.offsetHeight - window.innerHeight;
    return run > 0 ? clamp(-r.top / run, 0, 1) : 0;
  }

  function solidNav() {
    var r = hero.getBoundingClientRect();
    header.classList.toggle("is-solid", r.bottom <= header.offsetHeight + 1);
  }

  function frame() {
    raf = 0;
    var d = target - cur;
    cur = Math.abs(d) < 0.0006 ? target : cur + d * 0.22; /* eases the jumps a mouse wheel makes */
    if (ready && !video.seeking) {
      var t = Math.min(1, cur / vEnd) * Math.max(0, video.duration - 0.05); /* v3: reaches the last frame at vEnd, then holds */
      if (Math.abs(video.currentTime - t) > 1 / 120) video.currentTime = t;
    }
    paint(cur);
    if (cur !== target) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }

  function onScroll() {
    target = runwayProgress();
    solidNav();
    wake();
  }

  /* ---------- Reduced motion: no scrubbing, show the finished house ---------- */
  function applyMotionPreference() {
    var still = reduce.matches;
    hero.classList.toggle("is-static", still);
    if (still) {
      target = cur = 1;
      if (ready) video.currentTime = Math.max(0, video.duration - 0.05);
      paint(1);
    } else {
      onScroll();
    }
  }

  video.addEventListener("loadedmetadata", function () {
    ready = true;
    applyMotionPreference();
    wake();
  });
  video.addEventListener("seeked", function () { if (cur !== target) wake(); });
  video.addEventListener("error", function () { /* poster stays; copy still reads */ });

  window.addEventListener("scroll", function () { if (!reduce.matches) onScroll(); else solidNav(); }, { passive: true });
  window.addEventListener("resize", function () { if (!reduce.matches) onScroll(); else solidNav(); });
  if (reduce.addEventListener) reduce.addEventListener("change", applyMotionPreference);

  paint(0);
  applyMotionPreference();
  solidNav();

  /* ---------- v3: the header (and the announcement band with it) hides once the hero is behind us ----------
     It comes back when the visitor scrolls up, moves the cursor to the top of the page, tabs into it, or opens the menu. */
  var hdrBanner = document.querySelector(".banner");
  var lastY = window.scrollY, goingUp = false, atTop = false, focusIn = false, hdrRaf = 0;
  function hdrUpdate() {
    hdrRaf = 0;
    var y = window.scrollY, dy = y - lastY;
    if (dy < -2) goingUp = true; else if (dy > 2) goingUp = false;
    lastY = y;
    var pastHero = hero.getBoundingClientRect().bottom <= 0;
    var menuOpen = menu && menu.classList.contains("is-open");
    var show = !pastHero || goingUp || atTop || focusIn || menuOpen;
    header.classList.toggle("is-hidden", !show);
    if (hdrBanner) hdrBanner.classList.toggle("is-hidden", !show);
  }
  function hdrQueue() { if (!hdrRaf) hdrRaf = requestAnimationFrame(hdrUpdate); }
  window.addEventListener("scroll", hdrQueue, { passive: true });
  window.addEventListener("resize", hdrQueue);
  document.addEventListener("mousemove", function (e) { var t = e.clientY <= 90; if (t !== atTop) { atTop = t; hdrQueue(); } }, { passive: true });
  document.documentElement.addEventListener("mouseleave", function () { if (atTop) { atTop = false; hdrQueue(); } });
  header.addEventListener("focusin", function () { focusIn = true; hdrQueue(); });
  header.addEventListener("focusout", function (e) { if (!header.contains(e.relatedTarget)) { focusIn = false; hdrQueue(); } });
  if (toggle) toggle.addEventListener("click", hdrQueue);
  hdrQueue();
})();
