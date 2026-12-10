import type { NextConfig } from "next";

export default {
  agentRules: false,
  devIndicators: false,
  poweredByHeader: false,
  experimental: { agentUpgrade: false },
} satisfies NextConfig;
