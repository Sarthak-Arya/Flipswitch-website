import { Link } from '@inertiajs/react';
import { LegalPage, type LegalSection } from '../../Components/LegalPage';

// Written to match what the site actually does with data: the contact and
// planner forms, meeting booking (with Google Calendar), essential cookies,
// and no analytics or advertising trackers. Update it when that changes.

const SECTIONS: LegalSection[] = [
    {
        id: 'who-we-are',
        title: 'Who we are',
        body: (
            <p>
                FlipSwitch (“FlipSwitch”, “we”, “us”) is an AI consulting and development team based in India. We run
                flipswitch.in and decide how the personal data collected through it is used. For anything in this
                policy, write to <a href="mailto:info@flipswitch.in">info@flipswitch.in</a>.
            </p>
        ),
    },
    {
        id: 'what-we-collect',
        title: 'What we collect',
        body: (
            <>
                <p>We only collect what you give us, plus the basic technical data any website receives.</p>
                <ul>
                    <li>
                        <strong>When you contact us</strong> (the contact form or the home-page planner): your name, email,
                        and, if you add them, your phone number, company and message, plus the options you picked.
                    </li>
                    <li>
                        <strong>When you book a meeting</strong>: the type of meeting and time you choose, your name and
                        email, and, if you add them, your phone number, company and what you want to talk about. We also
                        record your timezone, so we show times correctly, and which page you booked from.
                    </li>
                    <li>
                        <strong>When you visit</strong>: technical data such as your IP address, browser and the pages you
                        request. Our hosting provider and Cloudflare keep this in their logs to deliver and protect the
                        site.
                    </li>
                </ul>
                <p>We don’t ask for sensitive data such as payment, health or government ID details through the website.</p>
            </>
        ),
    },
    {
        id: 'how-we-use-it',
        title: 'How we use it',
        body: (
            <>
                <ul>
                    <li>To reply to your enquiry and talk about the work you’re interested in.</li>
                    <li>
                        To arrange and hold meetings you book: adding them to our calendar, creating the video link, and
                        sending you a confirmation and calendar invite.
                    </li>
                    <li>To keep the website secure, prevent spam and abuse, and fix problems.</li>
                    <li>To meet our legal obligations.</li>
                </ul>
                <p>
                    We use your data because you gave it to us for these purposes. We don’t sell it, and we don’t add you
                    to a newsletter or marketing list without asking.
                </p>
            </>
        ),
    },
    {
        id: 'who-we-share-it-with',
        title: 'Who we share it with',
        body: (
            <>
                <p>We share data only with the services that run the website for us, and only what they need:</p>
                <ul>
                    <li>
                        <strong>Our hosting provider</strong>, which stores the website and its database.
                    </li>
                    <li>
                        <strong>Cloudflare</strong>, which delivers the site and protects it from attacks.
                    </li>
                    <li>
                        <strong>Google</strong>: when you book, the meeting and the details you entered go into our Google
                        Calendar, Google Meet creates the video link, and Google emails you the invite.
                    </li>
                    <li>
                        <strong>Our email provider</strong>, which sends us your enquiry or booking and sends you its
                        confirmation.
                    </li>
                    <li>
                        <strong>Google Fonts and Adobe Fonts</strong>, which serve the typefaces the site uses. Your browser
                        asks them for the font files, so they receive your IP address.
                    </li>
                </ul>
                <p>
                    We may also disclose data if the law requires it. Some of these providers may process data outside
                    India, under their own privacy and security commitments.
                </p>
            </>
        ),
    },
    {
        id: 'cookies',
        title: 'Cookies and local storage',
        body: (
            <>
                <p>
                    The site uses only the cookies it needs to work: a session cookie and a security token that protects
                    forms from forgery. They expire when your session ends.
                </p>
                <p>
                    If you play the Lights Out game, your best score is saved in your own browser’s local storage. It never
                    leaves your device.
                </p>
                <p>We don’t use analytics, advertising or tracking cookies.</p>
            </>
        ),
    },
    {
        id: 'how-long-we-keep-it',
        title: 'How long we keep it',
        body: (
            <p>
                We keep enquiries and bookings for as long as we need them to respond to you and to work with you, and
                delete them when they’re no longer needed, unless the law requires us to keep them longer. A meeting stays
                in our calendar as a record that it took place. Server logs are kept for a short time by our providers.
            </p>
        ),
    },
    {
        id: 'your-rights',
        title: 'Your rights',
        body: (
            <>
                <p>
                    Under India’s Digital Personal Data Protection Act, 2023, and similar laws where you live, you can ask
                    us to:
                </p>
                <ul>
                    <li>tell you what personal data we hold about you and how we use it;</li>
                    <li>correct, complete or update it;</li>
                    <li>delete it;</li>
                    <li>stop using it, where you gave it with your consent (withdrawing consent doesn’t undo past use);</li>
                    <li>nominate someone to act on your behalf if you can’t.</li>
                </ul>
                <p>
                    Email <a href="mailto:info@flipswitch.in">info@flipswitch.in</a> from the address you used with us, and
                    we’ll reply as soon as we can. If you’re not happy with our answer, you can complain to the Data
                    Protection Board of India.
                </p>
            </>
        ),
    },
    {
        id: 'security',
        title: 'Security',
        body: (
            <p>
                The site is served over HTTPS, admin access is restricted, and calendar access tokens are stored
                encrypted. No system is perfectly secure, but if a breach affecting your data happens, we’ll tell you and
                the authorities as the law requires.
            </p>
        ),
    },
    {
        id: 'children',
        title: 'Children',
        body: <p>The website is for businesses and isn’t meant for anyone under 18. We don’t knowingly collect children’s data.</p>,
    },
    {
        id: 'changes',
        title: 'Changes to this policy',
        body: (
            <p>
                If we change how we handle data, we’ll update this page and the date at the top. For significant changes
                affecting people we’re already in touch with, we’ll tell them directly.
            </p>
        ),
    },
    {
        id: 'contact',
        title: 'Contact and grievances',
        body: (
            <p>
                For questions, requests or complaints about your personal data, write to{' '}
                <a href="mailto:info@flipswitch.in">info@flipswitch.in</a>. Our{' '}
                <Link href="/terms">Terms of Service</Link> cover the rest of how the site works.
            </p>
        ),
    },
];

export default function Privacy() {
    return (
        <LegalPage
            title="Privacy Policy"
            updated="30 November 2026"
            intro={
                <p>
                    The short version: we collect only what you send us, use it to reply and to hold the meetings you book,
                    share it only with the services that run the site, and don’t track you or sell your data.
                </p>
            }
            sections={SECTIONS}
            other={{ href: '/terms', label: 'Read our Terms of Service' }}
        />
    );
}
