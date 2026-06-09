<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Invoice;
use App\Models\Expense;
use App\Models\Receipt;
use App\Models\PaymentVoucher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PdfDownloadTest extends TestCase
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
     * Test user can download invoice PDF.
     */
    public function test_user_can_download_invoice_pdf(): void
    {
        $invoice = Invoice::create([
            'invoice_number' => 'INV-2026-0001',
            'customer_name' => 'Test Customer',
            'customer_email' => 'customer@test.com',
            'issue_date' => '2026-06-01',
            'due_date' => '2026-06-15',
            'subtotal' => 1000.00,
            'tax_amount' => 60.00,
            'discount' => 0.00,
            'total_amount' => 1060.00,
            'status' => 'Unpaid',
        ]);

        // Add an item to the invoice
        $invoice->items()->create([
            'description' => 'Consulting Services',
            'quantity' => 1,
            'unit_price' => 1000.00,
            'total' => 1000.00,
        ]);

        $response = $this->actingAs($this->user)->get(route('invoices.download', $invoice->id));

        $response->assertStatus(200);
        $response->assertHeader('Content-Type', 'application/pdf');
    }

    /**
     * Test user can download receipt PDF.
     */
    public function test_user_can_download_receipt_pdf(): void
    {
        $invoice = Invoice::create([
            'invoice_number' => 'INV-2026-0002',
            'customer_name' => 'Test Customer',
            'customer_email' => 'customer@test.com',
            'issue_date' => '2026-06-01',
            'due_date' => '2026-06-15',
            'subtotal' => 1000.00,
            'tax_amount' => 60.00,
            'discount' => 0.00,
            'total_amount' => 1060.00,
            'status' => 'Paid',
        ]);

        $receipt = Receipt::create([
            'invoice_id' => $invoice->id,
            'receipt_number' => 'RCP-2026-0001',
            'amount_received' => 1060.00,
            'payment_date' => '2026-06-02',
            'payment_method' => 'Bank Transfer',
            'reference_number' => 'REF-889911',
        ]);

        $response = $this->actingAs($this->user)->get(route('receipts.download', $receipt->id));

        $response->assertStatus(200);
        $response->assertHeader('Content-Type', 'application/pdf');
    }

    /**
     * Test user can download payment voucher PDF.
     */
    public function test_user_can_download_payment_voucher_pdf(): void
    {
        $expense = Expense::create([
            'expense_number' => 'EXP-2026-0001',
            'vendor_name' => 'DigitalOcean',
            'category' => 'Cloud Hosting',
            'description' => 'VPS Droplet charges',
            'amount' => 150.00,
            'expense_date' => '2026-06-01',
            'payment_method' => 'Credit Card',
            'status' => 'Paid',
        ]);

        $voucher = PaymentVoucher::create([
            'expense_id' => $expense->id,
            'voucher_number' => 'PV-2026-0001',
            'payee_name' => $expense->vendor_name,
            'amount_paid' => $expense->amount,
            'payment_date' => '2026-06-02',
            'payment_method' => 'Credit Card',
            'reference_number' => 'REF-998822',
            'description' => 'Payment for server hosting',
            'approved_by' => 'Finance Manager',
        ]);

        $response = $this->actingAs($this->user)->get(route('vouchers.download', $voucher->id));

        $response->assertStatus(200);
        $response->assertHeader('Content-Type', 'application/pdf');
    }
}
