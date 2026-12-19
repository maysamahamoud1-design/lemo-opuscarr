// Waayo #08 · El Niño — "Fahaan — Somali Hologram Documentary" style.
// Three 3D worlds drawn as glowing line-art on deep navy (a globe in space, a low Pacific flyover, the real Somalia terrain with
// contour lines), one documentary camera moving between them, and a 2D layer on top: 1–2-word captions, handwritten notes,
// the koofiyad "?" mascot, figures in Somali dress, the gold caws border. The last frame runs straight into the first.
import * as THREE from 'three';
import { makePost } from './post.js';

const W = 1080, H = 1920, D2R = Math.PI / 180, SC = window.SC, DUR = window.DUR, WORDS = window.WORDS;
const NAVY = '#0b1626', CYAN = '#3ee6e0', BLUE = '#4189dd', GOLD = '#ffd23f', PINK = '#ff5c8a', WHITE = '#ffffff';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, inv = (a, b, x) => clamp((x - a) / (b - a));
const E = { o3: (t) => 1 - Math.pow(1 - clamp(t), 3), io: (t) => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  oBack: (t, s = 1.9) => (t = clamp(t) - 1, t * t * ((s + 1) * t + s) + 1), oExp: (t) => (t = clamp(t), t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)) };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const S = (id) => SC.find((s) => s.id === id);
const wt = (id, p, n = 0) => { let k = 0; for (const x of WORDS[id]) if (x.w.toLowerCase().startsWith(p.toLowerCase()) && k++ === n) return S(id).v + x.t0; throw new Error(`word ${p} not in ${id}`); };
const T = { s02: S('s02').t, s03: S('s03').t, s04: S('s04').t, s05: S('s05').t, s06: S('s06').t };
const tLoop = wt('s06', 'sidaas') - 0.1;

// ───────── renderer, scene, post ─────────
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.NoToneMapping;
document.body.appendChild(renderer.domElement);
const ov = document.createElement('canvas'); ov.width = W; ov.height = H; document.body.appendChild(ov); const g = ov.getContext('2d');
const scene = new THREE.Scene(); scene.background = new THREE.Color(NAVY);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.01, 100);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: false });
post.bloom.strength = 0.85; post.bloom.radius = 0.55; post.bloom.threshold = 0.3; post.dof.maxCoc = 7;
const VU = post.vig.uniforms; VU.amt.value = 0.55; VU.warm.value = 0; VU.sat.value = 1.05; VU.contrast.value = 0.08;
const C3 = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const ringTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.strokeStyle = '#fff'; x.lineWidth = 7; x.shadowColor = '#fff'; x.shadowBlur = 12; x.beginPath(); x.arc(64, 64, 52, 0, Math.PI * 2); x.stroke(); return new THREE.CanvasTexture(c); })();
const sprite = (tex, col, k = 1) => new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: C3(col, k), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));

// ───────── world 1: the globe in space ─────────
const G1 = new THREE.Group(); scene.add(G1);
const sph = (lon, lat, r = 1) => new THREE.Vector3(r * Math.cos(lat * D2R) * Math.sin(lon * D2R), r * Math.sin(lat * D2R), r * Math.cos(lat * D2R) * Math.cos(lon * D2R));
const globe = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.ShaderMaterial({
  uniforms: { cA: { value: C3('#0e2038') }, cR: { value: C3(CYAN, 0.9) } },
  vertexShader: 'varying vec3 vN, vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform vec3 cA, cR; varying vec3 vN, vV; void main(){ float r = pow(1. - max(dot(vN, vV), 0.), 3.); gl_FragColor = vec4(cA + cR * r, 1.); }' }));
G1.add(globe);
const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.06, 64, 48), new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide,
  uniforms: { c: { value: C3(CYAN, 0.7) } },
  vertexShader: 'varying vec3 vN, vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform vec3 c; varying vec3 vN, vV; void main(){ float r = pow(1. - abs(dot(vN, vV)), 4.); gl_FragColor = vec4(c * r, 1.); }' }));
G1.add(atmo);
const lineGeo = (rings, r, lonlat = (p) => p) => { const P = []; for (const ring of rings) for (let i = 0; i + 1 < ring.length; i++) { const a = sph(...lonlat(ring[i]), r), b = sph(...lonlat(ring[i + 1]), r); P.push(a.x, a.y, a.z, b.x, b.y, b.z); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return geo; };
const coastMat = new THREE.LineBasicMaterial({ color: C3(CYAN, 1.4), transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
G1.add(new THREE.LineSegments(lineGeo(window.LAND, 1.003), coastMat));
const grat = []; for (let lat = -60; lat <= 60; lat += 30) { const r = []; for (let lon = -180; lon <= 180; lon += 4) r.push([lon, lat]); grat.push(r); }
for (let lon = -180; lon < 180; lon += 30) { const r = []; for (let lat = -80; lat <= 80; lat += 4) r.push([lon, lat]); grat.push(r); }
G1.add(new THREE.LineSegments(lineGeo(grat, 1.001), new THREE.LineBasicMaterial({ color: C3(CYAN, 0.5), transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false })));
const somMat = new THREE.LineBasicMaterial({ color: C3(WHITE, 1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
G1.add(new THREE.LineSegments(lineGeo(window.SOM, 1.006), somMat));
const PAC = [-150, 0], SOMP = [46, 5];
const pulse = sprite(glowTex, PINK, 1.8); pulse.position.copy(sph(...PAC, 1.02)); G1.add(pulse);
const rings = [0, 1, 2].map(() => { const s = sprite(ringTex, PINK, 2); s.position.copy(sph(...PAC, 1.02)); G1.add(s); return s; });
const water = sprite(glowTex, BLUE, 1.4); water.position.copy(sph(...SOMP, 1.02)); G1.add(water);
// the pink arc from the Pacific to Somalia (a tube drawn on)
const arcPts = []; for (let i = 0; i <= 120; i++) { const u = i / 120; const a = sph(...PAC), b = sph(...SOMP); const v = new THREE.Vector3().copy(a).lerp(b, u).normalize();
  if (u > 0 && u < 1 && a.dot(b) < -0.2) { /* take the westward way round */ } arcPts.push(v.multiplyScalar(1 + 0.28 * Math.sin(u * Math.PI))); }
// westward great circle: rotate PAC toward SOMP through the Indian Ocean side (lon decreasing from -150 to -314)
arcPts.length = 0; for (let i = 0; i <= 120; i++) { const u = i / 120; arcPts.push(sph(lerp(-150, -314, u), lerp(0, 5, u) + 14 * Math.sin(u * Math.PI), 1 + 0.22 * Math.sin(u * Math.PI))); }
const arcGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts), 240, 0.007, 6, false);
const arc = new THREE.Mesh(arcGeo, new THREE.MeshBasicMaterial({ color: C3(PINK, 2.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); G1.add(arc);
const stars = (() => { const P = []; for (let i = 0; i < 1800; i++) { const v = new THREE.Vector3(hash(i) - 0.5, hash(i + 9) - 0.5, hash(i + 17) - 0.5).normalize().multiplyScalar(40 + hash(i + 3) * 30); P.push(v.x, v.y, v.z); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({ color: C3(WHITE, 1.2), size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); })();
scene.add(stars);

// ───────── world 2: the Pacific, low ─────────
const G2 = new THREE.Group(); G2.position.set(0, -500, 0); scene.add(G2);
const sea2 = new THREE.Mesh(new THREE.PlaneGeometry(600, 600, 1, 1), new THREE.ShaderMaterial({ uniforms: { cA: { value: C3('#0d2140') }, cL: { value: C3(CYAN, 0.55) } },
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec3 cA, cL; varying vec3 vW; void main(){ vec2 q = vW.xz / 12.; vec2 f = abs(fract(q) - .5); vec2 fw = fwidth(q) * 1.2;
    float l = 1. - min(smoothstep(.5 - fw.x, .5, f.x) * 0. + smoothstep(0., fw.x, .5 - f.x), smoothstep(0., fw.y, .5 - f.y));
    float fade = exp(-length(vW.xz - cameraPosition.xz) / 220.); gl_FragColor = vec4(cA + cL * l * .6 * fade, 1.); }` }));
sea2.rotation.x = -Math.PI / 2; G2.add(sea2);
const warm = new THREE.Mesh(new THREE.PlaneGeometry(170, 90), new THREE.MeshBasicMaterial({ map: glowTex, color: C3(PINK, 1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
warm.rotation.x = -Math.PI / 2; warm.position.y = 0.4; G2.add(warm);
const NW = 900, windGeo = new THREE.BufferGeometry(), windPos = new Float32Array(NW * 6); windGeo.setAttribute('position', new THREE.BufferAttribute(windPos, 3));
const windMat = new THREE.LineBasicMaterial({ color: C3(CYAN, 2), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
G2.add(new THREE.LineSegments(windGeo, windMat));
const boat = new THREE.Group();   // a tiny glowing fishing boat (used on the globe in scene 3, drawn in 2D there instead)

// ───────── world 3: the real Somalia terrain, contour lines ─────────
const J = (u) => fetch(u).then((r) => r.json()), B = (u) => fetch(u).then((r) => r.arrayBuffer());
const [meta, hraw] = await Promise.all([J('assets/meta.json'), B('assets/height.bin')]);
const hbuf = new Float32Array(hraw), { GW, GH, km_px, width_km: WK, height_km: HK } = meta, [MX0, MY0] = meta.merc, NZ = 2 ** meta.z * 256, EXV = 34;
const merc = (lon, lat) => [(lon + 180) / 360 * NZ, (1 - Math.asinh(Math.tan(lat * D2R)) / Math.PI) / 2 * NZ];
const xz = (lon, lat) => { const [mx, my] = merc(lon, lat); return [(mx - MX0) * km_px - WK / 2, (my - MY0) * km_px - HK / 2]; };
const bil = (gx, gz) => { const x0 = clamp(Math.floor(gx), 0, GW - 2), z0 = clamp(Math.floor(gz), 0, GH - 2), fx = clamp(gx - x0), fz = clamp(gz - z0);
  const a = hbuf[z0 * GW + x0], b = hbuf[z0 * GW + x0 + 1], c = hbuf[(z0 + 1) * GW + x0], d = hbuf[(z0 + 1) * GW + x0 + 1]; return (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz; };
const hAt = (X, Z) => bil((X + WK / 2) / WK * (GW - 1), (Z + HK / 2) / HK * (GH - 1));
const yOf = (h) => Math.max(h, 0) / 1000 * EXV;
const tp = (lon, lat, lift = 0) => { const [X, Z] = xz(lon, lat); return new THREE.Vector3(X, yOf(hAt(X, Z)) + lift, Z); };
const G3 = new THREE.Group(); G3.position.set(0, -20000, 0); scene.add(G3);
const terrU = { cBase: { value: C3('#0f2440') }, cLine: { value: C3(CYAN, 1.5) }, cBlue: { value: C3(BLUE, 1.8) }, cGold: { value: C3(GOLD, 1.5) },
  uFlood: { value: 0 }, uDry: { value: 0 }, MY0: { value: MY0 }, HK: { value: HK }, kmpx: { value: km_px }, NZ: { value: NZ }, gy: { value: -20000 } };
const terrain = (() => {
  const st = 3, nx = Math.floor((GW - 1) / st) + 1, nz = Math.floor((GH - 1) / st) + 1, P = new Float32Array(nx * nz * 3), Hh = new Float32Array(nx * nz), idx = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const gx = i * st, gz = j * st, h = hbuf[gz * GW + gx], k = j * nx + i;
    P[k * 3] = gx / (GW - 1) * WK - WK / 2; P[k * 3 + 1] = yOf(h); P[k * 3 + 2] = gz / (GH - 1) * HK - HK / 2; Hh[k] = h; }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; idx.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('aH', new THREE.BufferAttribute(Hh, 1)); geo.setIndex(idx);
  return new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: terrU,
    vertexShader: 'attribute float aH; varying float vH; varying vec3 vL; void main(){ vH = aH; vL = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 cBase, cLine, cBlue, cGold; uniform float uFlood, uDry, MY0, HK, kmpx, NZ; varying float vH; varying vec3 vL;
      void main(){ if (vH <= 0.) discard;
        float my = MY0 + (vL.z + HK * .5) / kmpx; float lat = degrees(atan(sinh(3.14159265 * (1. - 2. * my / NZ))));
        float hc = vH / 320.; float d = min(fract(hc), 1. - fract(hc)); float line = 1. - smoothstep(0., fwidth(hc) * 1.3, d);
        float major = 1. - smoothstep(0., fwidth(hc / 5.) * 1.3, min(fract(hc / 5.), 1. - fract(hc / 5.)));
        float coast = 1. - smoothstep(0., 35., vH);
        vec3 lc = cLine; lc = mix(lc, cBlue, uFlood * (1. - smoothstep(3., 4.5, lat))); lc = mix(lc, cGold, uDry * smoothstep(5.5, 7.5, lat));
        float shade = .55 + .45 * clamp(vH / 2500., 0., 1.);
        gl_FragColor = vec4(cBase * shade + lc * (line * .38 + major * .42 + coast * .8), 1.); }` }));
})();
G3.add(terrain);
const waterU = { cA: { value: C3('#0c1f3a') }, cL: { value: C3(CYAN, 0.45) }, cPink: { value: C3(PINK, 1.2) }, uWarm: { value: 0 }, uCool: { value: 0 }, cBlue: { value: C3(BLUE, 1.2) }, WK: { value: WK } };
const water3 = new THREE.Mesh(new THREE.PlaneGeometry(WK, HK), new THREE.ShaderMaterial({ uniforms: waterU,
  vertexShader: 'varying vec3 vL; void main(){ vL = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform vec3 cA, cL, cPink, cBlue; uniform float uWarm, uCool, WK; varying vec3 vL;
    void main(){ vec2 q = vL.xy / 120.; vec2 f = min(fract(q), 1. - fract(q)); vec2 fw = fwidth(q) * 1.2; float l = max(1. - smoothstep(0., fw.x, f.x), 1. - smoothstep(0., fw.y, f.y));
      float lon = 28. + (vL.x + WK * .5) / WK * 36.; float east = smoothstep(46., 52., lon);
      gl_FragColor = vec4(cA + cL * l * .35 + cPink * uWarm * east * .55 + cBlue * uCool * east * .35, 1.); }` }));
water3.rotation.x = -Math.PI / 2; water3.position.y = 0.5; G3.add(water3);
const tube = (pts, r, col, k) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, r, 6, false), new THREE.MeshBasicMaterial({ color: C3(col, k), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
const JUBBA = [[39.6, 5.6], [40.8, 4.7], [42.05, 4.17], [42.35, 3.3], [42.3, 2.4], [42.5, 1.4], [42.6, 0.6], [42.55, -0.2]];
const SHABELLE = [[42.5, 7.0], [43.55, 5.95], [44.6, 5.2], [45.2, 4.74], [45.5, 3.8], [45.5, 2.78], [45.12, 2.14], [44.4, 1.6], [43.6, 1.0], [42.9, 0.55]];
const riverPts = (L) => { const out = []; for (let i = 0; i + 1 < L.length; i++) for (let k = 0; k < 6; k++) { const u = k / 6; out.push(tp(lerp(L[i][0], L[i + 1][0], u), lerp(L[i][1], L[i + 1][1], u), 3)); } out.push(tp(...L[L.length - 1], 3)); return out; };
const rivers = [JUBBA, SHABELLE].map((L) => { const a = tube(riverPts(L), 4, BLUE, 2.4), b = tube(riverPts(L), 11, BLUE, 0.8); G3.add(a, b); return b; });
const somLine = (() => { const P = []; const r = window.SOM[0]; for (let i = 0; i + 1 < r.length; i++) { const a = tp(...r[i], 4), b = tp(...r[i + 1], 4); P.push(a.x, a.y, a.z, b.x, b.y, b.z); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: C3(WHITE, 1.4), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })); })();
G3.add(somLine);
const clouds = []; for (let i = 0; i < 34; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color('#bfe4ff'), transparent: true, depthWrite: false })); s.userData = { lon: 47 + hash(i) * 7, lat: -1 + hash(i + 5) * 10, y: 180 + hash(i + 7) * 120, sc: 200 + hash(i + 3) * 200 }; G3.add(s); clouds.push(s); }
const NS = 500, steamGeo = new THREE.BufferGeometry(), steamPos = new Float32Array(NS * 3); steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
const steamMat = new THREE.PointsMaterial({ color: C3(PINK, 1.6), size: 5, sizeAttenuation: false, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }); G3.add(new THREE.Points(steamGeo, steamMat));
const NR = 1100, rainGeo = new THREE.BufferGeometry(), rainPos = new Float32Array(NR * 6); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainMat = new THREE.LineBasicMaterial({ color: C3(BLUE, 2.2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }); G3.add(new THREE.LineSegments(rainGeo, rainMat));
const SEEDS = Array.from({ length: Math.max(NS, NR, NW) }, (_, i) => [hash(i + 1), hash(i + 101), hash(i + 201), hash(i + 301)]);

// ───────── the camera, shot by shot ─────────
// the opening globe (also the last shot): τ runs from before 0 so the first frame already moves
const openingState = (tau) => {
  const w = E.io(inv(0.75, 1.5, tau));
  return { L: lerp(-150 + 6 * tau, -314, w), phi: lerp(4, 9, w), d: lerp(5.4, 2.9, w), arc: inv(0.25, 1.15, tau), water: E.o3(inv(1.15, 1.9, tau)), pulseCol: PINK, somCol: null };
};
function setGlobe(st, t) {
  G1.visible = stars.visible = true; G2.visible = G3.visible = false;
  G1.rotation.y = -st.L * D2R;
  camera.near = 0.01; camera.far = 200; camera.fov = 40 + (st.punch || 0);
  camera.position.set(0, st.d * Math.sin(st.phi * D2R), st.d * Math.cos(st.phi * D2R)); camera.lookAt(0, 0, 0);
  stars.position.copy(camera.position).multiplyScalar(0.0);
  const pk = 0.8 + 0.2 * Math.sin(t * 6); pulse.scale.setScalar(0.11 * pk); pulse.material.color.copy(C3(st.pulseCol, 2.2));
  rings.forEach((r, i) => { const u = ((t * 0.8 + i / 3) % 1 + 1) % 1; r.scale.setScalar(0.04 + u * 0.2); r.material.opacity = 1 - u; r.material.color.copy(C3(st.pulseCol, 2)); });
  arc.geometry.setDrawRange(0, Math.floor(arcGeo.index.count * clamp(st.arc)) - (Math.floor(arcGeo.index.count * clamp(st.arc)) % 3)); arc.visible = st.arc > 0.001;
  water.scale.setScalar(0.02 + 0.1 * st.water * (0.85 + 0.15 * Math.sin(t * 5))); water.visible = st.water > 0.001;
  somMat.color.copy(st.somCol ? C3(st.somCol, 1.8) : C3(WHITE, 1.4).lerp(C3(BLUE, 2), st.water));
  post.dof.focus = st.d; post.dof.aper = 0.6;
}
function setPacific(t) {
  G2.visible = true; G1.visible = stars.visible = G3.visible = false;
  const lt = t - T.s02, td = wt('s02', 'daciifa,') - T.s02, tb = wt('s02', 'biyaha') - T.s02;
  camera.near = 0.5; camera.far = 2000; camera.fov = 52;
  camera.position.set(lerp(-10, 12, inv(0, 6.5, lt)), -500 + lerp(10, 7, inv(0, 6.5, lt)), lerp(70, 40, inv(0, 6.5, lt))); camera.lookAt(0, -500, -60);
  const weak = E.io(inv(td - 0.3, td + 0.8, lt)), v = lerp(40, 9, weak), len = lerp(9, 2.5, weak);
  for (let i = 0; i < NW; i++) { const s = SEEDS[i], x = ((s[0] * 300 - v * lt - 150) % 300 + 300) % 300 - 150, z = -220 + s[1] * 250, y = 1 + s[2] * 5;
    windPos.set([x, y, z, x - len, y, z], i * 6); }
  windGeo.attributes.position.needsUpdate = true; windMat.opacity = lerp(0.9, 0.3, weak);
  warm.position.x = lerp(-90, 75, E.io(inv(tb - 0.4, tb + 1.6, lt))); warm.position.z = -60; warm.scale.setScalar(lerp(0.9, 1.15, inv(tb, tb + 1.6, lt)));
  post.dof.focus = 60; post.dof.aper = 2.2;
}
function setTerrain(t) {
  G3.visible = true; G1.visible = stars.visible = G2.visible = false;
  camera.near = 2; camera.far = 30000; camera.fov = 42;
  let from, to, look;
  if (t < T.s05) {    // scene 4: dive from above the clouds down to a tilted view of the Horn
    const lt = t - T.s04, p = E.io(inv(0, 1.6, lt));
    from = tp(50.5, 1.5, lerp(3400, 820, p)); from.x += lerp(0, 380, p); from.z += lerp(0, 820, p);
    look = tp(45.2, 5.2, 0); const drift = lt * 18; from.x -= drift;
  } else {            // scene 5: low along the rivers, then up to see it all
    const lt = t - T.s05, tr = wt('s05', 'sannadkan:') - T.s05 - 0.3, p = E.io(inv(0, tr, lt)), r = E.io(inv(tr, tr + 1.6, lt));
    const a = tp(lerp(45.9, 43.2, p), lerp(1.0, 3.2, p), 150), b = tp(47.6, -6.5, 1700);
    from = a.clone().lerp(b, r); look = tp(lerp(44.2, 42.4, p), lerp(2.8, 4.6, p), 0).lerp(tp(45.4, 6.2, 0), r);
  }
  camera.position.copy(from).add(G3.position); camera.lookAt(look.clone().add(G3.position));
  post.dof.focus = from.distanceTo(look); post.dof.aper = 0.5;
}
function updateTerrainFX(t) {
  const lt4 = t - T.s04, lt5 = t - T.s05;
  waterU.uWarm.value = t < T.s05 ? E.io(inv(0.4, 2.0, lt4)) : 1 - E.io(inv(0, 2, lt5)) * 0.6; waterU.uCool.value = 0;
  for (const c of clouds) { const u = c.userData, x = (t - T.s04) * 0.22; const p = tp(u.lon - x * 3, u.lat, 0); c.position.set(p.x, u.y, p.z); c.scale.setScalar(u.sc); c.material.opacity = t < T.s05 ? E.o3(inv(1.2, 2.6, lt4)) * 0.22 : 0.12; }
  const sv = t < T.s05 ? E.o3(inv(0.8, 1.6, lt4)) : 0.3;
  for (let i = 0; i < NS; i++) { const s = SEEDS[i], lon = 47.5 + s[0] * 5, lat = -1 + s[1] * 10, u = ((t * 0.35 + s[2]) % 1), p = tp(lon, lat, 0); steamPos.set([p.x, 5 + u * 230, p.z], i * 3); }
  steamGeo.attributes.position.needsUpdate = true; steamMat.opacity = sv;
  const rv = t < T.s05 ? E.o3(inv(wt('s04', 'roob') - T.s04 - 0.6, wt('s04', 'roob') - T.s04, lt4)) : 0.7;
  for (let i = 0; i < NR; i++) { const s = SEEDS[i], lon = 41 + s[0] * 6.5, lat = -1.5 + s[1] * 9, top = 260, u = ((t * 1.4 + s[2]) % 1), p = tp(lon, lat, 0), y = p.y + top * (1 - u);
    rainPos.set([p.x, y, p.z, p.x - 6, y - 26, p.z], i * 6); }
  rainGeo.attributes.position.needsUpdate = true; rainMat.opacity = rv;
  const fl = t >= T.s05 ? E.io(inv(0.2, 1.8, lt5)) : 0; terrU.uFlood.value = fl; rivers.forEach((r) => (r.material.opacity = 0.7 * fl));
  terrU.uDry.value = t >= T.s05 ? E.io(inv(wt('s05', 'waqooyiga') - T.s05 - 0.4, wt('s05', 'waqooyiga') - T.s05 + 0.6, lt5)) : 0;
}
// scene 3 and scene 6 use the globe
const s3State = (t) => { const lt = t - T.s03; return { L: lerp(-205, -150, lt / 6.6), phi: lerp(18, 6, E.io(inv(0, 6.6, lt))), d: lerp(3.6, 4.2, inv(0, 6.6, lt)), arc: 0, water: 0, pulseCol: PINK, somCol: null }; };
const s6State = (t) => { const p = E.io(inv(T.s06, tLoop, t)), o = openingState(t - DUR);
  return { L: lerp(-314, o.L, p), phi: lerp(9, o.phi, p), d: lerp(3.0, o.d, p), arc: 0, water: 0, pulseCol: t < tLoop - 0.6 ? BLUE : PINK, somCol: p < 0.6 ? GOLD : null }; };

// whip / dive transitions between worlds: a white-cyan streak flash
const CUTS = [T.s02, T.s03, T.s04, T.s06];

// ───────── the 2D layer ─────────
const KEY = /^(el|niño|niña|baasifigga|kulul|daciifa|hindiya|deyrta|daad|abaar|la|kumanaan|wiilka|yar)/i;
const CH = []; for (const s of SC) { const ws = WORDS[s.id].map((x) => ({ ...x, t0: s.v + x.t0, t1: s.v + x.t1 })); let cur = [];
  ws.forEach((x, i) => { cur.push(x); const end = /[,.…?:!]$/.test(x.w) || /'[.,]?$/.test(x.w);
    if (i === ws.length - 1 || end || cur.length >= 2) { CH.push({ id: s.id, ws: cur, t0: cur[0].t0 }); cur = []; } }); }
const chunkAt = (t) => { let c = CH[0]; for (const x of CH) if (t >= x.t0 - 0.04) c = x; return c; };
const font = (w, px, f = 'Montserrat') => `${w} ${px}px ${f === 'Montserrat' ? 'Montserrat' : `"${f}"`}`;
function txt(s, x, y, px, col, o = {}) { g.save(); g.font = font(o.w || 900, px, o.f || 'Montserrat'); g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.letterSpacing = o.ls || '0px';
  if (o.rot) { g.translate(x, y); g.rotate(o.rot); x = 0; y = 0; } if (o.k !== undefined) { g.translate(x, y); g.scale(o.k, o.k); x = 0; y = 0; }
  g.shadowColor = o.glow || 'rgba(0,0,0,.6)'; g.shadowBlur = o.blur ?? 18; g.fillStyle = col; g.fillText(s, x, y); g.restore(); }
function caws(y, a = 1) { g.save(); g.globalAlpha = a * 0.9; g.strokeStyle = GOLD; g.lineWidth = 4; g.shadowColor = GOLD; g.shadowBlur = 8; g.beginPath();
  for (let x = 40, i = 0; x <= W - 40; x += 22, i++) (i ? g.lineTo(x, y + (i % 2 ? -11 : 11)) : g.moveTo(x, y + 11)); g.stroke();
  g.globalAlpha = a * 0.5; g.lineWidth = 2; g.beginPath(); g.moveTo(40, y - 20); g.lineTo(W - 40, y - 20); g.moveTo(40, y + 20); g.lineTo(W - 40, y + 20); g.stroke(); g.restore(); }
function note(s, x, y, k, col = GOLD, rot = -0.06) { if (k <= 0) return; txt(s, x, y, 78, col, { f: 'Caveat', w: 700, rot, k: E.oBack(k), glow: 'rgba(0,0,0,.5)', blur: 10 });
  g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = col; g.lineWidth = 4; g.lineCap = 'round'; g.globalAlpha = clamp(k); g.font = font(700, 78, 'Caveat'); const w = g.measureText(s).width * E.o3(k);
  g.beginPath(); g.moveTo(-w / 2, 46); g.quadraticCurveTo(0, 54, w / 2, 42); g.stroke(); g.restore(); }
function source(s, k = 1) { if (k <= 0) return; g.save(); g.globalAlpha = 0.85 * clamp(k); g.font = font(500, 24, 'DM Mono'); g.letterSpacing = '2px'; g.fillStyle = CYAN; g.textAlign = 'center'; g.fillText(s, W / 2, 1545); g.restore(); }
function pill(s, x, y, k, col = CYAN, px = 30) { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k); g.font = font(800, px); g.letterSpacing = '3px'; const tw = g.measureText(s).width;
  g.strokeStyle = col; g.lineWidth = 3; g.shadowColor = col; g.shadowBlur = 12; g.fillStyle = 'rgba(11,22,38,.75)'; g.beginPath(); g.roundRect(x - tw / 2 - 22, y - px * 0.85, tw + 44, px * 1.7, px * 0.85); g.fill(); g.stroke();
  g.shadowBlur = 0; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 2); g.restore(); }
// the koofiyad "?" mascot (faceless): a glowing question mark with a tiny cap, pointing
function mascot(x, y, k, point = -1, t = 0) { if (k <= 0) return; g.save(); g.translate(x, y + Math.sin(t * 4) * 6); g.scale(E.oBack(k, 2.4), E.oBack(k, 2.4));
  g.shadowColor = CYAN; g.shadowBlur = 24; g.fillStyle = WHITE; g.font = font(900, 190); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 0);
  g.fillStyle = GOLD; g.shadowColor = GOLD; g.shadowBlur = 10; g.beginPath(); g.ellipse(4, -92, 40, 22, 0, Math.PI, 0); g.fill(); g.fillRect(-36, -94, 80, 9);
  g.strokeStyle = NAVY; g.lineWidth = 3; g.beginPath(); for (let i = -30; i <= 34; i += 10) { g.moveTo(i, -96); g.lineTo(i + 5, -104); g.lineTo(i + 10, -96); } g.stroke();
  g.strokeStyle = WHITE; g.lineWidth = 9; g.lineCap = 'round'; g.shadowColor = CYAN; g.shadowBlur = 14; const a = point;
  g.beginPath(); g.moveTo(10, 10); g.lineTo(10 + Math.cos(a) * 70, 10 + Math.sin(a) * 70); g.stroke(); disc2(10 + Math.cos(a) * 76, 10 + Math.sin(a) * 76, 9, WHITE); g.restore(); }
const disc2 = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
// faceless figures in Somali dress, glowing line-art; o: woman (dirac + garbasaar), jilbaab, man (macawis, shirt, koofiyad, shaal), elder (stick)
function figure(x, y, h, kind, t, col = CYAN) {
  const u = h / 10, sw = Math.sin(t * 5.5 + x) * 0.35; g.save(); g.strokeStyle = col; g.lineWidth = Math.max(3, u * 0.32); g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = col; g.shadowBlur = 14;
  const head = [x, y - u * 8.9], P = (pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); };
  g.beginPath(); g.arc(head[0], head[1], u * 0.95, 0, Math.PI * 2); g.stroke();                                   // a plain head, no features
  if (kind === 'woman' || kind === 'jilbaab') {
    P([[x - u * 1.1, y - u * 7.4], [x - u * 2.2, y], [x + u * 2.2, y], [x + u * 1.1, y - u * 7.4], [x - u * 1.1, y - u * 7.4]]);                          // dirac / jilbaab
    if (kind === 'woman') { P([[x - u * 1.2, y - u * 9.8], [x - u * 1.6, y - u * 7.2], [x + u * 1.4, y - u * 5.4], [x + u * 1.9, y - u * 2.8]]); }       // garbasaar over head and shoulder
    else { g.beginPath(); g.arc(head[0], head[1] + u * 0.3, u * 1.5, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); P([[x - u * 1.5, y - u * 8.4], [x - u * 1.9, y - u * 6.4]]); P([[x + u * 1.5, y - u * 8.4], [x + u * 1.9, y - u * 6.4]]); }
    for (const s of [-1, 1]) P([[x + s * u * 0.6, y], [x + s * u * 0.6 + sw * s * u, y + u * 0.2]]);
  } else {
    P([[x - u * 1.1, y - u * 7.6], [x + u * 1.1, y - u * 7.6], [x + u * 1.0, y - u * 4.6], [x - u * 1.0, y - u * 4.6], [x - u * 1.1, y - u * 7.6]]);    // shirt
    P([[x - u * 1.2, y - u * 4.6], [x - u * 1.4, y - u * 0.6], [x + u * 1.4, y - u * 0.6], [x + u * 1.2, y - u * 4.6]]);                                 // macawis
    g.save(); g.globalAlpha = 0.6; g.lineWidth = 2; for (let i = 1; i < 4; i++) { P([[x - u * 1.3, y - u * 4.6 + i * u], [x + u * 1.3, y - u * 4.6 + i * u]]); P([[x - u * 1.3 + i * u * 0.65, y - u * 4.6], [x - u * 1.3 + i * u * 0.65, y - u * 0.6]]); } g.restore();
    for (const s of [-1, 1]) P([[x + s * u * 0.6, y - u * 0.6], [x + s * u * 0.6 + sw * s * u * 0.8, y]]);
    g.beginPath(); g.ellipse(head[0], head[1] - u * 0.7, u * 0.95, u * 0.45, 0, Math.PI, 0); g.stroke();                                              // koofiyad
    P([[x - u * 1.1, y - u * 7.5], [x + u * 0.2, y - u * 6.0], [x + u * 0.4, y - u * 3.6]]);                                                             // shaal
    if (kind === 'elder') P([[x + u * 1.9, y - u * 6.0], [x + u * 2.4, y]]);                                                                              // ul (walking stick)
  }
  P([[x - u * 1.1, y - u * 7.1], [x - u * 1.9, y - u * 5.4]]); P([[x + u * 1.1, y - u * 7.1], [x + u * 1.9, y - u * 5.4]]);
  g.beginPath(); g.ellipse(x, y - u * 10.6, u * 1.5, u * 0.7, 0, 0, Math.PI * 2); g.stroke();                                                           // a bundle carried on the head
  g.restore();
}
const flash = (t, t0, col = GOLD, dur = 0.35) => { const a = 1 - inv(t0, t0 + dur, t); if (t < t0 || a <= 0) return; g.save(); g.globalAlpha = a * 0.35; g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); };
function whip(t) { for (const c of CUTS) { const d = (t - c) / 0.28; if (Math.abs(d) > 1) continue; const a = 1 - Math.abs(d);
  g.save(); g.globalAlpha = a * 0.85; g.fillStyle = 'rgba(200,250,255,.35)'; g.fillRect(0, 0, W, H); g.globalAlpha = a; g.strokeStyle = CYAN; g.shadowColor = CYAN; g.shadowBlur = 20;
  for (let i = 0; i < 28; i++) { const y = hash(i + Math.floor(c * 10)) * H, len = 300 + hash(i + 3) * 700, x = (hash(i + 7) * 1.6 - 0.3) * W + d * 500; g.lineWidth = 2 + hash(i) * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y); g.stroke(); } g.restore(); } }
const proj2 = (v) => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H, p.z]; };

function overlay(t) {
  g.clearRect(0, 0, W, H);
  // the dive through the clouds (start of scene 4)
  { const d = t - T.s04; if (d > -0.15 && d < 1.4) { const a = d < 0.5 ? E.o3(inv(-0.15, 0.4, d)) : 1 - inv(0.5, 1.4, d); g.save(); g.globalAlpha = a * 0.5; const gr = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1100); gr.addColorStop(0, '#bfefff'); gr.addColorStop(1, 'rgba(62,230,224,.15)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore(); } }
  // scene layers
  if (t < T.s02) { mascot(870, 1130, inv(0.9, 1.25, t), -2.5, t); }
  if (t >= T.s02 && t < T.s03) { const lt = t - T.s02;
    const a = proj2(new THREE.Vector3(-140, -500, -150)), b = proj2(new THREE.Vector3(140, -500, -150)); pill('ASIA', clamp(a[0], 150, 930), clamp(a[1] - 40, 420, 1100), E.oBack(inv(0.2, 0.5, lt))); pill('AMERICA', clamp(b[0], 150, 930), clamp(b[1] - 40, 420, 1100), E.oBack(inv(0.3, 0.6, lt)));
    const tn = wt('s02', 'daciifa,') - T.s02; note('dabaylo daciif ↓ = biyo kulul →', W / 2, 640, inv(tn, tn + 0.35, lt), GOLD); source('NOAA', E.o3(inv(0.4, 0.8, lt))); }
  if (t >= T.s03 && t < T.s04) { const lt = t - T.s03, t1 = wt('s03', '2') - T.s03 - 0.15, t2 = wt('s03', '9') - T.s03 - 0.15, tw = wt('s03', "'wiilka") - T.s03 - 0.2;
    const k1 = E.oBack(inv(t1, t1 + 0.3, lt), 2.4) * (1 - inv(t2 - 0.25, t2, lt)), k2 = E.oBack(inv(t2, t2 + 0.3, lt), 2.4) * (1 - inv(tw - 0.25, tw, lt));
    if (k1 > 0) txt('2–7 SANO', W / 2, 760, 150, GOLD, { k: k1, glow: 'rgba(255,210,63,.6)', blur: 30 });
    if (k2 > 0) txt('9–12 BILOOD', W / 2, 760, 130, GOLD, { k: k2, glow: 'rgba(255,210,63,.6)', blur: 30 });
    const bp = proj2(sph(-150, -4, 1.03).applyMatrix4(G1.matrixWorld)), kb = E.oBack(inv(tw, tw + 0.35, lt));
    if (kb > 0) { const [x, y] = [bp[0], bp[1] + Math.sin(t * 3) * 6]; g.save(); g.strokeStyle = WHITE; g.lineWidth = 5; g.shadowColor = CYAN; g.shadowBlur = 16; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(x - 60 * kb, y); g.lineTo(x + 60 * kb, y); g.lineTo(x + 42 * kb, y + 26 * kb); g.lineTo(x - 44 * kb, y + 26 * kb); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x - 4, y - 90 * kb); g.lineTo(x + 50 * kb, y - 12); g.closePath(); g.stroke(); g.restore();
      note('El Niño = "Wiilka yar"', W / 2, 1040, kb, WHITE, -0.04); }
    mascot(880, 1150, inv(t1 - 0.2, t1 + 0.15, lt) * (1 - inv(tw - 0.4, tw - 0.1, lt)), -2.3, t); source('NOAA', E.o3(inv(0.4, 0.8, lt))); }
  if (t >= T.s04 && t < T.s05) { const lt = t - T.s04, tx = wt('s04', 'xilliga') - T.s04 - 0.2;
    if (lt > 1.2) { const [x, y] = proj2(tp(51, 3, 0).add(G3.position)); pill('BADWEYNTA HINDIYA', clamp(x, 240, 840), clamp(y, 450, 1120), E.oBack(inv(1.4, 1.7, lt)), PINK, 26); }
    note('Deyr: Okt–Dis', W / 2, 560, inv(tx, tx + 0.35, lt), GOLD, -0.05); source('University of Bristol', E.o3(inv(1.6, 2.0, lt))); }
  if (t >= T.s05 && t < T.s06) { const lt = t - T.s05, tr = wt('s05', 'sannadkan:') - T.s05;
    const kc = inv(0.15, 1.6, lt) * (1 - inv(tr - 0.3, tr, lt)); if (kc > 0) { const v = Math.round(1200000 * E.o3(inv(0.15, 1.6, lt))); txt(v.toLocaleString('en-US'), W / 2, 560, 130, GOLD, { k: E.oBack(inv(0.15, 0.45, lt), 2), glow: 'rgba(255,210,63,.6)', blur: 30 }); note('+1.2 milyan', W / 2 + 180, 700, inv(1.5, 1.85, lt) * (1 - inv(tr - 0.3, tr, lt)), WHITE, -0.08); }
    for (let i = 0; i < 4; i++) { const k = (1 - inv(tr - 0.2, tr + 0.2, lt)); if (k <= 0) continue; const x = ((lt * 55 + i * 230) % 1300) - 120; g.save(); g.globalAlpha = k; figure(x, 1180, 230, ['woman', 'man', 'jilbaab', 'elder'][i], t + i); g.restore(); }
    if (lt > tr) { pill('KOONFUR: DAAD', 300, 1140, E.oBack(inv(tr + 0.6, tr + 0.9, lt)), BLUE, 26); pill('WAQOOYI: ABAAR', 760, 470, E.oBack(inv(wt('s05', 'waqooyiga') - T.s05, wt('s05', 'waqooyiga') - T.s05 + 0.3, lt)), GOLD, 26); pill('2026', 200, 470, E.oBack(inv(tr, tr + 0.3, lt)), CYAN, 26); }
    mascot(900, 820, inv(0.3, 0.6, lt) * (1 - inv(tr - 0.4, tr - 0.1, lt)), -2.9, t);
    source(lt < tr ? 'NRC' : 'WHO', 1); }
  if (t >= T.s06 && t < tLoop + 0.2) { const lt = t - T.s06, k = 1 - inv(tLoop - 0.3, tLoop + 0.2, t);
    g.save(); g.globalAlpha = 0.14 * k; g.fillStyle = BLUE; for (let y = 0; y < H; y += 8) g.fillRect(0, y + ((t * 300) % 8), W, 3); g.restore();
    txt('◀◀ 2025: LA NIÑA', W / 2, 520, 64, CYAN, { k: E.oBack(inv(0.05, 0.35, lt)) * k, glow: 'rgba(62,230,224,.6)', blur: 24 });
    note('Deyr engegan', W / 2, 1050, inv(wt('s06', 'deyr') - T.s06 - 0.1, wt('s06', 'deyr') - T.s06 + 0.25, lt) * k, GOLD); }
  if (t < T.s02 || t >= tLoop) { if (t >= tLoop) mascot(870, 1130, 1 - inv(tLoop, DUR - 0.6, t), -2.5, t); }
  // pattern interrupts: gold flashes on the big moments
  [wt('s02', 'daciifa,'), wt('s03', '2') - 0.15, wt('s03', '9') - 0.15, wt('s05', '') + 0.15, wt('s05', 'sannadkan:'), T.s06].forEach((x) => flash(t, x));
  whip(t);
  // frame furniture: caws border, episode tag, watermark
  caws(395); caws(1640);
  g.save(); g.font = font(500, 28, 'DM Mono'); g.letterSpacing = '4px'; g.fillStyle = GOLD; g.shadowColor = GOLD; g.shadowBlur = 10; g.fillText('WAAYO #08', 70, 330); g.restore();
  g.save(); g.globalAlpha = 0.85; if (window.drawIcon) window.drawIcon(g, W - 250, 320, 44, { shadow: false }); g.font = font(800, 24); g.letterSpacing = '5px'; g.fillStyle = WHITE; g.fillText('FAHAAN', W - 215, 329); g.restore();
  // captions: one or two words at a time, the key word or number in gold
  const c = chunkAt(t), s = c.ws.map((x) => x.w).join(' '), gold = c.ws.some((x) => /\d/.test(x.w) || KEY.test(x.w));
  const k = E.oBack(inv(c.t0 - 0.04, c.t0 + 0.14, t), 2.2); g.save(); g.font = font(900, 112); let px = 112; const tw = g.measureText(s).width; if (tw > 960) px = Math.floor(112 * 960 / tw); g.restore();
  txt(s, W / 2, 1400, px, gold ? GOLD : WHITE, { k: 0.85 + 0.15 * k, glow: gold ? 'rgba(255,210,63,.55)' : 'rgba(62,230,224,.45)', blur: 26 });
  return { s };
}

// ───────── frame ─────────
function frame(t) {
  if (t < T.s02) setGlobe(openingState(t), t);
  else if (t < T.s03) setPacific(t);
  else if (t < T.s04) setGlobe(s3State(t), t);
  else if (t < T.s06) { setTerrain(t); updateTerrainFX(t); }
  else if (t < tLoop) setGlobe(s6State(t), t);
  else setGlobe(openingState(t - DUR), t);
  camera.updateProjectionMatrix(); scene.updateMatrixWorld(true);
  post.composer.render();
  return overlay(t);
}

// ───────── sound events ─────────
const EV = [];
for (const s of SC) EV.push({ t: s.v, type: 'voice', id: s.id });
EV.push({ t: 0, type: 'clink' }, { t: 0.06, type: 'deep', dur: 1.0 }, { t: 0.75, type: 'whoosh', dur: 0.8 }, { t: 1.1, type: 'rain', dur: 1.0, gain: 0.6 }, { t: 1.0, type: 'pop', gain: 0.6 });
for (const c of CUTS) EV.push({ t: +(c - 0.2).toFixed(3), type: 'whoosh', dur: 0.6 });
EV.push({ t: T.s02 + 0.2, type: 'wind', dur: 5.8, gain: 0.8 }, { t: T.s02 + 0.3, type: 'sea', dur: 6, gain: 0.5 });
EV.push({ t: wt('s02', 'daciifa,'), type: 'pop', gain: 0.6 });
EV.push({ t: T.s03 + 0.1, type: 'tick', dur: 2.2 }, { t: wt('s03', '2') - 0.12, type: 'thump' }, { t: wt('s03', '9') - 0.12, type: 'thump' }, { t: wt('s03', "'wiilka") - 0.1, type: 'ding' });
EV.push({ t: T.s04 + 0.1, type: 'deep', dur: 1.2, gain: 0.8 }, { t: T.s04 + 0.8, type: 'sea', dur: 5.5, gain: 0.6 }, { t: wt('s04', 'roob') - 0.4, type: 'rain', dur: 3.5 }, { t: wt('s04', 'xilliga') - 0.2, type: 'pop' });
EV.push({ t: T.s05 + 0.1, type: 'tick', dur: 1.5 }, { t: T.s05 + 1.6, type: 'thump' }, { t: T.s05 + 0.2, type: 'rain', dur: 3, gain: 0.5 }, { t: wt('s05', 'sannadkan:') - 0.2, type: 'thunder', dur: 2.0 }, { t: wt('s05', 'sannadkan:'), type: 'whoosh', dur: 1.2 });
EV.push({ t: T.s06 + 0.05, type: 'tear', dur: 0.7 }, { t: tLoop, type: 'deep', dur: 1.4, gain: 0.8 });
EV.sort((a, b) => a.t - b.t);

await document.fonts.load('900 40px Montserrat'); await document.fonts.load('500 20px "DM Mono"'); await document.fonts.load('700 40px "Caveat"');
window.DUR = DUR; window.EV = EV;
window.render = (t) => { frame(Math.min(t, DUR - 1e-3)); };
window.TEXTS = (t) => { const c = chunkAt(t); return [{ id: 'cap:' + c.t0, text: c.ws.map((x) => x.w).join(' '), x0: 60, y0: 1320, x1: W - 60, y1: 1480 }]; };
window.render(0); window.READY = true;
