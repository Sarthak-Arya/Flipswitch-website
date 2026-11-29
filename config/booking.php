<?php

// Meeting booking on /book. Times are in the team's timezone; the visitor
// sees them in their own as well.

return [

    'timezone' => env('BOOKING_TIMEZONE', 'Asia/Kolkata'),

    // ISO days of the week we take meetings: 1 = Monday … 7 = Sunday.
    'days' => [1, 2, 3, 4, 5],

    // The working window. The last meeting must end by 'end'.
    'start' => env('BOOKING_DAY_START', '11:00'),
    'end' => env('BOOKING_DAY_END', '20:00'),

    // Every meeting is this long, with a gap after it before the next slot.
    'duration' => (int) env('BOOKING_DURATION', 45),
    'buffer' => (int) env('BOOKING_BUFFER', 15),

    // How soon, and how far ahead, a visitor can book.
    'min_notice_hours' => (int) env('BOOKING_MIN_NOTICE_HOURS', 4),
    'days_ahead' => (int) env('BOOKING_DAYS_AHEAD', 30),

    // Who hears about each new booking.
    'notify' => array_filter(array_map('trim', explode(',', env('BOOKING_NOTIFY', 'info@flipswitch.in')))),

    // What a visitor can book. Every kind is the same length.
    'topics' => [
        'discovery' => 'Discovery call',
        'audit' => 'Free AI business audit',
        'workflow' => 'Workflow review',
    ],

    'google' => [
        'client_id' => env('GOOGLE_CLIENT_ID'),
        'client_secret' => env('GOOGLE_CLIENT_SECRET'),
        // Defaults to /admin/google/callback on this site.
        'redirect_uri' => env('GOOGLE_REDIRECT_URI'),
        // 'primary' is the main calendar of the account that connects.
        'calendar_id' => env('GOOGLE_CALENDAR_ID', 'primary'),
    ],

];
