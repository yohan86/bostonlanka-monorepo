import type { NextConfig } from "next";

const repoName = "bostonlanka-monorepo";
const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  //output: "export",
  output: "standalone",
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