<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserTest extends TestCase
{
    use RefreshDatabase;

    public function test_changing_email_clears_email_verification_timestamp(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')
            ->putJson('/api/user', [
                'name' => $user->name,
                'email' => 'changed@example.com',
            ])
            ->assertOk()
            ->assertJsonPath('email', 'changed@example.com')
            ->assertJsonPath('email_verified_at', null);

        $this->assertNull($user->refresh()->email_verified_at);
    }

    public function test_unchanged_email_preserves_email_verification_timestamp(): void
    {
        $user = User::factory()->create();
        $emailVerifiedAt = $user->email_verified_at->copy();

        $response = $this->actingAs($user, 'sanctum')
            ->putJson('/api/user', [
                'name' => $user->name,
                'email' => $user->email,
            ])
            ->assertOk()
            ->assertJsonPath('email', $user->email);

        $this->assertNotNull($response->json('email_verified_at'));
        $this->assertTrue($emailVerifiedAt->equalTo($user->refresh()->email_verified_at));
    }

    public function test_updating_user_with_invalid_email_returns_validation_errors(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')
            ->putJson('/api/user', [
                'name' => $user->name,
                'email' => 'not-an-email',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);
    }
}
