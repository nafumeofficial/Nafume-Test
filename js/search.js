/* Site search: a panel that drops from the top, searching every perfume. */
(function () {
  "use strict";
  if (window.NafumeSearch) return;

  var T = "/assets/images/products/thumbnails/";
  var MOODS = [["Oud", "Dark%20Oud/image-1"], ["Fresh", "Aqua%20Manthan/image-2"], ["Woody", "All%20Day%20Misfit/image-1"],
    ["Floral", "Seduction/image-1"], ["Vanilla", "vanilla-vibe/image-1"], ["Spicy", "Red%20Spirit/image-1"]];
  var panel, input, grid, heading, lastFocus;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function products() { return window.LAUNCH_PRODUCTS || []; }

  function textOf(p) {
    return [p.name, p.displayName, p.family, p.tagline, p.topNotes, p.heartNotes, p.middleNotes, p.baseNotes, p.mood, p.bestFor]
      .join(" ").toLowerCase();
  }

  function card(p) {
    var price = priceOf(p), mrp = mrpOf(p);
    var img = (p.thumbnails && p.thumbnails[0]) || p.image;
    var sum = window.ReviewService ? window.ReviewService.getReviewSummary(p.id) : null;
    var rating = sum && sum.hasReviews && sum.count
      ? '<span class="ns-rating">\u2605 ' + sum.average.toFixed(1) + " <i>(" + sum.count + ")</i></span>" : "";
    return '<a class="ns-card" href="' + esc(p.slug) + '">' +
      '<img src="' + esc(img) + '" alt="NAFUME ' + esc(p.name) + ' perfume">' +
      '<span class="ns-name">' + esc(p.name) + "</span>" +
      '<span class="ns-family">' + esc(p.family) + "</span>" + rating +
      '<span class="ns-price"><b>\u20b9' + price.toLocaleString("en-IN") + "</b> <s>\u20b9" + mrp.toLocaleString("en-IN") + "</s>" +
      "<em>" + Math.round((1 - price / mrp) * 100) + "% off</em></span></a>";
  }

  function render() {
    var words = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    var all = products(), list = all.slice(0, 4), title = "Most loved", idle = !words.length;
    if (words.length) {
      list = all.filter(function (p) {
        var t = textOf(p);
        return words.every(function (w) { return t.indexOf(w) !== -1; });
      });
      title = list.length + (list.length === 1 ? " perfume found" : " perfumes found");
      if (!list.length) { list = all.slice(0, 4); title = "No match. You may like these"; idle = true; }
    }
    heading.textContent = title;
    /* The offer tile sits beside the picks, and steps aside for real results. */
    panel.querySelector(".ns-body").classList.toggle("ns-results", !idle);
    grid.innerHTML = list.map(card).join("");
  }

  /* Loaded with the page, so the panel is styled the first time it opens. */
  var css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "/css/search.css";
  document.head.appendChild(css);

  function build() {
    panel = document.createElement("div");
    panel.className = "ns-wrap";
    panel.hidden = true;
    /* Fixed even before the stylesheet arrives: it must never land at the page bottom. */
    panel.style.cssText = "position:fixed;top:0;left:0;right:0;bottom:0;z-index:8000;overflow:auto";
    panel.innerHTML =
      '<div class="ns-shade" data-ns-close></div>' +
      '<div class="ns-panel" role="dialog" aria-modal="true" aria-label="Search perfumes">' +
        '<div class="ns-bar"><input type="search" class="ns-input" placeholder="Find your scent" aria-label="Search perfumes, notes or moods" autocomplete="off">' +
        '<button type="button" class="ns-close" data-ns-close aria-label="Close search">\u00d7</button></div>' +
        '<div class="ns-moods">' +
        MOODS.map(function (m) {
          return '<button type="button" class="ns-chip"><img src="' + T + m[1] + '.jpg" alt=""><span>' + m[0] + "</span></button>";
        }).join("") +
        '</div><div class="ns-body">' +
          '<a class="ns-offer" href="/pages/collections/build-your-own-box.html"><img src="/assets/images/products/seduction/03.jpg" alt="">' +
          '<span><b>Any three,<br>\u20b92,199</b><i>Build your bundle \u2192</i></span></a>' +
          '<div class="ns-results-col"><div class="ns-row"><p class="ns-title" aria-live="polite"></p><a href="/pages/collections/shop.html">View all ' + products().length + '</a></div>' +
          '<div class="ns-grid"></div></div>' +
        "</div>" +
      "</div>";
    document.body.appendChild(panel);
    input = panel.querySelector(".ns-input");
    grid = panel.querySelector(".ns-grid");
    heading = panel.querySelector(".ns-title");

    input.addEventListener("input", function () { render(); mark(); });
    panel.addEventListener("click", function (e) {
      if (e.target.closest("[data-ns-close]")) return close();
      var chip = e.target.closest(".ns-chip");
      if (chip) {
        input.value = chip.classList.contains("is-on") ? "" : chip.textContent;
        render();
        mark();
      }
    });
  }

  function mark() {
    Array.prototype.forEach.call(panel.querySelectorAll(".ns-chip"), function (c) {
      c.classList.toggle("is-on", c.textContent === input.value);
    });
  }

  function open() {
    if (!panel) build();
    lastFocus = document.activeElement;
    input.value = "";
    render();
    mark();
    panel.hidden = false;
    document.body.style.overflow = "hidden";
    input.focus({ preventScroll: true });
  }

  function close() {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    /* Fixed even before the stylesheet arrives: it must never land at the page bottom. */
    panel.style.cssText = "position:fixed;top:0;left:0;right:0;bottom:0;z-index:8000;overflow:auto";
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  /* Capture phase, so this wins over the older link and drawer on the button. */
  document.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest(".nf-search-btn")) return;
    e.preventDefault();
    e.stopPropagation();
    open();
  }, true);

  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

  window.NafumeSearch = { open: open, close: close };
})();
