/** Hosts that hold artifacts and nothing else. Their frames keep their own origin, so a game can save in the browser. */
const ARTIFACT_HOSTS = ["artifacts.jaygriff.com"];

const BASE = "allow-scripts allow-downloads allow-pointer-lock";

/**
 * The sandbox for an artifact's frame: scripts run, with no top-level navigation, popups or forms. One from an artifact
 * host also gets its own storage, shared with the other artifacts there but not with this site. Anything else has no
 * origin, so no storage: a frame from this site's own address with both scripts and its origin could reach the page
 * around it.
 */
export function artifactSandbox(src: string) {
  let host = "";
  try {
    host = new URL(src).host;
  } catch {
    // a relative address is this site's own
  }
  return ARTIFACT_HOSTS.includes(host) ? `${BASE} allow-same-origin` : BASE;
}
