import Image from "next/image";
export const NetflixLogo = ({ className }: { className?: string }) => (
  <Image unoptimized width={218} height={300} src="/assets/partenaires/netflix.svg" alt="Netflix" className={className} />
);

export const CanalPlusLogo = ({ className }: { className?: string }) => (
  <Image unoptimized width={218} height={300} src="/assets/partenaires/canal.svg" alt="Canal+" className={className} />
);

export const ArteLogo = ({ className }: { className?: string }) => (
  <Image unoptimized width={218} height={300} src="/assets/partenaires/arte.svg" alt="Arte" className={className} />
);

export const A24Logo = ({ className }: { className?: string }) => (
  <Image unoptimized width={218} height={300} src="/assets/partenaires/a24.svg" alt="A24" className={className} />
);

export const HBOLogo = ({ className }: { className?: string }) => (
  <Image unoptimized width={218} height={300} src="/assets/partenaires/hbo.svg" alt="HBO" className={className} />
);
