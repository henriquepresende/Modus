<?php

namespace App\Http\Controllers;

use App\Models\TypeTask;
use Illuminate\Http\Request;

class TypeTaskController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index()
    {
        return response()->json([
            'message' => 'Lista de tipos de tarefas.',
            'types'   => TypeTask::all(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\Response
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'  => ['required', 'string', 'max:255'],
            'color' => ['required', 'string', 'max:10'],
        ]);

        $typeTask = TypeTask::create($validated);

        return response()->json([
            'message' => 'Tipo de tarefa criado com sucesso.',
            'type'    => $typeTask,
        ], 201);
    }

    /**
     * Display the specified resource.
     *
     * @param  \App\Models\TypeTask  $typeTask
     * @return \Illuminate\Http\Response
     */
    public function show(TypeTask $typeTask)
    {
        return response()->json([
            'message' => 'Detalhes do tipo de tarefa.',
            'type'    => $typeTask,
        ]);
    }

    /**
     * Update the specified resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \App\Models\TypeTask  $typeTask
     * @return \Illuminate\Http\Response
     */
    public function update(Request $request, TypeTask $typeTask){
        $validated = $request->validate([
            'name'  => ['sometimes', 'string', 'max:255'],
            'color' => ['sometimes', 'string', 'max:10'],
        ]);

        $typeTask->update($validated);

        return response()->json([
            'message' => 'Tipo de tarefa atualizado com sucesso.',
            'type'    => $typeTask,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     *
     * @param  \App\Models\TypeTask  $typeTask
     * @return \Illuminate\Http\Response
     */
    public function destroy(TypeTask $typeTask)
    {
        $typeTask->delete();

        return response()->json([
            'message' => 'Tipo de tarefa deletado com sucesso.',
        ]);
    }
}
