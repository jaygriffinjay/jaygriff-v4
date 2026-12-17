import { fileIcon } from "./file-icon";
import { highlight, languageName, resolveLanguage } from "./highlight";
import { markLines } from "./lines";
import { CodeBlockClient, type HighlightedFile } from "./CodeBlockClient";
import type { CodeFile } from "./types";

type CodeBlockProps = {
  className?: string;
  /** Show the top bar with the language and path; without it, copy and wrap float over the code. Default true */
  header?: boolean;
  /** Show the line number gutter. Default true */
  lineNumbers?: boolean;
  /** Shrink the block to its code's width instead of filling the column */
  fit?: boolean;
} & (
  | { files: CodeFile[]; code?: never; language?: never; filename?: never; highlight?: never; diff?: never; start?: never }
  | ({ code: string; language?: string; filename?: string; files?: never } & Pick<CodeFile, "highlight" | "diff" | "start">)
);

/**
 * VS Code-style code block. Pass a single `code` string, or `files` for a
 * multi-file block (tabs on the page, an explorer when expanded on a larger screen).
 */
export async function CodeBlock(props: CodeBlockProps) {
  const files: CodeFile[] = props.files ?? [
    {
      path: props.filename,
      language: props.language,
      content: props.code,
      highlight: props.highlight,
      diff: props.diff,
      start: props.start,
    },
  ];

  const highlighted: HighlightedFile[] = await Promise.all(
    files.map(async (file, index) => {
      const language = resolveLanguage(file);
      const start = file.start ?? 1;
      const { code, copy, marks } = markLines(file.content.replace(/\n$/, ""), { ...file, start });
      return {
        key: file.id ?? file.path ?? String(index),
        path: file.path,
        language,
        languageName: languageName(language),
        content: copy,
        icon: fileIcon(file.path, language),
        highlighted: await highlight(code, language, { marks, start, diff: file.diff }),
      };
    }),
  );

  return (
    <CodeBlockClient
      files={highlighted}
      className={props.className}
      header={props.header ?? true}
      lineNumbers={props.lineNumbers ?? true}
      fit={props.fit ?? false}
    />
  );
}
