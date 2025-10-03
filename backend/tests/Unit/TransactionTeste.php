<?php

namespace Tests\Unit;

use Tests\TestCase;
use App\Models\Customer;
use App\Models\Transaction;
use Illuminate\Foundation\Testing\RefreshDatabase;

class TransactionTeste extends TestCase
{
    use RefreshDatabase;

    public function test_transaction_can_be_created(): void
    {
        $customer = Customer::factory()->create();

        $transaction = Transaction::factory()->create([
            'customer_id' => $customer->id,
            'type' => Transaction::TYPE_CREDIT,
            'amount' => 100.00,
            'balance_before' => 0.00,
            'balance_after' => 100.00,
        ]);

        $this->assertDatabaseHas('transactions', [
            'customer_id' => $customer->id,
            'type' => 'credit',
            'amount' => 100.00,
        ]);
    }

    public function test_is_credit_returns_true_for_credit_transaction(): void
    {
        $transaction = Transaction::factory()->create([
            'type' => Transaction::TYPE_CREDIT,
        ]);

        $this->assertTrue($transaction->isCredit());
        $this->assertFalse($transaction->isDebit());
    }

    public function test_is_debit_returns_true_for_debit_transaction(): void
    {
        $transaction = Transaction::factory()->create([
            'type' => Transaction::TYPE_DEBIT,
        ]);

        $this->assertTrue($transaction->isDebit());
        $this->assertFalse($transaction->isCredit());
    }

    public function test_transaction_belongs_to_customer(): void
    {
        $customer = Customer::factory()->create();
        $transaction = Transaction::factory()->create([
            'customer_id' => $customer->id,
        ]);

        $this->assertInstanceOf(Customer::class, $transaction->customer);
        $this->assertEquals($customer->id, $transaction->customer->id);
    }

    public function test_transaction_casts_decimal_values_correctly(): void
    {
        $transaction = Transaction::factory()->create([
            'amount' => 123.45,
            'balance_before' => 1000.50,
            'balance_after' => 1123.95,
        ]);

        $this->assertEquals('123.45', $transaction->amount);
        $this->assertEquals('1000.50', $transaction->balance_before);
        $this->assertEquals('1123.95', $transaction->balance_after);
    }

    public function test_transaction_type_constants(): void
    {
        $this->assertEquals('credit', Transaction::TYPE_CREDIT);
        $this->assertEquals('debit', Transaction::TYPE_DEBIT);
    }
}
