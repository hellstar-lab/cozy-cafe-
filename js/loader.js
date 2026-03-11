/* Cozy Cafe — Loader Script */

window.addEventListener("DOMContentLoaded", () => {

    const preloader = document.getElementById("preloader");
    if (!preloader) return;

    document.body.style.overflow = "hidden";

    const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        onComplete: () => {

            document.body.style.overflow = "";

            preloader.remove();

            window.dispatchEvent(
                new Event("heroReveal")
            );
        }
    });

    /* PHASE 1 — LETTER DROP */

    tl.fromTo(
        ".preloader-title span",
        {
            y: -80,
            opacity: 0,
            rotateX: -90
        },
        {
            y: 0,
            opacity: 1,
            rotateX: 0,
            ease: "back.out(1.7)",
            stagger: 0.08,
            duration: 1.2
        },
        0
    );

    /* PHASE 2 — PROGRESS BAR */

    tl.fromTo(
        ".preloader-progress",
        {
            width: "0%"
        },
        {
            width: "100%",
            ease: "power2.inOut",
            duration: 1.2
        },
        0.8
    );

    /* PHASE 3 — TITLE EXIT */

    tl.to(
        ".preloader-title",
        {
            scale: 1.2,
            opacity: 0,
            duration: 0.8,
            ease: "power4.inOut"
        },
        2.2
    );

    /* FLASH */

    tl.to(
        "body",
        {
            "--flash-opacity": 1,
            duration: 0.3
        },
        2.3
    );

    tl.to(
        "body",
        {
            "--flash-opacity": 0,
            duration: 0.3
        },
        2.6
    );

    /* PRELOADER EXIT */

    tl.to(
        "#preloader",
        {
            y: "-100%",
            duration: 1,
            ease: "power4.inOut"
        },
        2.7
    );

});
