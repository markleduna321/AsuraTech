<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Invoice {{ $invoice->invoice_number }} &mdash; AsuraTECH Solutions</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:'Segoe UI',Tahoma,Geneva,Verdana,Arial,sans-serif;line-height:1.6;color:#333333;">
@php
    $money = fn (int $cents) => $invoice->currency.' '.number_format($cents / 100, 2);
@endphp
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f1f5f9;padding:24px 12px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #e0e0e0;border-radius:8px;overflow:hidden;">

                    {{-- Logo --}}
                    <tr>
                        <td align="center" style="background:#ffffff;padding:24px 30px 18px;">
                            @if ($logoPath && file_exists($logoPath))
                                <img src="{{ $message->embed($logoPath) }}" alt="AsuraTECH Solutions" width="180" style="display:block;width:180px;max-width:100%;height:auto;border:0;" />
                            @else
                                <span style="font-size:22px;font-weight:800;color:#1a73e8;">AsuraTECH Solutions</span>
                            @endif
                        </td>
                    </tr>

                    {{-- Header --}}
                    <tr>
                        <td bgcolor="#1a73e8" style="background-color:#1a73e8;color:#ffffff;padding:28px 30px;text-align:center;">
                            <h1 style="margin:0;font-size:24px;color:#ffffff;">Service Invoice</h1>
                            <p style="margin:6px 0 0;font-size:14px;color:#dbe8fd;">Invoice No. <strong style="color:#ffffff;">{{ $invoice->invoice_number }}</strong></p>
                        </td>
                    </tr>

                    {{-- Body --}}
                    <tr>
                        <td style="padding:30px;">
                            <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="font-size:13px;color:#555555;margin-bottom:18px;">
                                <tr>
                                    <td style="padding:0;">
                                        <strong style="color:#333333;">Issued:</strong> {{ $invoice->issue_date->format('F j, Y') }}
                                    </td>
                                    @if ($invoice->due_date)
                                        <td align="right" style="padding:0;">
                                            <strong style="color:#333333;">Due:</strong> {{ $invoice->due_date->format('F j, Y') }}
                                        </td>
                                    @endif
                                </tr>
                            </table>

                            <p style="margin:0 0 12px;font-size:15px;">Hi <strong>{{ $invoice->client_name }}</strong>,</p>

                            @if ($invoice->message)
                                <p style="margin:0 0 12px;font-size:15px;">{!! nl2br(e($invoice->message)) !!}</p>
                            @else
                                <p style="margin:0 0 12px;font-size:15px;">I hope you're doing well. Here are the details for the recent work completed:</p>
                            @endif

                            {{-- Line items --}}
                            <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f8f9fa;border-left:4px solid #1a73e8;border-radius:6px;margin:20px 0;">
                                <tr>
                                    <td style="padding:20px;">
                                        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="font-size:14px;">
                                            @foreach ($invoice->items as $item)
                                                <tr>
                                                    <td style="border-bottom:1px solid #e0e0e0;padding:10px 5px;color:#333333;"><strong>{{ $item['description'] }}</strong></td>
                                                    <td align="right" style="border-bottom:1px solid #e0e0e0;padding:10px 5px;white-space:nowrap;color:#333333;">{{ $money($item['amount_cents']) }}</td>
                                                </tr>
                                            @endforeach
                                            <tr>
                                                <td style="padding:15px 5px 5px;color:#333333;"><strong>Total Amount Due:</strong></td>
                                                <td align="right" style="padding:15px 5px 5px;white-space:nowrap;font-size:18px;font-weight:bold;color:#d93025;">{{ $money($invoice->total_cents) }}</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            {{-- Settlement options --}}
                            <p style="margin:0 0 10px;font-size:15px;"><strong>Settlement Options:</strong></p>
                            <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                                @foreach (array_chunk($paymentMethods, 2) as $pair)
                                    <tr>
                                        @foreach ($pair as $method)
                                            <td width="50%" valign="top" style="padding:6px;">
                                                <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border:1px solid #eef0f2;border-radius:6px;background:#ffffff;">
                                                    <tr>
                                                        <td style="padding:12px;font-size:13px;color:#333333;">
                                                            <span style="display:block;font-weight:bold;color:#1a73e8;border-bottom:1px solid #f1f1f1;padding-bottom:2px;margin-bottom:8px;">{{ $method['label'] }}</span>
                                                            <strong>Name:</strong> {{ $method['name'] }}<br />
                                                            <strong>{{ $method['field'] }}:</strong> {{ $method['value'] }}
                                                        </td>
                                                    </tr>
                                                </table>
                                            </td>
                                        @endforeach
                                        @if (count($pair) === 1)
                                            <td width="50%" style="padding:6px;">&nbsp;</td>
                                        @endif
                                    </tr>
                                @endforeach
                            </table>

                            <p style="margin:25px 0 12px;font-size:15px;">Please notify me once the transaction is complete so I can update your records. Should you have any technical questions, feel free to ask.</p>

                            <p style="margin:0;font-size:15px;">Best regards,<br />
                                <strong>{{ $senderName }}</strong><br />
                                <span style="font-size:13px;color:#777777;">AsuraTECH Solutions</span>
                            </p>
                        </td>
                    </tr>

                    {{-- Footer --}}
                    <tr>
                        <td style="background-color:#f1f1f1;padding:20px;text-align:center;font-size:12px;color:#777777;">
                            <p style="margin:0;">Thank you for your continued partnership.</p>
                            <p style="margin:6px 0 0;">&copy; {{ date('Y') }} AsuraTECH Solutions &mdash;
                                <a href="https://asuratechsolutions.com" style="color:#777777;text-decoration:none;">asuratechsolutions.com</a>
                            </p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>
