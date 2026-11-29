<?php

namespace App\Filament\Resources;

use App\Filament\Resources\BookingResource\Pages;
use App\Models\Booking;
use Filament\Infolists\Components\TextEntry;
use Filament\Infolists\Infolist;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class BookingResource extends Resource
{
    protected static ?string $model = Booking::class;

    protected static ?string $navigationIcon = 'heroicon-o-calendar';

    protected static ?string $navigationGroup = 'Bookings';

    protected static ?string $navigationLabel = 'Meetings';

    public static function table(Table $table): Table
    {
        $timezone = config('booking.timezone');

        return $table
            ->columns([
                Tables\Columns\TextColumn::make('starts_at')->label('When')->dateTime('D j M, g:i a', $timezone)->sortable(),
                Tables\Columns\TextColumn::make('topic')->formatStateUsing(fn ($state) => config("booking.topics.{$state}", $state))->badge(),
                Tables\Columns\TextColumn::make('name')->searchable(),
                Tables\Columns\TextColumn::make('company')->searchable()->placeholder('Not given'),
                Tables\Columns\TextColumn::make('email')->searchable()->toggleable(),
                Tables\Columns\IconColumn::make('google_event_id')->label('In Google')->boolean()->getStateUsing(fn (Booking $record) => filled($record->google_event_id)),
                Tables\Columns\TextColumn::make('status')->badge()->color(fn ($state) => $state === 'confirmed' ? 'success' : 'gray'),
            ])
            ->defaultSort('starts_at', 'desc')
            ->filters([
                Tables\Filters\Filter::make('upcoming')
                    ->query(fn ($query) => $query->where('starts_at', '>=', now()))
                    ->default(),
            ])
            ->actions([
                Tables\Actions\ViewAction::make(),
                Tables\Actions\Action::make('meet')
                    ->label('Meet')
                    ->icon('heroicon-o-video-camera')
                    ->url(fn (Booking $record) => $record->meet_link, shouldOpenInNewTab: true)
                    ->visible(fn (Booking $record) => filled($record->meet_link)),
                Tables\Actions\Action::make('cancel')
                    ->label('Mark cancelled')
                    ->color('danger')
                    ->icon('heroicon-o-x-circle')
                    ->requiresConfirmation()
                    ->modalDescription('This frees the slot on the website. Cancel the Google Calendar event yourself so the visitor is told.')
                    ->visible(fn (Booking $record) => $record->status === 'confirmed')
                    ->action(fn (Booking $record) => $record->update(['status' => 'cancelled'])),
            ]);
    }

    public static function infolist(Infolist $infolist): Infolist
    {
        $timezone = config('booking.timezone');

        return $infolist
            ->schema([
                TextEntry::make('topic')->formatStateUsing(fn ($state) => config("booking.topics.{$state}", $state)),
                TextEntry::make('starts_at')->label('When')->dateTime('D j M Y, g:i a T', $timezone),
                TextEntry::make('name'),
                TextEntry::make('email'),
                TextEntry::make('phone')->placeholder('Not given'),
                TextEntry::make('company')->placeholder('Not given'),
                TextEntry::make('message')->placeholder('Nothing added')->columnSpanFull(),
                TextEntry::make('visitor_timezone')->label('Their timezone')->placeholder('Unknown'),
                TextEntry::make('source')->label('Came from')->placeholder('website'),
                TextEntry::make('meet_link')->label('Google Meet')->url(fn (Booking $record) => $record->meet_link, true)->placeholder('Not created'),
                TextEntry::make('calendar_link')->label('Calendar event')->url(fn (Booking $record) => $record->calendar_link, true)->placeholder('Not in Google Calendar'),
                TextEntry::make('status')->badge(),
                TextEntry::make('created_at')->label('Booked')->dateTime('j M Y, g:i a', $timezone),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListBookings::route('/'),
            'view' => Pages\ViewBooking::route('/{record}'),
        ];
    }
}
