import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  // Keep repository instructions under owner control during development.
  agentRules: false,
  experimental: { agentUpgrade: false },
};
export default config;
