/* Trust strip: the logos are already in the HTML. This config adds a logo with one line, or fills in a logo file and a profile link that did not exist at build time.
   Add a brand:    brands: [{ name: "Brand", src: "assets/logos/brand.svg", href: "" }]
   Fill a profile: profiles: [{ name: "Google", src: "assets/logos/google.svg", href: "https://..." }] (the name must match the existing cell) */
(function () {
  "use strict";
  var TRUST = { brands: [{ name: "Home Depot", src: "", href: "" }, { name: "Lowe's", src: "", href: "" }, { name: "Floor and Decor", src: "", href: "" }, { name: "GAF", src: "", href: "" }],
    profiles: [{ name: "Google", src: "", href: "" }, { name: "BBB", src: "", href: "" }, { name: "Yelp", src: "", href: "" }, { name: "Angie", src: "", href: "" }] };
  function img(it) { var i = new Image(); i.src = it.src; i.alt = it.name; i.width = 120; i.height = 32; i.loading = "lazy"; i.decoding = "async"; return i; }
  [["brands", "lgs-brands"], ["profiles", "lgs-profiles"]].forEach(function (g) {
    var ul = document.getElementById(g[1]); if (!ul) return;
    TRUST[g[0]].forEach(function (it) {
      var li = [].slice.call(ul.children).filter(function (c) { var t = c.querySelector("img, .lgs__ph"); return t && (t.alt || t.textContent) === it.name; })[0];
      if (!li) { if (!it.src) return; li = document.createElement("li"); li.className = "lgs__c is-in"; ul.appendChild(li); }
      if (it.src && !li.querySelector("img")) { var ph = li.querySelector(".lgs__ph"); if (ph) ph.replaceWith(img(it)); else li.insertBefore(img(it), li.firstChild); }
      if (g[0] === "profiles" && it.href && !li.querySelector("a")) {
        var a = document.createElement("a"); a.className = "lgs__a"; a.href = it.href; a.target = "_blank"; a.rel = "noopener noreferrer";
        a.setAttribute("aria-label", "Puget Sound Builders and Renovation on " + it.name + " (opens in a new tab)");
        while (li.firstChild && li.firstChild.nodeName !== "SPAN") a.appendChild(li.firstChild); a.insertAdjacentHTML("beforeend", '<svg class="lgs__go" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M4 10L10 4M5 4h5v5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'); li.insertBefore(a, li.firstChild); li.removeAttribute("data-confirm");
      }
    });
  });
})();
