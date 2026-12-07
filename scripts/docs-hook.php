<?php

declare(strict_types=1);

/**
 * Dispatcher hook dokumentasi ETAPE BMS.
 *
 * Satu implementasi, empat kontrak: Antigravity, Claude Code, Codex, dan
 * OpenCode memanggil subcommand yang sama; bentuk masuk dan keluaran
 * disesuaikan otomatis dari ciri payload masing-masing.
 *
 * Pemakaian:
 *   php scripts/docs-hook.php preflight [--agent=auto|antigravity|claude|codex|opencode]
 *   php scripts/docs-hook.php gate      [--agent=...]
 *   php scripts/docs-hook.php stop      [--agent=...]
 *
 * Sumber keluaran:
 *   Antigravity : JSON di stdout (injectSteps / decision)
 *   Claude Code : JSON hookSpecificOutput di stdout, keluar 0
 *   Codex       : kontrak keluaran sama dengan Claude Code
 *   OpenCode    : teks di stdout; keluar 2 saat menolak (plugin melempar galat)
 */
const DOCS_HOOK_MAX_NAG = 3;

const DOCS_HOOK_STATE_PREFIX = 'docs-hook-';

/**
 * @return array<string, mixed>
 */
function hook_input(): array
{
    $raw = stream_get_contents(STDIN);

    if ($raw === false || trim($raw) === '') {
        return [];
    }

    $decoded = json_decode($raw, true);

    return is_array($decoded) ? $decoded : [];
}

/**
 * Deteksi agent dari bentuk payload.
 *
 * Antigravity selalu menyertakan conversationId dan workspacePaths.
 * Codex menyertakan turn_id (ekstensi khas Codex) pada hook berlingkup giliran.
 * Claude Code menyertakan hook_event_name dan biasanya session_id.
 * Sisanya (misalnya dipanggil manual atau dari skrip) diperlakukan generik.
 *
 * Payload Claude Code dan Codex saling tumpang tindih (keduanya membawa
 * hook_event_name, session_id, cwd, dan permission_mode), jadi tidak ada ciri
 * tunggal yang membedakan keduanya secara andal. Itu tidak masalah di sini
 * karena keduanya memakai kontrak keluaran yang sama persis (lihat
 * hook_agent_is_json): salah tebak di antara keduanya hanya memengaruhi nama
 * berkas state di direktori sementara, bukan keputusan gate. Karena itu setiap
 * config harness tetap memanggil dengan --agent=<nama> eksplisit, dan deteksi
 * otomatis hanya jaring pengaman untuk pemanggilan manual.
 */
function hook_agent(array $input, string $forced): string
{
    if ($forced !== 'auto') {
        return $forced;
    }

    if (array_key_exists('conversationId', $input) || array_key_exists('workspacePaths', $input)) {
        return 'antigravity';
    }

    if (array_key_exists('turn_id', $input)) {
        return 'codex';
    }

    if (array_key_exists('hook_event_name', $input) || array_key_exists('session_id', $input)) {
        return 'claude';
    }

    return 'generic';
}

/**
 * Apakah agent memakai kontrak keluaran JSON `hookSpecificOutput`.
 *
 * Claude Code dan Codex berbagi kontrak ini, jadi keduanya diperlakukan sama di
 * seluruh cabang keluaran. Menyatukannya di sini mencegah satu harness
 * tertinggal saat kontrak yang lain diperbarui.
 */
function hook_agent_is_json(string $agent): bool
{
    return $agent === 'claude' || $agent === 'codex';
}

/**
 * Nama event seperti dilaporkan harness pada payload.
 *
 * Nilainya dipakai apa adanya di `hookSpecificOutput.hookEventName`. Sebelumnya
 * nilai ini di-hardcode `UserPromptSubmit`, sehingga `SessionStart` dikirim
 * sebagai `UserPromptSubmit` dan bentuk keluarannya tidak cocok dengan event
 * yang sebenarnya sedang berjalan.
 */
function hook_event_name(array $input): ?string
{
    $name = $input['hook_event_name'] ?? null;

    return is_string($name) && $name !== '' ? $name : null;
}

/**
 * @return array<string, mixed>
 */
function hook_options(): array
{
    $options = ['agent' => 'auto'];

    foreach (array_slice($_SERVER['argv'] ?? [], 2) as $argument) {
        if (str_starts_with($argument, '--agent=')) {
            $options['agent'] = substr($argument, 8);
        }
    }

    return $options;
}

function hook_json(array $payload): void
{
    fwrite(STDOUT, (string) json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)."\n");
}

function hook_text(string $text): void
{
    fwrite(STDOUT, $text."\n");
}

/**
 * Ringkasan peta dokumen untuk disuntikkan sebagai konteks.
 */
function hook_preflight_message(): string
{
    return implode("\n", [
        'Dokumen ETAPE BMS — baca sebelum bertindak.',
        '',
        'Langkah wajib:',
        '1. Baca docs/INDEX.md bagian 1, tentukan berkas yang relevan dengan tugas ini.',
        '2. Baca berkas itu sebelum Write/Edit/run_command pertama.',
        '3. Setelah mengubah kode, selaraskan dokumen pendamping pada siklus yang sama.',
        '',
        'Peta kode -> dokumen (docs-map.json):',
        '- routes/**, app/Http/{Controllers,Requests,Middleware} -> docs/api/routes-*.md',
        '- app/{Models,Enums}, database/** -> docs/DOMAIN_MODEL.md',
        '- app/{Policies,Actions} -> docs/ROLES_WORKFLOW.md',
        '- resources/js/{constants,pages,components,layouts} -> docs/KAMUS_KOSAKATA.md',
        '- package.json, composer.json, CI, scripts/docs-* -> docs/RULES.md',
        '- config/**, .env.example, vite.config.ts -> docs/ARCHITECTURE.md',
        '- AGENTS.md, CLAUDE.md, llms.txt, .agents/**, .claude/** -> docs/INDEX.md',
        '',
        'Akhiri balasan dengan:',
        '[Docs Consulted: <path>]',
        '[Docs Updated: <path> | None needed — <alasan>]',
    ]);
}

/**
 * Hitung drift pada perubahan yang belum dikomit.
 *
 * @return array{blocked: bool, reason: string}
 */
function hook_drift(): array
{
    $guard = dirname(__FILE__).DIRECTORY_SEPARATOR.'docs-guard.php';

    if (! is_file($guard)) {
        return ['blocked' => false, 'reason' => ''];
    }

    $command = escapeshellarg(PHP_BINARY).' '.escapeshellarg($guard).' --drift --pending --json --quiet';
    $output = [];
    $code = 0;
    exec($command.' 2>&1', $output, $code);

    if ($code === 0) {
        return ['blocked' => false, 'reason' => ''];
    }

    $decoded = json_decode(implode('', $output), true);

    if (! is_array($decoded) || ($decoded['findings'] ?? []) === []) {
        // Menolak aksi karena galat tak terduga akan membekukan agen. Lebih
        // baik lolos dan biarkan CI yang menegakkan.
        return ['blocked' => false, 'reason' => ''];
    }

    $parts = [];

    foreach ($decoded['findings'] as $finding) {
        if (! is_array($finding)) {
            continue;
        }

        $require = is_array($finding['require'] ?? null) ? $finding['require'] : [];
        $code_files = is_array($finding['code'] ?? null) ? $finding['code'] : [];
        $parts[] = 'kode '.implode(', ', array_slice($code_files, 0, 3)).' -> wajib perbarui '.implode(', ', $require);
    }

    return [
        'blocked' => true,
        'reason' => 'Drift dokumen: '.implode('; ', $parts).'. Perbarui dokumen itu pada siklus ini, lalu ulangi aksi.',
    ];
}

function hook_state_path(string $key): string
{
    $safe = preg_replace('/[^A-Za-z0-9_-]/', '', $key) ?? 'default';

    if ($safe === '') {
        $safe = 'default';
    }

    return sys_get_temp_dir().DIRECTORY_SEPARATOR.DOCS_HOOK_STATE_PREFIX.$safe.'.json';
}

function hook_state_read(string $key): int
{
    $path = hook_state_path($key);

    if (! is_file($path)) {
        return 0;
    }

    $decoded = json_decode((string) file_get_contents($path), true);

    return is_array($decoded) && isset($decoded['nag']) ? (int) $decoded['nag'] : 0;
}

function hook_state_write(string $key, int $nag): void
{
    file_put_contents(hook_state_path($key), (string) json_encode(['nag' => $nag]));
}

function hook_state_clear(string $key): void
{
    $path = hook_state_path($key);

    if (is_file($path)) {
        unlink($path);
    }
}

function hook_conversation_key(array $input, string $agent): string
{
    foreach (['conversationId', 'session_id', 'sessionID'] as $candidate) {
        if (isset($input[$candidate]) && is_string($input[$candidate]) && $input[$candidate] !== '') {
            return $agent.'-'.$input[$candidate];
        }
    }

    return $agent.'-default';
}

function hook_is_editing_doc(array $input): bool
{
    $target = $input['tool_input']['file_path']
        ?? $input['tool_input']['path']
        ?? $input['filePath']
        ?? $input['path']
        ?? '';

    if (! is_string($target) || $target === '') {
        return false;
    }

    $normalized = str_replace('\\', '/', $target);

    return str_contains($normalized, 'docs/')
        || str_ends_with($normalized, '.md')
        || str_ends_with($normalized, 'docs-map.json')
        || str_ends_with($normalized, 'llms.txt');
}

function hook_run(string $event): int
{
    $options = hook_options();
    $input = hook_input();
    $agent = hook_agent($input, $options['agent']);
    $key = hook_conversation_key($input, $agent);
    $hookEventName = hook_event_name($input);

    if ($event === 'preflight') {
        $message = hook_preflight_message();

        if ($agent === 'antigravity') {
            hook_json(['injectSteps' => [['ephemeralMessage' => $message]]]);

            return 0;
        }

        if (hook_agent_is_json($agent)) {
            hook_json([
                'hookSpecificOutput' => [
                    'hookEventName' => $hookEventName ?? 'UserPromptSubmit',
                    'additionalContext' => $message,
                ],
            ]);

            return 0;
        }

        hook_text($message);

        return 0;
    }

    if ($event === 'gate') {
        if (hook_is_editing_doc($input)) {
            if ($agent === 'antigravity') {
                hook_json(['decision' => 'allow']);

                return 0;
            }

            return 0;
        }

        $drift = hook_drift();

        if (! $drift['blocked']) {
            hook_state_clear($key);

            if ($agent === 'antigravity') {
                hook_json(['decision' => 'allow']);

                return 0;
            }

            return 0;
        }

        if ($agent === 'antigravity') {
            hook_json(['decision' => 'deny', 'reason' => $drift['reason']]);

            return 0;
        }

        if (hook_agent_is_json($agent)) {
            hook_json([
                'hookSpecificOutput' => [
                    'hookEventName' => $hookEventName ?? 'PreToolUse',
                    'permissionDecision' => 'deny',
                    'permissionDecisionReason' => $drift['reason'],
                ],
            ]);

            return 0;
        }

        // OpenCode: plugin memanggil skrip ini dan melempar galat saat kode 2.
        hook_text($drift['reason']);

        return 2;
    }

    if ($event === 'stop') {
        $drift = hook_drift();

        if (! $drift['blocked']) {
            hook_state_clear($key);

            if ($agent === 'antigravity') {
                hook_json([]);

                return 0;
            }

            return 0;
        }

        $nag = hook_state_read($key);

        if ($nag >= DOCS_HOOK_MAX_NAG) {
            // Anggaran nag habis: lepaskan agar sesi tidak menggantung.
            // Sisa penegakan diserahkan ke pre-commit dan CI.
            hook_state_clear($key);
            $message = $drift['reason'].' Anggaran penahanan habis; lanjutkan dan biarkan CI menegakkan.';

            if ($agent === 'antigravity') {
                hook_json(['decision' => 'allow', 'reason' => $message]);

                return 0;
            }

            hook_text($message);

            return 0;
        }

        hook_state_write($key, $nag + 1);
        $message = $drift['reason'].' (penahanan '.($nag + 1).'/'.DOCS_HOOK_MAX_NAG.')';

        if ($agent === 'antigravity') {
            hook_json(['decision' => 'continue', 'reason' => $message]);

            return 0;
        }

        if (hook_agent_is_json($agent)) {
            // Kontrak resmi Stop untuk Claude Code dan Codex: `decision: block`
            // menahan penghentian dan `reason` dikirim balik sebagai instruksi
            // lanjutan. Dikonfirmasi di rujukan Hooks kedua harness.
            hook_json(['decision' => 'block', 'reason' => $message]);

            return 0;
        }

        hook_text($message);

        return 0;
    }

    fwrite(STDERR, 'Subcommand tidak dikenal: '.$event."\n");

    return 2;
}

$events = $_SERVER['argv'] ?? [];
$event = $events[1] ?? '';

if (! in_array($event, ['preflight', 'gate', 'stop'], true)) {
    fwrite(STDERR, "Pemakaian: php scripts/docs-hook.php <preflight|gate|stop> [--agent=auto|antigravity|claude|codex|opencode]\n");

    exit(2);
}

exit(hook_run($event));
