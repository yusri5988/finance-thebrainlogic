<?php

namespace App\Http\Controllers;

use App\Models\Quotation;
use App\Models\QuotationItem;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Client;
use App\Services\ProcessLogger;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class QuotationController extends Controller
{
    public function index(Request $request): Response
    {
        ProcessLogger::start('Quotation', 'List Quotations', 'fetch_data');
        $query = Quotation::with('client')->orderBy('created_at', 'desc');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('quotation_number', 'like', "%{$search}%")
                  ->orWhere('customer_name', 'like', "%{$search}%")
                  ->orWhere('status', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $quotations = $query->paginate(10)->withQueryString();

        ProcessLogger::success('Quotation', 'List Quotations', 'fetch_data');
        ProcessLogger::completed('Quotation', 'List Quotations');

        return Inertia::render('Quotations/Index', [
            'quotations' => $quotations,
            'filters'    => $request->only(['search', 'status']),
        ]);
    }

    public function create(): Response
    {
        $clients = Client::where('is_active', true)->orderBy('name')->get(['id', 'name', 'email', 'address']);

        return Inertia::render('Quotations/Create', [
            'clients' => $clients,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        ProcessLogger::start('Quotation', 'Create Quotation', 'validate_input');
        $request->validate([
            'client_id'        => 'nullable|exists:clients,id',
            'customer_name'    => 'required|string|max:255',
            'customer_email'   => 'nullable|email|max:255',
            'customer_address' => 'nullable|string|max:500',
            'issue_date'       => 'required|date',
            'valid_until'      => 'required|date|after_or_equal:issue_date',
            'tax_rate'         => 'required|numeric|min:0|max:100',
            'discount'         => 'required|numeric|min:0',
            'notes'            => 'nullable|string|max:1000',
            'items'            => 'required|array|min:1',
            'items.*.description' => 'required|string|max:255',
            'items.*.quantity'    => 'required|numeric|min:0.01',
            'items.*.unit_price'  => 'required|numeric|min:0',
        ]);

        ProcessLogger::success('Quotation', 'Create Quotation', 'validate_input');

        $quotationNumber = null;
        try {
            DB::transaction(function () use ($request, &$quotationNumber) {
                $year  = date('Y', strtotime($request->issue_date));
                $count = Quotation::whereYear('issue_date', $year)->count() + 1;
                $quotationNumber = 'QUO-' . $year . '-' . str_pad($count, 4, '0', STR_PAD_LEFT);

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

                $taxRate    = $request->tax_rate;
                $taxAmount  = round($subtotal * ($taxRate / 100), 2);
                $discount   = $request->discount;
                $total      = max(0, round($subtotal + $taxAmount - $discount, 2));

                $quotation = Quotation::create([
                    'client_id'        => $request->client_id,
                    'quotation_number' => $quotationNumber,
                    'customer_name'    => $request->customer_name,
                    'customer_email'   => $request->customer_email,
                    'customer_address' => $request->customer_address,
                    'issue_date'       => $request->issue_date,
                    'valid_until'      => $request->valid_until,
                    'subtotal'         => $subtotal,
                    'tax_rate'         => $taxRate,
                    'tax_amount'       => $taxAmount,
                    'discount'         => $discount,
                    'total_amount'     => $total,
                    'status'           => 'Draft',
                    'notes'            => $request->notes,
                ]);

                foreach ($itemsData as $itemData) {
                    $quotation->items()->create($itemData);
                }
            });
            ProcessLogger::success('Quotation', 'Create Quotation', 'process_transaction');
        } catch (\Throwable $e) {
            ProcessLogger::logException('Quotation', 'Create Quotation', 'process_transaction', $e);
            throw $e;
        }

        ProcessLogger::completed('Quotation', 'Create Quotation', [
            'quotation_number' => $quotationNumber,
            'customer_name' => $request->customer_name,
        ]);

        return redirect()->route('quotations.index')->with('success', 'Sebut harga berjaya dibuat.');
    }

    public function show(Quotation $quotation): Response
    {
        $quotation->load(['items', 'client']);

        return Inertia::render('Quotations/Show', [
            'quotation' => $quotation,
        ]);
    }

    public function edit(Quotation $quotation): Response
    {
        if (!in_array($quotation->status, ['Draft', 'Sent'])) {
            ProcessLogger::warning('Quotation', 'Edit Quotation', 'check_status', 'Quotation cannot be edited');
            return redirect()->route('quotations.show', $quotation->id)
                ->with('error', 'Sebut harga yang telah diluluskan atau ditukar tidak boleh diedit.');
        }

        $quotation->load('items');
        $clients = Client::where('is_active', true)->orderBy('name')->get(['id', 'name', 'email', 'address']);

        return Inertia::render('Quotations/Edit', [
            'quotation' => $quotation,
            'clients'   => $clients,
        ]);
    }

    public function update(Request $request, Quotation $quotation): RedirectResponse
    {
        ProcessLogger::start('Quotation', 'Update Quotation', 'check_status');
        if (!in_array($quotation->status, ['Draft', 'Sent'])) {
            ProcessLogger::warning('Quotation', 'Update Quotation', 'check_status', 'Quotation cannot be edited');
            return redirect()->back()->with('error', 'Sebut harga ini tidak boleh diedit.');
        }
        ProcessLogger::success('Quotation', 'Update Quotation', 'check_status');

        ProcessLogger::success('Quotation', 'Update Quotation', 'validate_input');
        $request->validate([
            'client_id'        => 'nullable|exists:clients,id',
            'customer_name'    => 'required|string|max:255',
            'customer_email'   => 'nullable|email|max:255',
            'customer_address' => 'nullable|string|max:500',
            'issue_date'       => 'required|date',
            'valid_until'      => 'required|date|after_or_equal:issue_date',
            'tax_rate'         => 'required|numeric|min:0|max:100',
            'discount'         => 'required|numeric|min:0',
            'status'           => 'required|in:Draft,Sent,Approved,Rejected',
            'notes'            => 'nullable|string|max:1000',
            'items'            => 'required|array|min:1',
            'items.*.description' => 'required|string|max:255',
            'items.*.quantity'    => 'required|numeric|min:0.01',
            'items.*.unit_price'  => 'required|numeric|min:0',
        ]);
        ProcessLogger::success('Quotation', 'Update Quotation', 'validate_input');

        try {
            DB::transaction(function () use ($request, $quotation) {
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

                $taxRate   = $request->tax_rate;
                $taxAmount = round($subtotal * ($taxRate / 100), 2);
                $discount  = $request->discount;
                $total     = max(0, round($subtotal + $taxAmount - $discount, 2));

                $quotation->update([
                    'client_id'        => $request->client_id,
                    'customer_name'    => $request->customer_name,
                    'customer_email'   => $request->customer_email,
                    'customer_address' => $request->customer_address,
                    'issue_date'       => $request->issue_date,
                    'valid_until'      => $request->valid_until,
                    'subtotal'         => $subtotal,
                    'tax_rate'         => $taxRate,
                    'tax_amount'       => $taxAmount,
                    'discount'         => $discount,
                    'total_amount'     => $total,
                    'status'           => $request->status,
                    'notes'            => $request->notes,
                ]);

                // Replace semua items
                $quotation->items()->delete();
                foreach ($itemsData as $itemData) {
                    $quotation->items()->create($itemData);
                }
            });
            ProcessLogger::success('Quotation', 'Update Quotation', 'process_transaction');
        } catch (\Throwable $e) {
            ProcessLogger::logException('Quotation', 'Update Quotation', 'process_transaction', $e);
            throw $e;
        }

        ProcessLogger::completed('Quotation', 'Update Quotation', [
            'quotation_id' => $quotation->id,
            'quotation_number' => $quotation->quotation_number,
        ]);

        return redirect()->route('quotations.show', $quotation->id)->with('success', 'Sebut harga berjaya dikemaskini.');
    }

    public function destroy(Quotation $quotation): RedirectResponse
    {
        ProcessLogger::start('Quotation', 'Delete Quotation', 'check_status');
        if ($quotation->status === 'Converted') {
            ProcessLogger::warning('Quotation', 'Delete Quotation', 'check_status', 'Cannot delete converted quotation');
            return redirect()->back()->with('error', 'Sebut harga yang telah ditukar ke invois tidak boleh dipadam.');
        }
        ProcessLogger::success('Quotation', 'Delete Quotation', 'check_status');

        ProcessLogger::success('Quotation', 'Delete Quotation', 'delete_data');
        $quotation->items()->delete();
        $quotation->delete();
        ProcessLogger::success('Quotation', 'Delete Quotation', 'delete_data');

        ProcessLogger::completed('Quotation', 'Delete Quotation', [
            'quotation_id' => $quotation->id,
            'quotation_number' => $quotation->quotation_number,
        ]);

        return redirect()->route('quotations.index')->with('success', 'Sebut harga berjaya dipadam.');
    }

    public function convertToInvoice(Quotation $quotation): RedirectResponse
    {
        ProcessLogger::start('Quotation', 'Convert Quotation to Invoice', 'check_status');
        if ($quotation->status === 'Converted') {
            ProcessLogger::warning('Quotation', 'Convert Quotation to Invoice', 'check_status', 'Already converted');
            return redirect()->back()->with('error', 'Sebut harga ini telah pun ditukar ke invois.');
        }
        ProcessLogger::success('Quotation', 'Convert Quotation to Invoice', 'check_status');

        $invoice = null;
        try {
            $invoice = DB::transaction(function () use ($quotation) {
                $quotation->load('items');

                $year  = date('Y', strtotime($quotation->issue_date));
                $count = Invoice::whereYear('issue_date', $year)->count() + 1;
                $invoiceNumber = 'INV-' . $year . '-' . str_pad($count, 4, '0', STR_PAD_LEFT);

                $dueDate = now()->addDays(30)->format('Y-m-d');

                $invoice = Invoice::create([
                    'client_id'        => $quotation->client_id,
                    'quotation_id'     => $quotation->id,
                    'invoice_number'   => $invoiceNumber,
                    'customer_name'    => $quotation->customer_name,
                    'customer_email'   => $quotation->customer_email,
                    'customer_address' => $quotation->customer_address,
                    'issue_date'       => now()->format('Y-m-d'),
                    'due_date'         => $dueDate,
                    'subtotal'         => $quotation->subtotal,
                    'tax_rate'         => $quotation->tax_rate,
                    'tax_amount'       => $quotation->tax_amount,
                    'discount'         => $quotation->discount,
                    'total_amount'     => $quotation->total_amount,
                    'status'           => 'Unpaid',
                    'notes'            => $quotation->notes,
                ]);

                foreach ($quotation->items as $item) {
                    $invoice->items()->create([
                        'description' => $item->description,
                        'quantity'    => $item->quantity,
                        'unit_price'  => $item->unit_price,
                        'total'       => $item->total,
                    ]);
                }

                $quotation->update(['status' => 'Converted']);

                return $invoice;
            });
            ProcessLogger::success('Quotation', 'Convert Quotation to Invoice', 'process_conversion');
        } catch (\Throwable $e) {
            ProcessLogger::logException('Quotation', 'Convert Quotation to Invoice', 'process_conversion', $e);
            throw $e;
        }

        ProcessLogger::completed('Quotation', 'Convert Quotation to Invoice', [
            'quotation_number' => $quotation->quotation_number,
            'invoice_number' => $invoice->invoice_number,
        ]);

        return redirect()->route('invoices.show', $invoice->id)
            ->with('success', 'Sebut harga berjaya ditukar ke Invois ' . $invoice->invoice_number . '.');
    }

    public function downloadPdf(Quotation $quotation)
    {
        ProcessLogger::start('Quotation', 'Download Quotation PDF', 'load_data');
        $quotation->load(['items', 'client']);
        ProcessLogger::success('Quotation', 'Download Quotation PDF', 'generate_pdf');
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.quotation', compact('quotation'));
        ProcessLogger::success('Quotation', 'Download Quotation PDF', 'generate_pdf');
        ProcessLogger::completed('Quotation', 'Download Quotation PDF', [
            'quotation_number' => $quotation->quotation_number,
        ]);
        return $pdf->download($quotation->quotation_number . '.pdf');
    }
}
