<?php

namespace App\Http\Controllers;

use App\Enums\RoleEnum;
use App\Models\Address;
use App\Models\Client;
use App\Models\Role;
use App\Services\ActionsUser;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rules\Password;

class ClientController extends Controller
{
    /**
     * Lista todos os clientes.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function index()
    {
        $clientes = Client::with('user')->get();

        return response()->json([
            'message' => 'Lista de clientes.',
            'clients' => $clientes,
        ]);
    }

    /**
     * Cria um novo cliente e seu usuário vinculado.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'     => ['required', 'string', 'max:255'],
            'email'    => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'confirmed', Password::defaults()],
            'document' => ['required', 'string', 'unique:clients'],
            'phone'    => ['required', 'string'],
            'logradouro'  => ['required', 'string'],
            'numero'      => ['required', 'string'],
            'complemento' => ['nullable', 'string'],
            'bairro'      => ['required', 'string'],
            'cidade'      => ['required', 'string'],
            'estado'      => ['required', 'string'],
            'cep'         => ['required', 'string'],
        ]);

        try {
            DB::beginTransaction();

            $validated['role_id'] = RoleEnum::CLIENTE->id();
            $user = ActionsUser::createUser($validated);

            $address = Address::create([
                'logradouro'  => $validated['logradouro'],
                'numero'      => $validated['numero'],
                'complemento' => $validated['complemento'] ?? null,
                'bairro'      => $validated['bairro'],
                'cidade'      => $validated['cidade'],
                'estado'      => $validated['estado'],
                'cep'         => $validated['cep'],
            ]);

            $cliente = Client::create([
                'user_id'     => $user->id,
                'name'        => $validated['name'],
                'email'       => $validated['email'],
                'document'    => $validated['document'],
                'phone'       => $validated['phone'],
                'address_id' => $address->id,
            ]);

            DB::commit();

            return response()->json([
                'message' => 'Cliente criado com sucesso.',
                'client'  => $cliente->load('user.roles', 'address'),
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'message' => 'Erro ao criar cliente.',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Exibe um cliente específico.
     *
     * @param  \App\Models\Cliente  $cliente
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(Client $client)
    {
        return response()->json([
            'message' => 'Detalhes do cliente.',
            'client' => $client->load('user.roles'),
        ]);
    }

    /**
     * Atualiza os dados de um cliente.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \App\Models\Cliente  $cliente
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, Client $client)
    {
        $validated = $request->validate([
            'name'        => ['sometimes', 'string', 'max:255'],
            'email'       => ['sometimes', 'string', 'email', 'max:255', 'unique:users,email,' . $client->user_id],
            'password'    => ['sometimes', 'confirmed', Password::defaults()],
            'role_id'     => ['sometimes', 'integer', 'exists:roles,id'],
            'document'    => ['sometimes', 'string', 'unique:clients,document,' . $client->id],
            'phone'       => ['sometimes', 'string'],
            'logradouro'  => ['sometimes', 'string'],
            'numero'      => ['sometimes', 'string'],
            'complemento' => ['nullable', 'string'],
            'bairro'      => ['sometimes', 'string'],
            'cidade'      => ['sometimes', 'string'],
            'estado'      => ['sometimes', 'string'],
            'cep'         => ['sometimes', 'string'],
        ]);

        try {
            DB::beginTransaction();

            ActionsUser::updateUser($client->user, $validated);

            $address = Address::updateOrCreate(
                ['id' => $client->address_id],
                [
                    'logradouro'  => $validated['logradouro']  ?? $client->address?->logradouro,
                    'numero'      => $validated['numero']      ?? $client->address?->numero,
                    'complemento' => $validated['complemento'] ?? $client->address?->complemento,
                    'bairro'      => $validated['bairro']      ?? $client->address?->bairro,
                    'cidade'      => $validated['cidade']      ?? $client->address?->cidade,
                    'estado'      => $validated['estado']      ?? $client->address?->estado,
                    'cep'         => $validated['cep']         ?? $client->address?->cep,
                ]
            );

            $client->update([
                'name'        => $validated['name']     ?? $client->name,
                'email'       => $validated['email']    ?? $client->email,
                'document'    => $validated['document'] ?? $client->document,
                'phone'       => $validated['phone']    ?? $client->phone,
                'address_id' => $address->id,
            ]);

            DB::commit();

            return response()->json([
                'message' => 'Cliente atualizado com sucesso.',
                'client'  => $client->load('user.roles', 'address'),
            ]);

        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'message' => 'Erro ao atualizar cliente.',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Remove um cliente (soft delete).
     *
     * @param  \App\Models\Client $cliente
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy(Client $client)
    {
        $client->user->delete();
        $client->delete();

        return response()->json([
            'message' => 'Cliente removido com sucesso.',
        ]);
    }
    
}
