import type { ReactNode } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import {
  bundledLanguages,
  bundledLanguagesInfo,
  createHighlighter,
  type BundledLanguage,
  type Highlighter,
} from "shiki";
import type { LineMark } from "./lines";
import type { CodeFile } from "./types";

const THEME = "dark-plus";
// the browser's default tab-size, which the code block doesn't change
const TAB_SIZE = 8;

const EXTENSION_LANGUAGES: Record<string, string> = {
  ts: "typescript",
  tsx: "tsx",
  js: "javascript",
  jsx: "jsx",
  mjs: "javascript",
  css: "css",
  json: "json",
  md: "markdown",
  mdx: "mdx",
  html: "html",
  py: "python",
  sh: "bash",
  sql: "sql",
  yml: "yaml",
  yaml: "yaml",
};

// one highlighter per server process; languages are loaded on first use
let highlighterPromise: Promise<Highlighter> | undefined;

function getHighlighter() {
  highlighterPromise ??= createHighlighter({ themes: [THEME], langs: [] });
  return highlighterPromise;
}

export function resolveLanguage(file: CodeFile): string {
  const extension = file.path?.split(".").pop()?.toLowerCase() ?? "";
  return file.language ?? EXTENSION_LANGUAGES[extension] ?? "text";
}

/**
 * A language's full name for the code block's label, whichever of its ids or aliases was written: ts and typescript
 * are both TypeScript, sh, bash and zsh are all Shell. Shiki's own names; plain text, which isn't a Shiki language,
 * is "Plain text", and an id Shiki doesn't know is shown as written.
 */
export function languageName(language: string): string {
  if (language === "text" || language === "txt" || language === "plaintext") return "Plain text";
  const info = bundledLanguagesInfo.find((l) => l.id === language || l.aliases?.includes(language));
  return info?.name ?? language;
}

/**
 * The code as Shiki's highlighted <pre>, its lines marked as `marks` says (data-mark: highlight, add or remove, which
 * CodeBlockClient.module.css tints), its numbering from `start`, and the digits of its last number (--digits), which
 * widen the gutter for numbers past three digits. A diff's pre carries data-diff, so its gutter shows
 * the + and − markers. All of it rides on the pre itself, so every view of the block (tabs, the expanded copy) has it.
 */
export async function highlight(
  code: string,
  language: string,
  { marks = [], start = 1, diff = false }: { marks?: (LineMark | undefined)[]; start?: number; diff?: boolean } = {},
): Promise<ReactNode> {
  const highlighter = await getHighlighter();
  const lang = language in bundledLanguages ? (language as BundledLanguage) : "text";

  if (lang !== "text" && !highlighter.getLoadedLanguages().includes(lang)) {
    await highlighter.loadLanguage(lang);
  }

  const sourceLines = code.split(/\r?\n/);
  // the last line's number, without a diff's removed lines, which aren't numbered; its digits size the gutter
  const last = start - 1 + sourceLines.length - marks.filter((mark) => mark === "remove").length;
  const digits = String(Math.max(last, 1)).length;
  const hast = highlighter.codeToHast(code, {
    lang,
    theme: THEME,
    transformers: [
      {
        // where the numbering starts, as the counter's value before the first line, how many digits the last number
        // has, and whether it's a diff
        pre(node) {
          if (start !== 1) node.properties.style = `${node.properties.style ?? ""};--line-start:${start - 1}`;
          node.properties.style = `${node.properties.style ?? ""};--digits:${digits}`;
          if (diff) node.properties["data-diff"] = "";
        },
        // each line's indentation in columns, so wrapped rows can hang at it (see .line in CodeBlockClient.module.css),
        // and its mark
        line(node, lineNumber) {
          const leading = /^[ \t]*/.exec(sourceLines[lineNumber - 1] ?? "")?.[0] ?? "";
          const columns = [...leading].reduce((sum, c) => sum + (c === "\t" ? TAB_SIZE : 1), 0);
          if (columns) node.properties.style = `--indent:${columns}`;
          const mark = marks[lineNumber - 1];
          if (mark) node.properties["data-mark"] = mark;
        },
        // no strike through markdown's ~~struck~~, which the theme draws as VS Code does: in source, the line runs
        // through the characters being shown, and the ~~ already says it. Bold and italic stay; they hide nothing
        span(node) {
          const style = node.properties.style;
          if (typeof style === "string" && style.includes("line-through")) {
            node.properties.style = style.replace(/;?text-decoration:line-through/, "");
          }
        },
      },
    ],
  });
  return toJsxRuntime(hast, { Fragment, jsx, jsxs }) as ReactNode;
}
