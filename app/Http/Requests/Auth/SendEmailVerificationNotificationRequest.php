<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class SendEmailVerificationNotificationRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Email verification resend does not accept request input.
     *
     * @return array<string, never>
     */
    public function rules(): array
    {
        return [];
    }
}
