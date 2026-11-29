import { useEffect, useRef, useState } from 'react';
import { FOUNDERS, LETTER, PULL_QUOTE, type Founder } from '../../data/story';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { ScrollTrigger } from '../../lib/gsap';

// Every word of the letter, in order, marked if it's part of the turning point.
const WORDS = LETTER.map((paragraph) =>
    paragraph.flatMap((run) =>
        run.text
            .trim()
            .split(/\s+/)
            .map((word) => ({ word, key: Boolean(run.key) })),
    ),
);
const TOTAL = WORDS.flat().length;
const LAST_KEY = WORDS.flat().reduce((last, word, i) => (word.key ? i : last), -1);

// "Our story", as a letter from the two founders. As it scrolls, the words
// ink in from pale grey to black, as if being written while you read. When
// the reader reaches the turning point ("That's when it clicked…") it lights
// up blue and, at the same moment, both founders' taped photos switch from
// pencil sketches to full colour. Once it's all read, the signatures write
// themselves in.
export function FounderLetter() {
    const sectionRef = useRef<HTMLElement>(null);
    const [inked, setInked] = useState(0);
    const prefersReducedMotion = usePrefersReducedMotion();
    const clicked = inked > LAST_KEY;
    const signed = inked >= TOTAL;

    useEffect(() => {
        const section = sectionRef.current;

        if (!section) {
            return;
        }

        if (prefersReducedMotion) {
            setInked(TOTAL);

            return;
        }

        const trigger = ScrollTrigger.create({
            trigger: section.querySelector('.letter__body'),
            start: 'top 78%',
            end: 'bottom 55%',
            onUpdate: (self) => setInked(Math.round(self.progress * TOTAL)),
        });

        setInked(Math.round(trigger.progress * TOTAL));

        return () => trigger.kill();
    }, [prefersReducedMotion]);

    let index = 0;

    return (
        <section
            ref={sectionRef}
            className={`story${clicked ? ' is-clicked' : ''}${signed ? ' is-signed' : ''}`}
            aria-labelledby="story-title"
        >
            <div className="story__inner">
                <div className="story__photos">
                    {FOUNDERS.map((founder, i) => (
                        <FounderPhoto key={founder.name} founder={founder} index={i} />
                    ))}
                </div>

                <article className="letter">
                    <header className="letter__head">
                        <p className="letter__tag">
                            <span>[</span>OUR STORY<span>]</span>
                        </p>
                        <h2 id="story-title" className="letter__title">
                            A note from our founders
                        </h2>
                    </header>

                    <div className="letter__body">
                        {WORDS.map((paragraph, p) => (
                            <p key={p}>
                                {paragraph.map(({ word, key }) => {
                                    const i = index++;

                                    return (
                                        <span
                                            key={i}
                                            className={`letter__word${i < inked ? ' is-inked' : ''}${key ? ' is-key' : ''}`}
                                        >
                                            {word}{' '}
                                        </span>
                                    );
                                })}
                            </p>
                        ))}
                    </div>

                    <footer className="letter__sign">
                        <p className="letter__signatures" aria-label={FOUNDERS.map((f) => f.name).join(' and ')}>
                            {FOUNDERS.map((founder, i) => (
                                <span key={founder.name} style={{ '--i': i } as React.CSSProperties}>
                                    {founder.name}
                                </span>
                            ))}
                        </p>
                        <p className="letter__roles">
                            {FOUNDERS.map((founder) => `${founder.name}, ${founder.role}`).join(' · ')}
                        </p>
                    </footer>
                </article>
            </div>

            <blockquote className="story__quote">
                <p>“{PULL_QUOTE}”</p>
            </blockquote>
        </section>
    );
}

// A photo taped to the page: a pencil sketch until the letter's turning point,
// then full colour. With no photo yet, a sketched placeholder portrait.
function FounderPhoto({ founder, index }: { founder: Founder; index: number }) {
    return (
        <figure className={`story__photo story__photo--${index + 1}`}>
            <span className="story__tape" aria-hidden="true" />
            <div className="story__frame">
                {founder.photo ? (
                    <img src={founder.photo} alt={`${founder.name}, ${founder.role}`} />
                ) : (
                    <svg className="story__placeholder" viewBox="0 0 120 150" role="img" aria-label={`${founder.name} (photo to come)`}>
                        <defs>
                            <pattern id={`story-hatch-${index}`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
                                <path d="M0,0 V4" />
                            </pattern>
                        </defs>
                        <rect className="story__placeholder-bg" width="120" height="150" />
                        <path
                            className="story__placeholder-body"
                            d="M60,30 a19,21 0 1,0 0.1,0 Z M22,150 C22,112 38,96 60,96 C82,96 98,112 98,150 Z"
                            fill={`url(#story-hatch-${index})`}
                        />
                        <path
                            className="story__placeholder-line"
                            d="M60,30 a19,21 0 1,0 0.1,0 Z M22,150 C22,112 38,96 60,96 C82,96 98,112 98,150"
                        />
                    </svg>
                )}
            </div>
            <figcaption>{founder.name}</figcaption>
        </figure>
    );
}
