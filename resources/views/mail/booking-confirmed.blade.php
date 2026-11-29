<x-mail::message>
# You're booked, {{ \Illuminate\Support\Str::before($booking->name, ' ') }}.

Your {{ strtolower($booking->topicLabel()) }} with FlipSwitch is confirmed.

<x-mail::panel>
**{{ $booking->visitorTime() }}**<br>
{{ config('booking.duration') }} minutes, on Google Meet
</x-mail::panel>

@if ($booking->meet_link)
<x-mail::button :url="$booking->meet_link">
Join the Google Meet
</x-mail::button>

A Google Calendar invite with the same link is on its way to this address.
@else
The calendar file attached puts it in your calendar. We'll send the meeting link before the call.
@endif

**Before we talk:** have a think about the one task your team repeats most. That's usually where we start.

Need to change the time? Just reply to this email.

Talk soon,<br>
FlipSwitch
</x-mail::message>
