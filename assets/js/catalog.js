/* EbookHub — catalog search, category filter and sorting. Vanilla JS.
   Works on browse.html (all books) and category pages (one category).
   Data comes from the <script type="application/json" id="catalog-data"> block
   embedded in the page — no fetch, no server needed. */
(function () {
  "use strict";

  var dataEl = document.getElementById("catalog-data");
  var grid = document.getElementById("catalog-grid");
  var countEl = document.getElementById("result-count");
  var noResultsEl = document.getElementById("no-results");
  if (!dataEl || !grid) return;

  var BOOKS;
  try { BOOKS = JSON.parse(dataEl.textContent); } catch (e) { return; }

  var searchInput = document.getElementById("search-input");
  var categorySelect = document.getElementById("category-filter");
  var sortSelect = document.getElementById("sort-select");
  var clearBtn = document.getElementById("clear-filters");
  var filterToggle = document.getElementById("filter-toggle");
  var filtersPanel = document.getElementById("filters-panel");

  var lockedCategory = grid.getAttribute("data-category") || ""; // category pages
  var base = grid.getAttribute("data-base") || ""; // "../" on category pages, "" at root
  var state = { q: "", category: lockedCategory, sort: "newest" };

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function money(n) { return "$" + n.toFixed(2); }
  function discountPct(b) {
    if (!b.originalPrice || b.originalPrice <= b.price) return 0;
    return Math.round((1 - b.price / b.originalPrice) * 100);
  }

  function cardHtml(b) {
    var pct = discountPct(b);
    var flags = "";
    if (b.bestseller) flags += '<span class="flag flag-bestseller">Bestseller</span>';
    if (b.newArrival) flags += '<span class="flag flag-new">New</span>';
    var price = '<span class="price">' + money(b.price) + "</span>";
    if (b.originalPrice) {
      price += '<span class="price-old">' + money(b.originalPrice) + "</span>";
      if (pct) price += '<span class="badge-discount">-' + pct + "%</span>";
    }
    return (
      '<article class="book-card">' +
      '<a class="cover-link" href="' + base + 'books/' + esc(b.id) + '.html" tabindex="-1" aria-hidden="true">' +
      '<img src="' + base + esc(b.cover) + '" alt="Cover of ' + esc(b.title) + ' by ' + esc(b.author) + '" loading="lazy" width="600" height="900"></a>' +
      '<div class="book-card-body">' +
      (flags ? '<div class="card-flags">' + flags + "</div>" : "") +
      '<p class="book-cat">' + esc(b.category) + "</p>" +
      '<h3><a href="' + base + 'books/' + esc(b.id) + '.html">' + esc(b.title) + "</a></h3>" +
      '<p class="book-author">by ' + esc(b.author) + "</p>" +
      '<p class="book-desc">' + esc(b.shortDescription) + "</p>" +
      '<p class="price-row">' + price + "</p>" +
      '<div class="card-actions">' +
      '<a class="btn btn-outline btn-sm" href="' + base + 'books/' + esc(b.id) + '.html">View Details</a>' +
      '<button class="btn btn-sm" type="button" disabled aria-disabled="true">Coming Soon</button>' +
      "</div></div></article>"
    );
  }

  function matches(b) {
    if (state.category && b.category !== state.category) return false;
    if (!state.q) return true;
    var hay = (b.title + " " + b.author + " " + b.category + " " +
      b.shortDescription + " " + (b.keywords || []).join(" ")).toLowerCase();
    return state.q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
  }

  function sortBooks(list) {
    var out = list.slice();
    if (state.sort === "price-asc") out.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === "price-desc") out.sort(function (a, b) { return b.price - a.price; });
    else out.sort(function (a, b) { return String(b.dateAdded).localeCompare(String(a.dateAdded)); });
    return out;
  }

  function render() {
    var list = sortBooks(BOOKS.filter(matches));
    grid.innerHTML = list.map(cardHtml).join("");
    if (countEl) {
      countEl.textContent = list.length === BOOKS.length
        ? "Showing all " + list.length + " ebooks"
        : "Showing " + list.length + " of " + BOOKS.length + " ebooks";
    }
    if (noResultsEl) noResultsEl.hidden = list.length !== 0;
    grid.hidden = list.length === 0;
  }

  var debounce = null;
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      clearTimeout(debounce);
      debounce = setTimeout(function () {
        state.q = searchInput.value.trim().toLowerCase();
        render();
      }, 150);
    });
  }
  if (categorySelect) {
    categorySelect.addEventListener("change", function () {
      state.category = categorySelect.value;
      render();
    });
  }
  if (sortSelect) {
    sortSelect.addEventListener("change", function () {
      state.sort = sortSelect.value;
      render();
    });
  }
  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      state.q = ""; state.sort = "newest";
      state.category = lockedCategory;
      if (searchInput) searchInput.value = "";
      if (sortSelect) sortSelect.value = "newest";
      if (categorySelect) categorySelect.value = lockedCategory;
      render();
      if (searchInput) searchInput.focus();
    });
  }
  if (filterToggle && filtersPanel) {
    filterToggle.addEventListener("click", function () {
      var collapsed = filtersPanel.classList.toggle("collapsed");
      filterToggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
      filterToggle.textContent = collapsed ? "Show filters" : "Hide filters";
    });
  }

  /* Pre-fill from URL query params (homepage search form submits here). */
  try {
    var params = new URLSearchParams(window.location.search);
    var qParam = params.get("q");
    if (qParam) { state.q = qParam.trim().toLowerCase(); if (searchInput) searchInput.value = qParam; }
    if (!lockedCategory) {
      var catParam = params.get("category");
      if (catParam) { state.category = catParam; if (categorySelect) categorySelect.value = catParam; }
    }
    var sortParam = params.get("sort");
    if (sortParam && ["newest", "price-asc", "price-desc"].indexOf(sortParam) !== -1) {
      state.sort = sortParam; if (sortSelect) sortSelect.value = sortParam;
    }
  } catch (e) { /* ignore bad query strings */ }

  render();
})();
