<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    protected $fillable = [
        'topic',
        'name',
        'email',
        'phone',
        'company',
        'message',
        'source',
        'starts_at',
        'ends_at',
        'visitor_timezone',
        'status',
        'google_event_id',
        'meet_link',
        'calendar_link',
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
        ];
    }

    public function scopeConfirmed(Builder $query): Builder
    {
        return $query->where('status', 'confirmed');
    }

    public function topicLabel(): string
    {
        return config("booking.topics.{$this->topic}", 'Meeting');
    }

    /** The start in the team's timezone, e.g. "Tue 2 Dec 2026, 11:00 am IST". */
    public function teamTime(): string
    {
        return $this->format($this->starts_at->copy()->setTimezone(config('booking.timezone')));
    }

    /** The start in the visitor's timezone, falling back to the team's. */
    public function visitorTime(): string
    {
        return $this->format($this->starts_at->copy()->setTimezone($this->visitor_timezone ?: config('booking.timezone')));
    }

    private function format(CarbonInterface $time): string
    {
        return $time->format('D j M Y, g:i a T');
    }
}
