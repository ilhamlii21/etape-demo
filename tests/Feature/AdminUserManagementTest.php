<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;

test('super admin dapat membuat akun admin baru', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $this->actingAs($superAdmin);

    $response = $this->post(route('admin.store'), [
        'nama' => 'Admin Baru',
        'email' => 'adminbaru@etape.com',
        'password' => 'password123',
        'role' => 'admin_pusat',
    ]);

    $response->assertRedirect();
    $this->assertDatabaseHas('user', [
        'email' => 'adminbaru@etape.com',
        'role' => 'admin_pusat',
    ]);
});

test('super admin dapat memperbarui akun admin', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $targetAdmin = User::factory()->create(['role' => 'admin_chapter']);
    $this->actingAs($superAdmin);

    $response = $this->put(route('admin.update', $targetAdmin), [
        'nama' => 'Admin Chapter Updated',
        'email' => 'adminchapter.updated@etape.com',
        'role' => 'admin_chapter',
    ]);

    $response->assertRedirect();
    $this->assertDatabaseHas('user', [
        'id' => $targetAdmin->id,
        'nama' => 'Admin Chapter Updated',
        'email' => 'adminchapter.updated@etape.com',
    ]);
});

test('super admin dapat menghapus akun admin lain', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $targetAdmin = User::factory()->create(['role' => 'admin_pusat']);
    $this->actingAs($superAdmin);

    $response = $this->delete(route('admin.destroy', $targetAdmin));

    $response->assertRedirect();
    $this->assertDatabaseMissing('user', ['id' => $targetAdmin->id]);
});

test('super admin tidak dapat menghapus akunnya sendiri', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $this->actingAs($superAdmin);

    $response = $this->delete(route('admin.destroy', $superAdmin));

    $response->assertRedirect();
    $this->assertDatabaseHas('user', ['id' => $superAdmin->id]);
});

test('bukan super admin ditolak saat mengelola akun admin langsung ke controller', function () {
    $adminPusat = User::factory()->create(['role' => 'admin_pusat']);
    $targetAdmin = User::factory()->create(['role' => 'admin_chapter']);
    $this->actingAs($adminPusat);

    // Langsung hit action controller destroy
    $response = $this->delete(route('admin.destroy', $targetAdmin));
    $response->assertForbidden();
    $this->assertDatabaseHas('user', ['id' => $targetAdmin->id]);
});

test('super admin dapat memperbarui kata sandi akunnya sendiri tanpa kehilangan role super_admin', function () {
    $superAdmin = User::factory()->create([
        'role' => 'super_admin',
        'password' => Hash::make('password-lama'),
    ]);
    $this->actingAs($superAdmin);

    $response = $this->put(route('admin.update', $superAdmin), [
        'nama' => $superAdmin->nama,
        'email' => $superAdmin->email,
        'role' => 'super_admin',
        'password' => 'password-baru-123',
    ]);

    $response->assertRedirect();
    $superAdmin->refresh();

    expect($superAdmin->role)->toBe('super_admin');
    expect(Hash::check('password-baru-123', $superAdmin->password))->toBeTrue();

    // Verifikasi bahwa rute dashboard/admin tetap dapat diakses (tidak 403)
    $dashboardResponse = $this->get(route('dashboard.admin'));
    $dashboardResponse->assertOk();
});

test('super admin tidak dapat mengubah peran akunnya sendiri', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $this->actingAs($superAdmin);

    $response = $this->put(route('admin.update', $superAdmin), [
        'nama' => $superAdmin->nama,
        'email' => $superAdmin->email,
        'role' => 'admin_chapter',
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('error', 'Tidak dapat mengubah peran akun Anda sendiri.');

    $superAdmin->refresh();
    expect($superAdmin->role)->toBe('super_admin');
});

test('super admin dapat membuat akun super admin baru', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $this->actingAs($superAdmin);

    $response = $this->post(route('admin.store'), [
        'nama' => 'Super Admin Tambahan',
        'email' => 'superbaru@etape.com',
        'password' => 'password123',
        'role' => 'super_admin',
    ]);

    $response->assertRedirect();
    $this->assertDatabaseHas('user', [
        'email' => 'superbaru@etape.com',
        'role' => 'super_admin',
    ]);
});
