/* scene-interior.js — Procedural Cafe Scene
   No GLB dependencies. Pure Three.js geometry.
   Dark, cinematic, amber — matches brand perfectly.
*/

(() => {
  const canvas = document.getElementById('scene-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  /* ── Tooltip ── */
  let tooltip = document.getElementById('tooltip');
  if (!tooltip) {
    tooltip = document.createElement('div');
    tooltip.id = 'tooltip';
    tooltip.className = 'scene-tooltip';
    document.body.appendChild(tooltip);
  }

  /* ── Renderer ── */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  /* ── Scene & Camera ── */
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0705);
  scene.fog = new THREE.FogExp2(0x0a0705, 0.18);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.05, 40);
  camera.position.set(0, 1.5, 3.8);

  const clock = new THREE.Clock();
  const TABLE_Y = 0.78; // table surface

  /* ══════════════════════════════════════════════════
     MATERIALS (brand palette)
  ══════════════════════════════════════════════════ */
  const matDarkWood = new THREE.MeshStandardMaterial({
    color: 0x1c0d05, roughness: 0.75, metalness: 0.05
  });
  const matWoodTop = new THREE.MeshStandardMaterial({
    color: 0x2a1208, roughness: 0.6, metalness: 0.04
  });
  const matMetal = new THREE.MeshStandardMaterial({
    color: 0x1a1208, roughness: 0.3, metalness: 0.8
  });
  const matCup = new THREE.MeshStandardMaterial({
    color: 0xf0e8da, roughness: 0.4, metalness: 0.06
  });
  const matCoffee = new THREE.MeshStandardMaterial({
    color: 0x1a0800, roughness: 0.15, metalness: 0.2
  });
  const matPlate = new THREE.MeshStandardMaterial({
    color: 0xf5f0e8, roughness: 0.35, metalness: 0.05
  });
  const matCroissant = new THREE.MeshStandardMaterial({
    color: 0xc4823a, roughness: 0.85, metalness: 0.0
  });
  const matCroissantDark = new THREE.MeshStandardMaterial({
    color: 0x8b4f1a, roughness: 0.9, metalness: 0.0
  });
  const matFloor = new THREE.MeshStandardMaterial({
    color: 0x100804, roughness: 0.95, metalness: 0.0
  });
  const matWall = new THREE.MeshStandardMaterial({
    color: 0x150a05, roughness: 1.0, metalness: 0.0
  });
  const matAmber = new THREE.MeshBasicMaterial({ color: 0xffb347 });

  /* ══════════════════════════════════════════════════
     FLOOR & WALL
  ══════════════════════════════════════════════════ */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), matFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), matWall);
  wall.position.set(0, 4, -5);
  wall.receiveShadow = true;
  scene.add(wall);

  // Side walls
  const wallL = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), matWall);
  wallL.rotation.y = Math.PI / 2;
  wallL.position.set(-5, 4, -1);
  wallL.receiveShadow = true;
  scene.add(wallL);

  const wallR = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), matWall);
  wallR.rotation.y = -Math.PI / 2;
  wallR.position.set(5, 4, -1);
  wallR.receiveShadow = true;
  scene.add(wallR);

  /* ══════════════════════════════════════════════════
     TABLE (round top + 4 elegant legs)
  ══════════════════════════════════════════════════ */
  const tableGroup = new THREE.Group();
  scene.add(tableGroup);

  // Round top
  const tableTopGeom = new THREE.CylinderGeometry(0.58, 0.56, 0.06, 48);
  const tableTopMesh = new THREE.Mesh(tableTopGeom, matWoodTop);
  tableTopMesh.position.y = TABLE_Y;
  tableTopMesh.castShadow = true;
  tableTopMesh.receiveShadow = true;
  tableGroup.add(tableTopMesh);

  // Thin edge ring
  const edgeGeom = new THREE.TorusGeometry(0.57, 0.012, 12, 64);
  const edge = new THREE.Mesh(edgeGeom, matMetal);
  edge.position.y = TABLE_Y;
  edge.rotation.x = Math.PI / 2;
  tableGroup.add(edge);

  // Legs (4 thin metal rods)
  const legGeom = new THREE.CylinderGeometry(0.015, 0.015, TABLE_Y, 8);
  const legPositions = [
    [0.38, 0, 0.30], [-0.38, 0, 0.30],
    [0.38, 0, -0.30], [-0.38, 0, -0.30]
  ];
  legPositions.forEach(([x, , z]) => {
    const leg = new THREE.Mesh(legGeom, matMetal);
    leg.position.set(x, TABLE_Y / 2, z);
    leg.castShadow = true;
    tableGroup.add(leg);
  });

  // Foot ring (horizontal connector)
  const footRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.012, 8, 32),
    matMetal
  );
  footRing.position.y = 0.12;
  footRing.rotation.x = Math.PI / 2;
  tableGroup.add(footRing);

  /* ══════════════════════════════════════════════════
     COFFEE CUP (procedural — cylinder + details)
  ══════════════════════════════════════════════════ */
  const cupGroup = new THREE.Group();
  cupGroup.position.set(0.22, TABLE_Y + 0.001, 0.12);
  cupGroup.userData.type = 'cup';
  tableGroup.add(cupGroup);

  // Saucer
  const saucer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.10, 0.09, 0.018, 32),
    matPlate
  );
  saucer.position.y = 0;
  saucer.castShadow = true;
  saucer.receiveShadow = true;
  cupGroup.add(saucer);

  // Saucer rim depression
  const saucerDip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.006, 32),
    matPlate
  );
  saucerDip.position.y = 0.009;
  cupGroup.add(saucerDip);

  // Cup body
  const cupBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.028, 0.075, 32),
    matCup
  );
  cupBody.position.y = 0.055;
  cupBody.castShadow = true;
  cupGroup.add(cupBody);

  // Coffee surface (slightly inside top)
  const coffeeTop = new THREE.Mesh(
    new THREE.CircleGeometry(0.033, 32),
    matCoffee
  );
  coffeeTop.rotation.x = -Math.PI / 2;
  coffeeTop.position.y = 0.091;
  cupGroup.add(coffeeTop);

  // Handle (torus arc)
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.022, 0.006, 8, 20, Math.PI),
    matCup
  );
  handle.position.set(0.048, 0.058, 0);
  handle.rotation.y = Math.PI / 2;
  handle.rotation.z = Math.PI / 2;
  cupGroup.add(handle);

  /* ══════════════════════════════════════════════════
     PLATE + CROISSANT
  ══════════════════════════════════════════════════ */
  const plateGroup = new THREE.Group();
  plateGroup.position.set(-0.26, TABLE_Y + 0.001, -0.06);
  plateGroup.userData.type = 'croissant';
  tableGroup.add(plateGroup);

  // Plate
  const plateMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.13, 0.02, 40),
    matPlate
  );
  plateMesh.position.y = 0;
  plateMesh.castShadow = true;
  plateMesh.receiveShadow = true;
  plateGroup.add(plateMesh);

  // Plate rim (subtle raised edge)
  const plateRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.135, 0.008, 8, 40),
    matPlate
  );
  plateRim.rotation.x = Math.PI / 2;
  plateRim.position.y = 0.012;
  plateGroup.add(plateRim);

  // Croissant (built from torus segments + central oval)
  const croissantGroup = new THREE.Group();
  croissantGroup.position.y = 0.024;
  plateGroup.add(croissantGroup);

  // Main body (curved torus arc)
  const croissantBody = new THREE.Mesh(
    new THREE.TorusGeometry(0.055, 0.022, 10, 28, Math.PI * 1.4),
    matCroissant
  );
  croissantBody.rotation.x = Math.PI / 2;
  croissantBody.rotation.z = -Math.PI * 0.15;
  croissantBody.position.set(0, 0.008, 0);
  croissantGroup.add(croissantBody);

  // Left horn tip
  const hornL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.015, 0.055, 8),
    matCroissant
  );
  hornL.position.set(-0.07, 0.005, 0.01);
  hornL.rotation.z = Math.PI * 0.35;
  hornL.rotation.x = 0.2;
  croissantGroup.add(hornL);

  // Right horn tip
  const hornR = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.015, 0.055, 8),
    matCroissant
  );
  hornR.position.set(0.065, 0.005, -0.02);
  hornR.rotation.z = -Math.PI * 0.3;
  hornR.rotation.x = -0.2;
  croissantGroup.add(hornR);

  // Brown scoring lines (thin dark cylinders on surface)
  for (let i = 0; i < 4; i++) {
    const scoring = new THREE.Mesh(
      new THREE.TorusGeometry(0.055 - i * 0.005, 0.003, 4, 20, Math.PI * 0.5),
      matCroissantDark
    );
    scoring.rotation.x = Math.PI / 2;
    scoring.position.set(-0.015 + i * 0.008, 0.028, 0);
    croissantGroup.add(scoring);
  }

  /* ══════════════════════════════════════════════════
     DECORATIVE ELEMENTS
  ══════════════════════════════════════════════════ */

  // Small folded napkin next to cup
  const napkin = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.004, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xf0ebe0, roughness: 0.9 })
  );
  napkin.position.set(0.35, TABLE_Y + 0.004, 0.04);
  napkin.rotation.y = 0.3;
  napkin.receiveShadow = true;
  tableGroup.add(napkin);

  // Small spoon
  const spoon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.003, 0.003, 0.11, 6),
    new THREE.MeshStandardMaterial({ color: 0xb8a080, roughness: 0.3, metalness: 0.7 })
  );
  spoon.position.set(0.33, TABLE_Y + 0.005, 0.16);
  spoon.rotation.z = Math.PI / 2;
  spoon.rotation.y = 0.5;
  tableGroup.add(spoon);

  /* ══════════════════════════════════════════════════
     STEAM PARTICLES
  ══════════════════════════════════════════════════ */
  const STEAM_COUNT = 50;
  const steamGeo = new THREE.BufferGeometry();
  const steamPos = new Float32Array(STEAM_COUNT * 3);
  const steamSeed = new Float32Array(STEAM_COUNT);
  for (let i = 0; i < STEAM_COUNT; i++) {
    steamPos[i * 3]     = (Math.random() - 0.5) * 0.04;
    steamPos[i * 3 + 1] = Math.random() * 0.3;
    steamPos[i * 3 + 2] = (Math.random() - 0.5) * 0.04;
    steamSeed[i] = Math.random() * Math.PI * 2;
  }
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
  steamGeo.setAttribute('seed', new THREE.BufferAttribute(steamSeed, 1));

  const steam = new THREE.Points(steamGeo, new THREE.PointsMaterial({
    color: 0xe8d8c0, size: 0.014, transparent: true,
    opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  steam.position.set(0.22, TABLE_Y + 0.09, 0.12);
  steam.frustumCulled = false;
  scene.add(steam);

  /* ══════════════════════════════════════════════════
     AMBIENT DUST PARTICLES
  ══════════════════════════════════════════════════ */
  const DUST_COUNT = 120;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(DUST_COUNT * 3);
  const dustSeed = new Float32Array(DUST_COUNT);
  for (let i = 0; i < DUST_COUNT; i++) {
    dustPos[i * 3]     = (Math.random() - 0.5) * 5;
    dustPos[i * 3 + 1] = Math.random() * 3 + 0.2;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 4;
    dustSeed[i] = Math.random() * Math.PI * 2;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('seed', new THREE.BufferAttribute(dustSeed, 1));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xffc060, size: 0.008, transparent: true,
    opacity: 0.25, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  dust.frustumCulled = false;
  scene.add(dust);

  /* ══════════════════════════════════════════════════
     LIGHTING — Cinematic amber café
  ══════════════════════════════════════════════════ */
  // Very low ambient (feel dark, moody)
  scene.add(new THREE.AmbientLight(0x1a0e06, 0.8));

  // Main overhead warm bulb (above & slightly forward)
  const mainBulb = new THREE.PointLight(0xffa050, 3.5, 5);
  mainBulb.position.set(0, 2.8, 0.5);
  mainBulb.castShadow = true;
  mainBulb.shadow.mapSize.set(1024, 1024);
  mainBulb.shadow.radius = 6;
  scene.add(mainBulb);

  // Visible bulb glow sphere
  const bulbSphere = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 16), matAmber);
  bulbSphere.position.copy(mainBulb.position);
  scene.add(bulbSphere);

  // Cord from ceiling
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.003, 0.003, 0.9, 4),
    new THREE.MeshBasicMaterial({ color: 0x1a1008 })
  );
  cord.position.set(0, 3.25, 0.5);
  scene.add(cord);

  // Window light (warm directional, from upper-left)
  const windowLight = new THREE.DirectionalLight(0xffd090, 0.7);
  windowLight.position.set(-3, 4, 2);
  windowLight.castShadow = true;
  windowLight.shadow.mapSize.set(1024, 1024);
  scene.add(windowLight);

  // Accent bulb (right side, warmer)
  const accentBulb = new THREE.PointLight(0xff8030, 1.2, 3.5);
  accentBulb.position.set(1.8, 2.2, -0.5);
  scene.add(accentBulb);

  const accentSphere = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 12), matAmber);
  accentSphere.position.copy(accentBulb.position);
  scene.add(accentSphere);

  // Subtle cool fill from front (prevent total shadow)
  const fill = new THREE.PointLight(0x4060ff, 0.08, 5);
  fill.position.set(0, 1, 3);
  scene.add(fill);

  /* ══════════════════════════════════════════════════
     INTERACTION
  ══════════════════════════════════════════════════ */
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const mouseClient = { x: 0, y: 0 };
  const RAYCAST_MS = 50;
  let lastRayMs = 0;
  let hovered = null;

  window.addEventListener('mousemove', (e) => {
    mouseClient.x = e.clientX;
    mouseClient.y = e.clientY;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  const interactiveGroups = [cupGroup, plateGroup];

  function showTip(html) {
    tooltip.innerHTML = html;
    tooltip.classList.add('visible');
    tooltip.style.left = Math.min(window.innerWidth - 320, mouseClient.x + 14) + 'px';
    tooltip.style.top = Math.max(8, mouseClient.y - 60) + 'px';
  }
  function hideTip() { tooltip.classList.remove('visible'); }

  /* ══════════════════════════════════════════════════
     VISIBILITY GATE
  ══════════════════════════════════════════════════ */
  let isVisible = true;
  const sec = document.getElementById('cafe-scene');
  if (sec && 'IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      isVisible = entries[0].isIntersecting;
    }, { threshold: 0.05 }).observe(sec);
  }

  /* ══════════════════════════════════════════════════
     RESIZE
  ══════════════════════════════════════════════════ */
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* ══════════════════════════════════════════════════
     ANIMATE
  ══════════════════════════════════════════════════ */
  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible) return;

    const t = clock.getElapsedTime();

    /* Camera smooth parallax + breathing */
    const tx = (mouse.x || 0) * 0.22;
    const ty = (mouse.y || 0) * 0.1;
    camera.position.x += (tx - camera.position.x) * 0.04;
    camera.position.y += (1.5 + ty - camera.position.y) * 0.04;
    camera.position.z = 3.8 + Math.sin(t * 0.2) * 0.05;
    camera.lookAt(0, TABLE_Y - 0.05, 0);

    /* Bulb flicker */
    mainBulb.intensity = 3.5 + Math.sin(t * 7.3) * 0.25;

    /* Steam rise */
    const sp = steam.geometry.attributes.position.array;
    const ss = steam.geometry.attributes.seed.array;
    for (let i = 0; i < STEAM_COUNT; i++) {
      const b = i * 3;
      sp[b + 1] += 0.0025 + Math.sin(t * 0.5 + ss[i]) * 0.0005;
      sp[b]     += Math.sin(t * 0.7 + ss[i]) * 0.0007;
      sp[b + 2] += Math.cos(t * 0.4 + ss[i]) * 0.0005;
      if (sp[b + 1] > 0.4) { sp[b + 1] = 0; sp[b] = (Math.random() - 0.5) * 0.04; sp[b + 2] = (Math.random() - 0.5) * 0.04; }
    }
    steam.geometry.attributes.position.needsUpdate = true;

    /* Dust drift */
    const dp = dust.geometry.attributes.position.array;
    const ds = dust.geometry.attributes.seed.array;
    for (let i = 0; i < DUST_COUNT; i++) {
      const b = i * 3;
      dp[b]     += Math.sin(t * 0.15 + ds[i]) * 0.0003;
      dp[b + 1] += Math.cos(t * 0.1 + ds[i]) * 0.0001;
      dp[b + 2] += Math.sin(t * 0.2 + ds[i] + 1) * 0.0002;
    }
    dust.geometry.attributes.position.needsUpdate = true;

    /* Raycast (throttled ~20Hz) */
    const now = performance.now();
    if (now - lastRayMs > RAYCAST_MS) {
      lastRayMs = now;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(interactiveGroups, true);

      if (hits.length) {
        let node = hits[0].object;
        while (node && !node.userData.type && node.parent) node = node.parent;
        if (node && node.userData.type) {
          if (hovered !== node) {
            hovered = node;
            const isCup = node.userData.type === 'cup';
            showTip(isCup
              ? '<strong>Signature Latte — ₹180</strong><br><span style="font-size:13px;color:#7a6a55">House espresso · steamed oat milk · amber caramel</span>'
              : '<strong>Butter Croissant — ₹120</strong><br><span style="font-size:13px;color:#7a6a55">Laminated dough · 48-hour proof · powdered sugar</span>'
            );
          }
          gsap.to(node.scale, { x: 1.04, y: 1.04, z: 1.04, duration: 0.25, ease: 'power2.out' });
          document.body.style.cursor = 'pointer';
        }
      } else {
        if (hovered) { gsap.to(hovered.scale, { x: 1, y: 1, z: 1, duration: 0.2 }); hovered = null; }
        hideTip();
        document.body.style.cursor = 'default';
      }
    } else if (tooltip.classList.contains('visible')) {
      tooltip.style.left = Math.min(window.innerWidth - 320, mouseClient.x + 14) + 'px';
      tooltip.style.top = Math.max(8, mouseClient.y - 60) + 'px';
    }

    renderer.render(scene, camera);
  }
  animate();

  window.__COZY_SCENE__ = { scene, camera, renderer };
})();
