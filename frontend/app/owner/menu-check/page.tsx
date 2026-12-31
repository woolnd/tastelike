// 사장님이 사진에서 읽은 메뉴와 가격을 확인하는 화면이다.
// 메뉴와 가격 고치기 → 확인 → 재료 확인 화면 흐름이다.
"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { startTransition, useState } from "react";
import { LoadingScreen } from "@/components/loading_screen";
import { PageSkeleton } from "@/components/skeleton";
import { StepPage } from "@/components/step_page";
import {
  badgeStyle,
  cardStyle,
  inputStyle,
  Photo,
  PrimaryButton,
  secondaryButtonStyle,
} from "@/components/ui";
import {
  addMenuItem,
  confirmMenuAndPrices,
  deleteMenuItem,
  needsAnalysis,
  updateMenuItem,
  useMenuStore,
} from "@/library/menu_store";

const LOADING_MESSAGES = ["재료를 살펴보고 있어요", "여쭤볼 것을 고르고 있어요"];

export default function MenuCheckPage() {
  const store = useMenuStore();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  if (!store) return <PageSkeleton />;

  if (isLoading) return <LoadingScreen messages={LOADING_MESSAGES} />;

  const items = store.menu_items;
  const wasConfirmed = items.some((item) => item.is_confirmed);
  const hasEmptyName = items.some((item) => !item.name.trim());

  async function goNext() {
    if (store && needsAnalysis(store)) setIsLoading(true);
    await confirmMenuAndPrices();
    startTransition(() => {
      router.push("/owner/ingredients");
      setIsLoading(false);
    });
  }

  return (
    <StepPage
      title="이 메뉴가 맞나요?"
      description="틀린 이름과 가격을 고쳐 주세요."
      step={1}
      backHref="/owner"
      blockedReason={store.image_urls.length === 0 && "메뉴판 사진을 먼저 올려 주세요."}
      footer={
        <>
          {hasEmptyName && <p className="text-sm text-on-error">메뉴 이름을 모두 적어 주세요.</p>}
          <PrimaryButton disabled={items.length === 0 || hasEmptyName} onClick={goNext}>
            다음
          </PrimaryButton>
        </>
      }
    >
      <section className={cardStyle}>
        <h2 className="font-bold">올린 메뉴판 사진 {store.image_urls.length}장</h2>
        <div className="flex gap-2 overflow-x-auto">
          {store.image_urls.map((url, index) => (
            <div key={index} className="w-full shrink-0">
              <Photo url={url} description={`올린 메뉴판 사진 ${index + 1}`} />
            </div>
          ))}
        </div>
      </section>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">메뉴 {items.length}개</h2>
        {!store.is_analyzing && (
          <button type="button" onClick={addMenuItem} className={secondaryButtonStyle}>
            <Plus className="size-4" aria-hidden="true" />
            메뉴 추가
          </button>
        )}
      </div>

      {items.map((item) => (
        <article
          key={item.menu_item_id}
          className={`${cardStyle} ${item.price === null ? "ring-2 ring-on-error" : ""}`}
        >
          {wasConfirmed && !item.is_confirmed && (
            <span className={`${badgeStyle} w-fit bg-unconfirmed text-on-unconfirmed`}>확정 전</span>
          )}
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-2 text-sm">
              메뉴 이름
              <input
                value={item.name}
                onChange={(event) => updateMenuItem(item.menu_item_id, { name: event.target.value })}
                placeholder="예: 김치찌개"
                className={`${inputStyle} text-base`}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              가격 (원)
              <input
                inputMode="numeric"
                value={item.price?.toLocaleString("ko-KR") ?? ""}
                onChange={(event) => {
                  const digits = event.target.value.replace(/\D/g, "").slice(0, 8);
                  updateMenuItem(item.menu_item_id, { price: digits ? Number(digits) : null });
                }}
                placeholder="가격 입력"
                className={`${inputStyle} text-base tabular-nums`}
              />
            </label>
          </div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-on-error">{item.price === null && "가격이 비어 있어요. 확인해 주세요."}</p>
            <button
              type="button"
              aria-label={`${item.name || "새 메뉴"} 삭제`}
              onClick={() => deleteMenuItem(item.menu_item_id)}
              className={secondaryButtonStyle}
            >
              <Trash2 className="size-4" aria-hidden="true" />
              삭제
            </button>
          </div>
        </article>
      ))}
    </StepPage>
  );
}
