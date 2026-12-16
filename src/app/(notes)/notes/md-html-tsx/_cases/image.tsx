import { ContentImage } from "@/components/site/content-image";
import { Figure } from "@/components/site/figure";
import { PAINTING } from "@/lib/site-images";

export default function Painting() {
  return (
    <Figure caption="Drawn in Paint, the first picture on the site">
      <ContentImage src={PAINTING} alt="A drawing in Paint" width={1280} height={722} />
    </Figure>
  );
}
