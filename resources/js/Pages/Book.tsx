import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { MarketingLayout } from '../Layouts/MarketingLayout';
import { gsap } from '../lib/gsap';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

// /book: pick a day, pick a time, add your details. Slots come from the server
// (working hours, minus anything busy on the team's Google Calendar) and are
// shown in the visitor's own timezone. A confirmed booking lands in Google
// Calendar with a Meet link, and both sides get an email.

type Topic = { id: string; label: string };

type BookProps = {
    booking: {
        timezone: string;
        duration: number;
        daysAhead: number;
        topics: Topic[];
        topic: string;
        source: string | null;
    };
    confirmed?: {
        topic: string;
        startsAt: string;
        name: string;
        email: string;
        meetLink: string | null;
    } | null;
};

const TOPIC_NOTES: Record<string, string> = {
    discovery: 'Tell us what you want to fix or build. We’ll map where AI can help.',
    audit: 'We understand your processes, find the gaps, and show where automation saves time.',
    workflow: 'Walk us through one workflow. We’ll show what could run itself.',
};

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const visitorZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** YYYY-MM-DD for a moment, in a timezone. */
function dateKey(date: Date, timeZone: string) {
    return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

function timeLabel(iso: string, timeZone: string) {
    return new Intl.DateTimeFormat('en-IN', { timeZone, hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(iso));
}

function longDate(iso: string, timeZone: string) {
    return new Intl.DateTimeFormat('en-IN', { timeZone, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso));
}

function zoneName(timeZone: string) {
    const part = new Intl.DateTimeFormat('en-IN', { timeZone, timeZoneName: 'short' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName');

    return part?.value ?? timeZone;
}

const pad = (n: number) => String(n).padStart(2, '0');
const ymd = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

export default function Book({ booking, confirmed }: BookProps) {
    const zone = useMemo(visitorZone, []);
    const sameZone = useMemo(() => zoneName(zone) === zoneName(booking.timezone), [zone, booking.timezone]);
    const today = useMemo(() => dateKey(new Date(), zone), [zone]);
    const [month, setMonth] = useState(() => {
        const [y, m] = today.split('-').map(Number);

        return { y, m: m - 1 };
    });
    const [slots, setSlots] = useState<Record<string, string[]>>({});
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [day, setDay] = useState<string | null>(null);
    const [step, setStep] = useState<'pick' | 'details'>('pick');
    const [reload, setReload] = useState(0);
    const cardRef = useRef<HTMLDivElement>(null);
    const reduced = usePrefersReducedMotion();

    const form = useForm({
        topic: booking.topic,
        starts_at: '',
        name: '',
        email: '',
        phone: '',
        company: '',
        message: '',
        timezone: zone,
        source: booking.source ?? 'website',
    });

    // Load a month of slots (a day either side, for other timezones), grouped by the visitor's own dates.
    useEffect(() => {
        const first = new Date(Date.UTC(month.y, month.m, 1));
        const from = new Date(first.getTime() - 86400000);
        const to = new Date(Date.UTC(month.y, month.m + 1, 1));
        const iso = (d: Date) => d.toISOString().slice(0, 10);
        let live = true;

        setLoading(true);
        setLoadError(false);

        fetch(`/book/slots?from=${iso(from)}&to=${iso(to)}`, { headers: { Accept: 'application/json' } })
            .then((r) => (r.ok ? r.json() : Promise.reject(r)))
            .then((json: { slots: Record<string, string[]> }) => {
                if (!live) {
                    return;
                }

                const byDay: Record<string, string[]> = {};

                Object.values(json.slots)
                    .flat()
                    .forEach((start) => {
                        const key = dateKey(new Date(start), zone);
                        (byDay[key] ??= []).push(start);
                    });

                setSlots(byDay);
                setLoading(false);
            })
            .catch(() => {
                if (live) {
                    setLoadError(true);
                    setLoading(false);
                }
            });

        return () => {
            live = false;
        };
    }, [month, zone, reload]);

    // First open day in view gets selected, so times show straight away.
    useEffect(() => {
        if (loading) {
            return;
        }

        const prefix = ymd(month.y, month.m, 1).slice(0, 7);

        if (!day || !day.startsWith(prefix) || !slots[day]) {
            const first = Object.keys(slots)
                .filter((key) => key.startsWith(prefix))
                .sort()[0];

            setDay(first ?? null);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loading, slots]);

    // A taken slot sends the visitor back to pick again, with fresh times.
    useEffect(() => {
        if (form.errors.starts_at) {
            setStep('pick');
            setReload((n) => n + 1);
        }
    }, [form.errors.starts_at]);

    useEffect(() => {
        if (reduced || !cardRef.current) {
            return;
        }

        gsap.fromTo(cardRef.current.querySelectorAll('[data-step] > *'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power3.out', clearProps: 'transform' });
    }, [step, reduced, confirmed]);

    const cells = useMemo(() => {
        const firstWeekday = (new Date(Date.UTC(month.y, month.m, 1)).getUTCDay() + 6) % 7;
        const days = new Date(Date.UTC(month.y, month.m + 1, 0)).getUTCDate();

        return [...Array.from({ length: firstWeekday }, () => null), ...Array.from({ length: days }, (_, i) => ymd(month.y, month.m, i + 1))];
    }, [month]);

    const lastBookable = useMemo(() => dateKey(new Date(Date.now() + (booking.daysAhead + 1) * 86400000), zone), [booking.daysAhead, zone]);
    const canPrev = ymd(month.y, month.m, 1) > today;
    const canNext = ymd(month.y, month.m + 1, 1) <= lastBookable;
    const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(month.y, month.m, 1)));
    const topic = booking.topics.find((t) => t.id === form.data.topic) ?? booking.topics[0];

    const shiftMonth = (delta: number) => {
        setMonth(({ y, m }) => {
            const next = new Date(Date.UTC(y, m + delta, 1));

            return { y: next.getUTCFullYear(), m: next.getUTCMonth() };
        });
        setDay(null);
    };

    const pickTime = (start: string) => {
        form.setData('starts_at', start);
        form.clearErrors('starts_at');
        setStep('details');
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/book', { preserveScroll: true });
    };

    if (confirmed) {
        return (
            <MarketingLayout>
                <Head title="You're booked" />
                <section className="book">
                    <div ref={cardRef} className="book__done" data-step role="status">
                        <span className="book__lit" aria-hidden="true">
                            <span />
                        </span>
                        <p className="book__eyebrow">{confirmed.topic}</p>
                        <h1 className="book__title">You’re booked, {confirmed.name.split(' ')[0]}.</h1>
                        <p className="book__when">
                            {longDate(confirmed.startsAt, zone)} · {timeLabel(confirmed.startsAt, zone)} <span>{zoneName(zone)}</span>
                        </p>
                        <p className="book__copy">
                            A confirmation is on its way to <strong>{confirmed.email}</strong>
                            {confirmed.meetLink ? ', with a Google Calendar invite and the Meet link.' : '. We’ll send the meeting link before the call.'}
                        </p>
                        <div className="book__done-actions">
                            {confirmed.meetLink ? (
                                <a href={confirmed.meetLink} target="_blank" rel="noreferrer" className="book__btn">
                                    Open the Google Meet <span aria-hidden="true">↗</span>
                                </a>
                            ) : null}
                            <Link href="/" className="book__btn book__btn--ghost">
                                Back to the site
                            </Link>
                        </div>
                    </div>
                </section>
            </MarketingLayout>
        );
    }

    return (
        <MarketingLayout>
            <Head title="Book a meeting" />

            <section className="book" aria-labelledby="book-title">
                <header className="book__head">
                    <p className="book__switch-row">
                        <span className="book__switch" aria-hidden="true">
                            <span />
                        </span>
                        Book a meeting
                    </p>
                    <h1 id="book-title" className="book__title">
                        Pick a time.
                        <br />
                        <span className="book__muted">We’ll bring the plan.</span>
                    </h1>
                    <p className="book__intro">
                        {booking.duration} minutes on Google Meet. You’ll get a calendar invite the moment you book.
                    </p>
                </header>

                <div ref={cardRef} className="book__card">
                    <aside className="book__side">
                        <p className="book__label">What’s this about?</p>
                        <div className="book__topics" role="radiogroup" aria-label="Meeting type">
                            {booking.topics.map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={form.data.topic === t.id}
                                    className={form.data.topic === t.id ? 'is-on' : ''}
                                    onClick={() => form.setData('topic', t.id)}
                                >
                                    <span className="book__radio" aria-hidden="true" />
                                    {t.label}
                                </button>
                            ))}
                        </div>
                        <p className="book__topic-note">{TOPIC_NOTES[topic.id]}</p>

                        <ul className="book__facts">
                            <li>
                                <b>{booking.duration} min</b> one focused conversation
                            </li>
                            <li>
                                <b>Google Meet</b> link in your calendar invite
                            </li>
                            <li>
                                <b>{zoneName(zone)}</b> times shown in your timezone
                            </li>
                        </ul>

                        {step === 'details' && form.data.starts_at ? (
                            <div className="book__chosen">
                                <p className="book__label">Your time</p>
                                <p className="book__chosen-time">
                                    {longDate(form.data.starts_at, zone)}
                                    <br />
                                    <strong>{timeLabel(form.data.starts_at, zone)}</strong>
                                </p>
                                <button type="button" className="book__change" onClick={() => setStep('pick')}>
                                    Change time
                                </button>
                            </div>
                        ) : null}
                    </aside>

                    {step === 'pick' ? (
                        <div className="book__pick" data-step>
                            <div className="book__calendar">
                                <div className="book__month">
                                    <button type="button" onClick={() => shiftMonth(-1)} disabled={!canPrev} aria-label="Previous month">
                                        ←
                                    </button>
                                    <p>{monthLabel}</p>
                                    <button type="button" onClick={() => shiftMonth(1)} disabled={!canNext} aria-label="Next month">
                                        →
                                    </button>
                                </div>
                                <div className="book__grid" role="grid" aria-label={monthLabel}>
                                    {WEEKDAYS.map((w) => (
                                        <span key={w} className="book__weekday" role="columnheader">
                                            {w}
                                        </span>
                                    ))}
                                    {cells.map((key, i) =>
                                        key ? (
                                            <button
                                                key={key}
                                                type="button"
                                                role="gridcell"
                                                className={`book__day${slots[key] ? ' has-slots' : ''}${key === day ? ' is-on' : ''}${key === today ? ' is-today' : ''}`}
                                                disabled={!slots[key]}
                                                aria-selected={key === day}
                                                aria-label={`${key}${slots[key] ? `, ${slots[key].length} times free` : ', no times'}`}
                                                onClick={() => setDay(key)}
                                            >
                                                {Number(key.slice(8))}
                                            </button>
                                        ) : (
                                            <span key={`blank-${i}`} />
                                        ),
                                    )}
                                </div>
                                <p className="book__legend">
                                    <span className="book__legend-dot" aria-hidden="true" /> Days with open times
                                </p>
                            </div>

                            <div className="book__times" aria-live="polite">
                                {form.errors.starts_at ? <p className="book__error">{form.errors.starts_at}</p> : null}
                                {loading ? (
                                    <p className="book__empty">Checking the calendar…</p>
                                ) : loadError ? (
                                    <p className="book__empty">
                                        We couldn’t load times just now.{' '}
                                        <button type="button" onClick={() => setReload((n) => n + 1)}>
                                            Try again
                                        </button>
                                    </p>
                                ) : day && slots[day] ? (
                                    <>
                                        <p className="book__label">{longDate(slots[day][0], zone)}</p>
                                        <div className="book__slots">
                                            {slots[day].map((start) => (
                                                <button key={start} type="button" className="book__slot" onClick={() => pickTime(start)}>
                                                    {timeLabel(start, zone)}
                                                    {sameZone ? null : <span>{timeLabel(start, booking.timezone)} IST</span>}
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                ) : (
                                    <p className="book__empty">
                                        No open times this month.{' '}
                                        {canNext ? (
                                            <button type="button" onClick={() => shiftMonth(1)}>
                                                See next month
                                            </button>
                                        ) : null}
                                    </p>
                                )}
                            </div>
                        </div>
                    ) : (
                        <form className="book__form" data-step onSubmit={submit} noValidate>
                            <p className="book__label">Your details</p>
                            <div className="book__fields">
                                <Field label="Your name" error={form.errors.name}>
                                    <input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} autoComplete="name" required />
                                </Field>
                                <Field label="Work email" error={form.errors.email}>
                                    <input type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} autoComplete="email" required />
                                </Field>
                                <Field label="Company" optional error={form.errors.company}>
                                    <input value={form.data.company} onChange={(e) => form.setData('company', e.target.value)} autoComplete="organization" />
                                </Field>
                                <Field label="Phone" optional error={form.errors.phone}>
                                    <input type="tel" value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} autoComplete="tel" />
                                </Field>
                                <Field label="What would you like to talk about?" optional wide error={form.errors.message}>
                                    <textarea rows={4} value={form.data.message} onChange={(e) => form.setData('message', e.target.value)} placeholder="The task your team repeats most, the tool that holds you back…" />
                                </Field>
                            </div>
                            {form.errors.topic || form.errors.timezone || form.errors.source ? (
                                <p className="book__error">Something went wrong with the booking. Please try again, or email info@flipswitch.in.</p>
                            ) : null}
                            <button type="submit" className="book__btn book__btn--submit" disabled={form.processing}>
                                {form.processing ? 'Booking…' : `Confirm ${timeLabel(form.data.starts_at, zone)} booking`}
                                <span aria-hidden="true">→</span>
                            </button>
                            <p className="book__fine">
                                You’ll get an email and a calendar invite straight away. Reply to it to change the time. By booking you agree to our{' '}
                                <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.
                            </p>
                        </form>
                    )}
                </div>
            </section>
        </MarketingLayout>
    );
}

function Field({ label, error, optional, wide, children }: { label: string; error?: string; optional?: boolean; wide?: boolean; children: ReactNode }) {
    return (
        <label className={`book__field${wide ? ' is-wide' : ''}${error ? ' has-error' : ''}`}>
            <span>
                {label}
                {optional ? <em> optional</em> : null}
            </span>
            {children}
            {error ? <small>{error}</small> : null}
        </label>
    );
}
