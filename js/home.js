/* Homepage "Shop the Moment" tabs. Prices come from the catalogue in launch.js. */
document.addEventListener("DOMContentLoaded", function () {
  var grid = document.getElementById("moment-grid");
  if (!grid || !window.LAUNCH_PRODUCTS && typeof LAUNCH_PRODUCTS === "undefined") return;
  var TABS = {
    best:   ["seduction", "dark-oud", "red-spirit", "aqua-manthan", "all-day-misfit"],
    "new":  ["vanilla-vibe", "fresh", "lavender-oud", "elite", "dark-fantasy", "spicy-oud", "black-orchid", "nafume-blue", "cafe-date", "signature", "forest", "honey-oud"],
    winter: ["honey-oud", "cafe-date", "vanilla-vibe", "spicy-oud", "lavender-oud", "dark-oud", "dark-fantasy", "seduction"]
  };
  var rupees = function (n) { return "\u20B9" + n.toLocaleString("en-IN"); };

  function card(id, tab) {
    var p = LAUNCH_PRODUCTS.filter(function (x) { return x.id === id; })[0];
    if (!p) return "";
    var price = priceOf(p), mrp = mrpOf(p);
    var pics = p.thumbnails && p.thumbnails.length ? p.thumbnails : [p.image];
    var sum = window.ReviewService ? window.ReviewService.getReviewSummary(id) : null;
    var rating = sum && sum.hasReviews && sum.count
      ? '<p class="mc-rating">\u2605 ' + sum.average.toFixed(1) + " <span>(" + sum.count + (sum.count === 1 ? " review)" : " reviews)") + "</span></p>" : "";
    var tags = String(p.family || "").split("|").map(function (t) { return "<span>" + t.trim() + "</span>"; }).join("");
    return '<article class="mc">' +
      '<a class="mc-img" href="' + p.slug + '"><img src="' + pics[0] + '" alt="NAFUME ' + p.name + ' perfume" loading="lazy">' +
        (pics[1] ? '<img class="mc-hover" src="' + pics[1] + '" alt="" loading="lazy">' : "") +
        (tab === "best" ? '<b class="mc-badge">Bestseller</b>' : tab === "new" ? '<b class="mc-badge">New launch</b>' : "") + "</a>" +
      '<div class="mc-body"><a class="mc-name" href="' + p.slug + '">' + p.displayName + "</a>" + rating +
        '<p class="mc-tags">' + tags + "</p>" +
        '<p class="mc-price"><strong>' + rupees(price) + "</strong> <s>" + rupees(mrp) + "</s> <em>Save " + rupees(mrp - price) + "</em></p>" +
        '<button type="button" class="mc-add" onclick="handleGridAdd(\'' + id + '\',this)">Add to Cart</button></div></article>';
  }

  function show(tab) {
    grid.innerHTML = TABS[tab].map(function (id) { return card(id, tab); }).join("");
    grid.scrollLeft = 0;
    document.querySelectorAll(".moment-tabs button").forEach(function (b) {
      b.setAttribute("aria-selected", String(b.dataset.tab === tab));
    });
  }
  document.querySelectorAll(".moment-tabs button").forEach(function (b) {
    b.addEventListener("click", function () { show(b.dataset.tab); });
  });
  // The menu's Best Sellers / New Launches links open the matching tab.
  function fromHash() {
    if (location.hash === "#new-launches") show("new");
    else if (location.hash === "#best-sellers") show("best");
  }
  window.addEventListener("hashchange", fromHash);
  show("best");
  fromHash();
});
