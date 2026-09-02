<?php

namespace App\Http\Requests\Proposal;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

class StoreProposalRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:255'],
            'type' => ['required', 'in:proposal,lpj'],
            'pic_name' => ['required', 'string', 'max:255'],
            'pic_phone' => ['required', 'string', 'max:20'],
            'description' => ['nullable', 'string'],
            'target_funds' => ['nullable', 'numeric', 'min:0'],
            'proposal_file' => ['required', 'file', 'mimes:pdf,doc,docx', 'max:20480'],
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
            'title.required' => 'Judul proposal / LPJ wajib diisi.',
            'type.required' => 'Tipe pengajuan wajib dipilih (proposal atau lpj).',
            'type.in' => 'Tipe pengajuan harus berupa proposal atau lpj.',
            'proposal_file.required' => 'File dokumen proposal / LPJ wajib diunggah.',
            'proposal_file.mimes' => 'Format file harus berupa PDF, DOC, atau DOCX.',
            'proposal_file.max' => 'Ukuran file dokumen maksimal 20MB.',
            'target_funds.numeric' => 'Estimasi anggaran dana harus berupa angka numerik.',
            'target_funds.min' => 'Estimasi anggaran dana tidak boleh bernilai negatif.',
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
