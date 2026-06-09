<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Expense extends Model
{
    protected $fillable = [
        'expense_number',
        'vendor_name',
        'category',
        'description',
        'amount',
        'expense_date',
        'payment_method',
        'status',
    ];

    protected $casts = [
        'expense_date' => 'date',
        'amount' => 'decimal:2',
    ];

    public function paymentVoucher(): HasOne
    {
        return $this->hasOne(PaymentVoucher::class);
    }
}
