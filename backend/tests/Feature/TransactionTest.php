<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Customer;
use App\Models\Transaction;
use Illuminate\Foundation\Testing\WithFaker;
use Illuminate\Foundation\Testing\RefreshDatabase;

class TransactionTest extends TestCase
{
    use RefreshDatabase;

    protected function authenticatedAdmin(): string
    {
        $admin = User::factory()->create(['is_admin' => true]);
        return $admin->createToken('auth_token')->plainTextToken;
    }

    public function test_admin_can_list_all_transactions(): void
    {
        $token = $this->authenticatedAdmin();
        $customer = Customer::factory()->create();
        Transaction::factory()->count(5)->create(['customer_id' => $customer->id]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/transactions');

        $response->assertStatus(200)
            ->assertJsonCount(5, 'data');
    }

    public function test_admin_can_create_credit_transaction(): void
    {
        $token = $this->authenticatedAdmin();
        $customer = Customer::factory()->create(['balance' => 100.00]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/transactions', [
                'customer_id' => $customer->id,
                'type' => 'credit',
                'amount' => 50.00,
                'description' => 'Test credit',
            ]);

        $response->assertStatus(201)
            ->assertJson([
                'message' => 'Transaction created successfully',
                'data' => [
                    'type' => 'credit',
                    'amount' => '50.00',
                    'balance_before' => '100.00',
                    'balance_after' => '150.00',
                ]
            ]);

        $this->assertEquals(150.00, $customer->fresh()->balance);
    }

    public function test_admin_can_create_debit_transaction(): void
    {
        $token = $this->authenticatedAdmin();
        $customer = Customer::factory()->create(['balance' => 100.00]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/transactions', [
                'customer_id' => $customer->id,
                'type' => 'debit',
                'amount' => 30.00,
                'description' => 'Test debit',
            ]);

        $response->assertStatus(201)
            ->assertJson([
                'message' => 'Transaction created successfully',
                'data' => [
                    'type' => 'debit',
                    'amount' => '30.00',
                    'balance_before' => '100.00',
                    'balance_after' => '70.00',
                ]
            ]);

        $this->assertEquals(70.00, $customer->fresh()->balance);
    }

    public function test_debit_transaction_fails_when_insufficient_balance(): void
    {
        $token = $this->authenticatedAdmin();
        $customer = Customer::factory()->create(['balance' => 50.00]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/transactions', [
                'customer_id' => $customer->id,
                'type' => 'debit',
                'amount' => 100.00,
            ]);

        $response->assertStatus(422)
            ->assertJson([
                'error' => 'insufficient_balance'
            ]);

        // Balance should remain unchanged
        $this->assertEquals(50.00, $customer->fresh()->balance);
    }

    public function test_transaction_validation_fails_with_invalid_type(): void
    {
        $token = $this->authenticatedAdmin();
        $customer = Customer::factory()->create();

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/transactions', [
                'customer_id' => $customer->id,
                'type' => 'invalid_type',
                'amount' => 50.00,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['type']);
    }

    public function test_transaction_validation_fails_with_negative_amount(): void
    {
        $token = $this->authenticatedAdmin();
        $customer = Customer::factory()->create();

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/transactions', [
                'customer_id' => $customer->id,
                'type' => 'credit',
                'amount' => -10.00,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['amount']);
    }

    public function test_transaction_validation_fails_with_nonexistent_customer(): void
    {
        $token = $this->authenticatedAdmin();

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/transactions', [
                'customer_id' => 99999,
                'type' => 'credit',
                'amount' => 50.00,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['customer_id']);
    }

    public function test_admin_can_list_customer_transactions(): void
    {
        $token = $this->authenticatedAdmin();
        $customer = Customer::factory()->create();
        Transaction::factory()->count(3)->create(['customer_id' => $customer->id]);

        $otherCustomer = Customer::factory()->create();
        Transaction::factory()->count(2)->create(['customer_id' => $otherCustomer->id]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson("/api/customers/{$customer->id}/transactions");

        $response->assertStatus(200)
            ->assertJsonCount(3, 'data');
    }

    public function test_concurrent_transactions_maintain_data_integrity(): void
    {
        $token = $this->authenticatedAdmin();
        $customer = Customer::factory()->create(['balance' => 1000.00]);

        // Simulate concurrent transactions
        $responses = [];
        for ($i = 0; $i < 5; $i++) {
            $responses[] = $this->withHeader('Authorization', 'Bearer ' . $token)
                ->postJson('/api/transactions', [
                    'customer_id' => $customer->id,
                    'type' => 'debit',
                    'amount' => 100.00,
                ]);
        }

        // All should succeed
        foreach ($responses as $response) {
            $response->assertStatus(201);
        }

        // Final balance should be correct
        $this->assertEquals(500.00, $customer->fresh()->balance);
    }
}
