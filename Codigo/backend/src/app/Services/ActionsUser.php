<?php
namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rules\Password;

class ActionsUser {

    /**
     * Registra um novo usuário e atribui uma role.
     *
     * @param  array  $data
     * @return \App\Models\User
     */
    public static function createUser(array $data): User
    {
        $user = User::create([
            'name'              => $data['name'],
            'email'             => $data['email'],
            'password'          => Hash::make($data['password']),
            'email_verified_at' => now(),
        ]);

        $user->roles()->attach($data['role_id']);

        return $user;
    }

    /**
     * Atualiza os dados de um usuário.
     *
     * @param  \App\Models\User  $user
     * @param  array  $data
     * @return \App\Models\User
     */
    public static function updateUser(User $user, array $data): User
    {
        $user->update([
            'name'  => $data['name']  ?? $user->name,
            'email' => $data['email'] ?? $user->email,
        ]);

        if (isset($data['role_id'])) {
            $user->roles()->sync($data['role_id']);
        }

        if (isset($data['password'])) {
            $user->password = Hash::make($data['password']);
            $user->save();
        }

        return $user->fresh('roles');
    }
}