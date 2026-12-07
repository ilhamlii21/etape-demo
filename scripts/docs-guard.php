<?php

declare(strict_types=1);

/**
 * Guard dokumentasi ETAPE BMS.
 *
 * Memeriksa tautan, rujukan antar-dokumen, keterbacaan agen, drift
 * kode-vs-dokumen, ketebasan dokumen, dan atestasi PR. Dipakai oleh
 * hook agen (scripts/docs-hook.php), pre-commit, dan GitHub Actions.
 *
 * Keluar dengan kode 0 bila bersih, 1 bila ada temuan, 2 bila salah pakai.
 */
const DOCS_GUARD_MAX_LINES = 400;

/**
 * @param  array<int, string>  $findings
 */
function guard_out(string $line = ''): void
{
    fwrite(STDOUT, $line."\n");
}

/**
 * @param  array<int, string>  $findings
 */
function guard_err(string $line = ''): void
{
    fwrite(STDERR, $line."\n");
}

function guard_root(): string
{
    return dirname(__DIR__);
}

function guard_path(string $relative): string
{
    return guard_root().DIRECTORY_SEPARATOR.str_replace('/', DIRECTORY_SEPARATOR, $relative);
}

/**
 * @return array{0: int, 1: array<int, string>}
 */
function guard_git(string $args): array
{
    $output = [];
    $code = 0;
    exec('git -C '.escapeshellarg(guard_root()).' '.$args.' 2>&1', $output, $code);

    return [$code, $output];
}

/**
 * @return array<int, string>
 */
function guard_git_changed(?string $base): array
{
    if ($base === null) {
        [$code, $lines] = guard_git('diff --cached --name-only --diff-filter=ACMRT');

        return $code === 0 ? $lines : [];
    }

    [$code, $lines] = guard_git('diff --name-only --diff-filter=ACMRT '.escapeshellarg($base).'...HEAD');

    return $code === 0 ? $lines : [];
}

/**
 * Perubahan yang belum dikomit pada berkas yang sudah dilacak.
 *
 * Dipakai hook agen, yang bekerja pada berkas belum ter-stage. Memakai
 * `--staged` di sana akan selalu melaporkan bersih sampai agen menjalankan
 * `git add`, sehingga gerbangnya tidak pernah menyala pada waktunya.
 *
 * Berkas BARU (untracked) hanya diikutkan untuk rule yang menandai dirinya
 * `"untracked": true` di docs-map.json (lihat guard_pending_files). Berkas baru
 * belum tentu
 * mengubah fakta yang terdokumentasi — menambah komponen yang memakai
 * kosakata yang sudah ada tidak menyentuh kamus — dan gerbang yang menolak
 * setiap berkas baru akan dilawan lalu dimatikan. Karena itu `kosakata` dan
 * `tooling` sengaja tidak ikut, sementara model, handler, dan berkas topologi
 * docs memang selalu mengubah fakta terdokumentasi. Berkas baru tetap dijaga
 * di dua titik lain yang lebih tepat: `--staged` saat commit dan `--base` di CI.
 *
 * @return array<int, string>
 */
function guard_git_changed_pending(): array
{
    [$code, $lines] = guard_git('diff --name-only --diff-filter=ACMRT HEAD');

    if ($code === 0) {
        return array_values(array_filter($lines, fn (string $line): bool => $line !== ''));
    }

    if (! guard_has_head()) {
        // Repositori tanpa commit: HEAD tidak ada, jadi pakai index saja.
        [$code, $lines] = guard_git('diff --cached --name-only --diff-filter=ACMRT');

        if ($code === 0) {
            return array_values(array_filter($lines, fn (string $line): bool => $line !== ''));
        }
    }

    // Menolak aksi karena kegagalan git tak terduga akan membekukan agen.
    return [];
}

/**
 * Berkas untracked yang perlu ikut diperiksa pada scope `--pending`.
 *
 * Hanya berkas yang cocok dengan rule ber-`"untracked": true` yang diikutkan.
 * Berkas untracked tidak pernah muncul di `git diff HEAD`, jadi tanpa langkah
 * ini sebuah model atau controller baru bisa ditulis tanpa memicu gerbang drift
 * sama sekali, dan itu justru kasus yang paling sering mengubah dokumen.
 *
 * @return array<int, string>
 */
function guard_git_untracked(): array
{
    [$code, $lines] = guard_git('ls-files --others --exclude-standard');

    if ($code !== 0) {
        return [];
    }

    return array_values(array_filter($lines, fn (string $line): bool => $line !== ''));
}

/**
 * @param  array<int, array<string, mixed>>  $rules
 * @param  array<int, string>  $pending
 * @return array<int, string>
 */
function guard_pending_files(array $rules, array $pending): array
{
    $untracked = guard_git_untracked();

    if ($untracked === []) {
        return $pending;
    }

    $patterns = [];

    foreach ($rules as $rule) {
        if (($rule['untracked'] ?? false) !== true) {
            continue;
        }

        foreach ((array) ($rule['when'] ?? []) as $pattern) {
            if (is_string($pattern)) {
                $patterns[] = $pattern;
            }
        }
    }

    if ($patterns === []) {
        return $pending;
    }

    foreach (guard_filter($untracked, $patterns) as $file) {
        if (! in_array($file, $pending, true)) {
            $pending[] = $file;
        }
    }

    return $pending;
}

function guard_has_head(): bool
{
    [$code] = guard_git('rev-parse --verify HEAD');

    return $code === 0;
}

/**
 * Apakah sebuah revisi benar-benar ada dan dapat dipakai sebagai base drift.
 *
 * Diperiksa dengan `^{commit}` supaya ref yang bukan commit (misalnya nama
 * cabang yang salah ketik) ikut ditolak, bukan diam-diam dianggap sah.
 *
 * Suffix `^{commit}` harus ikut dikutip bersama ref-nya. Bila ia berada di
 * luar kutip, `^` dibaca cmd.exe sebagai karakter escape dan git menerima
 * ref yang rusak — hanya di Windows, sehingga gerbangnya lulus di CI Linux
 * tetapi menolak ref yang sah di mesin pengembang.
 */
function guard_ref_exists(string $ref): bool
{
    [$code] = guard_git('rev-parse --verify --quiet '.escapeshellarg($ref.'^{commit}'));

    return $code === 0;
}

/**
 * Terjemahkan glob ke regex.
 *
 * Ditulis per karakter, bukan lewat preg_quote lalu str_replace: pendekatan
 * itu mengubah `\*` hasil preg_quote menjadi `\[^/]*` dan membuat polanya
 * tidak pernah cocok, sehingga drift selalu dilaporkan bersih.
 */
function guard_glob_to_regex(string $glob): string
{
    $regex = '';
    $length = strlen($glob);

    for ($i = 0; $i < $length; $i++) {
        $char = $glob[$i];

        if ($char === '*') {
            if ($i + 1 < $length && $glob[$i + 1] === '*') {
                if ($i + 2 < $length && $glob[$i + 2] === '/') {
                    $regex .= '(?:.*/)?';
                    $i += 2;

                    continue;
                }

                $regex .= '.*';
                $i += 1;

                continue;
            }

            $regex .= '[^/]*';

            continue;
        }

        if ($char === '?') {
            $regex .= '[^/]';

            continue;
        }

        $regex .= preg_quote($char, '#');
    }

    return '#^'.$regex.'$#';
}

/**
 * @param  array<int, string>  $patterns
 */
function guard_matches_any(string $path, array $patterns): bool
{
    foreach ($patterns as $pattern) {
        if (preg_match(guard_glob_to_regex($pattern), $path) === 1) {
            return true;
        }
    }

    return false;
}

/**
 * @param  array<int, string>  $files
 * @param  array<int, string>  $patterns
 * @return array<int, string>
 */
function guard_filter(array $files, array $patterns): array
{
    $matched = [];

    foreach ($files as $file) {
        if (guard_matches_any($file, $patterns)) {
            $matched[] = $file;
        }
    }

    return array_values(array_unique($matched));
}

/**
 * @return array<int, string>
 */
function guard_markdown_files(?string $scope = null): array
{
    $root = guard_root();
    $directory = $scope === null ? $root : guard_path($scope);
    $files = [];

    if (! is_dir($directory)) {
        return [];
    }

    $iterator = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($directory, FilesystemIterator::SKIP_DOTS)
    );

    /** @var SplFileInfo $item */
    foreach ($iterator as $item) {
        if (! $item->isFile()) {
            continue;
        }

        $path = str_replace('\\', '/', $item->getPathname());
        $relative = ltrim(str_replace('\\', '/', substr($path, strlen(str_replace('\\', '/', $root)))), '/');

        if ($scope !== null) {
            $relative = $scope.'/'.ltrim(substr($relative, strlen($scope)), '/');
        }

        if (! str_ends_with($relative, '.md')) {
            continue;
        }

        if (preg_match('#(^|/)(vendor|node_modules|storage|public/build)/#', $relative) === 1) {
            continue;
        }

        $files[] = $relative;
    }

    sort($files);

    return $files;
}

/**
 * @return array<int, string>
 */
function guard_index_rows(): array
{
    $index = guard_path('docs/INDEX.md');

    if (! is_file($index)) {
        return [];
    }

    $content = (string) file_get_contents($index);
    $rows = [];

    if (preg_match('/##\s*2\.(.*?)(?=\n##\s|\z)/s', $content, $section) === 1) {
        preg_match_all('/^\|\s*`([^`]+)`\s*\|/m', $section[1], $matches);

        foreach ($matches[1] as $path) {
            $rows[] = trim($path);
        }
    }

    return array_values(array_unique($rows));
}

/**
 * Berkas dokumentasi yang ikut diperiksa tautannya.
 *
 * @return array<int, string>
 */
function guard_doc_sources(): array
{
    $targets = guard_markdown_files('docs');
    $targets[] = 'AGENTS.md';
    $targets[] = 'README.md';

    if (is_file(guard_path('CLAUDE.md'))) {
        $targets[] = 'CLAUDE.md';
    }

    $targets[] = 'llms.txt';

    return $targets;
}

/**
 * Resolusi sebuah rujukan relatif: coba relatif ke berkas, lalu ke akar repo.
 *
 * Dokumen repo ini menulis rujukan dengan dua gaya sekaligus (lihat
 * docs/INDEX.md dan AGENTS.md): ada yang relatif terhadap berkas, ada yang
 * relatif terhadap akar repo. Keduanya sah; yang diperiksa adalah apakah
 * salah satu benar-benar ada.
 */
function guard_resolve_reference(string $file, string $target): bool
{
    $directory = dirname($file);
    $candidates = [];

    if ($directory !== '.') {
        $candidates[] = $directory.'/'.$target;
    }

    $candidates[] = $target;

    foreach ($candidates as $candidate) {
        $normalized = str_replace('\\', '/', $candidate);
        $normalized = preg_replace('#^\./#', '', $normalized) ?? $normalized;

        foreach (guard_expand_glob($normalized) as $match) {
            if (file_exists(guard_path($match))) {
                return true;
            }
        }
    }

    return false;
}

/**
 * Kembangkan pola glob menjadi berkas nyata; pola tanpa wildcard
 * dikembalikan apa adanya agar pemeriksaan keberadaan tetap berlaku.
 *
 * @return array<int, string>
 */
function guard_expand_glob(string $pattern): array
{
    if (guard_has_wildcard($pattern)) {
        $matches = glob(guard_path($pattern));

        if ($matches === false || $matches === []) {
            return [$pattern];
        }

        $root = str_replace('\\', '/', guard_root());

        return array_values(array_map(
            fn (string $match): string => ltrim(str_replace('\\', '/', substr($match, strlen($root))), '/'),
            $matches
        ));
    }

    return [$pattern];
}

function guard_has_wildcard(string $value): bool
{
    return $value === '' ? false : (str_contains($value, '*') || str_contains($value, '?'));
}

/**
 * @return array{findings: array<int, string>, checked: int}
 */
function guard_check_links(): array
{
    $findings = [];
    $checked = 0;

    foreach (guard_doc_sources() as $file) {
        $absolute = guard_path($file);

        if (! is_file($absolute)) {
            continue;
        }

        $content = (string) file_get_contents($absolute);

        $references = guard_collect_references($file, $content);
        $checked += count($references);

        foreach ($references as $reference) {
            [$kind, $target] = $reference;

            if (! guard_resolve_reference($file, $target)) {
                $findings[] = $file.': '.$kind.' -> '.$target;
            }
        }
    }

    return ['findings' => array_values(array_unique($findings)), 'checked' => $checked];
}

/**
 * Kumpulkan rujukan dari sebuah berkas: tautan markdown `](...)` dan
 * path berkas-dokumen di dalam backtick.
 *
 * Gaya backtick adalah konvensi asli repo ini (109 rujukan, nol tautan
 * markdown), jadi pemeriksaan tautan yang hanya melihat `](...)` akan
 * selalu hijau tanpa memeriksa apa pun.
 *
 * @return array<int, array{0: string, 1: string}>
 */
function guard_collect_references(string $file, string $content): array
{
    $references = [];

    preg_match_all('/\]\(([^)]+)\)/', $content, $links);

    foreach ($links[1] as $target) {
        $target = trim($target);

        if ($target === '' || str_starts_with($target, '#')) {
            continue;
        }

        if (str_starts_with($target, 'file://')) {
            $references[] = ['tautan file:// dilarang', $target];

            continue;
        }

        if (preg_match('#^[a-z]+://#i', $target) === 1 || str_starts_with($target, 'mailto:')) {
            continue;
        }

        if (str_starts_with($target, '/')) {
            $references[] = ['tautan absolut dilarang', $target];

            continue;
        }

        $cleaned = preg_replace('/[#?].*$/', '', $target);

        if ($cleaned === '' || $cleaned === null) {
            continue;
        }

        $references[] = ['tautan mati', $cleaned];
    }

    $directory = dirname($file);
    preg_match_all('/`([^`\s]+\.md)`/', $content, $spans);

    foreach ($spans[1] as $target) {
        $target = trim($target);

        if ($target === '' || str_starts_with($target, '#') || str_starts_with($target, '/')) {
            continue;
        }

        if (preg_match('#^[a-z]+://#i', $target) === 1) {
            continue;
        }

        $target = (string) preg_replace('/[#?].*$/', '', $target);

        if ($target === '') {
            continue;
        }

        // Nama telanjang tanpa garis miring tetap boleh: guard_resolve_reference
        // mencoba relatif terhadap berkas pemiliknya lalu relatif akar repo,
        // sehingga `AGENTS.md` di dalam docs/ maupun `DESIGN.md` di dalam
        // docs/KAMUS_KOSAKATA.md keduanya resolve.
        $references[] = ['rujukan dokumen mati', $target];
    }

    return $references;
}

/**
 * @return array{findings: array<int, string>, checked: int}
 */
function guard_check_refs(): array
{
    $findings = [];
    $rows = guard_index_rows();
    $disk = guard_markdown_files('docs');

    foreach ($rows as $row) {
        // Baris boleh berupa pola glob (`.agents/rules/*.md`); yang diperiksa
        // adalah apakah ada berkas nyata yang cocok.
        $exists = false;

        foreach (guard_expand_glob($row) as $candidate) {
            if (file_exists(guard_path($candidate))) {
                $exists = true;

                break;
            }
        }

        if (! $exists) {
            $findings[] = 'ghost: docs/INDEX.md mendaftarkan berkas yang tidak ada -> '.$row;
        }
    }

    foreach ($disk as $file) {
        if (! in_array($file, $rows, true)) {
            $findings[] = 'orphan: berkas docs tidak terdaftar di docs/INDEX.md bagian 2 -> '.$file;
        }
    }

    $checked = count($rows) + count($disk);

    return ['findings' => $findings, 'checked' => $checked];
}

/**
 * Direktori rule per harness yang ikut diperiksa keterbacaannya.
 *
 * Satu daftar dipakai untuk mengumpulkan target maupun mengenali berkas rule,
 * supaya harness baru tidak setengah terdaftar: ikut diperiksa di satu tempat
 * tetapi lolos di tempat lain.
 *
 * @return array<int, string>
 */
function guard_rule_directories(): array
{
    return ['.agents/rules', '.claude/rules'];
}

/**
 * @return array{findings: array<int, string>, checked: int}
 */
function guard_check_readability(): array
{
    $findings = [];
    $checked = 0;

    $targets = guard_markdown_files('docs');

    // Daftar direktori rule dipakai bersama guard_rule_directories() supaya
    // harness baru cukup ditambahkan di satu tempat, bukan di dua loop terpisah
    // yang bisa tertinggal salah satu.
    foreach (guard_rule_directories() as $directory) {
        foreach (glob(guard_path($directory.'/*.md')) ?: [] as $path) {
            $targets[] = $directory.'/'.basename($path);
        }
    }

    foreach ($targets as $file) {
        $absolute = guard_path($file);

        if (! is_file($absolute)) {
            continue;
        }

        $checked++;
        $content = (string) file_get_contents($absolute);
        $bytes = strlen($content);
        $lines = substr_count($content, "\n") + 1;
        $isAntigravityRule = str_starts_with($file, '.agents/rules/');
        $isRule = guard_matches_any($file, array_map(
            fn (string $directory): string => $directory.'/*.md',
            guard_rule_directories()
        ));
        $frontmatter = [];

        if (! $isRule) {
            [, $frontmatter] = guard_frontmatter($content);

            foreach (['scope', 'canonical-for', 'sources', 'last-verified'] as $key) {
                if (! array_key_exists($key, $frontmatter)) {
                    $findings[] = $file.': frontmatter wajib hilang -> '.$key;
                }
            }

            if (array_key_exists('status', $frontmatter) && $frontmatter['status'] === 'deprecated') {
                $rows = guard_index_rows();

                if (in_array($file, $rows, true)) {
                    $findings[] = $file.': berstatus deprecated tetapi masih terdaftar di docs/INDEX.md bagian 2';
                }
            }
        }

        if ($isAntigravityRule) {
            // Antigravity membuang rule tanpa frontmatter atau trigger yang
            // tidak dikenal, dan itu terjadi diam-diam — jadi diperiksa di sini.
            [, $ruleFrontmatter] = guard_frontmatter($content);

            if (! array_key_exists('trigger', $ruleFrontmatter)) {
                $findings[] = $file.': rule Antigravity wajib punya frontmatter trigger';
            } elseif (! in_array($ruleFrontmatter['trigger'], ['always_on', 'model_decision', 'glob', 'manual'], true)) {
                $findings[] = $file.': trigger Antigravity tidak dikenal -> '.$ruleFrontmatter['trigger'];
            } elseif ($ruleFrontmatter['trigger'] === 'glob' && ! array_key_exists('globs', $ruleFrontmatter) && ! array_key_exists('glob', $ruleFrontmatter)) {
                $findings[] = $file.': trigger glob wajib menyertakan frontmatter globs';
            } elseif ($ruleFrontmatter['trigger'] === 'model_decision' && ! array_key_exists('description', $ruleFrontmatter)) {
                $findings[] = $file.': trigger model_decision wajib menyertakan frontmatter description';
            }
        }

        $body = preg_replace('/^---\n.*?\n---\n/s', '', $content) ?? $content;
        $withoutFences = preg_replace('/```.*?```/s', '', $body) ?? $body;
        $h1 = preg_match_all('/^#[ \t]+\S/m', $withoutFences);

        if ($h1 !== 1) {
            $findings[] = $file.': wajib tepat satu H1, ditemukan '.$h1;
        }

        if ($isRule && $bytes > 24000) {
            $findings[] = $file.': '.$bytes.' byte melebihi batas 24000 byte Antigravity';
        }

        // Batas baris default 400; sebuah berkas boleh menaikkannya lewat
        // frontmatter `max-lines` bila ia memang tak terbagi — misalnya kamus
        // kosakata, yang justru rusak bila dipecah karena "satu konsep, satu nama"
        // mengharuskan seluruh istilah terbaca dalam satu berkas.
        $limit = DOCS_GUARD_MAX_LINES;
        $override = $frontmatter['max-lines'] ?? null;

        if (is_string($override) && preg_match('/^\d+$/', $override) === 1) {
            $limit = (int) $override;
        }

        if ($lines > $limit) {
            $findings[] = $file.': '.$lines.' baris melebihi batas '.$limit.'; pecah per domain atau tandai max-lines dengan alasan';
        }
    }

    $llms = guard_path('llms.txt');

    if (is_file($llms)) {
        $checked++;
        $content = (string) file_get_contents($llms);
        preg_match_all('/^\s*-\s+([A-Za-z0-9._\/-]+\.md)\s*:/m', $content, $matches);

        foreach ($matches[1] as $target) {
            if (! is_file(guard_path($target))) {
                $findings[] = 'llms.txt: menunjuk berkas yang tidak ada -> '.$target;
            }
        }
    }

    return ['findings' => $findings, 'checked' => $checked];
}

/**
 * @return array{0: array<string, mixed>, 1: array<string, string>}
 */
function guard_frontmatter(string $content): array
{
    // Beberapa berkas warisan menyimpan BOM UTF-8 di awal; tanpa dibuang,
    // pemeriksaan awal "---" gagal dan seluruh frontmatter dianggap hilang.
    if (str_starts_with($content, "\u{FEFF}")) {
        $content = substr($content, 3);
    }

    $content = str_replace("\r\n", "\n", $content);

    if (! str_starts_with($content, "---\n")) {
        return [[], []];
    }

    $end = strpos($content, "\n---", 4);

    if ($end === false) {
        return [[], []];
    }

    $block = substr($content, 4, $end - 4);
    $values = [];

    foreach (explode("\n", $block) as $line) {
        if (preg_match('/^([A-Za-z0-9_-]+):\s*(.*)$/', $line, $match) !== 1) {
            continue;
        }

        $values[$match[1]] = trim($match[2], " \t\"'");
    }

    return [$values, $values];
}

/**
 * @return array<string, mixed>
 */
function guard_map(): array
{
    $path = guard_path('docs-map.json');

    if (! is_file($path)) {
        return ['rules' => [], 'escape' => []];
    }

    $decoded = json_decode((string) file_get_contents($path), true);

    return is_array($decoded) ? $decoded : ['rules' => [], 'escape' => []];
}

/**
 * Daftar berkas config harness yang wajib ada dan menunjuk dispatcher.
 *
 * Sumbernya `docs-map.json` (`harness`), supaya menambah harness baru cukup
 * satu baris di peta dan langsung ikut diperiksa di sini, pre-commit, dan CI.
 *
 * @return array<int, string>
 */
function guard_harness_files(): array
{
    $map = guard_map();
    $harness = is_array($map['harness'] ?? null) ? $map['harness'] : [];

    return array_values(array_filter(
        array_map(fn (mixed $item): string => is_string($item) ? trim($item) : '', $harness),
        fn (string $item): bool => $item !== ''
    ));
}

/**
 * Pastikan setiap berkas config harness benar-benar memasang hook.
 *
 * Sebuah harness bisa diam-diam kehilangan penegakan lokal: berkasnya terhapus
 * atau JSON-nya rusak, dan pemiliknya baru sadar setelah gate tidak pernah
 * menyala. Yang bisa dipastikan dari berkas: keberadaan, JSON yang valid (untuk
 * berkas .json), dan rujukan ke `scripts/docs-hook.php`.
 *
 * Entri registry menunjuk berkas yang benar-benar memuat rujukan dispatcher.
 * Untuk OpenCode itu plugin `.opencode/plugins/docs-enforcer.ts`, bukan
 * `opencode.json` yang hanya memuat pinning konteks L1.
 *
 * @return array{findings: array<int, string>, checked: int}
 */
function guard_check_harness(): array
{
    $findings = [];
    $files = guard_harness_files();

    foreach ($files as $file) {
        $absolute = guard_path($file);

        if (! is_file($absolute)) {
            $findings[] = $file.': berkas config harness tidak ditemukan';

            continue;
        }

        $content = (string) file_get_contents($absolute);

        if (str_ends_with($file, '.json')) {
            $decoded = json_decode($content, true);

            if (! is_array($decoded)) {
                $findings[] = $file.': JSON tidak valid -> '.json_last_error_msg();

                continue;
            }
        }

        if (! str_contains($content, 'docs-hook.php')) {
            $findings[] = $file.': tidak merujuk scripts/docs-hook.php, jadi tidak ada gate yang terpasang';
        }
    }

    return ['findings' => $findings, 'checked' => count($files)];
}

/**
 * @param  array<int, string>  $changed
 * @return array<int, array<string, mixed>>
 */
function guard_drift_findings(array $changed): array
{
    $map = guard_map();
    $rules = is_array($map['rules'] ?? null) ? $map['rules'] : [];
    $findings = [];

    foreach ($rules as $rule) {
        if (! is_array($rule)) {
            continue;
        }

        $when = is_array($rule['when'] ?? null) ? $rule['when'] : [];
        $require = is_array($rule['require'] ?? null) ? $rule['require'] : [];
        $touchedCode = guard_filter($changed, $when);

        if ($touchedCode === []) {
            continue;
        }

        $touchedDocs = guard_filter($changed, $require);

        if ($touchedDocs !== []) {
            continue;
        }

        $findings[] = [
            'type' => 'drift',
            'rule' => (string) ($rule['id'] ?? 'tanpa-nama'),
            'code' => $touchedCode,
            'require' => $require,
        ];
    }

    return $findings;
}

/**
 * @param  array<int, array<string, mixed>>  $findings
 */
function guard_drift_reason(array $findings): string
{
    $parts = [];

    foreach ($findings as $finding) {
        $parts[] = ($finding['rule'] ?? 'aturan').' (kode: '.implode(', ', array_slice((array) $finding['code'], 0, 3)).' -> wajib perbarui: '.implode(', ', (array) $finding['require']).')';
    }

    return implode('; ', $parts);
}

/**
 * @return array<int, array<string, mixed>>
 */
function guard_stale_findings(int $maxAgeDays): array
{
    $findings = [];

    foreach (guard_markdown_files('docs') as $file) {
        [, $frontmatter] = guard_frontmatter((string) file_get_contents(guard_path($file)));
        $verified = $frontmatter['last-verified'] ?? '';

        if ($verified === '' || preg_match('/^\d{4}-\d{2}-\d{2}$/', $verified) !== 1) {
            continue;
        }

        $verifiedAt = strtotime($verified);
        $sources = $frontmatter['sources'] ?? '';

        if ($verifiedAt === false || $sources === '') {
            continue;
        }

        if ($sources[0] === '[' && $sources[-1] === ']') {
            $sources = '';
        }

        $sourcePaths = array_filter(array_map(
            fn (string $item): string => trim($item, " \t\"'"),
            explode(',', $sources)
        ), fn (string $item): bool => $item !== '');

        foreach ($sourcePaths as $source) {
            $newest = guard_last_commit_date($source);

            if ($newest === null) {
                continue;
            }

            $age = (int) floor(($newest - $verifiedAt) / 86400);

            if ($age > $maxAgeDays) {
                $findings[] = [
                    'type' => 'stale',
                    'doc' => $file,
                    'last_verified' => $verified,
                    'source' => $source,
                    'source_changed' => date('Y-m-d', $newest),
                    'age_days' => $age,
                ];

                break;
            }
        }
    }

    return $findings;
}

function guard_last_commit_date(string $path): ?int
{
    if (str_contains($path, '*')) {
        $newest = null;

        foreach (glob(guard_path($path)) ?: [] as $match) {
            $relative = ltrim(str_replace('\\', '/', substr($match, strlen(str_replace('\\', '/', guard_root())))), '/');
            $date = guard_last_commit_date($relative);

            if ($date !== null && ($newest === null || $date > $newest)) {
                $newest = $date;
            }
        }

        return $newest;
    }

    if (! file_exists(guard_path($path))) {
        return null;
    }

    [$code, $lines] = guard_git('log -1 --format=%cs -- '.escapeshellarg($path));

    if ($code !== 0 || $lines === [] || $lines[0] === '') {
        return null;
    }

    $timestamp = strtotime($lines[0]);

    return $timestamp === false ? null : $timestamp;
}

/**
 * @param  array<int, string>  $findings
 */
function guard_print_list(string $title, array $findings): void
{
    if ($findings === []) {
        guard_out('OK   '.$title);

        return;
    }

    guard_out('FAIL '.$title);

    foreach ($findings as $finding) {
        guard_out('     - '.$finding);
    }
}

/**
 * @param  array<int, array<string, mixed>>  $findings
 */
function guard_print_drift(array $findings): void
{
    if ($findings === []) {
        guard_out('OK   drift: kode dan dokumen selaras');

        return;
    }

    guard_out('FAIL drift: kode berubah tanpa dokumen pendamping');

    foreach ($findings as $finding) {
        guard_out('     - '.$finding['rule'].' -> wajib perbarui: '.implode(', ', (array) $finding['require']));
        guard_out('       kode: '.implode(', ', (array) $finding['code']));
    }
}

/**
 * Alasan pelepasan drift, atau null bila tidak ada.
 *
 * Dua jalur, keduanya menuntut alasan tertulis:
 *   - label `docs-exempt` pada PR (dari env PR_LABELS)
 *   - trailer `Docs-Exempt: <alasan>` di badan PR atau pesan commit
 *
 * Jalur ini ada supaya PR yang sah tidak mati hanya karena peta dokumen
 * belum sempurna. Pelepasannya selalu dilaporkan, jadi tercatat — bukan
 * hilang tanpa jejak.
 */
function guard_escape_reason(): ?string
{
    $map = guard_map();
    $escape = is_array($map['escape'] ?? null) ? $map['escape'] : [];
    $label = is_string($escape['label'] ?? null) ? $escape['label'] : 'docs-exempt';
    $trailer = is_string($escape['trailer'] ?? null) ? $escape['trailer'] : 'Docs-Exempt:';
    $labels = getenv('PR_LABELS');

    if (is_string($labels) && $labels !== '') {
        $list = array_map('trim', explode(',', $labels));

        if (in_array($label, $list, true)) {
            return 'label '.$label.' pada PR';
        }
    }

    $body = guard_attestation_body();

    if (preg_match('/'.preg_quote($trailer, '/').'\s*(\S[^\n]*)/', $body, $match) === 1) {
        return 'trailer "'.$trailer.' '.trim($match[1]).'"';
    }

    // Pelepasan sadar dari terminal, untuk kasus darurat di mesin lokal.
    $override = getenv('DOCS_STRICT_OVERRIDE');

    if (is_string($override) && trim($override) !== '') {
        return 'DOCS_STRICT_OVERRIDE='.trim($override);
    }

    return null;
}

function guard_attestation_body(): string
{
    $body = getenv('PR_BODY');
    $sha = getenv('PR_HEAD_SHA');

    if (is_string($sha) && $sha !== '') {
        [$code, $lines] = guard_git('show -s --format=%B '.escapeshellarg($sha));

        if ($code === 0 && $lines !== []) {
            $body = ($body === false ? '' : $body)."\n".implode("\n", $lines);
        }
    }

    if ($body === false || $body === '') {
        [$code, $lines] = guard_git('log -1 --format=%B');

        if ($code === 0) {
            $body = implode("\n", $lines);
        }
    }

    return is_string($body) ? $body : '';
}

function guard_main(): int
{
    $argv = $_SERVER['argv'] ?? [];
    $options = array_slice($argv, 1);
    $flags = [];
    $base = null;
    $maxAge = 90;

    foreach ($options as $option) {
        if (str_starts_with($option, '--base=')) {
            $base = substr($option, 7);

            continue;
        }

        if (str_starts_with($option, '--max-age=')) {
            $maxAge = (int) substr($option, 10);

            continue;
        }

        $flags[$option] = true;
    }

    $json = isset($flags['--json']);
    $quiet = isset($flags['--quiet']) || isset($flags['--silent']);
    $strict = isset($flags['--strict']) || getenv('DOCS_STRICT') === '1';
    $summary = isset($flags['--summary']);
    $report = ['ok' => true, 'mode' => '', 'findings' => []];
    $exit = 0;

    $runLinks = isset($flags['--check-links']);
    $runRefs = isset($flags['--check-refs']);
    $runReadability = isset($flags['--check-readability']);
    $runHarness = isset($flags['--check-harness']);
    $runDrift = isset($flags['--drift']);
    $runStale = isset($flags['--stale']);
    $runAttestation = isset($flags['--check-attestation']);
    $runPrompt = isset($flags['--prompt']);
    $runStaged = isset($flags['--staged']);
    $runPending = isset($flags['--pending']);

    // Cakupan drift. `--staged` untuk pre-commit, `--pending` untuk hook agen
    // (index + working tree + berkas baru), `--base` untuk CI.
    $driftScope = 'range';

    if ($runStaged) {
        $runLinks = true;
        $runRefs = true;
        $runDrift = true;
        $base = null;
        $driftScope = 'staged';
    }

    if ($runPending) {
        $runDrift = true;
        $driftScope = 'pending';
    }

    if ($runDrift && $driftScope === 'range' && $base === null) {
        guard_err('--drift butuh --base=<ref>, --staged, atau --pending');

        return 2;
    }

    // Base yang tidak resolve pernah membuat gerbang melaporkan "bersih"
    // karena `git diff` gagal dan hasilnya jatuh ke daftar kosong. Untuk
    // sebuah gerbang itu kebalikan dari yang diinginkan: gagal senyap.
    // Diperiksa lebih awal, sebelum mode apa pun berjalan.
    if ($base !== null && $driftScope === 'range' && ! guard_ref_exists($base)) {
        guard_err('Base ref tidak ditemukan: '.$base);
        guard_err('Periksa ejaan ref, atau pastikan riwayat cabang sudah terambil (fetch-depth: 0).');

        return 2;
    }

    if (! $runLinks && ! $runRefs && ! $runReadability && ! $runHarness && ! $runDrift && ! $runStale && ! $runAttestation && ! $runPrompt) {
        guard_err('Tidak ada mode yang dipilih. Gunakan --check-links, --check-refs, --check-readability, --check-harness, --drift, --stale, --check-attestation, --prompt, --staged, atau --pending.');

        return 2;
    }

    if ($runLinks) {
        $result = guard_check_links();
        $report['mode'] = 'check-links';

        if (! $quiet && ! $json) {
            guard_print_list('tautan ('.$result['checked'].' diperiksa)', $result['findings']);
        }

        if ($result['findings'] !== []) {
            $report['ok'] = false;
            $report['findings'] = array_merge($report['findings'], $result['findings']);
            $exit = 1;
        }
    }

    if ($runRefs) {
        $result = guard_check_refs();

        if (! $quiet && ! $json) {
            guard_print_list('rujukan docs/INDEX.md', $result['findings']);
        }

        if ($result['findings'] !== []) {
            $report['ok'] = false;
            $report['findings'] = array_merge($report['findings'], $result['findings']);
            $exit = 1;
        }
    }

    if ($runReadability) {
        $result = guard_check_readability();

        if (! $quiet && ! $json) {
            guard_print_list('keterbacaan agen ('.$result['checked'].' berkas)', $result['findings']);
        }

        if ($result['findings'] !== []) {
            $report['ok'] = false;
            $report['findings'] = array_merge($report['findings'], $result['findings']);
            $exit = 1;
        }
    }

    if ($runHarness) {
        $result = guard_check_harness();

        if (! $quiet && ! $json) {
            guard_print_list('harness terpasang ('.$result['checked'].' berkas)', $result['findings']);
        }

        if ($result['findings'] !== []) {
            $report['ok'] = false;
            $report['findings'] = array_merge($report['findings'], $result['findings']);
            $exit = 1;
        }
    }

    if ($runDrift) {
        $changed = match ($driftScope) {
            'pending' => guard_git_changed_pending(),
            default => guard_git_changed($base),
        };

        if ($driftScope === 'pending') {
            $map = guard_map();
            $rules = is_array($map['rules'] ?? null) ? $map['rules'] : [];
            $changed = guard_pending_files($rules, $changed);
        }

        $findings = guard_drift_findings($changed);
        $escaped = null;

        if ($findings !== []) {
            $escaped = guard_escape_reason();
        }

        if ($findings !== [] && $escaped !== null) {
            if (! $quiet && ! $json) {
                guard_out('WARN drift dilepas oleh '.$escaped);
                guard_out('     tersisa '.count($findings).' aturan yang wajib diselaraskan segera');
            } elseif ($summary) {
                guard_out('> Drift dilepas oleh '.$escaped.' — '.count($findings).' aturan tetap perlu diselaraskan.');
            }

            $findings = [];
        }

        $report['mode'] = 'drift';
        $report['escaped_by'] = $escaped;

        if (! $quiet && ! $json) {
            guard_print_drift($findings);
        }

        if ($findings !== []) {
            $report['ok'] = false;
            $report['findings'] = $findings;
            $exit = 1;
        }
    }

    if ($runStale) {
        $findings = guard_stale_findings($maxAge);
        $report['mode'] = 'stale';

        if (! $quiet && ! $json) {
            if ($findings === []) {
                guard_out('OK   ketebasan: tidak ada dokumen basi');
            } else {
                guard_out('FAIL ketebasan: '.count($findings).' dokumen basi');

                foreach ($findings as $finding) {
                    guard_out('     - '.$finding['doc'].': last-verified '.$finding['last_verified'].', tetapi '.$finding['source'].' berubah '.$finding['source_changed']);
                }
            }
        }

        $report['findings'] = $findings;
    }

    if ($runAttestation) {
        $body = guard_attestation_body();
        $missing = [];

        if (preg_match('/\[Docs Consulted:[^\]]*\]/', $body) !== 1) {
            $missing[] = 'blok [Docs Consulted: ...] tidak ditemukan di badan PR atau pesan commit';
        }

        if (preg_match('/\[Docs Updated:[^\]]*\]/', $body) !== 1) {
            $missing[] = 'blok [Docs Updated: ...] tidak ditemukan di badan PR atau pesan commit';
        }

        if (preg_match('/\[Docs Updated:\s*None needed\s*[—-]\s*\S+/', $body) === 1) {
            $missing = array_values(array_filter($missing, fn (string $item): bool => ! str_contains($item, 'Docs Updated')));
        }

        if (! $quiet && ! $json) {
            guard_print_list('atestasi konfirmasi agen', $missing);
        }

        if ($missing !== []) {
            $report['ok'] = false;
            $report['findings'] = array_merge($report['findings'], $missing);
            $exit = 1;
        }
    }

    if ($runPrompt) {
        $changed = guard_git_changed($base);
        $findings = guard_drift_findings($changed);

        if ($strict) {
            $findings = $findings;
        }

        $lines = [
            '# Tugas: selaraskan dokumentasi',
            '',
            'Perubahan kode berikut belum punya pendamping dokumen. Baca dokumen terkait,',
            'lalu perbarui hanya bagian yang faktanya berubah. Jangan menyalin isi dokumen.',
            'Perbarui `last-verified` berkas yang tersentuh. Jangan mengubah kode.',
            '',
        ];

        foreach ($findings as $finding) {
            $lines[] = '## Aturan '.$finding['rule'];
            $lines[] = '- Berkas kode berubah: '.implode(', ', (array) $finding['code']);
            $lines[] = '- Dokumen wajib diperbarui: '.implode(', ', (array) $finding['require']);
            $lines[] = '';
        }

        if ($findings === []) {
            $lines[] = 'Tidak ada drift yang terdeteksi.';
        }

        guard_out(implode("\n", $lines));
    }

    if ($json) {
        guard_out((string) json_encode($report, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
    }

    // Keluaran ringkas untuk skrip shell: jumlah temuan saja. Menghindari
    // inline PHP di dalam skrip, yang rapuh terhadap aturan quoting tiap shell.
    if (isset($flags['--count'])) {
        guard_out((string) count($report['findings']));
    }

    if ($summary) {
        if ($report['findings'] === []) {
            guard_out('| Pemeriksaan | Hasil |');
            guard_out('| --- | --- |');
            guard_out('| Dokumentasi | bersih |');
        } else {
            guard_out('### Temuan Dokumentasi');
            guard_out('');
            guard_out('| Jenis | Berkas / Aturan | Keterangan |');
            guard_out('| --- | --- | --- |');

            foreach ($report['findings'] as $finding) {
                if (is_array($finding)) {
                    guard_out('| drift | '.($finding['rule'] ?? '-').' | wajib perbarui: '.implode(', ', (array) ($finding['require'] ?? [])).' |');

                    continue;
                }

                guard_out('| *. | - | '.$finding.' |');
            }
        }
    }

    if (! $json && ! $quiet && $exit === 0) {
        guard_out('');
        guard_out('Guard dokumentasi: bersih.');
    }

    if (! $json && ! $quiet && $exit !== 0) {
        guard_out('');
        guard_out(($strict ? 'STRICT ' : '').'Guard dokumentasi: '.count($report['findings']).' temuan.');
    }

    return $exit;
}

exit(guard_main());
