<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Services\ActionsUser;
use Illuminate\Http\Request;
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
            'role_id'  => ['required', 'integer', 'exists:roles,id'],
            'document' => ['required', 'string', 'unique:clients'],
            'phone'    => ['required', 'string'],
        ]);

        $user = ActionsUser::createUser($validated);

        $cliente = Client::create([
            'user_id'  => $user->id,
            'name'     => $validated['name'],
            'email'    => $validated['email'],
            'document' => $validated['document'],
            'phone'    => $validated['phone'],
        ]);

        return response()->json([
            'message' => 'Cliente criado com sucesso.',
            'client'  => $cliente->load('user.roles'),
        ], 201);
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
            'name'     => ['sometimes', 'string', 'max:255'],
            'email'    => ['sometimes', 'string', 'email', 'max:255', 'unique:users,email,' . $client->user_id],
            'password' => ['sometimes', 'confirmed', Password::defaults()],
            'role_id'  => ['sometimes', 'integer', 'exists:roles,id'],
            'document' => ['sometimes', 'string', 'unique:clients,document,' . $client->id],
            'phone'    => ['sometimes', 'string'],
        ]);

        ActionsUser::updateUser($client->user, $validated);

        $client->update([
            'name'     => $validated['name']     ?? $client->name,
            'email'    => $validated['email']    ?? $client->email,
            'document' => $validated['document'] ?? $client->document,
            'phone'    => $validated['phone']    ?? $client->phone,
        ]);

        return response()->json([
            'message' => 'Cliente atualizado com sucesso.',
            'client'  => $client->load('user.roles'),
        ]);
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
    
    /**
    * Atualiza a foto de um cliente.
    *
    * @param  \Illuminate\Http\Request  $request
    * @param  \App\Models\Client  $client
    * @return \Illuminate\Http\JsonResponse
    */
    public function updateFoto(Request $request, Client $client)
    {
        $request->validate([
            'foto' => ['required', 'image', 'mimes:jpeg,png,jpg,webp', 'max:2048'],
        ]);

        $user = ActionsUser::updateFoto($client->user, $request->file('foto'));

        return response()->json([
            'message'   => 'Foto atualizada com sucesso.',
            'foto_path' => $user->foto_path,
        ]);
    }
}
