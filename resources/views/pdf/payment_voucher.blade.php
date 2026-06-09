<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Payment Voucher {{ $voucher->voucher_number }}</title>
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
            border-bottom: 1px solid #f1f5f9;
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
        .voucher-details {
            width: 40%;
            text-align: right;
        }
        .voucher-details h2 {
            font-size: 20px;
            text-transform: uppercase;
            color: #dc2626;
            margin: 0;
            letter-spacing: 1px;
            font-weight: 800;
        }
        .voucher-subtitle {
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
        .voucher-box {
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
        .amount-paid {
            font-size: 20px;
            font-weight: bold;
            color: #dc2626;
            font-family: 'Century Gothic', sans-serif;
        }
        .approvals-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 60px;
            border-top: 1px solid #cbd5e1;
        }
        .approvals-table td {
            width: 25%;
            padding: 20px 10px 10px 10px;
            text-align: center;
            vertical-align: top;
        }
        .sign-line {
            height: 35px;
            border-bottom: 1px dashed #94a3b8;
            margin-bottom: 8px;
            font-family: 'Century Gothic', sans-serif;
            font-size: 13px;
            font-style: italic;
            color: #475569;
            vertical-align: bottom;
            line-height: 45px;
        }
        .sign-title {
            font-size: 9px;
            text-transform: uppercase;
            font-weight: bold;
            color: #94a3b8;
            letter-spacing: 0.5px;
        }
    </style>
</head>
<body>
    <div class="container">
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
                <td class="voucher-details">
                    <h2>Payment Voucher</h2>
                    <div class="voucher-subtitle">Payment Voucher</div>
                    <div class="details-list">
                        <div><strong>Voucher No.:</strong> {{ $voucher->voucher_number }}</div>
                        <div><strong>Date:</strong> {{ date('d/m/Y', strtotime($voucher->payment_date)) }}</div>
                    </div>
                </td>
            </tr>
        </table>

        <!-- Voucher Body -->
        <div class="voucher-box">
            <table class="info-row">
                <tr>
                    <td class="info-label">Paid To (Payee)</td>
                    <td class="info-value" style="font-size: 15px; font-weight: bold; color: #0f172a;">
                        {{ $voucher->payee_name }}
                    </td>
                </tr>
                <tr>
                    <td class="info-label" style="padding-top: 12px;">Amount Paid</td>
                    <td class="info-value" style="padding-top: 12px;">
                        <span class="amount-paid">RM {{ number_format($voucher->amount_paid, 2) }}</span>
                    </td>
                </tr>
                <tr>
                    <td class="info-label">Payment Method</td>
                    <td class="info-value">
                        {{ $voucher->payment_method }}
                        @if($voucher->reference_number)
                            <span style="font-size: 11px; font-family: 'Century Gothic', sans-serif; color: #64748b; margin-left: 8px;">
                                (Reference No.: {{ $voucher->reference_number }})
                            </span>
                        @endif
                    </td>
                </tr>
                <tr>
                    <td class="info-label">Details / Narration</td>
                    <td class="info-value">
                        <div style="font-weight: bold;">{{ $voucher->description }}</div>
                        @if($voucher->expense)
                            <div style="font-size: 11px; color: #64748b; margin-top: 5px; font-weight: normal; line-height: 1.4;">
                                <div><strong>Bill Reference:</strong> {{ $voucher->expense->expense_number }}</div>
                                <div><strong>Category:</strong> {{ $voucher->expense->category }}</div>
                                <div><strong>Description:</strong> {{ $voucher->expense->description }}</div>
                            </div>
                        @endif
                    </td>
                </tr>
            </table>
        </div>

        <!-- Approvals Sign-off Block -->
        <table class="approvals-table">
            <tr>
                <td>
                    <div class="sign-line">{{ setting('accounts_team', 'BrainLogic Accounts') }}</div>
                    <div class="sign-title">Prepared By</div>
                </td>
                <td>
                    <div class="sign-line">Internal Auditor</div>
                    <div class="sign-title">Checked By</div>
                </td>
                <td>
                    <div class="sign-line" style="color: #2563eb; font-weight: bold;">{{ $voucher->approved_by ?: setting('finance_admin', 'BrainLogic Finance Admin') }}</div>
                    <div class="sign-title">Approved By</div>
                </td>
                <td>
                    <div class="sign-line"></div>
                    <div class="sign-title">Received By (Payee)</div>
                </td>
            </tr>
        </table>
    </div>
</body>
</html>
