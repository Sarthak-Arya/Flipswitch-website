import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { gsap, ScrollSmoother, ScrollTrigger } from '../../lib/gsap';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

// The interactive pieces of the Forward workshop notes. Each one shows a single
// idea from the session working, rather than describing it.

function useInView<T extends HTMLElement>() {
    const ref = useRef<T>(null);
    const [seen, setSeen] = useState(false);

    useEffect(() => {
        const el = ref.current;

        if (!el) {
            return;
        }

        const trigger = ScrollTrigger.create({
            trigger: el,
            start: 'top 75%',
            once: true,
            onEnter: () => setSeen(true),
        });

        return () => trigger.kill();
    }, []);

    return [ref, seen] as const;
}

function DemoSwitch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
    return (
        <button type="button" role="switch" aria-checked={on} aria-label={label} className="demo__switch" onClick={onToggle}>
            <span />
        </button>
    );
}

/* ─── The big idea: using AI vs integrating AI ─── */

const USING = ['You ask', 'AI responds', 'You still do the work'];
const INTEGRATING = ['You set the goal', 'AI does the work', 'You approve'];
const LOOP_TASKS = ['Emails', 'Research', 'Content', 'Everyday tasks'];

export function LoopFlip() {
    const [integrated, setIntegrated] = useState(false);
    const [active, setActive] = useState(-1);
    const [task, setTask] = useState(0);
    const [rounds, setRounds] = useState(0);
    const [ref, seen] = useInView<HTMLDivElement>();
    const reduced = usePrefersReducedMotion();
    const nodes = integrated ? INTEGRATING : USING;

    // Walk the current round by round: stuck, it goes back to "You ask" with
    // the next task; switched on, it runs once and rests on "You approve".
    useEffect(() => {
        if (!seen) {
            return;
        }

        if (reduced) {
            setActive(nodes.length - 1);

            return;
        }

        let step = 0;
        setActive(0);

        const tick = () => {
            step += 1;

            if (step < nodes.length) {
                setActive(step);
            } else if (!integrated) {
                step = 0;
                setActive(0);
                setTask((t) => (t + 1) % LOOP_TASKS.length);
                setRounds((r) => r + 1);
            } else {
                return;
            }

            call = gsap.delayedCall(0.9, tick);
        };
        let call = gsap.delayedCall(0.9, tick);

        return () => {
            call.kill();
        };
    }, [integrated, seen, reduced, nodes.length]);

    useEffect(() => {
        if (reduced || !ref.current) {
            return;
        }

        gsap.fromTo(
            ref.current.querySelectorAll('.loop__node'),
            { autoAlpha: 0, y: 14 },
            { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out' },
        );
    }, [integrated, reduced, ref]);

    const flip = () => {
        setIntegrated((v) => !v);
        setRounds(0);
    };

    return (
        <div ref={ref} className={`demo loop${integrated ? ' is-on' : ''}`}>
            <div className="demo__bar">
                <span className={`demo__state${integrated ? '' : ' is-current'}`}>Using AI</span>
                <DemoSwitch on={integrated} onToggle={flip} label="Integrate AI" />
                <span className={`demo__state${integrated ? ' is-current' : ''}`}>Integrating AI</span>
            </div>

            <ol className="loop__track">
                {nodes.map((node, index) => (
                    <li key={`${integrated}-${node}`} className={`loop__node${index === active ? ' is-active' : ''}${index < active ? ' is-done' : ''}`}>
                        <span className="loop__index">{String(index + 1).padStart(2, '0')}</span>
                        {node}
                        {!integrated && index === 0 ? <span className="loop__task">{LOOP_TASKS[task]}</span> : null}
                    </li>
                ))}
            </ol>

            <p className="loop__status" aria-live="polite">
                {integrated ? (
                    <>
                        <strong>Switched on.</strong> AI performs the task; you only step in to approve.
                    </>
                ) : (
                    <>
                        <strong>Stuck in the loop.</strong> Round {rounds + 1}, and you are still doing the work.
                    </>
                )}
            </p>
        </div>
    );
}

/* ─── Focus: old AI vs reasoning AI ─── */

const THINKING = ['Checking your margins', 'Comparing locations', 'Testing the worst case'];

export function AskBoth() {
    const [run, setRun] = useState(0);
    const [oldAnswered, setOldAnswered] = useState(false);
    const [thought, setThought] = useState(0);
    const [answered, setAnswered] = useState(false);
    const reduced = usePrefersReducedMotion();

    useEffect(() => {
        if (run === 0) {
            return;
        }

        setOldAnswered(false);
        setThought(0);
        setAnswered(false);

        const pace = reduced ? 0 : 1;
        const tl = gsap.timeline();

        tl.call(() => setOldAnswered(true), [], 0.4 * pace);
        THINKING.forEach((_, index) => tl.call(() => setThought(index + 1), [], (0.9 + index * 0.9) * pace));
        tl.call(() => setAnswered(true), [], (0.9 + THINKING.length * 0.9) * pace);

        return () => {
            tl.kill();
        };
    }, [run, reduced]);

    return (
        <div className="demo ask">
            <div className="ask__q">
                <span>Should I open a second store?</span>
                <button type="button" className="demo__btn" onClick={() => setRun((n) => n + 1)}>
                    {run === 0 ? 'Ask both' : 'Ask again'}
                </button>
            </div>

            <div className="ask__cols">
                <div className="ask__ai ask__ai--old">
                    <p className="notes__label">Old AI · Chatur</p>
                    <p className="ask__meta">{run === 0 ? 'Waiting' : oldAnswered ? 'Answered in half a second' : 'Answering…'}</p>
                    <p className={`ask__answer${oldAnswered ? ' is-in' : ''}`}>“Yes! Go for it.”</p>
                </div>

                <div className="ask__ai ask__ai--new">
                    <p className="notes__label">Reasoning AI · Rancho</p>
                    <ul className="ask__thinking">
                        {THINKING.map((step, index) => (
                            <li key={step} className={index < thought ? 'is-done' : index === thought && run > 0 && !answered ? 'is-now' : ''}>
                                <span className="ask__tick" aria-hidden="true" />
                                {step}
                            </li>
                        ))}
                    </ul>
                    <p className={`ask__answer${answered ? ' is-in' : ''}`}>“Not yet. Fix pricing first, then expand.”</p>
                </div>
            </div>
        </div>
    );
}

/* ─── Focus: build a prompt ─── */

const INGREDIENTS = [
    { key: 'context', name: 'Context', line: 'Context: I run a sweets shop in Ashok Vihar. 2 outlets, ₹40 lakh yearly sales.' },
    { key: 'objective', name: 'Objective', line: 'Objective: Grow Diwali gifting orders from offices by 30%.' },
    { key: 'constraints', name: 'Constraints', line: 'Constraints: Budget ₹50,000. 3 weeks. No discounts above 10%.' },
    { key: 'examples', name: 'Examples', line: 'Examples: Last year, boxes with a handwritten note sold best.' },
];

const VAGUE = 'Help me sell more this Diwali.';
const OUTPUT = 'Output: A week-by-week plan, in a table.\nAsk me questions before you answer.';
const QUALITY = ['Vague', 'A little better', 'Getting there', 'Specific', 'Sharp'];

export function PromptBuilder({ renderPrompt }: { renderPrompt: (text: string) => ReactNode }) {
    const [picked, setPicked] = useState<string[]>([]);
    const boxRef = useRef<HTMLDivElement>(null);
    const reduced = usePrefersReducedMotion();
    const count = picked.length;
    const text = count === 0 ? VAGUE : [...INGREDIENTS.filter((i) => picked.includes(i.key)).map((i) => i.line), OUTPUT].join('\n');

    const toggle = (key: string) => setPicked((list) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]));

    useEffect(() => {
        if (reduced || !boxRef.current) {
            return;
        }

        gsap.fromTo(boxRef.current, { autoAlpha: 0.4, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' });
    }, [count, reduced]);

    return (
        <div className="demo build">
            <p className="demo__hint">Switch on each ingredient and watch the prompt sharpen.</p>
            <div className="build__toggles">
                {INGREDIENTS.map((item) => {
                    const on = picked.includes(item.key);

                    return (
                        <button key={item.key} type="button" aria-pressed={on} className={`build__toggle${on ? ' is-on' : ''}`} onClick={() => toggle(item.key)}>
                            <span className="demo__mini-switch" aria-hidden="true" />
                            {item.name}
                        </button>
                    );
                })}
            </div>

            <div className="build__meter" aria-live="polite">
                <span className="notes__label">Answer quality</span>
                <span className="build__bars" aria-hidden="true">
                    {INGREDIENTS.map((item, index) => (
                        <span key={item.key} className={index < count ? 'is-lit' : ''} />
                    ))}
                </span>
                <strong>{QUALITY[count]}</strong>
            </div>

            <div ref={boxRef}>{renderPrompt(text)}</div>
        </div>
    );
}

/* ─── Learn: give it anything ─── */

const INPUTS = [
    { name: 'Sales call', kind: 'audio', meta: 'Call recording · 32 min', out: ['Transcribe', 'Summarise', 'Flag customer objections'] },
    { name: 'Virtual meeting', kind: 'audio', meta: 'Zoom meeting · 45 min', out: ['Pull out decisions', 'List action items', 'Name who owns each one'] },
    { name: 'Voice note', kind: 'audio', meta: 'WhatsApp voice note · 2 min', out: ['Turn spoken updates', 'into structured tasks'] },
    { name: 'Invoice', kind: 'doc', meta: 'Photo of a bill', out: ['Extract the financial details that matter'] },
    { name: 'Product video', kind: 'video', meta: 'Phone video · 40 sec', out: ['Spot visible issues', 'Describe what it sees'] },
    { name: 'Customer conversation', kind: 'audio', meta: 'Chat and calls', out: ['Identify requirements', 'Read buying intent'] },
] as const;

export function InputLens() {
    const [index, setIndex] = useState(0);
    const stageRef = useRef<HTMLDivElement>(null);
    const reduced = usePrefersReducedMotion();
    const input = INPUTS[index];

    useEffect(() => {
        const stage = stageRef.current;

        if (!stage || reduced) {
            return;
        }

        const ctx = gsap.context(() => {
            const tl = gsap.timeline();

            tl.fromTo('.lens__input', { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'power2.out' })
                .fromTo('.lens__ai', { scale: 0.9 }, { scale: 1, duration: 0.35, ease: 'back.out(3)' }, '-=0.1')
                .fromTo('.lens__out li', { autoAlpha: 0, x: 12 }, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.12, ease: 'power2.out' }, '-=0.1');

            gsap.to('.lens__wave span', {
                scaleY: () => gsap.utils.random(0.25, 1),
                duration: 0.28,
                repeat: -1,
                repeatRefresh: true,
                yoyo: true,
                stagger: { each: 0.04, from: 'random' },
                ease: 'sine.inOut',
            });
        }, stage);

        return () => ctx.revert();
    }, [index, reduced]);

    return (
        <div className="demo lens">
            <div className="lens__picker" role="tablist" aria-label="Pick an input">
                {INPUTS.map((item, i) => (
                    <button key={item.name} type="button" role="tab" aria-selected={i === index} className={i === index ? 'is-on' : ''} onClick={() => setIndex(i)}>
                        {item.name}
                    </button>
                ))}
            </div>

            <div ref={stageRef} className="lens__stage" role="tabpanel" aria-label={input.name}>
                <div className="lens__input">
                    <p className="notes__label">{input.name}</p>
                    {input.kind === 'audio' ? (
                        <span className="lens__wave" aria-hidden="true">
                            {Array.from({ length: 22 }, (_, i) => (
                                <span key={i} />
                            ))}
                        </span>
                    ) : input.kind === 'doc' ? (
                        <span className="lens__doc" aria-hidden="true">
                            <span />
                            <span />
                            <span />
                            <span className="is-key" />
                            <span />
                        </span>
                    ) : (
                        <span className="lens__frames" aria-hidden="true">
                            <span />
                            <span className="is-key" />
                            <span />
                            <span />
                        </span>
                    )}
                    <p className="lens__meta">{input.meta}</p>
                </div>

                <span className="lens__ai" aria-hidden="true">
                    AI
                </span>

                <ul className="lens__out">
                    {input.out.map((line) => (
                        <li key={line}>{line}</li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

/* ─── Organise: how RAG answers ─── */

const DOCS = ['Company profile', 'Product catalogue', 'Pricing document', 'FAQs', 'Sales SOP'];
const RAG_STAGES = [
    'Upload your business documents.',
    'AI processes and indexes the information.',
    'Someone asks a question.',
    'AI retrieves the relevant information.',
    'AI generates an answer based on your sources.',
];
const SOURCE = 2;

export function RagPlayer() {
    const [stage, setStage] = useState(-1);
    const [ref, seen] = useInView<HTMLDivElement>();
    const reduced = usePrefersReducedMotion();
    const tlRef = useRef<gsap.core.Timeline | null>(null);

    const play = () => {
        tlRef.current?.kill();
        setStage(-1);
        const pace = reduced ? 0.01 : 1;
        const tl = gsap.timeline({ delay: 0.2 });

        RAG_STAGES.forEach((_, index) => tl.call(() => setStage(index), [], index * 1.3 * pace));
        tlRef.current = tl;
    };

    useEffect(() => {
        if (seen) {
            play();
        }

        return () => {
            tlRef.current?.kill();
        };
        // Plays once when scrolled into view; the button replays it.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [seen]);

    useEffect(() => {
        if (reduced || !ref.current) {
            return;
        }

        if (stage === 0) {
            // clearProps hands opacity and visibility back to the stage classes,
            // which dim the other documents and reveal the bubbles.
            gsap.fromTo(
                ref.current.querySelectorAll('.rag__doc'),
                { autoAlpha: 0, y: -18 },
                { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.08, ease: 'back.out(2)', clearProps: 'opacity,visibility,transform' },
            );
        }

        if (stage === 2 || stage === 4) {
            gsap.fromTo(
                ref.current.querySelector(stage === 2 ? '.rag__ask' : '.rag__reply'),
                { opacity: 0, y: 10 },
                { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', clearProps: 'opacity,transform' },
            );
        }
    }, [stage, reduced, ref]);

    return (
        <div ref={ref} className={`demo rag rag--stage-${stage}`}>
            <ol className="rag__steps">
                {RAG_STAGES.map((step, index) => (
                    <li key={step} className={index === stage ? 'is-now' : index < stage ? 'is-done' : ''}>
                        <span className="notes__step-index">{String(index + 1).padStart(2, '0')}</span>
                        {step}
                    </li>
                ))}
            </ol>

            <div className="rag__stage">
                <div className="rag__docs">
                    {DOCS.map((doc, index) => (
                        <span key={doc} className={`rag__doc${index === SOURCE ? ' is-source' : ''}`}>
                            <span className="rag__doc-lines" aria-hidden="true" />
                            {doc}
                        </span>
                    ))}
                </div>
                <p className="rag__ask">“What do we charge for a bulk order of 500 boxes?”</p>
                <p className="rag__reply">
                    The answer comes from your own pricing, with its source:
                    <span className="rag__cite">Source: Pricing document</span>
                </p>
                <button type="button" className="demo__btn rag__replay" onClick={play}>
                    Play again
                </button>
            </div>
        </div>
    );
}

/* ─── Work: run the agent ─── */

export function AgentRun({ steps, gate }: { steps: string[]; gate: number }) {
    const [done, setDone] = useState(0);
    const [running, setRunning] = useState(false);
    const reduced = usePrefersReducedMotion();
    const waiting = running && done === gate;
    const finished = done === steps.length;

    useEffect(() => {
        if (!running || waiting || finished) {
            if (finished) {
                setRunning(false);
            }

            return;
        }

        const call = gsap.delayedCall(reduced ? 0.05 : 0.8, () => setDone((d) => d + 1));

        return () => {
            call.kill();
        };
    }, [running, done, waiting, finished, reduced]);

    const start = () => {
        setDone(0);
        setRunning(true);
    };

    const approve = () => setDone(gate + 1);

    return (
        <div className={`demo agent${waiting ? ' is-waiting' : ''}`}>
            <div className="agent__bar">
                <p className="agent__goal">
                    <span className="notes__label">Goal</span>
                    Revise the proposal the customer asked about.
                </p>
                <button type="button" className="demo__btn" onClick={start} disabled={running && !finished}>
                    {done === 0 ? 'Run the agent' : finished ? 'Run again' : 'Running…'}
                </button>
            </div>

            <ol className="agent__steps">
                {steps.map((step, index) => {
                    const state = index < done ? 'is-done' : index === done && running ? 'is-now' : '';

                    return (
                        <li key={step} className={`${state}${index === gate ? ' is-gate' : ''}`}>
                            <span className="agent__dot" aria-hidden="true" />
                            <span className="agent__text">{step}</span>
                            {index === gate ? (
                                waiting ? (
                                    <button type="button" className="agent__approve" onClick={approve}>
                                        Approve
                                    </button>
                                ) : (
                                    <span className="agent__you">You approve</span>
                                )
                            ) : null}
                        </li>
                    );
                })}
            </ol>

            <p className="agent__status" aria-live="polite">
                {done === 0 && !running
                    ? 'Press run to watch one goal become seven steps.'
                    : waiting
                      ? 'The agent has stopped at the decision point. Nothing goes out without you.'
                      : finished
                        ? 'Done. The proposal is sent, the CRM is updated and the follow-up is booked.'
                        : 'The agent is working…'}
            </p>
        </div>
    );
}

/* ─── The F.L.O.W. dock: lights up as you read ─── */

const DOCK = [
    { letter: 'F', name: 'Focus', id: 'notes-focus' },
    { letter: 'L', name: 'Learn', id: 'notes-learn' },
    { letter: 'O', name: 'Organise', id: 'notes-organise' },
    { letter: 'W', name: 'Work', id: 'notes-work' },
];

export function FlowDock() {
    const [active, setActive] = useState(-1);
    const [visible, setVisible] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    useEffect(() => {
        const triggers = DOCK.map((item, index) =>
            ScrollTrigger.create({
                trigger: `#${item.id}`,
                start: 'top 55%',
                end: 'bottom 55%',
                onToggle: (self) => {
                    if (self.isActive) {
                        setActive(index);
                    } else if (self.direction < 0 && index === 0) {
                        setActive(-1);
                    }
                },
            }),
        );
        const range = ScrollTrigger.create({
            trigger: '#notes-flow',
            endTrigger: '#notes-toolkit',
            start: 'top 40%',
            end: 'bottom 60%',
            onToggle: (self) => setVisible(self.isActive),
        });

        return () => {
            triggers.forEach((t) => t.kill());
            range.kill();
        };
    }, []);

    const jump = (id: string) => {
        const smoother = ScrollSmoother.get();

        if (smoother) {
            smoother.scrollTo(`#${id}`, true, 'top 24px');
        } else {
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    if (!mounted) {
        return null;
    }

    return createPortal(
        <nav className={`flow-dock${visible ? ' is-visible' : ''}`} aria-label="F.L.O.W. progress" aria-hidden={!visible}>
            {DOCK.map((item, index) => (
                <button
                    key={item.id}
                    type="button"
                    className={`flow-dock__item${index <= active ? ' is-lit' : ''}${index === active ? ' is-current' : ''}`}
                    onClick={() => jump(item.id)}
                    tabIndex={visible ? 0 : -1}
                    aria-current={index === active ? 'step' : undefined}
                >
                    <span className="flow-dock__switch" aria-hidden="true">
                        <span />
                    </span>
                    <span className="flow-dock__letter">{item.letter}</span>
                    <span className="flow-dock__name">{item.name}</span>
                </button>
            ))}
            <a href="/book?topic=audit&from=forward-notes" className="flow-dock__cta" tabIndex={visible ? 0 : -1}>
                Free audit <span aria-hidden="true">→</span>
            </a>
        </nav>,
        document.body,
    );
}
