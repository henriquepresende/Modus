<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Step;
use Illuminate\Http\Request;

class StepController extends Controller
{
    /**
     * Lista todos os passos de um projeto.
     *
     * @param  App\Models\Project  $project
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Project $project)
        {
            return response()->json([
                'message' => 'Lista de passos do projeto.',
                'steps'   => $project->steps,
            ]);
        }

    /**
     * Cria um novo passo para um projeto.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  App\Models\Project  $project
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request, Project $project)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
        ]);

        $validated['project_id'] = $project->id;
        $step = Step::create($validated);

        return response()->json([
            'message' => 'Passo criado com sucesso.',
            'step' => $step,
        ], 201);
    }

    /**
    * Exibe um passo específico de um projeto.
    *
    * @param  App\Models\Project  $project
    * @param  App\Models\Step  $step
    * @return \Illuminate\Http\JsonResponse
    */  
    public function show(Project $project, Step $step)
    {
        if ($step->project_id !== $project->id) {
            return response()->json([
                'message' => 'Passo não encontrado para este projeto.',
            ], 404);    
        };
         return response()->json([
            'message' => 'Detalhes do passo.',
            'step' => $step,
        ]);
    }


    /**
     * Atualiza um passo específico de um projeto.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  App\Models\Project  $project
     * @param  App\Models\Step  $step
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, Project $project, Step $step)
    {
        if ($step->project_id !== $project->id) {
            return response()->json([
                'message' => 'Passo não encontrado para este projeto.',
            ], 404);    
        };
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
        ]);
        $step->update($validated);
        return response()->json([
            'message' => 'Passo atualizado com sucesso.',
            'step' => $step,
        ]);
    }

    /**
    * Remove um passo específico de um projeto.
    *
    * @param  App\Models\Project  $project
    * @param  App\Models\Step  $step
    * @return \Illuminate\Http\JsonResponse
    */
    public function destroy(Project $project, Step $step)
    {
        if ($step->project_id !== $project->id) {
            return response()->json([
                'message' => 'Passo não encontrado para este projeto.',
            ], 404);
        }

        $step->delete();

        return response()->json([
            'message' => 'Passo removido com sucesso.',
        ]);
    }
}
