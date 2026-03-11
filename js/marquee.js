/* Cozy Cafe — Marquee Script */

window.addEventListener("DOMContentLoaded", () => {
    const track = document.querySelector(".marquee-track");
    const strip = document.getElementById("marquee-strip");
    if (!track || !strip) return;

    const baseSpeed = -1;
    let velocityMultiplier = 0.3;
    let scrollVelocity = 0;
    
    let translateX = 0;
    let direction = -1;
    let segmentWidth = 0;
    let running = true;
    let visible = true;
    
    let lastBlur = 0;
    let lastStretch = 1;
    let lastOpacity = 1;

    const firstSegment = track.querySelector(".marquee-content");
    if (firstSegment) {
        segmentWidth = firstSegment.offsetWidth;
    }

    // Wait for fonts to load before finalizing segment width
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
            if (firstSegment) {
                segmentWidth = firstSegment.offsetWidth;
            }
        });
    }

    // Stop RAF execution on hidden tabs
    document.addEventListener("visibilitychange", () => {
        running = !document.hidden;
    });

    // Stop RAF execution when scrolled off screen
    const observer = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
    }, { threshold: 0 });
    observer.observe(strip);

    // Detect Lenis or fallback to ScrollTrigger
    // In Cozy Cafe lenis might be bound globally
    if (typeof lenis !== "undefined") {
        lenis.on("scroll", ({ velocity }) => {
            scrollVelocity = gsap.utils.clamp(-50, 50, velocity);
        });
    } else {
        gsap.registerPlugin(ScrollTrigger);
        ScrollTrigger.create({
            trigger: document.body,
            start: "top top",
            end: "bottom bottom",
            onUpdate: self => {
                scrollVelocity = gsap.utils.clamp(-50, 50, self.getVelocity() / 50);
            }
        });
    }

    function render() {
        if (!running || !visible || segmentWidth <= 0) {
            requestAnimationFrame(render);
            return;
        }

        const velocityEffect = scrollVelocity * velocityMultiplier;
        const speed = baseSpeed + velocityEffect;

        if (Math.abs(scrollVelocity) > 0.05) {
            direction = scrollVelocity < 0 ? 1 : -1;
        }

        const totalSpeed = gsap.utils.clamp(-8, 8, speed * direction);
        
        translateX += totalSpeed;

        // Loop seamlessly natively based on width segment boundaries
        if (translateX <= -segmentWidth) {
            translateX += segmentWidth;
        } else if (translateX >= 0) {
            translateX -= segmentWidth;
        }

        track.style.transform = `translate3d(${translateX}px, 0, 0)`;
        
        // Visual enhancements with state diffing to reduce paint churn
        const opacity = gsap.utils.clamp(0.85, 1, 1 - Math.abs(scrollVelocity) / 200);
        if (Math.abs(opacity - lastOpacity) > 0.01) {
            track.style.opacity = opacity;
            lastOpacity = opacity;
        }

        const blurReq = gsap.utils.clamp(0, 2, Math.abs(scrollVelocity) / 40);
        const hueReq = gsap.utils.clamp(0, 10, Math.abs(scrollVelocity) / 5);
        
        if (Math.abs(blurReq - lastBlur) > 0.02) {
            strip.style.filter = `blur(${blurReq}px) hue-rotate(${hueReq}deg)`;
            lastBlur = blurReq;
        }
        
        const stretch = gsap.utils.clamp(1, 1.04, Math.abs(scrollVelocity) / 20 + 1);
        if (Math.abs(stretch - lastStretch) > 0.005) {
            strip.style.transform = `scaleY(${stretch})`;
            lastStretch = stretch;
            
            // Subtle glowing pulse matching deformation stretch depth
            const glow = gsap.utils.clamp(0.1, 0.3, Math.abs(scrollVelocity) / 50 + 0.1);
            strip.style.boxShadow = `0 0 20px rgba(193, 123, 47, ${glow}), 0 0 40px rgba(193, 123, 47, ${glow/2})`;
        }

        // Decay the velocity reading slightly over time so the speed smooths back over frames when scrolling stops
        scrollVelocity = gsap.utils.interpolate(scrollVelocity, 0, 0.08);

        requestAnimationFrame(render);
    }

    window.addEventListener("resize", () => {
        track.style.transform = `translate3d(0px, 0, 0)`;
        translateX = 0;
        if (firstSegment) {
            segmentWidth = firstSegment.offsetWidth;
        }
    });

    render();
});
