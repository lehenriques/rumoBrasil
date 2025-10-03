<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Casts\Attribute; 
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;


class Customer extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<string>
     */
    protected $fillable = [
        'name',
        'email',
        'cpf',
        'phone',
        'balance',
    ];

    /**
     * The attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'balance' => 'decimal:2',
        ];
    }

    /**
     * Get all transactions for the customer.
     */
    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    /**
     * Check if customer has sufficient balance for a debit.
     */
    public function hasSufficientBalance(float $amount): bool
    {
        return $this->balance >= $amount;
    }

    /**
     * Add credit to customer balance.
     */
    public function addCredit(float $amount): void
    {
        $this->balance += $amount;
        $this->save();
    }

    /**
     * Deduct debit from customer balance.
     */
    public function deductDebit(float $amount): void
    {
        $this->balance -= $amount;
        $this->save();
    }



    /**
     * Get the CPF attribute for the user.
     *
     * This accessor allows for custom retrieval or formatting of the user's CPF (Cadastro de Pessoas Físicas).
     *
     * @return \Illuminate\Database\Eloquent\Casts\Attribute
     */
    protected function cpf(): Attribute
    {
        return new Attribute(
            get: fn (string|null $value) => $value ? decrypt($value) : null,
            set: fn (string|null $value) => encrypt($value),
        );
    }
}
