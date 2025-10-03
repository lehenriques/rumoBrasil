<?php

namespace App\Exceptions;

use Exception;

class InsufficientBalanceException extends Exception
{
     /**
     * Render the exception as an HTTP response.
     */
    public function render()
    {
        return response()->json([
            'message' => $this->getMessage(),
            'error' => 'insufficient_balance'
        ], 422);
    }
}
