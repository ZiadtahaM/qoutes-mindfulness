import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/qoutes-mindfulness",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
