// 메뉴판을 게시하면 나오는 메뉴 카드다. 누르면 한국어와 손님 언어로 뒤집힌다.
"use client";

import { useEffect, useRef, useState } from "react";
import { CUSTOMER_TEXT } from "@/library/customer_text";
import { translateNames } from "@/library/menu_store";
import type { CountryMenuItem, MenuItem } from "@/library/types";
import { Photo } from "./ui";

const PAPER_COLORS = ["#ff8650", "#ffd166", "#e8502a", "#5fae6b"];
const PAPER_COUNT = 36;

// 종이 조각이 터졌다가 아래로 떨어진다
function throwPaper(box: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let index = 0; index < PAPER_COUNT; index += 1) {
    const paper = document.createElement("i");
    paper.className = "pointer-events-none absolute left-1/2 top-1/3 z-10 h-4 w-2.5 rounded-xs";
    paper.style.background = PAPER_COLORS[index % PAPER_COLORS.length];
    box.append(paper);
    const angle = Math.random() * Math.PI * 2;
    const distance = 100 + Math.random() * 150;
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    paper.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: `translate(${x}px, ${y - 80}px) rotate3d(1, 1, 0, ${distance * 2}deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${x * 1.1}px, ${y + 260}px) rotate3d(1, 1, 0, ${distance * 5}deg)`, opacity: 0 },
      ],
      { duration: 1900 + distance * 3, easing: "cubic-bezier(0.1, 0.7, 0.5, 1)" },
    ).onfinish = () => paper.remove();
  }
}

const faceStyle =
  "absolute inset-0 flex flex-col gap-3 overflow-hidden rounded-[2rem] bg-surface-low p-4 backface-hidden shadow-[0_34px_50px_-26px_#0009] ring-1 ring-surface-high";

export function FinishedCard({ item, countryItem }: { item: MenuItem; countryItem: CountryMenuItem }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const text = CUSTOMER_TEXT.en;

  useEffect(() => {
    if (boxRef.current) throwPaper(boxRef.current);
  }, []);

  return (
    <div ref={boxRef} className="relative -mx-5 grid flex-1 place-items-center overflow-x-clip py-4 perspective-distant">
      <button
        type="button"
        aria-label={isFlipped ? "한국어 카드 보기" : "손님 언어 카드 보기"}
        onClick={() => setIsFlipped(!isFlipped)}
        className={`relative h-[420px] w-full max-w-[300px] cursor-pointer text-left transition-transform duration-700 ease-[cubic-bezier(0.3,1.3,0.5,1)] transform-3d ${
          isFlipped ? "rotate-y-180" : ""
        }`}
      >
        <span className={faceStyle} aria-hidden={isFlipped}>
          {item.photo_url && <Photo url={item.photo_url} description="" />}
          <strong className="text-2xl tracking-tight">{item.name}</strong>
          <span>{item.description}</span>
          <span className="rounded-2xl bg-primary-soft px-4 py-3 text-sm font-semibold">
            알레르기: {item.allergens.join(", ") || "없음"}
          </span>
        </span>
        <span lang={countryItem.language_code} aria-hidden={!isFlipped} className={`${faceStyle} rotate-y-180`}>
          {item.photo_url && <Photo url={item.photo_url} description="" />}
          <strong className="text-2xl tracking-tight">{countryItem.name}</strong>
          <span>{countryItem.description}</span>
          <span className="rounded-2xl bg-primary-soft px-4 py-3 text-sm font-semibold">
            {text.allergens}: {translateNames(item.allergens) || text.noAllergens}
          </span>
        </span>
      </button>
    </div>
  );
}
