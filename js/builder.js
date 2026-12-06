(function () {
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const I = (v) => v / 2.54;
  const cm = (v) => Math.round(v * 2.54);
  /* sizes in cm per use, from Galmit */
  const PRESETS = {
    build: [[55, 55, 75], [60, 60, 80], [58, 58, 80]],
    waste: [[50, 50, 70], [50, 50, 75], [70, 70, 90]],
    special: [[90, 90, 125], [90, 90, 165]],
  };
  const st = {
    kind: "bb",
    use: "build",
    guide: !0,
    w: I(55), l: I(55), h: I(75),
    swl: 1000, sf: 5,
    top: "open", skirtH: I(40), topD: I(35), topLen: I(45),
    bottom: "flat", botD: I(35), botLen: I(45),
    loops: "regular", loopH: I(25), loopColor: "blue",
    fabric: "white", fabricNote: "",
    coated: !1, liner: !1, uv: !0, pouch: !1,
    industry: "", pw: 55, ph: 95, kg: 25, ptype: "regular",
    printed: !0, sides: "fb", inks: 1,
    design: "ready", notes: "",
    artSize: 0.85, artPos: 0.45,
    text: "שם החברה · 050-0000000",
    qty: 1500,
    art: null, artName: "לוגו לדוגמה", sample: !0,
  };
  const MOQ = { bb: 1500, pp: 1 };
  const FAB = { white: "#F1EFE8", tan: "#D6C39C", green: "#5D7151", black: "#2A2A2A" };
  const LOOPC = { white: "#EEEDE6", blue: "#2F5DA8", orange: "#E2701E", black: "#232323" };
  const NAMES = {
    use: { build: "חומרי בניין", waste: "פסולת", special: "שק ענק מיוחד" },
    top: { open: "פתוח למעלה", flap: "מכסה", skirt: "חצאית", spout: "פיית מילוי" },
    bottom: { flat: "תחתית שטוחה", spout: "פיית פריקה", fullopen: "תחתית נפתחת" },
    loops: { regular: "4 ידיות רגילות", side: "ידיות צד" },
    industry: { food: "מזון", build: "בנייה", agri: "חקלאות", other: "אחר" },
    ptype: { regular: "שק רגיל", gusset: "שק עם קיפול", block: "שק עם תחתית וקיפול", valve: "שק פייה" },
    design: { ready: "יש לוגו מוכן", fix: "צריך תיקונים בלוגו", new: "אין לוגו, צריך עיצוב" },
  };
  const CODES = {
    top: { open: "OT", flap: "FT", skirt: "ST", spout: "FS" },
    bottom: { flat: "FB", spout: "DS", fullopen: "FO" },
    loops: { regular: "4L", side: "SL" },
    ptype: { regular: "PP", gusset: "PPG", block: "PPB", valve: "PPV" },
  };
  function makeSample() {
    const c = document.createElement("canvas");
    c.width = 900;
    c.height = 330;
    const x = c.getContext("2d");
    x.fillStyle = "#1F3A68";
    x.beginPath();
    x.moveTo(30, 300);
    x.lineTo(170, 60);
    x.lineTo(310, 300);
    x.closePath();
    x.fill();
    x.globalCompositeOperation = "destination-out";
    x.fillRect(30, 205, 290, 22);
    x.fillRect(30, 150, 290, 14);
    x.globalCompositeOperation = "source-over";
    x.font = "700 120px 'Tel Aviv Modernist', Arial, sans-serif";
    x.textBaseline = "alphabetic";
    x.fillText("LOGO", 345, 195);
    x.font = "700 58px 'Tel Aviv Modernist', Arial, sans-serif";
    x.fillText("הלוגו שלכם", 350, 280);
    return c;
  }
  let sampleArt = makeSample();
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16,
      g = (n >> 8) & 255,
      b = n & 255;
    r = Math.max(0, Math.min(255, r + amt));
    g = Math.max(0, Math.min(255, g + amt));
    b = Math.max(0, Math.min(255, b + amt));
    return `rgb(${r},${g},${b})`;
  }
  function drawWeave(x, w, h, ppi, color) {
    x.fillStyle = color;
    x.fillRect(0, 0, w, h);
    const step = Math.max(2, ppi / 7);
    x.lineWidth = Math.max(1, step * 0.35);
    x.strokeStyle = "rgba(0,0,0,.07)";
    x.beginPath();
    for (let i = 0; i < w; i += step) {
      x.moveTo(i, 0);
      x.lineTo(i, h);
    }
    x.stroke();
    x.strokeStyle = "rgba(255,255,255,.06)";
    x.beginPath();
    for (let j = 0; j < h; j += step) {
      x.moveTo(0, j);
      x.lineTo(w, j);
    }
    x.stroke();
  }
  function tex(canvas, repU = 1, repV = 1) {
    const t = new THREE.CanvasTexture(canvas);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    if (repU !== 1 || repV !== 1) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repU, repV);
    }
    return t;
  }
  let tileCache = {};
  function weaveTile(color) {
    if (tileCache[color]) return tileCache[color];
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    drawWeave(c.getContext("2d"), 128, 128, 32, color);
    return (tileCache[color] = c);
  }
  function weaveTex(color, uIn, vIn) {
    return tex(weaveTile(color), Math.max(1, uIn / 4), Math.max(1, vIn / 4));
  }
  function isPrinted(face) {
    if (!st.printed) return !1;
    if (st.sides === "all") return !0;
    if (st.sides === "fb") return face === "front" || face === "back";
    return face === "front";
  }
  let RAD = 3;
  const
    CM = 2.54,
    STD_PRINT_CM = 60,
    STD_PANEL = 34;
  function printBox(faceW) {
    const m = ((STD_PRINT_CM / CM) * faceW) / STD_PANEL;
    return { w: m, h: Math.min(m, st.h - 6) };
  }
  function printCenterY(box) {
    const lo = 3 + box.h / 2,
      hi = st.h - 3 - box.h / 2;
    return hi <= lo ? st.h / 2 : lo + (hi - lo) * st.artPos;
  }
  function bodyLayout() {
    const r = RAD,
      s = st.w - 2 * r,
      t = st.l - 2 * r,
      q = (Math.PI * r) / 2;
    return {
      per: 2 * s + 2 * t + 4 * q,
      faces: [
        ["front", st.w, s / 2],
        ["right", st.l, s + q + t / 2],
        ["back", st.w, s + 2 * q + t + s / 2],
        ["left", st.l, 2 * s + 3 * q + 1.5 * t],
      ],
      seams: [
        s + q / 2,
        s + q + t + q / 2,
        2 * s + t + 2.5 * q,
        2 * s + 2 * t + 3.5 * q,
      ],
    };
  }
  function bodyCanvas() {
    const lay = bodyLayout(),
      per = lay.per,
      hIn = st.h;
    const ppi = Math.min(4096 / per, 2048 / hIn, 18);
    const W = Math.round(per * ppi),
      H = Math.round(hIn * ppi);
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const x = c.getContext("2d");
    drawWeave(x, W, H, ppi, FAB[st.fabric]);
    const light = st.fabric === "white" || st.fabric === "tan";
    x.strokeStyle = light ? "rgba(60,55,45,.38)" : "rgba(255,255,255,.3)";
    x.setLineDash([ppi * 0.35, ppi * 0.25]);
    x.lineWidth = Math.max(1, ppi * 0.08);
    x.beginPath();
    x.moveTo(0, ppi * 0.9);
    x.lineTo(W, ppi * 0.9);
    x.moveTo(0, H - ppi * 0.9);
    x.lineTo(W, H - ppi * 0.9);
    lay.seams.forEach((u) => {
      x.moveTo(u * ppi, 0);
      x.lineTo(u * ppi, H);
    });
    x.stroke();
    x.setLineDash([]);
    lay.faces.forEach(([f, fw, cu]) => {
      if (!isPrinted(f)) return;
      const box = printBox(fw),
        cyIn = printCenterY(box);
      const bw = box.w * ppi,
        bh = box.h * ppi,
        cx = cu * ppi,
        cy = cyIn * ppi;
      if (st.guide) {
        x.save();
        x.strokeStyle = light ? "rgba(217,98,26,.75)" : "rgba(255,170,110,.85)";
        x.lineWidth = Math.max(1.5, ppi * 0.1);
        x.setLineDash([ppi * 0.6, ppi * 0.4]);
        x.strokeRect(cx - bw / 2, cy - bh / 2, bw, bh);
        x.restore();
      }
      const art = st.art || sampleArt;
      const aw = art.naturalWidth || art.width || 600,
        ah = art.naturalHeight || art.height || 300;
      const hasText = !!st.text.trim();
      let fs = 0;
      if (hasText) {
        fs = Math.round(Math.min(bw * 0.055, bh * 0.09));
        x.font = `700 ${fs}px "Tel Aviv Modernist", Arial, sans-serif`;
        while (x.measureText(st.text).width > bw * 0.96 && fs > 6) {
          fs--;
          x.font = `700 ${fs}px "Tel Aviv Modernist", Arial, sans-serif`;
        }
      }
      const textH = hasText ? fs * 1.5 : 0;
      let tw = bw * st.artSize,
        th = (tw * ah) / aw;
      const maxH = bh - textH;
      if (th > maxH) {
        th = maxH;
        tw = (th * aw) / ah;
      }
      const top = cy - (th + textH) / 2;
      try {
        x.drawImage(art, cx - tw / 2, top, tw, th);
      } catch (e) {}
      if (hasText) {
        const dark = !light;
        x.fillStyle = dark ? "#F4F2EC" : "#1F3A68";
        x.textAlign = "center";
        x.textBaseline = "top";
        x.fillText(st.text, cx, top + th + fs * 0.6);
      }
    });
    return c;
  }
  function ring(a, b, r) {
    const P = [[-(a - r), b]];
    const arc = (cx, cz, t0, t1) => {
      for (let i = 1; i <= 10; i++) {
        const t = t0 + ((t1 - t0) * i) / 10;
        P.push([cx + r * Math.cos(t), cz + r * Math.sin(t)]);
      }
    };
    P.push([a - r, b]);
    arc(a - r, b - r, Math.PI / 2, 0);
    P.push([a, -(b - r)]);
    arc(a - r, -(b - r), 0, -Math.PI / 2);
    P.push([-(a - r), -b]);
    arc(-(a - r), -(b - r), -Math.PI / 2, -Math.PI);
    P.push([-a, b - r]);
    arc(-(a - r), b - r, -Math.PI, -1.5 * Math.PI);
    return P;
  }
  function tubeGeo(A, B, h) {
    const p0 = ring(A.a, A.b, A.r),
      p1 = ring(B.a, B.b, B.r);
    const Ls = [0];
    for (let i = 1; i < p0.length; i++)
      Ls.push(
        Ls[i - 1] +
          Math.hypot(p0[i][0] - p0[i - 1][0], p0[i][1] - p0[i - 1][1]),
      );
    const per = Ls[Ls.length - 1],
      pos = [],
      uv = [],
      idx = [];
    p0.forEach((q, i) => {
      const s = p1[i];
      pos.push(q[0], -h / 2, q[1], s[0], h / 2, s[1]);
      uv.push(Ls[i] / per, 0, Ls[i] / per, 1);
    });
    for (let i = 0; i < p0.length - 1; i++) {
      const k = i * 2;
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
  function rrShape(a, b, r) {
    const s = new THREE.Shape();
    s.moveTo(-a + r, -b);
    s.lineTo(a - r, -b);
    s.absarc(a - r, -b + r, r, -Math.PI / 2, 0);
    s.lineTo(a, b - r);
    s.absarc(a - r, b - r, r, 0, Math.PI / 2);
    s.lineTo(-a + r, b);
    s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI);
    s.lineTo(-a, -b + r);
    s.absarc(-a + r, -b + r, r, Math.PI, 1.5 * Math.PI);
    return s;
  }
  function capTex(color) {
    const t = tex(weaveTile(color));
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1 / (4 * IN), 1 / (4 * IN));
    return t;
  }
  const IN = 1 / 40;
  let renderer,
    scene,
    camera,
    controls,
    bag,
    lastGeoKey = "",
    glOK = !0;
  const viewer = $("#viewer");
  function initThree() {
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !0, alpha: !0 });
    } catch (e) {
      glOK = !1;
      const d = document.createElement("div");
      d.className = "nogl";
      d.textContent =
        "התצוגה התלת-ממדית צריכה WebGL, והדפדפן הזה חוסם אותו. הבחירות שלכם עדיין נשמרות בסיכום.";
      viewer.prepend(d);
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    viewer.prepend(renderer.domElement);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(32, 1, 0.01, 100);
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !0;
    controls.enablePan = !1;
    controls.minDistance = 0.8;
    controls.maxDistance = 9;
    controls.autoRotate = !reduced;
    controls.autoRotateSpeed = 1.2;
    controls.addEventListener("start", () => {
      controls.autoRotate = !1;
      $("#spinBtn").setAttribute("aria-pressed", "false");
      tween = null;
    });
    scene.add(new THREE.HemisphereLight(0xffffff, 0x5f666e, 0.55));
    const d1 = new THREE.DirectionalLight(0xffffff, 0.7);
    d1.position.set(-1.5, 4, 3.5);
    scene.add(d1);
    const d2 = new THREE.DirectionalLight(0xffffff, 0.22);
    d2.position.set(3, 1.5, -2.5);
    scene.add(d2);
    const ro = new ResizeObserver(() => {
      const r = viewer.getBoundingClientRect();
      renderer.setSize(r.width, r.height, !1);
      camera.aspect = r.width / Math.max(1, r.height);
      camera.updateProjectionMatrix();
    });
    ro.observe(viewer);
    const loop = () => {
      requestAnimationFrame(loop);
      if (tween) stepTween();
      controls.update();
      renderer.render(scene, camera);
    };
    loop();
  }
  function dispose(o) {
    o.traverse((m) => {
      if (m.geometry) m.geometry.dispose();
      if (m.material) {
        const ms = Array.isArray(m.material) ? m.material : [m.material];
        ms.forEach((mt) => {
          if (mt.map) mt.map.dispose();
          mt.dispose();
        });
      }
    });
  }
  function squareTube(wT, lT, wB, lB, h) {
    let g = new THREE.CylinderGeometry(Math.SQRT1_2, Math.SQRT1_2, h, 4, 1, !0);
    g.rotateY(Math.PI / 4);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const top = p.getY(i) > 0;
      p.setX(i, p.getX(i) * (top ? wT : wB));
      p.setZ(i, p.getZ(i) * (top ? lT : lB));
    }
    g = g.toNonIndexed();
    g.computeVertexNormals();
    return g;
  }
  function V(x, y, z) {
    return new THREE.Vector3(x, y, z);
  }
  let geoTop = 1;
  function derive() {
    if (st.kind === "pp") {
      st.w = I(st.pw); st.h = I(st.ph);
      st.l = st.w * (st.ptype === "block" || st.ptype === "gusset" ? 0.42 : 0.3);
      st.top = "open"; st.bottom = "flat";
    }
    st.loopH = I(Math.min(25, cm(st.h) * 0.2));
    RAD = Math.max(0.4, Math.min(3, st.l / 2 - 0.4, st.w / 2 - 0.4));
  }
  function build() {
    if (!glOK) return;
    if (bag) {
      dispose(bag);
      scene.remove(bag);
    }
    bag = new THREE.Group();
    const W = st.w * IN,
      L = st.l * IN,
      H = st.h * IN,
      base = st.bottom === "spout" ? st.botLen * IN : 0,
      top = base + H;
    const col = FAB[st.fabric],
      rough = st.coated ? 0.5 : 0.92;
    const mat = (map, o = {}) =>
      new THREE.MeshStandardMaterial(
        Object.assign({ map, roughness: rough, metalness: 0 }, o),
      );
    const R = RAD * IN,
      a = W / 2,
      b = L / 2,
      ringA = { a, b, r: R };
    const bodyG = tubeGeo(ringA, ringA, H);
    const body = new THREE.Mesh(bodyG, mat(tex(bodyCanvas())));
    body.position.y = base + H / 2;
    bag.add(body);
    const per = bodyLayout().per;
    const inner = new THREE.Mesh(
      bodyG.clone(),
      mat(weaveTex(shade(col, -28), per, st.h), { side: THREE.BackSide }),
    );
    inner.position.y = base + H / 2;
    bag.add(inner);
    const botG = new THREE.ShapeGeometry(rrShape(a, b, R), 6);
    botG.rotateX(Math.PI / 2);
    const bot = new THREE.Mesh(botG, mat(capTex(col)));
    bot.position.y = base;
    bag.add(bot);
    const binG = new THREE.ShapeGeometry(rrShape(a, b, R), 6);
    binG.rotateX(-Math.PI / 2);
    const bin = new THREE.Mesh(binG, mat(capTex(shade(col, -28))));
    bin.position.y = base + 0.002;
    bag.add(bin);
    const rimMat = new THREE.LineBasicMaterial({
      color: shade(col, -60),
      transparent: !0,
      opacity: 0.55,
    });
    [base, top].forEach((y) =>
      bag.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(
            ring(a, b, R).map((p) => V(p[0], y, p[1])),
          ),
          rimMat,
        ),
      ),
    );
    const cordMat = new THREE.MeshStandardMaterial({
      color: "#E9E5D8",
      roughness: 0.8,
    });
    let extra = 0;
    if (st.top === "flap") {
      const piv = new THREE.Group();
      piv.position.set(0, top, -L / 2);
      const flG = new THREE.ShapeGeometry(rrShape(a + IN, b + IN, R), 6);
      flG.rotateX(-Math.PI / 2);
      const fl = new THREE.Mesh(
        flG,
        mat(capTex(col), { side: THREE.DoubleSide }),
      );
      fl.position.set(0, 0, b + IN);
      piv.add(fl);
      piv.rotation.x = -0.42;
      bag.add(piv);
      extra = L * 0.42;
    } else if (st.top === "skirt") {
      const sh = st.skirtH * IN;
      const sk = new THREE.Mesh(
        tubeGeo(
          { a: a * 1.002, b: b * 1.002, r: R },
          { a: a * 0.4, b: b * 0.4, r: R * 0.6 },
          sh,
        ),
        mat(weaveTex(col, per, st.skirtH), { side: THREE.DoubleSide }),
      );
      sk.position.y = top + sh / 2;
      bag.add(sk);
      const tie = new THREE.Mesh(
        new THREE.TorusGeometry(W * 0.205, 0.35 * IN, 8, 40),
        cordMat,
      );
      tie.rotation.x = Math.PI / 2;
      tie.scale.set(1, L / W, 1);
      tie.position.y = top + sh * 0.86;
      bag.add(tie);
      extra = sh;
    } else if (st.top === "spout") {
      const tpG = new THREE.ShapeGeometry(rrShape(a, b, R), 6);
      tpG.rotateX(-Math.PI / 2);
      const tp = new THREE.Mesh(tpG, mat(capTex(col)));
      tp.position.y = top;
      bag.add(tp);
      const r = (st.topD / 2) * IN,
        len = st.topLen * IN;
      const sp = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, len, 40, 1, !0),
        mat(weaveTex(col, st.topD * 3.14, st.topLen), {
          side: THREE.DoubleSide,
        }),
      );
      sp.position.y = top + len / 2;
      bag.add(sp);
      const tie = new THREE.Mesh(
        new THREE.TorusGeometry(r * 1.01, 0.3 * IN, 8, 40),
        cordMat,
      );
      tie.rotation.x = Math.PI / 2;
      tie.position.y = top + len * 0.7;
      bag.add(tie);
      extra = len;
    } else if (st.liner) {
      const lr = { a: a * 0.97, b: b * 0.97, r: R };
      const ln = new THREE.Mesh(
        tubeGeo(lr, lr, 4 * IN),
        new THREE.MeshStandardMaterial({
          color: "#DCE6EC",
          transparent: !0,
          opacity: 0.55,
          roughness: 0.3,
          side: THREE.DoubleSide,
        }),
      );
      ln.position.y = top + 1.2 * IN;
      bag.add(ln);
    }
    if (st.bottom === "spout") {
      const r = (st.botD / 2) * IN,
        len = st.botLen * IN;
      const sp = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, len, 40, 1, !0),
        mat(weaveTex(col, st.botD * 3.14, st.botLen), {
          side: THREE.DoubleSide,
        }),
      );
      sp.position.y = len / 2;
      bag.add(sp);
      const tie = new THREE.Mesh(
        new THREE.TorusGeometry(r * 1.01, 0.3 * IN, 8, 40),
        cordMat,
      );
      tie.rotation.x = Math.PI / 2;
      tie.position.y = len * 0.45;
      bag.add(tie);
    } else if (st.bottom === "fullopen") {
      const lm = new THREE.LineBasicMaterial({ color: shade(col, -80) });
      const ca = a - R * 0.3,
        cb = b - R * 0.3;
      const g = new THREE.BufferGeometry().setFromPoints([
        V(-ca, base - 0.002, -cb),
        V(ca, base - 0.002, cb),
        V(ca, base - 0.002, -cb),
        V(-ca, base - 0.002, cb),
      ]);
      bag.add(new THREE.LineSegments(g, lm));
      const tie = new THREE.Mesh(
        new THREE.TorusGeometry(2 * IN, 0.3 * IN, 8, 24),
        cordMat,
      );
      tie.rotation.x = Math.PI / 2;
      tie.position.y = base - 0.01;
      bag.add(tie);
    }
    const lmat = new THREE.MeshStandardMaterial({
      color: LOOPC[st.loopColor],
      roughness: 0.7,
    });
    const lh = st.loopH * IN,
      sew = 10 * IN,
      e = 0.5 * IN;
    const addLoop = (pts) =>
      bag.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3(pts),
            80,
            0.55 * IN,
            8,
            !1,
          ),
          lmat,
        ),
      );
    if (st.kind === "pp") {
      /* woven PP sack: no lifting loops */
    } else if (st.loops === "side") {
      const o = 5 * IN, gap = Math.min(7 * IN, W * 0.2);
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => {
        const zf = sz * (L / 2 + e), x1 = sx * (W / 2 - o), x2 = sx * (W / 2 - o - gap);
        const sw = Math.min(H * 0.38, 16 * IN);
        const ap = V((x1 + x2) / 2, top + lh, zf);
        const A = V(x1, top, zf), B = V(x2, top, zf);
        const m1 = A.clone().lerp(ap, 0.55); m1.y = top + lh * 0.78;
        const m2 = B.clone().lerp(ap, 0.55); m2.y = top + lh * 0.78;
        addLoop([V(x1, top - sw, zf), A, m1, ap, m2, B, V(x2, top - sw, zf)]);
      });
    } else {
      const o = Math.min(6 * IN, W * 0.16), sw = Math.min(H * 0.4, 16 * IN);
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => {
        const xs = sx * (W / 2 + e), zs = sz * (L / 2 + e), zA = sz * (L / 2 - o), xB = sx * (W / 2 - o);
        const ap = V(sx * (W / 2 - o * 0.15) + sx * e, top + lh, sz * (L / 2 - o * 0.15) + sz * e);
        const a = V(xs, top, zA), b = V(xB, top, zs);
        const m1 = a.clone().lerp(ap, 0.55); m1.y = top + lh * 0.78;
        const m2 = b.clone().lerp(ap, 0.55); m2.y = top + lh * 0.78;
        addLoop([V(xs, top - sw, zA), a, m1, ap, m2, b, V(xB, top - sw, zs)]);
      });
    }
    if (st.pouch) {
      const pw = 10 * IN,
        ph = 13 * IN;
      const pp = new THREE.Mesh(
        new THREE.PlaneGeometry(pw * 0.86, ph * 0.84),
        new THREE.MeshStandardMaterial({ color: "#FBFAF4", roughness: 0.9 }),
      );
      pp.position.set(W / 2 + 0.004, top - ph / 2 - 3 * IN, 0);
      pp.rotation.y = Math.PI / 2;
      bag.add(pp);
      const sl = new THREE.Mesh(
        new THREE.PlaneGeometry(pw, ph),
        new THREE.MeshStandardMaterial({
          color: "#CFE0EA",
          transparent: !0,
          opacity: 0.45,
          roughness: 0.15,
        }),
      );
      sl.position.set(W / 2 + 0.007, top - ph / 2 - 3 * IN, 0);
      sl.rotation.y = Math.PI / 2;
      bag.add(sl);
    }
    const sc = document.createElement("canvas");
    sc.width = sc.height = 128;
    const sx = sc.getContext("2d");
    const gr = sx.createRadialGradient(64, 64, 6, 64, 64, 64);
    gr.addColorStop(0, "rgba(0,0,0,.32)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    sx.fillStyle = gr;
    sx.fillRect(0, 0, 128, 128);
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(W * 1.9, L * 1.9),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(sc),
        transparent: !0,
        depthWrite: !1,
      }),
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.001;
    bag.add(sh);
    scene.add(bag);
    const total = top + Math.max(extra, lh);
    const key = [
      st.w,
      st.l,
      st.h,
      st.top,
      st.bottom,
      st.skirtH,
      st.topLen,
      st.botLen,
    ].join();
    if (key !== lastGeoKey) {
      fit(total, lastGeoKey === "");
      lastGeoKey = key;
    }
    geoTop = total;
  }
  let tween = null;
  function fit(total, first) {
    const target = V(0, total / 2, 0);
    const dist = Math.max(st.w * IN, st.l * IN, total) * 2.6;
    let dir = first
      ? V(0.85, 0.5, 1).normalize()
      : camera.position.clone().sub(controls.target).normalize();
    if (first) {
      controls.target.copy(target);
      camera.position.copy(target.clone().add(dir.multiplyScalar(dist)));
    } else
      tween = {
        p: target.clone().add(dir.multiplyScalar(dist)),
        t: target,
        k: 0,
      };
  }
  function stepTween() {
    tween.k += 0.08;
    camera.position.lerp(tween.p, 0.12);
    controls.target.lerp(tween.t, 0.12);
    if (tween.k > 3) tween = null;
  }
  function setView(v) {
    const t = V(0, geoTop / 2, 0);
    const d = Math.max(st.w * IN, st.l * IN, geoTop) * 2.6;
    const dirs = {
      iso: V(0.85, 0.5, 1),
      front: V(0, 0.12, 1),
      side: V(1, 0.12, 0),
      top: V(0.02, 1, 0.04),
      bottom: V(0.04, -1, 0.08),
    };
    controls.autoRotate = !1;
    $("#spinBtn").setAttribute("aria-pressed", "false");
    tween = {
      p: t.clone().add(dirs[v].normalize().multiplyScalar(d)),
      t,
      k: 0,
    };
  }
  function sizeTxt() {
    return "\u2066" + (st.kind === "pp" ? `${st.pw}×${st.ph}` : `${cm(st.w)}×${cm(st.l)}×${cm(st.h)}`) + "\u2069 ס״מ";
  }
  function styleTxt() {
    return st.kind === "pp" ? NAMES.ptype[st.ptype] : `${NAMES.top[st.top]} / ${NAMES.bottom[st.bottom]}`;
  }
  function specCode() {
    const prt = st.printed ? ` · PRT ${st.inks}C/${{ front: "1S", fb: "2S" }[st.sides]}` : "";
    if (st.kind === "pp")
      return `GLM ${CODES.ptype[st.ptype]} ${st.pw}×${st.ph}` + (st.kg ? ` · ${st.kg}kg` : "") +
        (st.coated ? " · LAM" : "") + (st.uv ? " · UV" : "") + prt;
    return `GLM ${cm(st.w)}×${cm(st.l)}×${cm(st.h)} · ${CODES.top[st.top]}/${CODES.bottom[st.bottom]} · ${CODES.loops[st.loops]} · ${st.swl.toLocaleString()}kg ${st.sf}:1` +
      (st.liner ? " · LNR" : "") + " · UV" + prt;
  }
  function presets() {
    const box = $("#presets");
    box.innerHTML = "";
    (PRESETS[st.use] || []).forEach(([w, l, h]) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "bb-chip"; b.dataset.p = `${w},${l},${h}`;
      b.textContent = `${w}×${l}×${h}`;
      b.addEventListener("click", () => {
        Object.assign(st, { w: I(w), l: I(l), h: I(h) });
        $("#w").value = w; $("#l").value = l; $("#h").value = h;
        update();
      });
      box.appendChild(b);
    });
  }
  function render() {
    $$("[data-for]").forEach((el) => (el.hidden = el.dataset.for !== st.kind));
    $$(".bb-step").filter((e) => !e.hidden).forEach((e, i) => { const n = e.querySelector(".n"); if (n) n.textContent = String(i + 1).padStart(2, "0"); });
    $$("[data-key]").forEach((g) => {
      const k = g.dataset.key;
      g.querySelectorAll("[data-val]").forEach((b) =>
        b.setAttribute("aria-pressed", String(String(st[k]) === b.dataset.val)));
    });
    $$("#presets .bb-chip").forEach((c) =>
      c.setAttribute("aria-pressed", String(c.dataset.p === `${cm(st.w)},${cm(st.l)},${cm(st.h)}`)));
    const uv = $("#uv");
    uv.checked = st.uv; uv.disabled = st.kind === "bb";
    $("#uvNote").textContent = st.kind === "bb" ? "חובה בביג בג, כבר כלול" : "לשקים שעומדים בשמש";
    $("#fabricNote").hidden = st.fabric === "white";
    $("#printopts").setAttribute("aria-disabled", String(!st.printed));
    $("#designNotesLbl").textContent = st.design === "new"
      ? "ספרו לנו על העסק: שם, צבעים ומה חשוב לכם בעיצוב"
      : st.design === "fix" ? "מה לתקן בלוגו?" : "הערות להדפסה (לא חובה)";
    const box = printBox(st.w), lw = box.w * st.artSize;
    $("#artSizeVal").textContent = `רוחב הלוגו: עד ${Math.round(lw * CM)} ס״מ`;
    $("#printMax").textContent = `שטח ההדפסה הגדול ביותר: ${Math.round(box.w * CM)} × ${Math.round(box.h * CM)} ס״מ, לוגו וטקסט יחד.`;
    $("#ovDim").textContent = sizeTxt();
    $("#ovVol").textContent = st.kind === "pp"
      ? (st.kg ? `מילוי ${st.kg} ק״ג` : "")
      : `${((cm(st.w) * cm(st.l) * cm(st.h)) / 1e6).toFixed(2)} מ״ק · עומס ${st.swl.toLocaleString()} ק״ג · ${st.sf}:1`;
    $("#ovStyle").textContent = styleTxt();
    $("#spec").textContent = specCode();
    const q = Math.max(0, st.qty | 0), min = MOQ[st.kind];
    $("#qtyWarn").hidden = st.kind !== "bb";
    $("#qtyWarn").classList.toggle("is-low", q < min);
    $("#pbStyle").textContent = `${sizeTxt()} · ${styleTxt()}`;
    $("#pbQty").textContent = `${q.toLocaleString()} שקים`;
    $$("[data-wa]").forEach((a) => (a.href = waLink()));
    const art = st.art || sampleArt;
    $("#thumb").style.backgroundImage = `url(${art.src || art.toDataURL()})`;
    $("#artName").textContent = st.artName;
    $("#sampleNote").hidden = !st.sample;
    $("#useSample").hidden = st.sample;
  }
  let pending = !1;
  function update() {
    derive();
    render();
    if (!pending) {
      pending = !0;
      requestAnimationFrame(() => { pending = !1; build(); });
    }
  }
  $$("[data-key]").forEach((g) =>
    g.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-val]");
      if (!b) return;
      const k = g.dataset.key;
      st[k] = isNaN(+b.dataset.val) ? b.dataset.val : +b.dataset.val;
      if (k === "kind") {
        if (st.kind === "bb") {
          st.uv = !0;
          const [w, l, h] = PRESETS[st.use][0];
          Object.assign(st, { w: I(w), l: I(l), h: I(h), top: "open", bottom: "flat" });
          $("#w").value = w; $("#l").value = l; $("#h").value = h;
          if (st.qty < MOQ.bb) { st.qty = MOQ.bb; $("#qty").value = st.qty; }
        } else {
          st.uv = !1;
        }
      }
      if (k === "use") {
        const [w, l, h] = PRESETS[st.use][0];
        Object.assign(st, { w: I(w), l: I(l), h: I(h) });
        $("#w").value = w; $("#l").value = l; $("#h").value = h;
        presets();
      }
      update();
    }),
  );
  const clampIds = { w: [30, 150], l: [30, 150], h: [30, 200] };
  Object.entries(clampIds).forEach(([id, [mn, mx]]) => {
    const el = $("#" + id);
    el.addEventListener("input", () => {
      const v = +el.value;
      if (v >= mn && v <= mx) { st[id] = I(v); update(); }
    });
    el.addEventListener("change", () => {
      let v = Math.round(+el.value);
      if (!(v >= mn)) v = mn;
      if (v > mx) v = mx;
      el.value = v; st[id] = I(v); update();
    });
  });
  [["pw", 25, 120], ["ph", 30, 160]].forEach(([id, mn, mx]) => {
    const el = $("#" + id);
    el.addEventListener("input", () => { const v = +el.value; if (v >= mn && v <= mx) { st[id] = v; update(); } });
    el.addEventListener("change", () => {
      let v = Math.round(+el.value); if (!(v >= mn)) v = mn; if (v > mx) v = mx;
      el.value = v; st[id] = v; update();
    });
  });
  $("#kgOther").addEventListener("input", (e) => { st.kg = Math.max(0, +e.target.value || 0); update(); });
  $$("[data-key=kg] [data-val]").forEach((b) => b.addEventListener("click", () => { $("#kgOther").value = ""; }));
  $("#swl").addEventListener("change", (e) => { st.swl = +e.target.value; update(); });
  ["coated", "liner", "uv", "pouch", "printed", "guide"].forEach((id) =>
    $("#" + id).addEventListener("change", (e) => { st[id] = e.target.checked; update(); }));
  $("#sides").addEventListener("change", (e) => { st.sides = e.target.value; update(); });
  $("#inks").addEventListener("change", (e) => { st.inks = +e.target.value; update(); });
  $("#artSize").addEventListener("input", (e) => { st.artSize = e.target.value / 100; update(); });
  $("#artPos").addEventListener("input", (e) => { st.artPos = e.target.value / 100; update(); });
  $("#text").addEventListener("input", (e) => { st.text = e.target.value; update(); });
  $("#notes").addEventListener("input", (e) => { st.notes = e.target.value; render(); });
  $("#fabricOther").addEventListener("input", (e) => { st.fabricNote = e.target.value; render(); });
  const qEl = $("#qty");
  qEl.addEventListener("input", () => { st.qty = Math.max(0, Math.round(+qEl.value || 0)); render(); });
  $("#qMinus").addEventListener("click", () => { st.qty = Math.max(MOQ[st.kind], st.qty - 100); qEl.value = st.qty; render(); });
  $("#qPlus").addEventListener("click", () => { st.qty = st.qty + 100; qEl.value = st.qty; render(); });
  function trimArt(img) {
    const iw = img.naturalWidth || 600,
      ih = img.naturalHeight || 300,
      k = Math.min(1, 2000 / Math.max(iw, ih));
    const w = Math.max(1, Math.round(iw * k)),
      h = Math.max(1, Math.round(ih * k));
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d");
    x.drawImage(img, 0, 0, w, h);
    let d;
    try {
      d = x.getImageData(0, 0, w, h).data;
    } catch (e) {
      return c;
    }
    const empty = (i) =>
      d[i + 3] < 16 || (d[i] > 242 && d[i + 1] > 242 && d[i + 2] > 242);
    let t = h,
      b = -1,
      l = w,
      r = -1;
    for (let y = 0; y < h; y++)
      for (let xx = 0; xx < w; xx++) {
        if (!empty((y * w + xx) * 4)) {
          if (y < t) t = y;
          if (y > b) b = y;
          if (xx < l) l = xx;
          if (xx > r) r = xx;
        }
      }
    if (r < 0) return c;
    const pad = Math.round(Math.max(r - l, b - t) * 0.02),
      L = Math.max(0, l - pad),
      T = Math.max(0, t - pad),
      R = Math.min(w - 1, r + pad),
      B = Math.min(h - 1, b + pad);
    const o = document.createElement("canvas");
    o.width = R - L + 1;
    o.height = B - T + 1;
    o.getContext("2d").drawImage(
      c,
      L,
      T,
      o.width,
      o.height,
      0,
      0,
      o.width,
      o.height,
    );
    return o;
  }
  const SAMPLE_TEXT = "שם החברה · 050-0000000";
  function loadFile(f) {
    if (!f || !/^image\//.test(f.type)) return;
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        st.art = trimArt(img);
        st.artName = f.name;
        st.sample = !1;
        if (st.text === SAMPLE_TEXT) {
          st.text = "";
          $("#text").value = "";
        }
        st.artSize = 1;
        $("#artSize").value = 100;
        update();
      };
      img.src = r.result;
    };
    r.readAsDataURL(f);
  }
  $("#file").addEventListener("change", (e) => loadFile(e.target.files[0]));
  $("#useSample").addEventListener("click", () => {
    st.art = null;
    st.artName = "לוגו לדוגמה";
    st.sample = !0;
    $("#file").value = "";
    if (!st.text) {
      st.text = SAMPLE_TEXT;
      $("#text").value = SAMPLE_TEXT;
    }
    update();
  });
  const drop = $("#drop");
  ["dragenter", "dragover"].forEach((t) =>
    drop.addEventListener(t, (e) => {
      e.preventDefault();
      drop.classList.add("over");
    }),
  );
  ["dragleave", "drop"].forEach((t) =>
    drop.addEventListener(t, (e) => {
      e.preventDefault();
      drop.classList.remove("over");
    }),
  );
  drop.addEventListener("drop", (e) => loadFile(e.dataTransfer.files[0]));
  $$(".views [data-view]").forEach((b) =>
    b.addEventListener("click", () => setView(b.dataset.view)),
  );
  $("#spinBtn").addEventListener("click", (e) => {
    if (!controls) return;
    controls.autoRotate = !controls.autoRotate;
    e.currentTarget.setAttribute("aria-pressed", String(controls.autoRotate));
  });
  const COLORS = { white: "לבן", tan: "בז׳", green: "ירוק", black: "שחור", blue: "כחול", orange: "כתום" };
  function specLines() {
    const q = Math.max(0, st.qty | 0);
    const fab = st.fabric === "white" ? "לבן" : `${COLORS[st.fabric]}${st.fabricNote ? " (" + st.fabricNote + ")" : ""}`;
    const prt = st.printed
      ? `הדפסה: ${{ front: "צד אחד", fb: "שני צדדים" }[st.sides]}, ${st.inks > 1 ? st.inks + " צבעים" : "צבע אחד"}, ${NAMES.design[st.design]}${st.sample ? "" : " (אשלח את הלוגו כאן)"}`
      : "בלי הדפסה";
    const L = ["היי, בניתי שק באתר של חמו גלמית ואשמח להצעת מחיר:"];
    if (st.kind === "pp") {
      L.push("סוג: שק פוליפרופילן");
      if (st.industry) L.push(`תעשייה: ${NAMES.industry[st.industry]}`);
      L.push(`מידות: רוחב ${st.pw}, אורך ${st.ph} ס״מ` + (st.kg ? `, מילוי ${st.kg} ק״ג` : ""));
      L.push(`מבנה: ${NAMES.ptype[st.ptype]}${st.coated ? ", למינציה" : ""}`);
      L.push(`בד: ${fab}${st.uv ? ", הגנת UV" : ""}`);
    } else {
      L.push(`סוג: ביג בג, ${NAMES.use[st.use]}`);
      L.push(`מידות: רוחב ${cm(st.w)}, אורך ${cm(st.l)}, גובה ${cm(st.h)} ס״מ, עומס ${st.swl.toLocaleString()} ק״ג, ${st.sf}:1`);
      L.push(`מבנה: ${NAMES.top[st.top]} / ${NAMES.bottom[st.bottom]}`);
      L.push(`ידיות: ${NAMES.loops[st.loops]}, ${COLORS[st.loopColor]}`);
      L.push(`בד: ${fab}, הגנת UV${st.liner ? ", ליינר פנימי" : ""}${st.pouch ? ", כיס מסמכים" : ""}`);
    }
    L.push(prt);
    if (st.notes.trim()) L.push(`פרטים: ${st.notes.trim()}`);
    L.push(`כמות: ${q.toLocaleString()} שקים`);
    L.push(`קוד: ${specCode()}`);
    return L;
  }
  function waLink() {
    return "https://wa.me/97286167890?text=" + encodeURIComponent(specLines().join("\n"));
  }
  /* same inquiry system as the contact form: /api/contact (SMTP), FormSubmit as fallback */
  const lf = $("#bbLead");
  if (lf) lf.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("#bbName").value.trim(), phone = $("#bbPhone").value.trim(), out = $("#bbLeadStatus"), btn = $("#bbLeadBtn");
    const digits = phone.replace(/\D/g, "");
    if (name.length < 2) { out.textContent = "נא למלא שם."; $("#bbName").focus(); return; }
    if (digits.length < 9 || digits.length > 12) { out.textContent = "נא למלא מספר טלפון מלא."; $("#bbPhone").focus(); return; }
    if (lf.elements._honey.value) return;
    const lines = specLines().slice(1);
    const data = { name, phone, company: "", qty: `${Math.max(0, st.qty | 0).toLocaleString()} שקים`, message: lines.join("\n"), source: "בונה השקים" };
    btn.disabled = true; btn.textContent = "שולחים..."; out.textContent = "";
    try {
      let res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (res.status === 503 || res.status === 404 || res.status === 405)
        res = await fetch("https://formsubmit.co/ajax/bags@pashutyarok.co.il", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ _subject: `מפרט מבונה השקים: ${name}`, _template: "table", _captcha: "false", "שם": name, "טלפון": phone, "מפרט": data.message }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || j.ok === false || String(j.success) === "false") throw new Error(res.status);
      lf.hidden = true; $("#bbLeadThanks").hidden = false; $("#bbLeadThanks").focus({ preventScroll: true });
    } catch {
      out.innerHTML = 'משהו השתבש בשליחה. אפשר לשלוח בוואטסאפ או להתקשר <a href="tel:+97286167890"><bdi dir="ltr">08-6167890</bdi></a>.';
    } finally { btn.disabled = false; btn.textContent = "שליחה ונחזור אליכם"; }
  });
  presets();
  initThree();
  update();
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(() => {
      sampleArt = makeSample();
      update();
    });
})();
