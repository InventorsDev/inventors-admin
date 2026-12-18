/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      // Lead nomination emails link to /lead-invitations/:token/accept.
      // The account set-up lives on /complete-profile.
      {
        source: '/lead-invitations/:token/accept',
        destination: '/complete-profile?token=:token',
        permanent: false,
      },
      {
        source: '/lead-invitations/:token/decline',
        destination: '/decline-invitation?token=:token',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
