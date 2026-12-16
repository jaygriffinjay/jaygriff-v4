import { VideoPlayer } from "@/components/site/video-player";

const CLIP = "https://assets.jaygriff.com/img/c2b0d0aeaf1a756c.mp4";
const STILL = "https://assets.jaygriff.com/img/82d877c8b1fd61e5.png";

export default function Video() {
  return <VideoPlayer src={CLIP} poster={STILL} width={960} height={540} controls />;
}
