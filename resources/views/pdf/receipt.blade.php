<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Receipt {{ $receipt->receipt_number }}</title>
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
            position: relative;
        }
        .watermark {
            position: absolute;
            top: 35%;
            left: 20%;
            font-size: 100px;
            font-weight: 900;
            color: #f1f5f9;
            transform: rotate(-15deg);
            z-index: -1000;
            letter-spacing: 10px;
            text-transform: uppercase;
        }
        .header-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
            border-b: 1px solid #f1f5f9;
        }
        .header-table td {
            vertical-align: top;
            padding: 0 0 20px 0;
        }
        .logo-area {
            width: 60%;
        }
        .logo-area h1 {
            font-size: 24px;
            color: #1e293b;
            margin: 0 0 5px 0;
            font-weight: 800;
        }
        .company-address {
            font-size: 11px;
            color: #64748b;
            line-height: 1.4;
        }
        .receipt-details {
            width: 40%;
            text-align: right;
        }
        .receipt-details h2 {
            font-size: 20px;
            text-transform: uppercase;
            color: #059669;
            margin: 0;
            letter-spacing: 1px;
            font-weight: 800;
        }
        .receipt-subtitle {
            font-size: 11px;
            color: #64748b;
            margin-top: 2px;
            margin-bottom: 15px;
        }
        .details-list {
            font-size: 12px;
            color: #334155;
        }
        .details-list div {
            margin-bottom: 3px;
        }
        .details-list span {
            color: #64748b;
        }
        .receipt-box {
            background-color: #fafafa;
            border: 1px solid #f1f5f9;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 40px;
        }
        .info-row {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
        }
        .info-row td {
            padding: 6px 0;
            vertical-align: top;
        }
        .info-label {
            width: 30%;
            font-size: 11px;
            text-transform: uppercase;
            font-weight: bold;
            color: #94a3b8;
            letter-spacing: 0.5px;
        }
        .info-value {
            width: 70%;
            font-size: 13px;
            color: #334155;
            font-weight: 500;
        }
        .amount-received {
            font-size: 20px;
            font-weight: bold;
            color: #059669;
            font-family: 'Century Gothic', sans-serif;
        }
        .signoff-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 50px;
        }
        .signoff-table td {
            vertical-align: bottom;
        }
        .disclaimer {
            width: 60%;
            font-size: 11px;
            color: #94a3b8;
            font-style: italic;
            padding-right: 30px;
        }
        .signature-area {
            width: 40%;
            text-align: center;
        }
        .signature-title {
            font-size: 11px;
            color: #94a3b8;
            text-transform: uppercase;
            margin-bottom: 40px;
            letter-spacing: 0.5px;
        }
        .signature-line {
            border-bottom: 1px solid #cbd5e1;
            padding-bottom: 5px;
            font-family: 'Century Gothic', sans-serif;
            font-size: 14px;
            font-style: italic;
            color: #2563eb;
            font-weight: bold;
        }
        .signature-company {
            font-size: 11px;
            font-weight: bold;
            color: #475569;
            margin-top: 5px;
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Watermark -->
        <div class="watermark">PAID</div>

        <!-- Header -->
        <table class="header-table">
            <tr>
                <td class="logo-area">
                    <img src="{{ public_path('logo.png') }}" style="height: 38px; width: auto; margin-bottom: 8px;" alt="{{ setting('company_name', 'BrainLogic Solution') }}">
                    <div class="company-address">
                        {{ setting('company_address', 'Level 8, Mercu 2, KL Eco City') }}<br>
                        {{ setting('company_city', 'Kuala Lumpur') }}{{ setting('company_postcode') ? ', '.setting('company_postcode') : '' }}{{ setting('company_state') ? ', '.setting('company_state') : '' }}<br>
                        {{ setting('company_country', 'Malaysia') }}
                    </div>
                </td>
                <td class="receipt-details">
                    <h2>Official Receipt</h2>
                    <div class="receipt-subtitle">Official Receipt</div>
                    <div class="details-list">
                        <div><strong>Receipt No.:</strong> {{ $receipt->receipt_number }}</div>
                        <div><strong>Date:</strong> {{ date('d/m/Y', strtotime($receipt->payment_date)) }}</div>
                    </div>
                </td>
            </tr>
        </table>

        <!-- Receipt Body -->
        <div class="receipt-box">
            <table class="info-row">
                <tr>
                    <td class="info-label">Received From</td>
                    <td class="info-value" style="font-size: 15px; font-weight: bold; color: #0f172a;">
                        @if($receipt->invoice)
                            {{ $receipt->invoice->customer_name }}
                        @elseif($receipt->sale)
                            {{ $receipt->sale->customer_name }}
                        @else
                            Client
                        @endif
                    </td>
                </tr>
                <tr>
                    <td class="info-label" style="padding-top: 12px;">Amount Received</td>
                    <td class="info-value" style="padding-top: 12px;">
                        <span class="amount-received">RM {{ number_format($receipt->amount_received, 2) }}</span>
                    </td>
                </tr>
                <tr>
                    <td class="info-label">Payment Method</td>
                    <td class="info-value">
                        {{ $receipt->payment_method }}
                        @if($receipt->reference_number)
                            <span style="font-size: 11px; font-family: 'Century Gothic', sans-serif; color: #64748b; margin-left: 8px;">
                                (Reference No.: {{ $receipt->reference_number }})
                            </span>
                        @endif
                    </td>
                </tr>
                <tr>
                    <td class="info-label">For Payment</td>
                    <td class="info-value">
                        @if($receipt->invoice)
                            <div style="font-weight: bold;">Invoice {{ $receipt->invoice->invoice_number }}</div>
                            <div style="font-size: 11px; color: #64748b; margin-top: 4px; font-weight: normal; line-height: 1.4;">
                                Notes: {{ $receipt->notes ?: ($receipt->invoice->notes ?: 'Full payment.') }}
                            </div>
                        @elseif($receipt->sale)
                            <div style="font-weight: bold;">Direct Sale: {{ $receipt->sale->sale_number }}</div>
                            <div style="font-size: 11px; color: #64748b; margin-top: 4px; font-weight: normal; line-height: 1.4;">
                                Description: {{ $receipt->sale->description }}
                            </div>
                        @else
                            Service Payment
                        @endif
                    </td>
                </tr>
            </table>
        </div>

        <!-- Footer -->
        <table class="signoff-table">
            <tr>
                <td class="disclaimer">
                    Note: This is a computer-generated receipt. No physical signature is required.
                </td>
                <td class="signature-area">
                    <div class="signature-title">Received & Confirmed By:</div>
                    <div class="signature-line">{{ setting('finance_team', 'BrainLogic Finance Team') }}</div>
                    <div class="signature-company">{{ setting('company_name', 'BrainLogic Solution') }}</div>
                </td>
            </tr>
        </table>
    </div>
</body>
</html>
