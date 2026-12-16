/**
 * `sizes` for an image as wide as a page's content column, measured: the window less its padding on a phone, the
 * window less the contents list and gaps from the wide breakpoint (56rem) up, and never wider than the column's
 * 60rem. Pages with the notes list too have a narrower column, so this is the most an image can need.
 */
export const CONTENT_IMAGE_SIZES = "(min-width: 81rem) 60rem, (min-width: 56rem) calc(100vw - 21rem), calc(100vw - 2rem)";
