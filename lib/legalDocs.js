import fs from "node:fs";
import path from "node:path";

const DOCS_DIR = path.join(process.cwd(), "public");

//matches **bold** or [label](href)
const INLINE = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

//split "text **bold** and a [link](url)" into renderable spans
function parseInline(text) {
    const spans = [];
    let cursor = 0;

    for (const match of text.matchAll(INLINE)) {
        if (match.index > cursor) {
            spans.push({text: text.slice(cursor, match.index)});
        }
        if (match[1] !== undefined) {
            spans.push({bold: true, text: match[1]});
        } else {
            spans.push({text: match[2], href: match[3]});
        }
        cursor = match.index + match[0].length;
    }

    if (cursor < text.length) spans.push({text: text.slice(cursor)});
    return spans.filter((span) => span.text);
}

//minimal markdown reader for the static legal docs
//read at build time, so the pages ship as plain HTML
export function readLegalDoc(fileName) {
    const raw = fs.readFileSync(path.join(DOCS_DIR, fileName), "utf8");
    const blocks = [];

    for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed) continue;

        const heading = trimmed.match(/^(#{1,3})\s+(.*)$/);
        if (heading) {
            blocks.push({type: `h${heading[1].length}`, spans: parseInline(heading[2])});
            continue;
        }

        //rendered as an indented paragraph rather than a real <li>, so a lone
        //bullet never produces an <li> orphaned outside a list
        const bullet = trimmed.match(/^[-*]\s+(.*)$/);
        if (bullet) {
            blocks.push({type: "bullet", spans: parseInline(bullet[1])});
            continue;
        }

        blocks.push({type: "p", spans: parseInline(trimmed)});
    }

    return blocks;
}
