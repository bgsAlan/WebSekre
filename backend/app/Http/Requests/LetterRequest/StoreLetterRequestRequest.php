<?php

namespace App\Http\Requests\LetterRequest;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

class StoreLetterRequestRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'letter_category_id' => ['required', 'integer', 'exists:letter_categories,id'],
            'letter_title' => ['required', 'string', 'max:255'],
            'recipient' => ['required', 'string', 'max:255'],
            'sender_name' => ['required', 'string', 'max:255'],
            'sender_phone' => ['required', 'string', 'max:20'],
            'event_name' => ['nullable', 'string', 'max:255'],
            'event_date_start' => ['nullable', 'date'],
            'event_date_end' => ['nullable', 'date', 'after_or_equal:event_date_start'],
            'description' => ['nullable', 'string'],
            'delegation_data' => ['nullable', 'array'],
            'delegation_data.*.name' => ['required_with:delegation_data', 'string', 'max:255'],
            'delegation_data.*.nim' => ['required_with:delegation_data', 'string', 'max:50'],
            'attachment_file' => ['nullable', 'file', 'mimes:pdf,doc,docx,jpg,png', 'max:10240'],
        ];
    }

    /**
     * Custom messages for validation errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'recipient.required' => 'Nama pihak yang akan disurati (recipient) wajib diisi.',
            'letter_category_id.required' => 'Kategori surat wajib dipilih.',
            'letter_category_id.exists' => 'Kategori surat yang dipilih tidak valid.',
            'letter_title.required' => 'Perihal / judul surat wajib diisi.',
            'event_date_end.after_or_equal' => 'Tanggal selesai acara harus sama atau setelah tanggal mulai.',
            'attachment_file.max' => 'Ukuran file lampiran maksimal 10MB.',
            'attachment_file.mimes' => 'Format file lampiran harus berupa PDF, DOC, DOCX, JPG, atau PNG.',
        ];
    }

    /**
     * Handle a failed validation attempt.
     *
     * @throws \Illuminate\Http\Exceptions\HttpResponseException
     */
    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(response()->json([
            'message' => 'The given data was invalid.',
            'errors' => $validator->errors(),
        ], 422));
    }
}
