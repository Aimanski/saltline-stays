import type { NextConfig } from "next";

const config: NextConfig = {
  // PGlite loads its WASM from disk, so it must not be bundled.
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  turbopack: { root: __dirname },
};
export default config;
