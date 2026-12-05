import "mocha";
import { expect } from "chai";
import {
    CompletionList,
    Location,
    Position,
    Range,
    TextEdit,
} from "vscode-languageserver";
import { TextDocument } from "vscode-languageserver-textdocument";

import { buildInsertInfo } from "./inserts/insert-builders";
import { buildModifierInfo } from "./modifiers/modifier-builders";
import { buildDocument, buildPassage } from "../../builders";
import { EmbeddedDocument } from "../../../embedded-languages";
import { Index } from "../../../project-index";
import {
    ChapbookFunctionInfo,
    ChapbookSymbol,
    ChapbookSymbolKind,
    FirstArgument,
    OChapbookSymbolKind,
    InsertInfo,
    ModifierInfo,
} from "../../../passage-text-parsers/chapbook/types";
import {
    ArgumentRequirement,
    ValueType,
} from "../../../passage-text-parsers/chapbook/types";

import * as uut from "../../../passage-text-parsers/chapbook";

/**
 * What the project and the story format around the completion hold.
 */
interface ChapbookOptions {
    /**
     * Built-in modifiers, in place of Chapbook's own.
     */
    modifiers?: readonly ModifierInfo[];
    /**
     * Built-in inserts, in place of Chapbook's own.
     */
    inserts?: readonly InsertInfo[];
    /**
     * Custom modifiers another file defines.
     */
    customModifiers?: readonly ChapbookSymbol[];
    /**
     * Custom inserts another file defines.
     */
    customInserts?: readonly ChapbookSymbol[];
    /**
     * References in the project, as `[contents, kind]`.
     */
    references?: readonly (readonly [string, ChapbookSymbolKind])[];
    /**
     * Embedded documents deferred to the story format, built from the
     * passage's document.
     */
    embedded?: (document: TextDocument) => EmbeddedDocument[];
}

/**
 * Completion list at the `|` in a Chapbook passage named "I'm a passage!".
 *
 * Chapbook's own modifiers and inserts are replaced by `modifiers` and
 * `inserts`, which default to none.
 *
 * @param textWithCursor Passage text with `|` at the cursor. A `:: Passage`
 * header goes before it, so the text starts on line 1.
 * @param options What the project and story format hold.
 * @returns The list, if there is one.
 */
function chapbookCompletionsAt(
    textWithCursor: string,
    {
        modifiers = [],
        inserts = [],
        customModifiers = [],
        customInserts = [],
        references = [],
        embedded = () => [],
    }: ChapbookOptions = {},
): CompletionList | null | undefined {
    const fullText = `:: Passage\n${textWithCursor}`;
    const offset = fullText.lastIndexOf("|");
    const doc = buildDocument({
        uri: "fake-uri",
        content: fullText.slice(0, offset) + fullText.slice(offset + 1),
    });
    const index = new Index();
    index.setPassages("fake-uri", [
        buildPassage({
            label: "I'm a passage!",
            scope: Range.create(0, 0, doc.lineCount, 0),
        }),
    ]);
    index.setDefinitions("source-uri", [...customModifiers, ...customInserts]);
    index.setReferences(
        "fake-uri",
        references.map(([contents, kind]) => ({
            contents,
            locations: [Location.create("fake-uri", Range.create(0, 0, 0, 0))],
            kind,
        })),
    );
    const parser = uut.getChapbookParser(undefined, {
        allModifiers: () => [...modifiers],
        allInserts: () => [...inserts],
    });

    return parser?.generateCompletions(
        doc,
        doc.positionAt(offset),
        embedded(doc),
        index,
    );
}

/**
 * A custom modifier that another file defines.
 *
 * @param name Modifier name, which also gives its match (spaces match any
 * whitespace).
 * @param info Anything else about the modifier.
 * @returns The modifier's symbol.
 */
function customModifierSymbol(
    name: string,
    info: Partial<ChapbookFunctionInfo> = {},
): ChapbookSymbol {
    return customFunctionSymbol(name, OChapbookSymbolKind.CustomModifier, info);
}

/**
 * A custom insert that another file defines.
 *
 * @param name Insert name, which also gives its match (spaces match any
 * whitespace).
 * @param info Anything else about the insert.
 * @returns The insert's symbol.
 */
function customInsertSymbol(
    name: string,
    info: Partial<ChapbookFunctionInfo> = {},
): ChapbookSymbol {
    return customFunctionSymbol(name, OChapbookSymbolKind.CustomInsert, info);
}

/**
 * A custom modifier or insert that another file defines.
 *
 * @param name Its name, which also gives its match.
 * @param kind Custom modifier or custom insert.
 * @param info Anything else about it.
 * @returns Its symbol.
 */
function customFunctionSymbol(
    name: string,
    kind: ChapbookSymbolKind,
    info: Partial<ChapbookFunctionInfo>,
): ChapbookSymbol {
    return {
        name,
        contents: name,
        location: Location.create("source-uri", Range.create(5, 6, 7, 8)),
        kind,
        match: new RegExp(
            `^${name
                .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
                .replace(/\s+/g, "\\s+")}`,
            "i",
        ),
        ...info,
    };
}

/**
 * A built-in modifier named "mod" that completes to its name.
 *
 * @param firstArgument The modifier's first argument, if any.
 * @returns The modifier.
 */
function modModifier(firstArgument?: FirstArgument): ModifierInfo {
    const modifier = buildModifierInfo({ name: "mod", match: /^mod/i });
    modifier.completions = ["mod"];
    if (firstArgument !== undefined) modifier.firstArgument = firstArgument;
    return modifier;
}

describe("Chapbook Completions", () => {
    describe("Variables", () => {
        const setAndUnsetVariables: readonly (readonly [
            string,
            ChapbookSymbolKind,
        ])[] = [
            ["var1", OChapbookSymbolKind.Variable],
            ["anotherVar", OChapbookSymbolKind.VariableSet],
        ];

        it("should suggest variables (both set and otherwise) in the vars section", () => {
            const results = chapbookCompletionsAt("v|\n--\nContent", {
                references: setAndUnsetVariables,
            });

            expect(results?.items.map((i) => i.label)).to.eql(["anotherVar"]);
        });

        it("should suggest properties (both set and otherwise) that follow a variable in the vars section", () => {
            const results = chapbookCompletionsAt("var1.|\n--\nContent", {
                references: [
                    ["var1", OChapbookSymbolKind.Variable],
                    ["nope.prop", OChapbookSymbolKind.PropertySet],
                    ["var1.otherprop", OChapbookSymbolKind.Property],
                    ["var1.anotherprop", OChapbookSymbolKind.PropertySet],
                ],
            });

            expect(results?.items.map((i) => i.label)).to.eql(["anotherprop"]);
        });

        const inStringRows: readonly (readonly [string, string])[] = [
            ["inside a string", 'var: "|"--\nContent'],
            ["just past a string", 'var: ""|--\nContent'],
        ];
        for (const [where, text] of inStringRows) {
            it(`should not suggest variables in the vars section ${where}`, () => {
                const results = chapbookCompletionsAt(text, {
                    references: setAndUnsetVariables,
                });

                expect(results).to.be.null;
            });
        }
    });

    describe("Modifiers", () => {
        const nameSourceRows: readonly (readonly [
            string,
            ChapbookOptions,
            string,
        ])[] = [
            ["built-in", { modifiers: [modModifier()] }, "mod"],
            [
                "custom",
                { customModifiers: [customModifierSymbol("custom modifier")] },
                "custom modifier",
            ],
        ];
        for (const [source, options, label] of nameSourceRows) {
            it(`should suggest ${source} modifiers after a [ at the start of the line`, () => {
                const results = chapbookCompletionsAt("[ he|re ", options);

                expect(results?.items[0]?.label).to.eql(label);
                expect(results?.itemDefaults?.editRange).to.eql(
                    Range.create(1, 2, 1, 7),
                );
            });
        }

        const editRangeRows: readonly (readonly [string, string, Range])[] = [
            ["[ ...;", "[ he|re; not here ", Range.create(1, 2, 1, 6)],
            [
                "[...; here",
                "[ not here; |here \nnot here",
                Range.create(1, 12, 1, 17),
            ],
            ["[...]", "[ he|re ] not here", Range.create(1, 2, 1, 7)],
            [
                "[...; ^here]",
                "[ not here; |here] not here",
                Range.create(1, 12, 1, 16),
            ],
            [
                "[...; here^]",
                "[ not here; here|] not here",
                Range.create(1, 12, 1, 16),
            ],
        ];
        for (const [where, text, range] of editRangeRows) {
            it(`should suggest modifiers within ${where}`, () => {
                const results = chapbookCompletionsAt(text, {
                    modifiers: [modModifier()],
                });

                expect(results?.itemDefaults?.editRange).to.eql(range);
                expect(results?.items[0].textEditText).to.equal("mod");
            });
        }

        const urlArgument: FirstArgument = {
            required: ArgumentRequirement.required,
            placeholder: "'URL'",
        };
        const placeholderRows: readonly (readonly [
            string,
            string,
            ChapbookOptions,
            string,
            Range,
        ])[] = [
            [
                "built-in",
                "[ mod |",
                { modifiers: [modModifier(urlArgument)] },
                "mod '${1:URL}'",
                Range.create(1, 2, 1, 6),
            ],
            [
                "built-in",
                "[ mod |;",
                { modifiers: [modModifier(urlArgument)] },
                "mod '${1:URL}'",
                Range.create(1, 2, 1, 6),
            ],
            [
                "custom",
                "[ cu|stom mod ",
                {
                    customModifiers: [
                        customModifierSymbol("custom mod", {
                            firstArgument: urlArgument,
                        }),
                    ],
                },
                "custom mod '${1:URL}'",
                Range.create(1, 2, 1, 13),
            ],
        ];
        for (const [source, text, options, edit, range] of placeholderRows) {
            it(`should suggest a ${source} modifier's required first argument's placeholder at ${JSON.stringify(text)}`, () => {
                const results = chapbookCompletionsAt(text, options);

                expect(results?.items[0].textEditText).to.eql(edit);
                expect(results?.itemDefaults?.editRange).to.eql(range);
            });
        }

        const expressionArgument: FirstArgument = {
            required: ArgumentRequirement.optional,
            type: ValueType.expression,
        };

        it("should suggest variables after a [ and modifier name for a built-in modifier's first argument that takes an expression", () => {
            const results = chapbookCompletionsAt("[ mod |", {
                modifiers: [modModifier(expressionArgument)],
                references: [["var1", OChapbookSymbolKind.VariableSet]],
            });

            expect(results?.items.map((i) => i.label)).to.eql(["var1"]);
        });

        it("should suggest properties after a [, modifier name, and variable for a built-in modifier's first argument that takes an expression", () => {
            const results = chapbookCompletionsAt("[ mod var1.|", {
                modifiers: [modModifier(expressionArgument)],
                references: [
                    ["var1", OChapbookSymbolKind.Variable],
                    ["nope.prop", OChapbookSymbolKind.PropertySet],
                    ["var1.otherprop", OChapbookSymbolKind.PropertySet],
                ],
            });

            expect(results?.items.map((i) => i.label)).to.eql(["otherprop"]);
        });

        const passageArgumentRows: readonly (readonly [
            string,
            ValueType,
            string,
            ChapbookOptions,
            Range,
        ])[] = [ValueType.passage, ValueType.urlOrPassage].flatMap((type) => {
            const firstArgument: FirstArgument = {
                required: ArgumentRequirement.optional,
                type,
            };
            return [
                [
                    "built-in",
                    type,
                    "[ mod |",
                    { modifiers: [modModifier(firstArgument)] },
                    Range.create(1, 6, 1, 6),
                ],
                [
                    "custom",
                    type,
                    "[ custom mod| ",
                    {
                        customModifiers: [
                            customModifierSymbol("custom mod", {
                                firstArgument,
                            }),
                        ],
                    },
                    Range.create(1, 13, 1, 13),
                ],
            ] as const;
        });
        for (const [
            source,
            type,
            text,
            options,
            range,
        ] of passageArgumentRows) {
            it(`should suggest passages after a [ and modifier name for a ${source} modifier's first argument that takes a ${ValueType[type]}`, () => {
                const results = chapbookCompletionsAt(text, options);

                expect(results?.items[0].label).to.eql("I'm a passage!");
                expect(results?.items[0].textEditText).to.eql(
                    "'I'm a passage!'",
                );
                expect(results?.itemDefaults?.editRange).to.eql(range);
            });
        }
    });

    describe("Inserts", () => {
        it("should suggest built-in insert names after a {", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert: InsertInfo = {
                name: "test insert",
                syntax: "test insert",
                description: "desc",
                match: /^test\s+insert/i,
                completions: ["test insert"],
                firstArgument: {
                    required: ArgumentRequirement.optional,
                },
                requiredProps: {},
                optionalProps: {},
                parse: () => {},
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("test insert");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 13),
            );
        });

        it("should suggest custom insert names after a {", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setDefinitions("source-uri", [
                {
                    contents: "custom insert",
                    location: Location.create(
                        "source-uri",
                        Range.create(5, 6, 7, 8),
                    ),
                    kind: OChapbookSymbolKind.CustomInsert,
                    match: /custom\s+insert/i,
                } as ChapbookSymbol,
            ]);
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0]?.label).to.eql("custom insert");
        });

        it("should suggest no insert names after a { in a [JavaScript] modifier", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\n[JavaScript]\nLet's try {te",
            });
            const pos = Position.create(2, 12);
            const scriptEmbeddedDocument = EmbeddedDocument.create(
                "script",
                "javascript",
                "Let's try {te",
                24,
                doc,
                false,
                true,
            );
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 3, 0),
                }),
            ]);
            index.setDefinitions("source-uri", [
                {
                    contents: "custom insert",
                    location: Location.create(
                        "source-uri",
                        Range.create(5, 6, 7, 8),
                    ),
                    kind: OChapbookSymbolKind.CustomInsert,
                    match: /custom\s+insert/i,
                } as ChapbookSymbol,
            ]);
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [],
            });

            const results = parser?.generateCompletions(
                doc,
                pos,
                [scriptEmbeddedDocument],
                index,
            );

            expect(results).to.be.null;
        });

        it("should suggest set variables after a { with no other contents in the insert", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {va",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setReferences("fake-uri", [
                {
                    contents: "var1",
                    locations: [
                        Location.create("fake-uri", Range.create(1, 2, 3, 4)),
                    ],
                    kind: OChapbookSymbolKind.VariableSet,
                },
                {
                    contents: "var2",
                    locations: [
                        Location.create("fake-uri", Range.create(5, 6, 7, 8)),
                    ],
                    kind: OChapbookSymbolKind.Variable,
                },
            ]);
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("var1");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 13),
            );
        });

        it("should suggest set properties after a { and var. with no other contents in the insert", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {var1.o",
            });
            const pos = Position.create(1, 17);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setReferences("fake-uri", [
                {
                    contents: "var1",
                    locations: [
                        Location.create("fake-uri", Range.create(1, 2, 3, 4)),
                    ],
                    kind: OChapbookSymbolKind.Variable,
                },
                {
                    contents: "var1.otherprop",
                    locations: [
                        Location.create(
                            "fake-uri",
                            Range.create(9, 10, 11, 12),
                        ),
                    ],
                    kind: OChapbookSymbolKind.PropertySet,
                },
                {
                    contents: "var1.fakeprop",
                    locations: [
                        Location.create(
                            "fake-uri",
                            Range.create(13, 14, 15, 16),
                        ),
                    ],
                    kind: OChapbookSymbolKind.Property,
                },
            ]);
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("otherprop");
            expect(results?.items[0].textEdit).to.eql(
                TextEdit.replace(Range.create(1, 16, 1, 17), "otherprop"),
            );
        });

        it("should not suggest variables after a { if there are other contents in the insert", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {va nope",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setReferences("fake-uri", [
                {
                    contents: "var1",
                    locations: [
                        Location.create("fake-uri", Range.create(1, 2, 3, 4)),
                    ],
                    kind: OChapbookSymbolKind.Variable,
                },
            ]);
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items).to.be.empty;
        });

        it("should suggest built-in insert names after a { and only replace the word the position is in", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te nope",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert: InsertInfo = {
                name: "test insert",
                syntax: "test insert",
                description: "desc",
                match: /^test\s+insert/i,
                completions: ["test insert"],
                firstArgument: {
                    required: ArgumentRequirement.optional,
                },
                requiredProps: {},
                optionalProps: {},
                parse: () => {},
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("test insert");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 13),
            );
        });

        it("should suggest built-in insert names after a { and before a ,", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te, prop: 'yep'",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert: InsertInfo = {
                name: "test insert",
                syntax: "test insert",
                description: "desc",
                match: /^test\s+insert/i,
                completions: ["test insert"],
                firstArgument: {
                    required: ArgumentRequirement.optional,
                },
                requiredProps: {},
                optionalProps: {},
                parse: () => {},
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("test insert");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 13),
            );
        });

        it("should suggest built-in insert names after a { and before a :", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te: 'first arg'",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert: InsertInfo = {
                name: "test insert",
                syntax: "test insert",
                description: "desc",
                match: /^test\s+insert/i,
                completions: ["test insert"],
                firstArgument: {
                    required: ArgumentRequirement.optional,
                },
                requiredProps: {},
                optionalProps: {},
                parse: () => {},
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("test insert");
            expect(results?.items[0].textEditText).to.eql("test insert");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 13),
            );
        });

        it("should suggest custom insert names after a { and before a :", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te: 'first arg'",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setDefinitions("source-uri", [
                {
                    contents: "custom insert",
                    location: Location.create(
                        "source-uri",
                        Range.create(5, 6, 7, 8),
                    ),
                    kind: OChapbookSymbolKind.CustomInsert,
                    match: /custom\s+insert/i,
                } as ChapbookSymbol,
            ]);
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("custom insert");
            expect(results?.items[0].textEditText).to.eql("custom insert");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 13),
            );
        });

        it("should add a colon for a built-in insert with a required first argument after a { with no colon of its own", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert: InsertInfo = {
                name: "test insert",
                syntax: "test insert",
                description: "desc",
                match: /^test\s+insert/i,
                completions: ["test insert"],
                firstArgument: {
                    required: ArgumentRequirement.required,
                },
                requiredProps: {},
                optionalProps: {},
                parse: () => {},
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].textEditText).to.eql(
                "test insert: '${1:arg}'",
            );
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 13),
            );
        });

        it("should add a colon for a custom insert with a required first argument after a { with no colon of its own", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setDefinitions("source-uri", [
                {
                    contents: "custom insert",
                    location: Location.create(
                        "source-uri",
                        Range.create(5, 6, 7, 8),
                    ),
                    kind: OChapbookSymbolKind.CustomInsert,
                    match: /custom\s+insert/i,
                    completions: ["custom insert"],
                    firstArgument: {
                        required: ArgumentRequirement.required,
                    },
                    arguments: {
                        firstArgument: {
                            required: ArgumentRequirement.required,
                        },
                    },
                } as ChapbookSymbol,
            ]);
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].textEditText).to.eql(
                "custom insert: '${1:arg}'",
            );
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 13),
            );
        });

        it("should add a colon for a built-in insert with a required first argument after a { with a comma", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te ,",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert: InsertInfo = {
                name: "test insert",
                syntax: "test insert",
                description: "desc",
                match: /^test\s+insert/i,
                completions: ["test insert"],
                firstArgument: {
                    required: ArgumentRequirement.required,
                },
                requiredProps: {},
                optionalProps: {},
                parse: () => {},
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].textEditText).to.eql(
                "test insert: '${1:arg}'",
            );
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 14),
            );
        });

        it("should add a colon for a custom insert with a required first argument after a { with a comma", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te ,",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setDefinitions("source-uri", [
                {
                    contents: "custom insert",
                    location: Location.create(
                        "source-uri",
                        Range.create(5, 6, 7, 8),
                    ),
                    kind: OChapbookSymbolKind.CustomInsert,
                    match: /custom\s+insert/i,
                    completions: ["custom insert"],
                    firstArgument: {
                        required: ArgumentRequirement.required,
                    },
                    arguments: {
                        firstArgument: {
                            required: ArgumentRequirement.required,
                        },
                    },
                } as ChapbookSymbol,
            ]);
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].textEditText).to.eql(
                "custom insert: '${1:arg}'",
            );
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 14),
            );
        });

        it("should include a built-in insert's required first argument's placeholder after a { with a comma", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te ,",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert = buildInsertInfo({
                name: "test insert",
                match: /^test\s+insert/i,
            });
            insert.completions = ["test insert"];
            insert.firstArgument = {
                required: ArgumentRequirement.required,
                placeholder: "'URL'",
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].textEditText).to.eql(
                "test insert: '${1:URL}'",
            );
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 14),
            );
        });

        it("should include a custom insert's required first argument's placeholder after a { with a comma", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te ,",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setDefinitions("source-uri", [
                {
                    contents: "custom insert",
                    location: Location.create(
                        "source-uri",
                        Range.create(5, 6, 7, 8),
                    ),
                    kind: OChapbookSymbolKind.CustomInsert,
                    match: /custom\s+insert/i,
                    completions: ["custom insert"],
                    firstArgument: {
                        required: ArgumentRequirement.required,
                        placeholder: "'URL'",
                    },
                    arguments: {
                        firstArgument: {
                            required: ArgumentRequirement.required,
                            placeholder: "'URL'",
                        },
                    },
                } as ChapbookSymbol,
            ]);
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].textEditText).to.eql(
                "custom insert: '${1:URL}'",
            );
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 14),
            );
        });

        it("should include a built-in insert's required first argument and properties' placeholders after a {", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te ",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert = buildInsertInfo({
                name: "test insert",
                match: /^test\s+insert/i,
                requiredProps: { one: "true", two: "'falsy'" },
            });
            insert.completions = ["test insert"];
            insert.firstArgument = {
                required: ArgumentRequirement.required,
                placeholder: "'URL'",
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].textEditText).to.eql(
                "test insert: '${1:URL}', one: ${2:true}, two: '${3:falsy}'",
            );
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 13),
            );
        });

        it("should include a custom insert's required first argument and properties' placeholders after a {", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te ",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setDefinitions("source-uri", [
                {
                    contents: "custom insert",
                    location: Location.create(
                        "source-uri",
                        Range.create(5, 6, 7, 8),
                    ),
                    kind: OChapbookSymbolKind.CustomInsert,
                    match: /custom\s+insert/i,
                    completions: ["custom insert"],
                    firstArgument: {
                        required: ArgumentRequirement.required,
                        placeholder: "'URL'",
                    },
                    requiredProps: {
                        one: "true",
                        two: "'falsy'",
                    },
                    optionalProps: {},
                    arguments: {
                        firstArgument: {
                            required: ArgumentRequirement.required,
                            placeholder: "'URL'",
                        },
                        requiredProps: {
                            one: "true",
                            two: "'falsy'",
                        },
                        optionalProps: {},
                    },
                } as ChapbookSymbol,
            ]);
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].textEditText).to.eql(
                "custom insert: '${1:URL}', one: ${2:true}, two: '${3:falsy}'",
            );
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 13),
            );
        });

        it("should include a built-in insert's required first argument's placeholder but no required properties' placeholders after a { with a comma", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te ,",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert = buildInsertInfo({
                name: "test insert",
                match: /^test\s+insert/i,
            });
            insert.completions = ["test insert"];
            insert.firstArgument = {
                required: ArgumentRequirement.required,
                placeholder: "'URL'",
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].textEditText).to.eql(
                "test insert: '${1:URL}'",
            );
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 14),
            );
        });

        it("should include a custom insert's required first argument's placeholder but no required properties' placeholders after a { with a comma", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te ,",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setDefinitions("source-uri", [
                {
                    contents: "custom insert",
                    location: Location.create(
                        "source-uri",
                        Range.create(5, 6, 7, 8),
                    ),
                    kind: OChapbookSymbolKind.CustomInsert,
                    match: /custom\s+insert/i,
                    completions: ["custom insert"],
                    firstArgument: {
                        required: ArgumentRequirement.required,
                        placeholder: "'URL'",
                    },
                    arguments: {
                        firstArgument: {
                            required: ArgumentRequirement.required,
                            placeholder: "'URL'",
                        },
                        requiredProps: {
                            one: "true",
                            two: "'falsy'",
                        },
                        optionalProps: {},
                    },
                } as ChapbookSymbol,
            ]);
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].textEditText).to.eql(
                "custom insert: '${1:URL}'",
            );
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 14),
            );
        });

        it("should not add a colon after a { with a colon already there for a built-in insert with a required first argument", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te :",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert = buildInsertInfo({
                name: "test insert",
                match: /^test\s+insert/i,
            });
            insert.completions = ["test insert"];
            insert.firstArgument = {
                required: ArgumentRequirement.required,
                placeholder: "'URL'",
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].textEditText).to.eql("test insert");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 14),
            );
        });

        it("should not add a colon after a { with a colon already there for a custom insert with a required first argument", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {te :",
            });
            const pos = Position.create(1, 12);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setDefinitions("source-uri", [
                {
                    contents: "custom insert",
                    location: Location.create(
                        "source-uri",
                        Range.create(5, 6, 7, 8),
                    ),
                    kind: OChapbookSymbolKind.CustomInsert,
                    match: /custom\s+insert/i,
                    completions: ["custom insert"],
                    arguments: {
                        firstArgument: {
                            required: ArgumentRequirement.required,
                            placeholder: "'URL'",
                        },
                    },
                } as ChapbookSymbol,
            ]);
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].textEditText).to.eql("custom insert");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 11, 1, 14),
            );
        });

        it("should suggest variables after a { and a , and a : for a built-in insert's first argument that takes an expression", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {test insert: }",
            });
            const pos = Position.create(1, 24);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "I'm a passage!",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setReferences("fake-uri", [
                {
                    contents: "var1",
                    locations: [
                        Location.create("fake-uri", Range.create(1, 2, 3, 4)),
                    ],
                    kind: OChapbookSymbolKind.VariableSet,
                },
            ]);
            const insert = buildInsertInfo({
                name: "test insert",
                match: /^test\s+insert/i,
            });
            insert.completions = ["test insert"];
            insert.firstArgument = {
                required: ArgumentRequirement.optional,
                type: ValueType.expression,
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items.length).to.equal(1);
            expect(results?.items[0]?.label).to.eql("var1");
        });

        it("should suggest properties after a { and a , and a :, and a variable for a built-in insert's first argument that takes an expression", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {test insert: var1.}",
            });
            const pos = Position.create(1, 29);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "I'm a passage!",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setReferences("fake-uri", [
                {
                    contents: "var1",
                    locations: [
                        Location.create("fake-uri", Range.create(1, 2, 3, 4)),
                    ],
                    kind: OChapbookSymbolKind.Variable,
                },
                {
                    contents: "var1.otherprop",
                    locations: [
                        Location.create(
                            "fake-uri",
                            Range.create(9, 10, 11, 12),
                        ),
                    ],
                    kind: OChapbookSymbolKind.PropertySet,
                },
            ]);
            const insert = buildInsertInfo({
                name: "test insert",
                match: /^test\s+insert/i,
            });
            insert.completions = ["test insert"];
            insert.firstArgument = {
                required: ArgumentRequirement.optional,
                type: ValueType.expression,
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items.length).to.equal(1);
            expect(results?.items[0]?.label).to.eql("otherprop");
        });

        it("should suggest passages after a { and a , and a : for a built-in insert's first argument that takes a passage", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {test insert: }",
            });
            const pos = Position.create(1, 24);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "I'm a passage!",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert = buildInsertInfo({
                name: "test insert",
                match: /^test\s+insert/i,
            });
            insert.completions = ["test insert"];
            insert.firstArgument = {
                required: ArgumentRequirement.optional,
                type: ValueType.passage,
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("I'm a passage!");
            expect(results?.items[0].textEditText).to.eql("'I'm a passage!'");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 24, 1, 24),
            );
        });

        it("should suggest passages after a { and a , and a : for a custom insert's first argument that takes a passage", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {custom insert: }",
            });
            const pos = Position.create(1, 26);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "I'm a passage!",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setDefinitions("source-uri", [
                {
                    contents: "custom insert",
                    location: Location.create(
                        "source-uri",
                        Range.create(5, 6, 7, 8),
                    ),
                    kind: OChapbookSymbolKind.CustomInsert,
                    match: /custom\s+insert/i,
                    completions: ["custom insert"],
                    firstArgument: {
                        required: ArgumentRequirement.optional,
                        type: ValueType.passage,
                    },
                } as ChapbookSymbol,
            ]);
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("I'm a passage!");
            expect(results?.items[0].textEditText).to.eql("'I'm a passage!'");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 26, 1, 26),
            );
        });

        it("should suggest passages after a { and a , and a : for a built-in insert's first argument that takes a urlOrPassage", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {test insert: }",
            });
            const pos = Position.create(1, 24);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert = buildInsertInfo({
                name: "test insert",
                match: /^test\s+insert/i,
            });
            insert.completions = ["test insert"];
            insert.firstArgument = {
                required: ArgumentRequirement.optional,
                type: ValueType.urlOrPassage,
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("passage");
            expect(results?.items[0].textEditText).to.eql("'passage'");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 24, 1, 24),
            );
        });

        it("should suggest passages after a { and a , and a : for a custom insert's first argument that takes a urlOrPassage", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {custom insert: }",
            });
            const pos = Position.create(1, 26);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "I'm a passage!",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setDefinitions("source-uri", [
                {
                    contents: "custom insert",
                    location: Location.create(
                        "source-uri",
                        Range.create(5, 6, 7, 8),
                    ),
                    kind: OChapbookSymbolKind.CustomInsert,
                    match: /custom\s+insert/i,
                    completions: ["custom insert"],
                    firstArgument: {
                        required: ArgumentRequirement.optional,
                        type: ValueType.urlOrPassage,
                    },
                } as ChapbookSymbol,
            ]);
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("I'm a passage!");
            expect(results?.items[0].textEditText).to.eql("'I'm a passage!'");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 26, 1, 26),
            );
        });

        it("should suggest first argument passages inside existing quote marks", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content:
                    ":: I'm a passage!\nLet's try {test insert: 'placeholder' }",
            });
            const pos = Position.create(1, 27);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "I'm a passage!",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert = buildInsertInfo({
                name: "test insert",
                match: /^test\s+insert/i,
            });
            insert.completions = ["test insert"];
            insert.firstArgument = {
                required: ArgumentRequirement.optional,
                type: ValueType.passage,
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("I'm a passage!");
            expect(results?.items[0].textEditText).to.eql("I'm a passage!");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 25, 1, 36),
            );
        });

        it("should suggest built-in insert properties after a { and a ,", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {test insert, ",
            });
            const pos = Position.create(1, 23);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert = buildInsertInfo({
                name: "test insert",
                match: /^test\s+insert/i,
                requiredProps: { one: null },
                optionalProps: { two: { placeholder: "'value'" } },
            });
            insert.completions = ["test insert"];
            insert.firstArgument = {
                required: ArgumentRequirement.optional,
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("one");
            expect(results?.items[0].textEditText).to.eql(" one: '${1:arg}'");
            expect(results?.items[1].label).to.eql("two");
            expect(results?.items[1].textEditText).to.eql(" two: '${1:value}'");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 23, 1, 23),
            );
        });

        it("should suggest custom insert properties after a { and a ,", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {custom insert, ",
            });
            const pos = Position.create(1, 25);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setDefinitions("source-uri", [
                {
                    contents: "custom insert",
                    location: Location.create(
                        "source-uri",
                        Range.create(5, 6, 7, 8),
                    ),
                    kind: OChapbookSymbolKind.CustomInsert,
                    match: /custom\s+insert/i,
                    completions: ["custom insert"],
                    firstArgument: {
                        required: ArgumentRequirement.required,
                    },
                    requiredProps: {
                        one: null,
                    },
                    optionalProps: { two: "'value'" },
                    arguments: {
                        firstArgument: {
                            required: ArgumentRequirement.required,
                        },
                        requiredProps: {
                            one: null,
                        },
                        optionalProps: { two: "'value'" },
                    },
                } as ChapbookSymbol,
            ]);
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("one");
            expect(results?.items[0].textEditText).to.eql(" one: '${1:arg}'");
            expect(results?.items[1].label).to.eql("two");
            expect(results?.items[1].textEditText).to.eql(" two: '${1:value}'");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 25, 1, 25),
            );
        });

        it("should suggest built-in insert properties after a { and a , changing only the property at the completion position", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {test insert, :",
            });
            const pos = Position.create(1, 23);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert = buildInsertInfo({
                name: "test insert",
                match: /^test\s+insert/i,
                requiredProps: { one: null },
                optionalProps: { two: null },
            });
            insert.completions = ["test insert"];
            insert.firstArgument = {
                required: ArgumentRequirement.optional,
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("one");
            expect(results?.items[0].textEditText).to.eql(" one: '${1:arg}'");
            expect(results?.items[1].label).to.eql("two");
            expect(results?.items[1].textEditText).to.eql(" two: '${1:arg}'");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 23, 1, 25),
            );
        });

        it("should suggest custom insert properties after a { and a , changing only the property at the completion position", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {custom insert, :",
            });
            const pos = Position.create(1, 25);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setDefinitions("source-uri", [
                {
                    contents: "custom insert",
                    location: Location.create(
                        "source-uri",
                        Range.create(5, 6, 7, 8),
                    ),
                    kind: OChapbookSymbolKind.CustomInsert,
                    match: /custom\s+insert/i,
                    completions: ["custom insert"],
                    firstArgument: {
                        required: ArgumentRequirement.required,
                    },
                    requiredProps: {
                        one: null,
                    },
                    optionalProps: { two: null },
                    arguments: {
                        firstArgument: {
                            required: ArgumentRequirement.required,
                        },
                        requiredProps: {
                            one: null,
                        },
                        optionalProps: { two: null },
                    },
                } as ChapbookSymbol,
            ]);
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("one");
            expect(results?.items[0].textEditText).to.eql(" one: '${1:arg}'");
            expect(results?.items[1].label).to.eql("two");
            expect(results?.items[1].textEditText).to.eql(" two: '${1:arg}'");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 25, 1, 27),
            );
        });

        it("should not suggest built-in insert property values after a { and a , and a : for general properties", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {test insert, : 'here'",
            });
            const pos = Position.create(1, 28);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "passage",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert = buildInsertInfo({
                name: "test insert",
                match: /^test\s+insert/i,
                requiredProps: { one: null },
                optionalProps: { two: null },
            });
            insert.completions = ["test insert"];
            insert.firstArgument = {
                required: ArgumentRequirement.optional,
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results).to.be.null;
        });

        it("should suggest variables for built-in insert property values that take an expression after a { and a , and a :", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {test insert, one: 'here',",
            });
            const pos = Position.create(1, 30);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "I'm a passage!",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            index.setReferences("fake-uri", [
                {
                    contents: "var1",
                    locations: [
                        Location.create("fake-uri", Range.create(1, 2, 3, 4)),
                    ],
                    kind: OChapbookSymbolKind.VariableSet,
                },
            ]);
            const insert = buildInsertInfo({
                name: "test insert",
                match: /^test\s+insert/i,
                requiredProps: {
                    one: {
                        placeholder: "arg",
                        type: ValueType.expression,
                    },
                },
                optionalProps: { two: null },
            });
            insert.completions = ["test insert"];
            insert.firstArgument = {
                required: ArgumentRequirement.optional,
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items.length).to.equal(1);
            expect(results?.items[0]?.label).to.eql("var1");
        });

        it("should suggest passages for built-in insert property values that take a passage after a { and a , and a :", () => {
            const doc = buildDocument({
                uri: "fake-uri",
                content: ":: Passage\nLet's try {test insert, one: 'here',",
            });
            const pos = Position.create(1, 30);
            const index = new Index();
            index.setPassages("fake-uri", [
                buildPassage({
                    label: "I'm a passage!",
                    scope: Range.create(0, 0, 2, 0),
                }),
            ]);
            const insert = buildInsertInfo({
                name: "test insert",
                match: /^test\s+insert/i,
                requiredProps: {
                    one: {
                        placeholder: "arg",
                        type: ValueType.passage,
                    },
                },
                optionalProps: { two: null },
            });
            insert.completions = ["test insert"];
            insert.firstArgument = {
                required: ArgumentRequirement.optional,
            };
            const parser = uut.getChapbookParser(undefined, {
                allModifiers: () => [],
                allInserts: () => [insert],
            });

            const results = parser?.generateCompletions(doc, pos, [], index);

            expect(results?.items[0].label).to.eql("I'm a passage!");
            expect(results?.items[0].textEditText).to.eql("I'm a passage!");
            expect(results?.itemDefaults?.editRange).to.eql(
                Range.create(1, 30, 1, 34),
            );
        });
    });
});
