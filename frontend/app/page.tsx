// 맛풀이를 소개하는 첫 화면이다.
import { ArrowRight, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { BrandMark } from "@/components/brand_mark";
import { cardStyle, primaryButtonStyle } from "@/components/ui";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-[480px] flex-col justify-between gap-6 px-6 py-10">
      <BrandMark />
      <section className={cardStyle}>
        <p className="flex w-fit items-center gap-2 rounded-full bg-primary-soft px-3 py-2 text-sm font-medium">
          <UtensilsCrossed className="size-4" aria-hidden="true" />
          외국인 손님용 메뉴판
        </p>
        <h1 className="text-2xl font-bold">
          처음 보는 한식을,
          <br />
          아는 맛으로 풀어 주는 메뉴판
        </h1>
        <p className="break-keep text-on-surface-variant">
          메뉴판 사진을 올리면 손님 나라의 비슷한 음식에 빗댄 설명과 알레르기 안내를 한 번에 만들어 드려요.
        </p>
      </section>
      <Link href="/owner" className={primaryButtonStyle}>
        메뉴판 만들기
        <ArrowRight className="size-5" aria-hidden="true" />
      </Link>
    </main>
  );
}
