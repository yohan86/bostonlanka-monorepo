import type { NextConfig } from "next";
import path from "node:path";

const repoName = "bostonlanka-monorepo";
const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  //output: "export",
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname, "../../"),
  outputFileTracingIncludes: {
    "/*": [
      "../../node_modules/@swc/helpers/**/*",
    ],
  },
  trailingSlash: true,
  basePath: isProd ? `/${repoName}` : "",
  images: {
    unoptimized: true, // Required for static export on GitHub Pages
    remotePatterns: [
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
      {
        protocol: "https",
        hostname: "cms.bostonlanka.com",
        pathname: "/wp-content/uploads/**",
      }
    ],
  },
};

export default nextConfig;