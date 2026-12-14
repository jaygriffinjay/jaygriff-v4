// For the server only (CodeBlock.tsx): imported from a client component, the whole theme map would go to the browser
import theme from "./seti-icon-theme.json";

/** A file's icon: a glyph in the Seti font (--font-seti, src/app/fonts.ts) and its colour */
export type FileIcon = { glyph: string; color: string };

type Definition = { fontCharacter: string; fontColor?: string };
const definitions = theme.iconDefinitions as Record<string, Definition>;
const fileNames = theme.fileNames as Record<string, string>;
const fileExtensions = theme.fileExtensions as Record<string, string>;
const languageIds = theme.languageIds as Record<string, string>;

/** Shiki's language ids where VS Code's differ, so a block with no file name still finds its language's icon */
const VSCODE_LANGUAGE: Record<string, string> = {
  tsx: "typescriptreact",
  jsx: "javascriptreact",
  ts: "typescript",
  js: "javascript",
  bash: "shellscript",
  sh: "shellscript",
  shell: "shellscript",
  zsh: "shellscript",
  md: "markdown",
  yml: "yaml",
  py: "python",
  rb: "ruby",
  rs: "rust",
  text: "plaintext",
  txt: "plaintext",
};

const DEFAULT_COLOR = "#d4d7d6";

function toIcon(id: string | undefined): FileIcon | null {
  const definition = id ? definitions[id] : undefined;
  if (!definition) return null;
  // "\\E099" in the theme is the code point E099
  const glyph = String.fromCodePoint(parseInt(definition.fontCharacter.replace(/^\\/, ""), 16));
  return { glyph, color: definition.fontColor ?? DEFAULT_COLOR };
}

/**
 * A file's icon from VS Code's Seti theme, found the way VS Code finds it: the file's exact name first
 * (package.json), then its extensions from the longest (spec.ts before ts), then the code's language, then the plain
 * file icon. Works out on the server, so the theme's map never goes to the browser; only the font does.
 */
export function fileIcon(path: string | undefined, language: string): FileIcon {
  const name = path?.split("/").pop()?.toLowerCase();
  if (name) {
    const byName = toIcon(fileNames[name]);
    if (byName) return byName;
    const parts = name.split(".");
    for (let i = 1; i < parts.length; i++) {
      const byExtension = toIcon(fileExtensions[parts.slice(i).join(".")]);
      if (byExtension) return byExtension;
    }
  }
  return toIcon(languageIds[VSCODE_LANGUAGE[language] ?? language]) ?? toIcon(theme.file)!;
}
