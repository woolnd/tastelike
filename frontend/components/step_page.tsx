// 사장님이 메뉴판을 만드는 다섯 단계 화면의 공통 틀이다.
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { primaryButtonStyle, secondaryButtonStyle } from "./ui";

type StepPageProps = {
  title: string;
  step: number;
  backHref: string;
  blockedReason?: string | false; // 앞 단계를 마치지 않고 들어왔을 때 보여 줄 안내
  footer: ReactNode;
  children: ReactNode;
};

export function StepPage({ title, step, backHref, blockedReason, footer, children }: StepPageProps) {
  return (
    <div className="mx-auto flex min-h-screen max-w-[480px] flex-col gap-6 px-4 py-6 print:max-w-none print:p-0">
      <header className="flex items-center justify-between gap-4 border-b border-outline pb-4 print:hidden">
        <div className="flex items-center gap-2">
          <Link href={backHref} aria-label="이전으로" className={`${secondaryButtonStyle} min-w-12 px-0`}>
            <ArrowLeft className="size-5" aria-hidden="true" />
          </Link>
          <h1 className="text-2xl font-bold">{title}</h1>
        </div>
        <span className="whitespace-nowrap rounded-xl bg-primary-soft px-3 py-2 text-sm font-medium">
          {step} / 5 단계
        </span>
      </header>
      {blockedReason ? (
        <main className="flex flex-col gap-4">
          <p>{blockedReason}</p>
          <Link href="/owner" className={primaryButtonStyle}>
            내 메뉴판으로
          </Link>
        </main>
      ) : (
        <>
          <main className="flex flex-1 flex-col gap-6">{children}</main>
          <footer className="flex flex-col gap-2 border-t border-outline pt-4 print:hidden">{footer}</footer>
        </>
      )}
    </div>
  );
}
