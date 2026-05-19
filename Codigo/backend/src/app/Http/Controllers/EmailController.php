<?php

namespace App\Http\Controllers;

use App\Mail\SendEmail;
use App\Models\Client;
use App\Models\Email;
use App\Models\FileEmail;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;

class EmailController extends Controller
{
    /**
     * Lista todos os emails enviados pelo arquiteto autenticado.
     */
    public function index(Request $request): JsonResponse
    {
        $architect = $request->user()->architect;

        $emails = Email::where('id_architect', $architect->id)
            ->with(['client:id,name,email', 'files'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($emails);
    }

    /**
     * Exibe um email específico do arquiteto autenticado.
     */
    public function show(Request $request, Email $email): JsonResponse
    {
        $architect = $request->user()->architect;

        if ($email->id_architect !== $architect->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        return response()->json($email->load(['client:id,name,email', 'files']));
    }

    /**
     * Cria e dispara um email para o cliente com anexos opcionais.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'id_client'     => 'required|exists:clients,id',
            'subject'       => 'required|string|max:255',
            'body'          => 'required|string',
            'attachments'   => 'nullable|array',
            'attachments.*' => 'file|max:10240', // 10MB por arquivo
        ]);

        $architect = $request->user()->architect;

        $email = Email::create([
            'id_architect' => $architect->id,
            'id_client'    => $validated['id_client'],
            'subject'      => $validated['subject'],
            'body'         => $validated['body'],
        ]);

        if ($request->hasFile('attachments')) {
            foreach ($request->file('attachments') as $file) {
                $path = $file->store("emails/{$email->id}", 'public');

                FileEmail::create([
                    'email_id'  => $email->id,
                    'name'      => $file->getClientOriginalName(),
                    'path'      => $path,
                    'mime_type' => $file->getMimeType(),
                    'size'      => $file->getSize(),
                ]);
            }
        }

        $email->load(['files', 'architect:id,name']);

        $client = Client::findOrFail($validated['id_client']);
        Mail::to($client->email)->send(new SendEmail($email));

        return response()->json($email, 201);
    }

    /**
     * Remove um email e seus anexos do storage (soft delete).
     */
    public function destroy(Request $request, Email $email): JsonResponse
    {
        $architect = $request->user()->architect;

        if ($email->id_architect !== $architect->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        foreach ($email->files as $file) {
            Storage::disk('public')->delete($file->path);
            $file->delete();
        }

        $email->delete();

        return response()->json(['message' => 'Email removido com sucesso.']);
    }

    /**
     * Faz download de um anexo específico do email.
     */
    public function downloadAttachment(Request $request, FileEmail $fileEmail): mixed
    {
        $architect = $request->user()->architect;

        if ($fileEmail->email->id_architect !== $architect->id) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        $content = Storage::disk('public')->get($fileEmail->path);

        return response($content, 200)
            ->header('Content-Type', $fileEmail->mime_type)
            ->header('Content-Disposition', 'attachment; filename="' . $fileEmail->name . '"');
    }
}