// The format's custom elements (allowlist.ts), as a page body writes them, so MarkdownRenderer can map them to
// components like any other element
import type { HTMLAttributes } from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      /** Several code fences shown as one multi-file CodeBlock */
      "code-block": HTMLAttributes<HTMLElement> & { nolines?: string; noheader?: string; fit?: string };
      /** Images and videos as a MediaGallery: a mosaic, or with slides one at a time */
      "media-gallery": HTMLAttributes<HTMLElement> & { slides?: string };
    }
  }
}
