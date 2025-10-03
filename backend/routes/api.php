<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Middleware\EnsureUserIsAdmin;
use App\Models\Transaction;

Route::post('/login', [AuthController::class, 'login'])->name('login');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
    Route::get('/me', [AuthController::class, 'me'])->name('me');

    Route::middleware([EnsureUserIsAdmin::class])->group(function () {
        // Admin-only routes would go here
        Route::apiResource('customers', CustomerController::class);

        Route::get('transactions', [TransactionController::class, 'index'])->name('transactions.index');
        Route::post('transactions', [TransactionController::class, 'store'])->name('transactions.store');
        Route::get('customers/{customer}/transactions', [TransactionController::class, 'customerTransactions'])
            ->name('customers.transactions.index');
    });
    
    // Protected routes for customers and transactions would go here
});