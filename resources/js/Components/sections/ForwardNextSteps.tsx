import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { gsap, ScrollSmoother } from '../../lib/gsap';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

// Next steps in the Forward notes: pick your path, then one clear action for
// each offer. Every offer link pre-fills the contact form (?offer=id) and tags
// the enquiry as coming from Forward.

const AUDIT_INCLUDES = [
    'We understand how your processes run today',
    'We find the gaps and inefficiencies',
    'We show where automation saves time',
    'You leave with recommendations for the AI that fits',
];

const AUTOMATION_SCOPE = [
    'Team and workflow management',
    'CRM and lead management',
    'Automated follow-ups',
    'AI voice agents and calling',
    'WhatsApp, email and other integrations',
];

const PROOF = [
    { value: '30+', label: 'clients' },
    { value: 'Up to ₹60 lakh', label: 'saved for clients every month' },
    { value: '2,160 hours', label: 'saved every month' },
];

type Path = 'diy' | 'done';

function jumpTo(event: MouseEvent<HTMLAnchorElement>) {
    const smoother = ScrollSmoother.get();
    const href = event.currentTarget.getAttribute('href');

    if (!smoother || !href) {
        return;
    }

    event.preventDefault();
    smoother.scrollTo(href, true, 'top 24px');
}

/** Two ways, one direction: a switch between doing it yourself and having it done. */
export function PathChooser() {
    const [path, setPath] = useState<Path>('done');
    const panelRef = useRef<HTMLDivElement>(null);
    const reduced = usePrefersReducedMotion();

    useEffect(() => {
        if (reduced || !panelRef.current) {
            return;
        }

        const tween = gsap.fromTo(
            panelRef.current.querySelectorAll('.path__panel > *'),
            { autoAlpha: 0, y: 12 },
            { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.06, ease: 'power2.out', clearProps: 'transform' },
        );

        return () => {
            tween.kill();
        };
    }, [path, reduced]);

    return (
        <div className={`path path--${path}`}>
            <div className="path__switch" role="tablist" aria-label="Choose your path">
                <button type="button" role="tab" aria-selected={path === 'diy'} onClick={() => setPath('diy')}>
                    Do it yourself
                </button>
                <button type="button" role="tab" aria-selected={path === 'done'} onClick={() => setPath('done')}>
                    Done for you
                </button>
                <span className="path__knob" aria-hidden="true" />
            </div>

            <div ref={panelRef}>
                {path === 'diy' ? (
                    <div className="path__panel" role="tabpanel">
                        <p className="path__lead">Get the tools. Learn the technology. Build your own AI-powered workflows.</p>
                        <ol className="path__steps">
                            <li>
                                <b>Pick one tool</b> for the step you’re on.{' '}
                                <a href="#notes-toolkit" onClick={jumpTo}>
                                    Open the toolkit
                                </a>
                            </li>
                            <li>
                                <b>Copy a prompt</b> and run it in Thinking mode.{' '}
                                <a href="#notes-focus" onClick={jumpTo}>
                                    See the prompts
                                </a>
                            </li>
                            <li>
                                <b>Start a NotebookLM notebook</b> with your five first documents.{' '}
                                <a href="#notes-organise" onClick={jumpTo}>
                                    How to
                                </a>
                            </li>
                        </ol>
                        <p className="path__aside">
                            Stuck, or short on time? The free audit is still yours.{' '}
                            <Link href="/book?topic=audit&from=forward-notes">Book it →</Link>
                        </p>
                    </div>
                ) : (
                    <div className="path__panel" role="tabpanel">
                        <p className="path__lead">Expert guidance, customised automation and implementation support from FlipSwitch.</p>
                        <ol className="path__steps path__steps--done">
                            <li>
                                <b>Book the free audit.</b> 45 minutes with us.
                            </li>
                            <li>
                                <b>We map your business.</b> Processes, gaps, and where automation saves time.
                            </li>
                            <li>
                                <b>You get recommendations</b> for the AI solutions that fit.
                            </li>
                            <li>
                                <b>We build your first automation</b> at 20% off.
                            </li>
                        </ol>
                        <Link href="/book?topic=audit&from=forward-notes" className="offer__cta">
                            Book my free audit <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}

/** The three offers: the audit leads; each has its own action. */
export function OfferStack() {
    return (
        <div className="offers">
            <article className="offer offer--lead">
                <div className="offer__top">
                    <p className="offer__tag">
                        <span className="notes__switch" aria-hidden="true" />
                        Start here
                    </p>
                    <p className="offer__note">For Forward attendees · limited time</p>
                </div>
                <h3 className="offer__name">Free AI business audit</h3>
                <p className="offer__price">
                    <strong>₹0</strong>
                    <s>₹2,500</s>
                    <span>45-minute session</span>
                </p>
                <ul className="offer__list">
                    {AUDIT_INCLUDES.map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>
                <Link href="/book?topic=audit&from=forward-notes" className="offer__cta">
                    Book my free audit <span aria-hidden="true">→</span>
                </Link>
                <p className="offer__fine">Free, and you keep the recommendations whatever you decide.</p>
            </article>

            <article className="offer">
                <p className="offer__tag offer__tag--quiet">Then</p>
                <h3 className="offer__name">Your first automation</h3>
                <p className="offer__price">
                    <strong>20% off</strong>
                    <span>your first project with FlipSwitch</span>
                </p>
                <ul className="offer__chips">
                    {AUTOMATION_SCOPE.map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>
                <Link href="/contact?offer=automation" className="offer__cta offer__cta--ghost">
                    Claim 20% off <span aria-hidden="true">→</span>
                </Link>
            </article>

            <article className="offer">
                <p className="offer__tag offer__tag--quiet">For networking</p>
                <h3 className="offer__name">CardGlance</h3>
                <p className="offer__price">
                    <strong>50 free scans</strong>
                </p>
                <p className="offer__text">
                    Scan up to 50 business cards, digitise the contacts you collect and make networking follow-ups easier.
                </p>
                <Link href="/contact?offer=cardglance" className="offer__cta offer__cta--ghost">
                    Get 50 free scans <span aria-hidden="true">→</span>
                </Link>
            </article>

            <div className="offers__proof" aria-label="Results for our clients">
                {PROOF.map((item) => (
                    <p key={item.value}>
                        <strong>{item.value}</strong>
                        {item.label}
                    </p>
                ))}
            </div>
        </div>
    );
}
