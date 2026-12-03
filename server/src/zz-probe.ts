import { Position } from "vscode-languageserver";
import { TextDocument } from "vscode-languageserver-textdocument";
import { Index } from "./project-index";
import * as uut from "./passage-text-parsers/sugarcube";
import { OSugarCubeSymbolKind } from "./passage-text-parsers/sugarcube/types";

// `|` marks the cursor
function probe(body: string, version: string | undefined, label = "") {
    const full = `:: Passage\n${body}`;
    const off = full.indexOf("|");
    const text = full.slice(0, off) + full.slice(off + 1);
    const doc = TextDocument.create("file:///a.tw", "twee3", 0, text);
    const index = new Index();
    index.setStoryData({ ifid: "x", storyFormat: { format: "SugarCube", ...(version ? { formatVersion: version } : {}) } } as any, "file:///s.tw");
    if (label === "setupprop") {
        index.setReferences("file:///a.tw", [{ contents: "setup.foo", location: { uri: "file:///a.tw", range: { start: { line: 0, character: 0 }, end: { line: 0, character: 1 } } }, kind: OSugarCubeSymbolKind.Property } as any]);
    }
    const parser = uut.getSugarCubeParser(version ?? "2.37.3")!;
    const r = parser.generateCompletions!(doc, doc.positionAt(off), [], index);
    const labels = r?.items.map((i) => i.label);
    const show = labels && labels.length > 12 ? `${labels.length} items: ${labels.slice(0, 12).join(", ")} ...` : JSON.stringify(labels);
    console.log(`${JSON.stringify(body).padEnd(36)} v=${version ?? "none"}  -> ${show}${r?.itemDefaults?.editRange ? "  range=" + JSON.stringify(r.itemDefaults.editRange) : ""}`);
    return labels;
}
const cases: [string, string | undefined, string?][] = [
    ["<<= SugarCube.Sa|", "2.37.3"],
    ["<<= SugarCube.|", "2.37.3"],
    ["<<= SugarCube.Lo|", "2.37.3"],
    ["<<= SugarCube.cl|", "2.37.3"],
    ["<<= Sug|", "2.37.3"],
    ["<<= Save.au|", "2.36.0"],
    ["<<= Save.au|", "2.37.0"],
    ["<<= Save.sl|", "2.37.0"],
    ["<<= pre|", "2.30.0"],
    ["<<= JSON.r|", "2.36.0"],
    ["<<= trig|", "2.36.0"],
    ["<<= trig|", "2.37.0"],
    ["<<= forg|", "2.28.0"],
    ["<<= Save.o|", undefined],
    ["<<= Save.b|", undefined],
    ["<<= Config.saves.a|", undefined],
    ["<<= Story.t|", undefined],
    ["<<= |", "2.37.3"],
    ["<<= 1+Sa|", "2.37.3"],
    ["<<= !Sa|", "2.37.3"],
    ["<<= (Sa|", "2.37.3"],
    ["<<= x.Sa|", "2.37.3"],
    ["<<goto \"Sa|", "2.37.3"],
    ["<<goto 'Sa|", "2.37.3"],
    ["<<= /* Sa|", "2.37.3"],
    ["<<= `${Sa|", "2.37.3"],
    ["<<= Sa|ve.browser>>", "2.37.3"],
    ["<<script>>\nSa|", "2.37.3"],
    ["<<script>>Sa|", "2.37.3"],
    ["[[go|Next][$x to Sa|", "2.37.3"],
    ["<a @href=\"Sa|", "2.37.3"],
    ["Sa|", "2.37.3"],
    ["$x is Sa|", "2.37.3"],
    ["<<= set|", "2.37.3"],
    ["<<= setup.|", "2.37.3"],
    ["<<= setup.|", "2.37.3", "setupprop"],
    ["<<= settings.|", "2.37.3"],
    ["<<= State.variables.|", "2.37.3"],
    ["<<= State.|", "2.37.3"],
    ["<<= $x + Sa|", "2.37.3"],
    ["<<= _Sa|", "2.37.3"],
    ["<<= Sa|", "2.37.3-beta"],
    ["<<= Sa|", "2.37"],
    ["<<= window.Sa|", "2.37.3"],
    ["<<= Save.browser.slot.|", "2.37.3"],
    ["<<= Engine.State.|", "2.37.3"],
    ["<<= Config.navigation.|", "2.12.0"],
    ["<<= Config.n|", "2.12.0"],
    ["<<= Lo|", "2.14.0"],
    ["<<= Lo|", "2.15.0"],
    ["<<= Fu|", "2.30.0"],
];
for (const [b, v, l] of cases) probe(b, v, l);
