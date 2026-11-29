import { Link } from '@inertiajs/react';
import { useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { gsap, ScrollSmoother, ScrollTrigger } from '../../lib/gsap';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { OfferStack, PathChooser } from './ForwardNextSteps';
import { ToolCard, ToolLink, ToolShelf } from './ForwardTools';
import { AgentRun, AskBoth, FlowDock, InputLens, LoopFlip, PromptBuilder, RagPlayer } from './ForwardNotesDemos';

// The take-home notes from FlipSwitch Forward, Session 01: the F.L.O.W.
// framework, the four secrets, the tools and the prompts from the room.
// Shown in the Resources tab of /forward.

const CONTENTS = [
    { href: '#notes-idea', label: 'The big idea' },
    { href: '#notes-flow', label: 'F.L.O.W.' },
    { href: '#notes-focus', label: 'Focus' },
    { href: '#notes-learn', label: 'Learn' },
    { href: '#notes-organise', label: 'Organise' },
    { href: '#notes-work', label: 'Work' },
    { href: '#notes-toolkit', label: 'Toolkit' },
    { href: '#notes-next', label: 'Next steps' },
];

const STATS = [
    { value: '30+', label: 'clients across businesses' },
    { value: 'Up to ₹60 lakh', label: 'in costs saved for clients, every month' },
    { value: '2,160 hours', label: 'saved every month, so teams can focus on growth' },
];

const FLOW = [
    { letter: 'F', name: 'Focus', href: '#notes-focus', mode: 'Think, with reasoning AI.', text: 'Point AI at your hardest problems.' },
    { letter: 'L', name: 'Learn', href: '#notes-learn', mode: 'See, with multimodal AI.', text: 'Let AI learn from images, audio, video and text.' },
    { letter: 'O', name: 'Organise', href: '#notes-organise', mode: 'Remember, with RAG.', text: 'Organise business knowledge so AI can retrieve it when needed.' },
    { letter: 'W', name: 'Work', href: '#notes-work', mode: 'Act, with agentic AI.', text: 'Let AI execute tasks and workflows.' },
];

const REASONING_HABITS = [
    { does: 'spots what’s missing', says: 'You haven’t told me your margin.' },
    { does: 'asks the right questions', says: 'Who is this for: shops or offices?' },
    { does: 'challenges your assumptions', says: 'Are discounts really what drives sales?' },
    { does: 'explores other paths', says: 'Here are three ways to do this.' },
];

const FOCUS_PROMPTS = [
    { use: 'Decisions', prompt: 'Should I hire 2 salespeople or spend ₹3 lakh on ads? Show the trade-offs.' },
    { use: 'Research', prompt: 'Compare these 3 suppliers on price, credit terms and delivery record.' },
    { use: 'Analysis', prompt: 'Here are 12 months of sales. Why did margins drop in Q3?' },
    { use: 'Problem-solving', prompt: 'Returns doubled this month. List the likely causes and how to test each.' },
];

const NOTEBOOKLM_STEPS: ReactNode[] = [
    <>
        Open <a href="https://notebooklm.google.com" target="_blank" rel="noreferrer">notebooklm.google.com</a> and create
        a notebook.
    </>,
    'Add your sources: PDFs, Google Docs, website links, YouTube videos and audio.',
    'Ask questions. Every answer cites the exact source it came from.',
    'Share the knowledge as an audio overview, mind map or briefing doc.',
];

const FIRST_DOCUMENTS = ['Company profile', 'Product catalogue', 'Pricing document', 'FAQs', 'Sales SOP'];

const AGENT_NEEDS = [
    { name: 'Brain', text: 'Understands the task and makes decisions.' },
    { name: 'Knowledge', text: 'Accesses company information and context.' },
    { name: 'Tools', text: 'Connects to the apps where work happens.' },
    { name: 'Permissions', text: 'Knows what it can do alone and what needs approval.' },
];

const PROPOSAL_STEPS = [
    'Understands what the customer wants changed.',
    'Retrieves the original proposal and company pricing.',
    'Checks the relevant SOP.',
    'Prepares the revised proposal.',
    'Requests human approval.',
    'Sends the approved proposal.',
    'Updates the CRM and schedules a follow-up.',
];

// The step in a workflow where a person signs off.
const APPROVAL_STEP = 4;

const WORKFLOW = ['Goal', 'Trigger', 'Think', 'Retrieve', 'Act', 'Approve', 'Report'];

function scrollToSection(event: MouseEvent<HTMLAnchorElement>) {
    const smoother = ScrollSmoother.get();
    const href = event.currentTarget.getAttribute('href');

    if (!smoother || !href) {
        return;
    }

    event.preventDefault();
    smoother.scrollTo(href, true, 'top 24px');
}

function useNotesMotion() {
    const prefersReducedMotion = usePrefersReducedMotion();

    useEffect(() => {
        const root = document.querySelector('.notes');

        if (!root || prefersReducedMotion) {
            return;
        }

        const ctx = gsap.context(() => {
            gsap.from('.notes__hero-copy > *', { autoAlpha: 0, y: 24, duration: 0.8, stagger: 0.08, ease: 'power3.out', delay: 0.15 });

            gsap.utils.toArray<HTMLElement>('.notes__section').forEach((section) => {
                gsap.from(section.querySelectorAll(':scope > *'), {
                    autoAlpha: 0,
                    y: 28,
                    duration: 0.8,
                    stagger: 0.06,
                    ease: 'power3.out',
                    scrollTrigger: { trigger: section, start: 'top 85%' },
                });
            });

            // Goal → … → Report: a current runs the chain, lingering on the
            // two steps that are yours.
            const chips = gsap.utils.toArray<HTMLElement>('.notes__pipeline li');

            if (chips.length) {
                const run = gsap.timeline({ repeat: -1, repeatDelay: 1, paused: true });

                chips.forEach((chip) => {
                    const yours = chip.classList.contains('is-you');

                    run.to(chip, { boxShadow: '0 0 0 3px rgba(19, 86, 201, 0.25), 0 0 18px rgba(19, 86, 201, 0.55)', duration: 0.25 })
                        .to(chip, { boxShadow: '0 0 0 0 rgba(19, 86, 201, 0)', duration: 0.35 }, yours ? '+=0.6' : '+=0.1');
                });

                ScrollTrigger.create({
                    trigger: '.notes__pipeline',
                    start: 'top 85%',
                    end: 'bottom 15%',
                    onToggle: (self) => (self.isActive ? run.play() : run.pause()),
                });
            }
        }, root);

        return () => ctx.revert();
    }, [prefersReducedMotion]);
}

// The four switches of F.L.O.W. on one circuit. They flip on in order once
// the notes open; a pulse then runs the loop.
function FlowCircuit() {
    const [lit, setLit] = useState(0);
    const prefersReducedMotion = usePrefersReducedMotion();

    useEffect(() => {
        if (prefersReducedMotion) {
            setLit(FLOW.length);

            return;
        }

        const timers = FLOW.map((_, index) => window.setTimeout(() => setLit(index + 1), 700 + index * 420));

        return () => timers.forEach((timer) => window.clearTimeout(timer));
    }, [prefersReducedMotion]);

    const positions = [
        { x: 220, y: 70, labelY: 56 },
        { x: 370, y: 220, labelY: 56 },
        { x: 220, y: 370, labelY: -40 },
        { x: 70, y: 220, labelY: 56 },
    ];
    const loop = 'M220 70 A150 150 0 0 1 370 220 A150 150 0 0 1 220 370 A150 150 0 0 1 70 220 A150 150 0 0 1 220 70';

    return (
        <svg className={`notes__flow-svg${lit === FLOW.length ? ' is-powered' : ''}`} viewBox="0 0 440 440" aria-hidden="true">
            <circle className="notes__flow-ring" cx="220" cy="220" r="150" />
            <path className="notes__flow-current" d={loop} pathLength={1} />
            {FLOW.map((step, index) => {
                const p = positions[index];
                const on = index < lit;

                return (
                    <g key={step.letter} className={`notes__flow-switch${on ? ' is-on' : ''}`} transform={`translate(${p.x} ${p.y})`}>
                        <rect className="notes__flow-track" x="-56" y="-25" width="112" height="50" rx="25" />
                        <circle className="notes__flow-knob" cx="-31" cy="0" r="18" />
                        <text className="notes__flow-letter" x="18" y="9">
                            {step.letter}
                        </text>
                        <text className="notes__flow-name" y={p.labelY}>
                            {step.name}
                        </text>
                    </g>
                );
            })}
            <text className="notes__flow-title" x="220" y="216">
                F.L.O.W.
            </text>
            <text className="notes__flow-sub" x="220" y="244">
                use AI → run on AI
            </text>
            {lit === FLOW.length && !prefersReducedMotion ? (
                <circle className="notes__flow-pulse" r="5">
                    <animateMotion dur="8s" repeatCount="indefinite" path={loop} />
                </circle>
            ) : null}
        </svg>
    );
}

// A section opens with a readable label: the four secrets carry their F.L.O.W.
// letter and the kind of AI they use; the rest carry a small lit switch.
function NotesHead({
    tag,
    title,
    lead,
    letter,
    kind,
}: {
    tag: string;
    title: ReactNode;
    lead?: ReactNode;
    letter?: string;
    kind?: string;
}) {
    return (
        <header className="notes__head">
            <div className="notes__eyebrow">
                {letter ? (
                    <span className="notes__eyebrow-letter" aria-hidden="true">
                        {letter}
                    </span>
                ) : (
                    <span className="notes__switch" aria-hidden="true" />
                )}
                <span className="notes__eyebrow-text">{tag}</span>
                {kind ? <span className="notes__eyebrow-kind">{kind}</span> : null}
            </div>
            <h2 className="notes__heading">{title}</h2>
            {lead ? <p className="notes__lead">{lead}</p> : null}
        </header>
    );
}

function Beliefs({ breaks, builds }: { breaks: string; builds: string }) {
    return (
        <div className="notes__beliefs">
            <div className="notes__belief notes__belief--old">
                <p className="notes__label">The belief to break</p>
                <p>{breaks}</p>
            </div>
            <div className="notes__belief notes__belief--new">
                <p className="notes__label">The belief to build</p>
                <p>{builds}</p>
            </div>
        </div>
    );
}

function PromptBox({ label, text }: { label?: string; text: string }) {
    const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

    useEffect(() => {
        if (state === 'idle') {
            return;
        }

        const timer = window.setTimeout(() => setState('idle'), 1800);

        return () => window.clearTimeout(timer);
    }, [state]);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setState('copied');
        } catch {
            setState('failed');
        }
    };

    return (
        <figure className="notes__prompt">
            {label ? <figcaption className="notes__prompt-label">{label}</figcaption> : null}
            <pre>{text}</pre>
            <button type="button" className={`notes__copy${state === 'copied' ? ' is-copied' : ''}`} onClick={copy}>
                <span className="notes__copy-dot" aria-hidden="true" />
                {state === 'copied' ? 'Copied' : state === 'failed' ? 'Select & copy' : 'Copy'}
            </button>
        </figure>
    );
}

function Steps({ items, gate }: { items: ReactNode[]; gate?: number }) {
    return (
        <ol className="notes__steps">
            {items.map((item, index) => (
                <li key={index} className={index === gate ? 'is-gate' : undefined}>
                    <span className="notes__step-index">{String(index + 1).padStart(2, '0')}</span>
                    <span>{item}</span>
                </li>
            ))}
        </ol>
    );
}

export function ForwardNotes() {
    useNotesMotion();

    return (
        <article className="notes">
            <FlowDock />
            <header className="notes__hero">
                <div className="notes__hero-copy">
                    <p className="notes__kicker">FlipSwitch Forward · Session 01 · Workshop notes</p>
                    <h1 className="notes__title">How to start using AI in your business, right away</h1>
                    <p className="notes__hero-lede">
                        The full notes from our AI workshop for business owners: the F.L.O.W. framework, the four
                        secrets, the tools, and the prompts you can copy today.
                    </p>
                    <ul className="notes__meta">
                        <li>28 November 2026</li>
                        <li>Fat Tiger, Ashok Vihar</li>
                        <li>By FlipSwitch</li>
                    </ul>
                </div>
                <figure
                    className="notes__flow"
                    aria-label="The F.L.O.W. framework drawn as four switches on one circuit: Focus, Learn, Organise and Work, in order clockwise"
                >
                    <FlowCircuit />
                </figure>
            </header>

            <nav className="notes__contents" aria-label="Workshop notes sections">
                {CONTENTS.map((item) => (
                    <a key={item.href} href={item.href} onClick={scrollToSection}>
                        {item.label}
                    </a>
                ))}
            </nav>

            <section id="notes-idea" className="notes__section">
                <NotesHead tag="The big idea" title="Using AI is not the same as integrating AI." />
                <div className="notes__prose">
                    <p className="notes__intro">
                        Most of us used ChatGPT this week. That doesn’t make a business “AI-integrated”. Using AI is a
                        tool you pick up. Integrating AI is a switch you flip.
                    </p>
                    <p>
                        Here is the loop most founders are stuck in: you ask AI, it responds, and you still do the work.
                        Emails, research, content, everyday tasks: every one of them goes round the same loop. We learned
                        this the hard way. If you are a busy founder, you are not a good founder.
                    </p>
                </div>
                <LoopFlip />
                <blockquote className="notes__pull">Make AI work for your business, instead of constantly working with AI.</blockquote>
                <div className="notes__prose">
                    <h3>What true automation means</h3>
                    <p>
                        True automation means AI can <strong>perform tasks</strong> without us having to guide it at every
                        step. That is what we build at FlipSwitch.
                    </p>
                </div>
                <div className="notes__stats">
                    {STATS.map((stat) => (
                        <div key={stat.value} className="notes__stat">
                            <span className="notes__stat-value">{stat.value}</span>
                            <span className="notes__stat-label">{stat.label}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section id="notes-flow" className="notes__section">
                <NotesHead
                    tag="The framework"
                    title="F.L.O.W.: four steps from using AI to running on AI"
                    lead="Every business we work with moves through the same four steps. Each one is a secret we unpacked in the session."
                />
                <div className="notes__flow-cards">
                    {FLOW.map((step, index) => (
                        <a key={step.letter} href={step.href} onClick={scrollToSection} className="notes__flow-card">
                            <span className="notes__flow-card-top">
                                <span className="notes__switch" aria-hidden="true" />
                                <span className="notes__step-index">Secret {String(index + 1).padStart(2, '0')}</span>
                            </span>
                            <span className="notes__flow-card-letter">{step.letter}</span>
                            <span className="notes__flow-card-name">{step.name}</span>
                            <span className="notes__flow-card-text">
                                <strong>{step.mode}</strong> {step.text}
                            </span>
                        </a>
                    ))}
                </div>
            </section>

            <section id="notes-focus" className="notes__section">
                <NotesHead
                    tag="Secret 01 · Focus" letter="F" kind="Reasoning AI"
                    title="How to make AI think through your toughest decisions"
                    lead="From using AI for answers to using AI for thinking."
                />
                <Beliefs
                    breaks="“I already know AI. I use ChatGPT for writing, searching and basic tasks.”"
                    builds="AI can do much more than generate answers. It can help me analyse, reason through complex problems and make better-informed decisions."
                />
                <div className="notes__prose">
                    <h3>Old AI was Chatur. New AI is Rancho.</h3>
                    <p>
                        Older AI answered first and never thought. Reasoning models think before they answer. Ask both
                        the same question and watch the difference.
                    </p>
                </div>
                <AskBoth />
                <div className="notes__prose">
                    <h3>The skill underneath: writing good prompts</h3>
                    <p>
                        A vague prompt gets a vague answer. Give AI four things: <strong>context</strong> (who you are and
                        what’s going on), an <strong>objective</strong> (what a win looks like), <strong>constraints</strong>{' '}
                        (budget, time, rules) and <strong>examples</strong> (what good looks like). Then say what output
                        you want.
                    </p>
                </div>
                <PromptBuilder renderPrompt={(text) => <PromptBox label="Your prompt" text={text} />} />
                <div className="notes__prose">
                    <h3>The epiphany: stop perfecting the prompt</h3>
                    <p>
                        We spent hours building prompt libraries and templates. Then it clicked: with a reasoning model you
                        don’t need the perfect question. Hand it the problem and let it think with you. A good reasoning
                        model:
                    </p>
                </div>
                <ul className="notes__habits">
                    {REASONING_HABITS.map((habit) => (
                        <li key={habit.does}>
                            <span>{habit.does}</span>
                            <q>{habit.says}</q>
                        </li>
                    ))}
                </ul>
                <div className="notes__prose">
                    <p>
                        The result for our clients: hours saved, no hunting for templates, sharper problem-solving, more
                        confidence, and AI moving from simple tasks to strategy.
                    </p>
                    <h3>Use cases: prompts you can copy</h3>
                    <p>
                        Switch on <strong>Thinking</strong> or <strong>Reasoning</strong> mode in{' '}
                        <ToolLink id="chatgpt" />, <ToolLink id="gemini" /> or <ToolLink id="claude" /> for anything with
                        money or risk attached.
                    </p>
                </div>
                <div className="notes__prompts">
                    {FOCUS_PROMPTS.map((item) => (
                        <PromptBox key={item.use} label={item.use} text={item.prompt} />
                    ))}
                </div>
            </section>

            <section id="notes-learn" className="notes__section">
                <NotesHead
                    tag="Secret 02 · Learn" letter="L" kind="Multimodal AI"
                    title="How to make AI learn your business without writing a single report"
                />
                <Beliefs
                    breaks="“For AI to help me, I have to type everything out and feed it the information myself.”"
                    builds="My business already creates calls, voice notes, photos and documents every day. AI can learn from all of it and tell me what to act on."
                />
                <div className="notes__prose">
                    <p>
                        Until recently, AI was blind and deaf: it couldn’t see your photos or hear your voice notes. Now AI
                        models can see, listen and speak. Meanwhile your business talks all day: customer calls, meetings,
                        WhatsApp voice notes, videos, photographs and documents. Most of it is never written down, and most
                        of it is forgotten by evening.
                    </p>
                </div>
                <blockquote className="notes__pull">
                    Your business is generating valuable information every day. The opportunity is to make AI learn from
                    it, instead of relying on you to capture and document everything.
                </blockquote>
                <div className="notes__prose">
                    <h3>Use cases: give it anything, get back what matters</h3>
                </div>
                <InputLens />
                <div className="notes__prose">
                    <h3>Three tools to start with</h3>
                </div>
                <div className="tool-row">
                    <ToolCard id="fireflies" compact />
                    <ToolCard id="gemini" compact />
                    <ToolCard id="sarvam" compact />
                </div>
            </section>

            <section id="notes-organise" className="notes__section">
                <NotesHead
                    tag="Secret 03 · Organise" letter="O" kind="RAG"
                    title="Give AI access to the collective knowledge of your business"
                    lead="Your business knows more than it can access."
                />
                <div className="notes__prose">
                    <p>
                        Product knowledge is scattered across documents. Policies live in PDFs nobody opens. SOPs are buried
                        in folders. Client quotations are lost in emails and WhatsApp chats. Important information exists
                        only in employees’ heads, so teams ask the same questions again and again.
                    </p>
                </div>
                <blockquote className="notes__pull">
                    What if everyone in your business could access its collective knowledge, simply by asking a question?
                </blockquote>
                <div className="notes__prose">
                    <h3>The analogy</h3>
                    <p>
                        Imagine hiring an employee who has read every company document: your products and services, pricing
                        and policies, processes and SOPs, FAQs and customer history. Ask them anything and they find the
                        right information in seconds. That is what <strong>RAG (Retrieval-Augmented Generation)</strong>{' '}
                        gives AI.
                    </p>
                    <h3>How it works</h3>
                </div>
                <RagPlayer />
                <div className="notes__compare">
                    <div className="notes__card">
                        <p className="notes__label">Model training</p>
                        <p>
                            Changes the model’s learned parameters: slow, costly, and redone every time you want it to know
                            something new.
                        </p>
                    </div>
                    <div className="notes__card notes__card--lit">
                        <p className="notes__label">RAG</p>
                        <p>
                            Leaves the model untouched and looks up your knowledge base at the moment a question is asked.
                            Update a document, and the next answer uses it. No retraining.
                        </p>
                    </div>
                </div>
                <div className="notes__prose">
                    <h3>Try it today: NotebookLM</h3>
                </div>
                <div className="tool-feature">
                    <ToolCard id="notebooklm" compact />
                    <Steps items={NOTEBOOKLM_STEPS} />
                </div>
                <div className="notes__prose">
                    <p className="notes__small">Good first documents:</p>
                </div>
                <ul className="notes__chips">
                    {FIRST_DOCUMENTS.map((doc) => (
                        <li key={doc}>{doc}</li>
                    ))}
                </ul>
                <p className="notes__hand">You don’t have to explain your business to AI from scratch every time.</p>
            </section>

            <section id="notes-work" className="notes__section">
                <NotesHead
                    tag="Secret 04 · Work" letter="W" kind="Agentic AI"
                    title="AI that doesn’t just tell you what to do. It gets it done."
                    lead="AI now knows your business. But knowing what to do and actually doing it are two different things. Someone still has to take action."
                />
                <div className="notes__prose">
                    <h3>A client story</h3>
                    <p>
                        One client had everything AI needed: well-documented SOPs, company documents in one place, the whole
                        team on Claude and other AI tools, and standard processes for proposals, quotations and follow-ups.
                        Yet every revised proposal, every quotation, every follow-up and every CRM update still needed a
                        person. AI was helping people work, but people were still doing all the work.
                    </p>
                </div>
                <blockquote className="notes__pull">The real bottleneck wasn’t intelligence. It was execution.</blockquote>
                <div className="notes__prose">
                    <p>
                        So we changed how AI worked. Instead of asking employees to use AI for every task, we connected AI to
                        the tools they already used. Now AI understands an incoming enquiry, retrieves the right company
                        information, prepares a customised proposal, generates a quotation, updates the CRM and schedules the
                        follow-up, with human approval at the important decision points.
                    </p>
                </div>
                <div className="notes__compare">
                    <div className="notes__card">
                        <p className="notes__label">Traditional AI</p>
                        <p className="notes__chain">
                            <span>You ask</span>
                            <span>AI answers</span>
                            <span className="is-you">You do the work</span>
                        </p>
                    </div>
                    <div className="notes__card notes__card--lit">
                        <p className="notes__label">Agentic AI</p>
                        <p className="notes__chain">
                            <span className="is-you">You define the goal</span>
                            <span>AI plans</span>
                            <span>AI uses tools</span>
                            <span>AI executes</span>
                            <span>AI reports the outcome</span>
                        </p>
                    </div>
                </div>
                <div className="notes__prose">
                    <h3>What an AI agent needs</h3>
                </div>
                <div className="notes__cards notes__cards--four">
                    {AGENT_NEEDS.map((need) => (
                        <div key={need.name} className="notes__card">
                            <p className="notes__card-title">{need.name}</p>
                            <p>{need.text}</p>
                        </div>
                    ))}
                </div>
                <div className="notes__prose">
                    <h3>One goal, many steps: a revised proposal</h3>
                </div>
                <AgentRun steps={PROPOSAL_STEPS} gate={APPROVAL_STEP} />
                <div className="notes__prose">
                    <h3>How AI talks to your software: APIs and MCP</h3>
                    <p>
                        Your business runs on Gmail, a CRM, Google Drive, accounting software and a calendar. An agent has to
                        read from and write to all of them. An <strong>API</strong> is a door an app opens so other software
                        can read or update its data. <strong>MCP (Model Context Protocol)</strong> is an open standard that
                        lets AI assistants plug into many tools in one consistent way, like a universal adapter.
                    </p>
                    <h3>The orchestrator: Make</h3>
                    <p>
                        <ToolLink id="make" /> is a no-code tool that connects your apps and runs each step in order. AI is the brain, Make is
                        the hands, and you hold the key: nothing goes out without your approval. Every agentic workflow
                        follows the same pattern:
                    </p>
                </div>
                <ol className="notes__pipeline" aria-label="The agentic workflow pattern">
                    {WORKFLOW.map((step) => (
                        <li key={step} className={step === 'Approve' || step === 'Goal' ? 'is-you' : undefined}>
                            {step}
                        </li>
                    ))}
                </ol>
                <p className="notes__hand">You set the goal and approve. AI does everything in between.</p>
            </section>

            <section id="notes-toolkit" className="notes__toolkit-band">
                <div className="notes__toolkit-inner">
                    <p className="notes__toolkit-kicker">
                        <span className="notes__switch" aria-hidden="true" />
                        Your AI toolkit
                    </p>
                    <h2 className="notes__toolkit-title">Every tool from the session, one click away</h2>
                    <p className="notes__toolkit-lead">
                        You don’t need all of them. Pick the ones that solve your problem, and start. Filter by the
                        F.L.O.W. step you’re on.
                    </p>
                    <ToolShelf />
                </div>
            </section>

            <section id="notes-next" className="notes__section">
                <NotesHead
                    tag="Next steps"
                    title="Knowledge is just the beginning. Implementation makes the difference."
                    lead="Two ways. One direction: forward."
                />
                <PathChooser />
                <OfferStack />
            </section>

            <footer className="notes__close">
                <h2 className="notes__close-title">Flip the switch to what’s next.</h2>
                <p className="notes__close-copy">One 45-minute conversation about your business. Free.</p>
                <div className="notes__close-actions">
                    <Link href="/book?topic=audit&from=forward-notes" className="offer__cta">
                        Book my free audit <span aria-hidden="true">→</span>
                    </Link>
                    <a href="tel:+919999250385" className="offer__cta offer__cta--ghost-dark">
                        Or call +91 99992 50385
                    </a>
                </div>
                <dl className="notes__contact">
                    <div>
                        <dt>Website</dt>
                        <dd>
                            <a href="https://flipswitch.in">flipswitch.in</a>
                        </dd>
                    </div>
                    <div>
                        <dt>Email</dt>
                        <dd>
                            <a href="mailto:hello@flipswitch.in">hello@flipswitch.in</a>
                        </dd>
                    </div>
                    <div>
                        <dt>Phone</dt>
                        <dd>
                            <a href="tel:+919999250385">+91 99992 50385</a>
                            <br />
                            <a href="tel:+919013783144">+91 90137 83144</a>
                        </dd>
                    </div>
                    <div>
                        <dt>Social</dt>
                        <dd>
                            Instagram: flipswitch.in
                            <br />
                            LinkedIn: flipswitch
                        </dd>
                    </div>
                </dl>
            </footer>

            <aside className="notes__more">
                <p className="notes__label">Further reading</p>
                <Link href="/ai-automation">How a company works better when routine work runs itself →</Link>
            </aside>
        </article>
    );
}
