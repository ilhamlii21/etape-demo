/**
 * Format berat hasil panen dalam satuan Ton (bila >= 1000 Kg) atau Kg.
 * Mengikuti aturan docs/KAMUS_KOSAKATA.md Bab 9.1 & 9.2:
 * - Ton bila >= 1000 Kg dengan maksimal satu desimal koma (mis. 452,8 Ton atau 1 Ton).
 * - Kg bila di bawah 1000 Kg (mis. 800 Kg, 0 Kg).
 * - Selalu ada spasi sebelum satuan.
 */
export function formatBerat(kg: number): string {
    const angka = Number.isFinite(kg) ? Math.max(0, kg) : 0;

    if (angka >= 1000) {
        const ton = angka / 1000;
        const formatted = ton.toLocaleString('id-ID', {
            minimumFractionDigits: ton % 1 === 0 ? 0 : 1,
            maximumFractionDigits: 1,
        });

        return `${formatted} Ton`;
    }

    const dibulatkan = Math.round(angka);

    return `${dibulatkan.toLocaleString('id-ID')} Kg`;
}
