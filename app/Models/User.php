<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Auth;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Laravel\Passkeys\Contracts\PasskeyUser;
use Laravel\Passkeys\PasskeyAuthenticatable;

/**
 * @property string $id
 * @property string $nama
 * @property string $email
 * @property 'super_admin'|'admin_pusat'|'admin_chapter'|'petani' $role
 * @property string|null $kontak
 * @property string|null $chapter_pasar_id
 * @property string|null $kelompok_tani
 * @property string|null $foto_url
 */
class User extends Authenticatable implements PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory;

    use HasUuids;
    use Notifiable;
    use PasskeyAuthenticatable;
    use TwoFactorAuthenticatable;

    protected $table = 'user';

    protected $fillable = [
        'nama',
        'email',
        'password',
        'kontak',
        'chapter_pasar_id',
        'kelompok_tani',
        'foto_url',
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'two_factor_secret',
        'two_factor_recovery_codes',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<ChapterPasar, $this>
     */
    public function chapterPasar(): BelongsTo
    {
        return $this->belongsTo(ChapterPasar::class, 'chapter_pasar_id');
    }

    /**
     * @return HasMany<Lahan, $this>
     */
    public function lahan(): HasMany
    {
        return $this->hasMany(Lahan::class, 'user_id');
    }

    /**
     * @return HasMany<Pengajuan, $this>
     */
    public function pengajuan(): HasMany
    {
        return $this->hasMany(Pengajuan::class, 'user_id');
    }

    /**
     * @return HasMany<Pesanan, $this>
     */
    public function pesanan(): HasMany
    {
        return $this->hasMany(Pesanan::class, 'dibuat_oleh');
    }

    /**
     * @return HasMany<Pengajuan, $this>
     */
    public function verifikasiPengajuan(): HasMany
    {
        return $this->hasMany(Pengajuan::class, 'disetujuiOleh');
    }

    /**
     * Authenticate user (login action simulation/check).
     */
    public function login(): bool
    {
        return Auth::check() && Auth::id() === $this->id;
    }

    // Role: SuperAdmin
    public function kelolaAkunAdmin(): bool
    {
        return $this->role === 'super_admin';
    }

    // Role: AdminPusat
    public function kelolaWilayah(): bool
    {
        return in_array($this->role, ['super_admin', 'admin_pusat']);
    }

    public function kelolaKecamatan(): bool
    {
        return in_array($this->role, ['super_admin', 'admin_pusat']);
    }

    // Role: AdminPusat & AdminChapter
    public function kelolaChapter(): bool
    {
        return in_array($this->role, ['super_admin', 'admin_pusat', 'admin_chapter']);
    }

    public function kelolaPetani(): bool
    {
        return in_array($this->role, ['super_admin', 'admin_pusat', 'admin_chapter']);
    }

    public function approvePengajuan(): bool
    {
        return in_array($this->role, ['super_admin', 'admin_pusat', 'admin_chapter']);
    }

    public function buatPesanan(): bool
    {
        return in_array($this->role, ['super_admin', 'admin_pusat', 'admin_chapter']);
    }

    // Role: Petani
    public function inputPenanaman(): bool
    {
        return $this->role === 'petani';
    }

    public function inputProduk(): bool
    {
        return $this->inputPenanaman();
    }

    public function ajukanPengajuan(): bool
    {
        return $this->role === 'petani';
    }
}
