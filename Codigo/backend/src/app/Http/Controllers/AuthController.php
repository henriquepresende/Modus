<?php

namespace App\Http\Controllers;

use App\Mail\ForgetPassword;
use App\Models\User;
use App\Models\UserToken;
use App\Services\ActionsUser;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{

    /**
     * Registra um novo usuário e atribui uma role.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    // O método de registro foi comentado porque o seeder AdminSeeder já cria um usuário admin, então não é necessário ter uma rota de registro pública. Se for necessário criar outros usuários, isso pode ser feito através do painel de administração ou por meio de um comando artisan personalizado.
    // public function register(Request $request)
    // {
    //     $validated = $request->validate([
    //         'name'     => ['required', 'string', 'max:255'],
    //         'email'    => ['required', 'string', 'email', 'max:255', 'unique:users'],
    //         'password' => ['required', 'confirmed', Password::defaults()],
    //         'role_id'  => ['required', 'integer', 'exists:roles,id'],
    //     ]);

    //     $user = ActionsUser::createUser($validated);

    //     return response()->json([
    //         'message' => 'Usuário criado com sucesso.',
    //         'user'    => $user->load('roles'),
    //     ], 201);
    // }
    /**
     * Autentica o usuário e retorna um token de acesso.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function login(Request $request)
    {
        $user = User::where('email', $request->email)->first();

        if (!$user) {
            return response()->json(['message' => 'Usuário não encontrado.'], 404);
        }

        if ($user->status == 0) {
            return response()->json(['message' => 'Usuário inativo '], 403);
        }

        if (!Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Email ou senha incorretos.'], 401);
        }

        $token = $user->createToken('device')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user'  => $user->load('roles'),
        ], 200);
    }

    /**
     * Encerra a sessão do usuário removendo o token atual.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout realizado com sucesso.',
        ]);
    }

    /**
     * Retorna os dados do usuário autenticado.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function me()
    {
         $user = User::with('roles')->find(auth('sanctum')->id());

        if (!$user) {
            return response()->json(['message' => 'Usuário não encontrado.'], 404);
        }

        if ($user->status == 0) {
            return response()->json(['message' => 'Usuário inativo '], 403);
        }

        return response()->json(['user' => $user], 201);
    }

    /**
     * Envia o token de recuperação de senha para o email do usuário.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function forgetPassword(Request $request)
    {
        $request->validate([
            'email' => ['required', 'email'],
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user) {
            return response()->json(['message' => 'Email não encontrado.'], 404);
        }

        $token = Str::random(6);

        UserToken::where('user_id', $user->id)->delete();

        UserToken::create([
            'user_id' => $user->id,
            'token'   => $token,
        ]);

        Mail::to($user)->send(new ForgetPassword($token));

        return response()->json([
            'message' => 'Token de recuperação enviado para o email.',
        ], 200);
    }

    /**
     * Redefine a senha do usuário com base no token recebido.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function recoverPassword(Request $request)
    {
        $request->validate([
            'email'    => ['required', 'email'],
            'token'    => ['required', 'string'],
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user) {
            return response()->json(['message' => 'Email não encontrado.'], 404);
        }

        $userToken = UserToken::where('user_id', $user->id)
            ->where('token', $request->token)
            ->first();

        if (!$userToken) {
            return response()->json(['message' => 'Token inválido.'], 401);
        }

        $user->password = Hash::make($request->password);
        $user->save();

        $userToken->delete();

        return response()->json([
            'message' => 'Senha redefinida com sucesso.',
        ], 200);
    }
    /**
     * Altera a senha do usuário autenticado.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function resetPassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required',
            'password'         => ['required', 'confirmed', Password::defaults()],
        ]);

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['Senha atual incorreta.'],
            ]);
        }

        $user->password = Hash::make($request->password);
        $user->save();

        return response()->json([
            'message' => 'Senha alterada com sucesso.',
        ]);
    }


    /**
     * Atualiza o perfil do usuário autenticado.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user(); // usuário autenticado interceptado pelo middleware 'auth:sanctum'

        $validated = $request->validate([
            'name'  => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'string', 'email', 'max:255', 'unique:users,email,' . $user->id],
        ]);

        $updatedUser = ActionsUser::updateUser($user, $validated);

        // Atualiza o registro espelho conforme a role do usuário
        $roleNames = $user->roles->pluck('name');

        if ($roleNames->contains('cliente')) {
            $user->cliente()->update([
                'name'  => $validated['name']  ?? $user->name,
                'email' => $validated['email'] ?? $user->email,
            ]);
        }

        // if ($roleNames->contains('arquiteto')) {
        //     $user->arquiteto()->update([
        //         'name'  => $validated['name']  ?? $user->name,
        //         'email' => $validated['email'] ?? $user->email,
        //     ]);
        // }
        return response()->json([
            'message' => 'Perfil atualizado com sucesso.',
            'user'    => $updatedUser,
        ]);
    }

    /**
     * Atualiza a foto do usuário autenticado.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */    
    public function updateFoto(Request $request)
    {
        $request->validate([
            'foto' => ['required', 'image', 'max:2048'],
        ]);
        $user = $request->user();  // usuário autenticado interceptado pelo middleware 'auth:sanctum'
        $updatedUser = ActionsUser::updateFoto($user, $request->file('foto'));
        return response()->json([
            'message' => 'Foto atualizada com sucesso.',
            'user'    => $updatedUser,
        ]);
    }        
}