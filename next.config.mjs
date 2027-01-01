// Keep static hosting paths while avoiding a Next 16 dev redirect loop
const trailingSlash = process.env.NODE_ENV !== 'development';

// The defaults describe this repository's GitHub Pages site. The Pages workflow
// overrides both from actions/configure-pages. Use NEXT_PUBLIC_BASE_PATH=/ to
// build for a domain root.
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '/jehadurre.me').replace(/\/+$/, '');
// Pages reports an http:// origin until "Enforce HTTPS" is enabled.
const siteOrigin = (process.env.NEXT_PUBLIC_SITE_URL || 'https://gh.jehadurre.me').replace(/^http:/, 'https:');

/** @type {import('next').NextConfig} */
const nextConfig = {
    output: 'export',
    basePath,
    trailingSlash,
    env: {
        NEXT_PUBLIC_BASE_PATH: basePath,
        NEXT_PUBLIC_SITE_URL: siteOrigin,
        NEXT_PUBLIC_TRAILING_SLASH: String(trailingSlash),
    },
};

export default nextConfig;
