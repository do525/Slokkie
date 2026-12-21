// 3D-model, tanden, aanraakbesturing en SVG uit Achtste versie / games-board.js.
// Alleen het speelvlak. Slokkie beheert de beurten en de verborgen tand.
'use strict';
function releaseGameWebGL() {
  const release = window._releaseGameWebGL;
  window._releaseGameWebGL = null;
  if (release) release();
}
function trackGameWebGL(renderer, scene, canvas, onLost) {
  releaseGameWebGL();
  const lost = event => { event.preventDefault(); releaseGameWebGL(); onLost(); };
  canvas.addEventListener('webglcontextlost', lost);
  window._releaseGameWebGL = () => {
    canvas.removeEventListener('webglcontextlost', lost);
    const geometries = new Set(), materials = new Set(), textures = new Set();
    scene.traverse(object => {
      if (object.geometry) geometries.add(object.geometry);
      const list = Array.isArray(object.material) ? object.material : [object.material];
      list.forEach(material => {
        if (!material) return;
        materials.add(material);
        if (material.map) textures.add(material.map);
      });
    });
    textures.forEach(texture => texture.dispose());
    materials.forEach(material => material.dispose());
    geometries.forEach(geometry => geometry.dispose());
    renderer.dispose();
    renderer.forceContextLoss?.();
  };
}


function mountBlub(wrap, onPress) {
  const totalTeeth = 10;
  const canvas = wrap.querySelector('canvas');
  let isDragging = false, dragMoved = false, dragStartX = 0, frame, resize;
  let redraw = () => {};
  function stopDrawing() {
    resize?.disconnect();
    cancelAnimationFrame(frame);
    redraw = () => {};
  }
  let snapped = false, enabled = false;
  function pressIndex(i) {
    if (enabled && !snapped && !touchTeeth[i].userData.pressed) onPress(i);
  }
  const api = {
    update(data, active) {
      enabled = active;
      snapped = !!data.loser;
      for(let i=0; i<10; i++) setToothVisual(i, data.pressed.includes(i), data.pressed.includes(i) || snapped || !active);
      canvas.tabIndex = enabled && !snapped ? 0 : -1;
      redraw();
    },
    destroy() { stopDrawing(); releaseGameWebGL(); }
  };
  const teeth = [];
  const touchTeeth = Array.from({ length: totalTeeth }, (_, index) => ({ userData: { index, pressed: false } }));

  function setToothVisual(index, pressed, disabled = pressed) {
    const model = touchTeeth[index];
    if (!model) return;
    model.userData.pressed = pressed;
    const tooth = teeth[index];
    if (tooth) {
      tooth.userData.pressed = pressed;
      tooth.userData.targetY = pressed ? -0.035 : 0.34;
    }
    const fallbackTooth = wrap.querySelector('[data-fish-tooth="' + index + '"]');
    if (fallbackTooth) {
      fallbackTooth.classList.toggle('is-pressed', pressed);
      fallbackTooth.setAttribute('aria-disabled', String(disabled));
      fallbackTooth.setAttribute('tabindex', disabled ? '-1' : '0');
    }
  }

  function mountFishFallback() {
    canvas.style.display = 'none';
    if (wrap.querySelector('.fish-interactive-fallback')) return;
    const panel = document.createElement('div');
    panel.className = 'fish-interactive-fallback';
    const toothShapes = Array.from({ length: totalTeeth }, (_, i) => {
      const t = i / (totalTeeth - 1);
      const x = 102 + t * 216;
      const y = 158 + Math.sin(t * Math.PI) * 34;
      const angle = (t - 0.5) * -20;
      return '<g class="fish-fallback-tooth" data-fish-tooth="' + i + '" role="button" tabindex="0" aria-label="Tand ' + (i + 1) + '" transform="translate(' + x + ' ' + y + ') rotate(' + angle + ')">' +
        '<g class="fish-fallback-tooth-core"><path d="M-10 5 Q-11 -7 -5 -11 Q0 -15 5 -11 Q11 -7 10 5 L8 12 Q0 16 -8 12Z" fill="url(#fishFallbackTooth)" stroke="#b8aeb0" stroke-width="1.2"/>' +
        '<path d="M-5 -7 Q-2 -10 1 -10" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/></g></g>';
    }).join('');
    panel.innerHTML = '<svg viewBox="0 0 420 268" role="group" aria-label="Goudvis met aanklikbare tanden">' +
      '<defs>' +
      '<radialGradient id="fishFallbackGold" cx="30%" cy="20%" r="80%"><stop stop-color="#fff1a0"/><stop offset=".38" stop-color="#ffc13e"/><stop offset=".78" stop-color="#ed8014"/><stop offset="1" stop-color="#a84108"/></radialGradient>' +
      '<linearGradient id="fishFallbackMouth" x2="0" y2="1"><stop stop-color="#5a101c"/><stop offset=".65" stop-color="#bf2541"/><stop offset="1" stop-color="#f35d64"/></linearGradient>' +
      '<linearGradient id="fishFallbackTooth" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="#f6f1e8"/><stop offset="1" stop-color="#a9b5c3"/></linearGradient>' +
      '</defs>' +
      '<ellipse cx="210" cy="236" rx="162" ry="19" fill="#141b25" stroke="#00d9c4" stroke-width="4"/>' +
      '<path d="M145 91 Q112 40 77 30 Q80 68 104 94 Q79 115 76 151 Q113 131 148 113Z" fill="url(#fishFallbackGold)" stroke="#d86a0d" stroke-width="3"/>' +
      '<path d="M168 56 Q184 22 211 22 Q206 42 233 59Z" fill="url(#fishFallbackGold)" stroke="#dd7717" stroke-width="2"/>' +
      '<ellipse cx="210" cy="119" rx="113" ry="87" fill="url(#fishFallbackGold)" stroke="#db7210" stroke-width="3"/>' +
      '<ellipse cx="210" cy="156" rx="109" ry="57" fill="#ffb535" stroke="#ad510d" stroke-width="3"/>' +
      '<ellipse cx="210" cy="153" rx="99" ry="49" fill="url(#fishFallbackMouth)" stroke="#e87316" stroke-width="4"/>' +
      '<path d="M142 166 Q210 143 278 166 Q245 198 210 198 Q170 196 142 166Z" fill="#e24d59" opacity=".65"/>' +
      '<ellipse cx="151" cy="79" rx="23" ry="29" fill="#e88419"/><ellipse cx="151" cy="76" rx="18" ry="23" fill="url(#fishFallbackTooth)"/><ellipse cx="154" cy="76" rx="9" ry="13" fill="#232128"/><circle cx="157" cy="71" r="3.5" fill="#fff"/>' +
      '<ellipse cx="269" cy="79" rx="23" ry="29" fill="#e88419"/><ellipse cx="269" cy="76" rx="18" ry="23" fill="url(#fishFallbackTooth)"/><ellipse cx="272" cy="76" rx="9" ry="13" fill="#232128"/><circle cx="275" cy="71" r="3.5" fill="#fff"/>' +
      '<path d="M115 113 Q210 95 305 113 L302 131 Q210 118 118 131Z" fill="url(#fishFallbackGold)" stroke="#d46a10" stroke-width="3"/>' +
      '<ellipse cx="197" cy="105" rx="5" ry="2.5" fill="#7a390f"/><ellipse cx="223" cy="105" rx="5" ry="2.5" fill="#7a390f"/>' +
      toothShapes + '</svg>';
    wrap.appendChild(panel);
    panel.addEventListener('click', event => {
      const tooth = event.target.closest('[data-fish-tooth]');
      if (tooth && tooth.getAttribute('aria-disabled') !== 'true') pressIndex(Number(tooth.dataset.fishTooth));
    });
    panel.addEventListener('keydown', event => {
      const tooth = event.target.closest('[data-fish-tooth]');
      if (!tooth || !['Enter', ' '].includes(event.key)) return;
      event.preventDefault();
      tooth.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    touchTeeth.forEach(t => setToothVisual(t.userData.index, t.userData.pressed, t.userData.pressed || snapped));
  }

  if (!window.THREE) { mountFishFallback(); return api; }
  const W = wrap.clientWidth || 340;
  const H = wrap.clientHeight || 360;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, W / H, 0.1, 100);
  camera.position.set(0, 2.45, 6.30);
  camera.lookAt(0, 0.19, 0.45);

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (error) { mountFishFallback(); return api; }
  trackGameWebGL(renderer, scene, canvas, () => { stopDrawing(); mountFishFallback(); });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setSize(W, H, false);

  // Warme studio-belichting voor de glanzende gouden speelgoedvis.
  scene.add(new THREE.HemisphereLight(0xfff2d1, 0x21150b, 0.56));
  const keyLight = new THREE.DirectionalLight(0xfff5dc, 0.66);
  keyLight.position.set(3.5, 8.5, 6.5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xffb84d, 0.36);
  fillLight.position.set(-5, 4, 3);
  scene.add(fillLight);

  const pinkGlow = new THREE.PointLight(0xff2a85, 0.85, 6.5);
  pinkGlow.position.set(0, -0.25, 2.55);
  scene.add(pinkGlow);

  const crocGroup = new THREE.Group();
  crocGroup.rotation.y = 0;
  scene.add(crocGroup);

  // 1. RONDE DRAAISCHIJF MET CYAN NEON RING
  const baseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(2.85, 3.0, 0.34, 48),
    new THREE.MeshStandardMaterial({ color: 0x151b28, metalness: 0.35, roughness: 0.42 })
  );
  baseDisc.position.y = -0.82;
  crocGroup.add(baseDisc);

  const neonRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.86, 0.06, 16, 64),
    new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x00c9a7, emissiveIntensity: 0.75, roughness: 0.2 })
  );
  neonRing.rotation.x = Math.PI / 2;
  neonRing.position.y = -0.64;
  crocGroup.add(neonRing);

  for (let m = 0; m < 12; m++) {
    const ang = (m / 12) * Math.PI * 2;
    const tickMat = new THREE.MeshStandardMaterial({
      color: m === 0 ? 0xfee440 : 0x38bdf8,
      emissive: m === 0 ? 0xf59e0b : 0x0284c7,
      emissiveIntensity: 0.65
    });
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.32), tickMat);
    tick.position.set(Math.sin(ang) * 2.52, -0.63, Math.cos(ang) * 2.52);
    tick.rotation.y = ang;
    crocGroup.add(tick);
  }

  // Speelgoedmaterialen voor een goudvis met een open bek en porseleinen tanden.
  const goldPlastic = new THREE.MeshPhongMaterial({ color: 0xf5a623, shininess: 72, specular: 0xffe6a3 });
  const goldShade = new THREE.MeshPhongMaterial({ color: 0xd97706, shininess: 58, specular: 0xffd166 });
  const bellyGold = new THREE.MeshPhongMaterial({ color: 0xffd166, shininess: 44, specular: 0xfff0b3 });
  const gumRed = new THREE.MeshPhongMaterial({ color: 0xb01222, shininess: 30, specular: 0x692930 });
  const throatDarkRed = new THREE.MeshPhongMaterial({ color: 0x8f0d1a, shininess: 45 });
  const toothWhite = new THREE.MeshPhongMaterial({ color: 0xe8ecf2, shininess: 28, specular: 0x4a5260 });
  const nostrilDark = new THREE.MeshPhongMaterial({ color: 0x26292e, shininess: 35 });
  const irisPurple = new THREE.MeshPhongMaterial({ color: 0xe87516, shininess: 80 });
  const pupilBlack = new THREE.MeshPhongMaterial({ color: 0x14151a, shininess: 120 });

  // Helper: U-vormige extrusie voor onderkaak, tandvlees en bovenkaak
  function createUShapeExtrude(width, straightLen, depth, bevelSize) {
    const hw = width / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, 0);
    shape.lineTo(-hw, straightLen);
    shape.absarc(0, straightLen, hw, Math.PI, 0, true);
    shape.lineTo(hw, 0);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: true,
      bevelSegments: 6,
      steps: 1,
      bevelSize: bevelSize,
      bevelThickness: bevelSize
    });
    geo.rotateX(Math.PI / 2); // Ligt nu vlak in XZ-vlak, neus wijst naar +Z
    return geo;
  }

  // 2. GOUDVIS-LICHAAM, VINNEN EN ONDERLIP
  const lowerJawGroup = new THREE.Group();
  lowerJawGroup.position.set(0, -0.34, -0.25);
  crocGroup.add(lowerJawGroup);

  // Ronde, goudkleurige speelgoedvis achter de open bek.
  const fishBody = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 32), goldPlastic);
  fishBody.scale.set(1.34, 1.02, 1.34);
  fishBody.position.set(0, 0.37, -0.68);
  lowerJawGroup.add(fishBody);

  const fishBelly = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 28), bellyGold);
  fishBelly.scale.set(1.00, 0.54, 1.02);
  fishBelly.position.set(0, -0.13, -0.47);
  lowerJawGroup.add(fishBelly);

  // De onderlip blijft openstaan zodat de tanden goed zichtbaar zijn.
  const lowerOuterGeo = createUShapeExtrude(2.02, 0.98, 0.32, 0.11);
  const lowerOuterMesh = new THREE.Mesh(lowerOuterGeo, goldPlastic);
  lowerOuterMesh.position.set(0, 0.12, 0);
  lowerJawGroup.add(lowerOuterMesh);

  const innerRedGeo = createUShapeExtrude(1.78, 0.91, 0.16, 0.06);
  const innerRedMesh = new THREE.Mesh(innerRedGeo, gumRed);
  innerRedMesh.position.set(0, 0.24, 0.04);
  lowerJawGroup.add(innerRedMesh);

  const tonguePad = new THREE.Mesh(new THREE.SphereGeometry(0.48, 24, 18), throatDarkRed);
  tonguePad.scale.set(1.15, 0.12, 1.5);
  tonguePad.position.set(0, 0.30, 0.86);
  lowerJawGroup.add(tonguePad);

  [-1.12, 1.12].forEach(hx => {
    const hingeOuter = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), goldShade);
    hingeOuter.scale.set(0.42, 1, 1.12);
    hingeOuter.position.set(hx, 0.26, 0.04);
    lowerJawGroup.add(hingeOuter);
  });

  // Gespleten staartvin, rugvin en twee zijvinnen maken de goudvis herkenbaar.
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0);
  tailShape.bezierCurveTo(-0.26, 0.10, -0.58, 0.72, -1.02, 0.88);
  tailShape.bezierCurveTo(-1.22, 0.94, -1.13, 0.45, -0.72, 0.08);
  tailShape.bezierCurveTo(-1.10, 0.06, -1.34, 0.02, -1.42, 0);
  tailShape.bezierCurveTo(-1.34, -0.02, -1.10, -0.06, -0.72, -0.08);
  tailShape.bezierCurveTo(-1.13, -0.45, -1.22, -0.94, -1.02, -0.88);
  tailShape.bezierCurveTo(-0.58, -0.72, -0.26, -0.10, 0, 0);
  tailShape.closePath();
  const tailFin = new THREE.Mesh(new THREE.ExtrudeGeometry(tailShape, { depth: 0.16, bevelEnabled: true, bevelSegments: 5, bevelSize: 0.06, bevelThickness: 0.05 }), new THREE.MeshPhongMaterial({ color: 0xf97316, shininess: 62, specular: 0xffd166, side: THREE.DoubleSide }));
  tailFin.position.set(0, 0.37, -1.82);
  lowerJawGroup.add(tailFin);

  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(-0.62, 0);
  dorsalShape.bezierCurveTo(-0.50, 0.26, -0.44, 0.68, -0.18, 0.73);
  dorsalShape.bezierCurveTo(0.02, 0.76, 0.02, 0.42, 0.20, 0.38);
  dorsalShape.bezierCurveTo(0.38, 0.34, 0.42, 0.62, 0.52, 0.56);
  dorsalShape.bezierCurveTo(0.65, 0.48, 0.62, 0.20, 0.66, 0);
  dorsalShape.closePath();
  const dorsalFin = new THREE.Mesh(new THREE.ExtrudeGeometry(dorsalShape, { depth: 0.13, bevelEnabled: true, bevelSegments: 5, bevelSize: 0.05, bevelThickness: 0.04 }), new THREE.MeshPhongMaterial({ color: 0xef6c12, shininess: 62, specular: 0xffd166, side: THREE.DoubleSide }));
  dorsalFin.position.set(0, 1.02, -0.82);
  lowerJawGroup.add(dorsalFin);

  const sideFinShape = new THREE.Shape();
  sideFinShape.moveTo(0, 0.06);
  sideFinShape.bezierCurveTo(-0.18, 0.34, -0.82, 0.62, -0.88, 0.30);
  sideFinShape.bezierCurveTo(-0.91, 0.12, -0.60, 0.03, -0.49, 0);
  sideFinShape.bezierCurveTo(-0.64, -0.12, -0.86, -0.45, -0.66, -0.51);
  sideFinShape.bezierCurveTo(-0.38, -0.57, -0.12, -0.18, 0, -0.08);
  sideFinShape.closePath();
  [-1, 1].forEach(side => {
    const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(sideFinShape, { depth: 0.11, bevelEnabled: true, bevelSegments: 5, bevelSize: 0.045, bevelThickness: 0.035 }), new THREE.MeshPhongMaterial({ color: 0xf97316, shininess: 62, specular: 0xffd166, side: THREE.DoubleSide }));
    fin.rotation.y = side * Math.PI / 2;
    fin.position.set(side * 1.13, 0.28, -0.38);
    lowerJawGroup.add(fin);
  });

  // Drie gebogen kieuwlijntjes aan beide zijden.
  [-1, 1].forEach(side => {
    for (let g = 0; g < 3; g++) {
      const gill = new THREE.Mesh(new THREE.TorusGeometry(0.30 - g * 0.025, 0.022, 8, 24, Math.PI * 0.78), goldShade);
      gill.rotation.y = side * Math.PI / 2;
      gill.rotation.z = Math.PI * 0.12;
      gill.position.set(side * 1.12, 0.28, -0.12 - g * 0.12);
      lowerJawGroup.add(gill);
    }
  });

  // 3. GOUDKLEURIGE BOVENKOP, BOLLE OGEN EN BEWEGENDE BOVENLIP
  const upperHeadPivot = new THREE.Group();
  upperHeadPivot.position.set(0, 0.22, -0.05);
  const openAngle = -0.46;
  upperHeadPivot.rotation.x = openAngle;
  lowerJawGroup.add(upperHeadPivot);

  const fishHead = new THREE.Mesh(new THREE.SphereGeometry(1.0, 40, 32), goldPlastic);
  fishHead.scale.set(1.16, 0.96, 0.92);
  fishHead.position.set(0, 0.56, -0.25);
  upperHeadPivot.add(fishHead);

  // Bolle wangen en een korte, ronde kop geven het silhouet een echte goudvisvorm.
  [-1, 1].forEach(side => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.45, 28, 22), bellyGold);
    cheek.scale.set(0.74, 0.82, 0.60);
    cheek.position.set(side * 0.73, 0.43, 0.35);
    upperHeadPivot.add(cheek);
  });

  const upperLipGeo = createUShapeExtrude(2.0, 0.96, 0.26, 0.11);
  const upperLip = new THREE.Mesh(upperLipGeo, goldPlastic);
  upperLip.position.set(0, 0.30, 0.02);
  upperHeadPivot.add(upperLip);

  const palateGeo = createUShapeExtrude(1.72, 0.88, 0.07, 0.035);
  const palateMesh = new THREE.Mesh(palateGeo, throatDarkRed);
  palateMesh.position.set(0, 0.12, 0.07);
  upperHeadPivot.add(palateMesh);

  // Kleine neusgaatjes boven de lip.
  [-0.20, 0.20].forEach(nx => {
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 12), nostrilDark);
    nostril.scale.set(1.25, 0.42, 0.7);
    nostril.position.set(nx, 0.51, 0.82);
    upperHeadPivot.add(nostril);
  });

  // Grote, vriendelijke goudvisogen aan weerszijden van de kop.
  [-0.72, 0.72].forEach(ex => {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.43, 26, 22), goldShade);
    socket.scale.set(0.78, 1.02, 0.9);
    socket.position.set(ex, 0.99, 0.02);
    upperHeadPivot.add(socket);

    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.34, 26, 22), toothWhite);
    eyeball.scale.set(0.78, 1.0, 0.72);
    eyeball.position.set(ex * 1.02, 1.0, 0.29);
    upperHeadPivot.add(eyeball);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.21, 22, 18), irisPurple);
    iris.scale.set(0.82, 1, 0.58);
    iris.position.set(ex * 1.04, 0.99, 0.46);
    upperHeadPivot.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 18), pupilBlack);
    pupil.position.set(ex * 1.05, 0.98, 0.55);
    upperHeadPivot.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 12), toothWhite);
    glint.position.set(ex * 1.05 - 0.05, 1.05, 0.60);
    upperHeadPivot.add(glint);
  });

  // 4. 10 AFGERONDE WITTE TANDEN IN DE OPEN VISSENBEK
  for (let i = 0; i < totalTeeth; i++) {
    const t = i / (totalTeeth - 1);
    const across = t * 2 - 1;
    const tx = across * 0.83;
    const tz = 1.55 - 0.50 * across * across;

    const toothGroup = new THREE.Group();
    const toothMaterial = toothWhite.clone();
    const baseCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.22, 18), toothMaterial);
    const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 14), toothMaterial);
    topCap.scale.set(1, 0.72, 1);
    topCap.position.y = 0.11;
    toothGroup.add(baseCyl);
    toothGroup.add(topCap);

    toothGroup.position.set(tx, 0.34, tz);
    toothGroup.scale.set(0.60, 1.10, 0.60); // Afzonderlijke tanden op de voorrand van de bek.
    toothGroup.userData = { index: i, pressed: touchTeeth[i].userData.pressed, targetY: touchTeeth[i].userData.pressed ? -0.035 : 0.34, toothMaterial };
    if (toothGroup.userData.pressed) toothGroup.position.y = -0.035;
    baseCyl.userData.parentTooth = toothGroup;
    topCap.userData.parentTooth = toothGroup;

    lowerJawGroup.add(toothGroup);
    teeth.push(toothGroup);
  }
  lowerJawGroup.scale.setScalar(1.12); // De goudvis vult het mobiele speelvlak iets beter.
  // Rechtstreeks tikken op de tanden van het 3D-model.
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', 'Goudvis. Kies een tand met de pijltjestoetsen en druk op Enter.');
  let pointerId = null, startY = 0, lastX = 0, keyboardTooth = -1;
  function showKeyboardTooth(index) {
    keyboardTooth = index;
    teeth.forEach((t, i) => {
      const mat = t.userData.toothMaterial;
      if (mat) mat.emissive.setHex(i === index && !t.userData.pressed ? 0x805000 : 0x000000);
    });
    if(index >= 0) canvas.setAttribute("aria-label", "Tand " + (index + 1) + " geselecteerd. Druk op Enter.");
    redraw();
  }
  canvas.addEventListener('focus', () => {
    const first = touchTeeth.findIndex(t => !t.userData.pressed);
    if (first >= 0) showKeyboardTooth(first);
  });
  canvas.addEventListener('blur', () => showKeyboardTooth(-1));
  canvas.addEventListener('keydown', event => {
    if (snapped) return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      const step = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
      let next = keyboardTooth < 0 ? 0 : keyboardTooth;
      for (let n = 0; n < totalTeeth; n++) {
        next = (next + step + totalTeeth) % totalTeeth;
        if (!touchTeeth[next].userData.pressed) { showKeyboardTooth(next); break; }
      }
    } else if (['Enter', ' '].includes(event.key) && keyboardTooth >= 0) {
      event.preventDefault(); pressIndex(keyboardTooth);
    }
  });
  function findToothAt(clientX, clientY, touch) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    const ray = new THREE.Raycaster();
    function hitAt(x, y) {
      ray.setFromCamera(new THREE.Vector2((x - rect.left) / rect.width * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1), camera);
      const hit = ray.intersectObject(lowerJawGroup, true)[0];
      return hit?.object.userData.parentTooth || null;
    }
    const direct = hitAt(clientX, clientY);
    // Bewaar ook het oorspronkelijke raakvlak van ingedrukte tanden.
    const radius = touch ? 13 : 7;
    let nearest = null, distance = radius, center = null;
    for (const tooth of teeth) {
      const point = new THREE.Vector3(tooth.position.x, 0.34 + 0.06 * tooth.scale.y, tooth.position.z)
        .applyMatrix4(tooth.parent.matrixWorld).project(camera);
      const x = rect.left + (point.x + 1) * rect.width / 2;
      const y = rect.top + (1 - point.y) * rect.height / 2;
      const d = Math.hypot(clientX - x, clientY - y);
      if (d < distance) { nearest = tooth; distance = d; center = { x, y }; }
    }
    if (nearest?.userData.pressed) return null;
    if (direct) return direct.userData.pressed ? null : direct;
    if (nearest && hitAt(center.x, center.y) === nearest) return nearest;
    return null;
  }
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointerId !== null) return;
    pointerId = event.pointerId; isDragging = true; dragMoved = false;
    dragStartX = lastX = event.clientX; startY = event.clientY;
    try { canvas.setPointerCapture(event.pointerId); } catch (error) {}
  });
  canvas.addEventListener('pointermove', event => {
    if (!isDragging || event.pointerId !== pointerId) return;
    if (Math.hypot(event.clientX - dragStartX, event.clientY - startY) > 9) dragMoved = true;
    if (dragMoved) crocGroup.rotation.y += (event.clientX - lastX) * 0.013;
    if (dragMoved) redraw();
    lastX = event.clientX;
  });
  canvas.addEventListener('pointerup', event => {
    if (event.pointerId !== pointerId) return;
    const wasClick = isDragging && !dragMoved && Math.hypot(event.clientX - dragStartX, event.clientY - startY) <= 9;
    isDragging = false; pointerId = null;
    if (!wasClick || snapped) return;
    const tooth = findToothAt(event.clientX, event.clientY, event.pointerType === 'touch');
    if (tooth) pressIndex(tooth.userData.index);
  });
  canvas.addEventListener('pointercancel', () => { isDragging = false; pointerId = null; });
  canvas.addEventListener('lostpointercapture', () => { isDragging = false; pointerId = null; });

  let renderWidth = W, renderHeight = H;
  let targetJawRot = openAngle;
  function animate() {
    frame = null;
    const width = wrap.clientWidth, height = wrap.clientHeight;
    if (width > 0 && height > 0 && (width !== renderWidth || height !== renderHeight)) {
      renderWidth = width; renderHeight = height; camera.aspect = width / height;
      camera.updateProjectionMatrix(); renderer.setSize(width, height, false);
    }
    targetJawRot = snapped ? -0.02 : openAngle;
    upperHeadPivot.rotation.x += (targetJawRot - upperHeadPivot.rotation.x) * 0.25;

    teeth.forEach(t => {
      t.position.y += (t.userData.targetY - t.position.y) * 0.28;
    });

    renderer.render(scene, camera);
    if (Math.abs(targetJawRot-upperHeadPivot.rotation.x)>.001 ||
        teeth.some(t=>Math.abs(t.position.y-t.userData.targetY)>.001)) redraw();
  }
  // Spaar de batterij terwijl iedereen naar dezelfde stilstaande vis kijkt.
  redraw = () => {if (!frame && wrap.isConnected) frame = requestAnimationFrame(animate);};
  resize = new ResizeObserver(()=>redraw());
  resize.observe(wrap);
  animate();
  return api;
}
