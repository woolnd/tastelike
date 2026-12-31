// 사장님이 메뉴판을 만드는 다섯 단계 화면의 공통 틀이다.
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { bottomBarStyle, iconButtonStyle, pageStyle, primaryButtonStyle, titleStyle } from "./ui";

const STEP_COUNT = 5;

type StepPageProps = {
  title: string;
  description?: string;
  step: number;
  backHref: string;
  blockedReason?: string | false; // 앞 단계를 마치지 않고 들어왔을 때 보여 줄 안내
  footer: ReactNode;
  children: ReactNode;
};

export function StepPage(props: StepPageProps) {
  const { title, description, step, backHref, blockedReason, footer, children } = props;
  return (
    <div className={`${pageStyle} print:max-w-none print:p-0`}>
      <header className="flex items-center gap-2 print:hidden">
        <Link href={backHref} aria-label="이전 화면으로" className={iconButtonStyle}>
          <ChevronLeft className="size-7" aria-hidden="true" />
        </Link>
        <div
          role="progressbar"
          aria-label="메뉴판 만들기 단계"
          aria-valuemin={0}
          aria-valuemax={STEP_COUNT}
          aria-valuenow={step}
          className="h-2 flex-1 overflow-hidden rounded-full bg-surface-high"
        >
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: `${(step / STEP_COUNT) * 100}%` }}
          />
        </div>
        <span className="text-sm font-semibold tabular-nums text-on-surface-variant">
          {step}/{STEP_COUNT}
        </span>
      </header>
      {blockedReason ? (
        <>
          <h1 className={titleStyle}>{blockedReason}</h1>
          <div className={bottomBarStyle}>
            <Link href="/owner" className={primaryButtonStyle}>
              내 메뉴판으로
            </Link>
          </div>
        </>
      ) : (
        <>
          <div className="animate-rise print:hidden">
            <h1 className={titleStyle}>{title}</h1>
            {description && <p className="mt-2 text-on-surface-variant">{description}</p>}
          </div>
          <main className="flex flex-1 animate-rise flex-col gap-5 [animation-delay:80ms]">
            {children}
          </main>
          <footer className={`${bottomBarStyle} print:hidden`}>{footer}</footer>
        </>
      )}
    </div>
  );
}
