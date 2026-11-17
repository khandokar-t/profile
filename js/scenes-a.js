/* Tour scenes, part A: the globe, the truss, the crash forecast, the capstone plan, the waterway
   map, the evidence pipeline, the flight to Michigan, the Safe System layers and the contact signal.
   Each scene registers { enter, leave, resize } with Tour.scene(). */
(function () {
  "use strict";
  var T = window.Tour, el = T.el, run = T.run, stop = T.stop, reduce = T.reduce, ease = T.ease, clamp01 = T.clamp01;

  /* ---------- 1 · the globe, on Bangladesh ---------- */
  T.scene("start", (function () {
    var g = null, last = 0;
    function draw(s) {
      last = s;
      g.view(80 + 8 * Math.sin(s * 0.22), 20);
      g.draw({ highlight: { "050": "#3E9B6F" }, marks: [{ lon: 90.41, lat: 23.81, label: "Dhaka", pulse: !reduce }], t: s });
    }
    return {
      enter: function () {
        if (!g) { g = window.Globe.create(document.getElementById("globe-start")); g.onload = function () { if (T.isOpen("start")) draw(last); }; }
        if (reduce) { draw(0); return; }
        run(draw);
      },
      leave: stop,
      resize: function () { if (g) draw(last); }
    };
  })());

  /* ---------- 2 · a Warren truss solved by the method of joints as the truck rolls across ---------- */
  T.scene("buet", (function () {
    var X0 = 64, PW = 72, YB = 262, YT = 168, nodes = [], M = [], lines = [], fmax = 0, built = false;
    var truck = document.getElementById("truss-truck"), ra = document.getElementById("ra"), rb = document.getElementById("rb");
    function gauss(A, b) {
      var n = b.length, r, c, k;
      for (c = 0; c < n; c++) {
        var p = c;
        for (r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
        var tA = A[c]; A[c] = A[p]; A[p] = tA; var tb = b[c]; b[c] = b[p]; b[p] = tb;
        var piv = A[c][c]; if (Math.abs(piv) < 1e-12) continue;
        for (r = c + 1; r < n; r++) {
          var f = A[r][c] / piv; if (!f) continue;
          for (k = c; k < n; k++) A[r][k] -= f * A[c][k];
          b[r] -= f * b[c];
        }
      }
      var x = new Array(n);
      for (r = n - 1; r >= 0; r--) {
        var s = b[r];
        for (k = r + 1; k < n; k++) s -= A[r][k] * x[k];
        x[r] = Math.abs(A[r][r]) < 1e-12 ? 0 : s / A[r][r];
      }
      return x;
    }
    // member forces (+ tension, − compression) and the two vertical reactions for loads on the bottom joints
    function solve(loads) {
      var n = nodes.length, U = M.length + 3, A = [], b = [], r;
      for (r = 0; r < 2 * n; r++) { A.push(new Array(U).fill(0)); b.push(0); }
      M.forEach(function (m, k) {
        var a = nodes[m[0]], c = nodes[m[1]], dx = c[0] - a[0], dy = a[1] - c[1], L = Math.hypot(dx, dy);
        A[2 * m[0]][k] += dx / L; A[2 * m[0] + 1][k] += dy / L;
        A[2 * m[1]][k] -= dx / L; A[2 * m[1] + 1][k] -= dy / L;
      });
      A[0][M.length] = 1; A[1][M.length + 1] = 1; A[13][M.length + 2] = 1;     // pin at the left joint, roller at the right
      for (var i = 0; i <= 6; i++) b[2 * i + 1] = loads[i];
      return gauss(A, b);
    }
    function loadsAt(x) {
      var L = [0, 0, 0, 0, 0, 0, 0], u = (x - X0) / PW;
      if (u < 0 || u > 6) return L;
      var i = Math.min(5, Math.floor(u)), f = u - i;
      L[i] += 1 - f; L[i + 1] += f;
      return L;
    }
    function build() {
      var i, j;
      for (i = 0; i <= 6; i++) nodes.push([X0 + i * PW, YB]);
      for (j = 0; j < 6; j++) nodes.push([X0 + (j + 0.5) * PW, YT]);
      for (i = 0; i < 6; i++) M.push([i, i + 1]);
      for (j = 0; j < 5; j++) M.push([7 + j, 8 + j]);
      for (j = 0; j < 6; j++) { M.push([j, 7 + j]); M.push([7 + j, j + 1]); }
      var g = document.getElementById("truss-members"), gn = document.getElementById("truss-nodes");
      M.forEach(function (m) {
        lines.push(el("line", { x1: nodes[m[0]][0], y1: nodes[m[0]][1], x2: nodes[m[1]][0], y2: nodes[m[1]][1], "class": "mem", stroke: "#9AA39D", "stroke-width": 3 }, g));
      });
      nodes.forEach(function (p) { el("circle", { cx: p[0], cy: p[1], r: 4.5, "class": "node" }, gn); });
      for (var x = X0; x <= X0 + 6 * PW; x += 6) {                 // the largest force over a full crossing sets the scale
        solve(loadsAt(x)).slice(0, M.length).forEach(function (f) { fmax = Math.max(fmax, Math.abs(f)); });
      }
      if (!fmax) fmax = 1;
      built = true;
    }
    function arrow(path, x, R) {
      var top = 350 - 48 * R;
      path.setAttribute("d", R > 0.02 ? "M" + x + " 350V" + top.toFixed(1) + "M" + (x - 6) + " " + (top + 8).toFixed(1) + "L" + x + " " + top.toFixed(1) + "L" + (x + 6) + " " + (top + 8).toFixed(1) : "");
    }
    function frame(x) {
      var sol = solve(loadsAt(x));
      lines.forEach(function (ln, k) {
        var f = sol[k], a = Math.abs(f) / fmax;
        ln.setAttribute("stroke", a < 0.02 ? "#9AA39D" : f > 0 ? "#2a78d6" : "#D63A2F");
        ln.setAttribute("stroke-width", (2.5 + 7 * a).toFixed(2));
      });
      truck.setAttribute("transform", "translate(" + x.toFixed(1) + " " + (YB - 3) + ")");
      arrow(ra, X0, sol[M.length + 1]); arrow(rb, X0 + 6 * PW, sol[M.length + 2]);
    }
    return {
      enter: function () {
        if (!built) build();
        if (reduce) { frame(X0 + 2.5 * PW); return; }
        run(function (s) { frame(-60 + ((s * 70) % 680)); });
      },
      leave: stop
    };
  })());

  /* ---------- 3 · the forecast appears on its own after the history is drawn, or on click ---------- */
  T.scene("crash", (function () {
    var chart = document.getElementById("chart"), btn = document.getElementById("run-arima"), timer = null;
    function set(on) {
      chart.classList.toggle("run", on);
      btn.setAttribute("aria-pressed", String(on));
      btn.textContent = on ? "Hide the forecast" : "Run the forecast ▸";
    }
    btn.addEventListener("click", function () { clearTimeout(timer); set(!chart.classList.contains("run")); });
    return {
      enter: function () { if (!chart.classList.contains("run")) timer = setTimeout(function () { set(true); }, reduce ? 0 : 2000); },
      leave: function () { clearTimeout(timer); }
    };
  })());

  /* ---------- 4 · the capstone plan, one layer at a time ---------- */
  T.scene("capstone", (function () {
    var svg = document.getElementById("kchar"), chips = Array.prototype.slice.call(document.querySelectorAll("[data-layer]")), timers = [];
    function set(n, on) {
      svg.classList.toggle("l" + n, on);
      chips[n - 1].setAttribute("aria-pressed", String(on));
    }
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function buildAll() {
      clear();
      for (var n = 1; n <= 5; n++) set(n, false);
      for (n = 1; n <= 5; n++) (function (k) { timers.push(setTimeout(function () { set(k, true); }, reduce ? 0 : 300 + (k - 1) * 800)); })(n);
    }
    chips.forEach(function (b, i) { b.addEventListener("click", function () { clear(); set(i + 1, b.getAttribute("aria-pressed") !== "true"); }); });
    document.getElementById("build-plan").addEventListener("click", buildAll);
    return {
      enter: function () { if (!chips.some(function (b) { return b.getAttribute("aria-pressed") === "true"; })) buildAll(); },
      leave: clear
    };
  })());

  /* ---------- 5 · Dhaka's circular waterway, drawn from latitude and longitude ---------- */
  T.scene("waterbus", (function () {
    // The loop, clockwise from Sadarghat: Buriganga, Turag, Tongi Khal, Balu, Shitalakshya, Dhaleshwari and back up
    // the Buriganga. Sadarghat, Showarighat, Kholamura and Gabtoli are the GPS positions surveyed for the thesis;
    // the rest of the line is approximate.
    var LOOP = [[23.70715, 90.41005], [23.7098, 90.4025], [23.71133, 90.39425], [23.7128, 90.385], [23.712, 90.376], [23.7128, 90.367],
      [23.7139, 90.35883], [23.7215, 90.3505], [23.732, 90.3462], [23.744, 90.344], [23.756, 90.34], [23.7675, 90.3378],
      [23.77785, 90.33798], [23.7985, 90.3362], [23.815, 90.333], [23.8345, 90.3292], [23.8545, 90.3302], [23.8705, 90.3408],
      [23.879, 90.3585], [23.8848, 90.38], [23.8882, 90.404], [23.8838, 90.4245], [23.8782, 90.444], [23.87, 90.4625],
      [23.848, 90.4755], [23.822, 90.479], [23.7955, 90.4805], [23.77, 90.479], [23.7462, 90.4858], [23.7228, 90.4985],
      [23.699, 90.515], [23.6745, 90.5182], [23.65, 90.5118], [23.62, 90.505], [23.593, 90.512], [23.566, 90.506],
      [23.572, 90.49], [23.588, 90.482], [23.612, 90.476], [23.638, 90.468], [23.664, 90.451], [23.6875, 90.431]];
    var STUBS = [[[23.8882, 90.404], [23.915, 90.395], [23.945, 90.383]],
      [[23.7228, 90.4985], [23.75, 90.515], [23.79, 90.53], [23.83, 90.545]],
      [[23.612, 90.476], [23.6, 90.44], [23.59, 90.4], [23.585, 90.36]],
      [[23.566, 90.506], [23.555, 90.53], [23.545, 90.56]]];
    // [index on the loop, name, label side, which views show it, share who preferred it (2023 survey)]
    var ST = [[0, "Sadarghat", "br", "old new", 28.96], [2, "Showarighat", "tl", "old"], [6, "Kholamura", "bl", "old"], [12, "Gabtoli", "l", "old new", 12.16],
      [14, "Mirpur Bridge", "l", "ref"], [17, "Ashulia", "l", "ref"], [20, "Tongi", "t", "new", 5.53], [25, "Talna", "r", "new"],
      [29, "Demra", "r", "new", 11.59], [30, "Kachpur", "r", "new", 16.71], [33, "Narayanganj", "r", "new"], [39, "Fatullah", "l", "new"]];
    var RL = [["Buriganga", 232, 262, "end"], ["Turag", 210, 92, "start"], ["Tongi Khal", 312, 54, "middle"], ["Balu", 372, 140, "start"],
      ["Shitalakshya", 412, 283, "start"], ["Dhaleshwari", 362, 412, "end"]];
    var KEY = { old: "2010 route · 16 km · 2 boats", riders: "Stations people prefer, 2023 survey", "new": "Proposed loop · 110 km · 20 boats" };
    var svg = document.getElementById("wbmap"), built = false, mode = "old", loop, old, LL, LO, boats = [], last = 0;
    function P(p) { return [300 + (p[1] - 90.424) * 101.9 * 10.6, 22 + (23.892 - p[0]) * 111.2 * 10.6]; }
    function spline(pts, closed) {
      var n = pts.length, d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
      for (var i = 0; i < (closed ? n : n - 1); i++) {
        var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
        if (!closed) { if (i === 0) p0 = p1; if (i + 2 >= n) p3 = p2; }
        d += "C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + " " + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + " " +
          (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + " " + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
      }
      return d + (closed ? "Z" : "");
    }
    function boat(parent) {
      var g = el("g", { "class": "boat" }, parent);
      el("path", { d: "M-9 -4H7L10 0L7 4H-9Z" }, g); el("rect", { x: -6, y: -2.5, width: 8, height: 5, rx: 1.5 }, g);
      return g;
    }
    function build() {
      var water = document.getElementById("wb-water"), pts = LOOP.map(P);
      STUBS.forEach(function (s) { el("path", { d: spline(s.map(P), false), "class": "river thin" }, water); });
      el("path", { d: spline(pts, true), "class": "river" }, water);
      loop = document.getElementById("wb-loop"); loop.setAttribute("d", spline(pts, true));
      old = document.getElementById("wb-old"); old.setAttribute("d", spline(pts.slice(0, 13), false));
      LL = loop.getTotalLength(); LO = old.getTotalLength();
      var sg = document.getElementById("wb-stations"), pg = document.getElementById("wb-prefer");
      ST.forEach(function (s) {
        var p = pts[s[0]], g = el("g", { "class": "st " + s[3] }, sg);
        el("circle", { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: s[3] === "ref" ? 3.2 : 4.5 }, g);
        var o = { l: [-9, 4, "end"], r: [9, 4, "start"], t: [0, -9, "middle"], br: [7, 15, "start"], tl: [-5, -8, "end"], bl: [-6, 15, "end"] }[s[2]];
        var t = el("text", { x: (p[0] + o[0]).toFixed(1), y: (p[1] + o[1]).toFixed(1), "text-anchor": o[2] }, g); t.textContent = s[1];
        if (s[4]) {                                          // a circle sized by how many people preferred this station
          var f = el("g", { "class": "pf" }, pg), r = 5.4 * Math.sqrt(s[4]);
          el("circle", { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: r.toFixed(1) }, f);
          var tt = el("text", { x: p[0].toFixed(1), y: (p[1] - r - 5).toFixed(1) }, f); tt.textContent = Math.round(s[4]) + "%";
        }
      });
      var rg = document.getElementById("wb-rlabels");
      RL.forEach(function (r) { var t = el("text", { x: r[1], y: r[2], "text-anchor": r[3], "class": "rl" }, rg); t.textContent = r[0].toUpperCase(); });
      var bg = document.getElementById("wb-boats");
      for (var i = 0; i < 22; i++) boats.push(boat(bg));
      svg.classList.add("mode-old");
      built = true;
    }
    function place(b, path, L, s, side, wrap) {
      s = wrap ? ((s % L) + L) % L : Math.max(0, Math.min(L - 1.6, s));
      var a = path.getPointAtLength(s), c = path.getPointAtLength(Math.min(L, s + 1.5));
      var ang = Math.atan2(c.y - a.y, c.x - a.x), nx = -Math.sin(ang) * side, ny = Math.cos(ang) * side;
      b.setAttribute("transform", "translate(" + (a.x + nx).toFixed(1) + " " + (a.y + ny).toFixed(1) + ") rotate(" + (ang * 180 / Math.PI + (side < 0 ? 180 : 0)).toFixed(1) + ")");
    }
    function frame(s) {
      last = s;
      if (mode === "old") {                               // two boats shuttle slowly between Sadarghat and Gabtoli
        boats.forEach(function (b, i) { b.style.display = i < 2 ? "" : "none"; });
        [0, 0.5].forEach(function (off, i) {
          var u = ((s / 26 + off) % 1), f = u < 0.5 ? u * 2 : 2 - u * 2;
          place(boats[i], old, LO, f * LO, u < 0.5 ? 1 : -1, false);
        });
      } else if (mode === "new") {                        // ten boats each way around the loop
        boats.forEach(function (b, i) {
          if (i >= 20) { b.style.display = "none"; return; }
          b.style.display = "";
          var cw = i < 10, k = i % 10, u = (s / 40 + k / 10) % 1;
          place(b, loop, LL, cw ? u * LL : (1 - u) * LL, cw ? 4.5 : -4.5, true);
        });
      }
    }
    var setMode = T.tabs("wb", function (m) {
      mode = m;
      ["old", "riders", "new"].forEach(function (k) { svg.classList.toggle("mode-" + k, k === m); });
      document.getElementById("wb-keytext").textContent = KEY[m];
      if (built) frame(last);
    });
    return {
      enter: function () {
        if (!built) { build(); setMode(mode); }
        if (reduce) { frame(6); return; }
        run(frame);
      },
      leave: stop
    };
  })());

  /* ---------- 6 · evidence → NLP → ontology → agenda, on a loop ---------- */
  T.scene("climas", (function () {
    var root = document.getElementById("climas"), steps = null, state = [];
    function q(s) { return root.querySelector(s); }
    function build() {
      steps = [[0.4, q(".d1")], [0.7, q(".d2")], [1.0, q(".d3")],
        [1.5, q(".k1")], [1.9, q(".k2")], [2.3, q(".k3")], [2.7, q(".k4")], [3.1, q(".k5")],
        [3.7, q(".n0")], [4.0, q(".e1")], [4.0, q(".n1")], [4.3, q(".e2")], [4.3, q(".n2")], [4.6, q(".e3")], [4.6, q(".n3")],
        [4.9, q(".e4")], [4.9, q(".n4")], [5.3, q(".e6")], [5.5, q(".e7")],
        [6.1, q(".a1")], [6.5, q(".a2")], [6.9, q(".a3")]];
    }
    function frame(s) {
      var t = s % 10.5;
      steps.forEach(function (st, i) {
        var on = t >= st[0] && t < 9.8;
        if (state[i] !== on) { st[1].classList.toggle("on", on); state[i] = on; }
      });
    }
    return {
      enter: function () { if (!steps) build(); state = []; if (reduce) { frame(9); return; } run(frame); },
      leave: stop
    };
  })());

  /* ---------- 8 · BUET to WMU on the globe ---------- */
  T.scene("move", (function () {
    var g = null, last = 0, km = document.getElementById("km");
    var A = [90.3925, 23.7265], B = [-85.6141, 42.2834], TOTAL = 12664;
    function draw(s) {
      last = s;
      var f = ease((s - 1) / 5);
      g.view(4 + 3 * Math.sin(s * 0.15), 52);
      g.draw({
        highlight: { "050": "#3E9B6F", "840": "#9CCBB0" },
        route: { from: A, to: B, f: f },
        marks: [{ lon: 90.41, lat: 23.81, label: "Dhaka", align: "right" }, { lon: -85.59, lat: 42.29, label: "Kalamazoo", align: "left" }],
        t: s
      });
      km.textContent = Math.round(TOTAL * f).toLocaleString("en-US");
    }
    return {
      enter: function () {
        if (!g) { g = window.Globe.create(document.getElementById("globe-move")); g.onload = function () { if (T.isOpen("move")) draw(last); }; }
        if (reduce) { draw(99); return; }
        run(draw);
      },
      leave: stop,
      resize: function () { if (g) draw(last); }
    };
  })());

  /* ---------- 10 · Safe System: layers of protection ---------- */
  T.scene("safe", (function () {
    var LX = [156, 226, 296, 366, 436], HOLE = 42, TOP = 92, BOT = 330, W = 34;
    var NAMES = [["Safe road", "users"], ["Safe", "vehicles"], ["Safe", "speeds"], ["Safe", "roads"], ["Post-crash", "care"]];
    var layers = [], risk = document.getElementById("risk"), built = false, plan = null, cycle = -1, stopLbl = null;
    function build() {
      var g = document.getElementById("layers");
      LX.forEach(function (x, i) {
        var l = el("g", { "class": "layer" }, g);
        var r1 = el("rect", { x: x - W / 2, y: TOP, width: W, height: 0, rx: 6, "class": "slab" }, l);
        var r2 = el("rect", { x: x - W / 2, y: 0, width: W, height: 0, rx: 6, "class": "slab" }, l);
        NAMES[i].forEach(function (s, k) { var t = el("text", { x: x, y: 354 + k * 14 }, l); t.textContent = s; });
        layers.push({ g: l, r1: r1, r2: r2, x: x });
      });
      stopLbl = el("text", { "class": "stopped", y: TOP - 12, "text-anchor": "middle" }, g); stopLbl.textContent = "STOPPED";
      built = true;
    }
    function setHoles(hs) {
      layers.forEach(function (L, i) {
        var h0 = hs[i] - HOLE / 2, h1 = hs[i] + HOLE / 2;
        L.r1.setAttribute("height", Math.max(0, h0 - TOP)); L.r2.setAttribute("y", h1); L.r2.setAttribute("height", Math.max(0, BOT - h1));
      });
    }
    function newPlan(n) {                                     // the mistake slips through a few holes, then a layer stops it
      var catchAt = 1 + (n % 4), hs = [], pts = [[104, 211]];
      for (var i = 0; i < 5; i++) hs.push(130 + ((i * 53 + n * 37) % 160));
      for (i = 0; i < catchAt; i++) pts.push([LX[i], hs[i]]);
      var miss = hs[catchAt] > 210 ? hs[catchAt] - 70 : hs[catchAt] + 70;
      pts.push([LX[catchAt] - W / 2 - 9, miss]);
      return { hs: hs, pts: pts, catchAt: catchAt };
    }
    function along(pts, f) {
      var L = 0, segs = [];
      for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); L += d; }
      var s = f * L;
      for (i = 0; i < segs.length; i++) {
        if (s <= segs[i] || i === segs.length - 1) { var u = segs[i] ? Math.min(1, s / segs[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]; }
        s -= segs[i];
      }
    }
    function frame(s) {
      var n = Math.floor(s / 4.6), t = s - n * 4.6;
      if (n !== cycle) { cycle = n; plan = newPlan(n); setHoles(plan.hs); layers.forEach(function (L) { L.g.classList.remove("hit"); }); }
      var f = clamp01(t / 2.4), p = along(plan.pts, ease(f));
      risk.setAttribute("cx", p[0].toFixed(1)); risk.setAttribute("cy", p[1].toFixed(1));
      risk.setAttribute("opacity", t < 3.6 ? 1 : Math.max(0, 1 - (t - 3.6) * 2));
      var hit = f >= 1 && t < 4.2;
      layers[plan.catchAt].g.classList.toggle("hit", hit);
      stopLbl.setAttribute("x", LX[plan.catchAt]); stopLbl.style.opacity = hit ? 1 : 0;
    }
    return {
      enter: function () { if (!built) build(); cycle = -1; if (reduce) { frame(2.6); return; } run(frame); },
      leave: stop
    };
  })());

  /* ---------- 13 · WAIT, then WALK with a 30-second countdown, then DON'T WALK ---------- */
  T.scene("walk", (function () {
    var timers = [];
    function clear() { timers.forEach(clearTimeout); timers = []; }
    return {
      enter: function () {
        var hand = document.getElementById("ped-hand"), man = document.getElementById("ped-man");
        var cnt = document.getElementById("ped-count"), word = document.getElementById("ped-word");
        function set(walk, w, c) { hand.style.display = walk ? "none" : ""; man.style.display = walk ? "" : "none"; word.textContent = w; word.setAttribute("class", "word" + (walk ? " walk" : "")); cnt.textContent = c; }
        clear();
        if (reduce) { set(true, "WALK", ""); return; }
        set(false, "WAIT", "");
        timers.push(setTimeout(function () {
          var n = 30; set(true, "WALK", String(n));
          (function down() {
            timers.push(setTimeout(function () { n -= 1; if (n > 0) { set(true, "WALK", String(n)); down(); } else set(false, "DON'T WALK", ""); }, 1000));
          })();
        }, 1200));
      },
      leave: clear
    };
  })());
  document.getElementById("copy-email2").addEventListener("click", function () {
    window.copyText(window.SITE.person.email, "Email copied");
  });
})();
