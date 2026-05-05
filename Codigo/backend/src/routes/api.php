<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\UserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::prefix('auth')->name('auth.')->group(function ($router) {
    $router->post('login', [AuthController::class, 'login'])->name('login');
    //$router->post('register', [AuthController::class, 'register'])->name('register'); o seeder AdminSeeder já cria um usuário admin, então não é necessário ter uma rota de registro
    $router->post('forget-password', [AuthController::class, 'forgetPassword'])->name('forget-password');
    $router->post('recover-password', [AuthController::class, 'recoverPassword'])->name('recover-password');

    $router->middleware('auth:sanctum')->group(function ($router) {
        $router->post('logout', [AuthController::class, 'logout'])->name('logout');
        $router->post('reset-password', [AuthController::class, 'resetPassword'])->name('reset-password');
        $router->get('me', [AuthController::class, 'me'])->name('me');
        $router->put('me', [AuthController::class, 'updateProfile'])->name('me.update-profile');
        $router->post('me/foto', [AuthController::class, 'updateFoto'])->name('me.update-foto');
    });
});

Route::middleware('auth:sanctum')->group(function ($router) {
    $router->apiResource('users', UserController::class);
    $router->apiResource('clients', ClientController::class);
    $router->post('clients/{client}/foto', [ClientController::class, 'updateFoto']);
    $router->get('tasks', [TaskController::class, 'index'])->name('tasks.index');
});