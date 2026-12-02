import type { NextConfig } from "next";

/**
 * Static export configuration.
 * - Vercel: leave NEXT_PUBLIC_BASE_PATH empty.
 * - GitHub user site (<user>.github.io): leave empty.
 * - GitHub project site (<user>.github.io/<repo>): set NEXT_PUBLIC_BASE_PATH=/<repo>
 *   (the GitHub Actions workflow does this automatically).
 */
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: basePath || undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
