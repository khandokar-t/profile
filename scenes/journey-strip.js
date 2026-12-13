/* The journey strip under the tour: one long landscape that slides past as you move between
   stops. A cycle rickshaw carries you through the Dhaka years, a plane crosses the ocean, and
   the yellow tour bus drives the Michigan years. Three layers move at different speeds. */
window.Strip = (function () {
  "use strict";
  var H = 92, STEP = 300, OCEAN = 620, START = 180, ANCHOR = 0.38, V0 = 1200;
  var host, layers = [], rider, sprites = {}, posts = [], X = [], W = 0, OC0 = 0, OC1 = 0;
  var busX = 0, cam = 0, facing = 1, anim = null, raf = null, built = false;

  function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function off(f) { return ANCHOR * V0 * (1 - f); }                 // where world x = 0 sits in a slower layer

  /* ---------- little drawings, all standing on a ground line at y ---------- */
  function palm(x, y, s, c) {
    var h = 20 * s, t = "", a;
    for (a = -70; a <= 70; a += 35) t += '<path d="M' + x + " " + (y - h) + "q" + (Math.sin(a * Math.PI / 180) * 7 * s).toFixed(1) + " " + (-4 * s).toFixed(1) + " " + (Math.sin(a * Math.PI / 180) * 12 * s).toFixed(1) + " " + (3 * s).toFixed(1) + '"/>';
    return '<g fill="none" stroke="' + c + '" stroke-width="' + (1.8 * s).toFixed(1) + '" stroke-linecap="round"><path d="M' + x + " " + y + "q" + (2 * s) + " " + (-h / 2) + " 0 " + (-h) + '"/>' + t + "</g>";
  }
  function hut(x, y, w, c, roof) { return '<rect x="' + x + '" y="' + (y - 9) + '" width="' + w + '" height="9" fill="' + c + '"/><path d="M' + (x - 2) + " " + (y - 9) + "l" + (w / 2 + 2) + " -7l" + (w / 2 + 2) + ' 7z" fill="' + roof + '"/>'; }
  function block(x, y, w, h, c, win) {
    var t = '<rect x="' + x + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>', r, q;
    for (r = y - h + 4; r < y - 5; r += 7) for (q = x + 3; q < x + w - 4; q += 6) t += '<rect x="' + q + '" y="' + r + '" width="3" height="3.5" fill="' + win + '"/>';
    return t;
  }
  function mosque(x, y, c) {
    return '<g fill="' + c + '"><rect x="' + x + '" y="' + (y - 12) + '" width="34" height="12"/><path d="M' + (x + 6) + " " + (y - 12) + 'a11 11 0 0 1 22 0z"/><rect x="' + (x + 16) + '" y="' + (y - 27) + '" width="2" height="5"/>' +
      '<rect x="' + (x - 7) + '" y="' + (y - 30) + '" width="4" height="30"/><rect x="' + (x + 37) + '" y="' + (y - 30) + '" width="4" height="30"/><path d="M' + (x - 8) + " " + (y - 30) + "l3 -6l3 6zM" + (x + 36) + " " + (y - 30) + 'l3 -6l3 6z"/></g>';
  }
  function tree(x, y, s, c) { return '<rect x="' + (x - 1) + '" y="' + (y - 8 * s) + '" width="2" height="' + (8 * s) + '" fill="#8C7A66"/><circle cx="' + x + '" cy="' + (y - 13 * s) + '" r="' + (7.5 * s) + '" fill="' + c + '"/>'; }
  function pine(x, y, s, c) { return '<path d="M' + x + " " + (y - 26 * s) + "l" + (7 * s) + " " + (14 * s) + "h" + (-3 * s) + "l" + (6 * s) + " " + (12 * s) + "h" + (-20 * s) + "l" + (6 * s) + " " + (-12 * s) + "h" + (-3 * s) + 'z" fill="' + c + '"/>'; }
  function tower(x, y, c) { return '<g fill="' + c + '"><ellipse cx="' + x + '" cy="' + (y - 34) + '" rx="13" ry="8"/><rect x="' + (x - 2) + '" y="' + (y - 28) + '" width="4" height="28"/><path d="M' + (x - 11) + " " + y + "l8 -26h2l-7 26zM" + (x + 11) + " " + y + 'l-8 -26h-2l7 26z"/></g>'; }
  function boat(x, y, c) { return '<g fill="' + c + '"><path d="M' + x + " " + y + 'h46l-5 7h-36z"/><rect x="' + (x + 8) + '" y="' + (y - 7) + '" width="28" height="7"/><rect x="' + (x + 13) + '" y="' + (y - 12) + '" width="16" height="5"/></g>'; }
  function cloud(x, y, s) { return '<g fill="#fff" opacity=".9"><ellipse cx="' + x + '" cy="' + y + '" rx="' + (16 * s) + '" ry="' + (6 * s) + '"/><ellipse cx="' + (x - 7 * s) + '" cy="' + (y - 4 * s) + '" rx="' + (8 * s) + '" ry="' + (5.5 * s) + '"/><ellipse cx="' + (x + 6 * s) + '" cy="' + (y - 5 * s) + '" rx="' + (9 * s) + '" ry="' + (6 * s) + '"/></g>'; }

  /* ---------- the three layers ---------- */
  function farLayer() {
    var f = 0.35, o = off(f), w = W * f + o + 1960, t = "", r = rnd(7), x, bd1 = OC0 * f + o, mi0 = OC1 * f + o;
    t += '<path d="M0 74';
    for (x = 0; x <= w; x += 60) t += "Q" + (x + 30) + " " + (60 + r() * 9).toFixed(1) + " " + (x + 60) + " 74";
    t += "V92H0z\" fill=\"#f0dbb1\"/>";
    for (x = 20; x < bd1 - 30; x += 22 + r() * 30) t += block(Math.round(x), 74, 9 + Math.round(r() * 9), 10 + Math.round(r() * 20), "#dfc591", "#e7d2a1");
    t += '<rect x="' + bd1 + '" y="60" width="' + (mi0 - bd1) + '" height="32" fill="#9ac0a9"/>';
    for (x = mi0 + 20; x < w; x += 16 + r() * 22) t += pine(Math.round(x), 74, 0.7 + r() * 0.5, "#c3c795");
    t += cloud(bd1 + 60, 26, 1.1) + cloud(mi0 - 70, 36, 0.8) + cloud(120, 22, 0.9) + cloud(mi0 + 260, 24, 1) + cloud(bd1 - 200, 30, 0.7) + cloud(mi0 + 560, 30, 0.8);
    return { f: f, w: w, svg: t };
  }
  function midLayer() {
    var f = 0.65, o = off(f), w = W * f + o + 1960, t = "", r = rnd(23), x, bd1 = OC0 * f + o, mi0 = OC1 * f + o, G = "#7c9a62", G2 = "#5c8550";
    function at(wx) { return wx * f + o; }
    t += '<rect x="0" y="74" width="' + w + '" height="18" fill="#afbd76"/>';
    // Bangladesh: palms, tin-roof houses, apartment blocks, a mosque, a brick campus and the river
    for (x = 10; x < bd1 - 40; x += 34 + r() * 44) {
      var k = r();
      if (k < 0.3) t += palm(Math.round(x), 74, 0.9 + r() * 0.5, G2);
      else if (k < 0.62) t += hut(Math.round(x), 74, 14 + Math.round(r() * 8), "#a6b570", r() < 0.5 ? "#C98F6A" : "#9FB0A6");
      else t += block(Math.round(x), 74, 14 + Math.round(r() * 10), 16 + Math.round(r() * 22), G, "#d1b089");
    }
    t += mosque(at(160) - 60, 74, "#AFC0B4");
    t += block(at(480) - 30, 74, 66, 26, "#C98A72", "#F1DDD3") + '<rect x="' + (at(480) - 34) + '" y="46" width="74" height="4" fill="#B5745C"/>';
    t += '<rect x="' + (at(1010)) + '" y="72" width="' + (at(1480) - at(1010)) + '" height="20" fill="#BDDCE9"/>' + boat(at(1120), 78, "#527f4a") + boat(at(1330), 82, "#35724c");
    t += block(at(1680) - 12, 74, 26, 44, "#a28f72", "#E3ECEF") + '<rect x="' + (at(1680) - 1) + '" y="18" width="2" height="12" fill="#a28f72"/>';
    // the ocean, with a ship
    t += '<rect x="' + bd1 + '" y="66" width="' + (mi0 - bd1) + '" height="26" fill="#BFDCEA"/>';
    t += '<g fill="#8FA7B4"><path d="M' + (bd1 + 150) + ' 68h60l-8 8h-44z"/><rect x="' + (bd1 + 172) + '" y="58" width="22" height="10"/><rect x="' + (bd1 + 180) + '" y="50" width="5" height="8"/></g>';
    // Michigan: trees, pines, a water tower, a campus hall, a barn and downtown Kalamazoo
    for (x = mi0 + 14; x < w - 10; x += 26 + r() * 40) t += r() < 0.45 ? pine(Math.round(x), 74, 0.8 + r() * 0.5, "#44734a") : tree(Math.round(x), 74, 0.9 + r() * 0.5, "#59814a");
    t += block(at(2900) - 40, 74, 84, 30, "#B99B7C", "#F1E6D6") + '<path d="M' + (at(2900) - 44) + " 44h92l-46 -12z\" fill=\"#8A6A4C\"/>" + '<rect x="' + (at(2900) + 1) + '" y="20" width="1.5" height="13" fill="#6B4A2B"/><path d="M' + (at(2900) + 2.5) + ' 20h12l-3 3.5l3 3.5h-12z" fill="#F2B134"/>';
    t += tower(at(3230), 74, "#A5B6BC");
    t += '<g><rect x="' + (at(3560) - 14) + '" y="56" width="30" height="18" fill="#B8574A"/><path d="M' + (at(3560) - 16) + " 56l16 -9l16 9z\" fill=\"#8F4238\"/><rect x=\"" + (at(3560) + 20) + '" y="46" width="9" height="28" rx="4" fill="#C9CFCB"/></g>';
    [[-46, 34], [-24, 52], [0, 40], [22, 60], [48, 36], [70, 26]].forEach(function (b) { t += block(at(4100) + b[0], 74, 20, b[1], "#bf9575", "#E1EAEE"); });
    return { f: f, w: w, svg: t };
  }
  function prop(i, x) {                                   // a small landmark beside each stop
    var y = 78, t = "";
    switch (i) {
      case 0: t = '<rect x="' + (x + 22) + '" y="' + (y - 34) + '" width="1.6" height="34" fill="#55616B"/><rect x="' + (x + 23.6) + '" y="' + (y - 34) + '" width="18" height="11" fill="#0A6B4B"/><circle cx="' + (x + 31.6) + '" cy="' + (y - 28.5) + '" r="3.4" fill="#D63A2F"/>'; break;
      case 1: t = '<g fill="none" stroke="#B5745C" stroke-width="2" stroke-linejoin="round"><path d="M' + (x + 20) + " " + y + "l8 -12l8 12l8 -12l8 12l8 -12l8 12M" + (x + 28) + " " + (y - 12) + 'h32"/></g>'; break;
      case 2: t = '<path d="M' + (x + 30) + " " + (y - 30) + 'l11 19h-22z" fill="#F6C324" stroke="#17201C" stroke-width="1.6" stroke-linejoin="round"/><rect x="' + (x + 29.2) + '" y="' + (y - 24) + '" width="1.6" height="7" fill="#17201C"/><circle cx="' + (x + 30) + '" cy="' + (y - 14.5) + '" r="1.1" fill="#17201C"/><rect x="' + (x + 29.2) + '" y="' + (y - 11) + '" width="1.6" height="11" fill="#55616B"/>'; break;
      case 3: t = '<path d="M' + (x + 18) + " " + y + 'c8 -16 36 -16 44 0" fill="none" stroke="#965033" stroke-width="2.5"/><path d="M' + (x + 16) + " " + (y - 1) + 'h48" stroke="#965033" stroke-width="2.5"/>'; break;
      case 4: t = '<path d="M' + (x + 20) + " " + (y - 4) + 'h30M' + (x + 24) + " " + (y - 4) + "v6M" + (x + 46) + " " + (y - 4) + 'v6" stroke="#6B4A2B" stroke-width="2.5" fill="none"/>' + '<g transform="translate(' + (x + 52) + " " + (y - 10) + ') scale(.5)">' + boat(0, 0, "#1a6254") + "</g>"; break;
      case 5: t = '<rect x="' + (x + 24) + '" y="' + (y - 22) + '" width="22" height="14" rx="2" fill="#2E3B42"/><rect x="' + (x + 26) + '" y="' + (y - 20) + '" width="18" height="10" fill="#CFE4EE"/><path d="M' + (x + 20) + " " + (y - 7) + 'h30l-3 3h-24z" fill="#55616B"/><path d="M' + (x + 30) + " " + (y - 17) + "l-3 2l3 2M" + (x + 40) + " " + (y - 17) + 'l3 2l-3 2" stroke="#965033" stroke-width="1.5" fill="none"/>'; break;
      case 6: t = '<rect x="' + (x + 20) + '" y="' + (y - 30) + '" width="34" height="20" rx="2" fill="#245A47" stroke="#8C6A4C" stroke-width="2.5"/><path d="M' + (x + 26) + " " + (y - 23) + "h16M" + (x + 26) + " " + (y - 18) + 'h22" stroke="#fff" stroke-width="1.5"/><path d="M' + (x + 28) + " " + (y - 9) + "l-4 9M" + (x + 46) + " " + (y - 9) + 'l4 9" stroke="#8C6A4C" stroke-width="2"/>'; break;
      case 7: t = '<rect x="' + (x + 22) + '" y="' + (y - 36) + '" width="1.6" height="36" fill="#6B4A2B"/><path d="M' + (x + 23.6) + " " + (y - 36) + 'h22l-5 7l5 7h-22z" fill="#532E1F"/><text x="' + (x + 32) + '" y="' + (y - 25.5) + '" font-family="Cambria, Georgia, serif" font-weight="900" font-size="10" fill="#F2B134" text-anchor="middle">W</text>'; break;
      case 8: t = [0, 12, 24].map(function (d) { return '<path d="M' + (x + 20 + d) + " " + y + 'l4 -11l4 11z" fill="#EE6A1F"/>'; }).join("") + '<rect x="' + (x + 58) + '" y="' + (y - 22) + '" width="26" height="16" rx="2" fill="#1B221F"/><path d="M' + (x + 78) + " " + (y - 10) + "l-6 -4l6 -4M" + (x + 71) + " " + (y - 10) + 'l-6 -4l6 -4" stroke="#F2A900" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="' + (x + 70) + '" y="' + (y - 6) + '" width="2" height="6" fill="#55616B"/>'; break;
      case 9: t = '<rect x="' + (x + 29.2) + '" y="' + (y - 12) + '" width="1.6" height="12" fill="#55616B"/><circle cx="' + (x + 30) + '" cy="' + (y - 22) + '" r="10" fill="#1a6254"/><text x="' + (x + 30) + '" y="' + (y - 18.8) + '" font-family="Cambria, Georgia, serif" font-weight="900" font-size="8.5" fill="#fff" text-anchor="middle">ITE</text>'; break;
      case 10: t = '<rect x="' + (x + 29.2) + '" y="' + (y - 10) + '" width="1.6" height="10" fill="#55616B"/><path d="M' + (x + 30) + " " + (y - 34) + 'l12 12l-12 12l-12 -12z" fill="#F6C324" stroke="#17201C" stroke-width="1.6" stroke-linejoin="round"/><circle cx="' + (x + 30) + '" cy="' + (y - 22) + '" r="4.5" fill="none" stroke="#17201C" stroke-width="1.8" stroke-dasharray="6 3.4"/>'; break;
      case 11: t = '<rect x="' + (x + 46) + '" y="' + (y - 30) + '" width="1.6" height="30" fill="#55616B"/><rect x="' + (x + 40) + '" y="' + (y - 40) + '" width="14" height="13" rx="2" fill="#1B221F"/><circle cx="' + (x + 47) + '" cy="' + (y - 36) + '" r="1.8" fill="#F3F5F0"/><path d="M' + (x + 47) + " " + (y - 34) + 'v4l-2 3M' + (x + 47) + " " + (y - 30) + 'l2 3" stroke="#F3F5F0" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
        [0, 5, 10, 15, 20, 25].map(function (d) { return '<rect x="' + (x + 14 + d) + '" y="' + y + '" width="3" height="10" fill="#fff"/>'; }).join(""); break;
      case 12: t = '<rect x="' + (x + 29.2) + '" y="' + (y - 14) + '" width="1.6" height="14" fill="#55616B"/><path d="M' + (x + 20) + " " + (y - 14) + 'v-7a7 7 0 0 1 7 -7h13v14z" fill="#1a6254"/><path d="M' + (x + 40) + " " + (y - 26) + 'h5v4h-5" fill="#D63A2F"/>'; break;
    }
    return t;
  }
  function nearLayer(stops) {
    var t = "", x, r = rnd(41);
    t += '<rect x="0" y="72" width="' + OC0 + '" height="20" fill="#9fb574"/><rect x="' + OC1 + '" y="72" width="' + (W - OC1) + '" height="20" fill="#9fbb7b"/>';
    t += '<rect x="' + OC0 + '" y="70" width="' + (OC1 - OC0) + '" height="22" fill="#68b1ab"/>';
    for (x = OC0 + 20; x < OC1 - 30; x += 46) t += '<path d="M' + x + " " + Math.round(78 + r() * 8) + 'q6 -4 12 0t12 0" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/>';
    t += '<path d="M' + (OC0 - 26) + " 72q18 0 26 20h-26zM" + (OC1 + 26) + ' 72q-18 0 -26 20h26z" fill="#EFE6C8"/>';
    // the road, with a runway at each coast
    t += '<rect x="0" y="78" width="' + (OC0 - 30) + '" height="10" fill="#716b5f"/><rect x="' + (OC1 + 30) + '" y="78" width="' + (W - OC1 - 30) + '" height="10" fill="#716b5f"/>';
    t += '<path d="M8 83H' + (OC0 - 150) + "M" + (OC1 + 150) + " 83H" + (W - 8) + '" stroke="#fff" stroke-width="1.4" stroke-dasharray="9 8"/>';
    t += '<path d="M' + (OC0 - 140) + " 83H" + (OC0 - 36) + "M" + (OC1 + 36) + " 83H" + (OC1 + 140) + '" stroke="#fff" stroke-width="3" stroke-dasharray="14 7"/>';
    [OC0 - 96, OC1 + 96].forEach(function (c) { t += '<rect x="' + (c - 3) + '" y="50" width="6" height="28" fill="#8A958F"/><rect x="' + (c - 9) + '" y="42" width="18" height="9" rx="2" fill="#2E3B42"/><rect x="' + (c - 7) + '" y="44" width="14" height="4" fill="#CFE4EE"/>'; });
    stops.forEach(function (s, i) {
      t += prop([0,1,2,3,4,5,6,7,6,8,9,11,10,11,12][i], X[i]);
      t += '<a href="#'+s.slug+'" tabindex="-1" class="post" data-i="'+i+'" transform="translate('+X[i]+' 0)">'+
        '<title>'+s.title+'</title><rect x="-1.6" y="32" width="3.2" height="45" rx="1.6" fill="#735b41"/>'+
        '<rect x="-59" y="5.8" width="118" height="32" rx="6.5" fill="#10261a38"/>'+
        '<rect class="plate" x="-59" y="4" width="118" height="32" rx="6.5"/>'+
        '<text class="dateText" y="16.3">'+s.year+'</text><text y="30.5">'+s.nav+'</text></a>';
    });
    return { f: 1, w: W, svg: t };
  }

  var RIDERS = {
    rick: '<circle cx="44" cy="72" r="9" fill="none" stroke="#17201C" stroke-width="2.2"/><circle cx="78" cy="73" r="8" fill="none" stroke="#17201C" stroke-width="2.2"/><circle cx="44" cy="72" r="1.6" fill="#17201C"/><circle cx="78" cy="73" r="1.6" fill="#17201C"/>' +
      '<path d="M44 72L60 62L78 73M60 62L67 51M64 51h7" stroke="#17201C" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M30 67h25v-11h-23z" fill="#14594b"/><path d="M27 57c0-15 15-21 30-17l-4 17z" fill="#bc4b2f"/><path d="M30 45c6-5.5 15-6.5 23-4" stroke="#F7D154" stroke-width="2" fill="none"/>' +
      '<circle cx="65" cy="42" r="4.4" fill="#8D5A3B"/><path d="M64 47.5l-3 12 8 7" stroke="#217468" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M63 50l6 3" stroke="#217468" stroke-width="3" stroke-linecap="round"/>',
    plane: '<path d="M26 58c0-5 8-7 20-7h34c8 0 14 3 14 7s-6 6-14 6H40c-8 0-14-2-14-6z" fill="#fff" stroke="#17201C" stroke-width="2"/><path d="M31 52.5l-9-15h9l12 13.5z" fill="#0A6B4B" stroke="#17201C" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M54 60l-11 15h9l19-15z" fill="#DDE5E0" stroke="#17201C" stroke-width="2" stroke-linejoin="round"/><path d="M84 55.5h6" stroke="#217468" stroke-width="3" stroke-linecap="round"/><path d="M48 56h28" stroke="#217468" stroke-width="2.5" stroke-dasharray="3 3"/>',
    bus: '<rect x="30" y="52" width="60" height="24" rx="7" fill="#F2B134" stroke="#17201C" stroke-width="1.5"/><rect x="36" y="56" width="38" height="9" rx="2" fill="#2E3B42"/><rect x="77" y="56" width="8" height="11" rx="2" fill="#2E3B42"/>' +
      '<circle cx="44" cy="77" r="5.5" fill="#17201C"/><circle cx="76" cy="77" r="5.5" fill="#17201C"/><circle cx="44" cy="77" r="2" fill="#9AA39D"/><circle cx="76" cy="77" r="2" fill="#9AA39D"/>'
  };

  function scale() { return (host.getBoundingClientRect().height || H) / H; }
  function place() {
    var k = scale(), view = host.getBoundingClientRect().width / k;
    cam = Math.max(0, Math.min(W - view, busX - ANCHOR * view));
    if (W < view) cam = (W - view) / 2;
    layers.forEach(function (L) { L.el.style.transform = "translate3d(" + (-cam * L.f * k).toFixed(1) + "px,0,0)"; });
    // which vehicle, and how high the plane is over the ocean
    var u = (busX - OC0) / (OC1 - OC0), air = Math.max(0, Math.min(1, Math.min(busX - OC0 + 20, OC1 + 20 - busX) / 40));
    var alt = u > 0 && u < 1 ? Math.sin(Math.PI * u) * 34 + 6 * air : 0, pitch = u > 0 && u < 1 ? -Math.cos(Math.PI * u) * 13 * facing : 0;
    sprites.rick.style.opacity = busX < (OC0 + OC1) / 2 ? 1 - air : 0;
    sprites.bus.style.opacity = busX >= (OC0 + OC1) / 2 ? 1 - air : 0;
    sprites.plane.style.opacity = air;
    rider.style.transform = "translate3d(" + ((busX - cam - 60) * k).toFixed(1) + "px," + (-alt * k).toFixed(1) + "px,0) scale(" + k + ")";
    rider.firstChild.style.transform = "scaleX(" + facing + ") rotate(" + pitch.toFixed(1) + "deg)";
  }
  function frame(t) {
    raf = null;
    if (!anim) return;
    if (anim.t0 === null) anim.t0 = t;
    var p = Math.min(1, (t - anim.t0) / anim.dur), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    busX = anim.from + (anim.to - anim.from) * e;
    place();
    if (p < 1) raf = requestAnimationFrame(frame); else anim = null;
  }

  function build(el, stops) {
    host = el;
    var x = START;
    stops.forEach(function (s, i) { if (i) x += STEP + (s.gap ? OCEAN : 0); X.push(x); if (s.gap) { OC0 = X[i - 1] + STEP / 2; OC1 = x - STEP / 2; } });
    W = x + 260;
    if (!OC1) { OC0 = W + 500; OC1 = W + 900; }             // no ocean on this trip
    [farLayer(), midLayer(), nearLayer(stops)].forEach(function (L) {
      var d = document.createElement("div");
      d.className = "layer";
      d.innerHTML = '<svg viewBox="0 0 ' + Math.ceil(L.w) + " " + H + '" preserveAspectRatio="xMinYMin meet" style="width:auto">' + L.svg + "</svg>";
      host.appendChild(d); layers.push({ el: d, f: L.f });
    });
    rider = document.createElement("div");
    rider.className = "rider"; rider.style.transformOrigin = "0 0";
    rider.innerHTML = '<div style="position:absolute;inset:0;transform-origin:60px 70px">' + Object.keys(RIDERS).map(function (n) {
      return '<svg viewBox="0 0 120 92" data-r="' + n + '">' + RIDERS[n] + "</svg>";
    }).join("") + "</div>";
    host.appendChild(rider);
    Array.prototype.forEach.call(rider.querySelectorAll("svg"), function (s) { sprites[s.getAttribute("data-r")] = s; });
    posts = Array.prototype.slice.call(host.querySelectorAll(".post"));
    busX = X[0]; built = true;
    place();new ResizeObserver(place).observe(host);
  }

  // move to stop i; seen marks the visited posts; instant skips the drive (first paint and resizes)
  function go(i, seen, instant) {
    if (!built) return;
    posts.forEach(function (p, n) { p.classList.toggle("on", n === i); p.classList.toggle("seen", !!(seen && seen[n]) && n !== i); });
    var to = X[i], reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (instant || reduce || Math.abs(to - busX) < 1) {
      if (!anim || instant || reduce) { anim = null; busX = to; place(); } else { anim.to = to; }
      return;
    }
    facing = to > busX ? 1 : -1;
    anim = { from: busX, to: to, t0: null, dur: Math.max(910, Math.min(2550, 480 + Math.abs(to - busX) * 1.65)) };
    if (!raf) raf = requestAnimationFrame(frame);
  }

  return { build: build, go: go };
})();
