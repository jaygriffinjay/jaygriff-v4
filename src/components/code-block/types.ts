/** One file shown in a code block. Mirrors the future database row. */
export interface CodeFile {
  id?: string;
  /** e.g. "src/app/page.tsx"; shown in tabs and the explorer */
  path?: string;
  /** Shiki language id; inferred from the path's extension when omitted */
  language?: string;
  content: string;
  /** Lines to mark for emphasis, by the numbers shown: "3-5,8" */
  highlight?: string;
  /** The content is a diff: each line starts with +, - or a space, and is marked added or removed (lines.ts) */
  diff?: boolean;
  /** The first line's number, for an excerpt from further down a file. Default 1 */
  start?: number;
}
