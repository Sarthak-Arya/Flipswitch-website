import { router } from '@inertiajs/react';

// The loading screen, "Paper & Ink" (styles in app.blade.php, where the first
// one is also drawn, so it's there from the first paint). On the site's dotted
// paper the FlipSwitch letters, drawn in pencil, ink in one by one as the page
// really loads; at 100% the switch flips on in blue, the paper fades, and a
// wire runs from that switch into the page's own switch (the hero's on Home,
// "Let's talk" on Contact, "Why we exist" on About) before the screen clears.
// It plays on every load and reload, and when moving between Home and
// Contact. A click or key press skips it.

// The first load: never quicker than this, so the letters are seen lighting...
const MIN_MS = 1100;
// ...a move between pages is a little quicker...
const MIN_MS_NAVIGATION = 850;
// ...and neither takes longer than this, however slow the connection.
const MAX_MS = 4500;
// Pages that play it when moving between them.
const TRANSITION_PAGES = ['/', '/contact'];
// The switch each page hands over to.
const HANDOFF_TARGETS = '.hero-switch__track, .contact__switch, .about__switch';

let booted = false;
const waiting: (() => void)[] = [];

// Run `callback` once the loading screen has cleared (straight away if there
// isn't one). The pages' entrance animations wait on this.
export function whenBooted(callback: () => void) {
    if (booted) {
        callback();

        return () => undefined;
    }

    waiting.push(callback);

    return () => {
        const i = waiting.indexOf(callback);

        if (i >= 0) {
            waiting.splice(i, 1);
        }
    };
}

function markBooted() {
    booted = true;
    waiting.splice(0).forEach((callback) => callback());
}

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

// The same screen as the one in app.blade.php, for moves between pages.
function createScreen() {
    const boot = document.createElement('div');
    boot.id = 'boot-loader';
    boot.className = 'boot';
    boot.setAttribute('aria-hidden', 'true');
    boot.innerHTML = `
        <div class="boot__bg"></div>
        <div class="boot__center">
            <p class="boot__word">${'FlipSwitch'
                .split('')
                .map((letter) => `<span data-l="${letter}">${letter}</span>`)
                .join('')}</p>
            <span class="boot__switch"><span></span></span>
            <p class="boot__meta">Switching on <span class="boot__pct">00</span></p>
        </div>
        <button type="button" class="boot__skip" tabindex="-1">Skip</button>`;
    document.body.append(boot);

    return boot;
}

type Progress = {
    // How far loading has really got (0 to 1); the screen never shows more.
    target: number;
};

// Light the letters with the progress, then flip, switch on, hand off, clear.
function play(boot: HTMLElement, progress: Progress, minMs: number) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const letters = Array.from(boot.querySelectorAll<HTMLElement>('.boot__word span'));
    const pct = boot.querySelector<HTMLElement>('.boot__pct');
    const start = performance.now();
    let skipped = false;
    let finishing = false;

    // Hold the page still underneath, and let a click or key skip ahead.
    const hold = (event: Event) => event.preventDefault();
    const skip = () => (skipped = true);
    boot.addEventListener('wheel', hold, { passive: false });
    boot.addEventListener('touchmove', hold, { passive: false });
    boot.addEventListener('click', skip);
    window.addEventListener('keydown', skip);

    const finish = async () => {
        if (finishing) {
            return;
        }

        finishing = true;
        const fast = skipped || reduced;

        // The switch flips, then the lights come on.
        boot.classList.add('is-flipped');
        await wait(fast ? 120 : 380);
        boot.classList.add('is-on');
        await wait(fast ? 150 : 420);

        // Handoff: a wire from this switch into the page's own switch.
        const target = document.querySelector<HTMLElement>(HANDOFF_TARGETS);
        const from = boot.querySelector<HTMLElement>('.boot__switch')!.getBoundingClientRect();
        const to = target?.getBoundingClientRect();
        const inView = to && to.width > 0 && to.bottom > 0 && to.top < window.innerHeight;

        boot.classList.add('is-handing');
        markBooted();

        if (inView && !fast) {
            const x1 = from.left + from.width / 2;
            const y1 = from.top;
            const x2 = to.left + to.width / 2;
            const y2 = to.bottom;
            const midY = Math.round((y1 + y2) / 2);
            const d =
                Math.abs(x1 - x2) < 2 ? `M${x1},${y1} V${y2}` : `M${x1},${y1} V${midY} H${x2} V${y2}`;

            const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            svg.setAttribute('class', 'boot__wire');
            path.setAttribute('d', d);
            svg.append(path);
            boot.append(svg);

            const length = path.getTotalLength();
            path.style.strokeDasharray = `${length}`;
            path.style.strokeDashoffset = `${length}`;
            path.getBoundingClientRect();
            path.style.transition = 'stroke-dashoffset .6s cubic-bezier(.45,0,.55,1)';
            path.style.strokeDashoffset = '0';
            await wait(650);

            // The hero switch pulses, inviting the visitor's own flip.
            const hero = target?.closest('.hero-switch');
            hero?.classList.add('is-invited');
            window.setTimeout(() => hero?.classList.remove('is-invited'), 3200);
        } else {
            await wait(fast ? 80 : 300);
        }

        boot.classList.add('is-done');
        await wait(fast ? 150 : 420);

        boot.remove();
        window.removeEventListener('keydown', skip);
    };

    const tick = () => {
        if (!boot.isConnected) {
            return;
        }

        const elapsed = performance.now() - start;

        if (elapsed > MAX_MS || skipped) {
            progress.target = 1;
        }

        const shown = skipped ? 1 : Math.min(progress.target, elapsed / minMs);
        const lit = reduced && shown < 1 ? 0 : Math.round(shown * letters.length);
        letters.forEach((letter, i) => letter.classList.toggle('is-lit', i < lit));

        if (pct) {
            pct.textContent = String(Math.round(shown * 100)).padStart(2, '0');
        }

        if (shown >= 1) {
            finish();
        } else {
            requestAnimationFrame(tick);
        }
    };

    requestAnimationFrame(tick);
}

// The first load, using the screen already drawn by app.blade.php.
export function runBootLoader() {
    const boot = document.getElementById('boot-loader');

    installPageTransitions();

    if (!boot) {
        markBooted();

        return;
    }

    const progress: Progress = { target: 0.35 };

    // Real progress: the app has started; the fonts; then everything (images).
    document.fonts?.ready.then(() => (progress.target = Math.max(progress.target, 0.7)));

    if (document.readyState === 'complete') {
        progress.target = 1;
    } else {
        window.addEventListener('load', () => (progress.target = 1), { once: true });
    }

    play(boot, progress, MIN_MS);
}

// Moving between Home and Contact: the screen comes up as the visit starts,
// the next page renders underneath, and it lights up to 100% as that happens.
function installPageTransitions() {
    let progress: Progress | null = null;
    const path = (url: unknown) => new URL(String(url), window.location.href).pathname.replace(/\/+$/, '') || '/';

    router.on('start', (event) => {
        const to = path(event.detail.visit.url);
        const from = path(window.location.href);

        if (to === from || !TRANSITION_PAGES.includes(to) || !TRANSITION_PAGES.includes(from)) {
            return;
        }

        document.getElementById('boot-loader')?.remove();
        booted = false;
        progress = { target: 0.35 };
        play(createScreen(), progress, MIN_MS_NAVIGATION);
    });

    router.on('progress', (event) => {
        const percentage = event.detail.progress?.percentage;

        if (progress && percentage) {
            progress.target = Math.max(progress.target, 0.35 + (percentage / 100) * 0.5);
        }
    });

    // The new page is on screen (or the visit ended): finish lighting.
    const done = () => {
        if (progress) {
            progress.target = 1;
            progress = null;
        }
    };

    router.on('navigate', done);
    router.on('finish', done);
}
