<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\GoogleCalendarConnection;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * The team's Google Calendar, over Google's REST API: the OAuth handshake that
 * connects the account once, the busy times that close slots, and the event
 * (with a Meet link and the visitor invited) for each booking.
 */
class GoogleCalendar
{
    private const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';

    private const TOKEN_URL = 'https://oauth2.googleapis.com/token';

    private const API = 'https://www.googleapis.com/calendar/v3';

    private const SCOPES = [
        'openid',
        'email',
        'https://www.googleapis.com/auth/calendar.events',
        'https://www.googleapis.com/auth/calendar.freebusy',
    ];

    public function isConfigured(): bool
    {
        return filled(config('booking.google.client_id')) && filled(config('booking.google.client_secret'));
    }

    public function isConnected(): bool
    {
        return $this->isConfigured() && GoogleCalendarConnection::current() !== null;
    }

    public function redirectUri(): string
    {
        return config('booking.google.redirect_uri') ?: route('filament.admin.google.callback');
    }

    /** $redirectUri overrides the admin callback, for connecting from the terminal. */
    public function authorizationUrl(string $state, ?string $redirectUri = null): string
    {
        return self::AUTH_URL.'?'.http_build_query([
            'client_id' => config('booking.google.client_id'),
            'redirect_uri' => $redirectUri ?? $this->redirectUri(),
            'response_type' => 'code',
            'scope' => implode(' ', self::SCOPES),
            // offline + consent: Google hands back a refresh token every time.
            'access_type' => 'offline',
            'prompt' => 'consent',
            'state' => $state,
        ]);
    }

    /** Swap the code from Google's redirect for a refresh token, and keep it. */
    public function connect(string $code, ?string $redirectUri = null): GoogleCalendarConnection
    {
        $response = Http::asForm()->post(self::TOKEN_URL, [
            'code' => $code,
            'client_id' => config('booking.google.client_id'),
            'client_secret' => config('booking.google.client_secret'),
            'redirect_uri' => $redirectUri ?? $this->redirectUri(),
            'grant_type' => 'authorization_code',
        ])->throw()->json();

        if (empty($response['refresh_token'])) {
            throw new RuntimeException('Google did not return a refresh token. Remove the site\'s access in your Google account and connect again.');
        }

        $email = null;

        if (! empty($response['id_token'])) {
            $payload = json_decode(base64_decode(strtr(explode('.', $response['id_token'])[1] ?? '', '-_', '+/')), true);
            $email = $payload['email'] ?? null;
        }

        GoogleCalendarConnection::query()->delete();
        Cache::forget('google-calendar:access-token');

        return GoogleCalendarConnection::create([
            'email' => $email,
            'refresh_token' => $response['refresh_token'],
        ]);
    }

    public function disconnect(): void
    {
        GoogleCalendarConnection::query()->delete();
        Cache::forget('google-calendar:access-token');
    }

    /**
     * Busy intervals on the calendar between two moments.
     *
     * @return array<int, array{0: CarbonImmutable, 1: CarbonImmutable}>
     */
    public function busy(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $calendar = config('booking.google.calendar_id');

        $response = $this->api()->post(self::API.'/freeBusy', [
            'timeMin' => $from->toRfc3339String(),
            'timeMax' => $to->toRfc3339String(),
            'items' => [['id' => $calendar]],
        ])->throw()->json();

        return collect($response['calendars'][$calendar]['busy'] ?? [])
            ->map(fn (array $slot) => [CarbonImmutable::parse($slot['start']), CarbonImmutable::parse($slot['end'])])
            ->all();
    }

    /** Create the event, with a Meet link, and invite the visitor. */
    public function createEvent(Booking $booking): void
    {
        $timezone = config('booking.timezone');
        $calendar = rawurlencode(config('booking.google.calendar_id'));

        $description = collect([
            "Booked on flipswitch.in: {$booking->topicLabel()}",
            "Name: {$booking->name}",
            "Email: {$booking->email}",
            $booking->phone ? "Phone: {$booking->phone}" : null,
            $booking->company ? "Company: {$booking->company}" : null,
            $booking->message ? "\nWhat they want to talk about:\n{$booking->message}" : null,
        ])->filter()->implode("\n");

        $event = $this->api()->post(self::API."/calendars/{$calendar}/events?conferenceDataVersion=1&sendUpdates=all", [
            'summary' => "{$booking->topicLabel()}: {$booking->name}".($booking->company ? " ({$booking->company})" : ''),
            'description' => $description,
            'start' => ['dateTime' => $booking->starts_at->copy()->setTimezone($timezone)->toRfc3339String(), 'timeZone' => $timezone],
            'end' => ['dateTime' => $booking->ends_at->copy()->setTimezone($timezone)->toRfc3339String(), 'timeZone' => $timezone],
            'attendees' => [['email' => $booking->email, 'displayName' => $booking->name]],
            'conferenceData' => [
                'createRequest' => [
                    'requestId' => (string) Str::uuid(),
                    'conferenceSolutionKey' => ['type' => 'hangoutsMeet'],
                ],
            ],
            'reminders' => ['useDefault' => true],
        ])->throw()->json();

        $booking->forceFill([
            'google_event_id' => $event['id'] ?? null,
            'meet_link' => $event['hangoutLink'] ?? null,
            'calendar_link' => $event['htmlLink'] ?? null,
        ])->save();
    }

    private function api()
    {
        return Http::withToken($this->accessToken())->acceptJson()->timeout(15);
    }

    private function accessToken(): string
    {
        $connection = GoogleCalendarConnection::current();

        if (! $connection || ! $this->isConfigured()) {
            throw new RuntimeException('Google Calendar is not connected.');
        }

        return Cache::remember('google-calendar:access-token', now()->addMinutes(50), function () use ($connection) {
            return Http::asForm()->post(self::TOKEN_URL, [
                'client_id' => config('booking.google.client_id'),
                'client_secret' => config('booking.google.client_secret'),
                'refresh_token' => $connection->refresh_token,
                'grant_type' => 'refresh_token',
            ])->throw()->json('access_token');
        });
    }
}
