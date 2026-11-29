<?php

namespace App\Http\Controllers;

use App\Mail\BookingConfirmed;
use App\Mail\BookingReceived;
use App\Models\Booking;
use App\Services\BookingSlots;
use App\Services\GoogleCalendar;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Throwable;

class BookingController extends Controller
{
    public function create(Request $request)
    {
        $topic = $request->query('topic');

        return inertia('Book', [
            'booking' => [
                'timezone' => config('booking.timezone'),
                'duration' => config('booking.duration'),
                'daysAhead' => config('booking.days_ahead'),
                'topics' => collect(config('booking.topics'))->map(fn ($label, $id) => ['id' => $id, 'label' => $label])->values(),
                'topic' => array_key_exists($topic, config('booking.topics')) ? $topic : 'discovery',
                'source' => $request->query('from'),
            ],
            'confirmed' => fn () => $request->session()->get('booking'),
        ]);
    }

    /** Open slots for a date range, grouped by date in the team's timezone. */
    public function slots(Request $request, BookingSlots $slots): JsonResponse
    {
        $request->validate([
            'from' => ['required', 'date_format:Y-m-d'],
            'to' => ['required', 'date_format:Y-m-d', 'after_or_equal:from'],
        ]);

        $timezone = config('booking.timezone');
        $from = CarbonImmutable::parse($request->query('from'), $timezone);
        $to = CarbonImmutable::parse($request->query('to'), $timezone)->min($from->addDays(42));

        return response()->json(['slots' => $slots->between($from, $to)]);
    }

    public function store(Request $request, BookingSlots $slots, GoogleCalendar $calendar): RedirectResponse
    {
        $data = $request->validate([
            'topic' => ['required', Rule::in(array_keys(config('booking.topics')))],
            'starts_at' => ['required', 'date'],
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:40', 'regex:/^[0-9+()\-.\s]{6,40}$/'],
            'company' => ['nullable', 'string', 'max:160'],
            'message' => ['nullable', 'string', 'max:3000'],
            // Browsers still report older names like Asia/Calcutta.
            'timezone' => ['nullable', 'timezone:all_with_bc'],
            'source' => ['nullable', 'string', 'max:120'],
        ]);

        $start = CarbonImmutable::parse($data['starts_at'])->utc();

        // One booking per slot, even if two people press Book at once.
        $booking = Cache::lock('booking-slot:'.$start->timestamp, 10)->block(5, function () use ($data, $start, $slots) {
            if (! $slots->isAvailable($start)) {
                throw ValidationException::withMessages([
                    'starts_at' => 'That time was just taken. Please pick another.',
                ]);
            }

            return Booking::create([
                'topic' => $data['topic'],
                'name' => $data['name'],
                'email' => $data['email'],
                'phone' => $data['phone'] ?? null,
                'company' => $data['company'] ?? null,
                'message' => $data['message'] ?? null,
                'source' => $data['source'] ?? 'website',
                'starts_at' => $start,
                'ends_at' => $start->addMinutes(config('booking.duration')),
                'visitor_timezone' => $data['timezone'] ?? null,
            ]);
        });

        // The booking stands even if Google or the mail server has a bad moment;
        // the team email says when it still needs adding to the calendar.
        if ($calendar->isConnected()) {
            try {
                $calendar->createEvent($booking);
            } catch (Throwable $e) {
                Log::error('Could not add a booking to Google Calendar.', ['booking' => $booking->id, 'error' => $e->getMessage()]);
            }
        }

        $this->mail(config('booking.notify'), new BookingReceived($booking), $booking);
        $this->mail([$booking->email], new BookingConfirmed($booking), $booking);

        return to_route('book.create')->with('booking', [
            'topic' => $booking->topicLabel(),
            'startsAt' => $booking->starts_at->toIso8601ZuluString(),
            'name' => $booking->name,
            'email' => $booking->email,
            'meetLink' => $booking->meet_link,
        ]);
    }

    private function mail(array $to, $mailable, Booking $booking): void
    {
        if (! $to) {
            return;
        }

        try {
            Mail::to($to)->send($mailable);
        } catch (Throwable $e) {
            Log::error('Could not send a booking email.', ['booking' => $booking->id, 'mail' => $mailable::class, 'error' => $e->getMessage()]);
        }
    }
}
