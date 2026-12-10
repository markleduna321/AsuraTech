<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('home-page/page', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/products/timesync', function () {
    return Inertia::render('products/timesync/page', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ]);
})->name('products.timesync');

Route::get('/products/gymasura', function () {
    return Inertia::render('products/gymasura/page', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ]);
})->name('products.gymasura');

Route::get('/demos', function () {
    return Inertia::render('demo-portal/page', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ]);
})->name('demos');

Route::get('/what-we-do', function () {
    return Inertia::render('what-we-do/page');
})->name('what-we-do');

Route::get('/solutions/{group}', function (string $group) {
    return Inertia::render('solutions/page', [
        'group' => $group,
    ]);
})->whereIn('group', [
    'automation-ai',
    'custom-engineering',
    'apps-modernization-it',
])->name('solutions.show');

Route::get('/about', function () {
    return Inertia::render('about/page');
})->name('about');

Route::get('/privacy', function () {
    return Inertia::render('legal/privacy/page', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ]);
})->name('legal.privacy');

Route::get('/terms', function () {
    return Inertia::render('legal/terms/page', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ]);
})->name('legal.terms');

Route::get('/dashboard', function () {
    return redirect()->route('certificates.admin');
})->middleware(['auth', 'verified'])->name('dashboard');

// Public certificate verification — accessible via QR code scan (no auth)
Route::get('/certificates/{uuid}', function (string $uuid) {
    return Inertia::render('certificates/view/page', [
        'uuid' => $uuid,
    ]);
})->name('certificates.view');

// Admin certificate management (requires auth)
Route::get('/admin/certificates', function () {
    return Inertia::render('certificates/admin/page');
})->middleware(['auth', 'verified'])->name('certificates.admin');

// Admin invoices (designated admins only)
Route::get('/admin/invoices', function () {
    return Inertia::render('invoices/admin/page', [
        'paymentMethods' => config('invoices.payment_methods'),
        'senderName' => config('invoices.sender_name'),
    ]);
})->middleware(['auth', 'verified', 'can:viewAny,App\Models\Invoice'])->name('invoices.admin');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
