<?php

declare(strict_types=1);

namespace App\Providers;

use App\Models\BibitPohon;
use App\Models\Penanaman;
use App\Models\Pengajuan;
use App\Models\User;
use App\Policies\BibitPohonPolicy;
use App\Policies\PenanamanPolicy;
use App\Policies\PengajuanPolicy;
use App\Policies\UserPolicy;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::policy(Penanaman::class, PenanamanPolicy::class);
        Gate::policy(BibitPohon::class, BibitPohonPolicy::class);
        Gate::policy(User::class, UserPolicy::class);
        Gate::policy(Pengajuan::class, PengajuanPolicy::class);

        $this->configureDefaults();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
