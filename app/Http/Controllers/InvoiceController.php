<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Sale;
use App\Models\Receipt;
use App\Models\Client;
use App\Services\ProcessLogger;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class InvoiceController extends Controller
{
    public function index(): Response
    {
        ProcessLogger::start('Invoice', 'List Invoices', 'fetch_data');
        $invoices = Invoice::with('client')->orderBy('created_at', 'desc')->paginate(10);

        ProcessLogger::success('Invoice', 'List Invoices', 'fetch_data');
        ProcessLogger::completed('Invoice', 'List Invoices');

        return Inertia::render('Invoices/Index', [
            'invoices' => $invoices,
        ]);
    }

    public function create(): Response
    {
        $clients = Client::where('is_active', true)->orderBy('name')->get(['id', 'name', 'email', 'address']);

        return Inertia::render('Invoices/Create', [
            'clients' => $clients,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        ProcessLogger::start('Invoice', 'Create Invoice', 'validate_input');
        $request->validate([
            'client_id'        => 'nullable|exists:clients,id',
            'customer_name'    => 'required|string|max:255',
            'customer_email'   => 'required|email|max:255',
            'customer_address' => 'nullable|string|max:500',
            'issue_date'       => 'required|date',
            'due_date'         => 'required|date|after_or_equal:issue_date',
            'tax_rate'         => 'required|numeric|min:0|max:100',
            'discount'         => 'required|numeric|min:0',
            'notes'            => 'nullable|string|max:1000',
            'items'            => 'required|array|min:1',
            'items.*.description' => 'required|string|max:255',
            'items.*.quantity'    => 'required|numeric|min:0.01',
            'items.*.unit_price'  => 'required|numeric|min:0.01',
        ]);

        ProcessLogger::success('Invoice', 'Create Invoice', 'validate_input');

        $invoiceNumber = null;
        try {
            DB::transaction(function () use ($request, &$invoiceNumber) {
                $year  = date('Y', strtotime($request->issue_date));
                $count = Invoice::whereYear('issue_date', $year)->count() + 1;
                $invoiceNumber = 'INV-' . $year . '-' . str_pad($count, 4, '0', STR_PAD_LEFT);

                $subtotal  = 0;
                $itemsData = [];

                foreach ($request->items as $item) {
                    $itemTotal  = round($item['quantity'] * $item['unit_price'], 2);
                    $subtotal  += $itemTotal;
                    $itemsData[] = [
                        'description' => $item['description'],
                        'quantity'    => $item['quantity'],
                        'unit_price'  => $item['unit_price'],
                        'total'       => $itemTotal,
                    ];
                }

                $taxRate     = $request->tax_rate;
                $taxAmount   = round($subtotal * ($taxRate / 100), 2);
                $discount    = $request->discount;
                $totalAmount = max(0, round($subtotal + $taxAmount - $discount, 2));

                $invoice = Invoice::create([
                    'client_id'        => $request->client_id,
                    'invoice_number'   => $invoiceNumber,
                    'customer_name'    => $request->customer_name,
                    'customer_email'   => $request->customer_email,
                    'customer_address' => $request->customer_address,
                    'issue_date'       => $request->issue_date,
                    'due_date'         => $request->due_date,
                    'subtotal'         => $subtotal,
                    'tax_rate'         => $taxRate,
                    'tax_amount'       => $taxAmount,
                    'discount'         => $discount,
                    'total_amount'     => $totalAmount,
                    'status'           => 'Unpaid',
                    'notes'            => $request->notes,
                ]);

                foreach ($itemsData as $itemData) {
                    $invoice->items()->create($itemData);
                }
            });
            ProcessLogger::success('Invoice', 'Create Invoice', 'process_transaction');
        } catch (\Throwable $e) {
            ProcessLogger::logException('Invoice', 'Create Invoice', 'process_transaction', $e);
            throw $e;
        }

        ProcessLogger::completed('Invoice', 'Create Invoice', [
            'invoice_number' => $invoiceNumber,
            'customer_name' => $request->customer_name,
        ]);

        return redirect()->route('invoices.index')->with('success', 'Invois berjaya dibuat.');
    }

    public function show(Invoice $invoice): Response
    {
        $invoice->load(['items', 'receipt', 'sale', 'client', 'quotation']);
        return Inertia::render('Invoices/Show', [
            'invoice' => $invoice,
        ]);
    }

    public function edit(Invoice $invoice): Response
    {
        if ($invoice->status === 'Paid') {
            ProcessLogger::warning('Invoice', 'Edit Invoice', 'check_status', 'Cannot edit paid invoice');
            return redirect()->route('invoices.show', $invoice->id)
                ->with('error', 'Invois yang telah dibayar tidak boleh diedit.');
        }

        $invoice->load('items');
        $clients = Client::where('is_active', true)->orderBy('name')->get(['id', 'name', 'email', 'address']);

        return Inertia::render('Invoices/Edit', [
            'invoice' => $invoice,
            'clients' => $clients,
        ]);
    }

    public function update(Request $request, Invoice $invoice): RedirectResponse
    {
        ProcessLogger::start('Invoice', 'Update Invoice', 'check_status');
        if ($invoice->status === 'Paid') {
            ProcessLogger::warning('Invoice', 'Update Invoice', 'check_status', 'Cannot edit paid invoice');
            return redirect()->back()->with('error', 'Invois yang telah dibayar tidak boleh diedit.');
        }
        ProcessLogger::success('Invoice', 'Update Invoice', 'check_status');

        ProcessLogger::success('Invoice', 'Update Invoice', 'validate_input');
        $request->validate([
            'client_id'        => 'nullable|exists:clients,id',
            'customer_name'    => 'required|string|max:255',
            'customer_email'   => 'required|email|max:255',
            'customer_address' => 'nullable|string|max:500',
            'issue_date'       => 'required|date',
            'due_date'         => 'required|date|after_or_equal:issue_date',
            'tax_rate'         => 'required|numeric|min:0|max:100',
            'discount'         => 'required|numeric|min:0',
            'notes'            => 'nullable|string|max:1000',
            'items'            => 'required|array|min:1',
            'items.*.description' => 'required|string|max:255',
            'items.*.quantity'    => 'required|numeric|min:0.01',
            'items.*.unit_price'  => 'required|numeric|min:0.01',
        ]);
        ProcessLogger::success('Invoice', 'Update Invoice', 'validate_input');

        try {
            DB::transaction(function () use ($request, $invoice) {
                $subtotal  = 0;
                $itemsData = [];

                foreach ($request->items as $item) {
                    $itemTotal  = round($item['quantity'] * $item['unit_price'], 2);
                    $subtotal  += $itemTotal;
                    $itemsData[] = [
                        'description' => $item['description'],
                        'quantity'    => $item['quantity'],
                        'unit_price'  => $item['unit_price'],
                        'total'       => $itemTotal,
                    ];
                }

                $taxRate     = $request->tax_rate;
                $taxAmount   = round($subtotal * ($taxRate / 100), 2);
                $discount    = $request->discount;
                $totalAmount = max(0, round($subtotal + $taxAmount - $discount, 2));

                $invoice->update([
                    'client_id'        => $request->client_id,
                    'customer_name'    => $request->customer_name,
                    'customer_email'   => $request->customer_email,
                    'customer_address' => $request->customer_address,
                    'issue_date'       => $request->issue_date,
                    'due_date'         => $request->due_date,
                    'subtotal'         => $subtotal,
                    'tax_rate'         => $taxRate,
                    'tax_amount'       => $taxAmount,
                    'discount'         => $discount,
                    'total_amount'     => $totalAmount,
                    'notes'            => $request->notes,
                ]);

                $invoice->items()->delete();
                foreach ($itemsData as $itemData) {
                    $invoice->items()->create($itemData);
                }
            });
            ProcessLogger::success('Invoice', 'Update Invoice', 'process_transaction');
        } catch (\Throwable $e) {
            ProcessLogger::logException('Invoice', 'Update Invoice', 'process_transaction', $e);
            throw $e;
        }

        ProcessLogger::completed('Invoice', 'Update Invoice', [
            'invoice_id' => $invoice->id,
            'invoice_number' => $invoice->invoice_number,
        ]);

        return redirect()->route('invoices.show', $invoice->id)->with('success', 'Invois berjaya dikemaskini.');
    }

    public function destroy(Invoice $invoice): RedirectResponse
    {
        ProcessLogger::start('Invoice', 'Delete Invoice', 'check_status');
        if ($invoice->status === 'Paid') {
            ProcessLogger::warning('Invoice', 'Delete Invoice', 'check_status', 'Cannot delete paid invoice');
            return redirect()->back()->with('error', 'Invois yang telah dibayar tidak boleh dipadam.');
        }
        ProcessLogger::success('Invoice', 'Delete Invoice', 'check_status');

        ProcessLogger::success('Invoice', 'Delete Invoice', 'delete_data');
        DB::transaction(function () use ($invoice) {
            $invoice->items()->delete();
            $invoice->delete();
        });
        ProcessLogger::success('Invoice', 'Delete Invoice', 'delete_data');

        ProcessLogger::completed('Invoice', 'Delete Invoice', [
            'invoice_id' => $invoice->id,
            'invoice_number' => $invoice->invoice_number,
        ]);

        return redirect()->route('invoices.index')->with('success', 'Invois berjaya dipadam.');
    }

    public function generateReceipt(Invoice $invoice, Request $request): RedirectResponse
    {
        ProcessLogger::start('Invoice', 'Generate Receipt', 'check_status');
        if ($invoice->status === 'Paid') {
            ProcessLogger::warning('Invoice', 'Generate Receipt', 'check_status', 'Invoice is already paid');
            return redirect()->back()->with('error', 'Invoice is already paid.');
        }
        ProcessLogger::success('Invoice', 'Generate Receipt', 'check_status');

        ProcessLogger::success('Invoice', 'Generate Receipt', 'validate_input');
        $request->validate([
            'payment_method'   => 'required|string|max:100',
            'reference_number' => 'nullable|string|max:100',
            'payment_date'     => 'required|date',
        ]);
        ProcessLogger::success('Invoice', 'Generate Receipt', 'validate_input');

        ProcessLogger::success('Invoice', 'Generate Receipt', 'process_transaction');
        DB::transaction(function () use ($invoice, $request) {
            $year = date('Y', strtotime($request->payment_date));

            $invoice->update(['status' => 'Paid']);

            $saleCount = Sale::whereYear('sale_date', $year)->count() + 1;
            $saleNumber = 'SLS-' . $year . '-' . str_pad($saleCount, 4, '0', STR_PAD_LEFT);

            $sale = Sale::create([
                'invoice_id' => $invoice->id,
                'sale_number' => $saleNumber,
                'customer_name' => $invoice->customer_name,
                'description' => 'Payment received for Invoice ' . $invoice->invoice_number,
                'amount' => $invoice->total_amount,
                'sale_date' => $request->payment_date,
                'payment_method' => $request->payment_method,
                'status' => 'Received',
            ]);

            $receiptCount = Receipt::whereYear('payment_date', $year)->count() + 1;
            $receiptNumber = 'RCP-' . $year . '-' . str_pad($receiptCount, 4, '0', STR_PAD_LEFT);

            Receipt::create([
                'invoice_id' => $invoice->id,
                'sale_id' => $sale->id,
                'receipt_number' => $receiptNumber,
                'amount_received' => $invoice->total_amount,
                'payment_date' => $request->payment_date,
                'payment_method' => $request->payment_method,
                'reference_number' => $request->reference_number,
                'notes' => 'Generated from Invoice ' . $invoice->invoice_number,
            ]);
        });
        ProcessLogger::success('Invoice', 'Generate Receipt', 'process_transaction');

        ProcessLogger::completed('Invoice', 'Generate Receipt', [
            'invoice_id' => $invoice->id,
            'invoice_number' => $invoice->invoice_number,
        ]);

        return redirect()->route('invoices.show', $invoice->id)->with('success', 'Resit berjaya dijana.');
    }

    public function downloadPdf(Invoice $invoice)
    {
        ProcessLogger::start('Invoice', 'Download Invoice PDF', 'load_data');
        $invoice->load(['items', 'receipt', 'sale']);
        ProcessLogger::success('Invoice', 'Download Invoice PDF', 'generate_pdf');
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.invoice', compact('invoice'));
        ProcessLogger::success('Invoice', 'Download Invoice PDF', 'generate_pdf');
        ProcessLogger::completed('Invoice', 'Download Invoice PDF', [
            'invoice_number' => $invoice->invoice_number,
        ]);
        return $pdf->download($invoice->invoice_number . '.pdf');
    }
}
