import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  experimental: {
    optimizePackageImports: ["@seed-design/react"],
  },
  async headers() {
    return [
      {
        source: "/assets/zelda/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  webpack(config) {
    // SEED가 Tailwind와 같은 cascade layer 안에서 컴포넌트 CSS를 불러오도록 한다.
    config.resolve.conditionNames = ["seed-layered", ...config.resolve.conditionNames];
    return config;
  },
};

export default nextConfig;
