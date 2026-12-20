/** @type {import('next').NextConfig} */
const nextConfig = {
  // Dashboards are per-user and fully dynamic, so Cache Components is left off.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  serverExternalPackages: ["mongoose"],
};

export default nextConfig;
