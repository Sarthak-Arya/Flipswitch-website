<?php

namespace App\Mail;

use App\Models\Booking;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/** To the visitor: your meeting is booked. */
class BookingConfirmed extends Mailable
{
    public function __construct(public Booking $booking) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "You're booked: {$this->booking->topicLabel()} with FlipSwitch, {$this->booking->visitorTime()}",
        );
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.booking-confirmed');
    }

    /**
     * Google sends its own invite when the event was created there; without
     * it, attach a calendar file so the meeting still lands in their calendar.
     */
    public function attachments(): array
    {
        if ($this->booking->google_event_id) {
            return [];
        }

        return [
            Attachment::fromData(fn () => $this->ics(), 'flipswitch-meeting.ics')->withMime('text/calendar'),
        ];
    }

    private function ics(): string
    {
        $format = fn ($time) => $time->copy()->utc()->format('Ymd\THis\Z');
        $escape = fn (string $text) => str_replace(["\\", ';', ',', "\n"], ['\\\\', '\;', '\,', '\n'], $text);

        return implode("\r\n", [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//FlipSwitch//Booking//EN',
            'METHOD:PUBLISH',
            'BEGIN:VEVENT',
            "UID:booking-{$this->booking->id}@flipswitch.in",
            'DTSTAMP:'.$format(now()),
            'DTSTART:'.$format($this->booking->starts_at),
            'DTEND:'.$format($this->booking->ends_at),
            'SUMMARY:'.$escape("{$this->booking->topicLabel()} with FlipSwitch"),
            'DESCRIPTION:'.$escape('We will send the meeting link before the call. Questions? Reply to this email.'),
            'END:VEVENT',
            'END:VCALENDAR',
        ]);
    }
}
