/* Cozy Cafe — Hero Scene: Procedural Coffee Cup */

(() => {
    const container = document.getElementById('hero');
    const canvas    = document.getElementById('hero-canvas');
    if (!container || !canvas) return;

    // ── Renderer ──────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    const W = container.offsetWidth, H = container.offsetHeight;
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 1);  // black bg needed for mix-blend-mode:screen
    renderer.toneMapping = THREE.ReinhardToneMapping;
    renderer.toneMappingExposure = 1.0;

    const scene  = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);  // black — screen blend makes it transparent
    scene.fog = new THREE.FogExp2(0x0a0705, 0.18);

    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 100);
    camera.position.set(0, 0.4, 4.2);
    camera.lookAt(0, 0, 0);

    // ── Lighting (subdued, warm amber) ─────────────────────────
    scene.add(new THREE.AmbientLight(0x1a0f00, 0.6));

    const keyLight = new THREE.PointLight(0xc17b2f, 1.2, 12);
    keyLight.position.set(2, 3, 3);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xe8c068, 0.5, 8);
    rimLight.position.set(-2, 1, -1);
    scene.add(rimLight);

    // ── Materials ──────────────────────────────────────────────
    const cupMat = new THREE.MeshStandardMaterial({
        color: 0x1a1006,
        roughness: 0.25,
        metalness: 0.05,
        envMapIntensity: 0.4
    });
    const rimMat = new THREE.MeshStandardMaterial({
        color: 0xe8c068,
        roughness: 0.3,
        metalness: 0.6
    });
    const coffeeMat = new THREE.MeshStandardMaterial({
        color: 0x2c1506,
        roughness: 0.8,
        metalness: 0
    });
    const saucerMat = new THREE.MeshStandardMaterial({
        color: 0x1a1006,
        roughness: 0.2,
        metalness: 0.08
    });

    // ── Build cup group ────────────────────────────────────────
    const group = new THREE.Group();

    // Body — truncated cone (wider at top)
    const bodyGeo = new THREE.CylinderGeometry(0.38, 0.28, 0.54, 64, 1, true);
    const body    = new THREE.Mesh(bodyGeo, cupMat);
    group.add(body);

    // Bottom disc
    const bottomGeo = new THREE.CircleGeometry(0.28, 64);
    const bottom     = new THREE.Mesh(bottomGeo, cupMat);
    bottom.rotation.x = -Math.PI / 2;
    bottom.position.y = -0.27;
    group.add(bottom);

    // Rim ring (gold)
    const rimGeo = new THREE.TorusGeometry(0.385, 0.016, 16, 80);
    const rim    = new THREE.Mesh(rimGeo, rimMat);
    rim.position.y = 0.27;
    group.add(rim);

    // Coffee surface
    const coffeeGeo = new THREE.CircleGeometry(0.36, 64);
    const coffee     = new THREE.Mesh(coffeeGeo, coffeeMat);
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = 0.24;
    group.add(coffee);

    // Handle — half-torus
    const handleGeo = new THREE.TorusGeometry(0.18, 0.04, 12, 40, Math.PI);
    const handle    = new THREE.Mesh(handleGeo, rimMat);
    handle.position.set(0.44, 0.03, 0);
    handle.rotation.z = Math.PI / 2;
    group.add(handle);

    // Saucer
    const saucerGeo = new THREE.CylinderGeometry(0.62, 0.58, 0.07, 64);
    const saucer    = new THREE.Mesh(saucerGeo, saucerMat);
    saucer.position.y = -0.34;
    group.add(saucer);

    // Saucer gold rim
    const saucerRimGeo = new THREE.TorusGeometry(0.61, 0.012, 12, 80);
    const saucerRim    = new THREE.Mesh(saucerRimGeo, rimMat);
    saucerRim.rotation.x = Math.PI / 2;
    saucerRim.position.y = -0.305;
    group.add(saucerRim);

    // Amber glow halo (low opacity — not white)
    const glowGeo = new THREE.SphereGeometry(0.7, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({
        color: 0xc17b2f, transparent: true, opacity: 0.06, depthWrite: false
    });
    group.add(new THREE.Mesh(glowGeo, glowMat));

    group.scale.set(0, 0, 0);  // GSAP animates in
    scene.add(group);

    // ── Steam particles ───────────────────────────────────────
    const PCOUNT = 60;
    const positions = new Float32Array(PCOUNT * 3);
    const randoms   = new Float32Array(PCOUNT);
    for (let i = 0; i < PCOUNT; i++) {
        positions[i * 3]     = (Math.random() - 0.5) * 0.35;
        positions[i * 3 + 1] = 0.3 + Math.random() * 1.8;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
        randoms[i] = Math.random();
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('aRand',   new THREE.BufferAttribute(randoms, 1));

    const pMat = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uColor: { value: new THREE.Color(0xffe5c0) }
        },
        vertexShader: `
            uniform float uTime;
            attribute float aRand;
            varying float vAlpha;
            void main() {
                vec3 pos = position;
                float speed = 0.18 + aRand * 0.18;
                float base  = 0.3;
                float top   = 2.1;
                float span  = top - base;
                float t     = mod((pos.y - base) / span + uTime * speed * 0.3, 1.0);
                pos.y = base + t * span;
                pos.x += sin(uTime * 0.6 + aRand * 9.0) * 0.06 * t;
                pos.z += cos(uTime * 0.5 + aRand * 9.0) * 0.06 * t;
                // fade: full at 30%, transparent at top
                float fade = smoothstep(1.0, 0.35, t);
                vAlpha = fade * 0.22;
                vec4 mv = modelViewMatrix * vec4(pos, 1.0);
                gl_PointSize = (18.0 * aRand + 8.0) * (280.0 / -mv.z);
                gl_Position  = projectionMatrix * mv;
            }
        `,
        fragmentShader: `
            uniform vec3 uColor;
            varying float vAlpha;
            void main() {
                float d = distance(gl_PointCoord, vec2(0.5));
                float a = smoothstep(0.5, 0.1, d) * vAlpha;
                gl_FragColor = vec4(uColor, a);
            }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // ── Initial GSAP states ───────────────────────────────────
    gsap.set(['.word-cozy', '.hero-subtitle', '.scroll-hint'], { opacity: 0, y: 60 });
    gsap.set('.word-cafe', { opacity: 0 });

    // Listen for preloader completion
    window.addEventListener('heroReveal', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.to(group.scale, { x: 1, y: 1, z: 1, duration: 1.4, ease: 'elastic.out(1,0.55)' }, 0);
        tl.to('.word-cozy',     { opacity: 1, y: 0, duration: 1.2 }, 0.2);
        tl.to('.word-cafe',     { opacity: 1, duration: 1.2 }, 0.35);
        tl.to('.hero-subtitle', { opacity: 1, y: 0, duration: 1 }, 0.55);
        tl.to('.scroll-hint',   { opacity: 0.7, y: 0, duration: 1 }, 1.0);
    });

    // ── Events ────────────────────────────────────────────────
    window.addEventListener('resize', () => {
        const W2 = container.offsetWidth, H2 = container.offsetHeight;
        camera.aspect = W2 / H2;
        camera.updateProjectionMatrix();
        renderer.setSize(W2, H2);
    });

    // ── Render loop — only runs if canvas is visible ──────────
    const clock = new THREE.Clock();
    const heroCanvas = document.getElementById('hero-canvas');
    function animate() {
        // canvas is display:none — stop burning CPU
        if (heroCanvas && heroCanvas.style.display === 'none') return;
        if (document.hidden) { requestAnimationFrame(animate); return; }

        requestAnimationFrame(animate);
        const t = clock.getElapsedTime();

        group.rotation.y = t * 0.25;
        group.position.y = Math.sin(t * 0.5) * 0.08;
        pMat.uniforms.uTime.value = t;

        renderer.render(scene, camera);
    }
    animate();
})();
