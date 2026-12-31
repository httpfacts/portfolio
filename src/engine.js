import * as THREE from "../vendor/three.module.min.js";
const mount = document.querySelector("#engineCanvas");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ui = {
  explode: document.querySelector("#explode"),
  rotate: document.querySelector("#rotate"),
  title: document.querySelector("#modeTitle"),
  subtitle: document.querySelector("#modeSubtitle"),
  dot: document.querySelector("#modeDot"),
};
let targetMode = "overview",
  exploded = false,
  rotating = !reduce,
  dragAngle = -0.3,
  pointerActive = false,
  lastX = 0,
  lastY = 0,
  tilt = 0.22;
ui.rotate.setAttribute("aria-pressed", String(rotating));
ui.rotate.textContent = rotating ? "Pause rotation" : "Rotate engine";
const modes = {
  overview: [
    "The engineering engine.",
    "Three layers. One goal: reliable systems.",
    "#4a76d6",
  ],
  cloud: [
    "Cloud infrastructure.",
    "Networking · compute · reliability",
    "#4a76d6",
  ],
  devops: ["DevOps automation.", "Containers · CI/CD · Linux", "#9270cf"],
  ai: ["AI governance.", "Intelligent repair · human control", "#36ab84"],
};
function changeMode(key) {
  if (!modes[key]) return;
  targetMode = key;
  selectStage(key);
  ui.title.textContent = modes[key][0];
  ui.subtitle.textContent = modes[key][1];
  ui.dot.style.background = modes[key][2];
  if (key !== "overview") {
    exploded = true;
    ui.explode.setAttribute("aria-pressed", "true");
    ui.explode.innerHTML = '<span class="explode-icon">⊟</span> Assemble view';
  }
  window.dispatchEvent(new CustomEvent("engine:mode", { detail: key }));
}
window.addEventListener("portfolio:mode", (e) => changeMode(e.detail));
document.querySelectorAll("[data-stage-mode]").forEach((b) =>
  b.addEventListener("click", () => {
    const key = b.dataset.stageMode;
    if (key === "overview") {
      targetMode = "overview";
      exploded = false;
      ui.explode.setAttribute("aria-pressed", "false");
      ui.explode.innerHTML = '<span class="explode-icon">⊞</span> Explode view';
      ui.title.textContent = modes.overview[0];
      ui.subtitle.textContent = modes.overview[1];
      ui.dot.style.background = modes.overview[2];
      selectStage("overview");
    } else {
      changeMode(key);
      window.dispatchEvent(new CustomEvent("engine:select", { detail: key }));
    }
  }),
);
function selectStage(key) {
  document.querySelectorAll("[data-stage-mode]").forEach((b) => {
    const on = b.dataset.stageMode === key;
    b.classList.toggle("is-selected", on);
    b.setAttribute("aria-pressed", String(on));
  });
}
selectStage("overview");
ui.explode.addEventListener("click", () => {
  exploded = !exploded;
  ui.explode.setAttribute("aria-pressed", String(exploded));
  ui.explode.innerHTML =
    '<span class="explode-icon">' +
    (exploded ? "⊟" : "⊞") +
    "</span> " +
    (exploded ? "Assemble view" : "Explode view");
  if (!exploded) {
    targetMode = "overview";
    selectStage("overview");
    ui.title.textContent = modes.overview[0];
    ui.subtitle.textContent = modes.overview[1];
    ui.dot.style.background = modes.overview[2];
  }
});
ui.rotate.addEventListener("click", () => {
  rotating = !rotating;
  ui.rotate.setAttribute("aria-pressed", String(rotating));
  ui.rotate.textContent = rotating ? "Pause rotation" : "Rotate engine";
});
try {
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  mount.prepend(renderer.domElement);
  mount.classList.add("is3d");
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(35, 1, 0.1, 70);
  camera.position.set(8.2, 7.2, 10.8);
  camera.lookAt(0, 0.55, 0);
  const hemi = new THREE.HemisphereLight(0xf7faff, 0x637492, 2.2);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 4.6);
  key.position.set(-4, 8, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -7;
  key.shadow.camera.right = 7;
  key.shadow.camera.top = 7;
  key.shadow.camera.bottom = -7;
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.04;
  key.shadow.radius = 4;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x6c86f3, 1.6);
  fill.position.set(6, 3, -5);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xc8ffee, 2.2);
  rim.position.set(-5, 1, -4);
  scene.add(rim);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x99afca);
  const envPanels = [
    [-5, 5, 4, 0xffffff, 3.5],
    [5, 2, -4, 0xb5c2ff, 2],
    [-3, 0, -5, 0xd4fff2, 1.5],
    [0, 8, 0, 0xffffff, 2.2],
  ];
  envPanels.forEach(([x, y, z, color, intensity]) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 6),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    envScene.add(panel);
  });
  const envTarget = pmrem.fromScene(envScene, 0.04);
  scene.environment = envTarget.texture;
  pmrem.dispose();
  const root = new THREE.Group();
  root.rotation.y = dragAngle;
  scene.add(root);
  const mat = (color, roughness = 0.28, metalness = 0.3, extra = {}) =>
    new THREE.MeshPhysicalMaterial({
      color,
      roughness,
      metalness,
      clearcoat: 0.85,
      clearcoatRoughness: 0.13,
      envMapIntensity: 1.15,
      ...extra,
    });
  const darkMetal = mat(0x182b48, 0.3, 0.72),
    silver = mat(0xcad5e7, 0.22, 0.8),
    gold = mat(0xe6b775, 0.27, 0.7);
  function rounded(w, d, r) {
    const s = new THREE.Shape(),
      x = -w / 2,
      y = -d / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r);
    s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d);
    s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function slab(w, d, h, material, bevel = 0.055) {
    const g = new THREE.ExtrudeGeometry(rounded(w, d, Math.min(w, d) * 0.09), {
      depth: h,
      steps: 1,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
      curveSegments: 12,
    });
    g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, material);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }
  function cube(w, h, d, material, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    m.castShadow = true;
    return m;
  }
  function line(points, color, opacity = 1) {
    const geom = new THREE.BufferGeometry().setFromPoints(
      points.map((p) => new THREE.Vector3(...p)),
    );
    return new THREE.Line(
      geom,
      new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity }),
    );
  }
  function topTexture(title, sub, accent) {
    const c = document.createElement("canvas");
    c.width = c.height = 1024;
    const g = c.getContext("2d");
    g.clearRect(0, 0, 1024, 1024);
    g.strokeStyle = accent + "70";
    g.lineWidth = 3;
    const trace = (pts) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
      g.beginPath();
      const [x, y] = pts.at(-1);
      g.arc(x, y, 9, 0, Math.PI * 2);
      g.stroke();
    };
    for (let i = 0; i < 7; i++) {
      trace([
        [84, 172 + i * 70],
        [235 + i * 8, 172 + i * 70],
        [315 + i * 8, 252 + i * 70],
        [407, 252 + i * 70],
      ]);
      trace([
        [940, 160 + i * 75],
        [780 - i * 8, 160 + i * 75],
        [701 - i * 8, 240 + i * 75],
        [617, 240 + i * 75],
      ]);
    }
    g.fillStyle = "#1f3149";
    g.font = "700 31px Arial";
    g.fillText(title, 70, 81);
    g.font = "22px monospace";
    g.fillStyle = "#42627e";
    g.fillText(sub, 70, 119);
    g.font = "22px monospace";
    g.fillText("AS / 2027", 760, 943);
    g.strokeStyle = accent + "47";
    g.lineWidth = 4;
    g.strokeRect(52, 52, 920, 920);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }
  function decal(texture, w, d, y) {
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );
    p.rotation.x = -Math.PI / 2;
    p.position.y = y;
    return p;
  }
  function chipLabel(text, small) {
    let c = document.createElement("canvas");
    c.width = 768;
    c.height = 768;
    const g = c.getContext("2d");
    g.clearRect(0, 0, 768, 768);
    g.textAlign = "center";
    g.fillStyle = "#f3f7ff";
    g.font = "bold 310px Arial";
    g.fillText(text, 384, 410);
    g.font = "500 34px monospace";
    g.fillStyle = "#b7cce5";
    g.fillText(small, 384, 475);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const layers = [];
  const specs = [
    {
      key: "cloud",
      c: 0x85b0ed,
      edge: 0x235ab0,
      em: 0x2d7af3,
      title: "CLOUD INFRASTRUCTURE",
      sub: "EC2 / VPC / LINUX",
      base: -1.1,
    },
    {
      key: "devops",
      c: 0xb7acde,
      edge: 0x6552a2,
      em: 0x8665e9,
      title: "DELIVERY AUTOMATION",
      sub: "DOCKER / CI / CD",
      base: 0.0,
    },
    {
      key: "ai",
      c: 0xc6e5db,
      edge: 0x277e6b,
      em: 0x24b78a,
      title: "INTELLIGENT GOVERNANCE",
      sub: "POLICY / NEXUS",
      base: 1.1,
    },
  ];
  specs.forEach((sp, k) => {
    const g = new THREE.Group();
    g.position.y = sp.base;
    root.add(g);
    const body = slab(
      4.1,
      3.65,
      0.22,
      mat(sp.c, 0.28, 0.45, { clearcoat: 1 }),
      0.09,
    );
    g.add(body);
    const lower = slab(4.0, 3.55, 0.08, mat(sp.edge, 0.22, 0.65), 0.05);
    lower.position.y = -0.14;
    g.add(lower);
    const inset = slab(3.92, 3.45, 0.065, mat(0xe4edf5, 0.33, 0.48), 0.035);
    inset.position.y = 0.27;
    g.add(inset);
    const topY = 0.365;
    const trace = decal(
      topTexture(sp.title, sp.sub, "#517fb6"),
      3.85,
      3.39,
      topY + 0.015,
    );
    g.add(trace);
    // A real 3D inset chip with brushed rim, pins and a printed surface.
    let central = slab(
      k === 2 ? 1.67 : 1.42,
      k === 2 ? 1.52 : 1.3,
      0.12,
      darkMetal,
      0.065,
    );
    central.position.set(0, topY + 0.02, 0);
    g.add(central);
    let cap = slab(
      k === 2 ? 1.56 : 1.32,
      k === 2 ? 1.41 : 1.2,
      0.045,
      mat(k === 2 ? 0x1a3640 : 0x243653, 0.2, 0.62),
      0.025,
    );
    cap.position.y = topY + 0.17;
    g.add(cap);
    g.add(
      decal(
        chipLabel(
          k === 2 ? "AS" : k === 1 ? "CI" : "☁",
          k === 2 ? "NEXUS" : k === 1 ? "DELIVERY" : "AWS",
        ),
        k === 2 ? 1.46 : 1.21,
        k === 2 ? 1.32 : 1.1,
        topY + 0.245,
      ),
    );
    for (let i = 0; i < 9; i++) {
      const px = -0.57 + i * 0.1425;
      for (const z of [-0.82, 0.82])
        g.add(cube(0.052, 0.036, 0.23, gold, px, topY + 0.045, z));
      for (const x of [-0.88, 0.88])
        g.add(cube(0.23, 0.036, 0.052, gold, x, topY + 0.045, px));
    }
    // Side vents, connector bank and luminous status strip.
    for (let i = 0; i < 12; i++) {
      const x = -1.65 + i * 0.3;
      g.add(cube(0.17, 0.075, 0.025, darkMetal, x, 0.095, 1.88));
      g.add(cube(0.17, 0.075, 0.025, darkMetal, x, 0.095, -1.88));
    }
    for (let i = 0; i < 5; i++)
      g.add(cube(0.025, 0.08, 0.16, silver, 2.08, 0.09, -1.25 + i * 0.33));
    const glow = new THREE.MeshStandardMaterial({
      color: sp.em,
      emissive: sp.em,
      emissiveIntensity: 0.8,
      roughness: 0.27,
      metalness: 0.25,
    });
    const strip = cube(1.42, 0.045, 0.035, glow, 0.87, 0.085, 1.9);
    g.add(strip);
    for (const sx of [-1.65, 1.65])
      for (const sz of [-1.42, 1.42]) {
        let bolt = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.08, 0.06, 16),
          silver,
        );
        bolt.position.set(sx, topY + 0.03, sz);
        g.add(bolt);
      }
    // Tiny raised components.
    for (let j = 0; j < 6; j++) {
      let x = -1.35 + j * 0.54;
      g.add(cube(0.18, 0.085, 0.13, darkMetal, x, topY + 0.05, -1.12));
      g.add(cube(0.04, 0.04, 0.13, gold, x - 0.115, topY + 0.04, -1.12));
      g.add(cube(0.04, 0.04, 0.13, gold, x + 0.115, topY + 0.04, -1.12));
    }
    layers.push({ g, sp, glow });
  });
  // Guide rods create the exploded-view engineering language.
  const rodMat = new THREE.MeshStandardMaterial({
    color: 0xabc3dd,
    metalness: 0.75,
    roughness: 0.22,
    transparent: true,
    opacity: 0.45,
  });
  for (const x of [-1.75, 1.75])
    for (const z of [-1.5, 1.5]) {
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 4.7, 10),
        rodMat,
      );
      rod.position.set(x, 0.15, z);
      root.add(rod);
    }
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 22),
    new THREE.ShadowMaterial({ opacity: 0.16 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.4;
  floor.receiveShadow = true;
  scene.add(floor);
  const halo = new THREE.Group();
  halo.position.y = -2.35;
  scene.add(halo);
  for (const [r, op] of [
    [3.7, 0.28],
    [4.45, 0.12],
  ]) {
    const pts = [];
    for (let i = 0; i <= 120; i++) {
      const t = (i / 120) * Math.PI * 2;
      pts.push([Math.cos(t) * r, 0, Math.sin(t) * r]);
    }
    halo.add(line(pts, 0x8fa8cd, op));
  }
  const dots = new THREE.Group();
  halo.add(dots);
  for (let i = 0; i < 24; i++) {
    const a = (Math.PI * 2 * i) / 24;
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(i % 6 === 0 ? 0.045 : 0.022, 8, 8),
      new THREE.MeshBasicMaterial({
        color: i % 6 === 0 ? 0x7699db : 0xb1c4de,
        transparent: true,
        opacity: 0.65,
      }),
    );
    m.position.set(Math.cos(a) * 3.7, 0, Math.sin(a) * 3.7);
    dots.add(m);
  }
  function resize() {
    let w = mount.clientWidth,
      h = mount.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const mobile = w < 500;
    camera.position.set(
      mobile ? 8.9 : 8.2,
      mobile ? 8.2 : 7.2,
      mobile ? 12.3 : 10.8,
    );
    camera.lookAt(0, 0.4, 0);
  }
  new ResizeObserver(resize).observe(mount);
  resize();
  mount.addEventListener("pointerdown", (e) => {
    pointerActive = true;
    lastX = e.clientX;
    lastY = e.clientY;
    mount.setPointerCapture(e.pointerId);
    rotating = false;
    ui.rotate.setAttribute("aria-pressed", "false");
    ui.rotate.textContent = "Rotate engine";
  });
  mount.addEventListener("pointermove", (e) => {
    if (pointerActive) {
      dragAngle += (e.clientX - lastX) * 0.008;
      tilt = THREE.MathUtils.clamp(
        tilt + (e.clientY - lastY) * 0.003,
        -0.2,
        0.33,
      );
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });
  const end = () => {
    pointerActive = false;
  };
  mount.addEventListener("pointerup", end);
  mount.addEventListener("pointercancel", end);
  const clock = new THREE.Clock();
  let wasVisible = true;
  new IntersectionObserver(
    (entries) => {
      wasVisible = entries[0].isIntersecting;
    },
    { rootMargin: "160px" },
  ).observe(mount);
  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05),
      t = clock.elapsedTime;
    if (!wasVisible) return;
    if (rotating && !reduce) dragAngle += dt * 0.16;
    root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, dragAngle, 0.09);
    root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, tilt * 0.28, 0.07);
    root.position.y = reduce ? 0 : Math.sin(t * 0.95) * 0.05;
    layers.forEach(({ g, sp, glow }, i) => {
      let y = sp.base * (exploded ? 1.48 : 0.83);
      if (exploded && targetMode === sp.key) y += i === 0 ? -0.21 : 0.18;
      g.position.y = THREE.MathUtils.lerp(g.position.y, y, 0.09);
      g.position.x = THREE.MathUtils.lerp(
        g.position.x,
        exploded && targetMode === sp.key ? 0.14 : 0,
        0.09,
      );
      glow.emissiveIntensity = THREE.MathUtils.lerp(
        glow.emissiveIntensity,
        targetMode === sp.key ? 2.25 : 0.65,
        0.05,
      );
    });
    dots.rotation.y = t * 0.075;
    renderer.render(scene, camera);
  }
  frame();
} catch (err) {
  console.warn("Using software 3D renderer:", err.message);
  mount.querySelectorAll("canvas").forEach((c) => c.remove());
  mount.classList.remove("is3d");
  startSoftware3D();
}
function startSoftware3D() {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;
  mount.prepend(canvas);
  mount.classList.add("is3d");
  canvas.setAttribute("aria-hidden", "true");
  let W = 0,
    H = 0,
    DPR = 1,
    visible = true;
  const shades = [
    {
      key: "cloud",
      body: "#6c90c9",
      edge: "#355787",
      rim: "#c1dcff",
      top: "#b1ccf4",
      deep: "#496da9",
      em: "#397af3",
      label: "CLOUD",
      sub: "AWS / LINUX",
      chip: "AWS",
    },
    {
      key: "devops",
      body: "#9988c8",
      edge: "#55427e",
      rim: "#e1d6f8",
      top: "#d2c2ed",
      deep: "#7663a7",
      em: "#a060db",
      label: "DEVOPS",
      sub: "CI/CD / DOCKER",
      chip: "CI",
    },
    {
      key: "ai",
      body: "#71bda9",
      edge: "#326f70",
      rim: "#e1f7ee",
      top: "#d3ebe5",
      deep: "#55998c",
      em: "#36b88e",
      label: "AI GOVERNANCE",
      sub: "NEXUS / POLICY",
      chip: "AS",
    },
  ];
  let yaw = -0.72,
    pitch = 0.56,
    autoPhase = 0,
    last = performance.now(),
    layerYs = [-1.02, 0, 1.02],
    cameraScale = 1;
  const rotatePt = (p) => {
    let [x, y, z] = p,
      cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cp = Math.cos(pitch),
      sp = Math.sin(pitch);
    let xx = x * cy + z * sy,
      zz = -x * sy + z * cy;
    return [xx, y * cp - zz * sp, y * sp + zz * cp];
  };
  function project(p) {
    const [x, y, d] = rotatePt(p),
      factor = 15 / (15 - d);
    return {
      x: W * 0.5 + x * cameraScale * factor,
      y: H * 0.46 - y * cameraScale * factor,
      d,
    };
  }
  function path(poly) {
    ctx.beginPath();
    poly.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
  }
  function gradient(poly, a, b) {
    const xs = poly.map((p) => p.x),
      ys = poly.map((p) => p.y),
      g = ctx.createLinearGradient(
        Math.min(...xs),
        Math.min(...ys),
        Math.max(...xs) + 0.001,
        Math.max(...ys) + 0.001,
      );
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  }
  function fill(poly, a, b, stroke = null, weight = 1) {
    path(poly);
    ctx.fillStyle = b ? gradient(poly, a, b) : a;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  }
  function pts(w, d, r) {
    const arr = [];
    const c = [
      [w / 2 - r, d / 2 - r, 0],
      [-w / 2 + r, d / 2 - r, Math.PI / 2],
      [-w / 2 + r, -d / 2 + r, Math.PI],
      [w / 2 - r, -d / 2 + r, Math.PI * 1.5],
    ];
    for (const [x, z, angle] of c) {
      for (let k = 0; k <= 4; k++) {
        let a = angle + (k * Math.PI) / 8;
        arr.push([x + r * Math.cos(a), z + r * Math.sin(a)]);
      }
    }
    return arr;
  }
  function worldFace(coords, y) {
    return coords.map(([x, z]) => project([x, y, z]));
  }
  function solid(w, d, r, y, h, colors, x0 = 0, z0 = 0) {
    const coords = pts(w, d, r).map(([x, z]) => [x + x0, z + z0]);
    const top = worldFace(coords, y + h),
      bottom = worldFace(coords, y);
    const faces = [];
    for (let i = 0; i < coords.length; i++) {
      let j = (i + 1) % coords.length,
        poly = [bottom[i], bottom[j], top[j], top[i]];
      faces.push({ poly, depth: poly.reduce((a, p) => a + p.d, 0) / 4, i });
    }
    faces.sort((a, b) => a.depth - b.depth);
    for (const f of faces) {
      const v = (f.i % 5) / 8;
      fill(f.poly, colors.edge, colors.body, null);
    }
    fill(top, colors.top, colors.body, colors.rim, 1.6);
    return { top, coords };
  }
  function polyline(points, color, width = 1) {
    ctx.beginPath();
    points
      .map(project)
      .forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
  function planeText(text, x, y, z, size, color, weight = "600", mono = false) {
    const p = project([x, y, z]),
      px = project([x + 1, y, z]),
      pz = project([x, y, z + 1]);
    ctx.save();
    ctx.setTransform(
      DPR * (px.x - p.x),
      DPR * (px.y - p.y),
      DPR * (pz.x - p.x),
      DPR * (pz.y - p.y),
      DPR * p.x,
      DPR * p.y,
    );
    ctx.font = weight + " " + size + "px " + (mono ? "monospace" : "Arial");
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
  function circleOnPlane(x, y, z, r, color) {
    const ar = [];
    for (let i = 0; i < 18; i++) {
      let a = (i / 18) * Math.PI * 2;
      ar.push(project([x + r * Math.cos(a), y, z + r * Math.sin(a)]));
    }
    fill(ar, color);
  }
  function drawBoard(i, y) {
    let s = shades[i],
      w = 4.0,
      d = 3.5;
    // beveled metal chassis, luminous band and pale circuit surface.
    solid(w, d, 0.28, y - 0.12, 0.12, {
      edge: s.edge,
      body: s.deep,
      top: s.body,
      rim: s.rim,
    });
    solid(w + 0.1, d + 0.1, 0.3, y, 0.26, {
      edge: s.edge,
      body: s.body,
      top: s.top,
      rim: s.rim,
    });
    solid(w - 0.18, d - 0.18, 0.26, y + 0.26, 0.075, {
      edge: s.edge,
      body: s.body,
      top: s.top,
      rim: "#f4f8ff",
    });
    let yp = y + 0.337;
    const labelColor = "#243850";
    // Draw etched circuit traces on the genuine projected 3D surface.
    for (let n = 0; n < 7; n++) {
      let z = -1.17 + n * 0.37;
      for (let side of [-1, 1]) {
        let a = side * 1.69,
          b = side * (1.15 + (n % 3) * 0.1),
          c = side * 0.77;
        polyline(
          [
            [a, yp, z],
            [b, yp, z],
            [c, yp, z * 0.65],
          ],
          s.deep + "aa",
          1.3,
        );
        circleOnPlane(a, yp + 0.003, z, 0.028, s.edge);
      }
    }
    for (let n = 0; n < 5; n++) {
      let x = -1.4 + n * 0.7;
      polyline(
        [
          [x, yp, -1.42],
          [x, yp, -1.18],
          [x * 0.64, yp, -0.76],
        ],
        s.deep + "80",
        1,
      );
      polyline(
        [
          [x, yp, 1.42],
          [x, yp, 1.18],
          [x * 0.64, yp, 0.76],
        ],
        s.deep + "80",
        1,
      );
    }
    for (let x of [-1.67, 1.67])
      for (let z of [-1.39, 1.39]) {
        circleOnPlane(x, yp, z, 0.088, "#8392aa");
        circleOnPlane(x, yp + 0.002, z, 0.053, "#f3f6fc");
      }
    // Inner square processor, metal contacts, engraved name.
    let cs = i === 2 ? 1.66 : 1.42;
    for (let n = 0; n < 9; n++) {
      let k = -0.57 + n * 0.1425;
      for (let z of [-0.83, 0.83])
        solid(
          0.07,
          0.22,
          0.02,
          yp,
          0.018,
          { edge: "#a27c43", body: "#d1a767", top: "#f0d29c", rim: "#fff1ca" },
          k,
          z,
        );
      for (let x of [-0.88, 0.88])
        solid(
          0.22,
          0.07,
          0.02,
          yp,
          0.018,
          { edge: "#a27c43", body: "#d1a767", top: "#f0d29c", rim: "#fff1ca" },
          x,
          k,
        );
    }
    solid(cs, cs * 0.9, 0.13, yp, 0.115, {
      edge: "#152843",
      body: "#3e5276",
      top: "#62769b",
      rim: "#b7cce4",
    });
    solid(cs - 0.1, cs * 0.9 - 0.1, 0.1, yp + 0.115, 0.055, {
      edge: "#132539",
      body: "#354b68",
      top: "#26394f",
      rim: "#8baccb",
    });
    planeText(
      s.chip,
      0,
      yp + 0.175,
      -0.03,
      i === 2 ? 0.65 : 0.42,
      "#f5f9ff",
      "800",
    );
    planeText(
      i === 2 ? "NEXUS" : "ENGINE",
      0,
      yp + 0.176,
      0.39,
      0.1,
      "#a9bfd8",
      "600",
      true,
    );
    planeText(s.label, 0, yp + 0.004, -1.31, 0.19, labelColor, "700", true);
    planeText(s.sub, 0, yp + 0.004, 1.31, 0.12, "#34516b", "600", true);
    // Front status strip follows actual board rotation (emissive line).
    const a = project([0.38, y + 0.08, 1.805]),
      b = project([1.58, y + 0.08, 1.805]);
    ctx.save();
    ctx.shadowColor = s.em;
    ctx.shadowBlur = targetMode === s.key ? 15 : 6;
    ctx.strokeStyle = s.em;
    ctx.lineWidth = targetMode === s.key ? 4 : 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.restore();
  }
  function draw(now) {
    requestAnimationFrame(draw);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!W || !H || !visible) return;
    if (rotating && !pointerActive && !reduce) autoPhase += dt * 0.27;
    yaw = dragAngle + autoPhase - 0.42;
    pitch = 0.54 + tilt * 0.18;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    cameraScale = Math.min(W * 0.177, H * 0.179);
    // Elliptical contact shadow and 3D orbit marks on the ground plane.
    const ground = project([0, -2.16, 0]);
    ctx.save();
    ctx.translate(ground.x, ground.y);
    ctx.scale(1, 0.42);
    let shadow = ctx.createRadialGradient(
      0,
      0,
      cameraScale * 0.25,
      0,
      0,
      cameraScale * 3.13,
    );
    shadow.addColorStop(0, "rgba(45,71,118,.32)");
    shadow.addColorStop(0.48, "rgba(56,77,125,.18)");
    shadow.addColorStop(1, "rgba(60,80,120,0)");
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(0, 0, cameraScale * 3.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    for (let r of [2.98, 3.61]) {
      const pts = [];
      for (let j = 0; j <= 92; j++) {
        let a = (j / 92) * Math.PI * 2;
        pts.push([r * Math.cos(a), -2.1, r * Math.sin(a)]);
      }
      polyline(pts, "rgba(83,126,188,.22)", 1);
    }
    for (let j = 0; j < 16; j++) {
      let a = (j / 16) * Math.PI * 2 + autoPhase * 0.17;
      circleOnPlane(
        2.98 * Math.cos(a),
        -2.09,
        2.98 * Math.sin(a),
        j % 4 === 0 ? 0.042 : 0.02,
        "#91aacf",
      );
    }
    // Four guide pillars subtend the plates; layers split in an engineering exploded view.
    for (let i = 0; i < 3; i++) {
      const desired =
        (i - 1) * (exploded ? 1.37 : 0.99) +
        (exploded && targetMode === shades[i].key
          ? i === 0
            ? -0.11
            : 0.13
          : 0);
      layerYs[i] += (desired - layerYs[i]) * 0.13;
    }
    for (const x of [-1.67, 1.67])
      for (const z of [-1.35, 1.35])
        polyline(
          [
            [x, layerYs[0] - 0.12, z],
            [x, layerYs[2] + 0.27, z],
          ],
          "rgba(103,139,185,.42)",
          1.8,
        );
    for (let i = 0; i < 3; i++) drawBoard(i, layerYs[i]);
  }
  function resize() {
    W = mount.clientWidth;
    H = mount.clientHeight;
    DPR = Math.min(devicePixelRatio, 1.6);
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
  }
  new ResizeObserver(resize).observe(mount);
  resize();
  new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
    },
    { rootMargin: "150px" },
  ).observe(mount);
  mount.addEventListener("pointerdown", (e) => {
    pointerActive = true;
    lastX = e.clientX;
    lastY = e.clientY;
    mount.setPointerCapture(e.pointerId);
    rotating = false;
    ui.rotate.setAttribute("aria-pressed", "false");
    ui.rotate.textContent = "Rotate engine";
  });
  mount.addEventListener("pointermove", (e) => {
    if (pointerActive) {
      dragAngle += (e.clientX - lastX) * 0.008;
      tilt = Math.max(-0.4, Math.min(0.52, tilt + (e.clientY - lastY) * 0.004));
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });
  mount.addEventListener("pointerup", () => (pointerActive = false));
  mount.addEventListener("pointercancel", () => (pointerActive = false));
  requestAnimationFrame(draw);
}
