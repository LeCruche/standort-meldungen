import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // pg wird nur serverseitig verwendet und nicht gebündelt
  serverExternalPackages: ['pg'],
  poweredByHeader: false,
};

export default nextConfig;
