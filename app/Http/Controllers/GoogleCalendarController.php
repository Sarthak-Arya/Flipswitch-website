<?php

namespace App\Http\Controllers;

use App\Filament\Pages\GoogleCalendarSettings;
use App\Services\GoogleCalendar;
use Filament\Notifications\Notification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Throwable;

/** Connects the team's Google account from the admin panel (signed-in admins only). */
class GoogleCalendarController extends Controller
{
    public function connect(Request $request, GoogleCalendar $calendar): RedirectResponse
    {
        if (! $calendar->isConfigured()) {
            Notification::make()->danger()->title('Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env first.')->send();

            return redirect(GoogleCalendarSettings::getUrl());
        }

        $state = Str::random(40);
        $request->session()->put('google-calendar-state', $state);

        return redirect()->away($calendar->authorizationUrl($state));
    }

    public function callback(Request $request, GoogleCalendar $calendar): RedirectResponse
    {
        $expected = $request->session()->pull('google-calendar-state');

        if (! $expected || ! hash_equals($expected, (string) $request->query('state'))) {
            Notification::make()->danger()->title('That Google sign-in expired. Please try again.')->send();

            return redirect(GoogleCalendarSettings::getUrl());
        }

        if ($request->filled('error') || ! $request->filled('code')) {
            Notification::make()->warning()->title('Google Calendar was not connected.')->send();

            return redirect(GoogleCalendarSettings::getUrl());
        }

        try {
            $connection = $calendar->connect($request->query('code'));
            Notification::make()->success()->title('Google Calendar connected'.($connection->email ? " as {$connection->email}" : '').'.')->send();
        } catch (Throwable $e) {
            report($e);
            Notification::make()->danger()->title('Google Calendar could not be connected.')->body($e->getMessage())->send();
        }

        return redirect(GoogleCalendarSettings::getUrl());
    }
}
