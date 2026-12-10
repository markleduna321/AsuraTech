<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Invoice extends Model
{
    use HasFactory;

    public const STATUS_DRAFT = 'draft';
    public const STATUS_SENDING = 'sending';
    public const STATUS_SENT = 'sent';
    public const STATUS_FAILED = 'failed';

    protected $fillable = [
        'invoice_number',
        'created_by',
        'client_name',
        'client_email',
        'issue_date',
        'due_date',
        'message',
        'currency',
        'items',
        'total_cents',
        'status',
        'sent_at',
        'last_error',
    ];

    protected $casts = [
        'issue_date' => 'date',
        'due_date' => 'date',
        'items' => 'array',
        'total_cents' => 'integer',
        'sent_at' => 'datetime',
    ];

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function isEditable(): bool
    {
        return in_array($this->status, [self::STATUS_DRAFT, self::STATUS_FAILED], true);
    }

    public static function formatMoney(int $cents, string $currency = 'PHP'): string
    {
        return $currency.' '.number_format($cents / 100, 2);
    }
}
