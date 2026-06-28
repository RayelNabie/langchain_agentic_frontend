import Image from 'next/image';

export default function Scruncle({ size = 32 }: { size?: number }) {
  return (
    <Image
      src="/scruncle.svg"
      width={size}
      height={size}
      alt="Scruncle"
      style={{ flexShrink: 0 }}
      unoptimized
    />
  );
}
