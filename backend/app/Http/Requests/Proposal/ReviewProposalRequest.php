<?php

namespace App\Http\Requests\Proposal;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

class ReviewProposalRequest extends FormRequest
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
            'review_type' => ['required', 'string', 'in:general,administrative,budget,rundown'],
            'notes' => ['required', 'string'],
            'verdict' => ['required', 'string', 'in:needs_revision,approved,rejected'],
            'annotated_file' => ['nullable', 'file', 'mimes:pdf,doc,docx', 'max:20480'],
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
            'review_type.required' => 'Jenis review wajib dipilih (general, administrative, budget, atau rundown).',
            'review_type.in' => 'Jenis review tidak valid.',
            'notes.required' => 'Catatan / masukan review wajib diisi.',
            'verdict.required' => 'Keputusan verdict wajib dipilih (needs_revision, approved, atau rejected).',
            'verdict.in' => 'Keputusan verdict tidak valid.',
            'annotated_file.mimes' => 'Format berkas anotasi harus berupa PDF, DOC, atau DOCX.',
            'annotated_file.max' => 'Ukuran berkas anotasi maksimal 20MB.',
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
