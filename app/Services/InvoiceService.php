<?php

namespace App\Services;

use App\Mail\InvoiceMail;
use App\Models\Invoice;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use RuntimeException;
use Throwable;

class InvoiceService
{
    public function create(array $data, int $createdBy): Invoice
    {
        $invoice = Invoice::create([
            ...$this->normalize($data),
            'created_by' => $createdBy,
            'currency' => config('invoices.currency', 'PHP'),
            'status' => Invoice::STATUS_DRAFT,
        ]);

        $invoice->update([
            'invoice_number' => sprintf('INV-%s-%04d', $invoice->issue_date->format('Y'), $invoice->id),
        ]);

        return $invoice->fresh();
    }

    public function update(Invoice $invoice, array $data): Invoice
    {
        if (! $invoice->isEditable()) {
            throw new RuntimeException('Sent invoices can no longer be edited.');
        }

        $invoice->update($this->normalize($data));

        return $invoice->fresh();
    }

    /**
     * Send the invoice email. Failed deliveries are recorded on the invoice so they can be retried.
     */
    public function send(Invoice $invoice): Invoice
    {
        // Atomically claim the invoice so concurrent clicks can't send twice.
        $claimed = Invoice::whereKey($invoice->id)
            ->whereIn('status', [Invoice::STATUS_DRAFT, Invoice::STATUS_FAILED])
            ->update(['status' => Invoice::STATUS_SENDING, 'last_error' => null]);

        if ($claimed === 0) {
            throw new RuntimeException('This invoice has already been sent or is being sent.');
        }

        $invoice->refresh();

        try {
            Mail::to($invoice->client_email, $invoice->client_name)->send(new InvoiceMail($invoice));
        } catch (Throwable $e) {
            Log::error('Invoice email failed', ['invoice_id' => $invoice->id, 'error' => $e->getMessage()]);

            $invoice->update([
                'status' => Invoice::STATUS_FAILED,
                'last_error' => 'The email could not be sent. Please check the mail configuration and try again.',
            ]);

            return $invoice->fresh();
        }

        $invoice->update([
            'status' => Invoice::STATUS_SENT,
            'sent_at' => now(),
        ]);

        return $invoice->fresh();
    }

    private function normalize(array $data): array
    {
        $items = collect($data['items'])->map(fn ($item) => [
            'description' => trim($item['description']),
            'amount_cents' => $this->toCents($item['amount']),
        ])->values()->all();

        return [
            'client_name' => $data['client_name'],
            'client_email' => $data['client_email'],
            'issue_date' => $data['issue_date'],
            'due_date' => $data['due_date'] ?? null,
            'message' => $data['message'] ?? null,
            'items' => $items,
            'total_cents' => array_sum(array_column($items, 'amount_cents')),
        ];
    }

    private function toCents(string|int|float $amount): int
    {
        $parts = explode('.', (string) $amount, 2);
        $whole = (int) $parts[0];
        $fraction = isset($parts[1]) ? (int) str_pad(substr($parts[1], 0, 2), 2, '0') : 0;

        return $whole * 100 + $fraction;
    }
}
