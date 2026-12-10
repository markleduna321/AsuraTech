<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreInvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Authorization handled by InvoicePolicy
    }

    public function rules(): array
    {
        return [
            'client_name' => ['required', 'string', 'max:255'],
            'client_email' => ['required', 'email', 'max:255'],
            'issue_date' => ['required', 'date'],
            'due_date' => ['nullable', 'date', 'after_or_equal:issue_date'],
            'message' => ['nullable', 'string', 'max:2000'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.description' => ['required', 'string', 'max:255'],
            'items.*.amount' => ['required', 'numeric', 'decimal:0,2', 'min:0', 'max:99999999.99'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $total = collect($this->input('items', []))->sum(fn ($item) => (float) ($item['amount'] ?? 0));

                if ($total <= 0) {
                    $validator->errors()->add('items', 'The invoice total must be greater than zero.');
                }
            },
        ];
    }

    public function attributes(): array
    {
        return [
            'client_name' => 'client name',
            'client_email' => 'client email',
            'issue_date' => 'issue date',
            'due_date' => 'due date',
            'items.*.description' => 'service description',
            'items.*.amount' => 'amount',
        ];
    }
}
