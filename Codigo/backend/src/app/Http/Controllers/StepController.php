<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Step;
use App\Services\ProjectLogService;
use Illuminate\Http\Request;

class StepController extends Controller
{
    /**
     * Lista todos os etapas de um projeto.
     *
     * @param  App\Models\Project  $project
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Project $project)
        {
            return response()->json([
                'message' => 'Lista de etapas do projeto.',
                'steps'   => $project->steps,
            ]);
        }

    /**
     * Cria um novo etapa para um projeto.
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

        ProjectLogService::log(
            action: "Criou a etapa: {$step->name}",
            projectId: $project->id,
        );
        return response()->json([
            'message' => 'Etapa criada com sucesso.',
            'step' => $step,
        ], 201);
    }

    /**
    * Exibe um etapa específico de um projeto.
    *
    * @param  App\Models\Project  $project
    * @param  App\Models\Step  $step
    * @return \Illuminate\Http\JsonResponse
    */  
    public function show(Project $project, Step $step)
    {
        if ($step->project_id !== $project->id) {
            return response()->json([
                'message' => 'Etapa não encontrada para este projeto.',
            ], 404);    
        };
         return response()->json([
            'message' => 'Detalhes do etapa.',
            'step' => $step,
        ]);
    }


    /**
     * Atualiza um etapa específico de um projeto.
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

        $step->fill($validated);

        $changes = [];

        if ($step->isDirty('name')) {
            $changes[] = "nome: '{$step->getOriginal('name')}' → '{$step->name}'";
        }

        $step->save();

        if (!empty($changes)) {
            ProjectLogService::log(
                action: "Atualizou a etapa '{$step->name}': " . implode(', ', $changes),
                projectId: $project->id,
            );
        }

        return response()->json([
            'message' => 'Passo atualizado com sucesso.',
            'step'    => $step,
        ]);
    }

    /**
    * Remove um etapa específico de um projeto.
    *
    * @param  App\Models\Project  $project
    * @param  App\Models\Step  $step
    * @return \Illuminate\Http\JsonResponse
    */
    public function destroy(Project $project, Step $step)
    {
        if ($step->project_id !== $project->id) {
            return response()->json([
                'message' => 'Etapa não encontrada para este projeto.',
            ], 404);
        }

        ProjectLogService::log(
            action: "Excluiu a etapa: {$step->name}",
            projectId: $project->id,
        );
        $step->delete();

        return response()->json([
            'message' => 'Etapa removida com sucesso.',
        ]);
    }
}
