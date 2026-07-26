<?php

use App\Http\Controllers\ArchitectController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BudgetController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\EmailController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProjectContoller;
use App\Http\Controllers\ProjectLogController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\StepController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\TypeTaskController;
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
    $router->apiResource('architects', ArchitectController::class);
    $router->apiResource('projects', ProjectContoller::class);
    $router->apiResource('type-tasks', TypeTaskController::class);

    $router->post('projects/{project}', [ProjectContoller::class, 'update']);
    $router->get('logs', [ProjectLogController::class, 'index']);
    // Logs de um projeto especifico
    $router->get('/projects/{project}/logs', [ProjectLogController::class, 'byProject']);
});

Route::prefix('projects')->name('project.')->middleware(['auth:sanctum'])->group(function ($router) { 
    $router->get('{project}/steps', [StepController::class, 'index'])->name('steps.index');
    $router->post('{project}/steps', [StepController::class, 'store'])->name('steps.store');
    $router->get('{project}/steps/{step}', [StepController::class, 'show'])->name('steps.show');
    $router->put('{project}/steps/{step}', [StepController::class, 'update'])->name('steps.update');
    $router->delete('{project}/steps/{step}', [StepController::class, 'destroy'])->name('steps.destroy');
});

Route::prefix('steps')->name('step.')->middleware(['auth:sanctum'])->group(function ($router) {
    // Rotas para tarefas relacionadas a uma etapa
    $router->get('{step}/tasks', [TaskController::class, 'index'])->name('tasks.index');
    $router->post('{step}/tasks', [TaskController::class, 'store'])->name('tasks.store');
    $router->get('{step}/tasks/{task}', [TaskController::class, 'show'])->name('tasks.show');
    $router->put('{step}/tasks/{task}', [TaskController::class, 'update'])->name('tasks.update');
    $router->delete('{step}/tasks/{task}', [TaskController::class, 'destroy'])->name('tasks.destroy');
});

Route::prefix('tasks')->name('task.')->middleware(['auth:sanctum'])->group(function ($router) {
    // Rotas para orçamentos relacionados a uma tarefa
    $router->get('{task}/budgets', [BudgetController::class, 'index'])->name('budgets.index');
    $router->post('{task}/budgets', [BudgetController::class, 'store'])->name('budgets.store');
    $router->get('{task}/budgets/{budget}', [BudgetController::class, 'show'])->name('budgets.show');
    $router->put('{task}/budgets/{budget}', [BudgetController::class, 'update'])->name('budgets.update');
    $router->delete('{task}/budgets/{budget}', [BudgetController::class, 'destroy'])->name('budgets.destroy');

    // Rotas para comentários relacionados a uma tarefa
    $router->get('tasks/{task}/comments', [CommentController::class, 'index'])->name('comments.index');
    $router->post('tasks/{task}/comments', [CommentController::class, 'store'])->name('comments.store');
    $router->get('tasks/{task}/comments/{comment}', [CommentController::class, 'show'])->name('comments.show');
    $router->put('tasks/{task}/comments/{comment}', [CommentController::class, 'update'])->name('comments.update');
    $router->delete('tasks/{task}/comments/{comment}', [CommentController::class, 'destroy'])->name('comments.destroy');
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::patch('/notifications/mark-all-read', [NotificationController::class, 'markAllAsRead']);
    Route::get('/notifications/{notification}', [NotificationController::class, 'show']);
    Route::post('/notifications', [NotificationController::class, 'store']);
    Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markAsRead']);
    Route::delete('/notifications/{notification}', [NotificationController::class, 'destroy']);
    Route::get('/tasks/{task}/notifications', [NotificationController::class, 'byTask']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/emails', [EmailController::class, 'index']);
    Route::get('/emails/{email}', [EmailController::class, 'show']);
    Route::post('/emails', [EmailController::class, 'store']);
    Route::delete('/emails/{email}', [EmailController::class, 'destroy']);
    Route::get('/emails/attachments/{fileEmail}', [EmailController::class, 'downloadAttachment']);


    Route::prefix('projects/{project}')->group(function () {
        Route::get('/indicators/completion-rate', [ReportController::class, 'getCompletionRate']);
        Route::get('/indicators/tasks-by-status', [ReportController::class, 'getTasksByStatus']);
        Route::get('/indicators/progress-by-step', [ReportController::class, 'getProgressByStep']);
        Route::get('/reports/export-excel', [ReportController::class, 'exportExcel']);
    });
});