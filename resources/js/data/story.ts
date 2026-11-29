// The founders' letter on the About page.
// TODO: replace everything in [brackets] with the real details, and add each
// founder's photo (e.g. public/images/founders/name.jpg) as `photo`.

export type Founder = {
    name: string;
    role: string;
    // Leave out until there's a photo; a sketched placeholder is shown instead.
    photo?: string;
};

export const FOUNDERS: Founder[] = [
    { name: '[Founder one]', role: 'Co-founder', photo: '/images/founders/founder-one.jpg' },
    { name: '[Founder two]', role: 'Co-founder' },
];

// A paragraph is a list of runs; `key` marks the turning point, which lights
// up blue and switches the photos on when the reader reaches it.
export type Run = { text: string; key?: boolean };

export const LETTER: Run[][] = [
    [
        {
            text: 'We kept seeing the same thing. Smart, capable teams spending their best hours copying data between tools, chasing updates and fixing spreadsheets: work that had nothing to do with why they were hired.',
        },
    ],
    [
        {
            text: 'Then, in [year], we were working with a [type of business] whose team lost [X hours] every week to [the task]. We built a small system to do it for them, and the next Monday those hours were simply gone.',
        },
        { text: " That's when it clicked: most busywork doesn't need more people. It needs someone to flip the switch.", key: true },
    ],
    [
        {
            text: "So that's what we do now. We find the work quietly draining your team, build the AI systems that take it off their plate, and stay to keep them running. Every project starts the same way: with a conversation, and a switch.",
        },
    ],
];

export const PULL_QUOTE = "We didn't start FlipSwitch to sell software. We started it to give people their time back.";
