<?php

namespace App\Http\Controllers;

use App\Models\Address;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProjectContoller extends Controller
{
    /**
     * Lista todos os projetos.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function index()
    {
        $projetos = Project::with(['client', 'address', 'architects.user'])->get();

        return response()->json([
            'message' => 'Lista de projetos.',
            'projects' => $projetos,
        ]);
    }

    /**
     * Cria um novo projeto
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'        => ['required', 'string', 'max:255'],
            'client_id'   => ['required', 'integer', 'exists:clients,id'],
            'foto'        => ['nullable', 'image', 'mimes:jpeg,png,jpg', 'max:2048'],
            'logradouro'  => ['required', 'string'],
            'numero'      => ['required', 'string'],
            'complemento' => ['nullable', 'string'],
            'bairro'      => ['required', 'string'],
            'cidade'      => ['required', 'string'],
            'estado'      => ['required', 'string'],
            'cep'         => ['required', 'string'],
            'architects'   => ['required', 'array', 'min:1'],
            'architects.*' => ['integer', 'exists:architects,id'],
        ]);

        try {
            DB::beginTransaction();

            $address = Address::create([
                'logradouro'  => $validated['logradouro'],
                'numero'      => $validated['numero'],
                'complemento' => $validated['complemento'] ?? null,
                'bairro'      => $validated['bairro'],
                'cidade'      => $validated['cidade'],
                'estado'      => $validated['estado'],
                'cep'         => $validated['cep'],
            ]);

            $foto_path = null;
            if ($request->hasFile('foto')) {
                $foto_path = $request->file('foto')->store('fotos', 'public');
            }

            $project = Project::create([
                'name'       => $validated['name'],
                'client_id'  => $validated['client_id'],
                'foto_path'  => $foto_path,
                'address_id' => $address->id,
            ]);

            $project->architects()->sync($validated['architects']);

            DB::commit();

            return response()->json([
                'message' => 'Projeto criado com sucesso.',
                'project' => $project->load('client', 'address', 'architects'),
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'message' => 'Erro ao criar projeto.',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

     /**
     * Exibe um projeto específico.
     *
     * @param  \App\Models\Project  $project
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(Project $project)
    {
        return response()->json([
            'message' => 'Detalhes do projeto.',
            'project' => $project->load('client', 'address', 'architects'),
        ]);
    }

     /**
     * Atualiza um projeto específico.
     *
      * @param  \Illuminate\Http\Request  $request
     * @param  \App\Models\Project  $project
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, Project $project)
    {
        $validated = $request->validate([
            'name'        => ['sometimes', 'string', 'max:255'],
            'client_id'   => ['sometimes', 'integer', 'exists:clients,id'],
            'foto'        => ['nullable', 'image', 'mimes:jpeg,png,jpg', 'max:2048'],
            'logradouro'  => ['sometimes', 'string'],
            'numero'      => ['sometimes', 'string'],
            'complemento' => ['nullable', 'string'],
            'bairro'      => ['sometimes', 'string'],
            'cidade'      => ['sometimes', 'string'],
            'estado'      => ['sometimes', 'string'],
            'cep'         => ['sometimes', 'string'],
            'architects'   => ['sometimes', 'array'],
            'architects.*' => ['integer', 'exists:architects,id'],
        ]);

        try {
            DB::beginTransaction();

            $project->load('address');

            if ($project->address) {
                $project->address->update([
                    'logradouro'  => $validated['logradouro']  ?? $project->address->logradouro,
                    'numero'      => $validated['numero']      ?? $project->address->numero,
                    'complemento' => $validated['complemento'] ?? $project->address->complemento,
                    'bairro'      => $validated['bairro']      ?? $project->address->bairro,
                    'cidade'      => $validated['cidade']      ?? $project->address->cidade,
                    'estado'      => $validated['estado']      ?? $project->address->estado,
                    'cep'         => $validated['cep']         ?? $project->address->cep,
                ]);
                $address = $project->address;
            } else {
                $address = Address::create([
                    'logradouro'  => $validated['logradouro'],
                    'numero'      => $validated['numero'],
                    'complemento' => $validated['complemento'] ?? null,
                    'bairro'      => $validated['bairro'],
                    'cidade'      => $validated['cidade'],
                    'estado'      => $validated['estado'],
                    'cep'         => $validated['cep'],
                ]);
            }

            $foto_path = $project->foto_path;
            if ($request->hasFile('foto')) {
                $foto_path = $request->file('foto')->store('fotos', 'public');
            }

            $project->update([
                'name'       => $validated['name']      ?? $project->name,
                'client_id'  => $validated['client_id'] ?? $project->client_id,
                'foto_path'  => $foto_path,
                'address_id' => $address->id,
            ]);

            if (isset($validated['architects'])) {
                $project->architects()->sync($validated['architects']);
            }

            DB::commit();

            return response()->json([
                'message' => 'Projeto atualizado com sucesso.',
                'project' => $project->load('client', 'address', 'architects'),
            ]);

        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'message' => 'Erro ao atualizar projeto.',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Remove um project (soft delete).
     *
     * @param  \App\Models\Project $project
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy(Project $project)
    {
        $project->address->delete();
        $project->delete();

        return response()->json([
            'message' => 'Cliente removido com sucesso.',
        ]);
    }
}
