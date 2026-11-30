import { Link } from '@inertiajs/react';
import { LegalPage, type LegalSection } from '../../Components/LegalPage';

// Terms for using flipswitch.in: the website, meeting bookings, the workshop
// material and the offers on it. Paid work runs on a separate written agreement.

const SECTIONS: LegalSection[] = [
    {
        id: 'about',
        title: 'About these terms',
        body: (
            <p>
                These terms cover your use of flipswitch.in, run by FlipSwitch (“FlipSwitch”, “we”, “us”), an AI
                consulting and development team based in India. By using the site, sending us an enquiry or booking a
                meeting, you agree to them. If you don’t agree, please don’t use the site.
            </p>
        ),
    },
    {
        id: 'using-the-site',
        title: 'Using the site',
        body: (
            <>
                <p>You’re welcome to browse, read and share the site. Please don’t:</p>
                <ul>
                    <li>send false information, spam, or details belonging to someone else;</li>
                    <li>try to break, overload, scan or get unauthorised access to the site or its systems;</li>
                    <li>copy or scrape the site in bulk, or use it to build a competing product;</li>
                    <li>use the site in any way that breaks the law.</li>
                </ul>
                <p>We may block access for anyone who does.</p>
            </>
        ),
    },
    {
        id: 'meetings',
        title: 'Booking meetings',
        body: (
            <>
                <p>
                    Discovery calls, free AI business audits and workflow reviews booked on the site are free and come with
                    no obligation to work with us. They’re a conversation, not a contract.
                </p>
                <p>
                    If you can’t make it, please reply to your confirmation email so the time can go to someone else. We’ll
                    do our best to keep every meeting, but we may need to reschedule; if so, we’ll let you know as early as
                    we can.
                </p>
            </>
        ),
    },
    {
        id: 'our-content',
        title: 'Our content',
        body: (
            <>
                <p>
                    The site’s text, design, illustrations, code and workshop material, including the FlipSwitch Forward
                    notes and the F.L.O.W. framework, belong to FlipSwitch. The FlipSwitch name and switch logo are ours
                    too.
                </p>
                <p>
                    You may use the workshop notes and the prompts in them for your own business. Please don’t republish,
                    sell or present them as your own; linking to them is always welcome.
                </p>
            </>
        ),
    },
    {
        id: 'not-advice',
        title: 'Information, not advice',
        body: (
            <p>
                What’s on the site, including the workshop notes, prompts, examples and tool suggestions, is general
                information to help you think about AI. It isn’t professional advice for your specific situation, and AI
                tools can be wrong. Check their output and decide for yourself before acting on it, especially where money,
                legal matters or people’s data are involved.
            </p>
        ),
    },
    {
        id: 'third-parties',
        title: 'Other companies’ tools and links',
        body: (
            <p>
                The site links to tools and services run by other companies, such as ChatGPT, Claude, Gemini,
                Fireflies.ai, Sarvam AI, NotebookLM and Make. They’re not ours: their own terms and privacy policies apply,
                and we’re not responsible for them. Mentioning a tool isn’t a paid endorsement.
            </p>
        ),
    },
    {
        id: 'offers',
        title: 'Offers',
        body: (
            <p>
                Offers on the site, such as the free audit, a discount on a first automation project or free CardGlance
                scans, are for a limited time and while we have capacity. We may change or end them at any time. The exact
                terms of any offer you take up are confirmed in writing before work starts.
            </p>
        ),
    },
    {
        id: 'paid-work',
        title: 'Paid work',
        body: (
            <p>
                Projects we build for you are covered by a separate written agreement, such as a proposal or contract,
                setting out the scope, price, timeline and ownership of the work. If that agreement and these terms
                disagree, the agreement wins.
            </p>
        ),
    },
    {
        id: 'liability',
        title: 'Our responsibility to you',
        body: (
            <>
                <p>
                    We work to keep the site accurate and available, but we provide it “as is”, without promises that it
                    will always be error-free or online.
                </p>
                <p>
                    As far as the law allows, we’re not liable for indirect losses, such as lost profit, business or data,
                    arising from your use of the site. Nothing in these terms limits liability that can’t be limited by
                    law.
                </p>
            </>
        ),
    },
    {
        id: 'privacy',
        title: 'Privacy',
        body: (
            <p>
                Our <Link href="/privacy">Privacy Policy</Link> explains what personal data we collect through the site and
                how we use it.
            </p>
        ),
    },
    {
        id: 'changes',
        title: 'Changes to these terms',
        body: (
            <p>
                We may update these terms as the site and our services change. The date at the top shows the latest
                version, and using the site after a change means you accept it.
            </p>
        ),
    },
    {
        id: 'law',
        title: 'Governing law',
        body: (
            <p>
                These terms are governed by the laws of India. Any dispute will be handled by the courts in New Delhi, but
                we’d always rather talk it through first: write to{' '}
                <a href="mailto:info@flipswitch.in">info@flipswitch.in</a>.
            </p>
        ),
    },
];

export default function Terms() {
    return (
        <LegalPage
            title="Terms of Service"
            updated="30 November 2026"
            intro={
                <p>
                    Plain-language terms for using our website, booking a meeting with us and using our workshop material.
                    Paid projects are covered by their own written agreement.
                </p>
            }
            sections={SECTIONS}
            other={{ href: '/privacy', label: 'Read our Privacy Policy' }}
        />
    );
}
