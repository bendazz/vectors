/*
  Vectors 101 — plain JS vector drawer
  - Draws a vector (x, y) as an arrow from the origin
  - Auto-scales axes so the vector fits nicely
  - Responsive to container size
  - Random vector button for quick exploration
*/

(function () {
  const $ = (sel) => document.querySelector(sel);
  const canvas = $('#canvas');
  const ctx = canvas.getContext('2d');
  const xInput = $('#xInput');
  const yInput = $('#yInput');
  const drawBtn = $('#drawBtn');
  const randomBtn = $('#randomBtn');
  const tailX = $('#tailX');
  const tailY = $('#tailY');
  const tailXVal = $('#tailXVal');
  const tailYVal = $('#tailYVal');

  // Practice elements
  const pCanvas = document.getElementById('practiceCanvas');
  const pCtx = pCanvas?.getContext('2d');
  const practiceGiven = document.getElementById('practiceGiven');
  const practiceStatus = document.getElementById('practiceStatus');
  const newPracticeBtn = document.getElementById('newPractice');
  const resetPracticeBtn = document.getElementById('resetPractice');

  let practice = null; // { v:{x,y}, tail:{x,y}, clicks:[{x,y},{x,y}] }

  // Resize canvas to match its CSS size and devicePixelRatio for crisp lines
  function resizeCanvasToDisplaySize() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    const width = Math.max(300, Math.floor(rect.width));
    const height = Math.max(240, Math.floor(rect.height));

    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // reset scale to DPR
      return true;
    }
    return false;
  }

  function drawAxes(origin, scale) {
    const { w, h } = dims();
    ctx.save();

    // Background grid
    ctx.strokeStyle = getCssVar('--grid');
    ctx.lineWidth = 1;
    ctx.beginPath();
    const stepPx = scale; // 1 unit per grid line
    const startX = origin.x % stepPx;
    for (let x = startX; x <= w; x += stepPx) {
      line(x, 0, x, h);
    }
    const startY = origin.y % stepPx;
    for (let y = startY; y <= h; y += stepPx) {
      line(0, y, w, y);
    }
    ctx.stroke();

    // Axes
    ctx.strokeStyle = getCssVar('--axis');
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    line(0, origin.y, w, origin.y); // x-axis
    line(origin.x, 0, origin.x, h); // y-axis
    ctx.stroke();

    // Ticks on axes every 1 unit
    ctx.strokeStyle = getCssVar('--tick');
    ctx.lineWidth = 1;
    const tick = 6;
    ctx.beginPath();
    for (let x = origin.x % stepPx; x <= w; x += stepPx) {
      line(x, origin.y - tick, x, origin.y + tick);
    }
    for (let y = origin.y % stepPx; y <= h; y += stepPx) {
      line(origin.x - tick, y, origin.x + tick, y);
    }
    ctx.stroke();

    ctx.restore();
  }

  function drawVector(origin, scale, v, tail) {
    const { x, y } = v; // vector components
    const { x: x0, y: y0 } = tail; // tail position
    const toPx = (vx, vy) => ({ x: origin.x + vx * scale, y: origin.y - vy * scale });

    const start = toPx(x0, y0);
    const end = toPx(x0 + x, y0 + y);

    // Vector line
    ctx.save();
    ctx.strokeStyle = getCssVar('--vector');
    ctx.fillStyle = getCssVar('--vector-tip');
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    ctx.beginPath();
    line(start.x, start.y, end.x, end.y);
    ctx.stroke();

    // Arrow head
    const headLength = Math.max(10, 10 + Math.log(1 + Math.hypot(x, y)) * 3);
    drawArrowHead(end, start, headLength);

    // Dashed component path relative to tail (shows x then y)
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = getCssVar('--accent');
  ctx.beginPath();
  line(start.x, start.y, end.x, start.y); // along x from tail
  line(end.x, start.y, end.x, end.y);     // along y to head
  ctx.stroke();

    ctx.restore();

  // Point labels: initial (tail) and terminal (head) — coordinates only
  drawPointLabel(start.x, start.y, `(${x0}, ${y0})`, getCssVar('--axis'));
  drawPointLabel(end.x, end.y, `(${x0 + x}, ${y0 + y})`, getCssVar('--vector-tip'));

    // Vector label along its length (unchanging components)
    drawVectorMidLabel(start, end, `v = (${x}, ${y})`);
  }

  

  function drawArrowHead(tip, tail, size) {
    const angle = Math.atan2(tip.y - tail.y, tip.x - tail.x);
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(
      tip.x - size * Math.cos(angle - Math.PI / 8),
      tip.y - size * Math.sin(angle - Math.PI / 8)
    );
    ctx.lineTo(
      tip.x - size * Math.cos(angle + Math.PI / 8),
      tip.y - size * Math.sin(angle + Math.PI / 8)
    );
    ctx.closePath();
    ctx.fill();
  }

  function drawPointLabel(px, py, text, color) {
    ctx.save();
    // dot
    ctx.fillStyle = color || getCssVar('--axis');
    ctx.beginPath();
    ctx.arc(px + 0.5, py + 0.5, 3, 0, Math.PI * 2);
    ctx.fill();

    // text
    ctx.fillStyle = getCssVar('--text');
    ctx.font = '12px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(text, px + 8, py - 6);
    ctx.restore();
  }

  function drawVectorMidLabel(start, end, text) {
    const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
    const pos = { x: mid.x + 6, y: mid.y - 12 }; // slight right/up offset

    ctx.save();
    ctx.font = '13px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // background for readability (horizontal)
    const metrics = ctx.measureText(text);
    const padX = 6, padY = 3;
    const w = Math.ceil(metrics.width + padX * 2);
    const h = 16; // ~font-size + padding
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.strokeStyle = getCssVar('--border');
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.rect(pos.x - padX, pos.y - h / 2, w, h);
    ctx.fill();
    ctx.stroke();

    // text
    ctx.fillStyle = getCssVar('--text');
    ctx.fillText(text, pos.x, pos.y);
    ctx.restore();
  }

  function getCssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function line(x1, y1, x2, y2) {
    ctx.moveTo(x1 + 0.5, y1 + 0.5); // crisp 1px lines
    ctx.lineTo(x2 + 0.5, y2 + 0.5);
  }

  function dims() {
    return { w: canvas.width / (window.devicePixelRatio || 1), h: canvas.height / (window.devicePixelRatio || 1) };
  }

  function computeScaleAndOrigin() {
    const { w, h } = dims();
    const units = 20; // -10..10
    const scaleX = w / units;
    const scaleY = h / units;
    // same scale for x and y; integer px for crisp lines
    const scale = Math.max(8, Math.floor(Math.min(scaleX, scaleY)));
    const origin = { x: Math.floor(w / 2), y: Math.floor(h / 2) };
    return { scale, origin };
  }

  function parseInputs() {
    const x = Number(xInput.value);
    const y = Number(yInput.value);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x, y };
  }

  function getState() {
    const v = parseInputs() || { x: 0, y: 0 };
    const tx = Number(tailX?.value ?? 0);
    const ty = Number(tailY?.value ?? 0);
    return { v, tail: { x: Number.isFinite(tx) ? tx : 0, y: Number.isFinite(ty) ? ty : 0 } };
  }

  function render() {
    resizeCanvasToDisplaySize();
  const { v, tail } = getState();
  const { scale, origin } = computeScaleAndOrigin();

    // Clear
    const { w, h } = dims();
    ctx.clearRect(0, 0, w, h);

  drawAxes(origin, scale);
    drawVector(origin, scale, v, tail);

    // Removed text readout; visualization is self-explanatory
  }

  // ---------- Practice mode ----------
  function dimsP() {
    return { w: pCanvas.width / (window.devicePixelRatio || 1), h: pCanvas.height / (window.devicePixelRatio || 1) };
  }

  function resizePracticeCanvas() {
    if (!pCanvas) return false;
    const dpr = window.devicePixelRatio || 1;
    const rect = pCanvas.getBoundingClientRect();
    const width = Math.max(300, Math.floor(rect.width));
    const height = Math.max(240, Math.floor(rect.height));
    if (pCanvas.width !== Math.floor(width * dpr) || pCanvas.height !== Math.floor(height * dpr)) {
      pCanvas.width = Math.floor(width * dpr);
      pCanvas.height = Math.floor(height * dpr);
      pCanvas.style.width = width + 'px';
      pCanvas.style.height = height + 'px';
      pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return true;
    }
    return false;
  }

  function computeScaleAndOriginP() {
    const { w, h } = dimsP();
    const units = 20;
    const scaleX = w / units;
    const scaleY = h / units;
    const scale = Math.max(8, Math.floor(Math.min(scaleX, scaleY)));
    const origin = { x: Math.floor(w / 2), y: Math.floor(h / 2) };
    return { scale, origin };
  }

  function worldToPxP(origin, scale, wx, wy) {
    return { x: origin.x + wx * scale, y: origin.y - wy * scale };
  }

  function pxToWorldP(origin, scale, px, py) {
    return { x: (px - origin.x) / scale, y: (origin.y - py) / scale };
  }

  function drawAxesP(origin, scale) {
    if (!pCtx) return;
    const { w, h } = dimsP();
    pCtx.save();
    // Grid
    pCtx.strokeStyle = getCssVar('--grid');
    pCtx.lineWidth = 1;
    pCtx.beginPath();
    const stepPx = scale;
    const startX = origin.x % stepPx;
    for (let x = startX; x <= w; x += stepPx) { pCtx.moveTo(x + 0.5, 0.5); pCtx.lineTo(x + 0.5, h + 0.5); }
    const startY = origin.y % stepPx;
    for (let y = startY; y <= h; y += stepPx) { pCtx.moveTo(0.5, y + 0.5); pCtx.lineTo(w + 0.5, y + 0.5); }
    pCtx.stroke();
    // Axes
    pCtx.strokeStyle = getCssVar('--axis');
    pCtx.lineWidth = 1.5;
    pCtx.beginPath();
    pCtx.moveTo(0.5, origin.y + 0.5); pCtx.lineTo(w + 0.5, origin.y + 0.5);
    pCtx.moveTo(origin.x + 0.5, 0.5); pCtx.lineTo(origin.x + 0.5, h + 0.5);
    pCtx.stroke();
    // Ticks
    pCtx.strokeStyle = getCssVar('--tick');
    pCtx.lineWidth = 1;
    const tick = 6;
    pCtx.beginPath();
    for (let x = origin.x % stepPx; x <= w; x += stepPx) { pCtx.moveTo(x + 0.5, origin.y - tick + 0.5); pCtx.lineTo(x + 0.5, origin.y + tick + 0.5); }
    for (let y = origin.y % stepPx; y <= h; y += stepPx) { pCtx.moveTo(origin.x - tick + 0.5, y + 0.5); pCtx.lineTo(origin.x + tick + 0.5, y + 0.5); }
    pCtx.stroke();
    pCtx.restore();
  }

  function drawPractice() {
    if (!pCanvas || !pCtx) return;
    resizePracticeCanvas();
    const { scale, origin } = computeScaleAndOriginP();
    const { w, h } = dimsP();
    pCtx.clearRect(0, 0, w, h);
    drawAxesP(origin, scale);
    if (!practice) return;

    // If two clicks exist, draw the vector they defined
    if (practice.clicks.length > 0) {
      const ptsPx = practice.clicks.map(pt => worldToPxP(origin, scale, pt.x, pt.y));
      // draw tail/head points
      pCtx.save();
      ptsPx.forEach((p, idx) => {
        pCtx.fillStyle = idx === 0 ? getCssVar('--axis') : getCssVar('--vector-tip');
        pCtx.beginPath();
        pCtx.arc(p.x + 0.5, p.y + 0.5, 3, 0, Math.PI * 2);
        pCtx.fill();
      });
      // draw arrow if head exists
      if (ptsPx.length === 2) {
        const start = ptsPx[0], end = ptsPx[1];
        pCtx.strokeStyle = getCssVar('--vector');
        pCtx.lineWidth = 3;
        pCtx.beginPath();
        pCtx.moveTo(start.x + 0.5, start.y + 0.5);
        pCtx.lineTo(end.x + 0.5, end.y + 0.5);
        pCtx.stroke();
        // arrow head
        drawArrowHeadP(end, start, Math.max(10, 10 + Math.log(1 + Math.hypot(end.x - start.x, end.y - start.y)) * 3));
      }
      pCtx.restore();
    }
  }

  function drawArrowHeadP(tip, tail, size) {
    const angle = Math.atan2(tip.y - tail.y, tip.x - tail.x);
    pCtx.save();
    pCtx.fillStyle = getCssVar('--vector-tip');
    pCtx.beginPath();
    pCtx.moveTo(tip.x, tip.y);
    pCtx.lineTo(
      tip.x - size * Math.cos(angle - Math.PI / 8),
      tip.y - size * Math.sin(angle - Math.PI / 8)
    );
    pCtx.lineTo(
      tip.x - size * Math.cos(angle + Math.PI / 8),
      tip.y - size * Math.sin(angle + Math.PI / 8)
    );
    pCtx.closePath();
    pCtx.fill();
    pCtx.restore();
  }

  function randomPractice() {
    // Choose a reasonably sized vector and tail so head stays mostly in-range
    const v = randomVector();
    const tail = { x: randomInt(-6, 6), y: randomInt(-6, 6) };
    practice = { v, tail, clicks: [] };
    updatePracticeGiven();
    setPracticeStatus('Click the initial point, then the terminal point.');
    drawPractice();
  }

  function updatePracticeGiven() {
    if (!practiceGiven || !practice) return;
    const { v, tail } = practice;
    practiceGiven.textContent = `Given: v = (${v.x}, ${v.y}) and initial (${tail.x}, ${tail.y})`;
  }

  function setPracticeStatus(text, ok) {
    if (!practiceStatus) return;
    practiceStatus.textContent = text || '';
    practiceStatus.style.color = ok === true ? '#16a34a' : ok === false ? '#dc2626' : 'var(--muted)';
  }

  function handlePracticeClick(evt) {
    if (!practice || !pCanvas) return;
    const rect = pCanvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const px = (evt.clientX - rect.left) * dpr;
    const py = (evt.clientY - rect.top) * dpr;
    const { scale, origin } = computeScaleAndOriginP();
    const wpt = pxToWorldP(origin, scale, px / dpr, py / dpr);

    // Round to nearest integer grid point for simplicity
    const gw = { x: Math.round(wpt.x), y: Math.round(wpt.y) };

    if (practice.clicks.length < 2) {
      practice.clicks.push(gw);
      drawPractice();
    }

    // If two points chosen, evaluate
    if (practice.clicks.length === 2) {
      const [c0, c1] = practice.clicks;
      const correctTail = c0.x === practice.tail.x && c0.y === practice.tail.y;
      const correctHead = c1.x === practice.tail.x + practice.v.x && c1.y === practice.tail.y + practice.v.y;
      if (correctTail && correctHead) {
        setPracticeStatus('Correct! Nice work.', true);
      } else {
        setPracticeStatus('Not quite. Try again or click New problem.', false);
      }
    } else if (practice.clicks.length === 1) {
      setPracticeStatus('Now click the terminal point.');
    }
  }

  function resetPractice() {
    if (practice) practice.clicks = [];
    drawPractice();
    setPracticeStatus('Click the initial point, then the terminal point.');
  }
  

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function randomVector() {
    const x = randomInt(-10, 10);
    const y = randomInt(-10, 10);
    // Avoid (0,0) too often; if both zero, pick one non-zero
    if (x === 0 && y === 0) return { x: 0, y: 1 };
    return { x, y };
  }

  // Events
  drawBtn.addEventListener('click', render);
  randomBtn.addEventListener('click', () => {
    const v = randomVector();
    xInput.value = String(v.x);
    yInput.value = String(v.y);
    render();
  });
  xInput.addEventListener('change', render);
  yInput.addEventListener('change', render);
  tailX?.addEventListener('input', () => { if (tailXVal) tailXVal.textContent = tailX.value; render(); });
  tailY?.addEventListener('input', () => { if (tailYVal) tailYVal.textContent = tailY.value; render(); });
  window.addEventListener('resize', render);

  // Practice events
  if (pCanvas) {
    pCanvas.addEventListener('click', handlePracticeClick);
    window.addEventListener('resize', drawPractice);
  }
  newPracticeBtn?.addEventListener('click', () => { randomPractice(); });
  resetPracticeBtn?.addEventListener('click', () => { resetPractice(); });

  // First paint
  render();
  if (pCanvas) randomPractice();
})();
