<?php

declare(strict_types=1);

// ============================================================================
// Aturan arsitektur — jaga integritas kode dari kesalahan pemula & AI agent
// ============================================================================

// Semua file aplikasi harus deklarasi strict types
arch('semua file app harus strict types')
    ->expect('App')
    ->toUseStrictTypes();

// Controller harus extends base Controller
arch('controller harus extends base Controller')
    ->expect('App\Http\Controllers')
    ->classes()
    ->toExtend('App\Http\Controllers\Controller');

// Dilarang dd(), dump(), ray() masuk ke kode — sisa debugging yang lupa dihapus
arch('dilarang debug statement di kode')
    ->expect(['dd', 'dump', 'ray', 'var_dump', 'print_r'])
    ->not->toBeUsed();

// Dilarang env() di luar folder config/ — harus via config()
arch('dilarang env() di luar config')
    ->expect('env')
    ->not->toBeUsedIn('App');

// Model tidak boleh dipakai langsung di Middleware
arch('middleware tidak boleh query model langsung')
    ->expect('App\Http\Middleware')
    ->not->toUse('App\Models');

// Dilarang pakai sleep() — biasanya sisa debugging atau anti-pattern
arch('dilarang sleep() di kode aplikasi')
    ->expect('sleep')
    ->not->toBeUsedIn('App');

// Model harus pakai trait HasFactory
arch('model harus punya HasFactory')
    ->expect('App\Models')
    ->classes()
    ->toUseTrait('Illuminate\Database\Eloquent\Factories\HasFactory');
