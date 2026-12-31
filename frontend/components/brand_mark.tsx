// 맛풀이 로고다.
import icon from "@/app/icon.svg";
import Image from "next/image";

export function BrandIcon({ size }: { size: number }) {
  return <Image src={icon} alt="" width={size} height={size} unoptimized />;
}

export function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2">
      <BrandIcon size={32} />
      <span className="text-xl font-extrabold tracking-tight">맛풀이</span>
    </span>
  );
}
