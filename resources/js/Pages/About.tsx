import { Head } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { AboutSkyline, COLOSSEUM_ARCHES } from '../Components/sections/AboutSkyline';
import { FounderLetter } from '../Components/sections/FounderLetter';
import { GATEWAY_GROUPS } from '../Components/sections/GatewayLights';
import { TOWER_LIGHTS } from '../data/towerLights';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { whenBooted } from '../lib/bootLoader';
import { gsap } from '../lib/gsap';
import { MarketingLayout } from '../Layouts/MarketingLayout';

type AboutProps = {
    values: string[];
};

type Lit = { colosseum: number; eiffel: number; gateway: number; open: boolean };

const ALL_LIT: Lit = {
    colosseum: COLOSSEUM_ARCHES.length,
    eiffel: TOWER_LIGHTS.length,
    gateway: GATEWAY_GROUPS.length,
    open: true,
};

// The current's speed along the wire, in px per second.
const WIRE_SPEED = 900;

// About, opening with why FlipSwitch exists. Once the loading screen's wire
// reaches the "Why we exist" switch, it flips on and a current runs from it
// down the margin and along the ground line under the three monuments from
// across the site; each one lights up as the current reaches it, and when the
// last is lit, "to last." switches on.
export default function About({ values }: AboutProps) {
    const heroRef = useRef<HTMLElement>(null);
    const [switchedOn, setSwitchedOn] = useState(false);
    const [lit, setLit] = useState<Lit>({ colosseum: 0, eiffel: 0, gateway: 0, open: false });
    const prefersReducedMotion = usePrefersReducedMotion();

    useEffect(() => {
        const hero = heroRef.current;

        if (!hero) {
            return;
        }

        const svg = hero.querySelector<SVGSVGElement>('.about-hero__wire')!;
        const [base, current] = Array.from(svg.querySelectorAll<SVGPathElement>('path'));
        const head = svg.querySelector<SVGGElement>('.circuit__head')!;
        const monuments = Array.from(hero.querySelectorAll<HTMLElement>('.skyline__item'));
        const timeline = gsap.timeline({ paused: true });
        let started = false;
        let finished = false;
        let timer = 0;
        const tweens: gsap.core.Tween[] = [];

        const count = (key: keyof Omit<Lit, 'open'>, to: number, duration: number) => {
            const state = { value: 0 };
            const tween = gsap.to(state, {
                value: to,
                duration,
                ease: 'none',
                onUpdate: () => {
                    const value = Math.round(state.value);
                    setLit((current) => (current[key] === value ? current : { ...current, [key]: value }));
                },
            });
            tweens.push(tween);

            return tween;
        };

        // The route, measured from the layout: out from the switch's label to
        // the margin, down to the ground line, then along it.
        const build = () => {
            const frame = hero.getBoundingClientRect();
            const box = (el: Element) => {
                const r = el.getBoundingClientRect();

                return { left: r.left - frame.left, right: r.right - frame.left, top: r.top - frame.top, bottom: r.bottom - frame.top };
            };
            const row = box(hero.querySelector('.about__switch-row')!);
            const ground = box(hero.querySelector('.about-hero__ground')!);
            const x = Math.round(Math.max(8, ground.left - 28));
            const rowY = Math.round((row.top + row.bottom) / 2);
            const groundY = Math.round(ground.top);
            const start = Math.round(row.left - 14);
            const d = `M${start},${rowY} H${x} V${groundY} H${Math.round(ground.right)}`;

            svg.setAttribute('viewBox', `0 0 ${hero.offsetWidth} ${hero.offsetHeight}`);
            base.setAttribute('d', d);
            current.setAttribute('d', d);

            const total = current.getTotalLength();
            const toGround = start - x + (groundY - rowY);
            current.style.strokeDasharray = `${total}`;

            return {
                total,
                // Where along the wire the current reaches each monument.
                reaches: monuments.map((monument) => {
                    const m = box(monument);

                    return toGround + (m.left + (m.right - m.left) * 0.2 - x);
                }),
            };
        };

        let route = build();

        const run = () => {
            if (started) {
                return;
            }

            started = true;

            if (prefersReducedMotion) {
                current.style.strokeDashoffset = '0';
                setLit(ALL_LIT);
                finished = true;

                return;
            }

            const progress = { length: 0 };
            const lights = [
                () => count('colosseum', ALL_LIT.colosseum, 1.1),
                () => count('eiffel', ALL_LIT.eiffel, 0.9),
                () =>
                    count('gateway', ALL_LIT.gateway, 0.8).then(() =>
                        setLit((current) => ({ ...current, open: true })),
                    ),
            ];
            const fired = lights.map(() => false);

            timeline.to(progress, {
                length: route.total,
                duration: route.total / WIRE_SPEED,
                ease: 'power1.inOut',
                onUpdate: () => {
                    current.style.strokeDashoffset = `${route.total - progress.length}`;
                    const point = current.getPointAtLength(progress.length);
                    head.setAttribute('transform', `translate(${point.x} ${point.y})`);
                    head.style.opacity = progress.length < route.total ? '1' : '0';

                    route.reaches.forEach((at, i) => {
                        if (!fired[i] && progress.length >= at) {
                            fired[i] = true;
                            lights[i]();
                        }
                    });
                },
                onComplete: () => {
                    finished = true;
                },
            });
            timeline.play();
        };

        // After the loading screen: flip the switch, then send the current.
        const cancel = whenBooted(() => {
            timer = window.setTimeout(() => {
                setSwitchedOn(true);
                timer = window.setTimeout(run, 450);
            }, 250);
        });

        // Keep the wire on the layout if it changes (once drawn, it stays drawn).
        const resize = new ResizeObserver(() => {
            route = build();

            if (finished) {
                current.style.strokeDashoffset = '0';
            } else if (!started) {
                current.style.strokeDashoffset = `${route.total}`;
            }
        });
        current.style.strokeDashoffset = `${route.total}`;
        resize.observe(hero);

        return () => {
            cancel();
            window.clearTimeout(timer);
            resize.disconnect();
            timeline.kill();
            tweens.forEach((tween) => tween.kill());
        };
    }, [prefersReducedMotion]);

    const allLit = lit.open;

    return (
        <MarketingLayout>
            <Head title="About" />

            <section ref={heroRef} className="about-hero" aria-labelledby="about-title">
                <svg className="about-hero__wire" aria-hidden="true" preserveAspectRatio="none">
                    <path className="circuit__base" />
                    <path className="circuit__current" />
                    <g className="circuit__head">
                        <circle className="circuit__head-glow" r="12" />
                        <circle className="circuit__head-core" r="3.5" />
                    </g>
                </svg>

                <div className="about-hero__inner">
                    <header className="about-hero__head">
                        <p className={`about__switch-row${switchedOn ? ' is-on' : ''}`}>
                            <span className="about__switch" aria-hidden="true">
                                <span />
                            </span>
                            Why we exist
                        </p>
                        <h1 id="about-title" className="about-hero__title">
                            <span className="about-hero__muted">We started FlipSwitch because</span>
                            <br />
                            good businesses were drowning in busywork.
                        </h1>
                        <p className="about-hero__intro">
                            Smart teams were losing whole days to copy-paste, chasing updates and tools
                            that don't talk to each other. We build the AI systems that switch that work
                            off, so people get back to the work only they can do.
                        </p>
                    </header>

                    <div className={`about-hero__skyline${allLit ? ' is-lit' : ''}`}>
                        <AboutSkyline
                            colosseum={lit.colosseum}
                            eiffel={lit.eiffel}
                            gateway={lit.gateway}
                            gatewayOpen={lit.open}
                        />
                        <div className="about-hero__ground" aria-hidden="true" />
                        <p className="about-hero__caption">
                            We build the way these were built: <span>to last.</span>
                        </p>
                    </div>
                </div>
            </section>

            <FounderLetter />

            <section className="page-section" data-reveal>
                <h2>Core Values</h2>
                <ul>
                    {values.map((value) => (
                        <li key={value}>{value}</li>
                    ))}
                </ul>
            </section>
        </MarketingLayout>
    );
}
