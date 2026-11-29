<?php

namespace App\Filament\Pages;

use App\Models\GoogleCalendarConnection;
use App\Services\GoogleCalendar;
use Filament\Actions\Action;
use Filament\Notifications\Notification;
use Filament\Pages\Page;

class GoogleCalendarSettings extends Page
{
    protected static ?string $navigationIcon = 'heroicon-o-calendar-days';

    protected static ?string $navigationLabel = 'Google Calendar';

    protected static ?string $title = 'Google Calendar';

    protected static ?string $navigationGroup = 'Bookings';

    protected static ?string $slug = 'google-calendar';

    protected static string $view = 'filament.pages.google-calendar-settings';

    protected function getViewData(): array
    {
        $calendar = app(GoogleCalendar::class);

        return [
            'configured' => $calendar->isConfigured(),
            'connection' => GoogleCalendarConnection::current(),
            'redirectUri' => $calendar->redirectUri(),
            'notify' => config('booking.notify'),
            'hours' => sprintf('%s–%s, %s', config('booking.start'), config('booking.end'), config('booking.timezone')),
            'duration' => config('booking.duration'),
        ];
    }

    protected function getHeaderActions(): array
    {
        $connected = GoogleCalendarConnection::current() !== null;

        return [
            Action::make('connect')
                ->label($connected ? 'Reconnect Google' : 'Connect Google Calendar')
                ->icon('heroicon-o-link')
                ->url(route('filament.admin.google.connect')),
            Action::make('disconnect')
                ->label('Disconnect')
                ->color('danger')
                ->visible($connected)
                ->requiresConfirmation()
                ->modalDescription('New bookings will still be saved and emailed, but will not reach Google Calendar until you connect again.')
                ->action(function () {
                    app(GoogleCalendar::class)->disconnect();
                    Notification::make()->success()->title('Google Calendar disconnected.')->send();
                }),
        ];
    }
}
