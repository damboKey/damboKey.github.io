/* Artwork is static. The light above it is rendered from moving points,
   reflected streaks, and a travelling highlight along the glass. */
(() => {
  const el = (s) => document.querySelector(s),
    canvas = el("#illumination");
  canvas.width = 1672;
  canvas.height = 941;
  const light = canvas.getContext("2d"),
    grid = el("#views").getContext("2d"),
    orbit = el("#orbit").getContext("2d");
  if (!light || !grid || !orbit) return;
  let c = light;
  const PI = Math.PI,
    T = PI * 2,
    { sin, cos, exp } = Math;
  let seed = 98422;
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
  const stars = Array.from({ length: 540 }, () => [
    rand(),
    rand(),
    rand(),
    rand(),
  ]);
  const clamp = (t) => Math.max(0, Math.min(1, t)),
    smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t)),
    out = (t) => 1 - (1 - clamp(t)) ** 4;
  function layer(fn) {
    c.save();
    fn();
    c.restore();
  }
  function ramp(g, cs) {
    cs.forEach((v, i) => g.addColorStop(i / (cs.length - 1), v));
    return g;
  }
  function grad(x, y, w, h, ...colors) {
    return ramp(c.createLinearGradient(x, y, x + w, y + h), colors);
  }
  function box(x, y, w, h, color, r = 0, line = 0) {
    c.beginPath();
    if (r) c.roundRect(x, y, w, h, r);
    else c.rect(x, y, w, h);
    paint(color, line);
  }
  function paint(color, line) {
    if (line) {
      c.strokeStyle = color;
      c.lineWidth = line;
      c.stroke();
    } else {
      c.fillStyle = color;
      c.fill();
    }
  }
  function disk(x, y, r, color, line = 0) {
    c.beginPath();
    c.arc(x, y, r, 0, T);
    paint(color, line);
  }
  function glow(x, y, r, color) {
    let g = ramp(c.createRadialGradient(x, y, 0, x, y, r), [
      color,
      color.slice(0, 7) + "00",
    ]);
    box(x - r, y - r, 2 * r, 2 * r, g);
  }
  function clip(x, y, w, h, r, fn) {
    layer(() => {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.clip();
      fn();
    });
  }
  function label(
    str,
    x,
    y,
    size,
    color = "white",
    align = "center",
    weight = 700,
    font = "Helvetica Neue",
    max = 1200,
  ) {
    c.font = weight + " " + size + 'px "' + font + '"';
    c.textAlign = align;
    c.textBaseline = "middle";
    c.fillStyle = color;
    c.fillText(str, x, y, max);
  }
  function line(x1, y1, x2, y2, col, w = 2) {
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    paint(col, w);
  }
  function sky(t, n, hi) {
    layer(() => {
      for (let [x, y, s, d] of stars.slice(0, n)) {
        c.globalAlpha = 0.55 + 0.42 * cos(d * 20 + t * 3);
        disk(x * 640, y * hi, 0.4 + s * 1.3, "#fffcff");
      }
    });
  }
  function ridge(y, h, f, offset, col) {
    c.beginPath();
    c.moveTo(0, 360);
    for (let x = 0; x <= 642; x += 2) {
      let a = (x + offset) * f;
      c.lineTo(
        x,
        y -
          h *
            (0.49 * sin(a) +
              0.32 * sin(2.1 * a + 2) +
              0.2 * sin(4.4 * a) +
              0.08 * cos(11 * a) +
              0.043 * sin(20 * a) +
              0.022 * cos(41 * a)),
      );
    }
    c.lineTo(642, 360);
    c.closePath();
    paint(col);
  }
  function sunset(t) {
    box(
      0,
      0,
      640,
      360,
      grad(0, 0, 0, 280, "#100b44", "#7035b7", "#fe6797", "#ffb769"),
    );
    sky(t, 90, 150);
    let x = 345 + 12 * sin(t * 0.37),
      y = 152 + 40 * cos(t * 0.63);
    glow(x, y, 210, "#ff7833df");
    disk(x, y, 68, grad(0, y - 68, 0, 138, "#fff9c3", "#ffbc52", "#ff6b48"));
    for (let i = 0; i < 7; i++)
      box(x - 73, y + 7 + i * 9, 146, 1 + i * 0.7, "#e95171ba");
    ridge(191, 45, 0.019, t * 9, "#8a3887");
    ridge(218, 54, 0.017, 200 + t * 17, "#4f266f");
    box(
      0,
      220,
      640,
      140,
      grad(0, 220, 0, 140, "#fe8d88", "#932883", "#221052"),
    );
    glow(x, 269, 81, "#ff982fa8");
    for (let [a, b, s, d] of stars) {
      let h = b ** 2;
      box(
        x + (a - 0.5) * (80 + h * 235) + sin(t * 4 + d * 48) * 28,
        220 + h * 140,
        6 + s * 36,
        h * 1.8 + 0.3,
        "#fff6a567",
      );
    }
    ridge(315, 115, 0.013, t * 33 + 45, "#180d43");
    ridge(365, 100, 0.014, t * 48 + 95, "#0c0628");
  }
  function orbital(t) {
    box(0, 0, 640, 360, grad(0, 0, 640, 360, "#04132c", "#122a60", "#06091c"));
    glow(277, 140, 300, "#127be8b9");
    sky(t, 240, 360);
    layer(() => {
      c.translate(318 + 38 * cos(t * 0.7), 180 + 12 * sin(t));
      c.rotate(-0.37 + 0.13 * cos(t * 0.63));
      let r = 100 + 10 * sin(t * 0.7);
      glow(0, 0, r * 1.7, "#2fffffee");
      function ring(front) {
        for (let i = 0; i < 40; i++) {
          let p = r * (1.4 + i * 0.024);
          c.beginPath();
          c.ellipse(0, 0, p, p * 0.21, 0, front ? 0 : PI, front ? PI : T);
          paint(i % 7 === 0 ? "#caf4ff" : "#7eddff65", i % 10 === 0 ? 2.1 : 1);
        }
      }
      ring(false);
      disk(
        0,
        0,
        r,
        ramp(
          c.createRadialGradient(
            -r * 0.57,
            -r * 0.7,
            0,
            r * 0.11,
            r * 0.03,
            r * 1.2,
          ),
          ["#f3ffff", "#55c3ff", "#1162b6", "#040d2d", "#0b1141"],
        ),
      );
      ring(true);
      disk(202 * cos(t * 1.3), 62 * sin(t * 1.3), 12, "#a2e8ff");
    });
  }
  function flow(t) {
    box(0, 0, 640, 360, grad(0, 0, 640, 310, "#032b3c", "#082455", "#100920"));
    sky(t, 110, 225);
    for (let i = 0; i < 68; i++) {
      let a = i / 68,
        col = grad(
          0,
          0,
          640,
          0,
          "#8ceaff15",
          "#25fec0ac",
          "#15f7ff55",
          "#b182ffa8",
          "#544aff34",
        );
      c.beginPath();
      for (let x = 0; x <= 645; x += 6) {
        let h =
          149 +
          48 * sin(x * 0.013 - t * 1.3 + a * 1.48) +
          25 * cos(x * 0.02 + t * 0.87 + a * 0.74) -
          93 * a * a +
          10 * sin(x * 0.006 + t * 2);
        c.lineTo(x, h);
      }
      paint(col, i < 3 ? 2 : 1.24);
    }
    glow(230, 114, 180, "#00e3c746");
    ridge(225, 47, 0.019, t * 10, "#195779");
    ridge(255, 54, 0.023, t * 24, "#102c50");
    ridge(310, 90, 0.018, t * 47 + 318, "#051229");
  }
  function ribbons(t) {
    box(0, 0, 640, 360, grad(0, 0, 640, 360, "#280f43", "#5c0f45", "#160734"));
    glow(315, 160, 215, "#f21465bb");
    layer(() => {
      c.translate(320 + 60 * sin(t * 0.76), 174 + 20 * cos(t));
      c.rotate(t * 0.29);
      for (let j = 0; j < 58; j++) {
        let s = ((j + t * 9) % 58) / 58;
        let r = 20 + 460 * s * s;
        c.rotate(0.036 + 0.012 * sin(t));
        c.beginPath();
        c.roundRect(-r, -r * 0.89, 2 * r, 1.78 * r, r * 0.65);
        paint(
          grad(
            -r,
            -r,
            r * 2,
            r * 2,
            "#fe4eb490",
            "#fff5a6",
            "#fa4b44a8",
            "#9938ff",
          ),
          0.8 + s * 3,
        );
      }
    });
  }
  function quad(t) {
    [sunset, orbital, flow, ribbons].forEach((f, i) => {
      let x = (i % 2) * 640,
        y = (i >> 1) * 360;
      clip(x, y, 640, 360, 0, () => {
        c.translate(x, y);
        f(t);
      });
    });
  }
  function flare(x, y, a, sz) {
    if (a <= 0) return;
    layer(() => {
      c.translate(x, y);
      c.scale(sz, sz);
      c.globalAlpha = clamp(a);
      glow(0, 0, 18, "#dabfff95");
      for (let r of [0, PI / 2]) {
        c.rotate(r);
        box(
          -18,
          -0.66,
          36,
          1.32,
          grad(-18, 0, 36, 0, "#ffe1ff00", "#ffffff", "#ffe1ff00"),
        );
      }
      disk(0, 0, 1.7, "#ffffff");
    });
  }
  const ribbonsPath = [
    [
      [110, 561],
      [235, 466],
      [350, 485],
      [355, 465],
    ],
    [
      [355, 465],
      [360, 450],
      [569, 457],
      [528, 428],
    ],
    [
      [528, 428],
      [494, 408],
      [321, 404],
      [359, 388],
    ],
    [
      [359, 388],
      [381, 376],
      [448, 378],
      [404, 368],
    ],
    [
      [404, 368],
      [334, 362],
      [416, 356],
      [435, 353],
    ],
  ];
  function curve(q) {
    let i = Math.floor(q * 5),
      u = q * 5 - i,
      z = 1 - u,
      [a, b, d, e] = ribbonsPath[i];
    return [0, 1].map(
      (k) =>
        z * z * z * a[k] +
        3 * z * z * u * b[k] +
        3 * z * u * u * d[k] +
        u * u * u * e[k],
    );
  }
  function lake(t, x, y) {
    c = light;
    c.setTransform(1.672, 0, 0, 1.672, 0, 0);
    c.clearRect(0, 0, 1001, 563);
    c.globalCompositeOperation = "lighter";
    for (const [a, b, s, f] of stars) {
      let xx = 200 + a * 800,
        yy = b * 304;
      if (yy > 202 - 0.122 * xx + (xx < 431 ? 50 : 0)) continue;
      let li = 0.5 + 0.5 * cos(t * 1.2 + f * 128);
      c.globalAlpha = 0.13 + li * li * (s * 0.73);
      disk(xx, yy, s * 0.7 + 0.12, "#b19deb");
      if (s > 0.95 && li > 0.87) flare(xx, yy, (li - 0.87) * 4, 0.42 * s);
    }
    c.globalAlpha = 1;
    const st = (t + 1) % 8;
    if (st < 1.55) {
      let X = 848 - st * 185,
        Y = 13 + st * 85;
      c.globalAlpha = 0.76 * sin((st / 1.55) * PI) ** 2;
      line(
        X,
        Y,
        X + 89,
        Y - 41,
        grad(X, Y, 89, -41, "#ffeaff", "#9ccfff00"),
        0.87,
      );
      disk(X, Y, 1.35, "#fff");
    }
    // The width and brightness of each glint follow its distance from the light.
    for (let i = 0; i < 360; i++) {
      const [a, b, s, f] = stars[i],
        j = i % 5,
        depth = b * b;
      const height = [145, 189, 58, 77, 37][j],
        cx = [432, 559, 691, 845, 907][j],
        wide = [16, 39, 29, 26, 15][j];
      let yy = [351, 354, 356, 363, 360][j] + height * depth;
      if (yy > 400 && cx > 707) continue;
      let xx =
        cx +
        (a - 0.5) * (1 + depth * 2) * wide +
        6 * sin(t * 1.25 + 160 * s) +
        3 * cos(t * 1.42 + yy * 0.82);
      let spec = 0.5 + 0.5 * cos(1.55 * t + f * 68 + Math.sin(t + depth * 27));
      c.globalAlpha = (0.1 + 0.8 * spec ** 3) * (0.97 - depth * 0.69);
      let w = 3 + (10 + depth * 27) * s;
      c.fillStyle = ["#c085fa", "#ffc285", "#f989d5", "#6ecffd", "#6eefff"][j];
      c.fillRect(
        xx - w * 0.5,
        yy + 1.1 * sin(s * 22 + t * 1.3),
        w,
        0.38 + spec * 0.7,
      );
    }
    for (let [a, b, s, f] of stars.slice(0, 290)) {
      const q = (a + t * 0.045) % 1,
        [px, py] = curve(q);
      let l = (0.55 + 0.45 * sin(t * 2.6 + f * 100)) * sin(q * PI);
      c.globalAlpha = l;
      disk(
        px + (f - 0.5) * 9,
        py + sin(16 * a + t * 1.7) * 1.1 + (b - 0.5) * 10 * s,
        0.2 + 1.25 * s,
        "#c6a7ff",
      );
    }
    c.globalAlpha = 0.27 + 0.17 * sin(t * 1.6);
    glow(556, 246, 77, "#ff9049b2");
    c.globalAlpha = 0.56 + 0.27 * cos(t * 4) + 0.1 * sin(t * 17);
    glow(826, 477, 31, "#ffa13496");
    c.globalAlpha = 1;
    flare(902, 89, 0.59 + 0.36 * sin(t * 1.6), 1.9);
    const u = (t % 9) / 9;
    flare(434 + 469 * u, 145 - 58 * u, 0.95 * sin(PI * u), 0.79);
    for (let [a, b, s, f] of stars.slice(0, 40)) {
      let px = 612 + 400 * a + 20 * cos(t * 0.75 + s * 67),
        py = 352 + 190 * b + 13 * sin(t * 0.9 + a * 44);
      if (px < 685 && py < 410) continue;
      c.globalAlpha = 0.65 * (0.5 + 0.5 * sin(t * 1.6 + 48 * f)) ** 2;
      glow(px, py, 5, "#ffa949ee");
      disk(px, py, 0.88, "#fff5c5");
    }
    if (x > 0 && y > 0) {
      c.globalAlpha = 0.34;
      glow(x, y, 83, "#b88afc99");
      for (let [a, b, s, f] of stars.slice(0, 14)) {
        c.globalAlpha = 0.55 * sin(t * 1.7 + s * 6) ** 2;
        disk(
          x + 36 * b * cos(f * T + t * 0.65),
          y + 22 * b * sin(f * T + t * 0.65),
          0.4 + a,
          "#d3c1ff",
        );
      }
    }
    c.globalAlpha = 1;
  }
  let last = -1,
    runId = 0,
    time = 0,
    before = 0,
    view = -1,
    point = [-1, -1],
    target = [-1, -1];
  function frame(now) {
    runId = 0;
    if (document.hidden || view < 0) return;
    if (now - last >= 1000 / 27 || last === -1) {
      time += Math.max(0, Math.min(0.08, (now - before) / 1000));
      before = now;
      last = now;
      if (view === 0) {
        point = point.map((v, i) => v + (target[i] - v) * 0.12);
        lake(time, point[0], point[1]);
      } else if (view === 1) {
        c = grid;
        c.setTransform(0.75, 0, 0, 0.75, 0, 0);
        quad(time + 0.42);
      } else if (view === 3) {
        c = orbit;
        c.setTransform(1, 0, 0, 1, 0, 0);
        orbital(time);
      }
    }
    if (!document.documentElement.classList.contains("calm") && view !== 2)
      runId = requestAnimationFrame(frame);
  }
  function show(next, force = false) {
    if (view === next && !force) return;
    if (runId) cancelAnimationFrame(runId);
    before = performance.now();
    last = -1;
    view = next;
    runId = requestAnimationFrame(frame);
  }
  el("#home").addEventListener("pointermove", (e) => {
    if (view !== 0 || e.pointerType === "touch") return;
    const r = canvas.getBoundingClientRect();
    target = [
      ((e.clientX - r.left) * 1000) / r.width,
      ((e.clientY - r.top) * 562.8) / r.height,
    ];
    if (point[0] < 0) point = target;
  });
  el("#home").addEventListener("pointerleave", () => {
    target = [-1, -1];
    point = target;
  });
  document.addEventListener("visibilitychange", () => show(view, true));
  window.sceneMotion = show;
})();
