<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('topic');
            $table->string('name');
            $table->string('email');
            $table->string('phone')->nullable();
            $table->string('company')->nullable();
            $table->text('message')->nullable();
            $table->string('source')->nullable();
            // Stored in UTC; the visitor's own timezone is kept for their emails.
            $table->dateTime('starts_at')->index();
            $table->dateTime('ends_at');
            $table->string('visitor_timezone')->nullable();
            $table->string('status')->default('confirmed')->index();
            $table->string('google_event_id')->nullable();
            $table->string('meet_link')->nullable();
            $table->string('calendar_link')->nullable();
            $table->timestamps();
        });

        // The one Google account the site books into.
        Schema::create('google_calendar_connections', function (Blueprint $table) {
            $table->id();
            $table->string('email')->nullable();
            $table->text('refresh_token');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('google_calendar_connections');
        Schema::dropIfExists('bookings');
    }
};
