<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Services\ActionsUser;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Role::firstOrCreate(['name' => 'admin']);
        Role::firstOrCreate(['name' => 'user']);

        ActionsUser::createUser([
            'name'     => 'Admin',
            'email'    => 'admin@admin.com',
            'password' => 'password123',
            'role_id'  => 1,
        ]);
    }
}
