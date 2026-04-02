gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/**
 * ── STABLE CURSOR ──
 */
const cursorDot = document.querySelector("#cursorDot");
const cursorFollow = document.querySelector("#cursorFollow");
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;

window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    gsap.to(cursorDot, { x: mouseX, y: mouseY, duration: 0, overwrite: true });
    gsap.to(cursorFollow, { x: mouseX, y: mouseY, duration: 0.6, ease: "power2.out", overwrite: true });
    
    // Aura drift
    gsap.to("#aura1", { 
        x: (mouseX - window.innerWidth / 2) * 0.05, 
        y: (mouseY - window.innerHeight / 2) * 0.05, 
        duration: 2, 
        ease: "power2.out" 
    });
    gsap.to("#aura2", { 
        x: (mouseX - window.innerWidth / 2) * -0.05, 
        y: (mouseY - window.innerHeight / 2) * -0.05, 
        duration: 2, 
        ease: "power2.out" 
    });
});

/**
 * ── HYPER 3D GALLERY (FIX & POLISH) ──
 */
const PROJECTS = [
    { title: "KAOSUN ÇAĞI", desc: "Teknofest 2025 Yarı Finalist. Takım kaptanlığı ve sistem mimarisi tasarımı.", tags: ["UE5", "C++", "Oyun"] },
    { title: "SAĞLIK ANALİZİ", desc: "Python ve OpenCV ile kamera verilerinden sağlık göstergesi ve alışkanlık tahmini.", tags: ["Python", "Analiz", "AI"] },
    { title: "SİBER GÜVENLİK", desc: "SQL Tarayıcı ve Admin Panel bulucu. Yüksek verimli ve hızlı tarama sistemleri.", tags: ["Sec", "Tool", "Audit"] },
    { title: "DİNAR & ARAYÜZ", desc: "Veri kalıcılığı odaklı Discord ekonomi botu ve hibrit tarayıcı arayüzü.", tags: ["Node.js", "UI", "Bot"] }
];

const world = document.getElementById('hyperWorld');
const hudCoord = document.getElementById('hudCoord');
const hudVel = document.getElementById('hudVel');

function initHyperGallery() {
    const items = [];
    const zGap = 1500; // Increased gap for clarity
    const starsCount = 100;

    // 1. Create Stars (Particles)
    for (let i = 0; i < starsCount; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        world.appendChild(star);
        items.push({
            el: star,
            type: 'star',
            x: (Math.random() - 0.5) * 4000,
            y: (Math.random() - 0.5) * 4000,
            z: -Math.random() * 6000
        });
    }

    // 2. Create Projects
    PROJECTS.forEach((proj, i) => {
        // Decor Text
        const textItem = document.createElement('div');
        textItem.className = 'hyper-item';
        textItem.innerHTML = `<div class="hyper-big-text">${proj.title.split(' ')[0]}</div>`;
        world.appendChild(textItem);
        items.push({ el: textItem, type: 'text', z: -i * zGap - 600, x: (i % 2 ? -600 : 600), y: (i % 2 ? 300 : -300) });

        // Project Card
        const cardItem = document.createElement('div');
        cardItem.className = 'hyper-item';
        cardItem.innerHTML = `
            <div class="hyper-card">
                <div style="display:flex; margin-bottom:1rem;">
                    ${proj.tags.map(t => `<span class="hyper-tag">${t}</span>`).join('')}
                </div>
                <h2>${proj.title}</h2>
                <p>${proj.desc}</p>
                <div style="margin-top:2rem; font-size:0.6rem; opacity:0.3; font-family:'JetBrains Mono'">SYS.ID // [0${i+1}] // ACCESS_GRANTED</div>
            </div>
        `;
        world.appendChild(cardItem);
        items.push({ el: cardItem, type: 'card', z: -i * zGap, x: 0, y: 0 });
    });

    // 3. Render Loop (RequestAnimationFrame for buttery smooth HUD/3D)
    function render() {
        // Get Scroll progress (0 to 1) instead of using raw pixel for the loop
        const progress = ScrollTrigger.getById("hyperScroll")?.progress || 0;
        const velocity = ScrollTrigger.getById("hyperScroll")?.getVelocity() || 0;
        
        // Hudson Updates
        hudCoord.innerText = Math.floor(progress * 1000).toString().padStart(3, '0');
        hudVel.innerText = Math.abs(velocity).toFixed(2);

        // Move Camera / World Tilt
        const tx = (mouseX / window.innerWidth - 0.5) * 15;
        const ty = (mouseY / window.innerHeight - 0.5) * -15;
        gsap.set(world, { rotateX: ty, rotateY: tx });

        // Move Items
        const cameraZ = progress * (PROJECTS.length * zGap + 2000);

        items.forEach(item => {
            const relZ = item.z + cameraZ;
            
            // Opacity Logic (Focus Window)
            let opacity = 0;
            if (item.type === 'star') {
                opacity = 0.2;
            } else {
                // Cards & Text
                if (relZ > -3000 && relZ < 600) {
                    if (relZ < -1500) opacity = (relZ + 3000) / 1500; // Fade in
                    else if (relZ < 200) opacity = 1; // Focus
                    else opacity = 1 - ((relZ - 200) / 400); // Fade out
                }
            }

            if (opacity < 0) opacity = 0;
            if (opacity > 1) opacity = 1;

            gsap.set(item.el, {
                x: item.x,
                y: item.y,
                z: relZ,
                opacity: opacity,
                display: opacity === 0 ? 'none' : 'block'
            });
        });

        requestAnimationFrame(render);
    }

    // Trigger for pinning the gallery
    ScrollTrigger.create({
        id: "hyperScroll",
        trigger: ".hyper-container",
        start: "top top",
        end: "bottom bottom",
        scrub: 1
    });

    render();
}

/**
 * ── INTRO SEQUENCE ──
 */
window.addEventListener("load", () => {
    initHyperGallery();
    
    const tl = gsap.timeline();
    tl.to("#loaderLogo", { opacity: 1, duration: 0.5 })
      .to("#loader", { opacity: 0, duration: 1, delay: 0.5, onComplete: () => document.getElementById("loader").remove() })
      .to(".reveal-line", { opacity: 1, y: 0, duration: 1, stagger: 0.2, ease: "power4.out" }, "-=0.5")
      .to("#heroSubtitle", { opacity: 1, y: 0, duration: 1 }, "-=0.8");
});

/**
 * ── GLOBAL ELEMENTS ──
 */
gsap.to("#scrollProgress", {
    width: "100%", ease: "none",
    scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 0.1 }
});

gsap.to("#heroImg", {
    scale: 1.5, filter: "brightness(0.2)",
    scrollTrigger: { trigger: ".hero-wrapper", start: "top top", end: "bottom top", scrub: true }
});

gsap.utils.toArray(".reveal-up").forEach(el => {
    gsap.to(el, { scrollTrigger: { trigger: el, start: "top 90%", onEnter: () => el.classList.add("active") } });
});

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) gsap.to(window, { duration: 1.5, scrollTo: { y: target, offsetY: 50 }, ease: "power4.inOut" });
    });
});
