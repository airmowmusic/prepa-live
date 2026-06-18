/*
 * AIRMOW Prépa Live - illustrations matos.
 * Set de visuels SVG dessinés maison, inspirés du vrai look de chaque appareil
 * (Push 2, Xone K2, Keystation 49, APC 40, Babyface Pro FS, CalDigit TS4...),
 * unifiés dans une seule DA : corps sombres, traits clairs, LED couleurs raccord
 * avec la palette de l'app. 100% inline, aucun appel réseau (marche hors-ligne).
 * Exposé en global : window.AIRMOW_ART = { artKey: "<svg...>" }.
 */
(function () {
  const C = {
    body: "#16181c",
    body2: "#0e1013",
    alu: "#262930",
    edge: "#3a3d44",
    metal: "#aeb2ba",
    light: "#cdd0d6",
    mute: "#6b6f78",
    screen: "#0a0b0d",
    dark: "#20242b",
    grid: "#2c3038",
    green: "#64d28a",
    blue: "#74a7ff",
    amber: "#f0b45b",
    coral: "#ee765f",
    teal: "#54c6c6",
  };

  function rect(x, y, w, h, o) {
    o = o || {};
    const rx = o.rx != null ? ` rx="${o.rx}"` : "";
    const stroke = o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 1.5}"` : "";
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}"${rx} fill="${o.fill || "none"}"${stroke}/>`;
  }
  function circ(cx, cy, r, o) {
    o = o || {};
    const stroke = o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 1.5}"` : "";
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${o.fill || "none"}"${stroke}/>`;
  }
  function line(x1, y1, x2, y2, o) {
    o = o || {};
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.stroke || C.mute}" stroke-width="${o.sw || 2}" stroke-linecap="${o.cap || "round"}"/>`;
  }
  function path(d, o) {
    o = o || {};
    const stroke = o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 2}" stroke-linecap="round" stroke-linejoin="round"` : "";
    return `<path d="${d}" fill="${o.fill || "none"}"${stroke}/>`;
  }
  function svg(inner) {
    return `<svg viewBox="0 0 200 150" fill="none" xmlns="http://www.w3.org/2000/svg" class="art-svg" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${inner}</svg>`;
  }

  // --- Ableton Push 2 : bande écran, encodeurs, grille 8x8 de pads RGB, touch strip ---
  function push() {
    let s = rect(16, 12, 168, 126, { rx: 14, fill: C.body, stroke: C.edge });
    for (let i = 0; i < 8; i++) s += circ(42 + i * 16.6, 26, 3.2, { fill: C.body2, stroke: C.mute, sw: 1.1 });
    s += rect(38, 33, 124, 11, { rx: 2.5, fill: C.screen });
    const seg = [C.green, C.blue, C.amber, C.coral];
    for (let i = 0; i < 4; i++) s += rect(46 + i * 29, 37, 18, 3, { rx: 1.5, fill: seg[i] });
    s += rect(24, 52, 7, 74, { rx: 3.5, fill: C.body2 });
    s += rect(24, 52, 7, 18, { rx: 3.5, fill: C.green });
    const px0 = 40, py0 = 52, cw = 16.1, ch = 9.2;
    const litPads = { "0,7": C.green, "3,2": C.blue, "5,5": C.amber, "6,1": C.coral, "2,4": C.teal, "7,7": C.green, "1,1": C.amber, "4,6": C.coral };
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 8; c++) {
        const col = litPads[c + "," + r] || C.dark;
        s += rect(px0 + c * cw, py0 + r * ch, 12.6, 7.2, { rx: 2, fill: col, stroke: C.grid, sw: 0.7 });
      }
    return svg(s);
  }

  // --- Allen & Heath Xone K2 (x2) : encodeurs, pots à ring couleur, boutons tri-couleur, faders ---
  function k2(ox) {
    const w = 80;
    let s = rect(ox, 10, w, 130, { rx: 10, fill: C.body, stroke: C.edge });
    [22, 40, 58].forEach((dx) => {
      s += circ(ox + dx, 28, 6, { fill: C.body2, stroke: C.metal, sw: 1.4 });
      s += line(ox + dx, 28, ox + dx, 23.5, { stroke: C.light, sw: 1.3 });
    });
    const cols = [16, 32, 48, 64], rows = [50, 70, 90];
    const ring = [C.blue, C.green, C.amber, C.teal];
    rows.forEach((ry, ri) =>
      cols.forEach((cx, ci) => {
        s += circ(ox + cx, ry, 5.2, { fill: C.body2, stroke: ring[(ri + ci) % 4], sw: 1.7 });
        s += line(ox + cx, ry, ox + cx + 3, ry - 3, { stroke: C.light, sw: 1.1 });
      })
    );
    const btn = [C.coral, C.amber, C.green, C.blue];
    cols.forEach((cx, ci) => (s += rect(ox + cx - 5, 101, 10, 7, { rx: 2, fill: btn[ci] })));
    const capY = [121, 115, 124, 118];
    cols.forEach((cx, ci) => {
      s += rect(ox + cx - 1.4, 114, 2.8, 22, { rx: 1.4, fill: C.body2 });
      s += rect(ox + cx - 5.5, capY[ci], 11, 5.5, { rx: 1.5, fill: C.light });
    });
    return s;
  }
  function xone() {
    return svg(k2(12) + k2(108));
  }

  // --- M-Audio Keystation 49 : panneau de contrôle gauche (molettes), clavier 49 touches ---
  function keyboard() {
    let s = rect(12, 44, 176, 74, { rx: 8, fill: C.body, stroke: C.edge });
    s += rect(20, 52, 44, 58, { rx: 4, fill: C.body2 });
    s += rect(27, 58, 9, 30, { rx: 4.5, fill: C.alu, stroke: C.mute, sw: 1 });
    s += rect(41, 58, 9, 30, { rx: 4.5, fill: C.alu, stroke: C.mute, sw: 1 });
    s += rect(27, 94, 30, 9, { rx: 2, fill: C.screen });
    s += rect(54, 58, 6, 6, { rx: 1.5, fill: C.green });
    const kx0 = 70, kx1 = 184, nW = 21, wkw = (kx1 - kx0) / nW;
    for (let i = 0; i < nW; i++) s += rect(kx0 + i * wkw, 52, wkw - 0.8, 60, { rx: 1.5, fill: C.light, stroke: C.mute, sw: 0.5 });
    const blacks = [1, 1, 0, 1, 1, 1, 0];
    for (let i = 0; i < nW - 1; i++) {
      if (blacks[i % 7]) s += rect(kx0 + (i + 1) * wkw - wkw * 0.32, 52, wkw * 0.62, 38, { rx: 1.2, fill: "#0c0d0f" });
    }
    return svg(s);
  }

  // --- Akai APC 40 : rangée de knobs, matrice clip 8x5 colorée, faders ---
  function apc() {
    let s = rect(14, 12, 172, 126, { rx: 10, fill: C.body, stroke: C.edge });
    for (let i = 0; i < 8; i++) s += circ(40 + i * 17.1, 27, 5, { fill: C.body2, stroke: C.mute, sw: 1.3 });
    const mx0 = 40, my0 = 46, cw = 15.2, ch = 9.8;
    const pal = [C.green, C.amber, C.coral, C.blue, C.teal];
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 8; c++) {
        const lit = (c + r) % 3 === 0;
        const col = lit ? pal[(c + r) % pal.length] : C.dark;
        s += rect(mx0 + c * cw, my0 + r * ch, 12, 7.4, { rx: 1.6, fill: col, stroke: C.grid, sw: 0.7 });
      }
    const capY = [118, 112, 122, 116, 120, 110, 124, 114];
    for (let i = 0; i < 8; i++) {
      const cx = 42 + i * 16.8;
      s += rect(cx - 1.3, 104, 2.6, 28, { rx: 1.3, fill: C.body2 });
      s += rect(cx - 5, capY[i], 10, 5, { rx: 1.4, fill: C.light });
    }
    return svg(s);
  }

  // --- MacBook : capot écran + base alu ---
  function macbook() {
    let s = rect(34, 16, 132, 84, { rx: 7, fill: "#1b1d22", stroke: C.metal, sw: 2 });
    s += rect(40, 22, 120, 72, { rx: 3, fill: C.screen });
    s += path("M48 30 L70 30 L52 86 L40 86 Z", { fill: "rgba(116,167,255,0.10)" });
    s += circ(100, 19.5, 1, { fill: C.mute });
    s += path("M22 100 L178 100 L188 118 L12 118 Z", { fill: "#202329", stroke: C.metal, sw: 2 });
    s += rect(88, 101, 24, 4, { rx: 2, fill: C.mute });
    return svg(s);
  }

  // --- CalDigit TS4 : dock alu vertical, façade nervurée, ports ---
  function dock() {
    let s = rect(80, 12, 40, 122, { rx: 7, fill: C.alu, stroke: C.metal, sw: 2 });
    for (let i = 0; i < 7; i++) s += line(85 + i * 4.6, 20, 85 + i * 4.6, 126, { stroke: "#34373d", sw: 1 });
    s += circ(100, 21, 2.6, { fill: C.blue });
    for (let i = 0; i < 4; i++) s += rect(103, 40 + i * 16, 11, 5, { rx: 1.5, fill: C.body2, stroke: C.mute, sw: 0.7 });
    s += circ(109, 116, 3, { fill: C.body2, stroke: C.mute, sw: 1 });
    s += rect(86, 134, 28, 4, { rx: 2, fill: C.mute });
    return svg(s);
  }

  // --- RME Babyface Pro FS : bloc alu, gros encodeur central + ring LED, écran meter ---
  function babyface() {
    let s = rect(46, 30, 108, 92, { rx: 12, fill: C.alu, stroke: C.metal, sw: 2 });
    s += circ(100, 82, 26, { fill: C.body2, stroke: C.metal, sw: 2 });
    s += circ(100, 82, 16, { fill: "#15171b", stroke: C.mute, sw: 1.2 });
    s += line(100, 82, 100, 68, { stroke: C.light, sw: 2 });
    for (let i = 0; i < 12; i++) {
      const a = ((-210 + i * 24) * Math.PI) / 180;
      const lit = i < 5;
      s += circ(100 + Math.cos(a) * 31, 82 + Math.sin(a) * 31, 1.6, { fill: lit ? C.green : C.mute });
    }
    s += rect(56, 40, 30, 14, { rx: 2, fill: C.screen });
    const meter = [C.green, C.green, C.amber, C.amber, C.coral];
    for (let i = 0; i < 5; i++) s += rect(58 + i * 5.4, 51 - (3 + i * 1.4), 3.6, 3 + i * 1.4, { fill: meter[i] });
    s += rect(120, 40, 13, 8, { rx: 2, fill: C.body2, stroke: C.mute, sw: 1 });
    s += rect(137, 40, 13, 8, { rx: 2, fill: C.body2, stroke: C.mute, sw: 1 });
    return svg(s);
  }

  // --- Sortie XLR femelle (face avant : 3 trous) ---
  function xlrJack() {
    let s = circ(100, 73, 42, { fill: C.alu, stroke: C.metal, sw: 2.5 });
    s += circ(100, 73, 30, { fill: C.body2, stroke: C.mute, sw: 1.5 });
    [[100, 58], [86, 84], [114, 84]].forEach((p) => (s += circ(p[0], p[1], 5.5, { fill: "#000", stroke: C.metal, sw: 1.4 })));
    s += rect(94, 98, 12, 8, { rx: 2.5, fill: C.alu, stroke: C.metal, sw: 1.2 });
    s += circ(70, 44, 2, { fill: C.mute });
    s += circ(130, 44, 2, { fill: C.mute });
    return svg(s);
  }

  // --- Câble Thunderbolt 4 (USB-C des deux côtés + éclair) ---
  function thunderbolt() {
    let s = path("M40 102 C 80 64, 120 64, 160 102", { stroke: C.mute, sw: 5 });
    s += rect(26, 94, 26, 16, { rx: 8, fill: C.metal, stroke: C.light, sw: 1.2 });
    s += rect(148, 94, 26, 16, { rx: 8, fill: C.metal, stroke: C.light, sw: 1.2 });
    s += path("M96 34 L88 56 L97 56 L92 74 L112 48 L101 48 L106 34 Z", { fill: C.blue });
    return svg(s);
  }

  // --- Alimentation (bloc + symbole power + prise) ---
  function psu() {
    let s = rect(54, 50, 86, 56, { rx: 12, fill: C.body, stroke: C.edge });
    s += path("M97 67 A 13 13 0 1 0 110 76", { stroke: C.green, sw: 2.6 });
    s += line(97, 64, 97, 78, { stroke: C.green, sw: 2.6 });
    s += path("M140 78 C 166 78, 166 112, 150 122", { stroke: C.mute, sw: 4 });
    s += line(146, 120, 146, 130, { stroke: C.light, sw: 2.6 });
    s += line(154, 120, 154, 130, { stroke: C.light, sw: 2.6 });
    s += path("M54 78 C 32 78, 32 48, 48 42", { stroke: C.mute, sw: 4 });
    return svg(s);
  }

  // --- Câble MIDI USB-A vers USB-B ---
  function midi() {
    let s = path("M50 96 C 92 72, 110 120, 152 96", { stroke: C.mute, sw: 4.5 });
    s += rect(20, 86, 30, 18, { rx: 2, fill: C.metal, stroke: C.light, sw: 1.2 });
    s += rect(24, 90, 22, 5, { rx: 1, fill: C.body2 });
    s += rect(150, 84, 24, 22, { rx: 3, fill: C.metal, stroke: C.light, sw: 1.2 });
    s += path("M153 84 L171 84 L167 78 L157 78 Z", { fill: C.metal, stroke: C.light, sw: 1 });
    s += rect(155, 90, 14, 8, { rx: 1, fill: C.body2 });
    return svg(s);
  }

  // --- Câble Ethernet (deux connecteurs RJ45) ---
  function ethernet() {
    function rj(x) {
      let g = rect(x, 80, 30, 26, { rx: 3, fill: C.light, stroke: C.mute, sw: 1.2 });
      g += rect(x + 9, 73, 12, 8, { rx: 1.5, fill: C.light, stroke: C.mute, sw: 1.2 });
      for (let i = 0; i < 4; i++) g += line(x + 6 + i * 6, 100, x + 6 + i * 6, 105, { stroke: C.amber, sw: 1.6 });
      return g;
    }
    let s = path("M48 92 C 90 70, 110 114, 152 92", { stroke: C.mute, sw: 4.5 });
    s += rj(16) + rj(138);
    return svg(s);
  }

  // --- Câble XLR (mâle 3 pins / femelle 3 trous) ---
  function xlrCable() {
    let s = path("M50 92 C 90 70, 110 114, 150 92", { stroke: C.mute, sw: 4.5 });
    s += rect(18, 82, 30, 20, { rx: 6, fill: C.alu, stroke: C.metal, sw: 1.4 });
    [[44, 86], [44, 92], [44, 98]].forEach((p) => (s += circ(p[0], p[1], 1.6, { fill: C.light })));
    s += rect(152, 82, 30, 20, { rx: 6, fill: C.alu, stroke: C.metal, sw: 1.4 });
    [[156, 86], [156, 92], [156, 98]].forEach((p) => (s += circ(p[0], p[1], 1.8, { fill: C.body2, stroke: C.metal, sw: 0.8 })));
    return svg(s);
  }

  // --- Item perso (boîte générique) ---
  function box() {
    let s = rect(54, 38, 92, 74, { rx: 8, fill: C.body, stroke: C.edge });
    s += path("M54 56 L146 56 M100 38 L100 56", { stroke: C.mute, sw: 1.4 });
    s += circ(100, 84, 11, { stroke: C.mute, sw: 1.6 });
    s += line(100, 84, 100, 76, { stroke: C.light, sw: 1.6 });
    return svg(s);
  }

  window.AIRMOW_ART = {
    push: push(),
    xone: xone(),
    keyboard: keyboard(),
    apc: apc(),
    macbook: macbook(),
    dock: dock(),
    babyface: babyface(),
    "xlr-jack": xlrJack(),
    thunderbolt: thunderbolt(),
    psu: psu(),
    midi: midi(),
    ethernet: ethernet(),
    "xlr-cable": xlrCable(),
    box: box(),
  };
})();
