(() => {
  // A flat, hand-drawn elevation of 13F. The same pixel coordinates drive the
  // line drawing and the finished rooms, so nothing shifts behind the lens.
  const w = 480,
    h = 74,
    scale = 3;
  function create(width, height) {
    return typeof OffscreenCanvas === 'function'
      ? new OffscreenCanvas(width, height)
      : Object.assign(document.createElement('canvas'), { width, height });
  }
  function drawFloor(plan, emblem) {
    const canvas = create(w * scale, h * scale);
    const c = canvas.getContext('2d');
    c.scale(scale, scale);
    const ink = '#18223a',
      slate = '#344466',
      cream = '#fff2d5',
      paper = '#fffadd';
    const rect = (x, y, w, h, color) => {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    };
    function block(x, y, w, h, color, edge = '#b4c5e0') {
      if (!plan) {
        rect(x, y, w, h, color);
        return;
      }
      rect(x, y, w, h, edge);
      if (w > 2 && h > 2) rect(x + 1, y + 1, w - 2, h - 2, '#182745');
    }
    const detail = (x, y, w, h, color) => {
      if (!plan) rect(x, y, w, h, color);
    };
    const line = (x, y, w, h, color) => rect(x, y, w, h, plan ? '#8ba3c7' : color);
    function gradient(x, y, w, h, colors) {
      if (plan) return;
      const g = c.createLinearGradient(x, y, x, y + h);
      colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
      rect(x, y, w, h, g);
    }
    if (plan) {
      rect(0, 0, w, 74, '#14213e');
      for (let x = 0; x < w; x += 8) rect(x, 0, 1, 74, '#1f3050');
      for (let y = 0; y < 74; y += 8) rect(0, y, w, 1, '#1f3050');
      for (let x = 0; x < w; x += 32) for (let y = 0; y < 74; y += 32) rect(x, y, 1, 1, '#536988');
    }
    function palm(x, y, h) {
      const stem = '#37625a';
      line(x, y - h, 1, h, stem);
      for (let j = 0; j < 6; j++) {
        const d = j % 2 ? 1 : -1,
          yt = y - h + j * 2;
        for (let i = 0; i < 4; i++) {
          const xx = x + d * (i + 1);
          line(xx, yt - i, 1, 1, stem);
          detail(xx, yt - i - 2, 1, i === 3 ? 1 : 2, j % 3 ? '#4a956c' : '#84bd71');
        }
      }
      block(x - 4, y - 6, 9, 2, cream);
      block(x - 3, y - 4, 7, 5, '#db9d65');
      detail(x - 3, y - 4, 2, 4, '#ab674e');
    }
    function city(start, end) {
      gradient(start, 0, end - start, 63, ['#78bfea', '#92d3ff', '#ffe6b5']);
      for (let i = start + 9; i < end - 5; i += 46) {
        detail(i, 20, 15, 2, paper);
        detail(i + 3, 18, 8, 2, paper);
        detail(i + 6, 17, 4, 1, paper);
      }
      for (let x = start; x < end; x += 9) {
        const y = 29 + ((x * 7) % 11);
        detail(x, y, 8, 56 - y, '#87a4c4');
        detail(x, y + 2, 3, 55 - y, '#7393b6');
        for (let j = y + 2; j < 51; j += 4) detail(x + 4, j, 3, 1, '#bad5dc');
      }
      for (let x = start + 2; x < end - 6; x += 28) {
        line(x, 7, 2, 53, slate);
        detail(x + 2, 9, 1, 50, '#f4eee3');
        for (let k = 0; k < 13; k++) {
          detail(x + 4 + k, 31 - k, 2, 3, '#ffffff4c');
          detail(x + 10 + k, 31 - k, 1, 1, '#ffffff58');
        }
      }
      line(start, 15, end - start, 2, slate);
      line(start, 51, end - start, 2, slate);
    }
    function light(x, y, width, color) {
      line(x, y, width, 1, color);
      line(x + 2, y - 1, width - 4, 3, color);
      detail(x + 4, y + 2, width - 8, 1, '#ffdda1');
    }
    function chair(x, y, tint) {
      block(x, y, 9, 8, tint);
      detail(x + 1, y + 1, 7, 2, '#658bc0');
      line(x + 1, y + 8, 7, 1, ink);
      line(x + 4, y + 8, 1, 4, ink);
      line(x + 1, y + 11, 7, 1, ink);
      line(x + 1, y + 12, 1, 1, ink);
      line(x + 7, y + 12, 1, 1, ink);
    }
    function desk(x, y) {
      block(x - 2, y, 37, 2, cream);
      for (const i of [0, 31]) line(x + i, y + 2, 2, 14, '#485373');
      block(x + 7, y - 12, 16, 10, ink);
      gradient(x + 8, y - 11, 14, 7, ['#385184', '#668ed3']);
      detail(x + 10, y - 9, 7, 1, '#d3ebff');
      detail(x + 10, y - 7, 4, 1, '#ffbd56');
      line(x + 14, y - 2, 2, 2, ink);
      detail(x + 26, y - 4, 3, 4, '#f17d42');
      detail(x + 25, y - 4, 5, 1, paper);
      chair(x + 5, y + 3, '#324975');
    }
    // Tiered seating, the presentation screen and the suspended discs.
    gradient(0, 0, 177, 66, ['#593752', '#f2a763', '#ffe1ac']);
    detail(0, 0, 177, 16, '#27233a');
    for (let x = 8; x < 177; x += 4) detail(x, 16, 1, 48, '#8c434539');
    light(11, 11, 24, cream);
    light(36, 12, 21, '#f28a58');
    light(59, 7, 26, cream);
    light(89, 10, 21, '#f2b17e');
    light(45, 4, 16, '#e2c391');
    light(113, 6, 30, cream);
    light(147, 12, 25, '#ef8764');
    block(54, 16, 70, 34, ink);
    gradient(56, 18, 66, 30, ['#e7f3ff', '#fffef8', '#ffeacf']);
    // Reuse the tour's original vector emblem, with no typeset glyph or wordmark.
    emblem(c, 89, 33, 26, plan ? '#adc5ee' : undefined);
    for (let j = 0; j < 3; j++) {
      const x = 41 - 6 * j,
        y = 53 + 4 * j,
        width = 95 + 12 * j;
      block(x, y, width, 4, '#b27254');
      detail(x, y, width, 1, '#ffe8ad');
      for (let k = x + 4; k < x + width - 9; k += 13) {
        block(k, y - 3, 10, 4, (k + j) % 2 ? '#e76c45' : '#fda96a', '#809ac2');
        detail(k + 1, y - 3, 8, 1, '#ffce92');
      }
    }
    // The lectern and the timber ribs at the entrance.
    palm(21, 64, 27);
    palm(153, 64, 31);
    block(34, 39, 12, 14, '#84402d');
    block(33, 37, 14, 3, ink);
    line(41, 32, 1, 5, ink);
    line(39, 32, 3, 1, ink);
    for (let i = 0; i < 5; i++) block(162 + i * 3, 16, 2, 48, '#a55633', '#486288');
    // Yellow meeting-room surround and the brushed reception desk.
    c.save();
    c.translate(72, 0);
    city(105, 225);
    for (const x of [105, 211]) {
      block(x, 4, 12, 60, '#ce762a');
      detail(x, 5, 7, 58, '#ffb337');
      detail(x, 5, 1, 58, '#ffe486');
    }
    block(104, 3, 120, 11, '#ee8f21');
    detail(105, 4, 118, 6, '#ffb634');
    detail(107, 5, 114, 1, '#ffca5e');
    detail(117, 14, 94, 2, '#ffebb1');
    for (const x of [139, 187]) {
      line(x, 14, 1, 9, '#69503f');
      light(x - 4, 24, 10, paper);
      detail(x - 6, 26, 14, 1, '#ffefc46a');
    }
    for (let x = 131; x < 208; x += 19) chair(x, 37, '#406491');
    block(128, 39, 75, 2, cream);
    block(122, 45, 84, 19, '#3b475d');
    gradient(123, 46, 82, 17, ['#5e7085', '#293754']);
    block(120, 43, 88, 4, '#eba534');
    detail(121, 43, 86, 1, '#fff1a4');
    detail(123, 62, 82, 1, '#ffb863');
    const glyphs = {
      D: [6, 5, 5, 5, 6],
      E: [7, 4, 6, 4, 7],
      L: [4, 4, 4, 4, 7],
      T: [7, 2, 2, 2, 2],
      A: [2, 5, 7, 5, 5],
      S: [7, 4, 7, 1, 7],
      P: [6, 5, 6, 4, 4],
      C: [7, 4, 4, 4, 7],
    };
    for (const [i, ch] of [...'DELTA SPACE'].entries()) {
      if (ch === ' ') continue;
      glyphs[ch].forEach((bits, y) => {
        for (let x = 0; x < 3; x++) if (bits & (4 >> x)) line(137 + i * 5 + x, 52 + y, 1, 1, paper);
      });
    }
    c.restore();
    // Coworking bays, reading nook and city through the corner windows.
    city(295, w);
    block(294, 1, 186, 6, '#2a344e');
    for (const x of [317, 361, 405, 449]) {
      line(x, 7, 1, 4, ink);
      line(x - 8, 11, 17, 2, paper);
    }
    detail(295, 54, 185, 11, '#bcc0bb');
    palm(304, 64, 31);
    desk(317, 48);
    desk(359, 48);
    block(396, 7, 7, 57, slate);
    detail(396, 7, 2, 57, '#e6d5c3');
    block(408, 46, 43, 14, '#2d507a');
    block(407, 52, 45, 9, '#567db1');
    block(405, 49, 6, 12, '#2c476a');
    block(448, 49, 6, 12, '#2c476a');
    for (const x of [409, 448]) line(x, 61, 2, 3, ink);
    block(414, 45, 8, 8, '#efa84d');
    block(437, 45, 8, 8, '#efe7cd');
    block(419, 54, 20, 2, cream);
    line(428, 56, 3, 8, ink);
    detail(424, 50, 4, 4, '#e7784d');
    palm(461, 64, 27);
    line(0, 64, w, 1, '#5f514c');
    if (!plan) {
      gradient(0, 65, w, 9, ['#e2c5a0', '#937966']);
      for (let x = 14; x < w; x += 15) detail(x, 65, 1, 9, '#b68c6833');
      for (const x of [211, 259, 338]) detail(x - 4, 65, 16, 9, '#fff3d635');
    } else {
      for (const x of [25, 177, 294, 399, 457]) {
        rect(x, 0, 1, 74, '#b2d0ff40');
        rect(x - 2, 68, 5, 1, '#c2ddfb');
        rect(x, 66, 1, 5, '#c2ddfb');
      }
    }
    return canvas;
  }

  // Use the same renderer on a worker (during model creation) or a regular
  // canvas. Only the few columns currently passing the lens need to be repainted.
  function renderBlueprint(canvas, plan, room, bubble, complete) {
    const g = canvas.getContext('2d');
    const layer = create(w * scale, h * scale);
    const c = layer.getContext('2d');
    const matrix = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const thresholds = matrix.map((n) => (n / 16) * 8 - 4);
    c.drawImage(plan, 0, 0);
    c.scale(scale, scale);
    function reveal(progress) {
      const edge = progress * (w + 8) - 4;
      // Fixed ordered dithering keeps the transition stable on slow devices.
      const end = Math.max(0, Math.min(w, Math.floor(edge - 4)));
      c.save();
      c.beginPath();
      c.rect(0, 0, end, h);
      for (let x = end; x < Math.min(w, edge + 4); x++) {
        for (let y = 0; y < h; y++) {
          if (x + thresholds[(y % 4) * 4 + (x % 4)] < edge) c.rect(x, y, 1, 1);
        }
      }
      c.clip();
      c.drawImage(room, 0, 0, w, h);
      c.restore();
    }
    const gradient = (top, bottom, stops) => {
      const paint = g.createLinearGradient(0, top, 0, bottom);
      for (const [at, color] of stops) paint.addColorStop(at, color);
      return paint;
    };
    function pill(x, y, w, h, color) {
      const r = h / 2;
      g.beginPath();
      g.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
      g.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
      g.closePath();
      if (color) {
        g.fillStyle = color;
        g.fill();
      }
    }
    function lens(x, y, t) {
      const r = 31;
      g.save();
      g.translate(x, y);
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.strokeStyle = '#0e162a59';
      g.lineWidth = 2.4;
      g.stroke();
      g.save();
      g.clip();
      g.scale(1.16, 1.16);
      g.drawImage(layer, 5 - x, 25 - y, w, h);
      g.restore();
      g.fillStyle = gradient(-r, r, [
        [0, '#fff8dc68'],
        [0.34, '#c4d8ff0d'],
        [0.68, '#fffafa01'],
        [1, '#dfedff55'],
      ]);
      g.fill();
      g.strokeStyle = gradient(-r, r, [
        [0, '#fffbe4'],
        [0.48, '#fff9e678'],
        [1, '#fff4dfea'],
      ]);
      g.lineWidth = 1.2;
      g.stroke();
      const offset = 1.5 * Math.sin(t / 475);
      g.beginPath();
      g.ellipse(offset, -22, 14, 2.1, 0, 0, Math.PI * 2);
      g.fillStyle = '#fffce0ac';
      g.fill();
      g.beginPath();
      g.arc(0, 0, 27, 1.98, 2.38);
      g.lineCap = 'round';
      g.lineWidth = 1.45;
      g.strokeStyle = '#f6faff99';
      g.stroke();
      g.restore();
    }
    g.scale(canvas.width / (w + 10), canvas.height / 117);
    g.translate(0, 10);
    g.imageSmoothingEnabled = false;
    const frame = gradient(21, 103, [
      [0, '#c7bdac'],
      [0.04, '#837969'],
      [0.5, '#615a57'],
      [0.94, '#554f48'],
      [1, '#847561'],
    ]);
    const shade = gradient(25, 99, [
      [0, '#020a258f'],
      [0.13, '#020a2500'],
      [0.8, '#11162800'],
      [1, '#14122069'],
    ]);
    function draw(progress, t) {
      g.clearRect(0, -10, w + 10, 117);
      reveal(progress);
      pill(1, 21, w + 8, 82, frame);
      pill(4, 24, w + 2, 76, '#0c101e');
      g.save();
      pill(5, 25, w, h);
      g.clip();
      g.drawImage(layer, 5, 25, w, h);
      g.fillStyle = shade;
      g.fillRect(5, 25, w, h);
      g.restore();
      if (!complete) return;
      const x = 5 + Math.max(35, Math.min(w - 35, w * progress));
      lens(x, 62, t);
      g.save();
      g.translate(x, 18);
      g.scale(bubble, bubble);
      pill(-15, -17, 30, 14, '#fff8de');
      g.beginPath();
      g.moveTo(-3.8, -4);
      g.lineTo(0, -0.4);
      g.lineTo(3.8, -4);
      g.fill();
      g.font = 'bold 9.5px Arial, sans-serif';
      g.fillStyle = '#171927';
      g.textAlign = 'center';
      g.fillText(Math.floor(progress * 100 + 1e-7) + '%', 0, -5.9);
      g.restore();
    }
    if (!complete) {
      draw(0, 0);
      return;
    }
    let progress = 0,
      goal = 0,
      last = 0,
      id;
    function tick(t) {
      const dt = last ? Math.min(72, t - last) : 0;
      last = t;
      progress = Math.min(goal, progress + dt / 3200);
      draw(progress, t);
      if (progress === 1) complete();
      else if (progress < goal) id = requestAnimationFrame(tick);
      else {
        id = null;
        last = 0;
      }
    }
    draw(0, 0);
    return (value) => {
      if (value === 'stop') {
        if (id != null) cancelAnimationFrame(id);
        return;
      }
      goal = Math.max(goal, value / 100);
      if (id == null) id = requestAnimationFrame(tick);
    };
  }

  if (typeof document === 'undefined') {
    let update;
    self.onmessage = ({ data }) => {
      if (data.canvas)
        update = renderBlueprint(data.canvas, data.plan, data.room, data.bubble, () =>
          self.postMessage('done'),
        );
      else update(data);
    };
  } else {
    // The simulator and tour share this script from different page directories.
    const workerUrl = document.currentScript.src;
    window.createBlueprint = (canvas, still, emblem) => {
      let worker,
        update,
        timer,
        done = false;
      function settle() {
        done = true;
        clearTimeout(timer);
        worker?.terminate();
        update?.('stop');
      }
      function step(value) {
        if (done) return;
        // Never keep the tour behind a failed or suspended illustration.
        if (value === 100) timer = setTimeout(settle, 4500);
        if (worker) worker.postMessage(value);
        else update(value);
      }
      try {
        const room = drawFloor(false, emblem);
        if (still) {
          renderBlueprint(canvas, room, room);
          settle();
        } else {
          const plan = drawFloor(true, emblem);
          const bubble = Math.min(1.6, Math.max(1, 620 / canvas.clientWidth));
          if (
            canvas.transferControlToOffscreen &&
            plan.transferToImageBitmap &&
            typeof Worker === 'function'
          ) {
            // Paint the paper first, even if starting the worker and WebGL takes time.
            const poster = canvas.cloneNode(false);
            poster.width = w + 10;
            poster.height = 117;
            renderBlueprint(poster, plan, plan);
            canvas.style.backgroundImage = 'url(' + poster.toDataURL() + ')';
            worker = new Worker(workerUrl);
            worker.onmessage = settle;
            worker.onerror = (e) => {
              e.preventDefault();
              settle();
            };
            const surface = canvas.transferControlToOffscreen();
            const a = plan.transferToImageBitmap(),
              b = room.transferToImageBitmap();
            worker.postMessage({ canvas: surface, plan: a, room: b, bubble }, [surface, a, b]);
          } else update = renderBlueprint(canvas, plan, room, bubble, settle);
          step(12);
        }
      } catch {
        settle();
      }
      return {
        get done() {
          return done;
        },
        step,
        settle,
      };
    };
  }
})();
