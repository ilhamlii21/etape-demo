#!/usr/bin/env bash
#
# Buat atau perbarui issue pelacak ketebasan dokumentasi.
#
# Dipanggil oleh .github/workflows/docs-stale.yml. Memerlukan gh CLI dan
# GH_TOKEN. Satu issue tunggal yang selalu diperbarui, bukan satu per berkas,
# agar tidak membanjiri pelacak.

set -euo pipefail

JUDUL="Dokumentasi basi: perlu verifikasi ulang"
LABEL="docs"

if ! command -v gh >/dev/null 2>&1; then
    echo "gh CLI tidak ditemukan; issue ketebasan dilewati." >&2
    exit 0
fi

LAPORAN="$(php scripts/docs-guard.php --stale --max-age=90 --json --quiet || true)"

JUMLAH="$(php scripts/docs-guard.php --stale --max-age=90 --count --quiet || true)"

# Normalisasi: bila guard gagal keras, keluaran bisa berisi baris tambahan.
JUMLAH="$(printf '%s' "$JUMLAH" | tr -dc '0-9')"

if [ "${JUMLAH:-0}" = "0" ]; then
    echo "Tidak ada dokumen basi; tidak ada issue yang dibuat."
    exit 0
fi

BADAN=$(cat <<BADAN_SELESAI
Pemindaian terjadwal menemukan **$JUMLAH** dokumen yang sumber kodenya berubah setelah
tanggal \`last-verified\`-nya. Ini berarti dokumen tersebut mungkin sudah tidak akurat.

Perbaiki dengan membaca kode terkini, menyelaraskan isi dokumen, lalu memperbarui
\`last-verified\` pada frontmatter ke tanggal hari ini.

\`\`\`json
$LAPORAN
\`\`\`

Dibuat otomatis oleh \`.github/workflows/docs-stale.yml\` (\`scripts/docs-guard.php --stale\`).
BADAN_SELESAI
)

NOMOR="$(gh issue list --label "$LABEL" --state open --search "$JUDUL" --json number --jq '.[0].number' 2>/dev/null || true)"

if [ -n "${NOMOR:-}" ]; then
    gh issue comment "$NOMOR" --body "$BADAN"
    echo "Issue #$NOMOR diperbarui."
else
    gh issue create --title "$JUDUL" --label "$LABEL" --body "$BADAN"
    echo "Issue ketebasan dibuat."
fi
