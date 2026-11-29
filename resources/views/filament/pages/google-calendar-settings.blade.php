<x-filament-panels::page>
    <x-filament::section>
        <x-slot name="heading">Status</x-slot>

        @if (! $configured)
            <p><strong>Not set up.</strong> Add <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code> to the server's <code>.env</code>, then press Connect Google Calendar.</p>
        @elseif ($connection)
            <p><strong>Connected{{ $connection->email ? " as {$connection->email}" : '' }}</strong> since {{ $connection->created_at->format('j M Y') }}. New bookings check this calendar for busy times and are added to it with a Google Meet link.</p>
        @else
            <p><strong>Not connected.</strong> Press Connect Google Calendar and sign in with the account whose calendar should take the meetings.</p>
        @endif
    </x-filament::section>

    <x-filament::section>
        <x-slot name="heading">How bookings work</x-slot>

        <ul style="list-style: disc; padding-left: 1.25rem; line-height: 1.8">
            <li>Visitors book on <a href="{{ route('book.create') }}" target="_blank" style="text-decoration: underline">/book</a>: {{ $duration }}-minute meetings, {{ $hours }}, Monday to Friday.</li>
            <li>Slots that are busy in Google Calendar, or already booked, are not offered.</li>
            <li>Each booking is emailed to {{ implode(', ', $notify) ?: 'nobody (set BOOKING_NOTIFY)' }}, and the visitor gets a confirmation.</li>
            <li>The Google redirect URI to register in Google Cloud: <code>{{ $redirectUri }}</code></li>
        </ul>
    </x-filament::section>
</x-filament-panels::page>
