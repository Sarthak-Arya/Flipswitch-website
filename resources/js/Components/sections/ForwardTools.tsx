import { useEffect, useRef, useState } from 'react';
import { gsap } from '../../lib/gsap';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

// Every tool from FlipSwitch Forward, Session 01: where it fits in F.L.O.W.,
// what to try first, and a link to open it. The monogram tile stands in for a
// logo; we never redraw another company's mark.

export type FlowStep = 'Focus' | 'Learn' | 'Organise' | 'Work';

export type Tool = {
    id: string;
    name: string;
    mono: string;
    url: string;
    host: string;
    steps: FlowStep[];
    job: string;
    tryFirst: string;
};

export const TOOLS: Tool[] = [
    {
        id: 'chatgpt',
        name: 'ChatGPT',
        mono: 'Ch',
        url: 'https://chatgpt.com',
        host: 'chatgpt.com',
        steps: ['Focus'],
        job: 'Reasoning through decisions, research and analysis.',
        tryFirst: 'Switch on Thinking mode and hand it a decision with money or risk attached.',
    },
    {
        id: 'claude',
        name: 'Claude',
        mono: 'Cl',
        url: 'https://claude.ai',
        host: 'claude.ai',
        steps: ['Focus'],
        job: 'Reasoning through decisions, research and analysis.',
        tryFirst: 'Paste 12 months of sales and ask why margins dropped in Q3.',
    },
    {
        id: 'gemini',
        name: 'Gemini',
        mono: 'Ge',
        url: 'https://gemini.google.com',
        host: 'gemini.google.com',
        steps: ['Focus', 'Learn'],
        job: 'Reasoning, and reading photos of bills, shelves, sites and products.',
        tryFirst: 'Upload a photo of a bill or a shelf and ask what it sees.',
    },
    {
        id: 'fireflies',
        name: 'Fireflies.ai',
        mono: 'Ff',
        url: 'https://fireflies.ai',
        host: 'fireflies.ai',
        steps: ['Learn'],
        job: 'Joins Zoom, Google Meet or Teams calls; transcribes, summarises and lists action items.',
        tryFirst: 'Add it to your next sales call and read the objections it flags.',
    },
    {
        id: 'sarvam',
        name: 'Sarvam AI',
        mono: 'Sa',
        url: 'https://www.sarvam.ai',
        host: 'sarvam.ai',
        steps: ['Learn'],
        job: 'Built in India for Indian languages. Turns Hindi and Hinglish voice notes into text.',
        tryFirst: 'Send it a Hinglish voice note and turn the update into tasks.',
    },
    {
        id: 'notebooklm',
        name: 'NotebookLM',
        mono: 'Nb',
        url: 'https://notebooklm.google.com',
        host: 'notebooklm.google.com',
        steps: ['Organise'],
        job: 'Answers from your own documents, citing the exact source.',
        tryFirst: 'Add your company profile, catalogue, pricing, FAQs and sales SOP, then ask it anything.',
    },
    {
        id: 'make',
        name: 'Make',
        mono: 'Mk',
        url: 'https://www.make.com',
        host: 'make.com',
        steps: ['Work'],
        job: 'No-code: connects your apps and runs each step of a workflow in order, with approvals.',
        tryFirst: 'Connect your enquiry form to Gmail and your CRM, with an approval before anything is sent.',
    },
];

const STEP_LETTER: Record<FlowStep, string> = { Focus: 'F', Learn: 'L', Organise: 'O', Work: 'W' };
const FILTERS: ('All' | FlowStep)[] = ['All', 'Focus', 'Learn', 'Organise', 'Work'];

function toolById(id: string) {
    const tool = TOOLS.find((t) => t.id === id);

    if (!tool) {
        throw new Error(`Unknown tool: ${id}`);
    }

    return tool;
}

/** A tool named in running text: a linked chip with its monogram. */
export function ToolLink({ id }: { id: string }) {
    const tool = toolById(id);

    return (
        <a className="tool-link" href={tool.url} target="_blank" rel="noreferrer">
            <span className="tool-link__mono" aria-hidden="true">
                {tool.mono}
            </span>
            {tool.name}
            <span className="tool-link__out" aria-hidden="true">
                ↗
            </span>
            <span className="sr-only"> (opens in a new tab)</span>
        </a>
    );
}

/** One tool, as a card: step, job, what to try first, and the link. */
export function ToolCard({ id, compact = false }: { id: string; compact?: boolean }) {
    const tool = toolById(id);

    return (
        <article className={`tool-card${compact ? ' tool-card--compact' : ''}`}>
            <header className="tool-card__head">
                <span className="tool-card__mono" aria-hidden="true">
                    {tool.mono}
                </span>
                <span className="tool-card__steps">
                    {tool.steps.map((step) => (
                        <span key={step} className="tool-card__step">
                            <b>{STEP_LETTER[step]}</b>
                            {step}
                        </span>
                    ))}
                </span>
            </header>
            <h4 className="tool-card__name">{tool.name}</h4>
            <p className="tool-card__job">{tool.job}</p>
            <p className="tool-card__try">
                <span>Try this first</span>
                {tool.tryFirst}
            </p>
            <a className="tool-card__open" href={tool.url} target="_blank" rel="noreferrer">
                Open {tool.name}
                <span className="tool-card__host">{tool.host}</span>
                <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
            </a>
        </article>
    );
}

/** The whole toolkit, filterable by F.L.O.W. step. */
export function ToolShelf() {
    const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
    const gridRef = useRef<HTMLDivElement>(null);
    const reduced = usePrefersReducedMotion();
    const shown = filter === 'All' ? TOOLS : TOOLS.filter((tool) => tool.steps.includes(filter));

    useEffect(() => {
        if (reduced || !gridRef.current) {
            return;
        }

        const tween = gsap.fromTo(
            gridRef.current.querySelectorAll('.tool-card'),
            { autoAlpha: 0, y: 18, scale: 0.97 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.06, ease: 'power3.out', clearProps: 'transform' },
        );

        return () => {
            tween.kill();
        };
    }, [filter, reduced]);

    return (
        <div className="tool-shelf">
            <div className="tool-shelf__filters" role="group" aria-label="Show tools for a step">
                {FILTERS.map((item) => {
                    const count = item === 'All' ? TOOLS.length : TOOLS.filter((t) => t.steps.includes(item)).length;

                    return (
                        <button key={item} type="button" aria-pressed={filter === item} className={filter === item ? 'is-on' : ''} onClick={() => setFilter(item)}>
                            {item === 'All' ? null : <b>{STEP_LETTER[item]}</b>}
                            {item === 'All' ? 'All tools' : item}
                            <span className="tool-shelf__count">{count}</span>
                        </button>
                    );
                })}
            </div>

            <div ref={gridRef} className="tool-shelf__grid" aria-live="polite">
                {shown.map((tool) => (
                    <ToolCard key={tool.id} id={tool.id} />
                ))}
            </div>
        </div>
    );
}
