(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});
  const C = PG.constants;

  const STORAGE_KEY = 'pixelGunner_bedroomWalkable_v1';
  const DEFAULT_WALKABLE_RLE =
    '0:80819,1:59,0:71,1:12,0:25,1:70,0:188,1:62,0:70,1:14,0:23,1:72,0:185,1:64,0:69,1:15,0:22,1:73,0:182,1:68,0:6,1:4,0:57,1:16,0:20,1:76,0:179,1:79,0:57,1:18,0:16,1:80,0:176,1:80,0:14,1:14,0:29,1:114,0:175,1:255,0:171,1:257,0:1,1:2,0:165,1:264,0:161,1:267,0:159,1:272,0:5,1:12,0:137,1:290,0:136,1:293,0:133,1:298,0:128,1:301,0:125,1:303,0:123,1:306,0:67,1:363,0:61,1:368,0:56,1:372,0:53,1:376,0:49,1:380,0:45,1:385,0:40,1:389,0:36,1:393,0:33,1:396,0:28,1:400,0:26,1:404,0:22,1:407,0:15,1:412,0:13,1:414,0:11,1:416,0:10,1:8103';
  const W = C.BEDROOM_WORLD_W;
  const H = C.BASE_HEIGHT;
  const SIZE = W * H;
  const FOOT_RX = 10; // lebar kaki/sepatu MC agar seluruh badan tetap di dalam area hijau

  const MAX_UNDO = 30;
  const MIN_ZOOM = 0.5;
  const MAX_ZOOM = 12;
  const state = {
    open: false,
    showInGame: false,
    tool: 'paint', // 'paint' | 'erase' | 'pan'
    lastDrawTool: 'paint',
    shape: 'brush', // 'brush' | 'rect'
    brushSize: 5,
    hasCustom: false,
    mask: new Uint8Array(SIZE),
    undoStack: [],
    strokeSnapshot: null,
    dirty: false,
    renderDirty: true,
    dirtyRect: null,
    lastCursorSizeKey: '',
    lastAlpha: 0,
    drawing: false,
    panning: false,
    panStart: null,
    zoom: 1,
    panX: 0,
    panY: 0,
    lastPointerClient: null,
    drawMode: 'paint',
    lastCell: null,
    rectStart: null,
    rectEnd: null,
    hoverCell: null,
    els: null,
    ctx: null,
    previewCtx: null,
    imgData: null,
    lastRectKey: '',
  };

  function idx(x, y) {
    return y * W + x;
  }

  function fillDefaultMask(mask) {
    if (decodeRle(DEFAULT_WALKABLE_RLE, mask)) return;
    mask.fill(0);
    const bedLeft = C.BEDROOM_BED_MIN_X;
    const bedFrontY = C.BEDROOM_BED_MAX_Y;
    const bedSpanY = bedFrontY - C.BEDROOM_BED_BACK_Y;
    for (let y = C.BEDROOM_MIN_Y; y <= C.BEDROOM_MAX_Y; y += 1) {
      if (y < 0 || y >= H) continue;
      const t = bedSpanY > 0 ? Math.max(0, Math.min(1, (bedFrontY - y) / bedSpanY)) : 0;
      const bedRight =
        C.BEDROOM_BED_MAX_X + (C.BEDROOM_BED_BACK_RIGHT_X - C.BEDROOM_BED_MAX_X) * t;
      for (let x = C.BEDROOM_MIN_X; x <= C.BEDROOM_MAX_X; x += 1) {
        if (x < 0 || x >= W) continue;
        const inBed = x > bedLeft && x < bedRight && y < bedFrontY;
        if (!inBed) {
          mask[idx(x, y)] = 1;
        }
      }
    }
  }

  function encodeRle(mask) {
    const parts = [];
    let cur = mask[0];
    let count = 1;
    for (let i = 1; i < mask.length; i += 1) {
      const v = mask[i];
      if (v === cur) {
        count += 1;
      } else {
        parts.push(`${cur}:${count}`);
        cur = v;
        count = 1;
      }
    }
    parts.push(`${cur}:${count}`);
    return parts.join(',');
  }

  function decodeRle(rle, target) {
    if (typeof rle !== 'string' || !rle) return false;
    const parts = rle.split(',');
    let pos = 0;
    for (let i = 0; i < parts.length; i += 1) {
      const pair = parts[i].split(':');
      if (pair.length !== 2) return false;
      const val = pair[0] === '1' ? 1 : 0;
      const count = parseInt(pair[1], 10);
      if (!Number.isFinite(count) || count <= 0 || pos + count > target.length) {
        return false;
      }
      target.fill(val, pos, pos + count);
      pos += count;
    }
    return pos === target.length;
  }

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        fillDefaultMask(state.mask);
        state.hasCustom = false;
        return;
      }
      const parsed = JSON.parse(raw);
      if (parsed && parsed.worldW === W && parsed.worldH === H && decodeRle(parsed.rle, state.mask)) {
        state.hasCustom = true;
      } else {
        fillDefaultMask(state.mask);
        state.hasCustom = false;
      }
    } catch {
      fillDefaultMask(state.mask);
      state.hasCustom = false;
    }
  }

  function toast(msg) {
    const scene = PG.activeScene;
    if (scene && scene.showSaveToast) {
      scene.showSaveToast(msg);
      return;
    }
    const el = PG.dom && PG.dom.saveToastEl;
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      el.hidden = true;
    }, 1800);
  }

  function saveToStorage(silent = false) {
    try {
      const payload = {
        mode: 'bedroom_walkable',
        worldW: W,
        worldH: H,
        rle: encodeRle(state.mask),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      state.hasCustom = true;
      state.dirty = false;
      if (!silent) toast('Area kamar tersimpan!');
      return true;
    } catch {
      if (!silent) toast('Gagal menyimpan area');
      return false;
    }
  }

  function copyData() {
    const payload = JSON.stringify({
      mode: 'bedroom_walkable',
      worldW: W,
      worldH: H,
      rle: encodeRle(state.mask),
    });
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(payload).then(
        () => toast('Data area disalin ke clipboard'),
        () => toast('Gagal menyalin data'),
      );
      return;
    }
    toast('Clipboard tidak tersedia');
  }

  function hasCustomMask() {
    return true;
  }

  function isWalkable(x, y) {
    const cx = Math.round(x);
    const cy = Math.round(y);
    if (cx < 0 || cx >= W || cy < 0 || cy >= H) return false;
    return state.mask[idx(cx, cy)] === 1;
  }

  function isFootprintWalkable(x, y) {
    const cy = Math.round(y);
    if (cy < 0 || cy >= H) return false;
    const x0 = Math.round(x - FOOT_RX);
    const x1 = Math.round(x + FOOT_RX);
    if (x0 < 0 || x1 >= W) return false;
    const row = cy * W;
    for (let xi = x0; xi <= x1; xi += 1) {
      if (state.mask[row + xi] !== 1) return false;
    }
    return true;
  }

  function advanceToEdge(xA, yA, xB, yB) {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 6; i += 1) {
      const mid = (lo + hi) * 0.5;
      if (isFootprintWalkable(xA + (xB - xA) * mid, yA + (yB - yA) * mid)) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return { x: xA + (xB - xA) * lo, y: yA + (yB - yA) * lo };
  }

  function resolvePosition(prevX, prevY, nextX, nextY) {
    const cx = Math.max(FOOT_RX, Math.min(W - 1 - FOOT_RX, nextX));
    const cy = Math.max(0, Math.min(H - 1, nextY));
    const clampedX = Math.abs(cx - nextX) > 0.001;
    const clampedY = Math.abs(cy - nextY) > 0.001;
    if (isFootprintWalkable(cx, cy)) {
      return { x: cx, y: cy, blockedX: clampedX, blockedY: clampedY };
    }
    if (isFootprintWalkable(cx, prevY)) {
      const edgeY = advanceToEdge(cx, prevY, cx, cy).y;
      return { x: cx, y: edgeY, blockedX: clampedX, blockedY: true };
    }
    if (isFootprintWalkable(prevX, cy)) {
      const edgeX = advanceToEdge(prevX, cy, cx, cy).x;
      return { x: edgeX, y: cy, blockedX: true, blockedY: clampedY };
    }
    if (isFootprintWalkable(prevX, prevY)) {
      const edgeX = advanceToEdge(prevX, prevY, cx, prevY).x;
      const edgeY = advanceToEdge(edgeX, prevY, edgeX, cy).y;
      return {
        x: edgeX,
        y: edgeY,
        blockedX: Math.abs(edgeX - nextX) > 0.01,
        blockedY: Math.abs(edgeY - nextY) > 0.01,
      };
    }
    // Jika MC terlanjur di luar area hijau (atau sebagian kaki keluar), cari posisi valid terdekat
    const px = Math.round(prevX);
    const py = Math.round(prevY);
    for (let r = 1; r <= 32; r += 1) {
      for (let dy = -r; dy <= r; dy += 1) {
        const y0 = py + dy;
        if (y0 < 0 || y0 >= H) continue;
        for (let dx = -r; dx <= r; dx += 1) {
          if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
          const x0 = px + dx;
          if (isFootprintWalkable(x0, y0)) {
            return { x: x0, y: y0, blockedX: true, blockedY: true };
          }
        }
      }
    }
    // Fallback jika area hijau yang dicat terlalu sempit untuk lebar kaki MC
    for (let r = 1; r <= 24; r += 1) {
      for (let dy = -r; dy <= r; dy += 1) {
        const y0 = py + dy;
        if (y0 < 0 || y0 >= H) continue;
        for (let dx = -r; dx <= r; dx += 1) {
          if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
          const x0 = px + dx;
          if (x0 >= 0 && x0 < W && state.mask[idx(x0, y0)] === 1) {
            return { x: x0, y: y0, blockedX: true, blockedY: true };
          }
        }
      }
    }
    return { x: prevX, y: prevY, blockedX: true, blockedY: true };
  }

  function ensureUI() {
    if (state.els && state.els.root.isConnected) return state.els;
    const stageEl = document.getElementById('game-stage');
    if (!stageEl) return null;

    const root = document.createElement('div');
    root.id = 'dev-walkable-root';
    root.className = 'dev-walkable-root';
    root.hidden = true;

    const canvas = document.createElement('canvas');
    canvas.className = 'dev-walkable-canvas';
    canvas.width = W;
    canvas.height = H;

    const preview = document.createElement('canvas');
    preview.className = 'dev-walkable-preview';
    preview.width = W;
    preview.height = H;

    const selBox = document.createElement('div');
    selBox.className = 'dev-walkable-selbox';
    selBox.hidden = true;

    const brushCursor = document.createElement('div');
    brushCursor.className = 'dev-walkable-brush-cursor';
    brushCursor.hidden = true;

    const toolbar = document.createElement('div');
    toolbar.id = 'dev-walkable-panel';
    toolbar.className = 'dev-walkable-panel';
    toolbar.innerHTML = `
      <div class="dev-walkable-row">
        <span class="dev-walkable-badge">MODE DEV</span>
        <span class="dev-walkable-info" id="dev-walkable-coords">MC: -, - | KURSOR: -, -</span>
        <span class="dev-walkable-warn" id="dev-walkable-warn" hidden>Tip: tekan FULL (16:9) agar 1:1 dengan MC</span>
      </div>
      <div class="dev-walkable-row">
        <button type="button" class="dev-btn dev-btn--paint is-active" data-tool="paint">HIJAU (JALAN)</button>
        <button type="button" class="dev-btn dev-btn--erase" data-tool="erase">HAPUS (BLOK)</button>
        <button type="button" class="dev-btn dev-btn--pan" data-tool="pan">GESER</button>
        <span class="dev-sep"></span>
        <button type="button" class="dev-btn is-active" data-shape="brush">KUAS</button>
        <button type="button" class="dev-btn" data-shape="rect">KOTAK</button>
        <span class="dev-sep"></span>
        <button type="button" class="dev-btn" data-size="2">2px</button>
        <button type="button" class="dev-btn is-active" data-size="5">5px</button>
        <button type="button" class="dev-btn" data-size="10">10px</button>
        <button type="button" class="dev-btn" data-size="16">16px</button>
        <span class="dev-sep"></span>
        <button type="button" class="dev-btn" id="dev-zoom-out" title="Zoom Out (Ctrl + -)">-</button>
        <button type="button" class="dev-btn" id="dev-zoom-reset" title="Reset Zoom (Ctrl + 0)">100%</button>
        <button type="button" class="dev-btn" id="dev-zoom-in" title="Zoom In (Ctrl + +)">+</button>
      </div>
      <div class="dev-walkable-row">
        <button type="button" class="dev-btn" id="dev-toggle-overlay">PREVIEW SAAT MAIN: OFF</button>
        <button type="button" class="dev-btn" id="dev-undo-btn" disabled>UNDO [Ctrl+Z]</button>
        <button type="button" class="dev-btn" id="dev-clear-btn">BERSIHKAN</button>
        <button type="button" class="dev-btn" id="dev-reset-btn">RESET</button>
        <button type="button" class="dev-btn" id="dev-copy-btn">COPY DATA</button>
        <button type="button" class="dev-btn dev-btn--save" id="dev-save-btn">SIMPAN</button>
        <button type="button" class="dev-btn dev-btn--done" id="dev-done-btn">TES JALAN</button>
      </div>
    `;

    root.appendChild(canvas);
    root.appendChild(preview);
    root.appendChild(selBox);
    stageEl.appendChild(root);
    // Letakkan toolbar di body agar tidak ikut ter-zoom saat #game-stage di-scale
    document.body.appendChild(toolbar);
    document.body.appendChild(brushCursor);

    state.ctx = canvas.getContext('2d');
    state.previewCtx = preview.getContext('2d');
    state.imgData = state.ctx.createImageData(W, H);

    state.els = {
      root,
      stageEl,
      canvas,
      preview,
      selBox,
      brushCursor,
      toolbar,
      coords: toolbar.querySelector('#dev-walkable-coords'),
      warn: toolbar.querySelector('#dev-walkable-warn'),
      overlayBtn: toolbar.querySelector('#dev-toggle-overlay'),
      undoBtn: toolbar.querySelector('#dev-undo-btn'),
      zoomResetBtn: toolbar.querySelector('#dev-zoom-reset'),
    };

    bindEvents();
    return state.els;
  }

  function markDirtyRect(x0, y0, x1, y1) {
    if (!state.dirtyRect) {
      state.dirtyRect = { x0, y0, x1, y1 };
      return;
    }
    const d = state.dirtyRect;
    if (x0 < d.x0) d.x0 = x0;
    if (y0 < d.y0) d.y0 = y0;
    if (x1 > d.x1) d.x1 = x1;
    if (y1 > d.y1) d.y1 = y1;
  }

  function writeMaskPixel(i, val, alpha) {
    state.mask[i] = val;
    if (!state.imgData) return;
    const p = i * 4;
    const data = state.imgData.data;
    if (val === 1) {
      data[p] = 0;
      data[p + 1] = 230;
      data[p + 2] = 80;
      data[p + 3] = alpha;
    } else {
      data[p + 3] = 0;
    }
  }

  function flushDirtyMask() {
    if (!state.ctx || !state.imgData) return;
    const alpha = state.open ? 165 : 115;
    if (state.lastAlpha !== alpha || (state.renderDirty && !state.dirtyRect)) {
      renderMask();
      return;
    }
    const d = state.dirtyRect;
    if (!d) return;
    const w = d.x1 - d.x0 + 1;
    const h = d.y1 - d.y0 + 1;
    state.ctx.putImageData(state.imgData, 0, 0, d.x0, d.y0, w, h);
    state.dirtyRect = null;
    state.renderDirty = false;
  }

  function getBrushOrigin(cell, size) {
    const r = Math.max(1, size);
    const gx = Number.isFinite(cell.gx) ? cell.gx : cell.x + 0.5;
    const gy = Number.isFinite(cell.gy) ? cell.gy : cell.y + 0.5;
    return {
      x0: Math.round(gx - r * 0.5),
      y0: Math.round(gy - r * 0.5),
      r,
    };
  }

  function paintBrushBox(x0, y0, r, val) {
    const cx0 = Math.max(0, x0);
    const cy0 = Math.max(0, y0);
    const cx1 = Math.min(W - 1, x0 + r - 1);
    const cy1 = Math.min(H - 1, y0 + r - 1);
    if (cx0 > cx1 || cy0 > cy1) return;
    const alpha = state.open ? 165 : 115;
    for (let y = cy0; y <= cy1; y += 1) {
      const row = y * W;
      for (let x = cx0; x <= cx1; x += 1) {
        writeMaskPixel(row + x, val, alpha);
      }
    }
    markDirtyRect(cx0, cy0, cx1, cy1);
    state.dirty = true;
    state.hasCustom = true;
  }

  function paintLine(a, b, val) {
    const r = Math.max(1, state.brushSize);
    const ba = getBrushOrigin(a, r);
    const bb = getBrushOrigin(b, r);
    const steps = Math.max(Math.abs(bb.x0 - ba.x0), Math.abs(bb.y0 - ba.y0), 1);
    for (let i = 0; i <= steps; i += 1) {
      const x0 = Math.round(ba.x0 + ((bb.x0 - ba.x0) * i) / steps);
      const y0 = Math.round(ba.y0 + ((bb.y0 - ba.y0) * i) / steps);
      paintBrushBox(x0, y0, r, val);
    }
  }

  function paintRect(a, b, val) {
    const x0 = Math.max(0, Math.min(a.x, b.x));
    const y0 = Math.max(0, Math.min(a.y, b.y));
    const x1 = Math.min(W - 1, Math.max(a.x, b.x));
    const y1 = Math.min(H - 1, Math.max(a.y, b.y));
    for (let y = y0; y <= y1; y += 1) {
      const row = y * W;
      for (let x = x0; x <= x1; x += 1) {
        state.mask[row + x] = val;
      }
    }
    state.dirty = true;
    state.renderDirty = true;
    state.hasCustom = true;
  }

  function renderMask() {
    if (!state.ctx || !state.imgData) return;
    const data = state.imgData.data;
    const mask = state.mask;
    const alpha = state.open ? 165 : 115;
    for (let i = 0; i < SIZE; i += 1) {
      const p = i * 4;
      if (mask[i] === 1) {
        data[p] = 0;
        data[p + 1] = 230;
        data[p + 2] = 80;
        data[p + 3] = alpha;
      } else {
        data[p + 3] = 0;
      }
    }
    state.ctx.putImageData(state.imgData, 0, 0);
    state.dirtyRect = null;
    state.renderDirty = false;
    state.lastAlpha = alpha;
  }

  function renderPreview(cachedCanvasRect) {
    if (!state.previewCtx || !state.els) return;
    const ctx = state.previewCtx;
    ctx.clearRect(0, 0, W, H);
    if (!state.open) return;

    const scene = PG.activeScene;
    if (scene && scene.player) {
      const mx = Math.round(scene.player.x);
      const my = Math.round(scene.playerGroundY);
      // Tampilkan lebar kaki kolisi MC [mx - FOOT_RX .. mx + FOOT_RX] di my
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(mx - FOOT_RX, my, FOOT_RX * 2 + 1, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(mx, my - 1, 1, 3);
    }

    const showRect =
      state.open && state.drawing && state.shape === 'rect' && state.rectStart && state.rectEnd;
    if (showRect) {
      if (state.els.brushCursor) state.els.brushCursor.hidden = true;
      const x0 = Math.min(state.rectStart.x, state.rectEnd.x);
      const y0 = Math.min(state.rectStart.y, state.rectEnd.y);
      const rw = Math.abs(state.rectEnd.x - state.rectStart.x) + 1;
      const rh = Math.abs(state.rectEnd.y - state.rectStart.y) + 1;
      const r = scene && scene.bedroomImgRect;
      if (state.els.selBox && r) {
        const sx = r.width / W;
        const sy = r.height / H;
        const left = Math.round(r.left + x0 * sx);
        const top = Math.round(r.top + y0 * sy);
        const width = Math.max(2, Math.round(rw * sx));
        const height = Math.max(2, Math.round(rh * sy));
        const box = state.els.selBox;
        box.hidden = false;
        box.classList.toggle('is-erase', state.drawMode === 'erase');
        box.style.left = `${left}px`;
        box.style.top = `${top}px`;
        box.style.width = `${width}px`;
        box.style.height = `${height}px`;
        box.dataset.size = `${rw}×${rh}`;
      }
      // Tetap gambar juga di canvas preview sebagai cadangan presisi piksel
      ctx.fillStyle =
        state.drawMode === 'paint' ? 'rgba(0, 230, 80, 0.25)' : 'rgba(239, 68, 68, 0.35)';
      ctx.fillRect(x0, y0, rw, rh);
    } else {
      if (state.els.selBox) state.els.selBox.hidden = true;
      if (state.tool !== 'pan' && state.hoverCell && state.shape === 'brush') {
        const { x0, y0, r } = getBrushOrigin(state.hoverCell, state.brushSize);
        // Sorotan presisi piksel di grid target agar hasil klik 100% terprediksi
        ctx.fillStyle =
          state.tool === 'paint' ? 'rgba(0, 230, 80, 0.28)' : 'rgba(239, 68, 68, 0.34)';
        ctx.fillRect(x0, y0, r, r);
        if (state.els.brushCursor) {
          const rect = cachedCanvasRect || state.els.canvas.getBoundingClientRect();
          const sx = rect.width / W;
          const sy = rect.height / H;
          const wPx = Math.max(2, r * sx);
          const hPx = Math.max(2, r * sy);
          const sizeKey = `${wPx.toFixed(1)},${hPx.toFixed(1)}`;
          const cursorEl = state.els.brushCursor;
          cursorEl.classList.toggle('is-erase', state.tool === 'erase');
          if (state.lastCursorSizeKey !== sizeKey) {
            state.lastCursorSizeKey = sizeKey;
            cursorEl.style.width = `${wPx.toFixed(1)}px`;
            cursorEl.style.height = `${hPx.toFixed(1)}px`;
          }
          // Bingkai kursor bergerak smooth mengikuti kursor asli tanpa snap kaku
          const pt = state.lastPointerClient;
          const cx = pt ? pt.x : rect.left + (x0 + r * 0.5) * sx;
          const cy = pt ? pt.y : rect.top + (y0 + r * 0.5) * sy;
          cursorEl.style.transform = `translate3d(${(cx - wPx * 0.5).toFixed(1)}px, ${(cy - hPx * 0.5).toFixed(1)}px, 0)`;
          cursorEl.hidden = false;
        }
      } else {
        if (state.els.brushCursor) state.els.brushCursor.hidden = true;
        if (state.tool !== 'pan' && state.hoverCell && state.shape === 'rect') {
          const hx = state.hoverCell.x;
          const hy = state.hoverCell.y;
          ctx.fillStyle = state.tool === 'paint' ? '#80ffaa' : '#fca5a5';
          ctx.fillRect(hx - 2, hy, 5, 1);
          ctx.fillRect(hx, hy - 2, 1, 5);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(hx, hy, 1, 1);
        }
      }
    }

    if (state.els.coords) {
      const mcText =
        scene && scene.player
          ? `${scene.player.x.toFixed(1)}, ${scene.playerGroundY.toFixed(1)}`
          : '-, -';
      const curText = state.hoverCell ? `${state.hoverCell.x}, ${state.hoverCell.y}` : '-, -';
      const sizeText =
        state.shape === 'brush' ? ` | KUAS: ${state.brushSize}×${state.brushSize}px` : ' | KOTAK';
      state.els.coords.textContent = `MC: ${mcText} | KURSOR: ${curText}${sizeText}`;
    }
  }

  function pointerToCell(event, cachedRect) {
    const rect = cachedRect || state.els.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const gx = Math.max(0, Math.min(W, ((event.clientX - rect.left) / rect.width) * W));
    const gy = Math.max(0, Math.min(H, ((event.clientY - rect.top) / rect.height) * H));
    return {
      x: Math.max(0, Math.min(W - 1, Math.floor(gx))),
      y: Math.max(0, Math.min(H - 1, Math.floor(gy))),
      gx,
      gy,
    };
  }

  function pushSnapshot(snap) {
    if (!snap) return;
    state.undoStack.push(snap);
    if (state.undoStack.length > MAX_UNDO) {
      state.undoStack.shift();
    }
    syncButtons();
  }

  function snapshotChanged(snap) {
    if (!snap || !snap.mask) return false;
    const prev = snap.mask;
    const cur = state.mask;
    for (let i = 0; i < SIZE; i += 1) {
      if (prev[i] !== cur[i]) return true;
    }
    return snap.hasCustom !== state.hasCustom;
  }

  function undo() {
    if (state.drawing) return false;
    const snap = state.undoStack.pop();
    if (!snap) {
      toast('Tidak ada goresan untuk di-undo');
      return false;
    }
    state.mask.set(snap.mask);
    state.hasCustom = snap.hasCustom;
    state.dirty = true;
    state.renderDirty = true;
    renderMask();
    renderPreview();
    syncButtons();
    toast('Undo goresan');
    return true;
  }

  function clampPan() {
    const stageEl = state.els && state.els.stageEl;
    if (!stageEl) return;
    const w = stageEl.clientWidth || 1;
    const h = stageEl.clientHeight || 1;
    const scaledW = w * state.zoom;
    const scaledH = h * state.zoom;
    // Sisakan minimal 120px area terlihat agar panggung tidak hilang, tapi tetap bebas digeser ke tengah layar
    const keepX = Math.min(120, scaledW * 0.5);
    const keepY = Math.min(120, scaledH * 0.5);
    const minX = keepX - scaledW;
    const maxX = w - keepX;
    const minY = keepY - scaledH;
    const maxY = h - keepY;
    state.panX = Math.max(minX, Math.min(maxX, state.panX));
    state.panY = Math.max(minY, Math.min(maxY, state.panY));
  }

  function getZoomTargets() {
    const els = state.els;
    if (!els || !els.stageEl) return [];
    const stageEl = els.stageEl;
    const targets = [];
    const bgLayer = stageEl.querySelector(':scope > .bg-layer');
    if (bgLayer) targets.push(bgLayer);
    const gameCanvas = stageEl.querySelector(':scope > canvas');
    if (gameCanvas) targets.push(gameCanvas);
    if (els.root) targets.push(els.root);
    return targets;
  }

  function applyZoomTransform() {
    const stageEl = state.els && state.els.stageEl;
    if (!stageEl) return;
    // Jangan pernah mentransform #game-stage langsung karena Phaser.Scale.RESIZE
    // membaca parent.getBoundingClientRect() sehingga memicu resize/double-zoom.
    stageEl.style.transformOrigin = '';
    stageEl.style.transform = '';
    const targets = getZoomTargets();
    if (!state.open) {
      state.zoom = 1;
      state.panX = 0;
      state.panY = 0;
      targets.forEach((el) => {
        el.style.transformOrigin = '';
        el.style.transform = '';
      });
    } else {
      const transform = `translate3d(${state.panX.toFixed(1)}px, ${state.panY.toFixed(1)}px, 0) scale(${state.zoom.toFixed(3)})`;
      targets.forEach((el) => {
        el.style.transformOrigin = '0 0';
        el.style.transform = transform;
      });
    }
    if (state.els.zoomResetBtn) {
      state.els.zoomResetBtn.textContent = `${Math.round(state.zoom * 100)}%`;
    }
  }

  function setZoomAt(nextZoom, clientX, clientY) {
    const stageEl = state.els && state.els.stageEl;
    if (!stageEl) return;
    const clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom));
    if (Math.abs(clamped - state.zoom) < 0.001) return;
    const rect = stageEl.getBoundingClientRect();
    const anchorX = Number.isFinite(clientX) ? clientX : rect.left + rect.width * 0.5;
    const anchorY = Number.isFinite(clientY) ? clientY : rect.top + rect.height * 0.5;
    const localX = (anchorX - rect.left - state.panX) / state.zoom;
    const localY = (anchorY - rect.top - state.panY) / state.zoom;
    state.zoom = clamped;
    state.panX = anchorX - rect.left - localX * state.zoom;
    state.panY = anchorY - rect.top - localY * state.zoom;
    clampPan();
    applyZoomTransform();
    renderPreview();
  }

  function zoomBy(factor, clientX, clientY) {
    const pt =
      Number.isFinite(clientX) && Number.isFinite(clientY)
        ? { x: clientX, y: clientY }
        : state.lastPointerClient;
    setZoomAt(state.zoom * factor, pt ? pt.x : NaN, pt ? pt.y : NaN);
  }

  function resetZoom() {
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    applyZoomTransform();
    renderPreview();
  }

  function syncButtons() {
    if (!state.els) return;
    const { toolbar, overlayBtn, undoBtn, zoomResetBtn } = state.els;
    toolbar.querySelectorAll('[data-tool]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tool === state.tool);
    });
    toolbar.querySelectorAll('[data-shape]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.shape === state.shape);
    });
    toolbar.querySelectorAll('[data-size]').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.size) === state.brushSize);
    });
    if (overlayBtn) {
      overlayBtn.textContent = `PREVIEW SAAT MAIN: ${state.showInGame ? 'ON' : 'OFF'}`;
      overlayBtn.classList.toggle('is-active', state.showInGame);
    }
    if (undoBtn) {
      undoBtn.disabled = state.undoStack.length === 0;
      undoBtn.textContent =
        state.undoStack.length > 0 ? `UNDO (${state.undoStack.length}) [Ctrl+Z]` : 'UNDO [Ctrl+Z]';
    }
    if (zoomResetBtn) {
      zoomResetBtn.textContent = `${Math.round(state.zoom * 100)}%`;
    }
    if (state.els.root) {
      state.els.root.classList.toggle('is-pan-mode', state.tool === 'pan');
      state.els.root.classList.toggle('is-panning', state.panning);
      state.els.root.classList.toggle(
        'is-brush-mode',
        state.tool !== 'pan' && state.shape === 'brush',
      );
    }
  }

  function bindEvents() {
    const { canvas, toolbar } = state.els;

    canvas.addEventListener('contextmenu', (event) => {
      event.preventDefault();
    });

    canvas.addEventListener('pointerdown', (event) => {
      if (!state.open) return;
      event.preventDefault();
      event.stopPropagation();
      state.lastPointerClient = { x: event.clientX, y: event.clientY };
      if (event.button === 1 || (event.button === 0 && state.tool === 'pan')) {
        canvas.setPointerCapture(event.pointerId);
        state.panning = true;
        state.panStart = {
          x: event.clientX,
          y: event.clientY,
          panX: state.panX,
          panY: state.panY,
        };
        if (state.els && state.els.root) state.els.root.classList.add('is-panning');
        return;
      }
      const cell = pointerToCell(event);
      if (!cell) return;
      canvas.setPointerCapture(event.pointerId);
      state.drawing = true;
      state.strokeSnapshot = { mask: new Uint8Array(state.mask), hasCustom: state.hasCustom };
      state.drawMode = event.button === 2 ? 'erase' : state.tool;
      state.lastCell = cell;
      state.hoverCell = cell;
      if (state.shape === 'rect') {
        state.rectStart = cell;
        state.rectEnd = cell;
      } else {
        const box = getBrushOrigin(cell, state.brushSize);
        paintBrushBox(box.x0, box.y0, box.r, state.drawMode === 'paint' ? 1 : 0);
        flushDirtyMask();
      }
      renderPreview();
    });

    canvas.addEventListener('pointermove', (event) => {
      if (!state.open) return;
      state.lastPointerClient = { x: event.clientX, y: event.clientY };
      if (state.panning && state.panStart) {
        event.preventDefault();
        state.panX = state.panStart.panX + (event.clientX - state.panStart.x);
        state.panY = state.panStart.panY + (event.clientY - state.panStart.y);
        clampPan();
        applyZoomTransform();
        return;
      }
      const rect = state.els.canvas.getBoundingClientRect();
      const cell = pointerToCell(event, rect);
      if (!cell) return;
      state.hoverCell = cell;
      if (state.drawing) {
        event.preventDefault();
        if (state.shape === 'rect') {
          state.rectEnd = cell;
        } else {
          const val = state.drawMode === 'paint' ? 1 : 0;
          const samples =
            typeof event.getCoalescedEvents === 'function' ? event.getCoalescedEvents() : null;
          if (samples && samples.length > 0) {
            for (let i = 0; i < samples.length; i += 1) {
              const sc = pointerToCell(samples[i], rect);
              if (!sc) continue;
              paintLine(state.lastCell || sc, sc, val);
              state.lastCell = sc;
            }
          } else {
            paintLine(state.lastCell || cell, cell, val);
            state.lastCell = cell;
          }
          flushDirtyMask();
        }
      }
      renderPreview(rect);
    });

    const finishStroke = (event) => {
      if (state.panning) {
        state.panning = false;
        state.panStart = null;
        if (state.els && state.els.root) state.els.root.classList.remove('is-panning');
        if (event && event.pointerId != null && canvas.hasPointerCapture(event.pointerId)) {
          canvas.releasePointerCapture(event.pointerId);
        }
        return;
      }
      if (!state.drawing) return;
      if (state.shape === 'rect' && state.rectStart && state.rectEnd) {
        paintRect(state.rectStart, state.rectEnd, state.drawMode === 'paint' ? 1 : 0);
        renderMask();
      }
      if (state.strokeSnapshot && snapshotChanged(state.strokeSnapshot)) {
        pushSnapshot(state.strokeSnapshot);
      }
      state.strokeSnapshot = null;
      state.drawing = false;
      state.lastCell = null;
      state.rectStart = null;
      state.rectEnd = null;
      if (event && event.pointerId != null && canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
      renderPreview();
    };

    window.addEventListener(
      'wheel',
      (event) => {
        if (!state.open) return;
        event.preventDefault();
        if (event.ctrlKey || event.metaKey) {
          // Zoom halus proporsional mengikuti besar delta scroll (nyaman untuk mouse & trackpad)
          const clampedDelta = Math.max(-180, Math.min(180, event.deltaY));
          const factor = Math.exp(-clampedDelta * 0.004);
          setZoomAt(state.zoom * factor, event.clientX, event.clientY);
        } else if (event.shiftKey) {
          const deltaX = event.deltaX || event.deltaY;
          state.panX -= deltaX;
          clampPan();
          applyZoomTransform();
        } else {
          state.panX -= event.deltaX;
          state.panY -= event.deltaY;
          clampPan();
          applyZoomTransform();
        }
      },
      { passive: false },
    );

    canvas.addEventListener('pointerup', finishStroke);
    canvas.addEventListener('pointercancel', finishStroke);
    canvas.addEventListener('pointerleave', () => {
      if (!state.drawing) {
        state.hoverCell = null;
        renderPreview();
      }
    });

    toolbar.addEventListener('pointerdown', (event) => {
      event.stopPropagation();
    });

    toolbar.addEventListener('click', (event) => {
      const btn = event.target.closest('button');
      if (!btn) return;
      btn.blur();
      if (btn.dataset.tool) {
        state.tool = btn.dataset.tool;
        if (btn.dataset.tool !== 'pan') {
          state.lastDrawTool = btn.dataset.tool;
        }
        syncButtons();
        renderPreview();
        return;
      }
      if (btn.dataset.shape) {
        state.shape = btn.dataset.shape;
        if (state.tool === 'pan') {
          state.tool = state.lastDrawTool || 'paint';
        }
        syncButtons();
        renderPreview();
        return;
      }
      if (btn.dataset.size) {
        state.brushSize = Number(btn.dataset.size) || 5;
        state.shape = 'brush';
        if (state.tool === 'pan') {
          state.tool = state.lastDrawTool || 'paint';
        }
        syncButtons();
        renderPreview();
        return;
      }
      if (btn.id === 'dev-toggle-overlay') {
        state.showInGame = !state.showInGame;
        syncButtons();
        return;
      }
      if (btn.id === 'dev-zoom-in') {
        zoomBy(1.25);
        return;
      }
      if (btn.id === 'dev-zoom-out') {
        zoomBy(1 / 1.25);
        return;
      }
      if (btn.id === 'dev-zoom-reset') {
        resetZoom();
        return;
      }
      if (btn.id === 'dev-undo-btn') {
        undo();
        return;
      }
      if (btn.id === 'dev-clear-btn') {
        const snap = { mask: new Uint8Array(state.mask), hasCustom: state.hasCustom };
        state.mask.fill(0);
        state.hasCustom = true;
        if (snapshotChanged(snap)) pushSnapshot(snap);
        state.dirty = true;
        state.renderDirty = true;
        renderMask();
        renderPreview();
        toast('Area dikosongkan');
        return;
      }
      if (btn.id === 'dev-reset-btn') {
        const snap = { mask: new Uint8Array(state.mask), hasCustom: state.hasCustom };
        fillDefaultMask(state.mask);
        state.hasCustom = false;
        if (snapshotChanged(snap)) pushSnapshot(snap);
        state.dirty = false;
        state.renderDirty = true;
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          // ignore
        }
        renderMask();
        renderPreview();
        toast('Area direset ke default');
        return;
      }
      if (btn.id === 'dev-copy-btn') {
        copyData();
        return;
      }
      if (btn.id === 'dev-save-btn') {
        saveToStorage();
        return;
      }
      if (btn.id === 'dev-done-btn') {
        closeEditor();
      }
    });
  }

  function syncOverlay() {
    const scene = PG.activeScene;
    const inBedroom = Boolean(scene && scene.inBedroom);
    const shouldShow = inBedroom && (state.open || state.showInGame);
    if (!shouldShow) {
      if (state.els) {
        state.els.root.hidden = true;
        state.els.toolbar.hidden = true;
        if (state.els.brushCursor) state.els.brushCursor.hidden = true;
      }
      return;
    }
    const els = ensureUI();
    if (!els) return;
    els.root.hidden = false;
    els.root.classList.toggle('is-editing', state.open);
    // Pastikan overlay ikut disembunyikan saat keluar kamar
    if (!state.open && state.els) {
      state.els.canvas.style.pointerEvents = 'none';
    }
    els.toolbar.hidden = !state.open;

    const r = scene && scene.bedroomImgRect;
    if (r) {
      const rectKey = `${r.left},${r.top},${r.width},${r.height},${state.open ? 1 : 0}`;
      if (state.lastRectKey !== rectKey) {
        state.lastRectKey = rectKey;
        const style = `width:${r.width}px;height:${r.height}px;transform:translate3d(${r.left}px,${r.top}px,0);`;
        els.canvas.style.cssText = `${style}pointer-events:${state.open ? 'auto' : 'none'};`;
        els.preview.style.cssText = style;
      }
      if (els.warn) els.warn.hidden = !r.mismatch;
    } else {
      els.canvas.style.pointerEvents = state.open ? 'auto' : 'none';
    }
    if (state.ctx && state.imgData) {
      const alpha = state.open ? 165 : 115;
      if (state.renderDirty || state.lastAlpha !== alpha) {
        renderMask();
      }
    }
    renderPreview();
  }

  function openEditor() {
    const scene = PG.activeScene;
    if (!scene || !scene.inBedroom) {
      toast('Masuk ke dalam kamar dulu untuk edit area');
      return;
    }
    const els = ensureUI();
    if (!els) return;
    state.open = true;
    state.drawing = false;
    if (PG.dom && PG.dom.pauseScreen) PG.dom.pauseScreen.hidden = true;
    syncButtons();
    syncOverlay();
    toast('Klik/drag untuk warnai hijau (klik kanan = hapus)');
  }

  function closeEditor(keepPaused = false) {
    if (!state.open) return;
    state.open = false;
    state.drawing = false;
    state.panning = false;
    state.panStart = null;
    state.hoverCell = null;
    resetZoom();
    if (state.els && state.els.selBox) state.els.selBox.hidden = true;
    if (state.els && state.els.brushCursor) state.els.brushCursor.hidden = true;
    if (state.dirty) {
      saveToStorage();
    }
    syncOverlay();
    const scene = PG.activeScene;
    if (!keepPaused && scene && scene.isPaused && scene.resumeGame) {
      scene.resumeGame();
    }
  }

  function isOpen() {
    return state.open;
  }

  function togglePan() {
    if (!state.open) return;
    if (state.tool === 'pan') {
      state.tool = state.lastDrawTool || 'paint';
      state.shape = 'brush';
      state.panning = false;
      state.panStart = null;
    } else {
      state.tool = 'pan';
    }
    syncButtons();
    renderPreview();
  }

  loadFromStorage();

  PG.devWalkable = {
    openEditor,
    closeEditor,
    isOpen,
    togglePan,
    undo,
    zoomBy,
    resetZoom,
    syncOverlay,
    hasCustomMask,
    isWalkable,
    resolvePosition,
    saveToStorage,
    copyData,
    getState: () => state,
  };
})();
