<x-mail::message>
# New booking: {{ $booking->topicLabel() }}

**{{ $booking->name }}** booked a {{ config('booking.duration') }}-minute {{ strtolower($booking->topicLabel()) }}.

<x-mail::panel>
**When:** {{ $booking->teamTime() }}
@if ($booking->visitor_timezone && $booking->visitor_timezone !== config('booking.timezone'))
<br>Their time: {{ $booking->visitorTime() }}
@endif
</x-mail::panel>

<x-mail::table>
| | |
|:--|:--|
| Name | {{ $booking->name }} |
| Email | {{ $booking->email }} |
| Phone | {{ $booking->phone ?: 'Not given' }} |
| Company | {{ $booking->company ?: 'Not given' }} |
| Came from | {{ $booking->source ?: 'website' }} |
</x-mail::table>

@if ($booking->message)
**What they want to talk about**

{{ $booking->message }}
@endif

@if ($booking->meet_link)
<x-mail::button :url="$booking->meet_link">
Open the Google Meet
</x-mail::button>
@endif

@if ($booking->calendar_link)
It's in the calendar: [open the event]({{ $booking->calendar_link }}). The invite has gone to {{ $booking->email }}.
@else
**This booking is not in Google Calendar yet.** Add it by hand, or connect Google Calendar in the admin panel so new bookings go straight in.
@endif

Reply to this email to write to {{ $booking->name }}.
</x-mail::message>
