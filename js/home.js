/* Home page: the signal controller (all red at first, then one stage at a time with a
   yellow change interval and an all-red clearance), the ring-barrier diagram, the message
   sign and the card. A stage is two concurrent phases: opposing approaches move together.
   This part works with or without the 3D scene. */
(function () {
  "use strict";
  var SITE = window.SITE, ST = SITE.stages, LAST = 4;
  var YELLOW = 1.0, ALLRED = 0.6, CYCLE = 7.0;       // seconds
  var listeners = [];
  var S = { stage: 0, status: "allred", pending: null };   // stage 0 = nothing served yet
  var timer = null;

  function emit() { listeners.forEach(function (f) { f(S); }); }
  function toGreen() { S.stage = S.pending; S.pending = null; S.status = "green"; timer = null; emit(); }

  function request(n, fromAuto) {
    n = +n;
    if (!ST[n]) return;
    if (!fromAuto) stopAuto();
    if (S.status === "green" && n === S.stage) { emit(); return; }
    S.pending = n;
    if (S.status === "green") {
      S.status = "yellow"; emit();
      timer = setTimeout(function () {
        S.status = "allred"; emit();
        timer = setTimeout(toGreen, ALLRED * 1000);
      }, YELLOW * 1000);
    } else if (S.status === "allred" && !timer) {
      emit(); timer = setTimeout(toGreen, ALLRED * 1000);     // starting from all red
    } else emit();                                           // already clearing: just retarget the call
  }
  function step(dir) {                                     // the mouse wheel walks through the four stages
    var base = S.pending || S.stage || 0;
    if (base === 0 && dir < 0) return;
    var next = Math.max(1, Math.min(LAST, base + dir));
    if (next !== base || S.status !== "green") request(next);
  }

  window.Signal = {
    state: S, request: request, step: step,
    on: function (f) { listeners.push(f); f(S); }
  };

  /* ---------- card: one fixed-size box, text scaled to fit ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var head = document.getElementById("card-head"), body = document.getElementById("card-body");

  function itemsHTML(sec) {
    var h = '<h2>' + esc(sec.title) + '</h2>';
    if (sec.lead) h += '<p class="lead">' + esc(sec.lead) + '</p>';
    sec.items.forEach(function (it) {
      h += '<article class="item"><span class="item-ic">' + window.icon(it.icon || "arrow") + '</span><h3>' + esc(it.title) + '</h3>';
      if (it.href) h += '<a class="go" href="' + esc(it.href) + '" title="See this stop in the tour">Tour ▸</a>';
      if (it.meta) h += '<p class="meta">' + esc(it.meta) + '</p>';
      if (it.text) h += '<p>' + esc(it.text) + '</p>';
      if (it.tags) h += '<div class="tags">' + it.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join("") + '</div>';
      h += '</article>';
    });
    if (sec.cta) h += '<a class="btn sign small" href="' + esc(sec.cta.href) + '">' + esc(sec.cta.label) + ' ▸</a>';
    return h;
  }
  function phases(s, sep) { return "Φ" + s.phases[0] + (sep || " + ") + (sep ? "" : "Φ") + s.phases[1]; }
  function renderCard(n) {
    if (!n) {
      head.className = "card-head red";
      head.innerHTML = '<span class="ph">ALL RED</span><span class="street">Pick a section</span>';
      body.innerHTML = itemsHTML(SITE.cards.welcome);
    } else {
      var s = ST[n];
      head.className = "card-head" + (s.move === "left" ? " left" : "");
      head.innerHTML = '<span class="ph">' + phases(s) + '</span><span class="street">' + esc(s.label) + '</span>' +
        '<span class="turn">' + s.axis + (s.move === "left" ? " left turns" : " through") + '</span>';
      body.innerHTML = itemsHTML(SITE.cards[s.key]);
    }
    if (window.fitBox) window.fitBox(body);
  }
  window.addEventListener("resize", function () { if (window.fitBox) window.fitBox(body); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { window.fitBox && window.fitBox(body); });

  /* ---------- ring-barrier diagram + message sign ---------- */
  var cols = Array.prototype.slice.call(document.querySelectorAll("#rb .rb-col"));
  var L1 = document.getElementById("dms-1"), L2 = document.getElementById("dms-2"), L3 = document.getElementById("dms-3");
  function line(el, text, cls) { if (el.textContent !== text) el.textContent = text; el.className = cls || ""; }
  function moveLine(s) { return s.axis + (s.move === "left" ? " protected left turns" : " through + right turns"); }
  var greenSince = 0;

  var shown = null;
  window.Signal.on(function (s) {
    cols.forEach(function (b) {
      var n = +b.dataset.st, on = s.status === "green" && n === s.stage;
      b.classList.toggle("on", on);
      b.classList.toggle("amber", s.status === "yellow" && n === s.stage);
      b.classList.toggle("call", s.pending === n);
      b.setAttribute("aria-pressed", String(on));
      if (!on || !autoTimer) b.classList.remove("timing");
    });
    if (s.status === "green") {
      var st = ST[s.stage];
      greenSince = performance.now();
      line(L1, phases(st, "+") + " green", "green");
      line(L2, st.label);
      line(L3, autoTimer ? "Pre-timed · next in " + Math.round(CYCLE - YELLOW - ALLRED) + " s" : moveLine(st), "dim");
      if (autoTimer) {                                       // the green time runs along the bottom of the stage
        var b = cols[s.stage - 1];
        b.style.setProperty("--cycle", (CYCLE - YELLOW - ALLRED) + "s");
        b.classList.remove("timing"); void b.offsetWidth; b.classList.add("timing");
      }
      if (shown !== s.stage) { renderCard(s.stage); shown = s.stage; }
      body.classList.remove("out");
    } else if (s.status === "yellow") {
      line(L1, phases(ST[s.stage], "+") + " yellow");
      line(L2, "Clearing the intersection");
      line(L3, s.pending ? "Next: " + phases(ST[s.pending], "+") + " " + ST[s.pending].short : "", "dim");
      body.classList.add("out");
    } else if (s.pending) {
      line(L1, "All red", "red");
      line(L2, "Next: " + phases(ST[s.pending], "+") + " " + ST[s.pending].short);
      line(L3, moveLine(ST[s.pending]), "dim");
    } else {
      line(L1, "All red", "red");
      line(L2, "Pick a section");
      line(L3, "Signal in actuated mode", "dim");
      if (shown !== 0) { renderCard(0); shown = 0; }
    }
  });
  cols.forEach(function (b) { b.addEventListener("click", function () { request(+b.dataset.st); }); });
  setInterval(function () {                                  // the pre-timed countdown on the sign
    if (!autoTimer || S.status !== "green") return;
    var left = Math.max(0, Math.ceil(CYCLE - YELLOW - ALLRED - (performance.now() - greenSince) / 1000));
    line(L3, "Pre-timed · next in " + left + " s", "dim");
  }, 250);

  /* ---------- pre-timed tour: the controller cycles the four stages ---------- */
  var autoBtn = document.getElementById("auto"), autoTimer = null;
  var seq = [1, 2, 3, 4];
  function stopAuto() {
    if (!autoTimer) return;
    clearInterval(autoTimer); autoTimer = null;
    autoBtn.setAttribute("aria-pressed", "false"); autoBtn.innerHTML = "▶ Run pre-timed tour";
    emit();                                              // back to actuated: the signal waits for clicks
  }
  function toggleAuto() {
    if (autoTimer) { stopAuto(); return; }
    autoBtn.setAttribute("aria-pressed", "true"); autoBtn.innerHTML = "↩ Back to actuated signal";
    autoBtn.classList.remove("pulse");
    var i = seq.indexOf(S.stage);
    i = (i + 1) % seq.length;
    autoTimer = setInterval(function () { i = (i + 1) % seq.length; request(seq[i], true); }, CYCLE * 1000);
    request(seq[i], true);
  }
  autoBtn.addEventListener("click", toggleAuto);
  window.Signal.toggleAuto = toggleAuto;

  /* ---------- mouse wheel: builds the intro, then steps through the stages ---------- */
  var locked = false, lockStart = 0, lastWheel = 0, acc = 0;
  window.addEventListener("wheel", function (e) {
    if (window.innerWidth <= 900) return;
    if (e.target.closest && e.target.closest("dialog")) return;
    e.preventDefault();
    var now = performance.now();
    if (locked) {
      if (now - lockStart > 650 && now - lastWheel > 180) locked = false;
      lastWheel = now;
      if (locked) return;
    }
    if (now - lastWheel > 300) acc = 0;
    lastWheel = now; acc += e.deltaY;
    if (Math.abs(acc) < 30) return;
    var dir = acc > 0 ? 1 : -1;
    acc = 0; locked = true; lockStart = now;
    if (window.IntroCtl && !window.IntroCtl.done) window.IntroCtl.wheel(dir);
    else step(dir);
  }, { passive: false });

  /* ---------- start: all red, or a deep link like index.html#p2 ---------- */
  renderCard(0); shown = 0;
  var m = /^#p([1-4])$/.exec(location.hash);
  if (m) { S.stage = +m[1]; S.status = "green"; renderCard(S.stage); shown = S.stage; emit(); }
})();
