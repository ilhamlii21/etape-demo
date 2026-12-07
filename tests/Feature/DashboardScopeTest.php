<?php

declare(strict_types=1);

use App\Models\ChapterPasar;
use App\Models\Kecamatan;
use App\Models\Lahan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

/**
 * Lingkup daftar dashboard untuk admin chapter.
 *
 * Yang dijaga di sini adalah baris yang tidak boleh hilang dari daftar, karena
 * namanya muncul sebagai tautan entitas di halaman lain. Baris yang hilang
 * berarti tautan itu mendarat di daftar tanpa barisnya.
 */
test('admin chapter melihat petani tanpa chapter sebagai bagian dari lingkupnya', function () {
    $chapter = ChapterPasar::factory()->create();

    $admin = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $chapter->id,
    ]);

    $petaniTanpaChapter = User::factory()->create([
        'role' => 'petani',
        'chapter_pasar_id' => null,
    ]);

    $this->actingAs($admin)
        ->get(route('dashboard.petani'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard/PetaniPage')
            ->where('petanis', fn ($petanis) => collect($petanis)
                ->pluck('id')
                ->contains($petaniTanpaChapter->id)
            )
        );
});

test('admin chapter tidak melihat petani chapter lain', function () {
    $chapterA = ChapterPasar::factory()->create();
    $chapterB = ChapterPasar::factory()->create();

    $admin = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $chapterA->id,
    ]);

    $petaniB = User::factory()->create([
        'role' => 'petani',
        'chapter_pasar_id' => $chapterB->id,
    ]);

    $this->actingAs($admin)
        ->get(route('dashboard.petani'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('petanis', fn ($petanis) => ! collect($petanis)
                ->pluck('id')
                ->contains($petaniB->id)
            )
        );
});

test('admin chapter melihat lahan di chapternya saja', function () {
    $chapterA = ChapterPasar::factory()->create();
    $chapterB = ChapterPasar::factory()->create();

    $kecamatanA = Kecamatan::factory()->create(['chapter_pasar_id' => $chapterA->id]);
    $kecamatanB = Kecamatan::factory()->create(['chapter_pasar_id' => $chapterB->id]);

    $admin = User::factory()->create([
        'role' => 'admin_chapter',
        'chapter_pasar_id' => $chapterA->id,
    ]);

    $lahanA = Lahan::factory()->create([
        'kecamatan_id' => $kecamatanA->id,
        'user_id' => User::factory()->create(['role' => 'petani'])->id,
    ]);
    $lahanB = Lahan::factory()->create([
        'kecamatan_id' => $kecamatanB->id,
        'user_id' => User::factory()->create(['role' => 'petani'])->id,
    ]);

    $this->actingAs($admin)
        ->get(route('dashboard.lahan'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('lahans', fn ($lahans) => collect($lahans)
                ->pluck('id')
                ->contains($lahanA->id)
            )
            ->where('lahans', fn ($lahans) => ! collect($lahans)
                ->pluck('id')
                ->contains($lahanB->id)
            )
        );
});
