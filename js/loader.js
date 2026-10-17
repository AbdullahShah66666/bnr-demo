/* Page loader (hero draft only). No dependencies.
   - stays until the hero video has its first frame, but at least MIN ms and at most MAX ms
   - the progress line eases toward 90 percent (CSS), then js completes it to 100 percent and fades the loader out
   - shown on the first visit of a session only (sessionStorage key bnr-loader-seen), and not for reduced motion;
     both are decided by the inline script in <head>, which sets html.has-loader. ?loader in the address forces it. */
(function () {
  "use strict";
  var root = document.documentElement;
  var loader = document.getElementById("loader");
  if (!loader || !root.classList.contains("has-loader")) return;

  var MIN = 1600, MAX = 7000, COMPLETE = 350;
  var line = loader.querySelector(".loader__line");
  var t0 = performance.now(), finished = false, videoReady = false;

  root.classList.add("is-loading");

  function done() {
    try { sessionStorage.setItem("bnr-loader-seen", "1"); } catch (e) {} /* shown once per session */
    /* freeze the line where it is, then finish it to 100 percent before the fade */
    var m = getComputedStyle(line).transform, a = 0.9;
    var mm = m && m !== "none" ? m.match(/matrix\(([^,]+)/) : null;
    if (mm) a = parseFloat(mm[1]);
    line.style.animation = "none";
    line.style.transform = "scaleX(" + a + ")";
    void line.offsetWidth;
    line.style.transition = "transform " + COMPLETE + "ms ease-out";
    line.style.transform = "scaleX(1)";
    setTimeout(function () {
      loader.classList.add("is-done");
      root.classList.remove("is-loading");
      setTimeout(function () { root.classList.remove("has-loader"); }, 800);
    }, COMPLETE + 60);
  }

  function check() {
    if (finished) return;
    var el = performance.now() - t0;
    if (el >= MAX || (videoReady && el >= MIN)) { finished = true; done(); }
  }
  function ready() { videoReady = true; check(); }

  var video = document.querySelector(".hero__video");
  if (!video || video.readyState >= 2) { videoReady = true; }
  else {
    video.addEventListener("loadeddata", ready, { once: true });
    video.addEventListener("error", ready, { once: true });
  }
  setTimeout(check, MIN);
  setTimeout(check, MAX);
  check();
})();
