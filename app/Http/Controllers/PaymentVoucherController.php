<?php

namespace App\Http\Controllers;

use App\Models\PaymentVoucher;
use App\Models\Expense;
use App\Services\ProcessLogger;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class PaymentVoucherController extends Controller
{
    public function index(): Response
    {
        ProcessLogger::start('PaymentVoucher', 'List Vouchers', 'fetch_data');
        $vouchers = PaymentVoucher::with('expense')
            ->orderBy('payment_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        ProcessLogger::success('PaymentVoucher', 'List Vouchers', 'fetch_data');
        ProcessLogger::completed('PaymentVoucher', 'List Vouchers');

        return Inertia::render('PaymentVouchers/Index', [
            'vouchers' => $vouchers,
        ]);
    }

    public function create(Request $request): Response
    {
        $prefilledExpenseId = $request->query('expense_id');
        $prefilledExpense = null;

        if ($prefilledExpenseId) {
            $prefilledExpense = Expense::find($prefilledExpenseId);
        }

        // List unpaid expenses to link to
        $unpaidExpenses = Expense::where('status', 'Unpaid')
            ->orderBy('expense_date', 'desc')
            ->get();

        return Inertia::render('PaymentVouchers/Create', [
            'unpaidExpenses' => $unpaidExpenses,
            'prefilledExpense' => $prefilledExpense,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        ProcessLogger::start('PaymentVoucher', 'Create Voucher', 'validate_input');
        $request->validate([
            'expense_id' => 'required|exists:expenses,id',
            'payment_date' => 'required|date',
            'payment_method' => 'required|string|max:100',
            'reference_number' => 'nullable|string|max:100',
            'description' => 'required|string|max:500',
            'approved_by' => 'nullable|string|max:255',
        ]);

        ProcessLogger::success('PaymentVoucher', 'Create Voucher', 'validate_input');

        ProcessLogger::success('PaymentVoucher', 'Create Voucher', 'process_transaction');
        DB::transaction(function () use ($request) {
            $expense = Expense::lockForUpdate()->find($request->expense_id);
            
            // Generate PV Number
            $year = date('Y', strtotime($request->payment_date));
            $count = PaymentVoucher::whereYear('payment_date', $year)->count() + 1;
            $pvNumber = 'PV-' . $year . '-' . str_pad($count, 4, '0', STR_PAD_LEFT);

            // Create Payment Voucher
            PaymentVoucher::create([
                'expense_id' => $expense->id,
                'voucher_number' => $pvNumber,
                'payee_name' => $expense->vendor_name,
                'amount_paid' => $expense->amount,
                'payment_date' => $request->payment_date,
                'payment_method' => $request->payment_method,
                'reference_number' => $request->reference_number,
                'description' => $request->description,
                'approved_by' => $request->approved_by ?? (auth()->user() ? auth()->user()->name : 'IT Finance Admin'),
            ]);

            // Update associated expense to Paid
            $expense->update([
                'status' => 'Paid',
                'payment_method' => $request->payment_method,
            ]);
        });
        ProcessLogger::success('PaymentVoucher', 'Create Voucher', 'process_transaction');

        ProcessLogger::completed('PaymentVoucher', 'Create Voucher', [
            'expense_id' => $request->expense_id,
        ]);

        return redirect()->route('vouchers.index')->with('success', 'Payment Voucher created successfully.');
    }

    public function show(PaymentVoucher $voucher): Response
    {
        $voucher->load('expense');
        return Inertia::render('PaymentVouchers/Show', [
            'voucher' => $voucher,
        ]);
    }

    public function edit(PaymentVoucher $voucher): Response
    {
        $voucher->load('expense');
        return Inertia::render('PaymentVouchers/Edit', [
            'voucher' => $voucher,
        ]);
    }

    public function update(Request $request, PaymentVoucher $voucher): RedirectResponse
    {
        ProcessLogger::start('PaymentVoucher', 'Update Voucher', 'validate_input');
        $request->validate([
            'payment_date'     => 'required|date',
            'payment_method'   => 'required|string|max:100',
            'reference_number' => 'nullable|string|max:100',
            'description'      => 'required|string|max:500',
            'approved_by'      => 'nullable|string|max:255',
        ]);

        ProcessLogger::success('PaymentVoucher', 'Update Voucher', 'validate_input');

        ProcessLogger::success('PaymentVoucher', 'Update Voucher', 'save_data');
        $voucher->update([
            'payment_date'     => $request->payment_date,
            'payment_method'   => $request->payment_method,
            'reference_number' => $request->reference_number,
            'description'      => $request->description,
            'approved_by'      => $request->approved_by,
        ]);
        ProcessLogger::success('PaymentVoucher', 'Update Voucher', 'save_data');

        ProcessLogger::completed('PaymentVoucher', 'Update Voucher', [
            'voucher_id' => $voucher->id,
            'voucher_number' => $voucher->voucher_number,
        ]);

        return redirect()->route('vouchers.show', $voucher->id)->with('success', 'Baucar bayaran berjaya dikemaskini.');
    }

    public function destroy(PaymentVoucher $voucher): RedirectResponse
    {
        ProcessLogger::start('PaymentVoucher', 'Delete Voucher', 'delete_data');
        
        try {
            DB::transaction(function () use ($voucher) {
                if ($voucher->expense) {
                    $voucher->expense->update([
                        'status' => 'Unpaid',
                        'payment_method' => null,
                    ]);
                }
                $voucher->delete();
            });
            ProcessLogger::success('PaymentVoucher', 'Delete Voucher', 'delete_data');
        } catch (\Throwable $e) {
            ProcessLogger::logException('PaymentVoucher', 'Delete Voucher', 'delete_data', $e);
            throw $e;
        }

        ProcessLogger::completed('PaymentVoucher', 'Delete Voucher', [
            'voucher_id' => $voucher->id,
            'voucher_number' => $voucher->voucher_number,
        ]);

        return redirect()->route('vouchers.index')->with('success', 'Baucar bayaran berjaya dipadam.');
    }

    public function downloadPdf(PaymentVoucher $voucher)
    {
        ProcessLogger::start('PaymentVoucher', 'Download Voucher PDF', 'load_data');
        $voucher->load('expense');
        ProcessLogger::success('PaymentVoucher', 'Download Voucher PDF', 'generate_pdf');
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.payment_voucher', compact('voucher'));
        ProcessLogger::success('PaymentVoucher', 'Download Voucher PDF', 'generate_pdf');
        ProcessLogger::completed('PaymentVoucher', 'Download Voucher PDF', [
            'voucher_number' => $voucher->voucher_number,
        ]);
        return $pdf->download($voucher->voucher_number . '.pdf');
    }
}
