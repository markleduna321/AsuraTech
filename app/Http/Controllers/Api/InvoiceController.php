<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreInvoiceRequest;
use App\Http\Requests\UpdateInvoiceRequest;
use App\Http\Resources\InvoiceResource;
use App\Models\Invoice;
use App\Services\InvoiceService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use RuntimeException;

class InvoiceController extends Controller
{
    public function __construct(
        private InvoiceService $invoiceService
    ) {}

    /**
     * GET /api/invoices — paginated invoice history.
     */
    public function index(Request $request)
    {
        Gate::authorize('viewAny', Invoice::class);

        $query = Invoice::query()->latest('id');

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('client_name', 'like', "%{$search}%")
                    ->orWhere('client_email', 'like', "%{$search}%")
                    ->orWhere('invoice_number', 'like', "%{$search}%");
            });
        }

        $perPage = min(max((int) $request->input('per_page', 10), 1), 50);

        return InvoiceResource::collection($query->paginate($perPage));
    }

    /**
     * GET /api/invoices/{invoice}
     */
    public function show(Invoice $invoice)
    {
        Gate::authorize('view', $invoice);

        return new InvoiceResource($invoice);
    }

    /**
     * POST /api/invoices — save a new draft.
     */
    public function store(StoreInvoiceRequest $request)
    {
        Gate::authorize('create', Invoice::class);

        $invoice = $this->invoiceService->create($request->validated(), $request->user()->id);

        return (new InvoiceResource($invoice))->response()->setStatusCode(201);
    }

    /**
     * PUT /api/invoices/{invoice} — update an unsent invoice.
     */
    public function update(UpdateInvoiceRequest $request, Invoice $invoice)
    {
        Gate::authorize('update', $invoice);

        try {
            $invoice = $this->invoiceService->update($invoice, $request->validated());
        } catch (RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 409);
        }

        return new InvoiceResource($invoice);
    }

    /**
     * POST /api/invoices/{invoice}/send — email the invoice to the client.
     */
    public function send(Invoice $invoice)
    {
        Gate::authorize('send', $invoice);

        try {
            $invoice = $this->invoiceService->send($invoice);
        } catch (RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 409);
        }

        if ($invoice->status === Invoice::STATUS_FAILED) {
            return response()->json([
                'message' => $invoice->last_error,
                'data' => new InvoiceResource($invoice),
            ], 502);
        }

        return new InvoiceResource($invoice);
    }
}
