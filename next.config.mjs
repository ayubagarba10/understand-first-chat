/** @type {import('next').NextConfig} */
const nextConfig = {
  // Don't print server action arguments (sign-in email and password) in the dev terminal.
  logging: {
    serverFunctions: false,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "5mb",
    },
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
