/* Cozy Cafe — Scroll Animations Script */

window.addEventListener("DOMContentLoaded", () => {
    gsap.registerPlugin(ScrollTrigger);

    const video = document.getElementById("interior-video");

    // Pinned storytelling timeline with dynamic video playback rate
    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: "#interior",
            start: "top top",
            end: "+=200%",
            scrub: true,
            pin: true,
            onUpdate: self => {
                if (video) {
                    const velocity = Math.abs(self.getVelocity());
                    const rate = gsap.utils.clamp(1, 1.4, velocity / 3000 + 1);
                    gsap.to(video, {
                        playbackRate: rate,
                        duration: 0.2,
                        overwrite: true
                    });
                }
            }
        }
    });

    // Cinematic Parallax Zoom (0-100%)
    tl.to("#interior-video", {
        scale: 1.1,
        ease: "none",
        duration: 3
    }, 0);

    // Sequence 1: CRAFTED (0-33%)
    tl.to(".word-reveal:nth-child(1)", {
        x: 0,
        opacity: 1,
        duration: 1,
        ease: "power3.out"
    }, 0);

    // Sequence 2: WITH (33-66%)
    tl.to(".word-reveal:nth-child(2)", {
        x: 0,
        opacity: 1,
        duration: 1,
        ease: "power3.out"
    }, 1);

    // Sequence 3: LOVE (66-100%)
    tl.to(".word-reveal:nth-child(3)", {
        x: 0,
        opacity: 1,
        duration: 1,
        ease: "power3.out"
    }, 2);

    // Exit fade near end of the timeline
    tl.to(".word-reveal", {
        opacity: 0,
        x: -40,
        duration: 1,
        ease: "power3.in"
    }, 2.8);

    // Menu Title Reveal
    gsap.from(".menu-title span", {
        y: 40,
        opacity: 0,
        stagger: 0.05,
        duration: 0.8,
        scrollTrigger: {
            trigger: "#menu",
            start: "top 70%"
        }
    });

    // Menu Cards Reveal
    gsap.from(".menu-card", {
        opacity: 0,
        scale: 0.94,
        y: 40,
        filter: "blur(10px)",
        stagger: 0.12,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: {
            trigger: "#menu",
            start: "top 70%"
        }
    });

    // About Image Parallax
    gsap.to(".about-image", {
        yPercent: -30,
        ease: "none",
        scrollTrigger: {
            trigger: "#about",
            start: "top bottom",
            end: "bottom top",
            scrub: true
        }
    });

    // About Heading Reveal
    gsap.from(".about-heading", {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
            trigger: "#about",
            start: "top 75%"
        }
    });

    // About Stats Reveal
    gsap.from(".stat", {
        y: 30,
        opacity: 0,
        stagger: 0.15,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
            trigger: "#about",
            start: "top 70%"
        }
    });

    // Infinity Stat Fade
    gsap.from(".infinity", {
        opacity: 0,
        y: 20,
        duration: 1,
        scrollTrigger: {
            trigger: "#about",
            start: "top 70%"
        }
    });

    // Cafe Scene Entrance
    gsap.from("#scene-canvas", {
        opacity: 0,
        duration: 1.5,
        scrollTrigger: {
            trigger: "#cafe-scene",
            start: "top 80%"
        }
    });

    // ── LOCATION: Cinematic Entrance ──
    const locTl = gsap.timeline({
        scrollTrigger: {
            trigger: "#location",
            start: "top 85%",
            once: true
        }
    });

    // 1. Letterbox bars retract
    locTl.to(".loc-bar--top", {
        scaleY: 0,
        duration: 1,
        ease: "power3.inOut"
    }, 0);
    locTl.to(".loc-bar--bottom", {
        scaleY: 0,
        duration: 1,
        ease: "power3.inOut"
    }, 0.08);

    // 2. Eyebrow label
    locTl.to(".loc-eyebrow", {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: "power3.out"
    }, 0.5);

    // 3. Per-letter VISIT US (stagger drop-in)
    locTl.to(".loc-letter", {
        y: 0,
        opacity: 1,
        stagger: 0.06,
        duration: 0.7,
        ease: "power3.out"
    }, 0.7);

    // 4. Amber divider draws right
    locTl.to(".loc-divider", {
        width: "80%",
        duration: 0.9,
        ease: "power3.inOut"
    }, 1.3);

    // 5. Detail blocks stagger up
    locTl.to(".detail-block", {
        opacity: 1,
        y: 0,
        stagger: 0.14,
        duration: 0.7,
        ease: "power3.out"
    }, 1.5);

    // 6. GPS coordinates whisper in
    locTl.to(".loc-coords", {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power2.out"
    }, 2.1);

    // ── FOOTER entrance ──
    gsap.from(".footer-title", {
        scale: 0.82,
        opacity: 0,
        duration: 1.3,
        ease: "power3.out",
        scrollTrigger: {
            trigger: "#footer",
            start: "top 85%"
        }
    });

    gsap.from(".footer-est, .footer-bottom", {
        y: 22,
        opacity: 0,
        stagger: 0.15,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
            trigger: "#footer",
            start: "top 80%"
        }
    });

});  // close DOMContentLoaded

/* ─────────────────────────────────────────────────────────────
   AMBIENT DUST CANVAS — location video panel
   Warm amber motes float slowly upward over the video.
───────────────────────────────────────────────────────────────*/
(function initLocDust() {
    const canvas = document.getElementById('loc-dust-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const COUNT = 90;
    let W, H, motes = [];

    function resize() {
        W = canvas.offsetWidth;
        H = canvas.offsetHeight;
        canvas.width  = W;
        canvas.height = H;
    }

    function spawnMote(forced = false) {
        return {
            x: Math.random() * W,
            y: forced ? H * (0.2 + Math.random() * 0.8) : H + 10,
            r: 0.5 + Math.random() * 1.6,
            vy: -(0.12 + Math.random() * 0.28),
            vx: (Math.random() - 0.5) * 0.1,
            oMax: 0.15 + Math.random() * 0.4,
            o: 0,
            phase: Math.random() * Math.PI * 2,
            freq: 0.003 + Math.random() * 0.005
        };
    }

    window.addEventListener('resize', () => {
        resize();
        motes = Array.from({ length: COUNT }, () => spawnMote(true));
    });

    // Wait for canvas to be in DOM and sized
    function start() {
        resize();
        motes = Array.from({ length: COUNT }, () => spawnMote(true));

        let frame = 0;
        function tick() {
            requestAnimationFrame(tick);
            ctx.clearRect(0, 0, W, H);
            frame++;

            motes.forEach(m => {
                // Drift
                m.x += m.vx + Math.sin(frame * m.freq + m.phase) * 0.15;
                m.y += m.vy;

                // Fade in/out at edges
                const edgeFactor = Math.min(1, (H - m.y) / (H * 0.15), m.y > 0 ? 1 : 0);
                m.o = Math.min(m.oMax, m.o + 0.003) * edgeFactor;

                // Reset on exit
                if (m.y < -5) {
                    Object.assign(m, spawnMote());
                    m.o = 0;
                }

                // Draw
                ctx.beginPath();
                const grd = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 2.5);
                grd.addColorStop(0, `rgba(232,192,104,${m.o})`);
                grd.addColorStop(1, `rgba(193,123,47,0)`);
                ctx.fillStyle = grd;
                ctx.arc(m.x, m.y, m.r * 2.5, 0, Math.PI * 2);
                ctx.fill();
            });
        }
        tick();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
