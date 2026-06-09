<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Sale;
use App\Models\Expense;
use App\Services\ProcessLogger;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(): Response
    {
        ProcessLogger::start('Dashboard', 'Load Dashboard', 'fetch_kpis');
        // 1. KPI Calculations
        $totalSalesVal = Sale::sum('amount');
        $totalExpensesVal = Expense::sum('amount');
        
        $netProfit = $totalSalesVal - $totalExpensesVal;
        
        $accountsReceivable = Invoice::whereIn('status', ['Unpaid', 'Overdue'])->sum('total_amount');
        $outstandingExpenses = Expense::where('status', 'Unpaid')->sum('amount');

        // 2. Expenses by IT Category
        $expensesByCategory = Expense::select('category', DB::raw('SUM(amount) as total'))
            ->groupBy('category')
            ->orderBy('total', 'desc')
            ->get();

        // 3. Latest 5 Transactions
        // Mix invoices, direct sales and expenses into a timeline
        $latestInvoices = Invoice::orderBy('created_at', 'desc')->limit(5)->get()->map(function($item) {
            return [
                'type' => 'Invoice',
                'ref' => $item->invoice_number,
                'party' => $item->customer_name,
                'amount' => $item->total_amount,
                'date' => $item->issue_date->format('Y-m-d'),
                'status' => $item->status,
                'created_at' => $item->created_at,
            ];
        });

        $latestSales = Sale::whereNull('invoice_id')->orderBy('created_at', 'desc')->limit(5)->get()->map(function($item) {
            return [
                'type' => 'Direct Sale',
                'ref' => $item->sale_number,
                'party' => $item->customer_name,
                'amount' => $item->amount,
                'date' => $item->sale_date->format('Y-m-d'),
                'status' => $item->status,
                'created_at' => $item->created_at,
            ];
        });

        $latestExpenses = Expense::orderBy('created_at', 'desc')->limit(5)->get()->map(function($item) {
            return [
                'type' => 'Expense',
                'ref' => $item->expense_number,
                'party' => $item->vendor_name,
                'amount' => -$item->amount, // negative for expense
                'date' => $item->expense_date->format('Y-m-d'),
                'status' => $item->status,
                'created_at' => $item->created_at,
            ];
        });

        $latestTransactions = collect()
            ->merge($latestInvoices)
            ->merge($latestSales)
            ->merge($latestExpenses)
            ->sortByDesc('created_at')
            ->values()
            ->take(5);

        // 4. Monthly Trend (Mocking data for chart based on actual values)
        // In a real system, we'd query monthly aggregates. Let's do it dynamically.
        $monthlySalesTrend = Sale::select(
                DB::raw("DATE_FORMAT(sale_date, '%b %Y') as month"),
                DB::raw('SUM(amount) as total')
            )
            ->groupBy('month')
            ->get()
            ->pluck('total', 'month');

        $monthlyExpensesTrend = Expense::select(
                DB::raw("DATE_FORMAT(expense_date, '%b %Y') as month"),
                DB::raw('SUM(amount) as total')
            )
            ->groupBy('month')
            ->get()
            ->pluck('total', 'month');

        $months = collect($monthlySalesTrend->keys())->merge($monthlyExpensesTrend->keys())->unique()->values();
        $chartData = $months->map(function($month) use ($monthlySalesTrend, $monthlyExpensesTrend) {
            return [
                'month' => $month,
                'sales' => $monthlySalesTrend->get($month, 0),
                'expenses' => $monthlyExpensesTrend->get($month, 0),
            ];
        });

        ProcessLogger::success('Dashboard', 'Load Dashboard', 'fetch_kpis');
        ProcessLogger::success('Dashboard', 'Load Dashboard', 'fetch_expenses_category');
        ProcessLogger::success('Dashboard', 'Load Dashboard', 'fetch_transactions');
        ProcessLogger::success('Dashboard', 'Load Dashboard', 'fetch_monthly_trend');
        ProcessLogger::completed('Dashboard', 'Load Dashboard');

        return Inertia::render('Dashboard', [
            'metrics' => [
                'total_sales' => round($totalSalesVal, 2),
                'total_expenses' => round($totalExpensesVal, 2),
                'net_profit' => round($netProfit, 2),
                'accounts_receivable' => round($accountsReceivable, 2),
                'outstanding_expenses' => round($outstandingExpenses, 2),
            ],
            'expenses_by_category' => $expensesByCategory,
            'latest_transactions' => $latestTransactions,
            'chart_data' => $chartData,
        ]);
    }
}
