import { ProjectIndex, ProjSymbol } from "../../project-index";
import { OSugarCubeSymbolKind, SugarCubeSymbol } from "./types";

// SugarCube's `Patterns.macroName`, less the `=` and `-` built-in macros
const macroNameRegex = /^[A-Za-z][\w-]*$/;

/**
 * Is a name one SugarCube takes for a new macro? `Macro.add` throws on any
 * other name.
 *
 * @param name Name to check.
 * @returns True if it's a valid macro name.
 */
export function isMacroName(name: string): boolean {
    return macroNameRegex.test(name);
}

/**
 * Is a story macro (a widget or a `Macro.add` macro) with this name defined
 * anywhere in the project?
 *
 * @param name Story macro name.
 * @param index Project index.
 */
export function storyMacroExists(name: string, index: ProjectIndex): boolean {
    return index
        .getProjectDefinitions(OSugarCubeSymbolKind.StoryMacro)
        .some((d) => d.contents === name);
}

/**
 * Is a name that `storyMacroExists` finds only a child tag's?
 *
 * @param name Story macro name.
 * @param index Project index.
 */
export function isOnlyChildTag(name: string, index: ProjectIndex): boolean {
    const defs = index
        .getProjectDefinitions(OSugarCubeSymbolKind.StoryMacro)
        .filter((d) => d.contents === name);
    return defs.length > 0 && defs.every(isChildTag);
}

/**
 * Is a story macro definition a child tag a `Macro.add` definition's `tags`
 * names, rather than a macro?
 *
 * @param definition Story macro definition.
 */
export function isChildTag(definition: ProjSymbol): boolean {
    return (definition as SugarCubeSymbol).childTag === true;
}

/**
 * Is a story macro use named `endname` really the `<<endname>>` closing tag
 * of a container story macro `name`?
 *
 * The parser can't tell, as story macros are defined elsewhere, so it records
 * `<<endname>>` as a use of a story macro `endname`. SugarCube treats it as a
 * closing tag when `name` is a container, unless a story macro `endname`
 * exists. A child tag `endname` doesn't count, since SugarCube shares the tag
 * between the macros.
 *
 * @param name Name of the story macro use.
 * @param index Project index.
 */
export function isStoryMacroEndTag(name: string, index: ProjectIndex): boolean {
    if (!name.startsWith("end")) return false;
    const openingName = name.slice(3);
    const defs = index.getProjectDefinitions(
        OSugarCubeSymbolKind.StoryMacro,
    ) as SugarCubeSymbol[];
    return (
        !defs.some((d) => d.contents === name && !isChildTag(d)) &&
        defs.some((d) => d.contents === openingName && d.container)
    );
}
