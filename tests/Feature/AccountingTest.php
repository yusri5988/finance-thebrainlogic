<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Invoice;
use App\Models\Expense;
use App\Models\Sale;
use App\Models\Receipt;
use App\Models\PaymentVoucher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AccountingTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        
        $this->user = User::factory()->create([
            'name' => 'Finance Admin',
            'email' => 'admin@itcompany.com',
        ]);
    }

    /**
     * Test creating an invoice with multiple items.
     */
    public function test_user_can_create_invoice_with_items(): void
    {
        $response = $this->actingAs($this->user)->post(route('invoices.store'), [
            'customer_name' => 'Acme IT Corp',
            'customer_email' => 'finance@acmeit.com',
            'customer_address' => '456 Cyber Tower, Cyberjaya',
            'issue_date' => '2026-06-01',
            'due_date' => '2026-06-15',
            'tax_rate' => 6.00,
            'discount' => 100.00,
            'notes' => 'Custom software delivery.',
            'items' => [
                [
                    'description' => 'Development of API backend',
                    'quantity' => 1,
                    'unit_price' => 5000.00,
                ],
                [
                    'description' => 'AWS Cloud Migration consultation',
                    'quantity' => 2,
                    'unit_price' => 1000.00,
                ],
            ]
        ]);

        $response->assertRedirect(route('invoices.index'));
        $this->assertDatabaseHas('invoices', [
            'customer_name' => 'Acme IT Corp',
            'subtotal' => 7000.00, // 5000 + 2000
            'tax_amount' => 420.00, // 6% of 7000
            'discount' => 100.00,
            'total_amount' => 7320.00, // 7000 + 420 - 100
            'status' => 'Unpaid',
        ]);

        $this->assertDatabaseHas('invoice_items', [
            'description' => 'Development of API backend',
            'total' => 5000.00,
        ]);
    }

    /**
     * Test generating a receipt from an unpaid invoice.
     */
    public function test_user_can_generate_receipt_from_invoice(): void
    {
        $invoice = Invoice::create([
            'invoice_number' => 'INV-2026-9999',
            'customer_name' => 'Global IT Corp',
            'customer_email' => 'billing@globalit.com',
            'issue_date' => '2026-06-01',
            'due_date' => '2026-06-15',
            'subtotal' => 3000.00,
            'tax_amount' => 0.00,
            'discount' => 0.00,
            'total_amount' => 3000.00,
            'status' => 'Unpaid',
        ]);

        $response = $this->actingAs($this->user)->post(route('invoices.receipt', $invoice->id), [
            'payment_method' => 'Bank Transfer',
            'reference_number' => 'REF-12345678',
            'payment_date' => '2026-06-02',
        ]);

        $response->assertRedirect(route('invoices.show', $invoice->id));
        
        // Assert invoice status is updated
        $this->assertEquals('Paid', $invoice->fresh()->status);

        // Assert sale and receipt were created
        $this->assertDatabaseHas('sales', [
            'invoice_id' => $invoice->id,
            'amount' => 3000.00,
            'status' => 'Received',
        ]);

        $this->assertDatabaseHas('receipts', [
            'invoice_id' => $invoice->id,
            'amount_received' => 3000.00,
            'reference_number' => 'REF-12345678',
        ]);
    }

    /**
     * Test creating a direct sale automatically generates a receipt.
     */
    public function test_direct_sale_auto_generates_receipt(): void
    {
        $response = $this->actingAs($this->user)->post(route('sales.store'), [
            'customer_name' => 'Wong Retail',
            'description' => 'Retail Web Hosting setup',
            'amount' => 500.00,
            'sale_date' => '2026-06-01',
            'payment_method' => 'Credit Card',
            'status' => 'Received',
            'reference_number' => 'STRIPE-99901',
        ]);

        $response->assertRedirect(route('sales.index'));

        // Assert sale is created
        $this->assertDatabaseHas('sales', [
            'customer_name' => 'Wong Retail',
            'amount' => 500.00,
            'status' => 'Received',
        ]);

        // Assert receipt is created
        $this->assertDatabaseHas('receipts', [
            'amount_received' => 500.00,
            'reference_number' => 'STRIPE-99901',
        ]);
    }

    /**
     * Test creating a payment voucher from an unpaid expense.
     */
    public function test_user_can_create_payment_voucher_from_expense(): void
    {
        $expense = Expense::create([
            'expense_number' => 'EXP-2026-9999',
            'vendor_name' => 'DigitalOcean',
            'category' => 'Cloud Hosting',
            'description' => 'VPS Droplet charges',
            'amount' => 150.00,
            'expense_date' => '2026-06-01',
            'payment_method' => 'Credit Card',
            'status' => 'Unpaid',
        ]);

        $response = $this->actingAs($this->user)->post(route('vouchers.store'), [
            'expense_id' => $expense->id,
            'payment_date' => '2026-06-02',
            'payment_method' => 'Bank Transfer',
            'reference_number' => 'PVREF-7729',
            'description' => 'Settlement for VPS Hosting invoice',
            'approved_by' => 'Finance Director',
        ]);

        $response->assertRedirect(route('vouchers.index'));

        // Assert expense status is updated
        $this->assertEquals('Paid', $expense->fresh()->status);

        // Assert payment voucher is created
        $this->assertDatabaseHas('payment_vouchers', [
            'expense_id' => $expense->id,
            'amount_paid' => 150.00,
            'reference_number' => 'PVREF-7729',
            'approved_by' => 'Finance Director',
        ]);
    }
}
