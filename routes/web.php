<?php

use App\Http\Controllers\BookingController;
use App\Http\Controllers\ContactSubmissionController;
use App\Http\Controllers\MarketingPageController;
use Illuminate\Support\Facades\Route;

Route::get('/', [MarketingPageController::class, 'home'])->name('home');
Route::get('/about', [MarketingPageController::class, 'about'])->name('about');

Route::get('/services', [MarketingPageController::class, 'services'])->name('services.index');
Route::get('/services/{slug}', [MarketingPageController::class, 'service'])->name('services.show');

Route::get('/work', [MarketingPageController::class, 'work'])->name('work.index');

Route::get('/ai-automation', [MarketingPageController::class, 'automation'])->name('automation');
Route::get('/forward', [MarketingPageController::class, 'forward'])->name('forward');

Route::get('/privacy', [MarketingPageController::class, 'privacy'])->name('privacy');
Route::get('/terms', [MarketingPageController::class, 'terms'])->name('terms');

Route::get('/book', [BookingController::class, 'create'])->name('book.create');
Route::get('/book/slots', [BookingController::class, 'slots'])
    ->middleware('throttle:60,1')
    ->name('book.slots');
Route::post('/book', [BookingController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('book.store');

Route::get('/contact', [ContactSubmissionController::class, 'create'])->name('contact.create');
Route::post('/contact', [ContactSubmissionController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('contact.store');
