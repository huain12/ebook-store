/* EbookHub — theme toggle, mobile navigation, contact form. No libraries. */
(function () {
  "use strict";

  /* ---------- Theme: localStorage wins, otherwise system preference ---------- */
  var root = document.documentElement;
  var stored = null;
  try { stored = localStorage.getItem("ebookhub-theme"); } catch (e) { /* storage unavailable */ }
  var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  var theme = stored || (prefersDark ? "dark" : "light");
  root.setAttribute("data-theme", theme);

  function syncToggleButton() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    var isDark = root.getAttribute("data-theme") === "dark";
    btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    btn.textContent = isDark ? "☀️" : "🌙";
  }
  syncToggleButton();

  document.addEventListener("click", function (event) {
    var toggle = event.target.closest("#theme-toggle");
    if (toggle) {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("ebookhub-theme", next); } catch (e) { /* storage unavailable */ }
      syncToggleButton();
      return;
    }
    var navBtn = event.target.closest("#nav-toggle");
    if (navBtn) {
      var nav = document.getElementById("main-nav");
      var open = nav.classList.toggle("open");
      navBtn.setAttribute("aria-expanded", open ? "true" : "false");
    }
  });

  /* Close mobile nav when a link inside it is tapped */
  var nav = document.getElementById("main-nav");
  if (nav) {
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("open");
        var btn = document.getElementById("nav-toggle");
        if (btn) btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* Footer year */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Contact form: opens the visitor's own email app (mailto).
     There is no server, so the form never "submits" anywhere — it composes
     an email to the store address. ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = document.getElementById("cf-name").value.trim();
      var email = document.getElementById("cf-email").value.trim();
      var topic = document.getElementById("cf-topic").value;
      var message = document.getElementById("cf-message").value.trim();
      var to = form.getAttribute("data-email") || "";
      var subject = encodeURIComponent("EbookHub contact: " + topic);
      var body = encodeURIComponent(
        "Name: " + name + "\nEmail: " + email + "\nTopic: " + topic + "\n\n" + message
      );
      window.location.href = "mailto:" + to + "?subject=" + subject + "&body=" + body;
    });
  }
})();
