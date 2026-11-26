import {
    Diagnostic,
    DiagnosticRelatedInformation,
    Location,
} from "vscode-languageserver";

import { DiagnosticCodes } from "@tt3/shared";
import { createDiagnosticFromRange } from "../diagnostics";
import { ProjectIndex } from "../project-index";

function isIncludedScript(index: ProjectIndex, uri: string): boolean {
    return index.getScriptFileRole(uri) === "included-script";
}

/**
 * Find the names script code makes global: names an included script declares
 * at its root, which the browser makes real globals, and names in global
 * exports.
 *
 * @param index Project index.
 * @param declarationKind Kind for root-level declarations in script code.
 * @param globalExportKind Kind for `window`/`globalThis` writes.
 * @returns The names.
 */
export function findScriptGlobals(
    index: ProjectIndex,
    declarationKind: number,
    globalExportKind: number,
): Set<string> {
    return new Set(
        [
            ...index.getProjectReferences([declarationKind], (u) =>
                isIncludedScript(index, u),
            ),
            ...index.getProjectReferences([globalExportKind]),
        ].map((ref) => ref.contents),
    );
}

/**
 * Generate warnings for a document's uses of script-local declarations: bare
 * names in passage code that only a root-level declaration in Story
 * JavaScript binds, which the story format keeps out of the passage's reach.
 *
 * A name isn't reported when an included script declares it at its root,
 * since the browser makes that a real global, or when any script code writes
 * it as `window.<name>` or `globalThis.<name>`. The check reads the whole
 * index, so editing Story JavaScript updates warnings in other documents
 * without re-parsing them.
 *
 * @param uri URI of the document to check.
 * @param index Project index.
 * @param options Symbol kinds and message details.
 * @param options.declarationKind Kind for root-level declarations in script
 * code, from Story JavaScript and included scripts alike.
 * @param options.globalExportKind Kind for `window`/`globalThis` writes.
 * @param options.useKinds Kinds for bare names at use sites.
 * @param options.isUse Whether a bare name of a use kind is a use site, for
 * kinds that also cover names that aren't. Every one is by default.
 * @param options.assignTo Objects the message suggests assigning the name to,
 * in order (`["window", "setup"]`).
 * @returns The warnings.
 */
export function generateScriptLocalDeclarationDiagnostics(
    uri: string,
    index: ProjectIndex,
    {
        declarationKind,
        globalExportKind,
        useKinds,
        isUse = () => true,
        assignTo,
    }: {
        declarationKind: number;
        globalExportKind: number;
        useKinds: readonly number[];
        isUse?: (name: string, location: Location) => boolean;
        assignTo: readonly string[];
    },
): Diagnostic[] {
    const uses = useKinds.flatMap(
        (kind) => index.getReferences(uri, kind) ?? [],
    );
    if (uses.length === 0) return [];

    const globals = findScriptGlobals(index, declarationKind, globalExportKind);
    const declarations = new Map<string, Location>();
    for (const ref of index.getProjectReferences(
        [declarationKind],
        (u) => !isIncludedScript(index, u),
    )) {
        if (!declarations.has(ref.contents) && ref.locations.length > 0)
            declarations.set(ref.contents, ref.locations[0]);
    }

    const code = DiagnosticCodes.ScriptDeclarationNotGlobal;
    const diagnostics: Diagnostic[] = [];
    for (const use of uses) {
        const name = use.contents;
        const declaration = declarations.get(name);
        if (declaration === undefined || globals.has(name)) continue;
        const suggestion = assignTo
            .map((object) => `\`${object}.${name}\``)
            .join(" or ");
        for (const location of use.locations) {
            if (
                !isUse(name, location) ||
                index.diagnosticIsDisabled(uri, code, location.range)
            )
                continue;
            const diagnostic = createDiagnosticFromRange(
                code,
                location.range,
                `\`${name}\` is declared in Story JavaScript, so passages can't see it; assign it to ${suggestion} instead`,
            );
            diagnostic.relatedInformation = [
                DiagnosticRelatedInformation.create(
                    declaration,
                    `\`${name}\` is declared here`,
                ),
            ];
            diagnostics.push(diagnostic);
        }
    }
    return diagnostics;
}
