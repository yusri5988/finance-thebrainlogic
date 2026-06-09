<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use App\Models\PaymentVoucher;
use App\Services\ProcessLogger;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class ExpenseController extends Controller
{
    private function getCategories(): array
    {
        return [
            'Cloud Hosting',
            'SaaS Subscription',
            'Hardware Purchase',
            'Software License',
            'Freelancer Fee',
            'Office Rental',
            'Internet & Telecom',
            'Utilities',
            'Transportation',
            'Training & Development',
            'Marketing & Advertising',
            'Staff Benefits',
            'Salary & Payroll',
            'Maintenance & Support',
            'Others',
        ];
    }

    public function index(): Response
    {
        ProcessLogger::start('Expense', 'List Expenses', 'fetch_data');
        $expenses = Expense::with('paymentVoucher')
            ->orderBy('expense_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        ProcessLogger::success('Expense', 'List Expenses', 'fetch_data');
        ProcessLogger::completed('Expense', 'List Expenses');

        return Inertia::render('Expenses/Index', [
            'expenses' => $expenses,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Expenses/Create', [
            'categories' => $this->getCategories(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        ProcessLogger::start('Expense', 'Create Expense', 'validate_input');
        $validated = $request->validate([
            'vendor_name'    => 'required|string|max:255',
            'category'       => 'required|string|max:100',
            'description'    => 'required|string|max:500',
            'amount'         => 'required|numeric|min:0.01',
            'expense_date'   => 'required|date',
            'payment_method' => 'required|string|max:100',
            'status'         => 'required|string|in:Paid,Unpaid',
        ]);

        ProcessLogger::success('Expense', 'Create Expense', 'validate_input');

        ProcessLogger::success('Expense', 'Create Expense', 'process_transaction');
        DB::transaction(function () use ($request, $validated) {
            $year  = date('Y', strtotime($validated['expense_date']));
            $count = Expense::whereYear('expense_date', $year)->count() + 1;
            $expenseNumber = 'EXP-' . $year . '-' . str_pad($count, 4, '0', STR_PAD_LEFT);

            $expense = Expense::create(array_merge($validated, [
                'expense_number' => $expenseNumber,
            ]));

            if ($expense->status === 'Paid') {
                $pvCount  = PaymentVoucher::whereYear('payment_date', $year)->count() + 1;
                $pvNumber = 'PV-' . $year . '-' . str_pad($pvCount, 4, '0', STR_PAD_LEFT);

                PaymentVoucher::create([
                    'expense_id'       => $expense->id,
                    'voucher_number'   => $pvNumber,
                    'payee_name'       => $expense->vendor_name,
                    'amount_paid'      => $expense->amount,
                    'payment_date'     => $expense->expense_date,
                    'payment_method'   => $expense->payment_method,
                    'reference_number' => $request->input('reference_number'),
                    'description'      => 'Auto-generated Payment Voucher for Expense ' . $expense->expense_number,
                    'approved_by'      => auth()->user() ? auth()->user()->name : 'IT Finance Admin',
                ]);
            }
        });
        ProcessLogger::success('Expense', 'Create Expense', 'process_transaction');

        ProcessLogger::completed('Expense', 'Create Expense', [
            'vendor_name' => $validated['vendor_name'],
            'category' => $validated['category'],
            'amount' => $validated['amount'],
        ]);

        return redirect()->route('expenses.index')->with('success', 'Perbelanjaan berjaya ditambah.');
    }

    public function edit(Expense $expense): Response
    {
        return Inertia::render('Expenses/Edit', [
            'expense'    => $expense,
            'categories' => $this->getCategories(),
        ]);
    }

    public function update(Request $request, Expense $expense): RedirectResponse
    {
        ProcessLogger::start('Expense', 'Update Expense', 'validate_input');
        $validated = $request->validate([
            'vendor_name'    => 'required|string|max:255',
            'category'       => 'required|string|max:100',
            'description'    => 'required|string|max:500',
            'amount'         => 'required|numeric|min:0.01',
            'expense_date'   => 'required|date',
            'payment_method' => 'required|string|max:100',
            'status'         => 'required|string|in:Paid,Unpaid',
        ]);

        ProcessLogger::success('Expense', 'Update Expense', 'validate_input');

        try {
            DB::transaction(function () use ($expense, $validated, $request) {
                $oldStatus = $expense->status;
                $expense->update($validated);

                if ($oldStatus === 'Unpaid' && $expense->status === 'Paid') {
                    if (!$expense->paymentVoucher()->exists()) {
                        $year = date('Y', strtotime($expense->expense_date));
                        $pvCount  = PaymentVoucher::whereYear('payment_date', $year)->count() + 1;
                        $pvNumber = 'PV-' . $year . '-' . str_pad($pvCount, 4, '0', STR_PAD_LEFT);

                        PaymentVoucher::create([
                            'expense_id'       => $expense->id,
                            'voucher_number'   => $pvNumber,
                            'payee_name'       => $expense->vendor_name,
                            'amount_paid'      => $expense->amount,
                            'payment_date'     => $expense->expense_date,
                            'payment_method'   => $expense->payment_method,
                            'reference_number' => $request->input('reference_number'),
                            'description'      => 'Auto-generated Payment Voucher for Expense ' . $expense->expense_number,
                            'approved_by'      => auth()->user() ? auth()->user()->name : 'IT Finance Admin',
                        ]);

                        ProcessLogger::success('Expense', 'Update Expense', 'generate_voucher', [
                            'voucher_number' => $pvNumber,
                        ]);
                    }
                }
            });
            ProcessLogger::success('Expense', 'Update Expense', 'save_data');
        } catch (\Throwable $e) {
            ProcessLogger::logException('Expense', 'Update Expense', 'save_data', $e);
            throw $e;
        }

        ProcessLogger::completed('Expense', 'Update Expense', [
            'expense_id' => $expense->id,
            'expense_number' => $expense->expense_number,
        ]);

        return redirect()->route('expenses.index')->with('success', 'Perbelanjaan berjaya dikemaskini.');
    }

    public function destroy(Expense $expense): RedirectResponse
    {
        ProcessLogger::start('Expense', 'Delete Expense', 'delete_data');
        DB::transaction(function () use ($expense) {
            $expense->paymentVoucher()->delete();
            $expense->delete();
        });
        ProcessLogger::success('Expense', 'Delete Expense', 'delete_data');

        ProcessLogger::completed('Expense', 'Delete Expense', [
            'expense_id' => $expense->id,
            'expense_number' => $expense->expense_number,
        ]);

        return redirect()->route('expenses.index')->with('success', 'Perbelanjaan berjaya dipadam.');
    }
}

