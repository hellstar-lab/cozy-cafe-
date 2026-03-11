/* Cozy Cafe — Main Script */

const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
});
window.lenis = lenis;

// ONLY drive Lenis via GSAP ticker — do NOT also use a separate RAF loop
// Running both causes lenis.raf() to fire twice per frame → scroll lag/stutter
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);


const menuData = {
    drinks: [
        {
            name: "Signature Latte",
            desc: "House espresso, steamed oat milk, amber caramel notes",
            price: "₹180",
            video: "latte-art.mp4",
            image: "menu-signature-latte.jpg"
        },
        {
            name: "Dark Matter Espresso",
            desc: "Double shot, served over volcanic black ice",
            price: "₹140",
            video: "latte-art.mp4",
            image: "menu-dark-matter-espresso.jpg"
        },
        {
            name: "Golden Hour",
            desc: "Turmeric, oat milk, honey, single origin",
            price: "₹160",
            video: "latte-art.mp4",
            image: "menu-golden-hour.jpg"
        },
        {
            name: "Cold Brew Reserve",
            desc: "18-hour steep, smooth, dark chocolate finish",
            price: "₹190",
            video: "latte-art.mp4",
            image: "menu-cold-brew.jpg"
        }
    ],
    food: [
        {
            name: "Butter Croissant",
            desc: "Laminated dough, 48-hour proof, powdered sugar",
            price: "₹120",
            video: "croissant.mp4",
            image: "menu-butter-croissant.jpg"
        },
        {
            name: "Dark Toast",
            desc: "Sourdough, whipped brown butter, smoked sea salt",
            price: "₹140",
            video: "croissant.mp4",
            image: "menu-dark-toast.jpg"
        },
        {
            name: "Almond Tart",
            desc: "Dark chocolate base, frangipane, toasted almonds",
            price: "₹160",
            video: "croissant.mp4",
            image: "menu-almond-tart.jpg"
        }
    ]
};

function renderMenuCards() {
    const drinksColumn = document.getElementById("drinks-column");
    const foodColumn = document.getElementById("food-column");

    if (!drinksColumn || !foodColumn) return;

    function createCard(item) {
        const card = document.createElement("div");
        card.className = "menu-card";
        card.setAttribute("data-cursor", "hover");

        const media = document.createElement("div");
        media.className = "card-media";

        // ── Static image (always visible) ──
        const img = document.createElement("img");
        img.src = `assets/images/${item.image}`;
        img.alt = item.name;
        img.className = "card-img";
        img.loading = "eager";   // not lazy — GSAP opacity:0 blocks lazy load observer

        // ── Video (hidden until click) ──
        const video = document.createElement("video");
        video.src = `assets/videos/${item.video}`;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "none";
        video.className = "card-video";

        // Play hint badge
        const playHint = document.createElement("div");
        playHint.className = "card-play-hint";
        playHint.innerHTML = `<span>▶ Play</span>`;

        const overlay = document.createElement("div");
        overlay.className = "card-media-overlay";

        media.appendChild(img);
        media.appendChild(video);
        media.appendChild(overlay);
        media.appendChild(playHint);

        const body = document.createElement("div");
        body.className = "card-body";

        const name = document.createElement("h3");
        name.className = "card-name";
        name.textContent = item.name;

        const desc = document.createElement("p");
        desc.className = "card-desc";
        desc.textContent = item.desc;

        const price = document.createElement("span");
        price.className = "card-price";
        price.textContent = item.price;

        body.appendChild(name);
        body.appendChild(desc);
        body.appendChild(price);

        const border = document.createElement("div");
        border.className = "card-border";

        card.appendChild(media);
        card.appendChild(body);
        card.appendChild(border);

        // ── Hover: lift card only ──
        card.addEventListener("mouseenter", () => {
            gsap.to(card, { y: -6, scale: 1.02, duration: 0.35, ease: "power2.out" });
        });
        card.addEventListener("mouseleave", () => {
            gsap.to(card, { y: 0, scale: 1, duration: 0.35 });
        });

        // ── Click: toggle video ──
        let playing = false;
        media.addEventListener("click", () => {
            if (!playing) {
                // Show video, hide image
                gsap.to(img, { opacity: 0, duration: 0.4 });
                gsap.to(playHint, { opacity: 0, duration: 0.2 });
                video.currentTime = 0;
                const p = video.play();
                if (p !== undefined) p.catch(() => {});
                gsap.to(video, { opacity: 1, duration: 0.4 });
                playing = true;
            } else {
                // Restore image, hide video
                video.pause();
                video.currentTime = 0;
                gsap.to(video, { opacity: 0, duration: 0.4 });
                gsap.to(img, { opacity: 1, duration: 0.4 });
                gsap.to(playHint, { opacity: 1, duration: 0.4, delay: 0.3 });
                playing = false;
            }
        });

        return card;
    }

    menuData.drinks.forEach(item => drinksColumn.appendChild(createCard(item)));
    menuData.food.forEach(item => foodColumn.appendChild(createCard(item)));
}

// Run after DOM is ready so column elements exist
window.addEventListener("DOMContentLoaded", () => {
    renderMenuCards();
});

window.addEventListener("DOMContentLoaded", () => {
    // Stat Counters Animation Engine
    const counters = document.querySelectorAll(".stat-number[data-target]");

    function animateCounters() {
        counters.forEach(counter => {
            const target = +counter.dataset.target;
            let obj = { value: 0 };
            gsap.to(obj, {
                value: target,
                duration: 2,
                ease: "power2.out",
                onUpdate: () => {
                    counter.textContent = Math.floor(obj.value);
                }
            });
        });
    }

    if (typeof ScrollTrigger !== "undefined") {
        ScrollTrigger.create({
            trigger: "#about",
            start: "top 70%",
            once: true,
            onEnter: animateCounters
        });
    }
});
