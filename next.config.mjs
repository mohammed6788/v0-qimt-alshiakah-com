/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    // Fabric no longer offered (23 Dec 2026).
    return [{ source: "/fabrics/winter-checks", destination: "/fabrics", permanent: false }]
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
      {
        // Keep Vercel hostnames (v0-qimt-alshiakah-com.vercel.app and every preview) out of
        // search results; only https://qimt-alshiakah.com is indexed. A redirect is not used
        // so that preview links keep working for review before publishing.
        source: "/(.*)",
        has: [{ type: "host", value: "(?<vercelHost>.+\\.vercel\\.app)" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ]
  },
}

export default nextConfig
