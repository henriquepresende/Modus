<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\ActionsUser;
use Illuminate\Http\Request;
use Illuminate\Validation\Rules\Password;

class UserController extends Controller
{
     /**
     * Display a listing of the resource.
     */
    public function index()
    {   
        $users = User::all();

        return response()->json(['status' => 'ok', 'message' => 'list users', $users], 200);
        
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $authUser = auth('sanctum')->user();

        if ($authUser->role_id != 1) {
            return response()->json(['message' => 'Unauthorized access'], 401);
        }

        $validated = $request->validate([
            'name'     => ['required', 'string', 'max:255'],
            'email'    => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'confirmed', Password::defaults()],
            'role_id'  => ['required', 'integer', 'exists:roles,id'],
        ]);

        $user = ActionsUser::createUser($validated);

        if (!$user) {
            return response()->json(['error' => 'User not created'], 500);
        }

        return response()->json([
            'message' => 'Usuário criado com sucesso.',
            'user'    => $user->load('roles'),
        ], 201);
    }

}
