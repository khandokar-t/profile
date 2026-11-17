/* Traffic: Mini Motorways-style vehicles and a small car-following simulation, plus the people.
   Each approach has three lanes in: left turn only, through only and right turn only.
   Vehicles follow the one ahead (Intelligent Driver Model), stop at the stop bar on red, decide
   at yellow whether they can stop, and on green drive all the way through and away. Turning
   vehicles use their turn signals. People pop up in place and only move a little: no walking,
   so the scene stays calm. */
window.Traffic = (function () {
  "use strict";
  var T = THREE;

  /* ---------- geometry helpers ---------- */
  function roundedRectShape(w, l, r) {
    var s = new T.Shape(), x = -w / 2, y = -l / 2;
    r = Math.min(r, w / 2, l / 2);
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + l - r); s.quadraticCurveTo(x + w, y + l, x + w - r, y + l);
    s.lineTo(x + r, y + l); s.quadraticCurveTo(x, y + l, x, y + l - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  // A soft block: rounded footprint w (x) by l (z), height h, base at y = 0.
  function roundedBlock(w, l, h, r) {
    var bev = Math.min(0.12, h * 0.25);
    var g = new T.ExtrudeGeometry(roundedRectShape(w - 2 * bev, l - 2 * bev, Math.max(0.02, r - bev)), {
      depth: Math.max(0.01, h - 2 * bev), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 6
    });
    g.rotateX(-Math.PI / 2);
    g.translate(0, bev, 0);
    return g;
  }
  // Several small parts as one mesh: each part is { geo, x, y, z, color }. Colours ride on the vertices.
  function mergeParts(parts) {
    var pos = [], nor = [], col = [], c = new T.Color(), M = new T.Matrix4();
    parts.forEach(function (p) {
      var g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone();
      g.applyMatrix4(M.makeTranslation(p.x || 0, p.y || 0, p.z || 0));
      var P = g.attributes.position.array, N = g.attributes.normal.array;
      c.setHex(p.color === undefined ? 0xffffff : p.color);
      for (var i = 0; i < P.length; i += 3) { pos.push(P[i], P[i + 1], P[i + 2]); nor.push(N[i], N[i + 1], N[i + 2]); col.push(c.r, c.g, c.b); }
      g.dispose();
    });
    var out = new T.BufferGeometry();
    out.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    out.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    out.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    return out;
  }
  function bx(w, h, d) { return new T.BoxGeometry(w, h, d); }

  /* ---------- vehicle models: the model's +z is its front ---------- */
  var TIRE = 0x1E2522, GLASS = 0x33424A, LAMP = 0xFFF3C4;
  var PALETTE = [0xE5533D, 0x3A86D6, 0xF2B134, 0x3DAA6D, 0x8E6BD8, 0xF07FA6, 0x2EB5B0, 0xF4F1EA, 0x56616B];
  // share: how often a type appears; turn: may it use the turn lanes
  var TYPES = {
    sedan:  { len: 2.7,  w: 1.42, share: 0.44, turn: true },
    suv:    { len: 2.85, w: 1.5,  share: 0.22, turn: true },
    pickup: { len: 3.15, w: 1.48, share: 0.12, turn: true },
    van:    { len: 3.0,  w: 1.5,  share: 0.08, turn: true },
    truck:  { len: 4.5,  w: 1.62, share: 0.08, turn: false, slow: 0.92 },
    bus:    { len: 6.0,  w: 1.86, share: 0.06, turn: false, slow: 0.9 }
  };
  var CAR_LEN = TYPES.sedan.len;
  var GEO = {}, MATS = {}, SHARED = null;
  function shared() {
    if (!SHARED) SHARED = {
      detail: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 }),
      brakeOn: new T.MeshStandardMaterial({ color: 0xff3b2f, emissive: 0xff2a1a, emissiveIntensity: 1 }),
      brakeOff: new T.MeshStandardMaterial({ color: 0x8A2A22, roughness: 0.6 }),
      blinkOn: new T.MeshStandardMaterial({ color: 0xFFB526, emissive: 0xFF9A00, emissiveIntensity: 1.2 }),
      blinkOff: new T.MeshStandardMaterial({ color: 0xB9812A, roughness: 0.6 }),
      cargo: new T.MeshStandardMaterial({ color: 0xF4F1EA, roughness: 0.6 }),
      busBody: new T.MeshStandardMaterial({ color: 0xF6F7F3, roughness: 0.5 })
    };
    return SHARED;
  }
  function wheels(w, zs) {                                 // a pair of wheels at each z in zs
    var parts = [], wheel = new T.CylinderGeometry(0.25, 0.25, 0.2, 12); wheel.rotateZ(Math.PI / 2);
    zs.forEach(function (z) { [-1, 1].forEach(function (k) { parts.push({ geo: wheel, x: k * (w / 2 - 0.04), y: 0.25, z: z, color: TIRE }); }); });
    return parts;
  }
  function geometry(type) {
    if (GEO[type]) return GEO[type];
    var t = TYPES[type], L = t.len, W = t.w, g = { bodyY: 0.14 }, parts, lampY = 0.5, hw = W / 2 - 0.3;
    if (type === "sedan") {
      g.body = roundedBlock(W, L, 0.6, 0.42);
      g.cabin = roundedBlock(1.16, 1.42, 0.44, 0.32); g.cabinPos = [0, 0.7, -0.12];
      parts = wheels(W, [L / 2 - 0.62, -L / 2 + 0.62]).concat([
        { geo: bx(0.84, 0.26, 0.04), y: 0.93, z: 0.61, color: GLASS }, { geo: bx(0.84, 0.24, 0.04), y: 0.93, z: -0.85, color: GLASS }]);
    } else if (type === "suv") {
      g.body = roundedBlock(W, L, 0.7, 0.42);
      g.cabin = roundedBlock(1.26, 1.72, 0.5, 0.32); g.cabinPos = [0, 0.8, -0.22]; lampY = 0.56;
      parts = wheels(W, [L / 2 - 0.64, -L / 2 + 0.64]).concat([
        { geo: bx(0.94, 0.3, 0.04), y: 1.06, z: 0.66, color: GLASS }, { geo: bx(0.94, 0.28, 0.04), y: 1.06, z: -1.1, color: GLASS }]);
    } else if (type === "pickup") {
      g.body = roundedBlock(W, L, 0.62, 0.4);
      g.cabin = roundedBlock(1.22, 1.12, 0.5, 0.3); g.cabinPos = [0, 0.72, 0.3];
      parts = wheels(W, [L / 2 - 0.66, -L / 2 + 0.66]).concat([
        { geo: bx(0.9, 0.3, 0.04), y: 0.98, z: 0.88, color: GLASS },
        { geo: bx(W - 0.34, 0.05, 1.3), y: 0.765, z: -0.82, color: 0x2A3330 }]);                 // the open bed
    } else if (type === "van") {
      g.body = roundedBlock(W, L, 1.02, 0.4);
      parts = wheels(W, [L / 2 - 0.66, -L / 2 + 0.66]).concat([
        { geo: bx(W - 0.46, 0.34, 0.04), y: 0.9, z: L / 2, color: GLASS },
        { geo: bx(0.04, 0.3, 1.5), x: W / 2 - 0.02, y: 0.9, z: 0.2, color: GLASS }, { geo: bx(0.04, 0.3, 1.5), x: -W / 2 + 0.02, y: 0.9, z: 0.2, color: GLASS }]);
    } else if (type === "truck") {
      g.body = roundedBlock(1.5, 1.2, 1.02, 0.3); g.bodyPos = [0, 0.14, L / 2 - 0.6];              // the cab
      g.cabin = roundedBlock(W, L - 1.3, 1.42, 0.16); g.cabinPos = [0, 0.26, -0.66]; g.cargo = true;
      parts = wheels(W, [L / 2 - 0.6, -L / 2 + 0.6, -L / 2 + 1.25]).concat([
        { geo: bx(1.14, 0.36, 0.04), y: 0.84, z: L / 2 + 0.005, color: GLASS },
        { geo: bx(1.3, 0.16, L - 0.4), y: 0.2, z: -0.1, color: 0x2A3330 }]);                        // the frame
      hw = 0.5;
    } else {                                              // a city bus
      g.body = roundedBlock(W, L, 1.3, 0.42); g.busBody = true; g.bodyY = 0.2;
      g.cabin = roundedBlock(W - 0.2, L - 0.3, 0.12, 0.38); g.cabinPos = [0, 1.5, 0]; g.roof = true;
      parts = wheels(W, [L / 2 - 1.1, -L / 2 + 1.3]).concat([
        { geo: bx(W + 0.03, 0.46, L - 0.7), y: 1.08, z: 0, color: GLASS },                          // the window band
        { geo: bx(W + 0.035, 0.16, L - 0.5), y: 0.52, z: 0, color: 0x0A6B4B },                      // the livery stripe
        { geo: bx(W - 0.3, 0.5, 0.04), y: 1.06, z: L / 2, color: GLASS }]);
      lampY = 0.46; hw = W / 2 - 0.34;
    }
    parts.push({ geo: bx(0.26, 0.12, 0.05), x: hw, y: lampY, z: L / 2 + 0.005, color: LAMP });
    parts.push({ geo: bx(0.26, 0.12, 0.05), x: -hw, y: lampY, z: L / 2 + 0.005, color: LAMP });
    g.details = mergeParts(parts);
    g.brake = mergeParts([{ geo: bx(0.26, 0.12, 0.05), x: hw, y: lampY, z: -L / 2 - 0.01 }, { geo: bx(0.26, 0.12, 0.05), x: -hw, y: lampY, z: -L / 2 - 0.01 }]);
    function blink(k) {                                    // k = +1 is the model's left side
      var x = k * (W / 2 - 0.1);
      return mergeParts([{ geo: bx(0.16, 0.13, 0.07), x: x, y: lampY, z: L / 2 }, { geo: bx(0.16, 0.13, 0.07), x: x, y: lampY, z: -L / 2 }]);
    }
    g.blinkL = blink(1); g.blinkR = blink(-1);
    GEO[type] = g;
    return g;
  }
  function paint(hex) {
    if (!MATS[hex]) {
      var top = new T.Color(hex).lerp(new T.Color(0xffffff), 0.5);
      if (hex === 0xF4F1EA) top = new T.Color(0xC9D6DD);
      MATS[hex] = {
        body: new T.MeshStandardMaterial({ color: hex, roughness: 0.5 }),
        cabin: new T.MeshStandardMaterial({ color: top, roughness: 0.32 })
      };
    }
    return MATS[hex];
  }
  // blink: "left" | "right" | undefined
  function makeVehicle(type, hex, blink) {
    var G = geometry(type), S = shared(), P = paint(hex), g = new T.Group();
    var body = new T.Mesh(G.body, G.busBody ? S.busBody : P.body);
    body.position.set(G.bodyPos ? G.bodyPos[0] : 0, G.bodyPos ? G.bodyPos[1] : G.bodyY, G.bodyPos ? G.bodyPos[2] : 0);
    body.castShadow = true; body.receiveShadow = true; g.add(body);
    if (G.cabin) {
      var cab = new T.Mesh(G.cabin, G.cargo ? S.cargo : G.roof ? S.busBody : P.cabin);
      cab.position.set(G.cabinPos[0], G.cabinPos[1], G.cabinPos[2]); cab.castShadow = true; g.add(cab);
    }
    g.add(new T.Mesh(G.details, S.detail));
    var br = new T.Mesh(G.brake, S.brakeOff); g.add(br);
    g.userData.brake = br;
    if (blink) { var bl = new T.Mesh(blink === "left" ? G.blinkL : G.blinkR, S.blinkOff); g.add(bl); g.userData.blink = bl; }
    return g;
  }
  function makeCar(hex) { return makeVehicle("sedan", hex); }
  function pickType(turning) {
    var r = Math.random(), names = Object.keys(TYPES), total = 0, k, acc = 0;
    for (k = 0; k < names.length; k++) if (!turning || TYPES[names[k]].turn) total += TYPES[names[k]].share;
    for (k = 0; k < names.length; k++) {
      if (turning && !TYPES[names[k]].turn) continue;
      acc += TYPES[names[k]].share / total;
      if (r <= acc) return names[k];
    }
    return "sedan";
  }

  /* ---------- paths, in an approach's local frame (s along travel, t to the right) ----------
     Lanes in: left turn t = 0, through t = 3, right turn t = 6. Lanes out: t = 3 and 6 on the far
     leg (through), the outer lane of the cross street (right turn), its inner lane (left turn). */
  var SPAWN = -80, OUT = 80;
  var STOP_S = -10.75, BOX_S = -9.9;           // front bumper waits at STOP_S (stop bar at s = -10.5); the box starts at BOX_S
  function line(s0, t0, s1, t1) { return { k: "L", s0: s0, t0: t0, s1: s1, t1: t1, len: Math.hypot(s1 - s0, t1 - t0) }; }
  function arc(cs, ct, r, a0, a1) { return { k: "A", cs: cs, ct: ct, r: r, a0: a0, a1: a1, len: Math.abs(a1 - a0) * r }; }
  function mkPath(segs, arcSpeed) {
    var total = 0, arcStart = 0, arcEnd = 0;
    segs.forEach(function (sg) { if (sg.k === "A") { arcStart = total; arcEnd = total + sg.len; } total += sg.len; });
    return { segs: segs, len: total, arcStart: arcStart, arcEnd: arcEnd, arcSpeed: arcSpeed };
  }
  var PATHS = {
    thru: mkPath([line(SPAWN, 3, OUT, 3)], 0),
    right: mkPath([line(SPAWN, 6, -10.2, 6), arc(-10.2, 10.2, 4.2, -Math.PI / 2, 0), line(-6, 10.2, -6, OUT)], 4.6),
    left: mkPath([line(SPAWN, 0, -8, 0), arc(-8, -11, 11, Math.PI / 2, 0), line(3, -11, 3, -OUT)], 6.5)
  };
  var STOP_D = STOP_S - SPAWN;                 // distance along the path where the front waits
  var ENTRY_D = BOX_S - SPAWN;                 // the front enters the box
  function exitD(c) { return (c.move === "thru" ? -BOX_S - SPAWN : c.path.arcEnd) + c.len; }   // the rear has left the box

  function evalPath(path, d) {
    var segs = path.segs;
    for (var i = 0; i < segs.length; i++) {
      var sg = segs[i];
      if (d <= sg.len || i === segs.length - 1) {
        var f = Math.max(0, Math.min(1, d / sg.len));
        if (sg.k === "L") {
          return { s: sg.s0 + (sg.s1 - sg.s0) * f, t: sg.t0 + (sg.t1 - sg.t0) * f, ds: (sg.s1 - sg.s0) / sg.len, dt: (sg.t1 - sg.t0) / sg.len };
        }
        var a = sg.a0 + (sg.a1 - sg.a0) * f, sgn = sg.a1 > sg.a0 ? 1 : -1;
        return { s: sg.cs + sg.r * Math.cos(a), t: sg.ct + sg.r * Math.sin(a), ds: -Math.sin(a) * sgn, dt: Math.cos(a) * sgn };
      }
      d -= sg.len;
    }
  }

  /* ---------- simulation ---------- */
  var V0 = 10, ACC = 4.5, DEC = 6, HEAD = 0.85, GAP = 1.5;
  function idm(v, gap, dv, v0, s0) {
    var sStar = s0 + Math.max(0, v * HEAD + v * dv / (2 * Math.sqrt(ACC * DEC)));
    return ACC * (1 - Math.pow(v / v0, 4) - Math.pow(sStar / Math.max(gap, 0.05), 2));
  }
  function expRand(mean, min) { return Math.max(min, -Math.log(1 - Math.random()) * mean); }

  function Sim(scene, World, Signal) {
    this.scene = scene; this.W = World; this.Sig = Signal;
    this.time = 0; this.lanes = [];
    var self = this;
    Object.keys(World.APP).forEach(function (a) {
      self.lanes.push({ a: a, kind: "left",  stage: World.stageOf(a, "left"), cars: [], next: 0, mean: 6.5, maxQ: 3, start: 1 });
      self.lanes.push({ a: a, kind: "thru",  stage: World.stageOf(a, "thru"), cars: [], next: 0, mean: 3.2, maxQ: 6, start: 3 });
      self.lanes.push({ a: a, kind: "right", stage: World.stageOf(a, "thru"), cars: [], next: 0, mean: 7.0, maxQ: 3, start: 1 });
    });
    this.enabled = false;
  }

  // Vehicles drive in from the edges and line up at the (red) stop bars.
  Sim.prototype.enable = function (instant) {
    if (this.enabled) return;
    this.enabled = true;
    var self = this;
    this.lanes.forEach(function (ln) {
      var back = STOP_D - 0.3;
      for (var k = 0; k < ln.start; k++) {
        var c = instant ? self.spawn(ln, back, 0) : self.spawn(ln, 36 - k * 14 - Math.random() * 4, V0 * 0.95);
        back -= c.len + 1.9;
      }
      ln.cars.sort(function (x, y) { return y.d - x.d; });
      ln.next = self.time + 2 + Math.random() * 3;
    });
  };
  Sim.prototype.disable = function () {
    if (!this.enabled) return;
    this.enabled = false;
    var self = this;
    this.lanes.forEach(function (ln) { ln.cars.forEach(function (c) { self.scene.remove(c.mesh); }); ln.cars = []; });
  };

  Sim.prototype.spawn = function (lane, d, v) {
    var turning = lane.kind !== "thru", type = pickType(turning), t = TYPES[type];
    var mesh = makeVehicle(type, PALETTE[Math.floor(Math.random() * PALETTE.length)], turning ? lane.kind : null);
    var car = { a: lane.a, lane: lane, move: lane.kind, path: PATHS[lane.kind], d: d, v: v, len: t.len, mesh: mesh,
      vmax: V0 * (t.slow || 1) * (0.94 + Math.random() * 0.1), goYellow: false, braking: false, blinkOn: false, ph: Math.random() };
    this.scene.add(mesh);
    lane.cars.push(car);
    this.place(car);
    return car;
  };

  Sim.prototype.place = function (car) {
    var p = evalPath(car.path, car.d), A = this.W.APP[car.a];
    var x = p.s * A.d[0] + p.t * A.r[0], z = p.s * A.d[1] + p.t * A.r[1];
    var dx = p.ds * A.d[0] + p.dt * A.r[0], dz = p.ds * A.d[1] + p.dt * A.r[1];
    // car.d is the front bumper; the model is centred, so step back half a length
    car.mesh.position.set(x - dx * car.len / 2, 0, z - dz * car.len / 2);
    car.mesh.rotation.y = Math.atan2(dx, dz);
  };

  Sim.prototype.signalFor = function (car) {
    var st = this.Sig.state;
    if (st.stage !== car.lane.stage || st.status === "allred") return "red";
    return st.status;                                  // 'green' or 'yellow'
  };

  // Don't enter while a vehicle from another stage is still clearing the box.
  Sim.prototype.boxBusy = function (car) {
    for (var i = 0; i < this.lanes.length; i++) {
      var ln = this.lanes[i]; if (ln.stage === car.lane.stage) continue;
      for (var j = 0; j < ln.cars.length; j++) {
        var c = ln.cars[j];
        if (c.d > ENTRY_D - 0.5 && c.d < exitD(c)) return true;
      }
    }
    return false;
  };

  Sim.prototype.step = function (dt) {
    this.time += dt;
    if (!this.enabled) return;
    var self = this, S = shared(), flash = this.time * 2.7;
    this.lanes.forEach(function (ln) {
      var cars = ln.cars;
      for (var i = 0; i < cars.length; i++) {
        var c = cars[i], v0 = c.vmax;
        // slow down for the turn
        if (c.path.arcSpeed) {
          var toArc = c.path.arcStart - c.d;
          if (c.d < c.path.arcEnd) v0 = Math.min(v0, c.path.arcSpeed + Math.max(0, toArc) * 0.45);
        }
        var acc = ACC * (1 - Math.pow(c.v / v0, 4));
        if (i > 0) { var L = cars[i - 1]; acc = Math.min(acc, idm(c.v, L.d - L.len - c.d, c.v - L.v, v0, GAP)); }
        // the stop bar, until the vehicle has crossed it
        if (c.d < STOP_D + 0.05) {
          var sig = self.signalFor(c), go = false, dist = STOP_D - c.d;
          if (sig === "green") { go = !self.boxBusy(c); c.goYellow = false; }
          else if (sig === "yellow") {
            if (!c.goYellow && c.v * c.v / (2 * 5) > dist - 0.4 && c.v > 2) c.goYellow = true;
            go = c.goYellow;
          } else c.goYellow = false;
          if (!go) acc = Math.min(acc, idm(c.v, dist + 0.25, c.v, v0, 0.25));
        }
        acc = Math.max(-DEC * 2.2, Math.min(ACC, acc));
        c.v = Math.max(0, c.v + acc * dt);
        c.d += c.v * dt;
        var braking = acc < -0.8 || c.v < 0.3;
        if (braking !== c.braking) { c.braking = braking; c.mesh.userData.brake.material = braking ? S.brakeOn : S.brakeOff; }
        var bl = c.mesh.userData.blink;
        if (bl) {                                          // turn signal from the approach until the turn is done
          var on = c.d > STOP_D - 34 && c.d < c.path.arcEnd + 1 && Math.floor(flash + c.ph) % 2 === 0;
          if (on !== c.blinkOn) { c.blinkOn = on; bl.material = on ? S.blinkOn : S.blinkOff; }
        }
        self.place(c);
      }
      // leave the map
      for (var k = cars.length - 1; k >= 0; k--) {
        if (cars[k].d >= cars[k].path.len) { self.scene.remove(cars[k].mesh); cars.splice(k, 1); }
      }
      // new arrivals
      if (self.time >= ln.next) {
        var queued = 0; cars.forEach(function (c) { if (c.d < STOP_D + 0.05) queued++; });
        var last = cars[cars.length - 1];
        if (queued < ln.maxQ && (!last || last.d > last.len + 3.4)) {
          self.spawn(ln, 0, V0 * 0.9);
          ln.next = self.time + expRand(ln.mean, 1.3);
        } else {
          ln.next = self.time + 0.5;
        }
      }
    });
  };

  /* ---------- people: they pop up where they stand, then only move in place ---------- */
  function clamp01(x) { return Math.max(0, Math.min(1, x)); }
  function back(x) { var c = 1.7; return x <= 0 ? 0 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  function Peds(scene, spots) {
    var cols = [0xE5533D, 0x3A86D6, 0xF2B134, 0x3DAA6D, 0x8E6BD8, 0x2EB5B0, 0x56616B, 0xF07FA6];
    var skin = [0x8D5A3B, 0xC68B5E, 0xE0B48A, 0x6B4630];
    var bodyGeo = new T.CylinderGeometry(0.26, 0.32, 0.9, 12), headGeo = new T.SphereGeometry(0.22, 14, 12);
    var armGeo = new T.CylinderGeometry(0.075, 0.065, 0.52, 8); armGeo.translate(0, -0.26, 0);   // pivots at the shoulder
    var self = this;
    this.people = []; this.time = 0;
    spots.slice().sort(function (p, q) { return Math.hypot(p.x, p.z) - Math.hypot(q.x, q.z); }).forEach(function (sp, k) {
      var shirt = new T.MeshStandardMaterial({ color: cols[k % cols.length], roughness: 0.7 });
      var g = new T.Group(), inner = new T.Group(), headG = new T.Group();
      g.position.set(sp.x, 0.16, sp.z); g.rotation.y = sp.rot || 0; g.add(inner);
      var b = new T.Mesh(bodyGeo, shirt); b.position.y = 0.45; b.castShadow = true; inner.add(b);
      var h = new T.Mesh(headGeo, new T.MeshStandardMaterial({ color: skin[k % skin.length], roughness: 0.7 }));
      h.castShadow = true; headG.add(h); headG.position.y = 1.12; inner.add(headG);
      var armL = new T.Mesh(armGeo, shirt), armR = new T.Mesh(armGeo, shirt);
      armL.position.set(-0.31, 0.84, 0); armR.position.set(0.31, 0.84, 0);
      armL.rotation.z = -0.1; armR.rotation.z = 0.1; armL.castShadow = armR.castShadow = true;
      inner.add(armL); inner.add(armR);
      g.visible = false; g.scale.setScalar(0.001); scene.add(g);
      self.people.push({ g: g, inner: inner, head: headG, armL: armL, armR: armR, pose: sp.pose, ph: Math.random() * 10, f: 0 });
    });
  }
  // The intro drives this: p = 0 hides everyone, p = 1 shows everyone; in between they pop up one by one.
  Peds.prototype.reveal = function (p) {
    var n = this.people.length;
    this.people.forEach(function (q, i) {
      var f = back(clamp01((p - (i / n) * 0.6) / 0.4));
      q.f = f; q.g.visible = f > 0.001; q.g.scale.setScalar(Math.max(0.001, f));
    });
  };
  // Small movements in place: breathing, a gentle sway, looking around, the odd gesture or wave.
  Peds.prototype.step = function (dt) {
    var t = (this.time += dt);
    this.people.forEach(function (q) {
      if (!q.g.visible) return;
      var u = t + q.ph;
      q.inner.position.y = 0.012 * Math.sin(u * 2.1);
      q.inner.rotation.z = 0.03 * Math.sin(u * 1.2);
      q.head.rotation.y = 0.5 * Math.sin(u * 0.45);
      var swing = 0.08 * Math.sin(u * 1.2);
      q.armL.rotation.x = swing; q.armR.rotation.x = -swing;
      if (q.pose === "talk") {
        var gst = Math.max(0, Math.sin(u * 1.7));
        q.armR.rotation.x = -0.35 - 0.6 * gst;
        q.armR.rotation.z = 0.1 + 0.15 * gst;
      } else if (q.pose === "wave") {
        var w = (u % 9) < 2.6 ? Math.min(1, Math.min(u % 9, 2.6 - (u % 9)) * 3) : 0;   // wave for a moment, rest a while
        q.armR.rotation.z = 0.1 + w * (2.5 + 0.35 * Math.sin(u * 9));
        q.armR.rotation.x = -swing * (1 - w);
      }
    });
  };

  return { Sim: Sim, Peds: Peds, makeCar: makeCar, makeVehicle: makeVehicle, roundedBlock: roundedBlock, mergeParts: mergeParts, CAR_LEN: CAR_LEN };
})();
