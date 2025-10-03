<?php

namespace Tests\Unit;

use Tests\TestCase;
use App\Models\Customer;
use App\Models\Transaction;
use App\Services\TransactionService;
use App\Exceptions\InsufficientBalanceException;
use Illuminate\Foundation\Testing\RefreshDatabase;

class TransactionServiceTest extends TestCase
{
    use RefreshDatabase;

    protected TransactionService $transactionService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->transactionService = new TransactionService();
    }

    public function test_create_credit_transaction_increases_balance(): void
    {
        $customer = Customer::factory()->create(['balance' => 100.00]);

        $transaction = $this->transactionService->createTransaction(
            customerId: $customer->id,
            type: Transaction::TYPE_CREDIT,
            amount: 50.00,
            description: 'Test credit'
        );

        $this->assertEquals(Transaction::TYPE_CREDIT, $transaction->type);
        $this->assertEquals(50.00, $transaction->amount);
        $this->assertEquals(100.00, $transaction->balance_before);
        $this->assertEquals(150.00, $transaction->balance_after);
        $this->assertEquals(150.00, $customer->fresh()->balance);
    }

    public function test_create_debit_transaction_decreases_balance(): void
    {
        $customer = Customer::factory()->create(['balance' => 100.00]);

        $transaction = $this->transactionService->createTransaction(
            customerId: $customer->id,
            type: Transaction::TYPE_DEBIT,
            amount: 30.00,
            description: 'Test debit'
        );

        $this->assertEquals(Transaction::TYPE_DEBIT, $transaction->type);
        $this->assertEquals(30.00, $transaction->amount);
        $this->assertEquals(100.00, $transaction->balance_before);
        $this->assertEquals(70.00, $transaction->balance_after);
        $this->assertEquals(70.00, $customer->fresh()->balance);
    }

    public function test_create_debit_transaction_throws_exception_when_insufficient_balance(): void
    {
        $customer = Customer::factory()->create(['balance' => 50.00]);

        $this->expectException(InsufficientBalanceException::class);
        $this->expectExceptionMessage('Insufficient balance. Current balance: 50.00, Required: 100.00');

        $this->transactionService->createTransaction(
            customerId: $customer->id,
            type: Transaction::TYPE_DEBIT,
            amount: 100.00
        );

        // Balance should remain unchanged
        $this->assertEquals(50.00, $customer->fresh()->balance);
    }

    public function test_transaction_is_created_with_correct_balance_snapshots(): void
    {
        $customer = Customer::factory()->create(['balance' => 200.00]);

        // First transaction
        $transaction1 = $this->transactionService->createTransaction(
            customerId: $customer->id,
            type: Transaction::TYPE_DEBIT,
            amount: 50.00
        );

        $this->assertEquals(200.00, $transaction1->balance_before);
        $this->assertEquals(150.00, $transaction1->balance_after);

        // Second transaction
        $transaction2 = $this->transactionService->createTransaction(
            customerId: $customer->id,
            type: Transaction::TYPE_CREDIT,
            amount: 100.00
        );

        $this->assertEquals(150.00, $transaction2->balance_before);
        $this->assertEquals(250.00, $transaction2->balance_after);
    }

    public function test_get_all_transactions_returns_paginated_results(): void
    {
        $customer = Customer::factory()->create();
        Transaction::factory()->count(20)->create(['customer_id' => $customer->id]);

        $transactions = $this->transactionService->getAllTransactions();

        $this->assertCount(15, $transactions->items());
        $this->assertEquals(20, $transactions->total());
    }
}
