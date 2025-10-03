<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Customer;
use Illuminate\Foundation\Testing\WithFaker;
use Illuminate\Foundation\Testing\RefreshDatabase;

class CustomerTest extends TestCase
{
    use RefreshDatabase;

    protected function authenticatedAdmin(): string
    {
        $admin = User::factory()->create(['is_admin' => true]);
        return $admin->createToken('auth_token')->plainTextToken;
    }

    public function test_admin_can_list_customers(): void
    {
        $token = $this->authenticatedAdmin();
        Customer::factory()->count(5)->create();

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/customers');

        $response->assertStatus(200)
            ->assertJsonCount(5, 'data');
    }

    public function test_admin_can_create_customer(): void
    {
        $token = $this->authenticatedAdmin();

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/customers', [
                'name' => 'John Doe',
                'email' => 'john@example.com',
                'cpf' => '12345678901',
                'phone' => '11999999999',
            ]);

        $response->assertStatus(201)
            ->assertJson([
                'message' => 'Customer created successfully',
                'data' => [
                    'name' => 'John Doe',
                    'email' => 'john@example.com',
                    'cpf' => '12345678901',
                    'balance' => '0.00',
                ]
            ]);

        $this->assertDatabaseHas('customers', [
            'email' => 'john@example.com',
            'cpf' => '12345678901',
        ]);
    }

    public function test_customer_creation_fails_with_duplicate_email(): void
    {
        $token = $this->authenticatedAdmin();
        Customer::factory()->create(['email' => 'john@example.com']);

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/customers', [
                'name' => 'Jane Doe',
                'email' => 'john@example.com',
                'cpf' => '98765432109',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_customer_creation_fails_with_duplicate_cpf(): void
    {
        $token = $this->authenticatedAdmin();
        Customer::factory()->create(['cpf' => '12345678901']);

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/customers', [
                'name' => 'Jane Doe',
                'email' => 'jane@example.com',
                'cpf' => '12345678901',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['cpf']);
    }

    public function test_admin_can_view_customer_with_transaction_history(): void
    {
        $token = $this->authenticatedAdmin();
        $customer = Customer::factory()
            ->hasTransactions(3)
            ->create();

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson("/api/customers/{$customer->id}");

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'id',
                    'name',
                    'email',
                    'balance',
                    'transactions',
                    'transactions_summary' => [
                        'total_credits',
                        'total_debits',
                        'total_transactions',
                    ]
                ]
            ]);
    }

    public function test_admin_can_update_customer(): void
    {
        $token = $this->authenticatedAdmin();
        $customer = Customer::factory()->create(['name' => 'Old Name']);

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->putJson("/api/customers/{$customer->id}", [
                'name' => 'New Name',
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'message' => 'Customer updated successfully',
                'data' => [
                    'name' => 'New Name',
                ]
            ]);
    }

    public function test_admin_can_delete_customer(): void
    {
        $token = $this->authenticatedAdmin();
        $customer = Customer::factory()->create();

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->deleteJson("/api/customers/{$customer->id}");

        $response->assertStatus(200)
            ->assertJson([
                'message' => 'Customer deleted successfully'
            ]);

        $this->assertSoftDeleted('customers', ['id' => $customer->id]);
    }

    public function test_unauthenticated_user_cannot_access_customers(): void
    {
        $response = $this->getJson('/api/customers');

        $response->assertStatus(401);
    }

    public function test_non_admin_cannot_access_customers(): void
    {
        $user = User::factory()->create(['is_admin' => false]);
        $token = $user->createToken('auth_token')->plainTextToken;

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/customers');

        $response->assertStatus(403);
    }
}
