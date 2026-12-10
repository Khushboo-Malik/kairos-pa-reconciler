/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath: "/kairos-pa-reconciler",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
