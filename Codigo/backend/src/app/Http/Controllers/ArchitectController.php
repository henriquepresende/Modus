<?php

namespace App\Http\Controllers;

use App\Enums\RoleEnum;
use App\Models\Architect;
use App\Services\ActionsUser;
use Illuminate\Http\Request;
use Illuminate\Validation\Rules\Password;
class ArchitectController extends Controller
{
    /**
     * Lista todos os arquitetos.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function index()
    {
        $architects = Architect::with('user')->get();
        return response()->json([
            'message' => 'Lista de arquitetos.',
            'architects' => $architects,
        ]);
    }

    /**
    * Cria um novo arquiteto e seu usuário vinculado.
    * @param  \Illuminate\Http\Request  $request
    * @return \Illuminate\Http\JsonResponse
    */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'confirmed', Password::defaults()],
            'document_cau' => ['required', 'string', 'unique:architects'],
        ]);

        $validated['role_id'] = RoleEnum::CLIENTE->id();
        $user = ActionsUser::createUser($validated);

        $architect = Architect::create([
            'user_id' => $user->id,
            'name' => $validated['name'],
            'email' => $validated['email'],
            'document_cau' => $validated['document_cau'],
        ]);

        return response()->json([
            'message' => 'Arquiteto criado com sucesso.',
            'architect' => $architect->load('user.roles'),
        ], 201);
    }


    /**
    * Exibe um arquiteto específico.
    * @param  \App\Models\Architect  $architect
    * @return \Illuminate\Http\JsonResponse 
    */

    public function show(Architect $architect)
    {  
        return response()->json([
            'message' => 'Detalhes do arquiteto.',
            'architect' => $architect->load('user.roles'),
        ]);
    }

    /**
    * Atualiza um arquiteto específico.
    * @param  \Illuminate\Http\Request  $request
    * @param  \App\Models\Architect  $architect
    * @return \Illuminate\Http\JsonResponse
    */

    public function update(Request $request, Architect $architect)
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'string', 'email', 'max:255', 'unique:users,email,' . $architect->user_id],
            'password' => ['sometimes', 'confirmed', Password::defaults()],
            'document_cau' => ['sometimes', 'string', 'unique:architects,document_cau,' . $architect->id],
        ]);
        
        ActionsUser::updateUser($architect->user_id, $validated);

        $architect->update([
            'name'     => $validated['name']     ?? $architect->name,
            'email'    => $validated['email']    ?? $architect->email,
            'document_cau' => $validated['document_cau'] ?? $architect->document_cau,
        ]);
        
        return response()->json([
            'message' => 'Arquiteto atualizado com sucesso.',
            'architect' => $architect->load('user.roles'),
        ]);
    }

    /**
    * Remove um arquiteto específico.
    * @param  \App\Models\Architect  $architect
    * @return \Illuminate\Http\JsonResponse
    */
    public function destroy(Architect $architect)
    {
        $architect->user->delete();
        $architect->delete();
        
        return response()->json([
            'message' => 'Arquiteto removido com sucesso.',
        ]);
    }
}
