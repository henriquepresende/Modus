<?php
namespace App\Services;

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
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
            'foto_path'         => $data['foto_path'] ?? null,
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
            'foto_path' => $data['foto_path'] ?? $user->foto_path,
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

    /**
     * Atualiza a foto de um usuário, removendo a antiga se existir.
     *
     * @param  \App\Models\User  $user
     * @param  \Illuminate\Http\UploadedFile  $foto
     * @return \App\Models\User
     */
    public static function updateFoto(User $user, UploadedFile $foto): User // retorna um objeto User
    {
        if ($user->foto_path) {
            Storage::disk('public')->delete($user->foto_path);
        }

        $user->foto_path = $foto->store('fotos', 'public');
        $user->save();

        return $user;
    }
}