<?php

namespace Tests\Unit;

use Tests\TestCase;
use App\Models\Customer;
use Illuminate\Foundation\Testing\RefreshDatabase;

class CustomerTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_be_created(): void
    {
        $customer = Customer::factory()->create([
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'cpf' => '12345678901',
            'balance' => 100.00,
        ]);

        $this->assertDatabaseHas('customers', [
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'cpf' => '12345678901',
        ]);

        $this->assertEquals(100.00, $customer->balance);
    }

    public function test_has_sufficient_balance_returns_true_when_balance_is_enough(): void
    {
        $customer = Customer::factory()->create(['balance' => 100.00]);

        $this->assertTrue($customer->hasSufficientBalance(50.00));
        $this->assertTrue($customer->hasSufficientBalance(100.00));
    }

    public function test_has_sufficient_balance_returns_false_when_balance_is_insufficient(): void
    {
        $customer = Customer::factory()->create(['balance' => 50.00]);

        $this->assertFalse($customer->hasSufficientBalance(100.00));
    }

    public function test_add_credit_increases_balance(): void
    {
        $customer = Customer::factory()->create(['balance' => 100.00]);

        $customer->addCredit(50.00);

        $this->assertEquals(150.00, $customer->fresh()->balance);
    }

    public function test_deduct_debit_decreases_balance(): void
    {
        $customer = Customer::factory()->create(['balance' => 100.00]);

        $customer->deductDebit(30.00);

        $this->assertEquals(70.00, $customer->fresh()->balance);
    }

    public function test_customer_has_transactions_relationship(): void
    {
        $customer = Customer::factory()
            ->hasTransactions(3)
            ->create();

        $this->assertCount(3, $customer->transactions);
    }
}
