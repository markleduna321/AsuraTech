<?php

namespace Tests\Feature;

use App\Mail\InvoiceMail;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class InvoiceTest extends TestCase
{
    use RefreshDatabase;

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'client_name' => 'Skybridge Team',
            'client_email' => 'billing@skybridge.test',
            'issue_date' => '2026-12-10',
            'due_date' => '2026-12-20',
            'message' => 'Here are the details for the recent work completed:',
            'items' => [
                ['description' => 'TimeSync Monthly Subscription', 'amount' => '500.00'],
                ['description' => 'Employee IT Onboarding', 'amount' => '1250.55'],
            ],
        ], $overrides);
    }

    public function test_non_admins_cannot_access_invoices(): void
    {
        $this->withoutVite();
        $user = User::factory()->create();

        $this->actingAs($user)->get('/admin/invoices')->assertForbidden();
        $this->actingAs($user)->getJson('/api/invoices')->assertForbidden();
        $this->actingAs($user)->postJson('/api/invoices', $this->payload())->assertForbidden();
        $this->assertDatabaseCount('invoices', 0);
    }

    public function test_admin_can_open_invoice_page(): void
    {
        $this->withoutVite();
        $this->actingAs(User::factory()->admin()->create())
            ->get('/admin/invoices')
            ->assertOk();
    }

    public function test_admin_flag_cannot_be_set_through_registration(): void
    {
        $this->post('/register', [
            'name' => 'Sneaky',
            'email' => 'sneaky@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'is_admin' => true,
        ]);

        $this->assertFalse((bool) User::where('email', 'sneaky@example.com')->value('is_admin'));
    }

    public function test_admin_can_save_draft_with_server_calculated_total(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)
            ->postJson('/api/invoices', $this->payload(['total_cents' => 1]))
            ->assertCreated()
            ->assertJsonPath('data.status', 'draft')
            ->assertJsonPath('data.total', '1750.55')
            ->assertJsonPath('data.items.1.amount', '1250.55');

        $invoice = Invoice::findOrFail($response->json('data.id'));
        $this->assertSame(175055, $invoice->total_cents);
        $this->assertSame('INV-2026-'.str_pad($invoice->id, 4, '0', STR_PAD_LEFT), $invoice->invoice_number);
    }

    public function test_validation_rejects_bad_items(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->postJson('/api/invoices', $this->payload([
                'client_email' => 'not-an-email',
                'items' => [['description' => '', 'amount' => '-5.123']],
            ]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['client_email', 'items.0.description', 'items.0.amount']);

        $this->actingAs($admin)
            ->postJson('/api/invoices', $this->payload(['items' => [['description' => 'Free', 'amount' => '0']]]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['items']);
    }

    public function test_sending_emails_html_invoice_with_logo_items_and_payment_details(): void
    {
        Mail::fake();
        $admin = User::factory()->admin()->create();
        $id = $this->actingAs($admin)->postJson('/api/invoices', $this->payload())->json('data.id');

        $this->actingAs($admin)
            ->postJson("/api/invoices/{$id}/send")
            ->assertOk()
            ->assertJsonPath('data.status', 'sent')
            ->assertJsonPath('data.is_editable', false);

        Mail::assertSent(InvoiceMail::class, function (InvoiceMail $mail) {
            $html = $mail->render();

            return $mail->hasTo('billing@skybridge.test')
                && str_contains($html, 'data:image/png;base64,')
                && str_contains($html, 'Skybridge Team')
                && str_contains($html, 'Employee IT Onboarding')
                && str_contains($html, 'PHP 1,250.55')
                && str_contains($html, 'PHP 1,750.55')
                && str_contains($html, 'GCash')
                && str_contains($html, '09959822419')
                && str_contains($html, '003080313873')
                && str_contains($html, '1093 3234 6544');
        });
    }

    public function test_sent_invoice_cannot_be_resent_or_edited(): void
    {
        Mail::fake();
        $admin = User::factory()->admin()->create();
        $id = $this->actingAs($admin)->postJson('/api/invoices', $this->payload())->json('data.id');
        $this->actingAs($admin)->postJson("/api/invoices/{$id}/send")->assertOk();

        $this->actingAs($admin)->postJson("/api/invoices/{$id}/send")->assertStatus(409);
        $this->actingAs($admin)->putJson("/api/invoices/{$id}", $this->payload(['client_name' => 'Changed']))->assertStatus(409);

        Mail::assertSentCount(1);
        $this->assertSame('Skybridge Team', Invoice::find($id)->client_name);
    }

    public function test_failed_delivery_is_recorded_and_can_be_retried(): void
    {
        $admin = User::factory()->admin()->create();
        $id = $this->actingAs($admin)->postJson('/api/invoices', $this->payload())->json('data.id');

        Mail::shouldReceive('to')->once()->andThrow(new \RuntimeException('SMTP down'));

        $this->actingAs($admin)
            ->postJson("/api/invoices/{$id}/send")
            ->assertStatus(502)
            ->assertJsonPath('data.status', 'failed');

        $this->assertSame('failed', Invoice::find($id)->status);
        $this->assertNull(Invoice::find($id)->sent_at);

        Mail::fake();
        $this->actingAs($admin)->postJson("/api/invoices/{$id}/send")->assertOk()->assertJsonPath('data.status', 'sent');
        Mail::assertSentCount(1);
    }
}
