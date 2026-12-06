// Export: the same text as Word (.docx), plain text (.txt) or Markdown (.md).
// The format is the one picked in the save dialog (its file extension).

import { strToU8, zipSync } from "fflate";
import { EMPH_RE, HEADING_RE, SCENE_RE } from "./markup";

export type Format = "docx" | "txt" | "md";

export function formatOf(path: string): Format | null {
  const ext = /\.([a-z]+)$/i.exec(path)?.[1].toLowerCase();
  if (ext === "docx") return "docx";
  if (ext === "txt") return "txt";
  if (ext === "md" || ext === "markdown") return "md";
  return null;
}

type Run = { text: string; i: boolean; b: boolean };
type Block = { kind: "p" | "scene" | 1 | 2 | 3; runs: Run[] };

const unescape = (s: string) => s.replace(/\\([*_\\#])/g, "$1");

/** One line of Sally's markup → plain runs, italic and/or bold. */
function runs(line: string): Run[] {
  const out: Run[] = [];
  let last = 0;
  for (const m of line.matchAll(EMPH_RE)) {
    const marks = (m[1] ?? m[3]).length;
    const inner = m[2] ?? m[4];
    if (m.index > last) out.push({ text: unescape(line.slice(last, m.index)), i: false, b: false });
    out.push({ text: unescape(inner), i: marks !== 2, b: marks >= 2 });
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({ text: unescape(line.slice(last)), i: false, b: false });
  return out;
}

function blocks(doc: string): Block[] {
  const out: Block[] = [];
  for (const raw of doc.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (SCENE_RE.test(line)) {
      out.push({ kind: "scene", runs: [{ text: "* * *", i: false, b: false }] });
      continue;
    }
    const h = HEADING_RE.exec(line);
    if (h) {
      const level = Math.min(h[1].length, 3) as 1 | 2 | 3;
      out.push({ kind: level, runs: runs(line.slice(h[0].length)) });
    } else {
      out.push({ kind: "p", runs: runs(line) });
    }
  }
  return out;
}

/** Plain text: the markup characters go, the words stay. */
export function toPlainText(doc: string, eol: string): string {
  return doc
    .split("\n")
    .map((line) => {
      if (SCENE_RE.test(line)) return "*  *  *";
      const h = HEADING_RE.exec(line);
      const text = h ? line.slice(h[0].length) : line;
      return runs(text).map((r) => r.text).join("");
    })
    .join(eol);
}

// ------------------------------------------------------------------ Word

const xmlEscape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const R = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

function runXml(r: Run) {
  const props = (r.b ? "<w:b/>" : "") + (r.i ? "<w:i/>" : "");
  const text = r.text
    .split("\t")
    .map((part) => `<w:t xml:space="preserve">${xmlEscape(part)}</w:t>`)
    .join("<w:tab/>");
  return `<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ""}${text}</w:r>`;
}

const STYLE = { p: "", scene: "Scene", 1: "Heading1", 2: "Heading2", 3: "Heading3" } as const;

function paragraphXml(b: Block) {
  const style = STYLE[b.kind];
  return `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ""}${b.runs.map(runXml).join("")}</w:p>`;
}

/** A sober manuscript: Times New Roman 12, 1.5 line spacing, indented paragraphs,
 *  each chapter on a new page, page numbers at the bottom. */
export function toDocx(doc: string, title: string, locale: string): Uint8Array {
  const lang = locale.split("-")[0];
  // US Letter with 1 inch margins in the United States and Canada, A4 with 2.5 cm margins elsewhere.
  const page = /-(US|CA)$/.test(locale)
    ? '<w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>'
    : '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1418" w:bottom="1418" w:left="1418" w:header="709" w:footer="709" w:gutter="0"/>';
  // Japanese and Chinese: a Mincho / Song font for their characters, and an indent
  // counted in characters (one in Japanese, two in Chinese).
  const eastAsia = lang === "ja" ? "Yu Mincho" : lang === "zh" ? (/-(TW|HK|MO)$/.test(locale) ? "PMingLiU" : "SimSun") : "Times New Roman";
  const indent = lang === "ja" ? '<w:ind w:firstLineChars="100"/>' : lang === "zh" ? '<w:ind w:firstLineChars="200"/>' : '<w:ind w:firstLine="567"/>';

  const body = blocks(doc).map(paragraphXml).join("");
  const document = `${XML}<w:document ${W} ${R}><w:body>${body}<w:sectPr><w:footerReference w:type="default" r:id="rId2"/>${page}</w:sectPr></w:body></w:document>`;

  const heading = (id: string, name: string, level: number, size: number, before: number, after: number, pageBreak: boolean) =>
    `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>` +
    `<w:pPr><w:keepNext/>${pageBreak ? "<w:pageBreakBefore/>" : ""}<w:spacing w:before="${before}" w:after="${after}"/><w:ind w:firstLine="0" w:firstLineChars="0"/><w:jc w:val="center"/><w:outlineLvl w:val="${level}"/></w:pPr>` +
    `<w:rPr><w:b/><w:sz w:val="${size}"/></w:rPr></w:style>`;

  const styles =
    `${XML}<w:styles ${W}>` +
    `<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="${eastAsia}" w:cs="Times New Roman"/>` +
    `<w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="${locale}" w:eastAsia="${lang === "ja" || lang === "zh" ? locale : "zh-CN"}"/></w:rPr></w:rPrDefault>` +
    `<w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="360" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>` +
    `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr>${indent}</w:pPr></w:style>` +
    heading("Heading1", "heading 1", 0, 32, 1440, 720, true) +
    heading("Heading2", "heading 2", 1, 28, 480, 240, false) +
    heading("Heading3", "heading 3", 2, 24, 360, 120, false) +
    `<w:style w:type="paragraph" w:customStyle="1" w:styleId="Scene"><w:name w:val="Scene"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/>` +
    `<w:pPr><w:spacing w:before="240" w:after="240"/><w:ind w:firstLine="0" w:firstLineChars="0"/><w:jc w:val="center"/></w:pPr></w:style>` +
    `<w:style w:type="paragraph" w:styleId="Footer"><w:name w:val="footer"/><w:basedOn w:val="Normal"/><w:pPr><w:ind w:firstLine="0" w:firstLineChars="0"/><w:jc w:val="center"/></w:pPr></w:style>` +
    `</w:styles>`;

  const footer =
    `${XML}<w:ftr ${W}><w:p><w:pPr><w:pStyle w:val="Footer"/></w:pPr>` +
    `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>` +
    `<w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>`;

  const types =
    `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
    `<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>` +
    `<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>` +
    `<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>` +
    `</Types>`;

  const rootRels =
    `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="${REL}/officeDocument" Target="word/document.xml"/>` +
    `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>` +
    `</Relationships>`;

  const docRels =
    `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="${REL}/styles" Target="styles.xml"/>` +
    `<Relationship Id="rId2" Type="${REL}/footer" Target="footer1.xml"/>` +
    `</Relationships>`;

  const core =
    `${XML}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">` +
    `<dc:title>${xmlEscape(title)}</dc:title><dc:language>${locale}</dc:language></cp:coreProperties>`;

  return zipSync(
    {
      "[Content_Types].xml": strToU8(types),
      "_rels/.rels": strToU8(rootRels),
      "docProps/core.xml": strToU8(core),
      "word/document.xml": strToU8(document),
      "word/styles.xml": strToU8(styles),
      "word/footer1.xml": strToU8(footer),
      "word/_rels/document.xml.rels": strToU8(docRels),
    },
    { level: 6 },
  );
}
