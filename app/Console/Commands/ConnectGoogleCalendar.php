<?php

namespace App\Console\Commands;

use App\Services\GoogleCalendar;
use Illuminate\Console\Command;
use Illuminate\Support\Str;
use Throwable;

/**
 * Connects Google Calendar from the server's terminal, for hosts whose
 * firewall (ModSecurity) blocks Google's redirect to /admin/google/callback.
 * Google sends the browser to http://localhost instead; that page won't load,
 * but its address holds the code, which is pasted back here.
 */
class ConnectGoogleCalendar extends Command
{
    protected $signature = 'booking:connect-google';

    protected $description = 'Connect the Google Calendar that bookings go into, by pasting a code from the browser';

    private const REDIRECT = 'http://localhost';

    public function handle(GoogleCalendar $calendar): int
    {
        if (! $calendar->isConfigured()) {
            $this->error('Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env, then run: php artisan optimize:clear');

            return self::FAILURE;
        }

        $state = Str::random(24);

        $this->line('');
        $this->line('1. Make sure <comment>'.self::REDIRECT.'</comment> is listed under "Authorized redirect URIs" on your Google OAuth client.');
        $this->line('2. Open this link in your browser and sign in with the Google account whose calendar should take the meetings:');
        $this->line('');
        $this->line($calendar->authorizationUrl($state, self::REDIRECT));
        $this->line('');
        $this->line('3. Google then sends you to a localhost page that won\'t load. That\'s expected.');
        $this->line('   Copy the whole address from the browser\'s address bar and paste it below.');
        $this->line('');

        $pasted = trim((string) $this->ask('Paste the address (or just the code)'));
        [$code, $returnedState] = $this->parse($pasted);

        if ($code === '') {
            $this->error('No code found in what you pasted. Run the command again.');

            return self::FAILURE;
        }

        if ($returnedState !== null && $returnedState !== $state) {
            $this->error('That address is from a different sign-in. Run the command again and use the new link.');

            return self::FAILURE;
        }

        try {
            $connection = $calendar->connect($code, self::REDIRECT);
        } catch (Throwable $e) {
            $this->error('Google Calendar could not be connected: '.$e->getMessage());

            return self::FAILURE;
        }

        $this->info('Google Calendar connected'.($connection->email ? " as {$connection->email}" : '').'. New bookings will go straight into it.');

        return self::SUCCESS;
    }

    /** @return array{0: string, 1: ?string} The code, and the state if a full address was pasted. */
    private function parse(string $pasted): array
    {
        if (! str_contains($pasted, '?')) {
            return [urldecode($pasted), null];
        }

        parse_str((string) parse_url($pasted, PHP_URL_QUERY), $query);

        return [(string) ($query['code'] ?? ''), isset($query['state']) ? (string) $query['state'] : null];
    }
}
