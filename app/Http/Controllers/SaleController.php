<?php

namespace App\Http\Controllers;

use App\Models\Sale;
use App\Models\Receipt;
use App\Services\ProcessLogger;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class SaleController extends Controller
{
    public function index(): Response
    {
        ProcessLogger::start('Sale', 'List Sales', 'fetch_data');
        $sales = Sale::with('invoice')
            ->orderBy('sale_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        ProcessLogger::success('Sale', 'List Sales', 'fetch_data');
        ProcessLogger::completed('Sale', 'List Sales');

        return Inertia::render('Sales/Index', [
            'sales' => $sales,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Sales/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        ProcessLogger::start('Sale', 'Create Sale', 'validate_input');
        $validated = $request->validate([
            'customer_name'  => 'required|string|max:255',
            'description'    => 'required|string|max:500',
            'amount'         => 'required|numeric|min:0.01',
            'sale_date'      => 'required|date',
            'payment_method' => 'required|string|max:100',
            'status'         => 'required|string|in:Received,Pending',
        ]);

        ProcessLogger::success('Sale', 'Create Sale', 'validate_input');

        ProcessLogger::success('Sale', 'Create Sale', 'process_transaction');
        DB::transaction(function () use ($validated, $request) {
            $year      = date('Y', strtotime($validated['sale_date']));
            $count     = Sale::whereYear('sale_date', $year)->count() + 1;
            $saleNumber = 'SLS-' . $year . '-' . str_pad($count, 4, '0', STR_PAD_LEFT);

            $sale = Sale::create(array_merge($validated, [
                'sale_number' => $saleNumber,
            ]));

            ProcessLogger::success('Sale', 'Create Sale', 'create_sale', [
                'sale_number' => $saleNumber,
                'amount' => $validated['amount'],
            ]);

            if ($sale->status === 'Received') {
                $receiptCount  = Receipt::whereYear('payment_date', $year)->count() + 1;
                $receiptNumber = 'RCP-' . $year . '-' . str_pad($receiptCount, 4, '0', STR_PAD_LEFT);

                Receipt::create([
                    'sale_id'          => $sale->id,
                    'receipt_number'   => $receiptNumber,
                    'amount_received'  => $sale->amount,
                    'payment_date'     => $sale->sale_date,
                    'payment_method'   => $sale->payment_method,
                    'reference_number' => $request->input('reference_number'),
                    'notes'            => 'Auto-generated receipt for Direct Sale ' . $sale->sale_number,
                ]);

                ProcessLogger::success('Sale', 'Create Sale', 'generate_receipt', [
                    'receipt_number' => $receiptNumber,
                ]);
            }
        });
        ProcessLogger::success('Sale', 'Create Sale', 'process_transaction');

        ProcessLogger::completed('Sale', 'Create Sale', [
            'customer_name' => $validated['customer_name'],
            'amount' => $validated['amount'],
        ]);

        return redirect()->route('sales.index')->with('success', 'Jualan berjaya ditambah.');
    }

    public function edit(Sale $sale): Response
    {
        return Inertia::render('Sales/Edit', [
            'sale' => $sale,
        ]);
    }

    public function update(Request $request, Sale $sale): RedirectResponse
    {
        ProcessLogger::start('Sale', 'Update Sale', 'validate_input');
        $validated = $request->validate([
            'customer_name'  => 'required|string|max:255',
            'description'    => 'required|string|max:500',
            'amount'         => 'required|numeric|min:0.01',
            'sale_date'      => 'required|date',
            'payment_method' => 'required|string|max:100',
            'status'         => 'required|string|in:Received,Pending',
        ]);

        ProcessLogger::success('Sale', 'Update Sale', 'validate_input');

        try {
            DB::transaction(function () use ($sale, $validated, $request) {
                $oldStatus = $sale->status;
                $sale->update($validated);

                if ($oldStatus === 'Pending' && $sale->status === 'Received') {
                    if (!$sale->receipt()->exists()) {
                        $year = date('Y', strtotime($sale->sale_date));
                        $receiptCount  = Receipt::whereYear('payment_date', $year)->count() + 1;
                        $receiptNumber = 'RCP-' . $year . '-' . str_pad($receiptCount, 4, '0', STR_PAD_LEFT);

                        Receipt::create([
                            'sale_id'          => $sale->id,
                            'receipt_number'   => $receiptNumber,
                            'amount_received'  => $sale->amount,
                            'payment_date'     => $sale->sale_date,
                            'payment_method'   => $sale->payment_method,
                            'reference_number' => $request->input('reference_number'),
                            'notes'            => 'Auto-generated receipt for Direct Sale ' . $sale->sale_number,
                        ]);

                        ProcessLogger::success('Sale', 'Update Sale', 'generate_receipt', [
                            'receipt_number' => $receiptNumber,
                        ]);
                    }
                }
            });
            ProcessLogger::success('Sale', 'Update Sale', 'save_data');
        } catch (\Throwable $e) {
            ProcessLogger::logException('Sale', 'Update Sale', 'save_data', $e);
            throw $e;
        }

        ProcessLogger::completed('Sale', 'Update Sale', [
            'sale_id' => $sale->id,
            'sale_number' => $sale->sale_number,
        ]);

        return redirect()->route('sales.index')->with('success', 'Jualan berjaya dikemaskini.');
    }

    public function destroy(Sale $sale): RedirectResponse
    {
        ProcessLogger::start('Sale', 'Delete Sale', 'delete_data');
        DB::transaction(function () use ($sale) {
            $sale->receipt()->delete();
            $sale->delete();
        });
        ProcessLogger::success('Sale', 'Delete Sale', 'delete_data');

        ProcessLogger::completed('Sale', 'Delete Sale', [
            'sale_id' => $sale->id,
            'sale_number' => $sale->sale_number,
        ]);

        return redirect()->route('sales.index')->with('success', 'Jualan berjaya dipadam.');
    }
}

