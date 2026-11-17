/* Shared behaviour for every page: icons, profile links, the contact dialog
   (a pedestrian signal: WAIT, then WALK with a countdown) and toasts. */
(function () {
  "use strict";
  var SITE = window.SITE || { person: {}, links: {}, linkLabels: {} };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- icons: one stroke style, drawn on a 24 × 24 grid ---------- */
  var ICONS = {
    signal: '<rect x="8" y="2" width="8" height="20" rx="3"/><circle cx="12" cy="7" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="17" r="1.7"/>',
    cone: '<path d="M10.2 4h3.6l4.4 13.5H5.8z"/><path d="M3.5 20.5h17M8.6 9.6h6.8M7.2 13.6h9.6"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 5.5H5V7a3 3 0 0 0 3 3M16 5.5h3V7a3 3 0 0 1-3 3M12 13v4M8.5 20.5h7M10 17h4"/>',
    cap: '<path d="M2 9.5 12 5l10 4.5L12 14z"/><path d="M6.5 11.8V16c0 1.4 2.5 2.6 5.5 2.6s5.5-1.2 5.5-2.6v-4.2M22 9.5V15"/>',
    medal: '<circle cx="12" cy="15.5" r="5"/><path d="M9 11 6.5 3h4L12 6l1.5-3h4L15 11M12 13.6v3.8"/>',
    crosswalk: '<circle cx="13.5" cy="4.6" r="1.9"/><path d="M13 8 11.2 13.6l3.6 3V21M11.2 13.6 8.6 21M12.4 9.4 8.8 11.2 7.8 14.2M13.6 9.8l2.2 2.4H19"/>',
    roundabout: '<circle cx="12" cy="12" r="7.6"/><circle cx="12" cy="12" r="2.8"/><path d="M12 1.5v2.9M12 19.6v2.9M1.5 12h2.9M19.6 12h2.9"/>',
    boat: '<path d="M3 14.5h18l-2.6 5.5H5.6z"/><path d="M7 14.5V10h7.5l3 4.5M10.5 10V5.5l4 2.2-4 2.3"/>',
    chart: '<path d="M4 4v16h16"/><path d="m7.5 15 3.8-5 3 3L19 6.5"/>',
    bridge: '<path d="M2 14h20M4 14c2.2-7.4 13.8-7.4 16 0M8 14v-3.7M12 14V8.5M16 14v-3.7M5 14v5.5M19 14v5.5"/>',
    sensor: '<path d="M10.5 21V10.5"/><path d="M5 4.5h10v6H5z"/><path d="m15 6.4 4.5-1.7v5.6L15 8.6"/><path d="M7 21h7"/>',
    board: '<path d="M3 4h18v12H3z"/><path d="m8.5 20.5 3.5-4.5 3.5 4.5M7 8.2h6.5M7 11.6h9.5"/>',
    podium: '<circle cx="12" cy="5" r="2.2"/><path d="M6 11h12l-1.3 9.5H7.3zM9.5 14.5h5M12 7.2V11"/>',
    code: '<path d="M8.5 7 4 12l4.5 5M15.5 7 20 12l-4.5 5M13.6 5l-3.2 14"/>',
    people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6"/><circle cx="17.2" cy="9" r="2.3"/><path d="M16.4 14.2c2.8.3 4.6 2.5 4.6 5.8"/>',
    car: '<path d="M3 16.5 4.6 11h9.2l3.2 3 4 .9v1.6z"/><circle cx="7.6" cy="17.2" r="1.7"/><circle cx="16.6" cy="17.2" r="1.7"/><path d="M9.4 11v3.4"/>',
    data: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
    map: '<path d="m3 6.2 6-2.2 6 2.2 6-2.2v13.8l-6 2.2-6-2.2-6 2.2z"/><path d="M9 4v13.8M15 6.2V20"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
    mail: '<path d="M3 6h18v12H3z"/><path d="m3.5 6.5 8.5 7 8.5-7"/>',
    pin: '<path d="M12 21.5c4.2-4.6 6.5-8 6.5-11a6.5 6.5 0 0 0-13 0c0 3 2.3 6.4 6.5 11z"/><circle cx="12" cy="10.3" r="2.3"/>',
    arrow: '<path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 15.5h6"/>'
  };
  window.icon = function (name, cls) {
    return '<svg class="ic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || ICONS.arrow) + "</svg>";
  };

  /* ---------- toast ---------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2200);
  }
  window.toast = toast;

  /* ---------- fixed-size cards: shrink the text until everything fits (desktop) ---------- */
  window.fitBox = function (body) {
    if (!body) return;
    body.style.setProperty("--fs", "1");
    if (window.innerWidth <= 900) return;                 // phones: the card simply grows
    var fs = 1;
    for (var i = 0; i < 40 && body.scrollHeight > body.clientHeight + 1 && fs > 0.66; i++) {
      fs -= 0.02; body.style.setProperty("--fs", fs.toFixed(2));
    }
  };

  /* ---------- profile links (empty URL = "coming soon") ---------- */
  function renderLinks(box) {
    box.textContent = "";
    Object.keys(SITE.linkLabels || {}).forEach(function (key) {
      var url = (SITE.links && SITE.links[key]) || "";
      var a = document.createElement("a");
      a.innerHTML = '<span class="dot" aria-hidden="true"></span>';
      a.appendChild(document.createTextNode(SITE.linkLabels[key]));
      if (url) {
        a.href = url; a.target = "_blank"; a.rel = "noopener";
      } else {
        a.href = "#"; a.setAttribute("data-empty", "true");
        a.addEventListener("click", function (e) { e.preventDefault(); toast(SITE.linkLabels[key] + " link coming soon"); });
      }
      box.appendChild(a);
    });
  }
  window.renderLinks = renderLinks;

  /* ---------- contact dialog ---------- */
  var WALK_SECONDS = 30;                                  // the WALK countdown, then DON'T WALK for a second and the dialog closes
  var dlg = null, timers = [];
  function buildDialog() {
    var email = (SITE.person && SITE.person.email) || "";
    dlg = document.createElement("dialog");
    dlg.className = "contact";
    dlg.setAttribute("aria-labelledby", "contact-title");
    dlg.innerHTML =
      '<button class="close" type="button" aria-label="Close">×</button>' +
      '<div class="contact-inner">' +
        '<div class="ped wait" aria-hidden="true">' +
          '<svg viewBox="0 0 84 96">' +
            '<g class="hand" fill="#FF8A3D"><rect x="24" y="40" width="36" height="34" rx="8"/><rect x="24" y="16" width="8" height="32" rx="4"/><rect x="33" y="11" width="8" height="36" rx="4"/><rect x="42" y="12" width="8" height="35" rx="4"/><rect x="51" y="18" width="8" height="30" rx="4"/><rect x="12" y="46" width="12" height="24" rx="5" transform="rotate(-32 18 58)"/></g>' +
            '<g class="man" fill="none" stroke="#F3F5F0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><circle cx="45" cy="15" r="7.5" fill="#F3F5F0" stroke="none"/><path d="M43 27L39 58M42 33L28 49M42 33L57 45M39 58L27 86M39 58L55 84"/></g>' +
          '</svg>' +
          '<div class="count"></div><div class="word">WAIT</div>' +
        '</div>' +
        '<div>' +
          '<p class="eyebrow">Pedestrian push button</p>' +
          '<h2 id="contact-title">Let\'s talk.</h2>' +
          '<p class="contact-lead">Research, teaching or a role in transportation engineering: email is the fastest way to reach me.</p>' +
          '<div class="email"><code>' + email + '</code>' +
            '<button class="btn small sign" type="button" data-copy-email>Copy email</button>' +
            '<a class="btn small" href="mailto:' + email + '">Open mail app</a></div>' +
          '<div class="links" data-links></div>' +
          '<p class="note">' + ((SITE.person && SITE.person.location) || "") + '</p>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dlg);
    renderLinks(dlg.querySelector("[data-links]"));
    dlg.querySelector(".close").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", clearTimers);
    dlg.querySelector("[data-copy-email]").addEventListener("click", function () { copyText(email, "Email copied"); });
    var h = dlg.querySelector(".hand"), m = dlg.querySelector(".man");
    dlg._show = function (state) { h.style.display = state === "walk" ? "none" : ""; m.style.display = state === "walk" ? "" : "none"; };
  }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function openContact() {
    if (!dlg) buildDialog();
    clearTimers();
    var ped = dlg.querySelector(".ped"), word = ped.querySelector(".word"), count = ped.querySelector(".count");
    function set(state, w, c) {
      ped.classList.remove("wait", "walk"); ped.classList.add(state === "walk" ? "walk" : "wait");
      dlg._show(state); word.textContent = w; count.textContent = c;
    }
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    if (reduce) { set("walk", "WALK", ""); return; }
    set("wait", "WAIT", "");
    timers.push(setTimeout(function () {
      var n = WALK_SECONDS; set("walk", "WALK", String(n));
      function tick() {
        n -= 1;
        if (n > 0) { set("walk", "WALK", String(n)); timers.push(setTimeout(tick, 1000)); }
        else {
          set("wait", "DON'T WALK", "");
          timers.push(setTimeout(function () { if (dlg.open) dlg.close(); else dlg.removeAttribute("open"); }, 1000));
        }
      }
      timers.push(setTimeout(tick, 1000));
    }, 1300));
  }
  window.openContact = openContact;

  function copyText(text, okMsg) {
    try {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, function () { toast(text); });
    } catch (e) { toast(text); }
  }
  window.copyText = copyText;

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-contact]") : null;
    if (t) { e.preventDefault(); openContact(); }
  });

  document.addEventListener("DOMContentLoaded", function () {
    Array.prototype.forEach.call(document.querySelectorAll("[data-links]"), renderLinks);
    Array.prototype.forEach.call(document.querySelectorAll("[data-email]"), function (el) { el.textContent = SITE.person.email; });
    Array.prototype.forEach.call(document.querySelectorAll("[data-icon]"), function (el) { el.innerHTML = window.icon(el.getAttribute("data-icon")); });
  });
})();
