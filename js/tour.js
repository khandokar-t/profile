/* The tour: thirteen stops in time order, one at a time. Next/Back, the timeline, the journey
   strip, the mouse wheel and the arrow keys all move between stops. Each stop's own animation
   lives in scenes-a.js and scenes-b.js and registers itself here with Tour.scene(name, {...}). */
window.Tour = (function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";
  var tourEl = document.getElementById("tour"), box = document.getElementById("stagebox");
  var scenes = Array.prototype.slice.call(document.querySelectorAll(".scene"));
  var railBox = document.getElementById("rail");
  var countEl = document.getElementById("count"), status = document.getElementById("tour-status");
  var nextBtn = document.getElementById("next"), prevBtn = document.getElementById("prev");
  var N = scenes.length, cur = 0, busy = false, seen = {}, modules = {}, rail = [], railItems = [];

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function clamp01(x) { return Math.max(0, Math.min(1, x)); }
  function smooth(x) { x = clamp01(x); return x * x * (3 - 2 * x); }
  function ease(x) { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

  /* ---------- one animation loop, used by whichever stop is open ---------- */
  var raf = null, tick = null, t0 = null, last = 0;
  function loop(t) {
    if (t0 === null) { t0 = t; last = t; }
    var dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (tick) tick((t - t0) / 1000, dt);
    raf = requestAnimationFrame(loop);
  }
  function run(fn) { tick = fn; t0 = null; if (!raf) raf = requestAnimationFrame(loop); }
  function stop() { tick = null; if (raf) cancelAnimationFrame(raf); raf = null; }

  /* ---------- the timeline (left), built from each stop's year and name ---------- */
  var PLANE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5c.8 0 1.4.9 1.4 2v4.3l7.6 4.6v1.9l-7.6-2.3v4.2l2.2 1.7v1.5L12 19.5l-3.6 1v-1.5l2.2-1.7v-4.2L3 15.3v-1.9l7.6-4.6V4.5c0-1.1.6-2 1.4-2z"/></svg>';
  function buildRail() {
    scenes.forEach(function (s, i) {
      if (s.dataset.gap) {
        var g = document.createElement("li");
        g.className = "gap"; g.setAttribute("aria-hidden", "true");
        g.innerHTML = PLANE + s.dataset.gap;
        railBox.appendChild(g); railItems.push({ li: g, at: i, gap: true });
      }
      var li = document.createElement("li"), b = document.createElement("button");
      b.type = "button";
      b.innerHTML = '<i></i><span class="y">' + s.dataset.year + '</span><span class="n">' + s.dataset.name + "</span>";
      b.setAttribute("aria-label", "Stop " + (i + 1) + ": " + s.dataset.name + ", " + s.dataset.year);
      b.addEventListener("click", function () { go(i); });
      li.appendChild(b); railBox.appendChild(li);
      rail.push(b); railItems.push({ li: li, at: i });
      // stagger order for the entrance of each piece of the stop
      Array.prototype.forEach.call(s.querySelectorAll(".txt > *"), function (c, k) { c.style.setProperty("--i", k); });
      var fr = s.querySelector(".frame"), cp = s.querySelector(".cap");
      if (fr) fr.style.setProperty("--i", 2);
      if (cp) cp.style.setProperty("--i", 5);
    });
  }

  function render() {
    rail.forEach(function (b, i) { b.classList.toggle("on", i === cur); b.classList.toggle("seen", i < cur); b.setAttribute("aria-current", i === cur ? "step" : "false"); });
    railItems.forEach(function (r) {
      r.li.classList.toggle("done", r.gap ? r.at <= cur : r.at < cur);
      r.li.classList.toggle("cur", !r.gap && r.at === cur);
    });
    var mood = (scenes[cur].dataset.mood || "#EEF1EA,#EEF1EA").split(",");
    tourEl.style.setProperty("--m1", mood[0]); tourEl.style.setProperty("--m2", mood[1]);
    countEl.textContent = "STOP " + (cur + 1) + " OF " + N;
    status.textContent = "Stop " + (cur + 1) + " of " + N + ": " + scenes[cur].dataset.name + ", " + scenes[cur].dataset.year;
    prevBtn.style.visibility = cur === 0 ? "hidden" : "";
    nextBtn.disabled = cur === N - 1;
    nextBtn.textContent = cur === N - 1 ? "End of tour" : "Next stop ▸";
    if (window.Strip) window.Strip.go(cur, seen);
  }

  /* the text shrinks a little when a stop has more to say, so nothing scrolls on a desktop screen */
  // height the text needs, from layout boxes (offsets ignore the entrance transforms that scrollHeight would count)
  function need(txt) {
    var top = Infinity, bot = -Infinity;
    Array.prototype.forEach.call(txt.children, function (c) {
      if (!c.offsetHeight) return;
      top = Math.min(top, c.offsetTop); bot = Math.max(bot, c.offsetTop + c.offsetHeight);
    });
    return bot > top ? bot - top : 0;
  }
  function fit(scene) {
    var txt = (scene || scenes[cur]).querySelector(".txt");
    if (!txt) return;
    txt.style.setProperty("--fs", "1"); txt.style.overflowY = "";
    if (window.innerWidth <= 900) return;
    var fs = 1;
    for (var k = 0; k < 30 && need(txt) > txt.clientHeight + 1 && fs > 0.68; k++) {
      fs -= 0.025; txt.style.setProperty("--fs", fs.toFixed(3));
    }
    if (need(txt) > txt.clientHeight + 1) txt.style.overflowY = "auto";   // a very small window: let it scroll
  }

  function enter(i) {
    var s = scenes[i];
    Array.prototype.forEach.call(s.querySelectorAll(".draw"), function (e) {
      try { e.style.setProperty("--len", Math.ceil(e.getTotalLength() + 2)); } catch (err) {}
    });
    s.classList.remove("live"); void s.getBoundingClientRect(); s.classList.add("live");
    var m = modules[s.dataset.scene];
    if (m && m.enter) m.enter();
  }
  function leave(i) {
    var m = modules[scenes[i].dataset.scene];
    if (m && m.leave) m.leave();
  }

  function go(i) {
    if (busy) return;
    i = Math.max(0, Math.min(N - 1, i));
    if (i === cur) return;
    busy = true;
    var from = scenes[cur], to = scenes[i], phone = window.innerWidth <= 900;
    box.style.setProperty("--dir", i > cur ? 1 : -1);
    leave(cur);
    if (reduce || phone) { from.hidden = true; from.classList.remove("live"); }
    else {
      from.classList.add("out");
      setTimeout(function () { from.hidden = true; from.classList.remove("out", "live"); }, 330);
    }
    cur = i; seen[i] = true;
    to.hidden = false; fit(to);                                            // measure the text before the entrance offsets apply
    to.classList.add("pre"); void to.offsetWidth;                          // start below (or above), then let it settle
    to.classList.remove("pre");
    enter(cur); render();
    setTimeout(function () { busy = false; }, reduce ? 0 : 520);
    try { history.replaceState(null, "", "#s" + (cur + 1)); } catch (e) {}
    if (phone) window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }
  function next() { if (cur < N - 1) go(cur + 1); }
  function prev() { go(cur - 1); }

  /* a row of view buttons inside a stop: attr is the data attribute on the buttons, e.g. "wz" */
  function tabs(attr, onChange) {
    var btns = Array.prototype.slice.call(document.querySelectorAll("[data-" + attr + "]"));
    var panels = Array.prototype.slice.call(document.querySelectorAll("[data-" + attr + "panel]"));
    function set(v) {
      btns.forEach(function (b) { var on = b.getAttribute("data-" + attr) === v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
      panels.forEach(function (p) { p.hidden = p.getAttribute("data-" + attr + "panel") !== v; });
      onChange(v);
      fit();
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { set(b.getAttribute("data-" + attr)); }); });
    return set;
  }

  function wire() {
    nextBtn.addEventListener("click", next);
    prevBtn.addEventListener("click", prev);
    Array.prototype.forEach.call(document.querySelectorAll("[data-next]"), function (b) { b.addEventListener("click", next); });

    /* mouse wheel: one gesture = one stop (desktop layout only) */
    var lockStart = 0, lastWheel = 0, locked = false, acc = 0;
    window.addEventListener("wheel", function (e) {
      if (window.innerWidth <= 900) return;
      if (e.target.closest && e.target.closest("dialog")) return;
      e.preventDefault();
      var now = performance.now();
      if (locked) {
        if (now - lockStart > 760 && now - lastWheel > 200) locked = false;     // the previous gesture has ended
        lastWheel = now;
        if (locked) return;
      }
      if (now - lastWheel > 300) acc = 0;
      lastWheel = now; acc += e.deltaY;
      if (Math.abs(acc) >= 30) {
        if (acc > 0) next(); else prev();
        acc = 0; locked = true; lockStart = now;
      }
    }, { passive: false });

    /* keyboard */
    document.addEventListener("keydown", function (e) {
      if (e.target.closest && e.target.closest("input, textarea, dialog")) return;
      if (["ArrowRight", "ArrowDown", "PageDown"].indexOf(e.key) >= 0) { e.preventDefault(); next(); }
      else if (["ArrowLeft", "ArrowUp", "PageUp"].indexOf(e.key) >= 0) { e.preventDefault(); prev(); }
      else if (e.key === "Home") { e.preventDefault(); go(0); }
      else if (e.key === "End") { e.preventDefault(); go(N - 1); }
    });

    /* swipe on wide touch screens */
    var tx = null;
    box.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (tx === null || window.innerWidth <= 900) return;
      var dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 60) { if (dx < 0) next(); else prev(); }
    });

    /* keep the text fitted, and redraw still frames, when the window changes */
    var rt = null;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        fit();
        var m = modules[scenes[cur].dataset.scene];
        if (m && m.resize) m.resize();
        if (window.Strip) window.Strip.go(cur, seen, true);
      }, 120);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fit(); });

    /* the poster viewer */
    var dlg = document.getElementById("poster"), img = document.getElementById("poster-img"), view = document.getElementById("poster-view");
    var zoomBtn = document.getElementById("poster-zoom"), opener = document.getElementById("open-poster");
    function zoom(on) { view.classList.toggle("zoom", on); zoomBtn.setAttribute("aria-pressed", String(on)); zoomBtn.textContent = on ? "Fit to window" : "Zoom in"; }
    if (dlg && opener) {
      opener.addEventListener("click", function () {
        if (!img.getAttribute("src")) img.src = "assets/poster-turbo-roundabout.webp";      // loaded only when asked for
        zoom(false);
        if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
      });
      document.getElementById("poster-close").addEventListener("click", function () { dlg.close(); });
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
      zoomBtn.addEventListener("click", function () { zoom(!view.classList.contains("zoom")); });
      img.addEventListener("click", function () { zoom(!view.classList.contains("zoom")); });
    }
  }

  /* ---------- start (supports tour.html#s3) ---------- */
  function start() {
    buildRail();
    if (window.Strip) window.Strip.build(document.getElementById("strip"), scenes.map(function (s) {
      return { year: s.dataset.year, name: s.dataset.name, gap: !!s.dataset.gap };
    }), go);
    wire();
    var m = /^#s(\d{1,2})$/.exec(location.hash);
    if (m && +m[1] >= 1 && +m[1] <= N) { scenes[0].hidden = true; cur = +m[1] - 1; scenes[cur].hidden = false; }
    for (var k = 0; k <= cur; k++) seen[k] = true;
    fit(scenes[cur]);
    render(); enter(cur);
  }

  return {
    reduce: reduce, NS: NS, el: el, clamp01: clamp01, smooth: smooth, ease: ease,
    run: run, stop: stop, fit: fit, tabs: tabs, go: go, start: start,
    scene: function (name, mod) { modules[name] = mod; },
    isOpen: function (name) { return scenes[cur].dataset.scene === name; }
  };
})();
