import Image from "next/image";
import cloudflareImageLoader from "@/lib/cloudflare-image-loader";
import { CONTENT_IMAGE_SIZES } from "@/lib/content-image-sizes";
import { cn } from "@/lib/utils";
import styles from "./content-image.module.css";

// The widths an image of unknown size is offered at, as next/image would (next.config.ts's deviceSizes)
const WIDTHS = [640, 800, 1080, 1920];

// Narrower than this, an image would be stretched to run edge to edge on a phone, so it stays in the column
const BLEED_MIN_WIDTH = 640;

/** A src and srcset at Cloudflare-resized widths, for a library image whose size isn't known; none for other hosts. */
function resized(src: string) {
  if (cloudflareImageLoader({ src, width: WIDTHS[0] }) === src) return {};
  return {
    src: cloudflareImageLoader({ src, width: 1080 }),
    srcSet: WIDTHS.map((width) => `${cloudflareImageLoader({ src, width })} ${width}w`).join(", "),
    sizes: CONTENT_IMAGE_SIZES,
  };
}

/** Where an image narrower than the column sits in it. */
export type ImageAlign = "left" | "center" | "right";

/**
 * An image in a page's content, as wide as the column at most, with rounded corners. One narrower than the column is
 * centred in it unless `align` says left or right; nothing wraps around it. On a phone, a large one standing
 * on its own at the top level of the content (or in a figure there) runs edge to edge, square (data-bleed, in
 * content.css). Markdown bodies and code pages both draw their images with it, so they look the same.
 *
 * With its size, it's next/image, resized by Cloudflare, and the text doesn't jump when it loads. Without, it's drawn
 * at the column's width once loaded; a library file is still resized, the browser picking a width from the srcset.
 */
export function ContentImage({
  src,
  alt,
  width,
  height,
  align = "center",
  className,
}: {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  align?: ImageAlign;
  className?: string;
}) {
  const shared = {
    className: cn(styles.image, className),
    "data-bleed": width === undefined || width >= BLEED_MIN_WIDTH || undefined,
    "data-align": align,
  };
  return width && height ? (
    <Image src={src} alt={alt} width={width} height={height} sizes={CONTENT_IMAGE_SIZES} {...shared} />
  ) : (
    <img src={src} alt={alt} {...resized(src)} {...shared} />
  );
}
