/* Cozy Cafe — Cursor Script */

(() => {
    // Create the cursor dot element
    const dot = document.createElement('div');
    dot.id = 'cursor-dot';
    document.body.appendChild(dot);

    let mouseX = 0, mouseY = 0;
    let dotX = 0, dotY = 0;
    const LERP = 0.18; // smoothing

    // Track raw mouse position
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Smooth animation loop
    function animateCursor() {
        dotX += (mouseX - dotX) * LERP;
        dotY += (mouseY - dotY) * LERP;
        dot.style.transform = `translate(${dotX - dot.offsetWidth / 2}px, ${dotY - dot.offsetHeight / 2}px)`;
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover morphing — attach to all hover-intent elements
    const hoverSelectors = 'a, button, [data-cursor="hover"], .menu-card, .detail-link, .scroll-hint';
    const videoSelectors = '#hero-canvas, #scene-canvas, #location-video, #cafe-scene';

    function addHoverListeners() {
        document.querySelectorAll(hoverSelectors).forEach(el => {
            el.addEventListener('mouseenter', () => dot.classList.add('hover'));
            el.addEventListener('mouseleave', () => dot.classList.remove('hover'));
        });

        document.querySelectorAll(videoSelectors).forEach(el => {
            el.addEventListener('mouseenter', () => {
                dot.classList.remove('hover');
                dot.classList.add('video-mode');
            });
            el.addEventListener('mouseleave', () => dot.classList.remove('video-mode'));
        });
    }

    // Run after DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', addHoverListeners);
    } else {
        addHoverListeners();
    }

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => dot.style.opacity = '0');
    document.addEventListener('mouseenter', () => dot.style.opacity = '1');
})();
