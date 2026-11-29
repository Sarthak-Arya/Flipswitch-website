<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title inertia>{{ config('app.name', 'FlipSwitch') }}</title>

        <link rel="stylesheet" href="https://use.typekit.net/ivy5pbv.css">
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@500&family=Geist:wght@300;400;500&family=Onest:wght@300;400&display=swap">

        @routes
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
        {{-- The loading screen ("Paper & Ink"): styled and drawn here so it is on screen from the first paint; resources/js/lib/bootLoader.ts runs it. --}}
        <style>
            .boot { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; font-family: "Geist", "Helvetica Neue", Arial, sans-serif; transition: opacity .4s ease; animation: boot-failsafe 0s 9s forwards; }
            .boot__bg { position: absolute; inset: 0; background-color: #fbfbfa; background-image: radial-gradient(#dcdcd8 1px, transparent 1px); background-size: 14px 14px; transition: opacity .5s ease; }
            .boot__center { position: relative; display: flex; flex-direction: column; align-items: center; gap: 34px; transition: opacity .4s ease; }
            .boot__word { display: flex; margin: 0; font-size: clamp(54px, 12vw, 148px); font-weight: 500; line-height: 1; letter-spacing: -.045em; }
            /* Each letter: a pale blue pencil outline with fine hatching, then inked in brand blue with a left-to-right stroke. */
            .boot__word span { position: relative; color: transparent; }
            .boot__word span::before, .boot__word span::after { content: attr(data-l); position: absolute; inset: 0; }
            .boot__word span::before { color: transparent; -webkit-text-stroke: 1px rgba(6, 50, 140, .28); background: repeating-linear-gradient(-45deg, rgba(6, 50, 140, .16) 0 1px, transparent 1px 5px); -webkit-background-clip: text; background-clip: text; }
            .boot__word span::after { color: #06328c; clip-path: inset(0 100% 0 0); transition: clip-path .38s cubic-bezier(.45, 0, .55, 1); }
            .boot__word span.is-lit::after { clip-path: inset(0 0 0 0); }
            .boot__switch { position: relative; width: 64px; height: 34px; border: 1px solid #c4c4c0; border-radius: 999px; background: #fff; transition: background-color .3s ease, border-color .3s ease, box-shadow .3s ease; }
            .boot__switch span { position: absolute; top: 4px; left: 4px; width: 24px; height: 24px; border-radius: 50%; background: #9a9a98; transition: transform .35s cubic-bezier(.16,1,.3,1), background-color .3s ease; }
            .boot__switch::after { content: ""; position: absolute; inset: -1px; border: 1px solid #06328c; border-radius: 999px; opacity: 0; }
            .boot__meta { margin: -14px 0 0; font: 11px/1 ui-monospace, "SFMono-Regular", Menlo, monospace; letter-spacing: .2em; text-transform: uppercase; color: #8a8a88; transition: opacity .3s ease; }
            .boot__skip { position: absolute; bottom: 28px; left: 50%; transform: translateX(-50%); padding: 6px 12px; border: 0; background: none; font: 12px "Geist", sans-serif; color: #9a9a98; cursor: pointer; }
            .boot__wire { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
            .boot__wire path { fill: none; stroke: #06328c; stroke-width: 2; filter: drop-shadow(0 0 5px rgba(19, 86, 201, .7)); }
            /* The one colour: the switch turns blue as it flips on, with a ring going out. */
            .boot.is-flipped .boot__switch { border-color: #06328c; background: #06328c; box-shadow: 0 0 18px rgba(19, 86, 201, .55); }
            .boot.is-flipped .boot__switch span { transform: translateX(30px); background: #fff; }
            .boot.is-on .boot__switch::after { animation: boot-ring .8s ease-out forwards; }
            .boot.is-on .boot__meta, .boot.is-on .boot__skip { opacity: 0; }
            .boot.is-handing .boot__bg { opacity: 0; }
            .boot.is-handing .boot__word { opacity: 0; transition: opacity .3s ease; }
            .boot.is-done { opacity: 0; pointer-events: none; }
            @keyframes boot-ring { 0% { opacity: .8; transform: scale(1); } 100% { opacity: 0; transform: scale(1.9); } }
            @keyframes boot-failsafe { to { opacity: 0; visibility: hidden; } }
            @media (prefers-reduced-motion: reduce) { .boot *, .boot *::after, .boot { transition-duration: .01s !important; } .boot.is-on .boot__switch::after { animation: none; } }
        </style>
    </head>
    <body>
        <div id="boot-loader" class="boot" aria-hidden="true">
            <div class="boot__bg"></div>
            <div class="boot__center">
                <p class="boot__word"><span data-l="F">F</span><span data-l="l">l</span><span data-l="i">i</span><span data-l="p">p</span><span data-l="S">S</span><span data-l="w">w</span><span data-l="i">i</span><span data-l="t">t</span><span data-l="c">c</span><span data-l="h">h</span></p>
                <span class="boot__switch"><span></span></span>
                <p class="boot__meta">Switching on <span class="boot__pct">00</span></p>
            </div>
            <button type="button" class="boot__skip" tabindex="-1">Skip</button>
        </div>
        @inertia
    </body>
</html>
