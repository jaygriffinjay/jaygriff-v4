import { describe, expect, it } from "vitest";
import { artifactSandbox } from "@/lib/artifact-sandbox";

describe("artifactSandbox", () => {
  // Checks: an artifact on the artifacts host
  // Expected: its sandbox includes allow-same-origin, so it can save in the browser
  it("gives an artifact on the artifacts host its own storage", () => {
    expect(artifactSandbox("https://artifacts.jaygriff.com/pour")).toContain("allow-same-origin");
  });

  // Checks: files on this site's own address, relative and full
  // Expected: no allow-same-origin, which would let the frame reach the page around it
  it.each(["/demo.html", "https://jaygriff.com/demo.html"])("gives this site's own file %s no origin", (src) => {
    expect(artifactSandbox(src)).not.toContain("allow-same-origin");
  });

  // Checks: another host with the artifacts host's name inside its address
  // Expected: no allow-same-origin
  it("isn't fooled by a host that only starts with the artifacts host", () => {
    expect(artifactSandbox("https://artifacts.jaygriff.com.example.com/pour")).not.toContain("allow-same-origin");
  });
});
