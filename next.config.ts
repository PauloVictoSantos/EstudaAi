import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // unpdf e o driver do MongoDB rodam só no servidor
  serverExternalPackages: ['unpdf', 'mongodb', '@napi-rs/canvas'],
  // app Android (Trusted Web Activity): o Android procura este arquivo para confiar no app
  async rewrites() {
    return [{ source: '/.well-known/assetlinks.json', destination: '/api/assetlinks' }];
  },
};

export default nextConfig;
