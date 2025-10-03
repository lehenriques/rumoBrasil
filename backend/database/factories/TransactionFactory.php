<?php

namespace Database\Factories;

use App\Models\Customer;
use App\Models\Transaction;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Transaction>
 */
class TransactionFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = Transaction::class;
    
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $type = $this->faker->randomElement([Transaction::TYPE_CREDIT, Transaction::TYPE_DEBIT]);
        $amount = $this->faker->randomFloat(2, 10, 1000);
        $balanceBefore = $this->faker->randomFloat(2, 0, 5000);

        $balanceAfter = $type === Transaction::TYPE_CREDIT
            ? $balanceBefore + $amount
            : max(0, $balanceBefore - $amount); // Prevent negative balance

        return [
            'customer_id' => Customer::factory(),
            'type' => $type,
            'amount' => $amount,
            'balance_before' => $balanceBefore,
            'balance_after' => $balanceAfter,
            'description' => $this->faker->optional()->sentence(),
        ];
    }

    /**
     * Indicate that the transaction is a credit.
     */
    public function credit(): self
    {
        return $this->state(fn (array $attributes) => [
            'type' => Transaction::TYPE_CREDIT,
        ]);
    }

    /**
     * Indicate that the transaction is a debit.
     */
    public function debit(): self
    {
        return $this->state(fn (array $attributes) => [
            'type' => Transaction::TYPE_DEBIT,
        ]);
    }
}
