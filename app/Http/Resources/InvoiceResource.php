<?php

namespace App\Http\Resources;

use App\Models\Invoice;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InvoiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'invoice_number' => $this->invoice_number,
            'client_name' => $this->client_name,
            'client_email' => $this->client_email,
            'issue_date' => $this->issue_date?->toDateString(),
            'due_date' => $this->due_date?->toDateString(),
            'message' => $this->message,
            'currency' => $this->currency,
            'items' => collect($this->items)->map(fn ($item) => [
                'description' => $item['description'],
                'amount' => number_format($item['amount_cents'] / 100, 2, '.', ''),
            ])->values(),
            'total' => number_format($this->total_cents / 100, 2, '.', ''),
            'total_formatted' => Invoice::formatMoney($this->total_cents, $this->currency),
            'status' => $this->status,
            'is_editable' => $this->isEditable(),
            'sent_at' => $this->sent_at?->toISOString(),
            'last_error' => $this->last_error,
            'created_at' => $this->created_at->toISOString(),
            'updated_at' => $this->updated_at->toISOString(),
        ];
    }
}
