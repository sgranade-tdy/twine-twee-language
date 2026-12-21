import { Definition, Position } from "vscode-languageserver";
import { TextDocument } from "vscode-languageserver-textdocument";

import { getStoryFormatParser } from "./passage-text-parsers";
import { ProjectIndex } from "./project-index";

export function getDefinitionAt(
    document: TextDocument,
    position: Position,
    index: ProjectIndex,
): Definition | undefined {
    // First: check the index
    const definition = index.getDefinitionBySymbolAt(document.uri, position);
    if (definition !== undefined) {
        // A name defined more than once has every definition offered
        const locations = index.getSymbolDefinitionsByName(
            definition.contents,
            definition.kind,
        );
        return locations.length > 1 ? locations : definition.location;
    }

    // Second: check the story format
    return getStoryFormatParser(
        index.getStoryData()?.storyFormat,
    )?.getDefinitionAt(document, position, index);
}
