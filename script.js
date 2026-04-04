let heroFog;
let brandsTickerId;
let brandsTickerTrack;
let brandsTickerMeasure = 0;
const desktopHeroQuery = window.matchMedia('(min-width: 721px)');

function initHeroFog() {
    const heroEl = document.getElementById('hero-fog');

    if (!heroEl || !window.VANTA || typeof window.VANTA.FOG !== 'function') {
        return;
    }

    if (!desktopHeroQuery.matches) {
        if (heroFog && typeof heroFog.destroy === 'function') {
            heroFog.destroy();
        }
        heroFog = null;
        return;
    }

    if (heroFog && typeof heroFog.destroy === 'function') {
        heroFog.destroy();
    }

    heroFog = window.VANTA.FOG({
        el: heroEl,
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200,
        minWidth: 200,
        highlightColor: 0xffffff,
        midtoneColor: 0x000000,
        lowlightColor: 0xffffff,
        baseColor: 0xffffff,
        blurFactor: 0.6,
        speed: 1,
        zoom: 1,
        scale: 2,
        scaleMobile: 4,
        backgroundAlpha: 1
    });
}

function initBrandsTicker() {
    const row = document.querySelector('.brands__row');
    if (!row) {
        return;
    }

    const mobileQuery = window.matchMedia('(max-width: 720px)');
    const originalItems = Array.from(row.children).map((item) => item.cloneNode(true));

    const cleanup = () => {
        if (brandsTickerId) {
            cancelAnimationFrame(brandsTickerId);
            brandsTickerId = null;
        }

        if (brandsTickerTrack && brandsTickerTrack.parentNode === row) {
            row.innerHTML = '';
            originalItems.forEach((item) => row.appendChild(item.cloneNode(true)));
        }

        brandsTickerTrack = null;
        brandsTickerMeasure = 0;
        row.style.transform = '';
    };

    const start = () => {
        cleanup();

        if (!mobileQuery.matches) {
            return;
        }

        const track = document.createElement('div');
        track.className = 'brands__track';
        track.style.display = 'flex';
        track.style.gap = '14px';
        track.style.width = 'max-content';

        row.innerHTML = '';
        originalItems.forEach((item) => {
            track.appendChild(item.cloneNode(true));
        });
        originalItems.forEach((item) => {
            track.appendChild(item.cloneNode(true));
        });
        row.appendChild(track);

        brandsTickerTrack = track;
        brandsTickerMeasure = track.scrollWidth / 2;

        let lastTime = performance.now();
        let offset = 0;

        const step = (time) => {
            if (!mobileQuery.matches || !brandsTickerTrack) {
                brandsTickerId = null;
                return;
            }

            const delta = time - lastTime;
            lastTime = time;
            offset += delta * 0.03;

            if (offset >= brandsTickerMeasure) {
                offset -= brandsTickerMeasure;
            }

            brandsTickerTrack.style.transform = `translate3d(${-offset}px, 0, 0)`;
            brandsTickerId = requestAnimationFrame(step);
        };

        brandsTickerId = requestAnimationFrame(step);
    };

    start();
    mobileQuery.addEventListener('change', start);
}

function initSlowAnchorScroll() {
    const duration = 1100;

    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    document.addEventListener('click', (event) => {
        const link = event.target.closest('a[href^="#"]');
        if (!link) {
            return;
        }

        const targetId = link.getAttribute('href').slice(1);
        if (!targetId) {
            return;
        }

        const target = document.getElementById(targetId);
        if (!target) {
            return;
        }

        event.preventDefault();

        const startY = window.scrollY;
        const targetY = target.getBoundingClientRect().top + window.scrollY;
        const deltaY = targetY - startY;
        const startTime = performance.now();

        const animate = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = easeInOutCubic(progress);

            window.scrollTo(0, startY + deltaY * eased);

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    });
}

function initSectionReveal() {
    const targets = document.querySelectorAll('.split-showcase, .brands, .products, .contact, .footer');

    targets.forEach((element) => {
        element.classList.add('reveal-section');
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.14,
        rootMargin: '0px 0px -8% 0px'
    });

    targets.forEach((element) => observer.observe(element));
}

function initSmoothPageScroll() {
    const scrollable = window.matchMedia('(min-width: 721px) and (pointer: fine)');

    if (!scrollable.matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    let targetY = window.scrollY;
    let rafId = null;

    const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

    const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const step = () => {
        const currentY = window.scrollY;
        const delta = targetY - currentY;

        if (Math.abs(delta) < 0.5) {
            rafId = null;
            return;
        }

        window.scrollTo(0, currentY + delta * 0.085);
        rafId = requestAnimationFrame(step);
    };

    window.addEventListener('wheel', (event) => {
        if (event.ctrlKey) {
            return;
        }

        const hasModifier = event.shiftKey || event.altKey || event.metaKey;
        if (hasModifier) {
            return;
        }

        event.preventDefault();

        targetY = clamp(targetY + event.deltaY * 0.55, 0, maxScroll());

        if (rafId === null) {
            rafId = requestAnimationFrame(step);
        }
    }, { passive: false });
}

window.addEventListener('load', initHeroFog);
window.addEventListener('load', initBrandsTicker);
window.addEventListener('load', initSlowAnchorScroll);
window.addEventListener('load', initSectionReveal);
window.addEventListener('load', initSmoothPageScroll);

desktopHeroQuery.addEventListener('change', initHeroFog);

window.addEventListener('beforeunload', () => {
    if (heroFog && typeof heroFog.destroy === 'function') {
        heroFog.destroy();
    }

    if (brandsTickerId) {
        cancelAnimationFrame(brandsTickerId);
    }
});
