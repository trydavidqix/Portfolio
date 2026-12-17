import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  env: { CONTACT_QUEUE: process.env.VERCEL === "1" || process.env.CONTACT_QUEUE === "1" ? "1" : "0" },
  experimental: { globalNotFound: true },
  trailingSlash: true,
  images: { unoptimized: true },
  devIndicators: false,
};

export default config;
