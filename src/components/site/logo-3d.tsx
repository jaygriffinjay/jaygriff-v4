import Image from "next/image";
import { LOGO_3D } from "@/lib/site-images";

/**
 * My logo as a solid, beveled J, a picture with a transparent background, in the footer. The flat one is Logo
 * (logo.tsx). `className` sets its height, up to 40px, and the width follows. It has no text of its own, so what it's in
 * names it for screen readers.
 */
export function Logo3d({ className }: { className?: string }) {
  return <Image src={LOGO_3D} alt="" width={34} height={40} className={className} />;
}
