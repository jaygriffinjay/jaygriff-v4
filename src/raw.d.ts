// A file imported with ?raw is its text (the turbopack rule in next.config.ts)
declare module "*?raw" {
  const source: string;
  export default source;
}
