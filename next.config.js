/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Required for ethers.js v6 + XMTP in Next.js App Router
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs:     false,
        net:    false,
        tls:    false,
        crypto: false,
        stream: false,
        url:    false,
        zlib:   false,
        http:   false,
        https:  false,
        assert: false,
        os:     false,
        path:   false,
      }
    } else {
      config.externals.push('@xmtp/xmtp-js')
    }

    // Null-out optional wagmi connectors that have missing peer deps
    // (MetaMask is all we need — these others aren't installed)
    config.resolve.alias = {
      ...config.resolve.alias,
      'porto/internal':    false,
      'porto':             false,
      '@base-org/account': false,
      '@coinbase/wallet-sdk': false,
      '@walletconnect/ethereum-provider': false,
      '@walletconnect/modal':             false,
    }

    return config
  },

  // Allow cross-origin for IPFS and XMTP
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key:   'Cross-Origin-Opener-Policy',
            value: 'same-origin',
          },
          {
            key:   'Cross-Origin-Embedder-Policy',
            value: 'require-corp',
          },
        ],
      },
    ]
  },
}

module.exports = nextConfig
