<?php

namespace App\Services;

use App\Exceptions\InsufficientBalanceException;
use App\Models\Customer;
use App\Models\Transaction;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class TransactionService
{
    /**
     * Get all transactions paginated.
     */
    public function getAllTransactions(): LengthAwarePaginator
    {
        return Transaction::with('customer')
            ->latest()
            ->paginate(15);
    }

    /**
     * Create a new transaction.
     *
     * @throws InsufficientBalanceException
     */
    public function createTransaction(
        int $customerId,
        string $type,
        float $amount,
        ?string $description = null
    ): Transaction {
        return DB::transaction(function () use ($customerId, $type, $amount, $description) {
            $customer = Customer::lockForUpdate()->findOrFail($customerId);

            // Validate debit transactions
            if ($type === Transaction::TYPE_DEBIT && !$customer->hasSufficientBalance($amount)) {
                throw new InsufficientBalanceException(
                    sprintf(
                        "Insufficient balance. Current balance: %.2f, Required: %.2f",
                        $customer->balance,
                        $amount
                    )
                );
            }

            $balanceBefore = $customer->balance;

            // Create transaction record
            $transaction = Transaction::create([
                'customer_id' => $customer->id,
                'type' => $type,
                'amount' => $amount,
                'balance_before' => $balanceBefore,
                'balance_after' => $this->calculateNewBalance($balanceBefore, $type, $amount),
                'description' => $description,
            ]);

            // Update customer balance
            $this->updateCustomerBalance($customer, $type, $amount);

            return $transaction->load('customer');
        });
    }

    /**
     * Calculate new balance based on transaction type.
     */
    protected function calculateNewBalance(float $currentBalance, string $type, float $amount): float
    {
        return $type === Transaction::TYPE_CREDIT
            ? $currentBalance + $amount
            : $currentBalance - $amount;
    }

    /**
     * Update customer balance based on transaction type.
     */
    protected function updateCustomerBalance(Customer $customer, string $type, float $amount): void
    {
        if ($type === Transaction::TYPE_CREDIT) {
            $customer->addCredit($amount);
        } else {
            $customer->deductDebit($amount);
        }
    }
}