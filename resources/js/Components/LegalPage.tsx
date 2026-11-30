import { Head, Link } from '@inertiajs/react';
import type { MouseEvent, ReactNode } from 'react';
import { MarketingLayout } from '../Layouts/MarketingLayout';
import { ScrollSmoother } from '../lib/gsap';

// The layout the privacy policy and terms share: a reading column on the
// site's paper, contents at the top, one numbered section each.

export type LegalSection = {
    id: string;
    title: string;
    body: ReactNode;
};

type LegalPageProps = {
    title: string;
    updated: string;
    intro: ReactNode;
    sections: LegalSection[];
    other: { href: string; label: string };
};

function jump(event: MouseEvent<HTMLAnchorElement>) {
    const smoother = ScrollSmoother.get();
    const href = event.currentTarget.getAttribute('href');

    if (!smoother || !href) {
        return;
    }

    event.preventDefault();
    smoother.scrollTo(href, true, 'top 24px');
}

export function LegalPage({ title, updated, intro, sections, other }: LegalPageProps) {
    return (
        <MarketingLayout>
            <Head title={title} />

            <article className="legal">
                <header className="legal__head">
                    <p className="legal__switch-row">
                        <span className="legal__switch" aria-hidden="true">
                            <span />
                        </span>
                        Legal
                    </p>
                    <h1 className="legal__title">{title}</h1>
                    <p className="legal__updated">Last updated {updated}</p>
                    <div className="legal__intro">{intro}</div>
                </header>

                <nav className="legal__contents" aria-label="On this page">
                    <p className="legal__label">On this page</p>
                    <ol>
                        {sections.map((section) => (
                            <li key={section.id}>
                                <a href={`#${section.id}`} onClick={jump}>
                                    {section.title}
                                </a>
                            </li>
                        ))}
                    </ol>
                </nav>

                {sections.map((section, index) => (
                    <section key={section.id} id={section.id} className="legal__section">
                        <h2>
                            <span className="legal__num">{String(index + 1).padStart(2, '0')}</span>
                            {section.title}
                        </h2>
                        {section.body}
                    </section>
                ))}

                <footer className="legal__foot">
                    <p>
                        Questions about this page? Write to <a href="mailto:info@flipswitch.in">info@flipswitch.in</a>.
                    </p>
                    <Link href={other.href}>{other.label} →</Link>
                </footer>
            </article>
        </MarketingLayout>
    );
}
