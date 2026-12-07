/**
 * Definisi Peran Pengguna Resmi ETAPE BMS (AGENTS.md & SRS v1.3)
 */
export const USER_ROLES = {
    SUPER_ADMIN: 'super_admin',
    ADMIN_PUSAT: 'admin_pusat',
    ADMIN_CHAPTER: 'admin_chapter',
    PETANI: 'petani',
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

/**
 * Format label peran pengguna baku untuk teks UI (DESIGN.md Bab 8.B)
 */
export function formatRole(role?: string | null): string {
    switch (role) {
        case USER_ROLES.SUPER_ADMIN:
            return 'Super Admin';
        case USER_ROLES.ADMIN_PUSAT:
            return 'Admin Pusat';
        case USER_ROLES.ADMIN_CHAPTER:
            return 'Admin Chapter';
        case USER_ROLES.PETANI:
            return 'Petani Mitra';
        default:
            return role || '-';
    }
}

/**
 * Hak kelola wilayah (Chapter & Kecamatan) - SuperAdmin & AdminPusat
 */
export function canManageWilayah(role?: string | null): boolean {
    return role === USER_ROLES.SUPER_ADMIN || role === USER_ROLES.ADMIN_PUSAT;
}

/**
 * Hak kelola akun admin - Eksklusif SuperAdmin
 */
export function canManageAdmin(role?: string | null): boolean {
    return role === USER_ROLES.SUPER_ADMIN;
}

/**
 * Pengecekan peran Petani
 */
export function isUserPetani(role?: string | null): boolean {
    return role === USER_ROLES.PETANI;
}
