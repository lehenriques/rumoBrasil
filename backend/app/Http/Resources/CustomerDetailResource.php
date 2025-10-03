<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CustomerDetailResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'cpf' => $this->cpf,
            'phone' => $this->phone,
            'balance' => number_format((float)$this->balance, 2, '.', ''),
            'transactions' => TransactionResource::collection($this->whenLoaded('transactions')),
            'transactions_summary' => [
                'total_credits' => number_format((float)$this->transactions()->where('type', 'credit')->sum('amount'), 2, '.', ''),
                'total_debits' => number_format((float)$this->transactions()->where('type', 'debit')->sum('amount'), 2, '.', ''),
                'total_transactions' => $this->transactions()->count(),
            ],
            'created_at' => $this->created_at->toISOString(),
            'updated_at' => $this->updated_at->toISOString(),
        ];
    }
}
