// 사장님이 분위기를 골라 메뉴판 PDF를 받고 게시하는 화면이다.
// 분위기와 종이 고르기 → 미리보기 → PDF 받기 → 게시 → 손님 화면 흐름이다.
"use client";

import { Download, QrCode } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FinishedCard } from "@/components/finished_card";
import { PageSkeleton } from "@/components/skeleton";
import { StepPage } from "@/components/step_page";
import {
  bottomBarStyle,
  cardStyle,
  ChoiceButton,
  pageStyle,
  PrimaryButton,
  primaryButtonStyle,
  secondaryButtonStyle,
  titleStyle,
} from "@/components/ui";
import { CUSTOMER_TEXT } from "@/library/customer_text";
import { listCustomerMenu, publishStore, translateNames, updateStore, useMenuStore } from "@/library/menu_store";
import type { PaperSize } from "@/library/types";

const MOODS = [
  { name: "따뜻한 한식", background: "/images/menu_bg_warm.jpg" },
  { name: "깔끔한 모던", background: "/images/menu_bg_modern.jpg" },
  { name: "정겨운 노포", background: "/images/menu_bg_retro.jpg" },
];

const PAPERS: { size: PaperSize; name: string; ratio: string }[] = [
  { size: "A4", name: "A4", ratio: "210 / 297" },
  { size: "A3", name: "A3", ratio: "297 / 420" },
  { size: "TABLE", name: "테이블용", ratio: "4 / 3" },
];

export default function DesignPage() {
  const store = useMenuStore();
  const [isFinished, setIsFinished] = useState(false);
  if (!store) return <PageSkeleton />;

  // 백엔드를 연결하기 전에는 처음 고른 나라의 메뉴판만 미리 보여 준다
  const menu = listCustomerMenu(store, store.country_menu_items[0]?.country_code);
  const mood = MOODS.find(({ name }) => name === store.mood) ?? MOODS[0];
  const paper = PAPERS.find(({ size }) => size === store.paper_size) ?? PAPERS[0];

  if (isFinished && menu.length > 0) {
    return (
      <main className={pageStyle}>
        <div role="status" className="animate-rise">
          <h1 className={titleStyle}>메뉴판이 완성됐어요</h1>
          <p className="mt-2 text-on-surface-variant">카드를 눌러 뒤집어 보세요.</p>
        </div>
        <FinishedCard {...menu[0]} />
        <div className={bottomBarStyle}>
          <Link href={`/menu/${store.store_id}`} className={primaryButtonStyle}>
            손님 화면 보기
          </Link>
          <button type="button" onClick={() => setIsFinished(false)} className={secondaryButtonStyle}>
            디자인 다시 고르기
          </button>
        </div>
      </main>
    );
  }

  function publish() {
    publishStore();
    setIsFinished(true);
  }

  return (
    <StepPage
      title="메뉴판을 꾸며 볼까요?"
      step={5}
      backHref="/owner/countries"
      blockedReason={menu.length === 0 && "나라별 설명을 먼저 확정해 주세요."}
      footer={
        <PrimaryButton onClick={publish}>
          {store.is_published ? "다시 게시하기" : "게시하기"}
        </PrimaryButton>
      }
    >
      <section className="flex flex-col gap-2 print:hidden">
        <h2 className="text-lg font-bold">가게 분위기</h2>
        <div className="grid grid-cols-3 gap-2 text-sm">
          {MOODS.map(({ name }) => (
            <ChoiceButton
              key={name}
              isSelected={name === mood.name}
              onClick={() => updateStore({ mood: name })}
            >
              {name}
            </ChoiceButton>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2 print:hidden">
        <h2 className="text-lg font-bold">종이 크기</h2>
        <div className="grid grid-cols-3 gap-2 text-sm">
          {PAPERS.map(({ size, name }) => (
            <ChoiceButton
              key={size}
              isSelected={size === paper.size}
              onClick={() => updateStore({ paper_size: size })}
            >
              {name}
            </ChoiceButton>
          ))}
        </div>
      </section>

      <section className={`${cardStyle} print:bg-transparent print:p-0`}>
        <div className="flex items-center justify-between print:hidden">
          <h2 className="text-lg font-bold">인쇄용 미리보기</h2>
          <button type="button" onClick={() => window.print()} className={secondaryButtonStyle}>
            <Download className="size-4" aria-hidden="true" />
            PDF 받기
          </button>
        </div>
        <div
          lang="en"
          className="flex flex-col gap-5 rounded-2xl bg-cover bg-center p-6 [print-color-adjust:exact] print:aspect-auto!"
          style={{
            aspectRatio: paper.ratio,
            backgroundImage: `linear-gradient(#fffbf5bb, #fffbf5bb), url(${mood.background})`,
          }}
        >
          <h3 className="border-b border-on-surface/20 pb-3 text-center text-lg font-bold">
            {store.store_name || "Menu"}
          </h3>
          {menu.map(({ item, countryItem }) => (
            <div key={item.menu_item_id} className="flex items-start justify-between gap-3">
              <div>
                <p className="font-bold">
                  {countryItem.name} <span className="text-sm font-normal">{item.name}</span>
                </p>
                <p className="text-sm">{countryItem.description}</p>
                <p className="text-sm">
                  {CUSTOMER_TEXT.en.allergens}:{" "}
                  {translateNames(item.allergens) || CUSTOMER_TEXT.en.noAllergens}
                </p>
              </div>
              <p className="shrink-0 font-bold tabular-nums">
                {item.price === null
                  ? CUSTOMER_TEXT.en.askPrice
                  : `₩${item.price.toLocaleString("en-US")}`}
              </p>
            </div>
          ))}
          <p className="mt-auto text-xs">{CUSTOMER_TEXT.en.allergyNotice}</p>
        </div>
      </section>

      <section className={`${cardStyle} print:hidden`}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold">손님용 QR 코드</h2>
            <p className="text-sm text-on-surface-variant">
              QR 그림은 서버를 연결하면 여기에 나와요.
            </p>
          </div>
          <QrCode className="size-16 shrink-0 text-surface-high" aria-hidden="true" />
        </div>
      </section>
    </StepPage>
  );
}
