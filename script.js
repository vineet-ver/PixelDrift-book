const canvas = document.getElementById("sequence-canvas");
const context = canvas.getContext("2d");
const loader = document.getElementById("loader");
const loadingText = document.getElementById("loadingText");

const frameCount = 200;
const currentFrame = (index) => {
    const paddedIndex = index.toString().padStart(3, '0');
    return `ezgif-frame-${paddedIndex}.jpg`;
};

const images = [];
let preloadedImagesCount = 0;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    if (images.length > 0 && images[0] && images[0].complete) {
        renderImage(images[Math.floor(currentRenderedFrame)]);
    }
}
window.addEventListener('resize', resizeCanvas);

function preloadImages() {
    for (let i = 1; i <= frameCount; i++) {
        const img = new Image();
        img.src = currentFrame(i);
        images.push(img);

        img.onload = () => {
            preloadedImagesCount++;
            const progress = Math.floor((preloadedImagesCount / frameCount) * 100);
            loadingText.textContent = `Synthesizing Experience... ${progress}%`;

            if (preloadedImagesCount === frameCount) {
                init();
            }
        };

        img.onerror = () => {
            console.warn(`Frame ${i} failed to load.`);
            preloadedImagesCount++;
            if (preloadedImagesCount === frameCount) {
                init();
            }
        };
    }
}

let targetFrame = 0;
let currentRenderedFrame = 0;

function renderImage(img) {
    if (!img || !img.complete || img.naturalWidth === 0) return;

    // Clear canvas
    context.clearRect(0, 0, canvas.width, canvas.height);

    // Cover the canvas with the image (object-fit: contain style to keep ratio but reveal whole laptop)
    const hRatio = canvas.width / img.width;
    const vRatio = canvas.height / img.height;

    // Using Math.max for cover-like behavior to make the frame 100% to the screen
    const ratio = Math.max(hRatio, vRatio);

    const centerShift_x = (canvas.width - img.width * ratio) / 2;
    const centerShift_y = (canvas.height - img.height * ratio) / 2;

    context.drawImage(img, 0, 0, img.width, img.height,
        centerShift_x, centerShift_y, img.width * ratio, img.height * ratio);
}

function init() {
    // Reveal experience
    loader.style.opacity = '0';
    setTimeout(() => {
        loader.style.display = 'none';
        document.body.style.overflowY = 'auto'; // Re-enable scrolling

        // Trigger initial reveals that are immediately in viewport
        checkReveals();
    }, 1000);

    resizeCanvas();

    if (images[0]) {
        renderImage(images[0]);
    }

    requestAnimationFrame(updateFrame);
}

function updateFrame() {
    // The scroll-driven animation spans the entirety of the body's scrollable height
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    let scrollFraction = 0;

    if (maxScroll > 0) {
        scrollFraction = window.scrollY / maxScroll;
    }

    scrollFraction = Math.max(0, Math.min(1, scrollFraction));

    targetFrame = scrollFraction * (frameCount - 1);
    currentRenderedFrame += (targetFrame - currentRenderedFrame) * 0.1; // Smooth easing

    const frameToDraw = Math.floor(currentRenderedFrame);

    if (images[frameToDraw]) {
        renderImage(images[frameToDraw]);
    }

    requestAnimationFrame(updateFrame);
}

// Reveal Elements on Scroll
const revealElements = document.querySelectorAll('.reveal');

function checkReveals() {
    const windowHeight = window.innerHeight;
    const revealPoint = 150; // pixels from bottom to trigger

    revealElements.forEach(el => {
        const revealTop = el.getBoundingClientRect().top;
        if (revealTop < windowHeight - revealPoint) {
            el.classList.add('active');
        } else {
            // Optional: remove class to animate out when scrolling back up
            el.classList.remove('active');
        }
    });
}
window.addEventListener('scroll', checkReveals);

document.addEventListener("DOMContentLoaded", () => {
    // Lock scroll during load
    document.body.style.overflowY = 'hidden';
    preloadImages();
});
