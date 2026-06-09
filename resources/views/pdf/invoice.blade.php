<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Invoice {{ $invoice->invoice_number }}</title>
    <style>
        @font-face {
            font-family: 'Century Gothic';
            src: url("{{ str_replace('\\', '/', public_path('fonts/GOTHIC.TTF')) }}") format('truetype');
            font-weight: normal;
            font-style: normal;
        }
        @font-face {
            font-family: 'Century Gothic';
            src: url("{{ str_replace('\\', '/', public_path('fonts/GOTHICB.TTF')) }}") format('truetype');
            font-weight: bold;
            font-style: normal;
        }
        @font-face {
            font-family: 'Century Gothic';
            src: url("{{ str_replace('\\', '/', public_path('fonts/GOTHICI.TTF')) }}") format('truetype');
            font-weight: normal;
            font-style: italic;
        }
        @font-face {
            font-family: 'Century Gothic';
            src: url("{{ str_replace('\\', '/', public_path('fonts/GOTHICBI.TTF')) }}") format('truetype');
            font-weight: bold;
            font-style: italic;
        }
        body {
            font-family: 'Century Gothic', sans-serif;
            color: #333;
            font-size: 13px;
            line-height: 1.5;
            margin: 0;
            padding: 0;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
        }
        .header-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }
        .header-table td {
            vertical-align: top;
            padding: 0;
        }
        .logo-area {
            width: 60%;
        }
        .logo-area h1 {
            font-size: 24px;
            color: #2563eb;
            margin: 0 0 5px 0;
            font-weight: 800;
        }
        .logo-area p {
            margin: 0 0 15px 0;
            color: #666;
            font-size: 12px;
        }
        .company-address {
            font-size: 11px;
            color: #888;
            line-height: 1.4;
        }
        .invoice-details {
            width: 40%;
            text-align: right;
        }
        .invoice-details h2 {
            font-size: 20px;
            text-transform: uppercase;
            color: #94a3b8;
            margin: 0 0 5px 0;
            letter-spacing: 1px;
        }
        .invoice-number {
            font-size: 16px;
            font-weight: bold;
            color: #1e293b;
            margin-bottom: 15px;
        }
        .details-list {
            font-size: 11px;
            color: #555;
        }
        .details-list span {
            color: #999;
        }
        .billing-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
            border-bottom: 1px solid #f1f5f9;
            padding-bottom: 20px;
        }
        .billing-table td {
            vertical-align: top;
            padding: 0;
            width: 50%;
        }
        .billing-title {
            font-size: 10px;
            text-transform: uppercase;
            font-weight: bold;
            color: #94a3b8;
            margin-bottom: 8px;
            letter-spacing: 0.5px;
        }
        .billing-name {
            font-size: 14px;
            font-weight: bold;
            color: #0f172a;
            margin-bottom: 4px;
        }
        .billing-detail {
            font-size: 12px;
            color: #475569;
            margin-bottom: 2px;
        }
        .billing-address {
            font-size: 11px;
            color: #64748b;
            margin-top: 5px;
            line-height: 1.4;
        }
        .payment-info-box {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 12px;
            font-size: 11px;
        }
        .payment-info-title {
            font-weight: bold;
            color: #0f172a;
            margin-bottom: 6px;
        }
        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }
        .items-table th {
            border-bottom: 2px solid #e2e8f0;
            text-align: left;
            padding: 10px 0;
            font-size: 11px;
            text-transform: uppercase;
            color: #64748b;
            font-weight: 600;
        }
        .items-table td {
            border-bottom: 1px solid #f1f5f9;
            padding: 12px 0;
            font-size: 12px;
            color: #334155;
        }
        .text-center {
            text-align: center;
        }
        .text-right {
            text-align: right;
        }
        .summary-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        .summary-table td {
            padding: 4px 0;
            font-size: 12px;
        }
        .summary-label {
            color: #64748b;
        }
        .summary-value {
            font-weight: 600;
            color: #1e293b;
            text-align: right;
            width: 120px;
        }
        .total-row td {
            border-top: 1px solid #e2e8f0;
            padding-top: 10px;
            font-size: 14px;
            font-weight: bold;
        }
        .total-label {
            color: #0f172a;
        }
        .total-value {
            color: #2563eb;
            text-align: right;
        }
        .notes-section {
            font-size: 11px;
            color: #64748b;
            margin-top: 40px;
            line-height: 1.5;
        }
        .notes-title {
            font-weight: bold;
            color: #475569;
            margin-bottom: 4px;
            text-transform: uppercase;
            font-size: 9px;
            letter-spacing: 0.5px;
        }
        .badge {
            display: inline-block;
            padding: 3px 8px;
            font-size: 10px;
            font-weight: 600;
            border-radius: 4px;
            text-transform: uppercase;
        }
        .badge-paid {
            background-color: #dcfce7;
            color: #15803d;
        }
        .badge-unpaid {
            background-color: #dbeafe;
            color: #1d4ed8;
        }
        .badge-overdue {
            background-color: #fee2e2;
            color: #b91c1c;
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <table class="header-table">
            <tr>
                <td class="logo-area">
                    <img src="{{ public_path('logo.png') }}" style="height: 42px; width: auto; margin-bottom: 10px;" alt="{{ setting('company_name', 'BrainLogic Solution') }}">
                    <div class="company-address">
                        {{ setting('company_address', 'Level 8, Mercu 2, KL Eco City') }}<br>
                        {{ setting('company_city', 'Kuala Lumpur') }}{{ setting('company_postcode') ? ', '.setting('company_postcode') : '' }}{{ setting('company_state') ? ', '.setting('company_state') : '' }}<br>
                        {{ setting('company_country', 'Malaysia') }}
                    </div>
                </td>
                <td class="invoice-details">
                    <h2>Official Invoice</h2>
                    <div class="invoice-number">{{ $invoice->invoice_number }}</div>
                    <div class="details-list">
                        <div><span>Issue Date:</span> {{ date('d/m/Y', strtotime($invoice->issue_date)) }}</div>
                        <div style="margin-top: 3px;"><span>Due Date:</span> {{ date('d/m/Y', strtotime($invoice->due_date)) }}</div>
                        <div style="margin-top: 5px;">
                            @if($invoice->status === 'Paid')
                                <span class="badge badge-paid">Paid</span>
                            @elseif($invoice->status === 'Unpaid')
                                <span class="badge badge-unpaid">Unpaid</span>
                            @else
                                <span class="badge badge-overdue">{{ $invoice->status }}</span>
                            @endif
                        </div>
                    </div>
                </td>
            </tr>
        </table>

        <!-- Billing info -->
        <table class="billing-table">
            <tr>
                <td>
                    <div class="billing-title">Bill To</div>
                    <div class="billing-name">{{ $invoice->customer_name }}</div>
                    <div class="billing-detail">{{ $invoice->customer_email }}</div>
                    @if($invoice->customer_address)
                        <div class="billing-address">{!! nl2br(e($invoice->customer_address)) !!}</div>
                    @endif
                </td>
                <td>
                    @if($invoice->status === 'Paid' && $invoice->receipt)
                        <div class="payment-info-box">
                            <div class="payment-info-title">Payment Information</div>
                            <div style="margin-bottom: 3px;"><strong>Receipt No.:</strong> {{ $invoice->receipt->receipt_number }}</div>
                            <div style="margin-bottom: 3px;"><strong>Date:</strong> {{ date('d/m/Y', strtotime($invoice->receipt->payment_date)) }}</div>
                            <div style="margin-bottom: 3px;"><strong>Method:</strong> {{ $invoice->receipt->payment_method }}</div>
                            @if($invoice->receipt->reference_number)
                                <div><strong>Reference:</strong> {{ $invoice->receipt->reference_number }}</div>
                            @endif
                        </div>
                    @endif
                </td>
            </tr>
        </table>

        <!-- Items Table -->
        <table class="items-table">
            <thead>
                <tr>
                    <th style="width: 55%;">Description</th>
                    <th class="text-center" style="width: 10%;">Quantity</th>
                    <th class="text-right" style="width: 15%;">Unit Price (RM)</th>
                    <th class="text-right" style="width: 20%;">Total (RM)</th>
                </tr>
            </thead>
            <tbody>
                @foreach($invoice->items as $item)
                    <tr>
                        <td>{{ $item->description }}</td>
                        <td class="text-center">{{ number_format($item->quantity, 0) }}</td>
                        <td class="text-right">{{ number_format($item->unit_price, 2) }}</td>
                        <td class="text-right">{{ number_format($item->total, 2) }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>

        <!-- Summary -->
        <table style="width: 100%;">
            <tr>
                <td style="width: 50%; vertical-align: top;">
                    @if($invoice->notes)
                        <div class="notes-section" style="margin-top: 0;">
                            <div class="notes-title">Additional Notes</div>
                            <div>{!! nl2br(e($invoice->notes)) !!}</div>
                        </div>
                    @endif
                </td>
                <td style="width: 50%; vertical-align: top;">
                    <table class="summary-table">
                        <tr>
                            <td class="summary-label">Subtotal</td>
                            <td class="summary-value">RM {{ number_format($invoice->subtotal, 2) }}</td>
                        </tr>
                        @if($invoice->tax_amount > 0)
                            <tr>
                                <td class="summary-label">SST Tax ({{ $invoice->tax_rate }}%)</td>
                                <td class="summary-value">RM {{ number_format($invoice->tax_amount, 2) }}</td>
                            </tr>
                        @endif
                        @if($invoice->discount > 0)
                            <tr>
                                <td class="summary-label">Discount</td>
                                <td class="summary-value" style="color: #ef4444;">-RM {{ number_format($invoice->discount, 2) }}</td>
                            </tr>
                        @endif
                        <tr class="total-row">
                            <td class="total-label">Net Total</td>
                            <td class="total-value">RM {{ number_format($invoice->total_amount, 2) }}</td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </div>
</body>
</html>
