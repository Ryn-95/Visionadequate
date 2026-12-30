/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    // Conserver les liens déjà diffusés vers les PDF du pied de page.
    const directory = "/assets/RYN/Contrat%20LOCATION%20(\\+|%2[Bb])%20CGL";
    return [
      {
        source: directory + "/Contrat%20AD%C3%89QUATE%20.pdf",
        destination: "/documents/contrat-location.pdf",
        permanent: true,
      },
      {
        source: directory + "/CGL_Location_Audiovisuel_Clauses.pdf",
        destination: "/documents/conditions-location.pdf",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
