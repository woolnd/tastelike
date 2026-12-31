// 맛풀이를 소개하는 첫 화면이다.
import Link from "next/link";
import { BrandMark } from "@/components/brand_mark";
import { Logo3D } from "@/components/logo_3d";
import { bottomBarStyle, pageStyle, primaryButtonStyle } from "@/components/ui";

export default function Home() {
  return (
    <main className={pageStyle}>
      <header className="flex min-h-12 items-center">
        <BrandMark />
      </header>
      <div className="animate-rise">
        <h1 className="text-[32px] font-extrabold leading-tight tracking-tight">
          처음 보는 한식을,
          <br />
          아는 맛으로
        </h1>
        <p className="mt-3 text-on-surface-variant">
          메뉴판 사진을 올리면 외국인 손님이 읽을 설명과 알레르기 안내를 만들어 드려요.
        </p>
      </div>
      <Logo3D motion="sway" />
      <div className={bottomBarStyle}>
        <Link href="/owner" className={primaryButtonStyle}>
          메뉴판 만들기
        </Link>
      </div>
    </main>
  );
}
