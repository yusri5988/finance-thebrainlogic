<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('sales', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invoice_id')->nullable()->constrained('invoices')->nullOnDelete();
            $table->string('sale_number')->unique();
            $table->string('customer_name');
            $table->string('description');
            $table->decimal('amount', 15, 2);
            $table->date('sale_date');
            $table->string('payment_method')->default('Bank Transfer'); // Cash, Bank Transfer, Card, etc.
            $table->string('status')->default('Received'); // Received, Pending
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sales');
    }
};
