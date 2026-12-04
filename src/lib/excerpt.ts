const FENCE = /^\s*(```|~~~)/;
const HEADING = /^#{1,6}\s/;
// a thematic break: three or more of -, * or _, optionally spaced
const RULE = /^\s*([-*_])(\s*\1){2,}\s*$/;
const MAX_CODE_LINES = 12;

/** Splits markdown into top-level blocks at blank lines, keeping fenced code blocks whole. */
function blocks(markdown: string) {
  const out: string[] = [];
  let current: string[] = [];
  let fence: string | null = null;
  for (const line of markdown.split("\n")) {
    const marker = line.match(FENCE)?.[1];
    if (marker) fence = fence === null ? marker : fence === marker ? null : fence;
    if (fence === null && !marker && line.trim() === "") {
      if (current.length) out.push(current.join("\n"));
      current = [];
      continue;
    }
    current.push(line);
  }
  if (current.length) out.push(current.join("\n"));
  return out;
}

export const wordsIn = (text: string) => text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)?.length ?? 0;

export type Excerpt = { markdown: string; words: number; moreWords: number };

/** The opening blocks of a body, about `target` words, stopping at the first heading or rule after the start. */
export function excerpt(body: string, target = 80): Excerpt {
  const all = blocks(body);
  // a leading heading repeats the page title; a leading rule only separates it from the body. Text under a heading with no blank line between stays
  while (all.length && (HEADING.test(all[0]) || RULE.test(all[0]))) {
    const rest = all[0].split("\n").filter((line) => !HEADING.test(line) && !RULE.test(line)).join("\n").trim();
    if (rest && HEADING.test(all[0])) {
      all[0] = rest;
      break;
    }
    all.shift();
  }

  const picked: string[] = [];
  let words = 0;
  for (const block of all) {
    if (picked.length && (words >= target || HEADING.test(block) || RULE.test(block))) break;
    if (FENCE.test(block)) {
      // a long code block would fill the preview: its first lines only, and nothing after it
      picked.push(clipCode(block));
      words += wordsIn(picked.at(-1)!);
      break;
    }
    picked.push(block);
    words += wordsIn(block);
  }
  const total = all.reduce((sum, block) => sum + wordsIn(block), 0);
  return { markdown: picked.join("\n\n"), words, moreWords: Math.max(0, total - words) };
}

/** A fenced block cut to its first `max` lines of code, still closed. */
function clipCode(block: string, max = MAX_CODE_LINES) {
  const lines = block.split("\n");
  const closed = lines.length > 1 && FENCE.test(lines.at(-1)!);
  const code = lines.slice(1, closed ? -1 : undefined);
  if (code.length <= max) return block;
  return [lines[0], ...code.slice(0, max), lines[0].match(FENCE)![1]].join("\n");
}

/** Plain running text from markdown, without code blocks, cut to `target` words. */
export function plainExcerpt(body: string, target = 60) {
  const prose = blocks(body)
    .filter((block) => !HEADING.test(block) && !FENCE.test(block))
    .join(" ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`*_>#|]/g, "")
    .replace(/^\s*[-+]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
  const words = prose.split(" ");
  const total = wordsIn(body);
  const shown = words.slice(0, target).join(" ");
  return { text: shown, moreWords: Math.max(0, total - wordsIn(shown)) };
}
