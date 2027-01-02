/* Modulo Design: tela libera, livelli, oggetti trasformabili, strumenti da disegno, riferimento, texture. */
(() => {
  const TOOLS = [["pen","●","Pennello"],["erase","◌","Gomma"],["line","╱","Linea"],["rect","□","Rettangolo"],["oval","○","Cerchio"],["poly","⬡","Poligono (scegli i lati)"],["arrow","→","Freccia"],["fill","▰","Secchiello"],["pick","⌖","Contagocce"],["select","⬚","Seleziona un pezzo, poi spostalo, ridimensionalo o ruotalo"],["move","✥","Sposta tutto il livello"]];
  const GUIDES = [["ruler","📏","Righello: il pennello segue il bordo"],["square","📐","Squadretta"],["protractor","◓","Goniometro"],["compass","⊚","Compasso: il pennello segue il cerchio"]];
  const BASE = ["#000000","#ffffff","#e53935","#fb8c00","#fdd835","#43a047","#1e88e5","#8e24aa","#ec407a","#6d4c41"];
  const poly = (n, r2 = 1) => Array.from({ length: r2 === 1 ? n : n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / (r2 === 1 ? n : n * 2), r = 48 * (i % 2 ? r2 : 1); return `${i ? "L" : "M"}${50 + r * Math.cos(a)} ${50 + r * Math.sin(a)}`; }).join("") + "Z";
  const SHAPES = [
    "M5 40H60V20L97 50L60 80V60H5Z","M95 40H40V20L3 50L40 80V60H95Z","M40 95V40H20L50 3L80 40H60V95Z","M40 5V60H20L50 97L80 60H60V5Z",
    "M3 50L30 25V40H70V25L97 50L70 75V60H30V75Z","M10 90C10 40 40 25 65 25V8L97 38L65 68V50C40 50 22 60 10 90Z","M5 20L45 50L5 80L20 50ZM50 20L95 50L50 80L68 50Z",
    poly(3), poly(4), poly(5), poly(6), poly(8), poly(5,.45), poly(4,.4), poly(8,.7), poly(12,.75), poly(16,.55),
    "M50 90C-20 45 15 -5 50 28C85 -5 120 45 50 90Z","M35 5H65V35H95V65H65V95H35V65H5V35H35Z","M5 55L20 40L40 60L80 15L95 30L40 90Z","M20 8L50 38L80 8L92 20L62 50L92 80L80 92L50 62L20 92L8 80L38 50L8 20Z",
    "M5 10H95V70H50L25 95L30 70H5Z","M25 75C0 75 0 40 25 40C25 10 70 10 72 38C100 35 102 75 75 75Z","M55 3L15 58H45L35 97L85 38H55L70 3Z","M50 5C90 5 95 75 50 95C5 75 10 5 50 5Z","M70 8C20 0 0 60 30 85C55 105 90 90 95 65C50 85 30 40 70 8Z","M5 75L10 20L33 50L50 10L67 50L90 20L95 75Z","M50 3L90 18V50C90 75 70 90 50 97C30 90 10 75 10 50V18Z"
  ];
  const EMOJI = "😀 😂 😍 😎 😡 😭 😱 🤔 ◌ 💀 👽 🤖 👍 👎 👑 💎 ⭐ 🔥 💧 ⚡ ❄️ ☀️ 🌙 🌳 🌵 🍄 🌸 🍎 🍕 🐱 🐶 🐉 🕷️ 🦇 ⚔️ 🛡️ 🏹 💣 🔑 🚪 🏠 🏰 🚗 🚀 🎮 🎲 🎁 💰 ❤️ 💔 ❓ ❗ ✅ ❌".split(" ");
  const canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
  const layer = name => ({ name, visible: true, locked: false, opacity: 1, png: "" });
  const load = src => new Promise(ok => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const fileImage = async file => { const u = URL.createObjectURL(file), i = await load(u); URL.revokeObjectURL(u); return i; };
  const btn = (text, title, fn, cls) => Object.assign(document.createElement("button"), { textContent: text, title, onclick: fn, className: cls || "" });
  let clipboard = null;

  // Rende trasparente lo sfondo partendo dai bordi (funziona con sfondi abbastanza uniformi)
  function removeBg(c, tol) {
    const w = c.width, h = c.height, x = c.getContext("2d"), img = x.getImageData(0, 0, w, h), d = img.data;
    const corners = [0, w - 1, w * (h - 1), w * h - 1].map(p => [...d.slice(p * 4, p * 4 + 4)]);
    const seen = new Uint8Array(w * h), stack = [];
    for (let i = 0; i < w; i++) stack.push(i, w * (h - 1) + i);
    for (let i = 0; i < h; i++) stack.push(i * w, i * w + w - 1);
    let removed = 0;
    while (stack.length) {
      const p = stack.pop();
      if (seen[p]) continue;
      seen[p] = 1;
      if (!d[p * 4 + 3] || !corners.some(k => k[3] && Math.hypot(d[p*4] - k[0], d[p*4+1] - k[1], d[p*4+2] - k[2]) <= tol)) continue;
      d[p * 4 + 3] = 0; removed++;
      if (p % w) stack.push(p - 1);
      if (p % w < w - 1) stack.push(p + 1);
      if (p >= w) stack.push(p - w);
      if (p < w * (h - 1)) stack.push(p + w);
    }
    x.putImageData(img, 0, 0);
    return removed;
  }

  C14.modules.design = {
    init: () => ({ w: 64, h: 64, layers: [layer("Livello 1")], active: 0, palette: BASE, ref: null }),
    help:[...TOOLS.map(t=>[t[1],t[2]]),...GUIDES.map(g=>[g[1],g[2]+". Trascina il punto rosso per spostarlo e il blu per regolare misura o rotazione"]),["Vista tela","La tela si adatta tutta al riquadro. Usa la rotella o il cursore Zoom per ingrandire; clicca la tela e usa WASD per spostare la vista. Adatta tela ripristina la vista completa."],["Deforma immagine","Seleziona o importa un’immagine, premi Deforma a griglia e trascina i nodi gialli per piegare le parti. Ripremi il pulsante per tornare alla forma rettangolare; Fissa applica la deformazione al livello."],["Texture","Salva i disegni come texture oppure applica le texture dalla libreria condivisa con Modelling."],["ROB","ROB riceve il progetto strutturato. Attiva Permetti Modifica e controlla la proposta prima di applicarla."]],
    mount(root, data, commit, api) {
      root.innerHTML = `
        <div class="panel tools2"></div>
        <div class="panel opts">
          <input type="color" class="color" value="#000000" aria-label="Colore">
          <label title="Spessore del pennello in pixel">Spessore <input type="range" class="width" min="1" max="40" value="1"><input type="number" class="widthpx" min="1" max="40" value="1" aria-label="Spessore in pixel"> px</label>
          <label title="Ruota colori">Ruota colori <input type="color" class="wheel" value="#000000" aria-label="Ruota colori"></label>
          <label title="Opacità">◐ <input type="range" class="alpha" min="5" max="100" value="100"></label>
          <label title="Lati del poligono">⬠ <input type="number" class="sides" min="3" max="12" value="5"></label>
          <label><input type="checkbox" class="filled"> Pieno</label>
          <label title="Simmetria"><input type="checkbox" class="mirror"> ⇆</label>
          <label title="Angoli a scatti di 45°"><input type="checkbox" class="snap"> 45°</label>
          <label title="Griglia"><input type="checkbox" class="gridon" checked> ▦</label>
          <label title="Zoom tela">Zoom <input type="range" class="zoom" min="50" max="600" value="100"><span class="zoomvalue">100%</span></label><button class="fitview" title="Mostra tutta la tela">Adatta tela</button><span class="panhelp">Fuoco sulla tela: WASD sposta la vista</span>
        </div>
        <div class="panel swatches"></div>
        <div class="panel floatbar hidden"><b>Oggetto:</b><label><input type="checkbox" class="free"> Deforma liberamente</label></div>
        <div class="design">
          <div class="board" tabindex="0" aria-label="Area tela: usa WASD per spostare la vista e la rotella per zoomare"><canvas class="view" aria-label="Tela"></canvas></div>
          <div class="layers">
            <div class="panel"><input type="number" class="cw" min="8" max="1024" aria-label="Larghezza">×<input type="number" class="ch" min="8" max="1024" aria-label="Altezza">
              <select class="preset" aria-label="Formati"><option value="">Formati…</option>${["16x16","32x32","64x64","256x256","512x512","1024x1024","640x360","360x640","800x600"].map(v => `<option>${v}</option>`).join("")}</select></div>
            <div class="rows"></div>
            <div class="panel actions"></div>
            <div class="panel"><label title="Tolleranza rimozione sfondo">✂️ <input type="range" class="tol" min="5" max="150" value="40"></label><label><input type="checkbox" class="white"> PNG su bianco</label></div>
            <div class="refbox panel hidden"><b>👻 Riferimento</b>
              <label>Trasparenza <input type="range" class="ro" min="5" max="100"></label><label>Grandezza <input type="range" class="rs" min="10" max="400"></label>
              <label>↔ <input type="range" class="rx" min="-100" max="100"></label><label>↕ <input type="range" class="ry" min="-100" max="100"></label></div>
            <details class="elements"><summary>🧩 Elementi (${SHAPES.length + EMOJI.length})</summary><div class="elgrid"></div></details>
            <details class="textures"><summary>🧱 Texture salvate</summary><div class="texlist"></div></details>
          </div>
        </div>
        <input type="file" class="hidden imgpick" accept="image/*"><input type="file" class="hidden refpick" accept="image/*">`;
      const q = s => root.querySelector(s), view = q(".view"), vx = view.getContext("2d"); view.tabIndex=0;
      let state, pics = [], refImg = null, tool = "pen", drag = null, float = null, guide = null, stamp = 0, k = 1, viewZoom = 100;

      async function update(d) {
        const mine = ++stamp;
        const w = d.w || d.size, h = d.h || d.size;
        const [images, ref] = await Promise.all([Promise.all(d.layers.map(l => load(l.png))), load(d.ref?.png)]);
        if (mine !== stamp) return;
        state = structuredClone(d); state.w = w; state.h = h; delete state.size;
        state.active = Math.min(state.active, state.layers.length - 1);
        pics = images.map(img => { const c = canvas(w, h); if (img) c.getContext("2d").drawImage(img, 0, 0); return c; });
        refImg = ref; float = null; drag = null;
        resize(); panels(); draw();
      }
      function resize() {
        k = Math.max(1, Math.floor(768 / Math.max(state.w, state.h)));
        view.width = state.w * k; view.height = state.h * k;
        q(".cw").value = state.w; q(".ch").value = state.h;
        const board = q(".board"), fit = Math.min((board.clientWidth - 24) / view.width, (board.clientHeight - 24) / view.height);
        const scale = Math.max(.05, fit) * viewZoom / 100, width = view.width * scale, height = view.height * scale;
        view.style.width = width + "px"; view.style.height = height + "px";
        view.style.marginLeft = width < board.clientWidth ? Math.max(0, (board.clientWidth - width) / 2) + "px" : "0px";
        view.style.marginTop = height < board.clientHeight ? Math.max(0, (board.clientHeight - height) / 2) + "px" : "0px";
        q(".zoom").value = viewZoom; q(".zoomvalue").textContent = viewZoom + "%";
      }
      const save = () => commit(structuredClone(state));
      function keep(i = state.active) { state.layers[i].png = pics[i].toDataURL(); save(); draw(); }
      const locked = () => { const l = state.layers[state.active]; if (l.locked || !l.visible) { api.toast("Livello bloccato o nascosto"); return true; } return false; };

      /* ----- disegno a schermo ----- */
      function compose(t, scale) {
        t.imageSmoothingEnabled = false;
        state.layers.forEach((l, i) => {
          if (!l.visible) return;
          let pic = pics[i];
          if (drag?.stroke && i === state.active) {
            pic = canvas(state.w, state.h);
            const x = pic.getContext("2d");
            x.drawImage(pics[i], 0, 0); paintStroke(x);
          }
          t.globalAlpha = l.opacity;
          t.drawImage(pic, 0, 0, state.w * scale, state.h * scale);
        });
        t.globalAlpha = 1;
      }
      function paintStroke(x) {
        x.save(); x.globalAlpha = q(".alpha").value / 100;
        if (tool === "erase") x.globalCompositeOperation = "destination-out";
        x.drawImage(drag.stroke, 0, 0); x.restore();
      }
      function drawObject(t, o, s) {
        t.save(); t.imageSmoothingEnabled = state.w > 128;
        t.translate(o.x * s, o.y * s); t.rotate(o.a);
        if (o.warp?.points) drawWarp(t, o, s);
        else t.drawImage(o.img, -o.w * s / 2, -o.h * s / 2, o.w * s, o.h * s);
        t.restore();
      }
      function drawWarp(t, o, s) {
        const n = 3, pts = o.warp.points, source = (x, y) => [x * o.img.width / n, y * o.img.height / n];
        const target = (x, y) => [pts[y * (n + 1) + x][0] * s, pts[y * (n + 1) + x][1] * s];
        function triangle(src, dst) {
          const [p0,p1,p2]=src,[q0,q1,q2]=dst,dx1=p1[0]-p0[0],dy1=p1[1]-p0[1],dx2=p2[0]-p0[0],dy2=p2[1]-p0[1],det=dx1*dy2-dx2*dy1;
          if(Math.abs(det)<.001)return;
          const ux1=q1[0]-q0[0],uy1=q1[1]-q0[1],ux2=q2[0]-q0[0],uy2=q2[1]-q0[1],a=(ux1*dy2-ux2*dy1)/det,c=(-ux1*dx2+ux2*dx1)/det,b=(uy1*dy2-uy2*dy1)/det,d=(-uy1*dx2+uy2*dx1)/det,e=q0[0]-a*p0[0]-c*p0[1],f=q0[1]-b*p0[0]-d*p0[1];
          t.save();t.beginPath();t.moveTo(q0[0],q0[1]);t.lineTo(q1[0],q1[1]);t.lineTo(q2[0],q2[1]);t.closePath();t.clip();t.transform(a,b,c,d,e,f);t.drawImage(o.img,0,0);t.restore();
        }
        for(let y=0;y<n;y++)for(let x=0;x<n;x++){const s00=source(x,y),s10=source(x+1,y),s01=source(x,y+1),s11=source(x+1,y+1),p00=target(x,y),p10=target(x+1,y),p01=target(x,y+1),p11=target(x+1,y+1);triangle([s00,s10,s01],[p00,p10,p01]);triangle([s10,s11,s01],[p10,p11,p01]);}
      }
      function initWarp(o) { if (!o.warp?.points) o.warp={points:Array.from({length:16},(_,i)=>{const x=i%4,y=Math.floor(i/4);return [(x/3-.5)*o.w,(y/3-.5)*o.h];})}; }
      const localPoint=(o,p)=>{const c=Math.cos(o.a),s=Math.sin(o.a),x=p[0]-o.x,y=p[1]-o.y;return [x*c+y*s,-x*s+y*c];};
      const worldPoint=(o,p)=>{const c=Math.cos(o.a),s=Math.sin(o.a);return [o.x+p[0]*c-p[1]*s,o.y+p[0]*s+p[1]*c];};
      const unit = () => view.width / (view.getBoundingClientRect().width || view.width);
      function handles(o) {
        const c = Math.cos(o.a), s = Math.sin(o.a), at = (lx, ly) => [o.x + lx * c - ly * s, o.y + lx * s + ly * c];
        return { corners: [at(-o.w/2, -o.h/2), at(o.w/2, -o.h/2), at(o.w/2, o.h/2), at(-o.w/2, o.h/2)], rot: at(0, -o.h/2 - 28 * unit() / k) };
      }
      function circle([x, y], color) { vx.beginPath(); vx.arc(x * k, y * k, 8 * unit(), 0, 7); vx.fillStyle = color; vx.fill(); vx.lineWidth = 2 * unit(); vx.strokeStyle = "#000"; vx.stroke(); }
      function draw() {
        if (!state) return;
        vx.clearRect(0, 0, view.width, view.height);
        if (refImg && state.ref) {
          const r = state.ref, f = Math.min(view.width / refImg.width, view.height / refImg.height) * r.scale;
          vx.globalAlpha = r.opacity;
          vx.drawImage(refImg, (view.width - refImg.width * f) / 2 + r.x * view.width, (view.height - refImg.height * f) / 2 + r.y * view.height, refImg.width * f, refImg.height * f);
          vx.globalAlpha = 1;
        }
        compose(vx, k);
        if (q(".gridon").checked && state.w <= 64 && state.h <= 64) {
          vx.strokeStyle = "#8886"; vx.lineWidth = 1; vx.beginPath();
          for (let i = 1; i < state.w; i++) { vx.moveTo(i * k, 0); vx.lineTo(i * k, view.height); }
          for (let i = 1; i < state.h; i++) { vx.moveTo(0, i * k); vx.lineTo(view.width, i * k); }
          vx.stroke();
        }
        if (drag?.box) { const [a, b] = drag.box; vx.setLineDash([8, 6]); vx.strokeStyle = "#1e6bff"; vx.lineWidth = 2 * unit(); vx.strokeRect(a[0] * k, a[1] * k, (b[0] - a[0]) * k, (b[1] - a[1]) * k); vx.setLineDash([]); }
        if (float) {
          drawObject(vx, float, k);
          const h = handles(float);
          vx.beginPath(); h.corners.forEach((p, i) => vx[i ? "lineTo" : "moveTo"](p[0] * k, p[1] * k)); vx.closePath();
          vx.strokeStyle = "#1e6bff"; vx.lineWidth = 2 * unit(); vx.stroke();
          h.corners.forEach(p => circle(p, "#fff")); circle(h.rot, "#1e6bff");
          if(float.warp?.points){const pts=float.warp.points.map(p=>worldPoint(float,p));vx.strokeStyle="#1261c8cc";vx.lineWidth=1.5*unit();vx.beginPath();for(let y=0;y<4;y++){for(let x=0;x<4;x++){const p=pts[y*4+x];if(x===0)vx.moveTo(p[0]*k,p[1]*k);else vx.lineTo(p[0]*k,p[1]*k);}}for(let x=0;x<4;x++){for(let y=0;y<4;y++){const p=pts[y*4+x];if(y===0)vx.moveTo(p[0]*k,p[1]*k);else vx.lineTo(p[0]*k,p[1]*k);}}vx.stroke();pts.forEach(p=>circle(p,"#ffdf55"));}
        }
        drawGuide();
        q(".floatbar").classList.toggle("hidden", !float);
      }

      /* ----- strumenti da disegno (guide) ----- */
      const guidePoint = (dx, dy) => { const c = Math.cos(guide.a), s = Math.sin(guide.a); return [guide.x + dx * c - dy * s, guide.y + dx * s + dy * c]; };
      function edges() {
        const L = guide.len;
        if (guide.type === "ruler") return [[guidePoint(-L/2, 0), guidePoint(L/2, 0)]];
        if (guide.type === "square") { const a = guidePoint(-L/2, 0), b = guidePoint(L/2, 0), c = guidePoint(-L/2, -L * .6); return [[a, b], [b, c], [c, a]]; }
        if (guide.type === "protractor") return [[guidePoint(-L/2, 0), guidePoint(L/2, 0)]];
        return [];
      }
      function snapGuide(p) {
        if (!guide) return p;
        let best = p, dist = 14 * unit() / k;
        const test = c => { const d = Math.hypot(c[0] - p[0], c[1] - p[1]); if (d < dist) { dist = d; best = c; } };
        for (const [a, b] of edges()) { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); test([a[0] + t * dx, a[1] + t * dy]); }
        if (guide.type === "compass" || guide.type === "protractor") {
          const g = Math.atan2(p[1] - guide.y, p[0] - guide.x);
          if (guide.type === "compass" || Math.sin(g - guide.a) <= 0) test([guide.x + Math.cos(g) * guide.len / 2, guide.y + Math.sin(g) * guide.len / 2]);
        }
        return best;
      }
      function drawGuide() {
        if (!guide) return;
        vx.save(); vx.lineWidth = 2 * unit(); vx.strokeStyle = "#0057c2"; vx.fillStyle = "#4fc3f733";
        const line = (a, b) => { vx.beginPath(); vx.moveTo(a[0] * k, a[1] * k); vx.lineTo(b[0] * k, b[1] * k); vx.stroke(); };
        edges().forEach(([a, b]) => line(a, b));
        if (guide.type === "ruler" || guide.type === "square") for (let i = 0; i <= 20; i++) { const x = -guide.len / 2 + i * guide.len / 20; line(guidePoint(x, 0), guidePoint(x, -guide.len * (i % 5 ? .02 : .045))); }
        if (guide.type === "compass" || guide.type === "protractor") {
          vx.beginPath(); vx.arc(guide.x * k, guide.y * k, guide.len / 2 * k, guide.type === "compass" ? 0 : guide.a + Math.PI, guide.type === "compass" ? Math.PI * 2 : guide.a + Math.PI * 2); vx.stroke();
        }
        if (guide.type === "protractor") for (let d = 0; d <= 180; d += 15) { const g = Math.PI + d * Math.PI / 180, r = guide.len / 2; line(guidePoint(Math.cos(g) * r, Math.sin(g) * r), guidePoint(Math.cos(g) * r * .9, Math.sin(g) * r * .9)); vx.fillStyle = "#003c8f"; vx.font = `${10 * unit()}px sans-serif`; vx.textAlign = "center"; if (d % 45 === 0) { const t = guidePoint(Math.cos(g) * r * .78, Math.sin(g) * r * .78); vx.fillText(180 - d + "°", t[0] * k, t[1] * k); } }
        circle([guide.x, guide.y], "#e53935"); circle(guidePoint(guide.len / 2, 0), "#1e6bff");
        const deg = Math.round(((-guide.a * 180 / Math.PI) % 360 + 360) % 360);
        vx.fillStyle = "#000"; vx.font = `bold ${12 * unit()}px sans-serif`; vx.fillText(deg + "°", guide.x * k, guide.y * k + 24 * unit());
        vx.restore();
      }

      /* ----- oggetti trasformabili ----- */
      function apply() {
        if (!float) return;
        const o = float; float = null;
        const x = pics[o.layer].getContext("2d");
        drawObject(x, o, 1); keep(o.layer);
      }
      function cancel() {
        if (!float) return;
        if (float.back) pics[float.layer] = float.back;
        float = null; draw();
      }
      function place(img, w, h) {
        apply();
        if (locked()) return;
        const fit = Math.min(1, state.w * .8 / (w || img.width), state.h * .8 / (h || img.height));
        float = { img, x: state.w / 2, y: state.h / 2, w: (w || img.width) * fit, h: (h || img.height) * fit, a: 0, layer: state.active };
        draw();
      }
      function element(i) {
        const c = canvas(256, 256), x = c.getContext("2d");
        if (i < SHAPES.length) { x.scale(2.56, 2.56); x.fillStyle = q(".color").value; x.fill(new Path2D(SHAPES[i])); }
        else { x.font = "210px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(EMOJI[i - SHAPES.length], 128, 142); }
        const side = Math.min(state.w, state.h) * .5;
        place(c, side, side);
      }
      function addText() {
        const text = prompt("Testo da aggiungere")?.trim();
        if (!text) return;
        const probe = canvas(1, 1).getContext("2d"), font = "bold 96px 'Segoe UI', sans-serif";
        probe.font = font;
        const c = canvas(Math.min(2000, probe.measureText(text).width + 20), 120), x = c.getContext("2d");
        x.font = font; x.textBaseline = "middle"; x.fillStyle = q(".color").value; x.fillText(text, 10, 62);
        const h = state.h * .2;
        place(c, c.width * h / c.height, h);
      }

      /* ----- pennello e forme ----- */
      function dot(x, px, py) {
        const w = +q(".width").value, half = Math.floor(w / 2);
        const one = a => { if (state.w <= 128 || w < 3) x.fillRect(Math.floor(a) - half, Math.floor(py) - half, w, w); else { x.beginPath(); x.arc(a, py, w / 2, 0, 7); x.fill(); } };
        one(px); if (q(".mirror").checked) one(state.w - px - (state.w <= 128 ? .001 : 0));
      }
      function seg(x, a, b) {
        const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2));
        for (let i = 0; i <= n; i++) dot(x, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n);
      }
      function shape(x, a, b) {
        let [bx, by] = b;
        if (q(".snap").checked) { const g = Math.round(Math.atan2(by - a[1], bx - a[0]) / (Math.PI / 4)) * Math.PI / 4, d = Math.hypot(bx - a[0], by - a[1]); bx = a[0] + Math.cos(g) * d; by = a[1] + Math.sin(g) * d; }
        const path = (pts, close) => { pts.forEach((p, i) => i && seg(x, pts[i - 1], p)); if (close) { seg(x, pts.at(-1), pts[0]); if (q(".filled").checked) { x.beginPath(); pts.forEach((p, i) => x[i ? "lineTo" : "moveTo"](...p)); x.fill(); } } };
        if (tool === "line") return path([a, [bx, by]]);
        if (tool === "arrow") { const g = Math.atan2(by - a[1], bx - a[0]), l = Math.hypot(bx - a[0], by - a[1]) * .25, tip = s => [bx - l * Math.cos(g + s), by - l * Math.sin(g + s)]; path([a, [bx, by]]); return path([tip(.5), [bx, by], tip(-.5)]); }
        if (tool === "rect") return path([a, [bx, a[1]], [bx, by], [a[0], by]], true);
        const cx = (a[0] + bx) / 2, cy = (a[1] + by) / 2, rx = Math.abs(bx - a[0]) / 2, ry = Math.abs(by - a[1]) / 2;
        const n = tool === "poly" ? Math.max(3, Math.min(12, +q(".sides").value || 5)) : 72;
        path(Array.from({ length: n }, (_, i) => { const g = -Math.PI / 2 + i * Math.PI * 2 / n; return [cx + rx * Math.cos(g), cy + ry * Math.sin(g)]; }), true);
      }
      function flood(px, py) {
        const w = state.w, h = state.h; px = Math.floor(px); py = Math.floor(py);
        if (px < 0 || py < 0 || px >= w || py >= h) return;
        const x = pics[state.active].getContext("2d"), img = x.getImageData(0, 0, w, h), d = img.data, start = py * w + px;
        const from = d.slice(start * 4, start * 4 + 4), hex = q(".color").value;
        const to = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).concat(Math.round(q(".alpha").value * 2.55));
        const seen = new Uint8Array(w * h), stack = [start];
        while (stack.length) {
          const p = stack.pop();
          if (seen[p] || from.some((v, i) => Math.abs(d[p * 4 + i] - v) > 24)) continue;
          seen[p] = 1; d.set(to, p * 4);
          if (p % w) stack.push(p - 1);
          if (p % w < w - 1) stack.push(p + 1);
          if (p >= w) stack.push(p - w);
          if (p < w * (h - 1)) stack.push(p + w);
        }
        x.putImageData(img, 0, 0); keep();
      }

      /* ----- mouse e dita ----- */
      const point = e => { const r = view.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * state.w, (e.clientY - r.top) / r.height * state.h]; };
      const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 16 * unit() / k;
      view.onpointerdown = e => {
        if (!state) return;
        view.focus({preventScroll:true});
        const p = point(e);
        view.setPointerCapture(e.pointerId);
        if (guide && near(p, [guide.x, guide.y])) return drag = { guide: "move" };
        if (guide && near(p, guidePoint(guide.len / 2, 0))) return drag = { guide: "turn" };
        if (float) {
          const h = handles(float), c = Math.cos(float.a), s = Math.sin(float.a), dx = p[0] - float.x, dy = p[1] - float.y;
          if(float.warp?.points){const hit=float.warp.points.findIndex(node=>near(p,worldPoint(float,node)));if(hit>=0)return drag={obj:"warp",index:hit};}
          if (near(p, h.rot)) return drag = { obj: "rotate" };
          if (h.corners.some(cn => near(p, cn))) return drag = { obj: "size", w: float.w, h: float.h, warp:float.warp?.points?.map(v=>[...v]) };
          if (Math.abs(dx * c + dy * s) <= float.w / 2 && Math.abs(-dx * s + dy * c) <= float.h / 2) return drag = { obj: "move", off: [dx, dy] };
          return apply();
        }
        if (tool === "pick") {
          const c = canvas(state.w, state.h); compose(c.getContext("2d"), 1);
          const d = c.getContext("2d").getImageData(Math.floor(p[0]), Math.floor(p[1]), 1, 1).data;
          if (d[3]) q(".color").value = "#" + [...d.slice(0, 3)].map(v => v.toString(16).padStart(2, "0")).join("");
          return;
        }
        if (locked()) return;
        if (tool === "fill") return flood(...p);
        if (tool === "select") return drag = { box: [p, p] };
        if (tool === "move") { const copy = canvas(state.w, state.h); copy.getContext("2d").drawImage(pics[state.active], 0, 0); return drag = { from: p, copy }; }
        const stroke = canvas(state.w, state.h), x = stroke.getContext("2d");
        x.fillStyle = q(".color").value;
        const s = snapGuide(p);
        drag = { from: s, last: s, stroke };
        dot(x, ...s); draw();
      };
      view.onpointermove = e => {
        if (!drag) return;
        const p = point(e);
        if (drag.guide === "move") [guide.x, guide.y] = p;
        else if (drag.guide === "turn") { guide.a = Math.atan2(p[1] - guide.y, p[0] - guide.x); if (q(".snap").checked) guide.a = Math.round(guide.a / (Math.PI / 12)) * Math.PI / 12; guide.len = Math.max(10, Math.hypot(p[0] - guide.x, p[1] - guide.y) * 2); }
        else if (drag.obj === "move") { float.x = p[0] - drag.off[0]; float.y = p[1] - drag.off[1]; }
        else if (drag.obj === "warp") float.warp.points[drag.index]=localPoint(float,p);
        else if (drag.obj === "rotate") { float.a = Math.atan2(p[1] - float.y, p[0] - float.x) + Math.PI / 2; if (q(".snap").checked) float.a = Math.round(float.a / (Math.PI / 4)) * Math.PI / 4; }
        else if (drag.obj === "size") {
          const c = Math.cos(float.a), s = Math.sin(float.a), dx = p[0] - float.x, dy = p[1] - float.y;
          let w = Math.max(1, Math.abs(dx * c + dy * s) * 2), h = Math.max(1, Math.abs(-dx * s + dy * c) * 2);
          if (!q(".free").checked) { const f = Math.max(w / drag.w, h / drag.h); w = drag.w * f; h = drag.h * f; }
          if(drag.warp)float.warp.points=drag.warp.map(v=>[v[0]*w/drag.w,v[1]*h/drag.h]); float.w = w; float.h = h;
        }
        else if (drag.box) drag.box[1] = [Math.max(0, Math.min(state.w, p[0])), Math.max(0, Math.min(state.h, p[1]))];
        else if (drag.copy) { const x = pics[state.active].getContext("2d"); x.clearRect(0, 0, state.w, state.h); x.drawImage(drag.copy, Math.round(p[0] - drag.from[0]), Math.round(p[1] - drag.from[1])); }
        else {
          const x = drag.stroke.getContext("2d"), s = snapGuide(p);
          if (tool === "pen" || tool === "erase") { seg(x, drag.last, s); drag.last = s; }
          else { x.clearRect(0, 0, state.w, state.h); shape(x, drag.from, s); }
        }
        draw();
      };
      view.onpointerup = view.onpointercancel = () => {
        if (!drag) return;
        const d = drag;
        if (d.stroke) { paintStroke(pics[state.active].getContext("2d")); drag = null; return keep(); }
        drag = null;
        if (d.copy) return keep();
        if (d.box) {
          const [a, b] = d.box, x = Math.round(Math.min(a[0], b[0])), y = Math.round(Math.min(a[1], b[1])), w = Math.round(Math.abs(b[0] - a[0])), h = Math.round(Math.abs(b[1] - a[1]));
          if (w > 1 && h > 1) {
            const cut = canvas(w, h), back = canvas(state.w, state.h);
            back.getContext("2d").drawImage(pics[state.active], 0, 0);
            cut.getContext("2d").drawImage(pics[state.active], x, y, w, h, 0, 0, w, h);
            pics[state.active].getContext("2d").clearRect(x, y, w, h);
            float = { img: cut, x: x + w / 2, y: y + h / 2, w, h, a: 0, layer: state.active, back };
          }
        }
        draw();
      };

      /* ----- pannelli ----- */
      function panels() {
        q(".swatches").replaceChildren(...state.palette.map(c => { const b = btn("", c, () => q(".color").value = c, "swatch"); b.style.background = c; return b; }),
          btn("+", "Salva il colore scelto", () => { const c = q(".color").value; if (!state.palette.includes(c)) { apply(); state.palette = [...state.palette, c]; save(); panels(); } }));
        const redo = () => { save(); panels(); draw(); };
        q(".rows").replaceChildren(btn("+ Livello", "Nuovo livello", () => { apply(); state.layers.push(layer("Livello " + (state.layers.length + 1))); pics.push(canvas(state.w, state.h)); state.active = state.layers.length - 1; redo(); }), ...state.layers.map((l, i) => {
          const row = document.createElement("div");
          row.className = "lrow" + (i === state.active ? " on" : "");
          const b = (t, title, fn) => btn(t, title, e => { e.stopPropagation(); apply(); fn(); });
          const name = Object.assign(document.createElement("span"), { textContent: l.name });
          const op = Object.assign(document.createElement("input"), { type: "range", min: 0, max: 100, value: l.opacity * 100, title: "Opacità" });
          op.onclick = e => e.stopPropagation();
          op.onchange = () => { apply(); l.opacity = op.value / 100; save(); draw(); };
          const move = to => { if (to < 0 || to >= state.layers.length) return; for (const list of [state.layers, pics]) [list[i], list[to]] = [list[to], list[i]]; state.active = to; redo(); };
          row.append(b(l.visible ? "👁" : "—", "Mostra o nascondi", () => { l.visible = !l.visible; redo(); }), b(l.locked ? "🔒" : "🔓", "Blocca", () => { l.locked = !l.locked; redo(); }), name, op,
            b("↑", "Sopra", () => move(i + 1)), b("↓", "Sotto", () => move(i - 1)),
            b("⧉", "Duplica", () => { const c = canvas(state.w, state.h); c.getContext("2d").drawImage(pics[i], 0, 0); state.layers.splice(i + 1, 0, { ...l, name: l.name + " copia" }); pics.splice(i + 1, 0, c); state.active = i + 1; redo(); }),
            b("🗑", "Elimina", () => { if (state.layers.length === 1) return; state.layers.splice(i, 1); pics.splice(i, 1); state.active = Math.max(0, i - 1); redo(); }));
          row.onclick = () => { apply(); state.active = i; panels(); };
          return row;
        }).reverse());
        q(".refbox").classList.toggle("hidden", !state.ref);
        if (state.ref) { q(".ro").value = state.ref.opacity * 100; q(".rs").value = state.ref.scale * 100; q(".rx").value = state.ref.x * 100; q(".ry").value = state.ref.y * 100; }
      }
      function textures() {
        q(".texlist").replaceChildren(...C14.Store.read("textures", []).map(t => {
          const row = document.createElement("div"); row.className = "tex";
          const img = Object.assign(document.createElement("img"), { src: t.png, alt: t.name });
          row.append(img, Object.assign(document.createElement("span"), { textContent: t.name }),
            btn("＋", "Inserisci nel disegno", async () => place(await load(t.png))),
            btn("🗑", "Elimina", () => { if (confirm(`Eliminare la texture "${t.name}"?`)) { C14.Store.write("textures", C14.Store.read("textures", []).filter(x => x.id !== t.id)); textures(); } }));
          return row;
        }));
      }
      const flat = () => { apply(); const c = canvas(state.w, state.h), x = c.getContext("2d"); if (q(".white").checked) { x.fillStyle = "#fff"; x.fillRect(0, 0, state.w, state.h); } compose(x, 1); return c; };
      async function importImage(file) { const img = await fileImage(file); if (img) place(img); else api.toast("Immagine non leggibile"); }
      function copy() {
        const src = float ? float.img : pics[state.active];
        clipboard = canvas(src.width, src.height); clipboard.getContext("2d").drawImage(src, 0, 0);
        api.toast("Copiato");
      }

      /* ----- barre dei pulsanti ----- */
      const choose = t => { apply(); tool = t; root.querySelectorAll("[data-tool]").forEach(b => b.classList.toggle("on", b.dataset.tool === t)); };
      q(".tools2").append(...TOOLS.map(([t, icon, title]) => { const b = btn(icon, title, () => choose(t)); b.dataset.tool = t; return b; }),
        ...GUIDES.map(([t, icon, title]) => btn(icon, title, e => {
          const off = guide?.type === t;
          guide = off ? null : { type: t, x: state.w / 2, y: state.h / 2, a: 0, len: Math.min(state.w, state.h) * .7 };
          q(".tools2").querySelectorAll(".guide").forEach(b => b.classList.remove("on"));
          e.currentTarget.classList.toggle("on", !off); draw();
        }, "guide")),
        btn("🔤", "Testo", addText), btn("🧩", "Elementi pronti", () => { q(".elements").open = !q(".elements").open; q(".elements").scrollIntoView({ block: "nearest" }); }));
      q(".floatbar").append(btn("✔", "Fissa", apply), btn("✖", "Annulla", cancel), btn("📄", "Copia", copy),btn("▦", "Deforma a griglia: trascina i nodi gialli",()=>{if(!float)return;if(float.warp)delete float.warp;else initWarp(float);draw();}),
        btn("⇋", "Specchia", () => { const c = canvas(float.img.width, float.img.height), x = c.getContext("2d"); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(float.img, 0, 0); float.img = c; draw(); }),
        btn("✂️", "Togli lo sfondo", () => { const c = canvas(float.img.width, float.img.height); c.getContext("2d").drawImage(float.img, 0, 0); api.toast(removeBg(c, +q(".tol").value) ? "Sfondo tolto" : "Nessuno sfondo trovato"); float.img = c; draw(); }),
        btn("🗑", "Elimina il pezzo", () => { const l = float.layer, cut = !!float.back; float = null; if (cut) keep(l); else draw(); }));
      q(".actions").append(
        btn("📄", "Copia il livello", copy),
        btn("📋", "Incolla", () => clipboard ? place(clipboard) : api.toast("Niente da incollare")),
        btn("⇋", "Specchia il livello", () => { apply(); if (locked()) return; const c = canvas(state.w, state.h), x = c.getContext("2d"); x.translate(state.w, 0); x.scale(-1, 1); x.drawImage(pics[state.active], 0, 0); pics[state.active] = c; keep(); }),
        btn("✂️", "Togli lo sfondo dal livello", () => { apply(); if (locked()) return; if (removeBg(pics[state.active], +q(".tol").value)) { keep(); api.toast("Sfondo tolto"); } else api.toast("Nessuno sfondo trovato"); }),
        btn("🖼️", "Importa immagine", () => q(".imgpick").click()),
        btn("👻", "Riferimento da ricalcare (ripremi per toglierlo)", () => { apply(); if (state.ref) { state.ref = null; refImg = null; save(); panels(); draw(); } else q(".refpick").click(); }),
        btn("🧱", "Salva come texture", () => {
          const name = prompt("Nome della texture", api.title())?.trim();
          if (!name) return;
          const list = C14.Store.read("textures", []);
          list.unshift({ id: C14.Store.newId(), name, png: flat().toDataURL(), w: state.w, h: state.h });
          if (C14.Store.write("textures", list)) { api.toast("Texture salvata"); textures(); q(".textures").open = true; } else api.toast("Spazio del browser esaurito");
        }),
        btn("⬇️", "Scarica PNG", () => { const a = document.createElement("a"); a.href = flat().toDataURL(); a.download = (api.title().replace(/[^\p{L}\p{N} _-]/gu, "") || "disegno") + ".png"; a.click(); }));
      q(".elgrid").append(...SHAPES.map((d, i) => { const b = btn("", "Forma " + (i + 1), () => element(i)); b.innerHTML = `<svg viewBox="0 0 100 100" width="22" height="22"><path d="${d}"/></svg>`; return b; }), ...EMOJI.map((t, i) => btn(t, "Inserisci " + t, () => element(SHAPES.length + i))));

      q(".gridon").onchange = draw;
      const setBrushSize = value => { const n=Math.max(1,Math.min(40,Number(value)||1)); q(".width").value=n; q(".widthpx").value=n; };
      q(".width").oninput=e=>setBrushSize(e.target.value); q(".widthpx").oninput=e=>setBrushSize(e.target.value);
      q(".color").oninput=e=>q(".wheel").value=e.target.value; q(".wheel").oninput=e=>q(".color").value=e.target.value;
      function setZoom(next,anchor){const board=q(".board"),rect=board.getBoundingClientRect(),old=view.getBoundingClientRect().width/(view.width||1),ax=anchor?anchor.clientX-rect.left:board.clientWidth/2,ay=anchor?anchor.clientY-rect.top:board.clientHeight/2,marginX=parseFloat(view.style.marginLeft)||0,marginY=parseFloat(view.style.marginTop)||0,worldX=(board.scrollLeft+ax-marginX)/Math.max(.001,old),worldY=(board.scrollTop+ay-marginY)/Math.max(.001,old);viewZoom=Math.max(50,Math.min(600,next));resize();const now=view.getBoundingClientRect().width/(view.width||1),nextMarginX=parseFloat(view.style.marginLeft)||0,nextMarginY=parseFloat(view.style.marginTop)||0;board.scrollLeft=Math.max(0,nextMarginX+worldX*now-ax);board.scrollTop=Math.max(0,nextMarginY+worldY*now-ay);}
      q(".zoom").oninput=()=>{setZoom(+q(".zoom").value);draw();};q(".fitview").onclick=()=>{viewZoom=100;q(".board").scrollLeft=0;q(".board").scrollTop=0;resize();draw();};
      const board=q(".board");board.onwheel=e=>{e.preventDefault();setZoom(viewZoom*(e.deltaY<0?1.12:.89),e);draw();};board.onkeydown=e=>{if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;const d=70;if(e.key.toLowerCase()==="a")board.scrollLeft-=d;else if(e.key.toLowerCase()==="d")board.scrollLeft+=d;else if(e.key.toLowerCase()==="w")board.scrollTop-=d;else if(e.key.toLowerCase()==="s")board.scrollTop+=d;else return;e.preventDefault();};
      function setSize(w, h) {
        apply();
        w = Math.max(8, Math.min(1024, Math.round(w) || state.w)); h = Math.max(8, Math.min(1024, Math.round(h) || state.h));
        state.layers.forEach((l, i) => { const c = canvas(w, h), x = c.getContext("2d"); x.imageSmoothingEnabled = false; const f = Math.min(w / state.w, h / state.h); x.drawImage(pics[i], (w - state.w * f) / 2, (h - state.h * f) / 2, state.w * f, state.h * f); pics[i] = c; l.png = c.toDataURL(); });
        state.w = w; state.h = h; guide = null; q(".tools2").querySelectorAll(".guide").forEach(b => b.classList.remove("on"));
        resize(); save(); draw();
      }
      q(".cw").onchange = q(".ch").onchange = () => setSize(+q(".cw").value, +q(".ch").value);
      q(".preset").onchange = e => { if (e.target.value) setSize(...e.target.value.split("x").map(Number)); e.target.value = ""; };
      q(".imgpick").onchange = e => { if (e.target.files[0]) importImage(e.target.files[0]); e.target.value = ""; };
      q(".refpick").onchange = async e => {
        const img = e.target.files[0] && await fileImage(e.target.files[0]);
        e.target.value = "";
        if (!img) return;
        const f = Math.min(1, 600 / Math.max(img.width, img.height)), c = canvas(img.width * f, img.height * f);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        state.ref = { png: c.toDataURL("image/webp", .8), opacity: .4, scale: 1, x: 0, y: 0 };
        refImg = c; save(); panels(); draw();
      };
      for (const [cls, key] of [["ro", "opacity"], ["rs", "scale"], ["rx", "x"], ["ry", "y"]]) {
        q("." + cls).oninput = e => { state.ref[key] = e.target.value / 100; draw(); };
        q("." + cls).onchange = save;
      }

      function context(){return JSON.stringify(structuredClone(state||data));}
      async function applyProposal(text){const next=JSON.parse(text);if(!next||!Array.isArray(next.layers)||next.layers.length<1||next.layers.length>24||next.layers.some(l=>typeof l.png!=="string"||l.png&&!l.png.startsWith("data:image/")))throw Error("Disegno proposto non valido");const w=Number(next.w||next.size),h=Number(next.h||next.size);if(!Number.isFinite(w)||!Number.isFinite(h)||w<16||h<16||w>4096||h>4096)throw Error("Dimensioni del disegno non valide");await update(next);save();}
      const onResize=()=>{if(state){resize();draw();}};addEventListener("resize",onResize);choose("pen"); textures(); update(data);
      return { update, editable: true, importImage, flush: () => state && apply(), context, applyProposal, dispose:()=>removeEventListener("resize",onResize) };
    }
  };
})();
