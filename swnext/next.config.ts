import type { NextConfig } from "next"
import path from "path"
import { fileURLToPath } from "node:url"

const root = path.dirname(fileURLToPath(import.meta.url))

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingExcludes: {
    "*": ["./public/data/**"],
  },
  experimental: {
    cpus: 2,
  },
  reactStrictMode: true,
  transpilePackages: ["@antv/g6"],
  // The preview browser sends Origin. Next blocks that websocket unless the host is listed,
  // which leaves the app stuck on "Loading…".
  allowedDevOrigins: ["127.0.0.1", "0.0.0.0", "localhost", "*.grok.com", "*.x.ai"],
  // yjs / y-protocols deep imports (needed by the Notion-style editor's Yjs persistence)
  turbopack: {
    root,
    resolveAlias: {
      "y-protocols/sync": path.join(root, "node_modules/y-protocols/sync.js"),
      "y-protocols/awareness": path.join(root, "node_modules/y-protocols/awareness.js"),
    },
  },
  webpack(config) {
    config.resolve.alias = {
      ...config.resolve.alias,
      "y-protocols/sync": path.join(root, "node_modules/y-protocols/sync.js"),
      "y-protocols/awareness": path.join(root, "node_modules/y-protocols/awareness.js"),
    }
    return config
  },
}
export default nextConfig
