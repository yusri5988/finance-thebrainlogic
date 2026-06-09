<?php

namespace App\Http\Controllers;

use App\Models\Receipt;
use App\Services\ProcessLogger;
use Inertia\Inertia;
use Inertia\Response;

class ReceiptController extends Controller
{
    public function index(): Response
    {
        ProcessLogger::start('Receipt', 'List Receipts', 'fetch_data');
        $receipts = Receipt::with(['invoice', 'sale'])
            ->orderBy('payment_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        ProcessLogger::success('Receipt', 'List Receipts', 'fetch_data');
        ProcessLogger::completed('Receipt', 'List Receipts');

        return Inertia::render('Receipts/Index', [
            'receipts' => $receipts,
        ]);
    }

    public function show(Receipt $receipt): Response
    {
        $receipt->load(['invoice.items', 'sale']);
        return Inertia::render('Receipts/Show', [
            'receipt' => $receipt,
        ]);
    }

    public function downloadPdf(Receipt $receipt)
    {
        ProcessLogger::start('Receipt', 'Download Receipt PDF', 'load_data');
        $receipt->load(['invoice.items', 'sale']);
        ProcessLogger::success('Receipt', 'Download Receipt PDF', 'generate_pdf');
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.receipt', compact('receipt'));
        ProcessLogger::success('Receipt', 'Download Receipt PDF', 'generate_pdf');
        ProcessLogger::completed('Receipt', 'Download Receipt PDF', [
            'receipt_number' => $receipt->receipt_number,
        ]);
        return $pdf->download($receipt->receipt_number . '.pdf');
    }
}
