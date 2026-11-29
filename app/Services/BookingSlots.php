<?php

namespace App\Services;

use App\Models\Booking;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * The meeting slots a visitor can pick: the working window on working days,
 * at least the minimum notice away, not already booked here and not busy on
 * the team's Google Calendar.
 */
class BookingSlots
{
    public function __construct(private GoogleCalendar $calendar) {}

    /** @return array<string, array<int, string>> Date (team timezone) => slot starts (UTC, ISO 8601). */
    public function between(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $timezone = config('booking.timezone');
        $earliest = CarbonImmutable::now()->addHours(config('booking.min_notice_hours'));
        $latest = CarbonImmutable::now($timezone)->startOfDay()->addDays(config('booking.days_ahead') + 1);

        $from = $from->setTimezone($timezone)->startOfDay();
        $to = $to->setTimezone($timezone)->endOfDay()->min($latest);

        $candidates = [];

        for ($day = $from; $day <= $to; $day = $day->addDay()) {
            if (! in_array($day->dayOfWeekIso, config('booking.days'), true)) {
                continue;
            }

            foreach ($this->dayStarts($day) as $start) {
                if ($start >= $earliest) {
                    $candidates[] = $start;
                }
            }
        }

        if (! $candidates) {
            return [];
        }

        $busy = $this->busy($candidates[0], end($candidates)->addMinutes(config('booking.duration')));
        $slots = [];

        foreach ($candidates as $start) {
            if ($this->isFree($start, $busy)) {
                $slots[$start->setTimezone($timezone)->toDateString()][] = $start->utc()->toIso8601ZuluString();
            }
        }

        return $slots;
    }

    /** Whether one particular start is still bookable right now. */
    public function isAvailable(CarbonImmutable $start): bool
    {
        $day = $this->between($start, $start)[$start->setTimezone(config('booking.timezone'))->toDateString()] ?? [];

        return in_array($start->utc()->toIso8601ZuluString(), $day, true);
    }

    /** @return array<int, CarbonImmutable> Every slot start on one day, on a duration + buffer grid. */
    private function dayStarts(CarbonImmutable $day): array
    {
        [$startHour, $startMinute] = array_map('intval', explode(':', config('booking.start')));
        [$endHour, $endMinute] = array_map('intval', explode(':', config('booking.end')));
        $duration = config('booking.duration');
        $step = $duration + config('booking.buffer');

        $start = $day->setTime($startHour, $startMinute);
        $close = $day->setTime($endHour, $endMinute);
        $starts = [];

        for ($slot = $start; $slot->addMinutes($duration) <= $close; $slot = $slot->addMinutes($step)) {
            $starts[] = $slot;
        }

        return $starts;
    }

    /** @return array<int, array{0: CarbonImmutable, 1: CarbonImmutable}> */
    private function busy(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $busy = Booking::query()
            ->confirmed()
            ->where('starts_at', '<', $to->utc())
            ->where('ends_at', '>', $from->utc())
            ->get(['starts_at', 'ends_at'])
            ->map(fn (Booking $booking) => [CarbonImmutable::parse($booking->starts_at), CarbonImmutable::parse($booking->ends_at)])
            ->all();

        if ($this->calendar->isConnected()) {
            try {
                $busy = [...$busy, ...$this->calendar->busy($from, $to)];
            } catch (Throwable $e) {
                // The site's own bookings still guard against double booking.
                Log::warning('Could not read Google Calendar busy times.', ['error' => $e->getMessage()]);
            }
        }

        return $busy;
    }

    /** Free when the meeting plus its buffer overlaps nothing busy. */
    private function isFree(CarbonImmutable $start, array $busy): bool
    {
        $end = $start->addMinutes(config('booking.duration') + config('booking.buffer'));

        foreach ($busy as [$busyStart, $busyEnd]) {
            if ($start < $busyEnd && $end > $busyStart) {
                return false;
            }
        }

        return true;
    }
}
