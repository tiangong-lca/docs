import type { NextConfig } from 'next';
import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

const nextConfig: NextConfig = {
  // This repository maintains its own governed AGENTS.md contract.
  // Prevent `next dev` from appending generated agent rules to the tracked file.
  agentRules: false,
  output: 'export',
  trailingSlash: true,
  staticPageGenerationTimeout: 180,
  images: { unoptimized: true },
  experimental: {
    // TypeScript 7 has no JavaScript compiler API; use the local tsc CLI.
    useTypeScriptCli: true,
    // Bound static-export worker concurrency so EdgeOne build containers do not OOM.
    cpus: 2,
    memoryBasedWorkersCount: true,
  },
};

export default withMDX(nextConfig);
