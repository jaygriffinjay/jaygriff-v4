import { ContentImage } from "@/components/site/content-image";
import { PORTRAIT } from "@/lib/site-images";

export default function SmallImages() {
  return (
    <>
      <ContentImage src={PORTRAIT} alt="My portrait" width={240} height={240} />
      <ContentImage src={PORTRAIT} alt="My portrait" width={240} height={240} align="left" />
      <ContentImage src={PORTRAIT} alt="My portrait" width={240} height={240} align="right" />
    </>
  );
}
