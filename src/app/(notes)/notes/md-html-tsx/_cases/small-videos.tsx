import { VideoPlayer } from "@/components/site/video-player";

const CLIP = "https://assets.jaygriff.com/img/c2b0d0aeaf1a756c.mp4?small";
const STILL = "https://assets.jaygriff.com/img/82d877c8b1fd61e5.png";

export default function SmallVideos() {
  return (
    <>
      <VideoPlayer src={CLIP} poster={STILL} width={320} height={180} controls />
      <VideoPlayer src={CLIP} poster={STILL} width={320} height={180} controls align="left" />
      <VideoPlayer src={CLIP} poster={STILL} width={320} height={180} controls align="right" />
    </>
  );
}
