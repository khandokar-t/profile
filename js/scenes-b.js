/* Tour scenes, part B: the Michigan DOT work zone study, the turbo roundabout design and the
   Kalamazoo video audit. Each scene registers { enter, leave } with Tour.scene(). */
(function () {
  "use strict";
  var T = window.Tour, el = T.el, run = T.run, stop = T.stop, reduce = T.reduce, ease = T.ease, clamp01 = T.clamp01;
  var D2R = Math.PI / 180;
  var PAINT = ["#E5533D", "#2A78D6", "#F4F3EE", "#3A4A55", "#8C9AA5", "#F2B134", "#2E8B57", "#B23A48", "#1B2A41", "#D9D4C7"];

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
  function put(node, s) { if (node.textContent !== s) node.textContent = s; }
  function clampA(x, m) { return Math.max(-m, Math.min(m, x)); }
  function place(node, x, y, deg) {
    node.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")" + (deg ? " rotate(" + deg.toFixed(1) + ")" : ""));
  }
  function regrow(node, cls) { node.classList.remove(cls); void node.getBoundingClientRect(); node.classList.add(cls); }
  function guide(d, parent) { return el("path", { d: d, fill: "none", stroke: "none" }, parent); }
  function pressed(btns, on) { btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b === on)); b.classList.toggle("on", b === on); }); }

  /* vehicles seen from above, pointing along +x and centred on the origin */
  function car(parent, len, wid, paint) {
    var g = el("g", {}, parent);
    el("rect", { x: -len / 2, y: -wid / 2, width: len, height: wid, rx: Math.min(3, wid / 3), fill: paint || pick(PAINT), stroke: "rgba(23,32,28,.35)", "stroke-width": 0.8 }, g);
    el("rect", { x: len * 0.04, y: -wid / 2 + 1.6, width: len * 0.2, height: wid - 3.2, rx: 1.2, fill: "rgba(23,36,48,.6)" }, g);
    el("rect", { x: -len * 0.4, y: -wid / 2 + 2, width: len * 0.13, height: wid - 4, rx: 1.2, fill: "rgba(23,36,48,.42)" }, g);
    return g;
  }
  function truck(parent, len, wid, cab) {
    var g = el("g", {}, parent);
    el("rect", { x: -len / 2, y: -wid / 2, width: len * 0.76, height: wid, rx: 1.5, fill: "#ECE9E2", stroke: "rgba(23,32,28,.4)", "stroke-width": 0.8 }, g);
    el("rect", { x: len * 0.28, y: -wid / 2 + 0.6, width: len * 0.22, height: wid - 1.2, rx: 2.5, fill: cab || pick(["#C9500C", "#1F56B5", "#2E3B42", "#B23A48", "#0A6B4B"]) }, g);
    return g;
  }
  function cone(x, y) { return "M" + (x - 4).toFixed(1) + " " + (y + 4).toFixed(1) + "l4 -10 4 10z"; }

  /* speed → colour, the same scale as the legend: red when crawling, amber, green at free flow */
  var SPD = [[0, [190, 38, 34]], [12, [214, 58, 47]], [32, [242, 169, 0]], [50, [47, 163, 107]]];
  function speedColor(v) {
    for (var i = 1; i < SPD.length; i++) {
      if (v <= SPD[i][0]) {
        var a = SPD[i - 1], b = SPD[i], t = clamp01((v - a[0]) / (b[0] - a[0]));
        return "rgb(" + [0, 1, 2].map(function (k) { return Math.round(a[1][k] + (b[1][k] - a[1][k]) * t); }).join(",") + ")";
      }
    }
    return "rgb(" + SPD[3][1].join(",") + ")";
  }

  /* A strip of freeway: cars arrive, merge out of lanes that end, follow the car ahead and slow in the
     work zone. o: ys (lane centres, top first), open (lanes left open, from the top), xo (x where each
     closed lane ends), xs/x1 (work zone speed between), v0/v1 (px/s), gap (s between arrivals), len, wid,
     bt (share of cars carrying a Bluetooth device), W (strip width). */
  function Flow(g, o) {
    var cars = [], wait = 0;
    function spawn() {
      var lane = Math.floor(Math.random() * o.ys.length), y = o.ys[lane], i;
      for (i = 0; i < cars.length; i++) if (cars[i].x - cars[i].len < 16 && Math.abs(cars[i].y - y) < 9) return false;
      var big = Math.random() < 0.16, len = big ? o.len * 1.75 : o.len;
      var c = { x: -2, y: y, lane: lane, len: len, vmax: rnd(0.93, 1.05) * (big ? 0.95 : 1), mw: rnd(40, o.mw || 190) };
      c.v = o.v0 * c.vmax * 0.9;
      c.g = big ? truck(g, len, o.wid + 1) : car(g, len, o.wid);
      if (o.bt && Math.random() < o.bt) {
        c.bt = true; c.dev = Math.floor(rnd(4096, 65535)).toString(16).toUpperCase();
        el("circle", { r: 2.6, fill: "#1F56B5", stroke: "#fff", "stroke-width": 1.2 }, c.g);
      }
      cars.push(c);
      return true;
    }
    function step(dt, hook) {
      wait -= dt;
      if (wait <= 0) wait = spawn() ? o.gap * rnd(0.55, 1.45) : 0.2;
      cars.sort(function (a, b) { return b.x - a.x; });
      for (var i = 0; i < cars.length; i++) {
        var c = cars[i], j, d;
        var ends = c.lane >= o.open && c.x < o.xo[c.lane];
        if (ends && c.x > o.xo[c.lane] - c.mw && Math.abs(c.y - o.ys[c.lane]) < 3) {      // look for room in the lane to the left
          var to = c.lane - 1, room = true;
          for (j = 0; j < cars.length; j++) {
            d = cars[j];
            if (d !== c && (d.lane === to || Math.abs(d.y - o.ys[to]) < 9) && d.x > c.x - c.len - 30 && d.x - d.len < c.x + 24) { room = false; break; }
          }
          if (room) { c.lane = to; ends = c.lane >= o.open && c.x < o.xo[c.lane]; }
        }
        var gap = 1e4;
        for (j = i - 1; j >= 0; j--) { d = cars[j]; if (d.lane === c.lane || Math.abs(d.y - c.y) < 10) { gap = d.x - d.len - c.x; break; } }
        if (ends) gap = Math.min(gap, o.xo[c.lane] - c.x);
        var vz = c.x > o.xs && c.x < o.x1 ? o.v1 : o.v0;
        var vd = Math.min(vz * c.vmax, Math.max(0, (gap - 8) * 1.7));
        c.v = Math.max(0, c.v + Math.max(-280 * dt, Math.min(60 * dt, vd - c.v)));
        var x0 = c.x, dy = (o.ys[c.lane] - c.y) * Math.min(1, dt * 3);
        c.x += c.v * dt; c.y += dy;
        if (hook) hook(c, x0);
        place(c.g, c.x - c.len / 2, c.y, dt ? clampA(Math.atan2(dy, Math.max(c.v * dt, 0.05)) / D2R, 22) : 0);
        if (c.x - c.len > o.W + 20) { c.g.remove(); cars.splice(i, 1); i--; }
      }
    }
    return { step: step, clear: function () { cars.forEach(function (c) { c.g.remove(); }); cars.length = 0; wait = 0; } };
  }

  /* ================= 9 · work zones for Michigan DOT ================= */
  T.scene("workzone", (function () {
    var svg = document.getElementById("wz"), view = "sites", vt = 0, built = false;

    /* ---- view 1: the 17 sites on a map of Michigan, drawn from latitude and longitude ---- */
    function X(lon) { return 162 + (lon + 84.6) * 59.7; }
    function Y(lat) { return 210 - (lat - 43.75) * 82.3; }
    function line(pts, close) {
      return pts.map(function (p, i) { return (i ? "L" : "M") + X(p[1]).toFixed(1) + " " + Y(p[0]).toFixed(1); }).join("") + (close ? "Z" : "");
    }
    var LOWER = [[41.76, -86.82], [41.95, -86.6], [42.12, -86.47], [42.4, -86.28], [42.66, -86.21], [42.8, -86.21], [43.05, -86.24], [43.25, -86.34],
      [43.45, -86.47], [43.66, -86.54], [43.95, -86.45], [44.25, -86.33], [44.5, -86.25], [44.7, -86.25], [44.88, -86.06], [45.02, -85.8],
      [45.2, -85.62], [44.98, -85.62], [44.78, -85.6], [44.86, -85.45], [44.98, -85.38], [45.18, -85.32], [45.32, -85.26], [45.37, -85.0],
      [45.45, -85.08], [45.6, -84.98], [45.75, -84.82], [45.78, -84.72], [45.72, -84.45], [45.65, -84.3], [45.55, -84.1], [45.43, -83.85],
      [45.35, -83.48], [45.2, -83.39], [45.06, -83.43], [44.85, -83.3], [44.6, -83.3], [44.4, -83.32], [44.25, -83.45], [44.1, -83.6],
      [43.98, -83.75], [43.85, -83.85], [43.68, -83.9], [43.62, -83.87], [43.7, -83.68], [43.86, -83.45], [43.98, -83.2], [44.04, -82.98],
      [43.95, -82.75], [43.8, -82.62], [43.55, -82.55], [43.3, -82.5], [42.98, -82.42], [42.8, -82.47], [42.62, -82.52], [42.6, -82.7],
      [42.65, -82.78], [42.55, -82.88], [42.42, -82.9], [42.35, -82.98], [42.32, -83.06], [42.2, -83.12], [42.05, -83.18], [41.9, -83.37],
      [41.73, -83.45], [41.71, -84.81], [41.76, -84.81]];
    var UPPER = [[46.4, -86.5], [46.0, -86.0], [45.92, -85.5], [45.95, -85.0], [45.87, -84.73], [45.95, -84.45], [46.0, -84.1], [45.98, -83.8], [46.1, -83.6], [46.4, -83.5]];
    var SOUTH = [[41.76, -88], [41.76, -86.82], [41.76, -84.81], [41.71, -84.81], [41.73, -83.45], [41.68, -83.3], [41.6, -83.05], [41.45, -82.7], [41, -82], [41, -88]];
    var ONTARIO = [[41.98, -83.12], [42.2, -83.1], [42.33, -82.97], [42.31, -82.62], [42.38, -82.45], [42.62, -82.45], [42.98, -82.38], [43.3, -82], [43.3, -81], [41.98, -81]];
    var ROADS = [
      ["I-94", [[42.1, -86.48], [42.18, -86.2], [42.25, -85.85], [42.25, -85.55], [42.3, -85.2], [42.27, -84.75], [42.26, -84.4], [42.25, -84.0], [42.24, -83.7], [42.24, -83.4], [42.32, -83.15], [42.36, -83.05], [42.5, -82.92], [42.75, -82.6], [42.97, -82.45]], [42.1, -85.45]],
      ["I-96", [[43.22, -86.2], [43.05, -85.95], [42.97, -85.67], [42.9, -85.3], [42.85, -84.9], [42.72, -84.62], [42.6, -84.2], [42.53, -83.78], [42.47, -83.45], [42.38, -83.2], [42.33, -83.08]], [43.02, -85.3]],
      ["I-75", [[41.73, -83.47], [41.92, -83.39], [42.2, -83.2], [42.33, -83.06], [42.55, -83.2], [42.75, -83.35], [43.0, -83.68], [43.4, -83.95], [43.6, -83.92], [43.98, -84.05], [44.35, -84.45], [44.66, -84.71], [45.0, -84.69], [45.4, -84.62], [45.78, -84.73]], [44.5, -84.92]],
      ["US-131", [[41.76, -85.65], [42.2, -85.6], [42.29, -85.59], [42.6, -85.64], [42.97, -85.67], [43.4, -85.55], [43.9, -85.45], [44.25, -85.4], [44.65, -85.2], [45.0, -85.0], [45.35, -84.95]], [43.62, -85.88]],
      ["US-23", [[41.73, -83.69], [42.0, -83.7], [42.28, -83.73], [42.6, -83.78], [42.85, -83.72], [43.0, -83.68]], [41.95, -83.98]]
    ];
    // [lat, lon, source]: f = our field data, s = Safe Zone, m = MDOT detectors. Placed by route and county.
    var SITES = [[43.42, -83.95, "f"], [42.93, -85.07, "f"], [43.05, -85.66, "f"], [42.08, -86.42, "f"], [41.96, -83.47, "f"], [41.96, -83.3, "f"],
      [42.22, -85.95, "s"], [42.29, -85.1, "s"], [42.27, -84.88, "s"],
      [42.26, -84.35, "m"], [41.83, -83.42, "m"], [42.39, -83.22, "m"], [42.55, -83.85, "m"], [42.2, -86.25, "m"], [42.33, -83.73, "m"], [42.4, -83.42, "m"], [42.37, -83.04, "m"]];
    var SRC = { f: "#EE6A1F", s: "#1F56B5", m: "#0A6B4B" };
    var dots = [], rings = [], countEl = document.getElementById("wz-count");
    function buildSites() {
      var mi = document.getElementById("wz-mi"), rd = document.getElementById("wz-roads"), dg = document.getElementById("wz-dots");
      [[SOUTH, "#ECEFE8"], [ONTARIO, "#ECEFE8"], [UPPER], [LOWER]].forEach(function (s) {
        var p = el("path", { d: line(s[0], true) }, mi);
        if (s[1]) p.style.fill = s[1];
      });
      [["LAKE MICHIGAN", 31, 214, -90], ["LAKE HURON", 276, 132, 0], ["LAKE ERIE", 284, 376, 0]].forEach(function (l) {
        var t = el("text", { x: l[1], y: l[2], "text-anchor": "middle", transform: l[3] ? "rotate(" + l[3] + " " + l[1] + " " + l[2] + ")" : "" }, mi);
        t.style.cssText = "font:600 8px var(--f-mono);letter-spacing:.18em;fill:#86A0AA";
        t.textContent = l[0];
      });
      ROADS.forEach(function (r) { el("path", { d: line(r[1]) }, rd); });
      ROADS.forEach(function (r) { var t = el("text", { x: X(r[2][1]).toFixed(1), y: Y(r[2][0]).toFixed(1) }, rd); t.textContent = r[0]; });
      var rg = el("g", {}, rd);
      SITES.forEach(function (s) {
        var x = X(s[1]).toFixed(1), y = Y(s[0]).toFixed(1);
        if (s[2] === "f") rings.push(el("circle", { cx: x, cy: y, r: 6, fill: "none", stroke: SRC.f, "stroke-width": 2, opacity: 0 }, rg));
        dots.push({ c: el("circle", { cx: x, cy: y, r: 5.6, fill: SRC[s[2]] }, dg), on: false });
      });
    }
    function sites() {
      var shown = 0;
      dots.forEach(function (d, i) {
        var on = reduce || vt > 0.35 + i * 0.13;
        if (on !== d.on) { d.on = on; d.c.classList.toggle("in", on); }
        if (on) shown++;
      });
      put(countEl, String(shown));
      rings.forEach(function (r, i) {                       // the six sites where our team collected data pulse
        var u = (vt * 0.55 + i * 0.17) % 1, live = !reduce && vt > 2.9;
        r.setAttribute("r", (6 + 12 * u).toFixed(1));
        r.setAttribute("opacity", live ? (0.75 * (1 - u)).toFixed(2) : 0);
      });
    }

    /* ---- view 2: sensors along a lane closure, and a camera view turned into counts and speeds ---- */
    var flowF, sensors, pings = [0, 0, 0], SX = [110, 222, 506], ttEl, lineEl, cntEl, spdEl, camG, topG;
    var camCars = [], camWait = 0, camN = 0, lastMph = 0, hitUntil = 0, LINE = (340 - 232) / 160, ZT = 222 / 78;
    function buildField() {
      flowF = Flow(document.getElementById("wzf-cars"), { ys: [113, 155], open: 1, xo: [1e4, 192], xs: 196, x1: 482, v0: 70, v1: 54, gap: 1.05, len: 22, wid: 12, bt: 0.35, W: 560, mw: 150 });
      sensors = [1, 2, 3].map(function (k) { return document.getElementById("wzf-s" + k); });
      ttEl = document.getElementById("wzf-tt"); lineEl = document.getElementById("wzf-line");
      cntEl = document.getElementById("wzf-count"); spdEl = document.getElementById("wzf-speed");
      camG = document.getElementById("wzf-cam"); topG = document.getElementById("wzf-top");
      var cp = el("clipPath", { id: "wz-topclip" }, svg.querySelector("defs"));
      el("rect", { x: 318, y: 232, width: 110, height: 160 }, cp);
      topG.setAttribute("clip-path", "url(#wz-topclip)");
    }
    function camPt(u, d) {                                // ground point (u across, d along; 0 = far) → camera image
      var z = ZT + (1 - ZT) * d, s = (1 / z - 1 / ZT) / (1 - 1 / ZT), w = 78 + 144 * s;
      return [135 + (u - 0.5) * w, 232 + 160 * s];
    }
    function quad(u0, u1, d0, d1) { return [camPt(u0, d0), camPt(u1, d0), camPt(u1, d1), camPt(u0, d1)]; }
    function pts(q) { return q.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); }
    function camStep(dt) {
      camWait -= dt;
      if (camWait <= 0) {
        var u = Math.random() < 0.5 ? 0.27 : 0.73;
        if (camCars.every(function (c) { return c.u !== u || c.d - c.len > 0.08; })) {
          var big = Math.random() < 0.18, c = { u: u, d: -0.02, len: big ? 0.34 : 0.2, w: big ? 0.22 : 0.19, mph: Math.round(rnd(50, 66)), paint: big ? "#ECE9E2" : pick(PAINT) };
          c.v = c.mph / 60 * 0.27;
          c.gc = el("g", {}, camG);
          c.body = el("polygon", { fill: c.paint, stroke: "rgba(23,32,28,.4)", "stroke-width": 0.8 }, c.gc);
          c.cab = pick(["#C9500C", "#1F56B5", "#2E3B42", "#B23A48"]);
          c.roof = el("polygon", { fill: big ? c.cab : "rgba(23,36,48,.5)" }, c.gc);
          c.bb = el("rect", { "class": "bb" }, c.gc);
          c.lbl = el("text", { "class": "bbl" }, c.gc); c.lbl.textContent = (big ? "truck " : "car ") + rnd(0.86, 0.98).toFixed(2);
          c.gt = el("g", {}, topG);
          if (big) truck(c.gt, c.len * 160, c.w * 110 * 0.85, c.cab); else car(c.gt, c.len * 160, c.w * 110 * 0.85, c.paint);
          camCars.push(c);
        }
        camWait = rnd(0.9, 2.1);
      }
      camCars.sort(function (a, b) { return b.d - a.d; });
      for (var i = 0; i < camCars.length; i++) {
        var c2 = camCars[i];
        for (var j = i - 1; j >= 0; j--) if (camCars[j].u === c2.u) { if (camCars[j].d - camCars[j].len - c2.d < 0.1) c2.v = Math.min(c2.v, camCars[j].v); break; }
        var d0 = c2.d; c2.d += c2.v * dt;
        if (d0 < LINE && c2.d >= LINE) { camN++; lastMph = c2.mph; hitUntil = vt + 0.3; }
        var q = quad(c2.u - c2.w / 2, c2.u + c2.w / 2, c2.d - c2.len, c2.d);
        c2.body.setAttribute("points", pts(q));
        c2.roof.setAttribute("points", pts(c2.len > 0.3 ? quad(c2.u - c2.w * 0.46, c2.u + c2.w * 0.46, c2.d - c2.len * 0.24, c2.d - c2.len * 0.02)
          : quad(c2.u - c2.w * 0.34, c2.u + c2.w * 0.34, c2.d - c2.len * 0.66, c2.d - c2.len * 0.24)));
        var xs = q.map(function (p) { return p[0]; }), ys = q.map(function (p) { return p[1]; });
        var bx = Math.min.apply(null, xs) - 2, by = Math.min.apply(null, ys) - 2;
        c2.bb.setAttribute("x", bx.toFixed(1)); c2.bb.setAttribute("y", by.toFixed(1));
        c2.bb.setAttribute("width", (Math.max.apply(null, xs) + 2 - bx).toFixed(1)); c2.bb.setAttribute("height", (Math.max.apply(null, ys) + 2 - by).toFixed(1));
        c2.lbl.setAttribute("x", bx.toFixed(1)); c2.lbl.setAttribute("y", (by - 3).toFixed(1));
        place(c2.gt, 318 + c2.u * 110, 232 + (c2.d - c2.len / 2) * 160, 90);
        if (c2.d - c2.len > 1.05) { c2.gc.remove(); c2.gt.remove(); camCars.splice(i, 1); i--; }
      }
    }
    function field(dt) {
      flowF.step(dt, function (c, x0) {
        if (!c.bt) return;
        SX.forEach(function (sx, k) {
          if (x0 < sx && c.x >= sx) {
            pings[k] = vt + 0.35;
            if (k === 0) c.t1 = vt;
            if (k === 2 && c.t1 != null) {                 // the same device seen at sensors 1 and 3 gives a travel time
              var sec = Math.round((vt - c.t1) * 23);
              ttEl.textContent = "Bluetooth travel time, sensor 1 to 3: " + Math.floor(sec / 60) + " min " + (sec % 60) + " s (device …" + c.dev + ")";
            }
          }
        });
      });
      sensors.forEach(function (s, k) { s.classList.toggle("ping", vt < pings[k]); });
      camStep(dt);
      lineEl.classList.toggle("hit", vt < hitUntil);
      put(cntEl, String(camN));
      put(spdEl, lastMph ? lastMph + " mph" : "–");
    }

    /* ---- view 3: what the field data showed, for each kind of lane closure (report tables 6-3 and 6-4) ---- */
    var SAW = {
      "3to2": { n: 3, m: 2, t: "THREE LANES NARROW TO TWO", f: [78, 60], fl: ["78", "60"], low: [65, 45], d: [11, 16, 16] },
      "2to1": { n: 2, m: 1, t: "TWO LANES NARROW TO ONE", f: [77, 59], fl: ["76–78", "58–60"], low: [60, 10], d: [8, 15, 11] },
      "4to2": { n: 4, m: 2, t: "FOUR LANES NARROW TO TWO", f: [78, 56], fl: ["78", "56"], low: [45, 20], d: [5, 6, 8], one: true }
    };
    var closure = "3to2", flowS = null, bars = [], closeBtns = Array.prototype.slice.call(document.querySelectorAll("[data-closure]"));
    var n0 = document.getElementById("saw-n0"), n1 = document.getElementById("saw-n1");
    function buildSaw() {
      var tk = document.getElementById("saw-ticks");
      for (var m = 0; m <= 90; m += 10) {
        var a = Math.PI + m * 2 * D2R, c = Math.cos(a), s = Math.sin(a);
        el("path", { d: "M" + (80 * c).toFixed(1) + " " + (80 * s).toFixed(1) + "L" + (89 * c).toFixed(1) + " " + (89 * s).toFixed(1), "class": "tick" }, tk);
        if (m % 30 === 0) { var t = el("text", { x: (114 * c).toFixed(1), y: (114 * s + 4).toFixed(1), "class": "tick-l" }, tk); t.textContent = m; }
      }
      var bg = document.getElementById("saw-bars");
      ["Whole day", "Morning peak", "Evening peak"].forEach(function (name, i) {
        var y = i * 46, l = el("text", { x: 0, y: y + 10, "class": "bar-l" }, bg); l.textContent = name;
        var v = el("text", { x: 236, y: y + 10, "class": "bar-v" }, bg);
        el("rect", { x: 0, y: y + 18, width: 236, height: 14, rx: 7, "class": "bar-bg" }, bg);
        var f = el("rect", { x: 0, y: y + 18, width: 236, height: 14, rx: 7, "class": "bar-fg" }, bg);
        bars.push({ v: v, f: f });
      });
      closeBtns.forEach(function (b) { b.addEventListener("click", function () { setClosure(b.getAttribute("data-closure")); }); });
    }
    function needle(node, mph, instant) {
      if (instant) { node.style.transition = "none"; node.style.transform = "rotate(-90deg)"; void node.getBoundingClientRect(); node.style.transition = ""; }
      node.style.transform = "rotate(" + (-90 + mph * 2) + "deg)";
    }
    function sawRoad(c) {
      var g = document.getElementById("saw-road"), n = c.n, m = c.m, lw = 20, top = 104 - n * lw / 2, bot = top + n * lw;
      var x0 = 250, tx = x0 + 46 * (n - m), my = top + m * lw, k, d = "";
      g.textContent = "";
      el("rect", { x: 0, y: top, width: 560, height: n * lw, fill: "#CFCCC4" }, g);
      el("path", { d: "M" + tx + " " + my + "H560V" + bot + "H" + x0 + "Z", fill: "#E6E0D4" }, g);
      for (k = 1; k < n; k++) el("path", { d: "M0 " + (top + k * lw) + "H" + (k > m ? x0 + 46 * (n - k) : k === m ? tx : 560), "class": "lane-line" }, g);
      el("path", { d: "M0 " + top + "H560M0 " + bot + "H560", stroke: "#8E9892", "stroke-width": 2 }, g);
      var steps = (n - m) * 3;
      for (k = 0; k <= steps; k++) d += cone(x0 + (tx - x0) * k / steps, bot - (bot - my) * k / steps);
      for (var x = tx + 26; x < 560; x += 26) d += cone(x, my);
      el("path", { d: d }, el("g", { "class": "cones" }, g));
      var sg = el("g", { transform: "translate(" + (x0 - 120) + " " + (bot + 20) + ")" }, g);   // a work zone warning sign
      el("path", { d: "M0 -11L11 0L0 11L-11 0Z", fill: "#EE6A1F", stroke: "#17201C", "stroke-width": 1.4 }, sg);
      el("path", { d: "M-3 4l3-8 3 8M-4.5 4h9", stroke: "#17201C", "stroke-width": 1.4, fill: "none" }, sg);
      var ys = [], xo = [];
      for (k = 0; k < n; k++) { ys.push(top + lw * (k + 0.5)); xo.push(k < m ? 1e4 : x0 + 46 * (n - k - 0.5) - 12); }
      if (flowS) flowS.clear();
      flowS = Flow(document.getElementById("saw-cars"), { ys: ys, open: m, xo: xo, xs: x0, x1: 1e4, v0: c.f[0], v1: c.f[1], gap: 1.6 / n, len: 20, wid: 11, W: 560 });
    }
    function setClosure(key) {
      var c = SAW[key]; closure = key;
      pressed(closeBtns, closeBtns.filter(function (b) { return b.getAttribute("data-closure") === key; })[0]);
      put(document.getElementById("saw-title"), c.t);
      put(document.getElementById("saw-speed"), "Free-flow speed fell from " + c.fl[0] + " to " + c.fl[1] + " mph");
      put(document.getElementById("saw-low"), "The lowest speed observed fell from " + c.low[0] + " to " + c.low[1] + " mph");
      put(document.getElementById("saw-dem"), c.d[0] + "% fewer vehicles over the day" + (c.one ? " (one site)" : ""));
      put(document.getElementById("saw-peak"), c.d[1] + "% fewer in the morning peak and " + c.d[2] + "% in the evening peak, as drivers divert or change their trips");
      put(document.getElementById("saw-v0"), c.fl[0]); put(document.getElementById("saw-v1"), c.fl[1]);
      needle(n0, c.f[0]); needle(n1, c.f[1]);
      bars.forEach(function (b, i) { b.f.style.width = (236 * (100 - c.d[i]) / 100).toFixed(1) + "px"; put(b.v, (100 - c.d[i]) + "%  (−" + c.d[i] + "%)"); });
      sawRoad(c);
    }

    /* ---- view 4: a small cell transmission model of one afternoon peak, and the road user cost ---- */
    var CN = 40, CL = 0.15, VF = 65, WV = 13, KJ = 190, CDT = CL / VF, WZ0 = 29, WZ1 = 35, ROWS = 180, CWD = 512 / CN;
    var LN = [], QC = [], NJ = [], cells = [], ct = null, can, cx2, heat, nowEl, share = 0.2, out = {};
    var truckBtns = Array.prototype.slice.call(document.querySelectorAll("[data-trucks]"));
    for (var ci = 0; ci < CN; ci++) { LN[ci] = ci >= WZ0 && ci <= WZ1 ? 1 : 2; QC[ci] = (LN[ci] === 1 ? 1550 : 4000) * CDT; NJ[ci] = LN[ci] * KJ * CL; }
    function demand(h) { return 1100 + 1150 * Math.exp(-Math.pow((h - 1.05) / 0.5, 2)); }   // vehicles per hour arriving
    function buildCost() {
      var g = document.getElementById("cost-cells"), a = 24 + WZ0 * CWD, b = 24 + (WZ1 + 1) * CWD, k, d = "";
      el("rect", { x: 24, y: 44, width: 512, height: 36, fill: "#CFCCC4" }, g);
      for (k = 0; k < CN; k++) cells.push(el("rect", { x: (24 + k * CWD).toFixed(1), y: 44, width: (CWD + 0.4).toFixed(1), height: 36, opacity: 0.85, fill: speedColor(VF) }, g));
      el("path", { d: "M" + (a - 34) + " 80L" + a + " 62H" + b + "L" + (b + 34) + " 80Z", fill: "#E6E0D4" }, g);
      el("path", { d: "M24 62H" + (a - 34) + "M" + (b + 34) + " 62H536", "class": "lane-line" }, g);
      el("path", { d: "M24 44H536M24 80H536", stroke: "#8E9892", "stroke-width": 2 }, g);
      for (k = 0; k <= 4; k++) d += cone(a - 34 + 8.5 * k, 76 - 4.5 * k);
      for (var x = a + 12; x < b; x += 16) d += cone(x, 62);
      for (k = 0; k <= 4; k++) d += cone(b + 8.5 * k, 58 + 4.5 * k);
      el("path", { d: d }, document.getElementById("cost-cones"));
      var hx0 = 24 + WZ0 * 330 / CN, hx1 = 24 + (WZ1 + 1) * 330 / CN;              // where the work zone is, under the heat map
      el("rect", { x: hx0.toFixed(1), y: 383, width: (hx1 - hx0).toFixed(1), height: 4, rx: 2, fill: "#EE6A1F" }, g.parentNode);
      el("path", { d: "M" + hx0.toFixed(1) + " 134V380M" + hx1.toFixed(1) + " 134V380", stroke: "#17201C", "stroke-opacity": 0.3, "stroke-dasharray": "3 4" }, g.parentNode);
      can = document.createElement("canvas"); can.width = CN; can.height = ROWS; cx2 = can.getContext("2d");
      heat = document.getElementById("cost-heat"); nowEl = document.getElementById("cost-now");
      ["delay", "cars", "trucks", "total", "queue", "clock"].forEach(function (k2) { out[k2] = document.getElementById("cost-" + k2); });
      truckBtns.forEach(function (bt) {
        bt.addEventListener("click", function () { share = +bt.getAttribute("data-trucks") / 100; pressed(truckBtns, bt); costText(); });
      });
      ctReset();
    }
    function ctReset() {
      ct = { n: new Float64Array(CN), spd: new Float64Array(CN), q: 0, t: 0, delay: 0, row: 0, acc: 0, done: 0 };
      for (var i = 0; i < CN; i++) { ct.n[i] = demand(0) * CDT; ct.spd[i] = LN[i] === 1 ? 60 : VF; }
      cx2.clearRect(0, 0, CN, ROWS);
      heat.setAttribute("href", can.toDataURL());
    }
    function ctTick() {
      var n = ct.n, y = new Array(CN + 1), i, held;
      function R(k) { return Math.min(QC[k], (WV / VF) * (NJ[k] - n[k])); }   // room to receive
      function S(k) { return Math.min(n[k], QC[k]); }                           // ready to send
      ct.q += demand(ct.t) * CDT;
      y[0] = Math.min(ct.q, R(0));
      for (i = 1; i < CN; i++) y[i] = Math.min(S(i - 1), R(i));
      y[CN] = S(CN - 1);
      held = ct.q - y[0];                                     // vehicles that could not move on this step
      for (i = 0; i < CN; i++) held += n[i] - y[i + 1];
      ct.delay += held * CDT;
      ct.q -= y[0];
      for (i = 0; i < CN; i++) {
        ct.spd[i] = n[i] > 1e-6 ? Math.min(LN[i] === 1 ? 60 : VF, VF * y[i + 1] / n[i]) : VF;
        n[i] += y[i] - y[i + 1];
      }
      ct.t += CDT;
    }
    function costText() {
      var dl = ct.delay, carH = dl * (1 - share), trkH = dl * share, q = 0;
      for (var i = WZ0 - 1; i >= 0 && ct.spd[i] < 40; i--) q += CL;
      put(out.delay, fmt(dl) + " veh-h");
      put(out.cars, "cars: " + fmt(carH) + " h × $32.89");
      put(out.trucks, "trucks: " + fmt(trkH) + " h × $36.90");
      put(out.total, "$" + fmt(carH * 32.89 + trkH * 36.9));
      put(out.queue, q.toFixed(1) + " mi");
      var mins = Math.min(180, Math.round(ct.t * 60));
      put(out.clock, Math.floor(mins / 60) + ":" + ("0" + (mins % 60)).slice(-2) + " of 3:00 h");
    }
    function cost(dt) {
      if (ct.done > 0) { ct.done -= dt; if (ct.done <= 0) ctReset(); else return; }
      ct.acc += dt * 0.2;                                    // 3 hours in 15 seconds
      var rows = false;
      while (ct.acc >= CDT && ct.t < 3) {
        ctTick(); ct.acc -= CDT;
        while (ct.row < ROWS && ct.t >= (ct.row + 1) / 60) {
          for (var i = 0; i < CN; i++) { cx2.fillStyle = speedColor(ct.spd[i]); cx2.fillRect(i, ct.row, 1, 1); }
          ct.row++; rows = true;
        }
      }
      if (ct.t >= 3) ct.done = 3.5;
      if (rows) heat.setAttribute("href", can.toDataURL());
      for (var k = 0; k < CN; k++) { var c = speedColor(ct.spd[k]); if (cells[k].__c !== c) { cells[k].__c = c; cells[k].setAttribute("fill", c); } }
      nowEl.setAttribute("d", "M24 " + (134 + 246 * Math.min(1, ct.t / 3)).toFixed(1) + "H354");
      costText();
    }

    /* ---- one loop for whichever view is showing ---- */
    function frame(s, dt) {
      vt += dt;
      if (view === "sites") sites();
      else if (view === "field") field(dt);
      else if (view === "saw") flowS.step(dt);
      else cost(dt);
    }
    function still() { for (var i = 0; i < (view === "cost" ? 330 : 160); i++) frame(0, 0.05); }
    var setView = T.tabs("wz", function (v) {
      view = v; vt = 0;
      ["sites", "field", "saw", "cost"].forEach(function (k) { svg.classList.toggle("view-" + k, k === v); });
      if (!built) return;
      if (v === "sites") dots.forEach(function (d) { d.on = false; d.c.classList.remove("in"); });
      if (v === "saw") { needle(n0, SAW[closure].f[0], true); needle(n1, SAW[closure].f[1], true); }
      if (v === "cost" && ct.t >= 3) ctReset();
      if (reduce) still();
    });
    return {
      enter: function () {
        if (!built) { buildSites(); buildField(); buildSaw(); buildCost(); built = true; setClosure(closure); setView(view); }
        if (reduce) { still(); return; }
        run(frame);
      },
      leave: stop
    };
  })());

  /* ================= 11 · the roundabout: problem, cause, fix and results ================= */
  T.scene("turbo", (function () {
    var svg = document.getElementById("rbt"), view = "problem", vt = 0, built = false;

    /* ---- the problem: crashes per year, 2006–2025, [property damage only, injury], read from the poster's chart ---- */
    var YRS = [[3, 2], [0, 1], [0, 1], [0, 0], [1, 1], [2, 3], [2, 4], [5, 3], [11, 2], [0, 0],
      [104, 9], [76, 5], [54, 4], [124, 6], [69, 3], [94, 5], [117, 11], [112, 12], [167, 11], [115, 5]];
    function buildBars() {
      var g = document.getElementById("rbt-bars"), yl = document.getElementById("rbt-years");
      YRS.forEach(function (v, i) {
        var x = 46 + i * 24.7 + 4, w = 16.7, hi = v[1] * 1.4, hp = v[0] * 1.4;
        var b = el("g", { "class": "bar" }, g);
        b.style.transitionDelay = (i * 0.035).toFixed(3) + "s";
        if (hi) el("rect", { x: x.toFixed(1), y: (350 - hi).toFixed(1), width: w, height: hi.toFixed(1), "class": "inj" }, b);
        if (hp) el("rect", { x: x.toFixed(1), y: (350 - hi - hp).toFixed(1), width: w, height: hp.toFixed(1), "class": "pdo" }, b);
        var t = el("text", { x: (x + w / 2).toFixed(1), y: 366 }, yl); t.textContent = "’" + String(2006 + i).slice(2);
      });
    }

    /* ---- why it crashes: a failure to yield at the old two-lane roundabout ---- */
    var why = {}, W0 = [190, 198];
    function wpt(r, th) { return [W0[0] + r * Math.cos(th * D2R), W0[1] + r * Math.sin(th * D2R)]; }
    function P(p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }
    function legRects(g, c, hw, x1, y1) {
      el("rect", { x: c[0] - hw, y: 0, width: 2 * hw, height: y1, "class": "road" }, g);
      el("rect", { x: 0, y: c[1] - hw, width: x1, height: 2 * hw, "class": "road" }, g);
    }
    function buildWhy() {
      var root = document.getElementById("rbt-why"), cp = el("clipPath", { id: "rbt-why-clip" }, root), k;
      el("rect", { x: 8, y: 8, width: 366, height: 380, rx: 14 }, cp);
      var g = el("g", { "clip-path": "url(#rbt-why-clip)" }, root);
      el("rect", { x: 8, y: 8, width: 366, height: 380, fill: "#DCE8D2" }, g);
      legRects(g, W0, 42, 380, 392);
      el("circle", { cx: W0[0], cy: W0[1], r: 92, "class": "road" }, g);
      [90, 0, -90, 180].forEach(function (al) {                       // lane lines, median and splitter islands on each leg
        var c = Math.cos(al * D2R), s = Math.sin(al * D2R);
        function at(a, b) { return [W0[0] + a * c - b * s, W0[1] + a * s + b * c]; }
        el("path", { d: "M" + P(at(104, 24)) + "L" + P(at(260, 24)) + "M" + P(at(104, -24)) + "L" + P(at(260, -24)), "class": "lane" }, g);
        el("path", { d: "M" + P(at(150, 0)) + "L" + P(at(260, 0)), stroke: "#F0C040", "stroke-width": 2 }, g);
        el("path", { d: "M" + P(at(94, 0)) + "L" + P(at(102, -5)) + "L" + P(at(150, -6)) + "L" + P(at(158, 0)) + "L" + P(at(150, 6)) + "L" + P(at(102, 5)) + "Z", "class": "split" }, g);
      });
      el("circle", { cx: W0[0], cy: W0[1], r: 72, "class": "lane", fill: "none" }, g);
      el("circle", { cx: W0[0], cy: W0[1], r: 54, "class": "apron" }, g);
      el("circle", { cx: W0[0], cy: W0[1], r: 48, "class": "island" }, g);
      var teeth = "";                                                  // yield line at the south entry
      for (k = 0; k < 6; k++) teeth += "M" + (197 + k * 6) + " 296h5l-2.5 5z";
      el("path", { d: teeth, fill: "#fff" }, g);
      var bD = "M" + P(wpt(63, 215)) + "A63 63 0 0 0 " + P(wpt(63, 55)) + "C240.8 239.3 266 213 288 213L390 213";
      var rD = "M223 400L223 302C223 290 219.2 274.2 " + P(wpt(81, 62)) + "A81 81 0 0 0 " + P(wpt(81, -40));
      el("path", { d: "M" + P(wpt(63, 55)) + "A63 63 0 0 0 " + P(wpt(63, -62)), fill: "none", stroke: "#2A78D6", "stroke-width": 2, "stroke-dasharray": "2 5", "stroke-linecap": "round", opacity: 0.8 }, g);
      el("path", { d: bD, fill: "none", stroke: "#2A78D6", "stroke-width": 2, opacity: 0.25 }, g);
      el("path", { d: rD, fill: "none", stroke: "#D63A2F", "stroke-width": 2, opacity: 0.25 }, g);
      why.bp = guide(bD, g); why.rp = guide(rD, g);
      // where the two paths meet: the conflict point
      var best = 1e9, sb = 0, sr = 0, LB = why.bp.getTotalLength(), LR = why.rp.getTotalLength();
      for (var a = LB * 0.55; a < LB; a += 2) {
        var pa = why.bp.getPointAtLength(a);
        for (var b = LR * 0.4; b < LR; b += 2) {
          var pb = why.rp.getPointAtLength(b), dd = Math.hypot(pa.x - pb.x, pa.y - pb.y);
          if (dd < best) { best = dd; sb = a; sr = b; }
        }
      }
      var pc = why.bp.getPointAtLength(sb);
      why.bStop = sb - 21; why.rStop = sr - 25;
      why.cars = el("g", {}, g);
      why.blue = car(why.cars, 20, 11, "#2A78D6"); why.red = car(why.cars, 20, 11, "#D63A2F");
      why.flash = el("g", { "class": "flash" }, g);
      el("circle", { cx: pc.x.toFixed(1), cy: pc.y.toFixed(1), r: 20 }, why.flash);
      why.note = document.getElementById("rbt-whynote"); why.fty = document.getElementById("rbt-fty");
      why.dots = [];
      [["rbt-dots24", 24, "dotc"], ["rbt-dots14", 14, "dotg"]].forEach(function (d, j) {
        var dg = document.getElementById(d[0]);
        for (var i = 0; i < d[1]; i++) {
          var c = el("circle", { cx: 8 + (i % 8) * 17, cy: 8 + Math.floor(i / 8) * 17, r: 6, "class": d[2] }, dg);
          c.style.cssText = "transform-box:fill-box;transform-origin:center;transition:transform .35s var(--ease),opacity .35s;transform:scale(0);opacity:0";
          why.dots.push({ c: c, at: (j ? 1.6 : 0.4) + i * 0.045, on: false });
        }
      });
      why.flashed = -1;
    }
    function onPath(g, path, s) {
      var p = path.getPointAtLength(Math.max(0, s)), q = path.getPointAtLength(Math.max(0, s) + 2);
      place(g, p.x, p.y, Math.atan2(q.y - p.y, q.x - p.x) / D2R);
    }
    function whyFrame() {
      var u = vt % 7.2, cyc = Math.floor(vt / 7.2), f = 1 - Math.pow(1 - clamp01(u / 3), 1.8);
      why.cars.setAttribute("opacity", Math.min(clamp01(u / 0.4), 1 - clamp01((u - 5.8) / 0.5)).toFixed(2));
      onPath(why.blue, why.bp, why.bStop * f);
      onPath(why.red, why.rp, why.rStop * f);
      if (u >= 3 && why.flashed !== cyc) { why.flashed = cyc; regrow(why.flash, "on"); }
      put(why.note, u < 1.7 ? "RED EXPECTS BLUE TO KEEP CIRCLING" : "BLUE EXITS · RED DID NOT YIELD");
      put(why.fty, fmt(13126 * ease(clamp01((vt - 0.2) / 1.8))));
      why.dots.forEach(function (d) {
        var on = vt > d.at;
        if (on !== d.on) { d.on = on; d.c.style.transform = on ? "scale(1)" : "scale(0)"; d.c.style.opacity = on ? 1 : 0; }
      });
    }

    /* ---- the fix: a signal-controlled turbo roundabout with right-turn bypass lanes ---- */
    var C = [250, 210], LEG = { S: 90, E: 0, N: -90, W: 180 }, routes = {}, rcars = [], wait = {}, sigT = 0, sig = {}, heads = {}, tags = [];
    var BYW = "M-20 260H130C175 260 200 295 200 340V440", BYN = "M200 -20V80C200 125 175 160 130 160H-20";
    function L2W(al, a, b) { var c = Math.cos(al * D2R), s = Math.sin(al * D2R); return [C[0] + a * c - b * s, C[1] + a * s + b * c]; }
    function rpt(r, th) { return [C[0] + r * Math.cos(th * D2R), C[1] + r * Math.sin(th * D2R)]; }
    function tan(th) { return [Math.sin(th * D2R), -Math.cos(th * D2R)]; }   // direction of travel (counterclockwise on the map)
    function add(p, v, k) { return [p[0] + v[0] * k, p[1] + v[1] * k]; }
    function routeD(al, k, outer) {                   // k: 1 right, 2 through, 3 left
      var bi = outer ? -31 : -15, r = outer ? 69 : 51, be = al - 90 * k, th1 = al - 26, th2 = be + 26, R1 = rpt(r, th1), R2 = rpt(r, th2);
      return "M" + P(L2W(al, 330, bi)) + "L" + P(L2W(al, 97, bi)) + "C" + P(L2W(al, 84, bi)) + " " + P(add(R1, tan(th1), -10)) + " " + P(R1) +
        "A" + r + " " + r + " 0 " + (90 * k - 52 > 180 ? 1 : 0) + " 0 " + P(R2) +
        "C" + P(add(R2, tan(th2), 10)) + " " + P(L2W(be, 84, -bi)) + " " + P(L2W(be, 97, -bi)) + "L" + P(L2W(be, 330, -bi));
    }
    function getRoute(leg, lane, k) {
      var id = leg + lane + k;
      if (!routes[id]) {
        var by = lane === "B", p = guide(by ? (leg === "W" ? BYW : BYN) : routeD(LEG[leg], k, lane === "R"), document.getElementById("rbt-cars"));
        routes[id] = { p: p, L: p.getTotalLength(), key: leg + lane, leg: leg, stop: by ? 0 : 233, r: lane === "R" ? 69 : 51, th1: LEG[leg] - 26 };
      }
      return routes[id];
    }
    function spiral(th0) {
      var d = "";
      for (var i = 0; i <= 40; i++) { var u = i / 40; d += (i ? "L" : "M") + P(rpt(55.5 + 9 * u, th0 - 160 * u)); }
      return d;
    }
    var TAGS = [["Spiral turbo lanes", rpt(69, -40)], ["Raised dividers", rpt(59.5, 142)], ["Signals at entries", [264, 98]], ["Right-turn bypasses", [182, 283]],
      ["Tight, slow entries", L2W(180, 99, -23)], ["Signal crosswalks", L2W(0, 122, 31)], ["Lane signs overhead", [450, 158]], ["Truck apron", rpt(39, 118)]];
    function buildFix() {
      var g = document.getElementById("rbt-base"), k;
      [BYW, BYN].forEach(function (d) { el("path", { d: d, fill: "none", stroke: "#CFCCC4", "stroke-width": 17 }, g); });
      legRects(g, C, 40, 560, 420);
      el("circle", { cx: C[0], cy: C[1], r: 80, "class": "road" }, g);
      [90, 0, -90, 180].forEach(function (al) {
        function at(a, b) { return P(L2W(al, a, b)); }
        el("path", { d: "M" + at(100, 23) + "L" + at(340, 23) + "M" + at(100, -23) + "L" + at(340, -23), "class": "lane" }, g);
        el("path", { d: "M" + at(160, 0) + "L" + at(340, 0), stroke: "#F0C040", "stroke-width": 2 }, g);
        el("path", { d: "M" + at(86, 0) + "L" + at(96, -6) + "L" + at(150, -6) + "L" + at(160, 0) + "L" + at(150, 6) + "L" + at(96, 6) + "Z", "class": "split" }, g);
        el("path", { d: "M" + at(97, -8) + "L" + at(97, -39), stroke: "#fff", "stroke-width": 3 }, g);              // stop line
        el("path", { d: "M" + at(122, -39) + "L" + at(122, -9) + "M" + at(122, 9) + "L" + at(122, 39), "class": "xwalk" }, g);
        var sh = el("g", { "class": "sg" }, document.getElementById("rbt-signals")), sp = L2W(al, 106, 0);
        place(sh, sp[0], sp[1]);
        el("rect", { x: -4.5, y: -11, width: 9, height: 22, rx: 2 }, sh);
        heads[al] = [-6.5, 0, 6.5].map(function (y) { return el("circle", { cy: y, r: 2.6, fill: "#3A4440" }, sh); });
      });
      el("circle", { cx: C[0], cy: C[1], r: 42, "class": "apron" }, g);
      el("circle", { cx: C[0], cy: C[1], r: 36, "class": "island" }, g);
      [62, -118].forEach(function (th0) { var d = spiral(th0); el("path", { d: d, "class": "divider" }, g); el("path", { d: d, "class": "divider-hi" }, g); });
      var gan = el("g", {}, g);                               // lane-destination signs over the east approach
      el("path", { d: "M450 160V258", stroke: "#55616B", "stroke-width": 3 }, gan);
      el("rect", { x: 443, y: 168, width: 14, height: 36, rx: 2, fill: "#0A6B4B", stroke: "#fff", "stroke-width": 1 }, gan);
      el("path", { d: "M450 198v-10m-3 3l3-3 3 3M450 184v-10m-3 3l3-3 3 3", stroke: "#fff", "stroke-width": 1.2, fill: "none" }, gan);
      var tg = document.getElementById("rbt-tags");
      TAGS.forEach(function (t, i) {
        var a = el("g", { "class": "tag" }, tg), ly = i < 4 ? 44 + i * 24 : 300 + (i - 4) * 24, n;
        el("circle", { cx: t[1][0].toFixed(1), cy: t[1][1].toFixed(1), r: 8 }, a);
        n = el("text", { x: t[1][0].toFixed(1), y: (t[1][1] + 4).toFixed(1), "class": "n" }, a); n.textContent = i + 1;
        el("circle", { cx: 412, cy: ly - 4, r: 8 }, a);
        n = el("text", { x: 412, y: ly, "class": "n" }, a); n.textContent = i + 1;
        n = el("text", { x: 426, y: ly, "class": "t" }, a); n.textContent = t[0];
        tags.push(a);
      });
      ["SL", "SR", "EL", "ER", "NL", "NR", "NB", "WL", "WR", "WB"].forEach(function (k2, i) { wait[k2] = i * 0.35; });
    }
    var LAMP = { r: ["#E5533D", "#3A4440", "#3A4440"], y: ["#3A4440", "#F2B134", "#3A4440"], g: ["#3A4440", "#3A4440", "#2FB36B"] };
    function ringBusy(c) {
      return rcars.some(function (d) {
        if (d === c || !d.inRing) return false;
        var dth = ((d.th - c.rt.th1 + 540) % 360) - 180;
        return Math.abs(d.rr - c.rt.r) < 10 && dth > -16 && dth < 80;
      });
    }
    function fixStep(dt) {
      sigT = (sigT + dt) % 14;                                 // Kenwood Trail, then 185th St: green 5 s, yellow 1.2 s, all red 0.8 s
      var u = sigT, ns = u < 5 ? "g" : u < 6.2 ? "y" : "r", ew = u >= 7 && u < 12 ? "g" : u >= 12 && u < 13.2 ? "y" : "r";
      sig.N = sig.S = ns; sig.E = sig.W = ew;
      [["S", 90], ["E", 0], ["N", -90], ["W", 180]].forEach(function (l) {
        heads[l[1]].forEach(function (c, i) { var f = LAMP[sig[l[0]]][i]; if (c.__f !== f) { c.__f = f; c.setAttribute("fill", f); } });
      });
      Object.keys(wait).forEach(function (k) {
        wait[k] -= dt;
        if (wait[k] > 0 || rcars.length > 22) return;
        var leg = k[0], lane = k[1], kk = lane === "L" ? (Math.random() < 0.5 ? 3 : 2) : lane === "R" ? (leg === "W" || leg === "N" || Math.random() < 0.55 ? 2 : 1) : 1;
        var rt = getRoute(leg, lane, kk);
        if (rcars.some(function (d) { return d.rt.key === rt.key && d.s < 26; })) { wait[k] = 0.3; return; }
        var g = car(document.getElementById("rbt-cars"), 15, 8);
        rcars.push({ rt: rt, s: 0, v: 34, len: 15, g: g });
        wait[k] = rnd(2.6, 5.5);
      });
      rcars.forEach(function (c) {
        var rt = c.rt, lim = 1e4;
        if (rt.stop && c.s < rt.stop + 0.5) {
          var st = sig[rt.leg];
          if (st === "r" || (st === "y" && rt.stop - c.s > 12)) lim = rt.stop;
          else if (rt.stop - c.s < 30 && ringBusy(c)) lim = rt.stop;
        }
        rcars.forEach(function (d) {
          if (d === c || d.s <= c.s) return;
          if (d.rt === rt || (d.rt.key === rt.key && d.s < rt.stop + 30)) lim = Math.min(lim, d.s - d.len - 5);
        });
        var vd = Math.min(rt.stop ? 40 : 46, Math.max(0, (lim - c.s) * 2.2));
        c.v = Math.max(0, c.v + Math.max(-220 * dt, Math.min(50 * dt, vd - c.v)));
        c.s += c.v * dt;
        var sc = Math.max(0, c.s - c.len / 2), p = rt.p.getPointAtLength(sc), q = rt.p.getPointAtLength(sc + 2);
        place(c.g, p.x, p.y, Math.atan2(q.y - p.y, q.x - p.x) / D2R);
        c.rr = Math.hypot(p.x - C[0], p.y - C[1]); c.th = Math.atan2(p.y - C[1], p.x - C[0]) / D2R;
        c.inRing = !!rt.stop && c.s > rt.stop + 8 && c.rr < 82;
      });
      rcars = rcars.filter(function (c) { if (c.s - c.len < c.rt.L) return true; c.g.remove(); return false; });
      tags.forEach(function (t, i) { t.classList.toggle("in", reduce || vt > 0.5 + i * 0.5); });
    }

    /* ---- results: practical capacity against the 2044 evening peak ---- */
    var CAP = [["2×2 roundabout", 3500], ["Basic turbo", 3500], ["Rotor turbo", 4500], ["Signal, 3×2 lanes", 7500], ["Signalized turbo", 8500, true]];
    function buildCap() {
      var g = document.getElementById("rbt-cap"), k = 290 / 8500;
      CAP.forEach(function (c, i) {
        var y = 18 + i * 28, t = el("text", { x: 150, y: y + 13, "class": "cap-l" }, g); t.textContent = c[0];
        var b = el("rect", { x: 160, y: y, width: (c[1] * k).toFixed(1), height: 18, rx: 4, "class": "cap-bar" + (c[2] ? " best" : "") }, g);
        b.style.transitionDelay = (0.15 + i * 0.12).toFixed(2) + "s";
        var v = el("text", { x: (166 + c[1] * k).toFixed(1), y: y + 13, "class": "cap-v" }, g); v.textContent = fmt(c[1]);
      });
      var dx = (160 + 6599 * k).toFixed(1);
      el("path", { d: "M" + dx + " 4V148", "class": "demand" }, g);
      var dl = el("text", { x: +dx - 6, y: 10, "class": "cap-v", "text-anchor": "end" }, g); dl.textContent = "2044 PM demand: 6,599";
    }

    function frame(s, dt) {
      vt += dt;
      if (view === "why") whyFrame();
      else if (view === "fix") fixStep(dt);
    }
    var setView = T.tabs("rb", function (v) {
      view = v; vt = 0;
      ["problem", "why", "fix", "results"].forEach(function (k) { svg.classList.toggle("view-" + k, k === v); });
      if (!built) return;
      if (v === "problem" || v === "results") regrow(svg, "grown");
      if (v === "why") why.dots.forEach(function (d) { d.on = false; d.c.style.transform = "scale(0)"; d.c.style.opacity = 0; });
      if (reduce) for (var i = 0; i < 70; i++) frame(0, 0.05);
    });
    return {
      enter: function () {
        if (!built) { buildBars(); buildWhy(); buildFix(); buildCap(); built = true; setView(view); }
        else if (view === "problem" || view === "results") regrow(svg, "grown");
        if (reduce) { svg.classList.add("grown"); return; }
        run(frame);
      },
      leave: stop
    };
  })());

  /* ================= 12 · Downtown Kalamazoo: measuring close calls from video ================= */
  T.scene("kzoo", (function () {
    var built = false, now = 0, users = [], fx = [], timers = {}, ids = { p: 0, v: 0 }, seen = {}, nCross = 0, nVeh = 0, nFlag = 0;
    var gT, gU, gF, heads = [], cnt = {};
    // an illustration, not the study site: one signalized crossing, one lane each way
    var CW = {
      n: { ax: "x", c: 217, a: 186, b: 254, ph: "ew" }, s: { ax: "x", c: 303, a: 186, b: 254, ph: "ew" },
      w: { ax: "y", c: 179, a: 226, b: 294, ph: "ns" }, e: { ax: "y", c: 261, a: 226, b: 294, ph: "ns" }
    };
    var CPS = [["n", 203], ["n", 237], ["s", 203], ["s", 237], ["w", 243], ["w", 277], ["e", 243], ["e", 277]].map(function (c, i) {
      var w = CW[c[0]];
      return { i: i, cw: c[0], pos: c[1], x: w.ax === "x" ? c[1] : w.c, y: w.ax === "x" ? w.c : c[1], pedT: null, pedId: 0, vehT: null, vehId: 0, pedIn: false };
    });
    var RT = {
      EB_T: ["EB", "M-30 277H590", 197, 58], EB_R: ["EB", "M-30 277H186C195 277 203 285 203 294V450", 197, 40],
      WB_T: ["WB", "M590 243H-30", 317, 58], WB_R: ["WB", "M590 243H254C245 243 237 235 237 226V-30", 317, 40],
      SB_T: ["SB", "M203 -30V450", 235, 58], SB_R: ["SB", "M203 -30V226C203 235 195 243 186 243H-30", 235, 40],
      NB_T: ["NB", "M237 450V-30", 135, 58], NB_R: ["NB", "M237 450V294C237 285 245 277 254 277H590", 135, 40]
    };
    var PH_OF = { EB: "ew", WB: "ew", SB: "ns", NB: "ns" };
    function phase(t) {
      var u = t % 21;
      if (u < 9) return ["ew", 9 - u];
      if (u < 10.5) return ["", 10.5 - u];
      if (u < 19.5) return ["ns", 19.5 - u];
      return ["", 21 - u];
    }
    function buildBase() {
      var g = document.getElementById("kz-base");
      el("rect", { x: 0, y: 210, width: 560, height: 100, "class": "walk" }, g);
      el("rect", { x: 170, y: 0, width: 100, height: 420, "class": "walk" }, g);
      el("rect", { x: 0, y: 226, width: 560, height: 68, "class": "road" }, g);
      el("rect", { x: 186, y: 0, width: 68, height: 420, "class": "road" }, g);
      [[8, 10, 74, 88, ""], [90, 10, 72, 88, " b2"], [8, 106, 154, 94, ""], [278, 10, 104, 92, " b2"], [278, 112, 104, 90, ""],
        [8, 318, 70, 94, " b2"], [86, 318, 76, 94, ""], [312, 320, 92, 92, ""], [412, 320, 140, 92, " b2"]].forEach(function (b) {
        el("rect", { x: b[0], y: b[1], width: b[2], height: b[3], rx: 3, "class": "bld" + b[4] }, g);
      });
      el("path", { d: "M186 217H254M186 303H254M179 226V294M261 226V294", "class": "zebra" }, g);
      el("path", { d: "M167 262V292M273 228V258M188 205H218M222 315H252", stroke: "#fff", "stroke-width": 3 }, g);
      el("path", { d: "M0 260H165M275 260H560M220 0V203M220 317V420", "class": "cl" }, g);
      el("path", { d: "M292 332L92 304Q104 142 300 170Z", "class": "cone" }, g);
      var cam = el("g", { transform: "translate(292 332)" }, g);
      el("circle", { r: 3.5, fill: "#55616B" }, cam);
      var body = el("g", { transform: "rotate(-140)" }, cam);
      el("rect", { x: -7, y: -5, width: 14, height: 10, rx: 2, "class": "camp" }, body);
      el("rect", { x: 7, y: -3, width: 4, height: 6, rx: 1, "class": "camp" }, body);
      var t = el("text", { x: 292, y: 354, "class": "ss", "text-anchor": "middle" }, g); t.textContent = "camera";
      // signal heads on the far corners: two show the east–west phase, two the north–south phase
      [[278, 202, "ew"], [162, 318, "ew"], [162, 202, "ns"], [278, 318, "ns"]].forEach(function (h) {
        var sg = el("g", { transform: "translate(" + h[0] + " " + h[1] + ")" }, g);
        el("rect", { x: -4, y: -9, width: 8, height: 18, rx: 2, fill: "#1F2623" }, sg);
        heads.push({ ph: h[2], top: el("circle", { cy: -4.2, r: 2.4 }, sg), bot: el("circle", { cy: 4.2, r: 2.4 }, sg) });
      });
    }
    function build() {
      buildBase();
      gT = document.getElementById("kz-trails"); gU = document.getElementById("kz-users"); gF = document.getElementById("kz-fx");
      ["cross", "veh", "pet", "flag"].forEach(function (k) { cnt[k] = document.getElementById("kz-" + k); });
      var hold = el("g", {}, gF);
      Object.keys(RT).forEach(function (k) {
        var r = RT[k], p = guide(r[1], hold), L = p.getTotalLength(), cps = [];
        CPS.forEach(function (cp) {                              // where this path crosses each conflict point
          var best = 1e9, bs = 0;
          for (var s = 0; s < L; s += 1) { var q = p.getPointAtLength(s), d = Math.hypot(q.x - cp.x, q.y - cp.y); if (d < best) { best = d; bs = s; } }
          if (best < 2) cps.push({ cp: cp, s: bs });
        });
        RT[k] = { key: r[0], p: p, L: L, stop: r[2], vmax: r[3], ph: PH_OF[r[0]], cps: cps };
      });
      ["EB", "WB", "SB", "NB"].forEach(function (k, i) { timers[k] = 0.4 + i * 0.9; });
      Object.keys(CW).forEach(function (k, i) { timers[k + "+"] = 1 + i * 1.3; timers[k + "-"] = 3 + i * 1.7; });
      built = true;
      for (var i = 0; i < 160; i++) step(0.05);              // start with people and traffic already about
    }
    function addUser(kind) {
      var u = { kind: kind, id: ++ids[kind], born: now, pts: [], lastPt: -1 };
      u.g = el("g", {}, gU);
      u.trail = el("polyline", { "class": "trail " + kind, points: "" }, gT);
      u.bb = el("rect", { "class": "bb " + kind }, u.g);
      u.lbl = el("text", { "class": "id " + kind }, u.g); u.lbl.textContent = (kind === "p" ? "P" : "V") + u.id;
      return u;
    }
    function spawnVeh(key) {
      if (users.filter(function (u) { return u.kind === "v"; }).length >= 12) return;
      var rt = RT[key + (Math.random() < 0.62 ? "_T" : "_R")];
      if (users.some(function (u) { return u.kind === "v" && u.rt.key === rt.key && u.s < 34; })) return;
      var v = addUser("v");
      v.rt = rt; v.s = 0; v.v = rt.vmax * 0.8; v.len = 22; v.wid = 12; v.arr = []; v.out = [];
      v.body = car(el("g", {}, v.g), v.len, v.wid);
      v.inner = v.body.parentNode;
      users.push(v);
    }
    function spawnPed(cw, dir) {
      if (users.filter(function (u) { return u.kind === "p"; }).length >= 12) return;
      if (users.some(function (u) { return u.kind === "p" && u.cw === cw && u.dir === dir && u.s < 16; })) return;
      var p = addUser("p");
      p.cw = cw; p.dir = dir; p.s = 0; p.v = rnd(13, 18); p.inside = {}; p.crossed = false;
      el("circle", { r: 4.3, fill: "#EE6A1F", stroke: "#fff", "stroke-width": 1.3 }, p.g);
      users.push(p);
    }
    function pedXY(p) {
      var w = CW[p.cw], along = p.dir > 0 ? w.a - 70 + p.s : w.b + 70 - p.s;
      p.along = along;
      return w.ax === "x" ? [along, w.c] : [w.c, along];
    }
    function blocked(cp) {
      return users.some(function (u) {
        if (u.kind !== "p" || u.cw !== cp.cw || u.s < 70 || u.s > 138) return false;
        var ahead = (cp.pos - u.along) * u.dir;
        return Math.abs(u.along - cp.pos) < 20 || (ahead > 0 && ahead < 36);
      });
    }
    function event(cp, pet, key) {
      if (seen[key] || pet > 6) return;
      seen[key] = 1;
      var flag = pet < 3, g = el("g", {}, gF);
      var ring = el("circle", { cx: cp.x, cy: cp.y, r: 8, "class": "ring" }, g);
      var t = el("text", { x: cp.x + 14, y: cp.y - 12, "class": "pet" }, g); t.textContent = "PET " + pet.toFixed(1) + " s";
      if (!flag) { ring.style.stroke = "#55616B"; t.style.fill = "#55616B"; }
      fx.push({ g: g, ring: ring, t0: now });
      put(cnt.pet, pet.toFixed(1));
      if (flag) nFlag++;
    }
    function trail(u, x, y) {
      if (now - u.lastPt < 0.12) return;
      u.lastPt = now; u.pts.push(x.toFixed(1) + "," + y.toFixed(1));
      if (u.pts.length > 30) u.pts.shift();
      u.trail.setAttribute("points", u.pts.join(" "));
    }
    function retire(u) { u.g.remove(); fx.push({ trail: u.trail, t0: now }); }
    function step(dt) {
      now += dt;
      var ph = phase(now);
      heads.forEach(function (h) {
        var go = ph[0] === h.ph, amber = go && ph[1] < 1.8;
        var tf = amber ? "#F2B134" : go ? "#3A4440" : "#E5533D", bf = go && !amber ? "#2FB36B" : "#3A4440";
        if (h.top.__f !== tf) { h.top.__f = tf; h.top.setAttribute("fill", tf); }
        if (h.bot.__f !== bf) { h.bot.__f = bf; h.bot.setAttribute("fill", bf); }
      });
      Object.keys(timers).forEach(function (k) {
        timers[k] -= dt;
        if (timers[k] > 0) return;
        if (k.length === 2 && PH_OF[k]) { timers[k] = rnd(3, 6.5); spawnVeh(k); }
        else { timers[k] = rnd(5, 12); spawnPed(k[0], k[1] === "+" ? 1 : -1); }
      });
      CPS.forEach(function (cp) { cp.pedIn = false; });
      // people: walk to the curb, wait for their WALK, cross, walk on
      users.forEach(function (p) {
        if (p.kind !== "p") return;
        var w = CW[p.cw], ns = p.s + p.v * dt;
        if (p.s < 70 && ns >= 70 && !(ph[0] === w.ph && ph[1] > 4)) ns = 69.99;
        p.s = ns;
        if (!p.crossed && p.s > 138) { p.crossed = true; nCross++; }
        var xy = pedXY(p);
        if (p.s >= 70 && p.s <= 138) {
          CPS.forEach(function (cp) {
            if (cp.cw !== p.cw || Math.abs(p.along - cp.pos) >= 11) return;
            cp.pedIn = true;
            if (!p.inside[cp.i]) {
              p.inside[cp.i] = true;
              if (cp.vehT !== null) event(cp, now - cp.vehT, "v" + cp.vehId + "p" + p.id);   // the vehicle went first
            }
            cp.pedT = now; cp.pedId = p.id;
          });
        }
        place(p.g, xy[0], xy[1]);
        p.bb.setAttribute("x", -8); p.bb.setAttribute("y", -8); p.bb.setAttribute("width", 16); p.bb.setAttribute("height", 16);
        p.lbl.setAttribute("x", -8); p.lbl.setAttribute("y", -11);
        p.g.setAttribute("opacity", Math.min(clamp01((now - p.born) / 0.5), clamp01((208 - p.s) / 14)).toFixed(2));
        trail(p, xy[0], xy[1]);
      });
      // vehicles: obey the signal, give way to people in the crosswalk, follow the car ahead
      users.forEach(function (c) {
        if (c.kind !== "v") return;
        var rt = c.rt, lim = 1e4;
        if (c.s < rt.stop) {
          var green = ph[0] === rt.ph && (ph[1] > 1.8 || rt.stop - c.s < 10);
          if (!green) lim = rt.stop;
        }
        rt.cps.forEach(function (k) { if (c.s < k.s - 4 && k.s - c.s < 48 && blocked(k.cp)) lim = Math.min(lim, k.s - 16); });
        users.forEach(function (d) {
          if (d.kind !== "v" || d === c || d.s <= c.s) return;
          if (d.rt === rt || (d.rt.key === rt.key && d.s < rt.stop + 40)) lim = Math.min(lim, d.s - d.len - 7);
        });
        var vd = Math.min(rt.vmax, Math.max(0, (lim - c.s) * 2));
        c.v = Math.max(0, c.v + Math.max(-220 * dt, Math.min(55 * dt, vd - c.v)));
        var s0 = c.s; c.s += c.v * dt;
        if (s0 < rt.stop && c.s >= rt.stop) nVeh++;
        rt.cps.forEach(function (k, j) {
          var cp = k.cp;
          if (!c.arr[j] && c.s >= k.s - 8) {
            c.arr[j] = true;
            if (cp.pedT !== null && !cp.pedIn) event(cp, now - cp.pedT, "p" + cp.pedId + "v" + c.id);   // the person went first
          }
          if (!c.out[j] && c.s - c.len >= k.s + 8) { c.out[j] = true; cp.vehT = now; cp.vehId = c.id; }
        });
        var sc = Math.max(0, c.s - c.len / 2), p = rt.p.getPointAtLength(sc), q = rt.p.getPointAtLength(Math.min(rt.L, sc + 2));
        var a = Math.atan2(q.y - p.y, q.x - p.x), hx = Math.abs(Math.cos(a)) * c.len / 2 + Math.abs(Math.sin(a)) * c.wid / 2 + 3;
        var hy = Math.abs(Math.sin(a)) * c.len / 2 + Math.abs(Math.cos(a)) * c.wid / 2 + 3;
        place(c.g, p.x, p.y);
        c.inner.setAttribute("transform", "rotate(" + (a / D2R).toFixed(1) + ")");
        c.bb.setAttribute("x", (-hx).toFixed(1)); c.bb.setAttribute("y", (-hy).toFixed(1));
        c.bb.setAttribute("width", (2 * hx).toFixed(1)); c.bb.setAttribute("height", (2 * hy).toFixed(1));
        c.lbl.setAttribute("x", (-hx).toFixed(1)); c.lbl.setAttribute("y", (-hy - 3).toFixed(1));
        c.g.setAttribute("opacity", clamp01((now - c.born) / 0.5).toFixed(2));
        trail(c, p.x, p.y);
      });
      users = users.filter(function (u) {
        var gone = u.kind === "p" ? u.s > 208 : u.s - u.len > u.rt.L - 40;
        if (gone) retire(u);
        return !gone;
      });
      // close-call rings and fading trails
      fx = fx.filter(function (f) {
        var age = now - f.t0;
        if (f.trail) { f.trail.setAttribute("opacity", (0.75 * (1 - age / 1.2)).toFixed(2)); if (age > 1.2) { f.trail.remove(); return false; } return true; }
        f.ring.setAttribute("r", (8 + 14 * clamp01(age / 0.6)).toFixed(1));
        f.g.setAttribute("opacity", age < 2.2 ? 1 : Math.max(0, 1 - (age - 2.2) / 0.6).toFixed(2));
        if (age > 2.8) { f.g.remove(); return false; }
        return true;
      });
      put(cnt.cross, String(nCross)); put(cnt.veh, String(nVeh)); put(cnt.flag, String(nFlag));
    }
    return {
      enter: function () {
        if (!built) build();
        if (reduce) return;
        run(function (s, dt) { step(dt); });
      },
      leave: stop
    };
  })());
})();
