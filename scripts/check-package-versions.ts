/**
 * Look for more that one version of packages whose types need to be the same
 * across client, server, and shared workspaces.
 *
 * I need this b/c `vscode-languageclient` and `vscode-languageserver` pin
 * `vscode-languageserer-protocol` exactly, and they can differ (as can the
 * version in the shared workspace), which gives rise to TS2769 errors when
 * checking types.
 */
import { readFileSync } from "fs";
import { join } from "path";

const MUST_BE_UNIQUE = ["vscode-jsonrpc", "vscode-languageserver-protocol"];

const lock = JSON.parse(
    readFileSync(join(__dirname, "..", "package-lock.json"), "utf-8"),
) as { packages: Record<string, { version?: string }> };

const found = new Map<string, Map<string, string[]>>();
for (const [path, info] of Object.entries(lock.packages)) {
    const name = path.split("node_modules/").pop() ?? "";
    if (!MUST_BE_UNIQUE.includes(name) || !info.version) continue;
    const versions = found.get(name) ?? new Map<string, string[]>();
    versions.set(info.version, [...(versions.get(info.version) ?? []), path]);
    found.set(name, versions);
}

let failed = false;
for (const [name, versions] of found) {
    if (versions.size > 1) {
        failed = true;
        console.error(`Multiple versions of ${name} in package-lock.json:`);
        for (const [version, paths] of versions) {
            console.error(`  ${version}: ${paths.join(", ")}`);
        }
    }
}
if (failed) {
    console.error(
        "Reconcile the pinned versions of vscode-languageclient, vscode-languageserver, and shared's vscode-languageserver-protocol so they're the same.",
    );
    process.exit(1);
}
console.log("Protocol package versions match.");
