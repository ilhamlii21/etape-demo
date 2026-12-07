import { spawn } from "node:child_process";
import type { Plugin } from "@opencode-ai/plugin";
import { define } from "@opencode-ai/plugin/v2/promise";

/**
 * Penegak dokumentasi untuk OpenCode.
 *
 * Instruksi di AGENTS.md tidak mengikat; plugin ini yang deterministik.
 * `tool.execute.before` memanggil scripts/docs-hook.php gate dan melempar
 * galat saat exit code 2, sehingga aksi tulis dibatalkan selama drift
 * dokumen terdeteksi. Tool subagen ("task") ikut diperiksa supaya subagen
 * tidak bisa menulis tanpa melewati gerbang.
 *
 * Plugin dimuat otomatis dari .opencode/plugins/ (lihat rujukan Plugins OpenCode).
 */

const WRITE_TOOLS = new Set(["edit", "write", "bash", "task"]);

/**
 * Biner PHP yang dipakai memanggil dispatcher.
 *
 * `php` dari PATH tidak selalu ada (di mesin pengembang Windows, PHP sering
 * hanya terpasang lewat XAMPP/Laragon), sehingga tanpa fallback ini hook gagal
 * spawn dan gerbangnya diam-diam tidak pernah menyala. DOCS_PHP_BIN menang
 * lebih dulu untuk mesin yang penempatannya berbeda.
 */
const phpCandidates = (): string[] => {
    const configured = process.env.DOCS_PHP_BIN?.trim();

    return [
        ...(configured ? [configured] : []),
        "php",
        "C:\\xampp\\php\\php.exe",
    ];
};

const isEditingDoc = (input: { tool: string; args?: Record<string, unknown> }): boolean => {
    if (input.tool === "bash") {
        return false;
    }

    const raw = input.args?.file_path ?? input.args?.path ?? input.args?.filePath;
    const target = typeof raw === "string" ? raw : "";

    if (!target) {
        return false;
    }

    const normalized = target.replace(/\\/g, "/");

    return (
        normalized.includes("docs/") ||
        normalized.endsWith(".md") ||
        normalized.endsWith("docs-map.json") ||
        normalized.endsWith("llms.txt")
    );
};

export const DocsEnforcer: Plugin = async ({ directory }) => {
    const hookPath = `${directory}/scripts/docs-hook.php`;

    const runHook = (event: string): Promise<string> => {
        const [binary, ...fallbacks] = phpCandidates();

        return new Promise((resolve, reject) => {
            const attempt = (candidates: string[]): void => {
                const [current, ...rest] = candidates;
                let errored = false;

                const child = spawn(current, [hookPath, event, "--agent=opencode"], {
                    cwd: directory,
                    windowsHide: true,
                });

                let stdout = "";
                let stderr = "";

                child.stdout?.on("data", (chunk: Buffer) => {
                    stdout += chunk.toString();
                });

                child.stderr?.on("data", (chunk: Buffer) => {
                    stderr += chunk.toString();
                });

                child.on("error", () => {
                    errored = true;

                    if (rest.length > 0) {
                        attempt(rest);

                        return;
                    }

                    // Semua kandidat gagal dipanggil; loloskan agar agen tidak membeku
                    resolve("");
                });

                child.on("close", (code) => {
                    if (errored) {
                        return;
                    }

                    const cleanStdout = stdout.trim();
                    const cleanStderr = stderr.trim();
                    const output = cleanStdout !== "" ? cleanStdout : cleanStderr;

                    if (code === 2) {
                        reject(new Error(output === "" ? "Drift dokumen." : output));

                        return;
                    }

                    resolve(output);
                });
            };

            attempt([binary, ...fallbacks]);
        });
    };

    return {
        "tool.execute.before": async (input) => {
            if (!WRITE_TOOLS.has(input.tool) || isEditingDoc(input)) {
                return;
            }

            try {
                await runHook("gate");
            } catch (error) {
                const detail = error instanceof Error ? error.message : String(error);

                throw new Error(
                    `Aksi dibatalkan oleh penegak dokumentasi.\n${detail}\n` +
                        `Perbarui dokumen yang disebut di atas pada siklus ini, lalu ulangi aksi yang sama.`,
                    { cause: error },
                );
            }
        },

        event: async ({ event }) => {
            if (event.type !== "session.idle") {
                return;
            }

            try {
                const message = await runHook("stop");

                if (message) {
                    console.warn(message);
                }
            } catch (error) {
                const detail = error instanceof Error ? error.message : String(error);

                console.error(detail);
            }
        },
    };
};

export default define({
    id: "docs-enforcer",
    setup: async () => {},
});
