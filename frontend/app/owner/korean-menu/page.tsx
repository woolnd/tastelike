// 사장님이 한국어 메뉴판을 고치고 확정하는 화면이다.
// 설명 확인 → 고치고 빠진 재료와 사진 넣기 → 확정 → 나라 고르기 화면 흐름이다.
"use client";

import { Camera, Check, Leaf } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IngredientEditor } from "@/components/ingredient_editor";
import { StepPage } from "@/components/step_page";
import {
  badgeStyle,
  cardStyle,
  ChoiceButton,
  inputStyle,
  Photo,
  PrimaryButton,
  secondaryButtonStyle,
} from "@/components/ui";
import {
  confirmKoreanMenu,
  hasUnansweredQuestion,
  updateMenuItem,
  useMenuStore,
} from "@/library/menu_store";
import { shrinkPhoto } from "@/library/photo";

const SPICY_LEVELS = ["안 매움", "약간", "보통", "매움"];

export default function KoreanMenuPage() {
  const store = useMenuStore();
  const router = useRouter();
  const [photoErrorId, setPhotoErrorId] = useState("");
  if (!store) return null;

  // 확정한 뒤 추가하고 아직 분석하지 않은 메뉴도 재료 질문을 먼저 거친다
  const hasNotAnalyzed =
    !store.is_analyzing && store.menu_items.some((item) => !item.is_confirmed);
  const isBlocked =
    store.menu_items.length === 0 || hasNotAnalyzed || hasUnansweredQuestion(store);

  async function changePhoto(menuItemId: string, file: File | undefined) {
    if (!file) return;
    setPhotoErrorId("");
    try {
      updateMenuItem(menuItemId, { photo_url: await shrinkPhoto(file) });
    } catch {
      setPhotoErrorId(menuItemId);
    }
  }

  function confirmMenu() {
    confirmKoreanMenu();
    router.push("/owner/countries");
  }

  return (
    <StepPage
      title="한국어 메뉴판"
      step={3}
      backHref="/owner/ingredients"
      blockedReason={isBlocked && "재료 질문에 먼저 모두 답해 주세요."}
      footer={
        <PrimaryButton onClick={confirmMenu}>
          확정하기
          <Check className="size-5" aria-hidden="true" />
        </PrimaryButton>
      }
    >
      {store.menu_items.map((item) => (
        <article key={item.menu_item_id} className={cardStyle}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold">{item.name}</h2>
              <p className="text-sm text-on-surface-variant">
                {item.price === null ? "가격 없음" : `${item.price.toLocaleString("ko-KR")}원`}
              </p>
            </div>
            {(item.vegetarian_type === "vegan" || item.vegetarian_type === "vegetarian") && (
              <span className={`${badgeStyle} bg-confirmed text-on-confirmed`}>
                <Leaf className="size-4" aria-hidden="true" />
                {item.vegetarian_type === "vegan" ? "완전 채식" : "채식"}
              </span>
            )}
          </div>

          {item.photo_url && <Photo url={item.photo_url} description={`${item.name} 사진`} />}
          <label className={`${secondaryButtonStyle} focus-within:outline-2`}>
            <Camera className="size-5" aria-hidden="true" />
            {item.photo_url ? "사진 바꾸기" : "음식 사진 넣기 (선택)"}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => changePhoto(item.menu_item_id, event.target.files?.[0])}
            />
          </label>
          {photoErrorId === item.menu_item_id && (
            <p role="alert" className="text-sm text-on-error">
              사진을 열지 못했어요. 다른 사진을 골라 주세요.
            </p>
          )}

          <label className="flex flex-col gap-2">
            <span className="font-bold">음식 설명</span>
            <textarea
              rows={2}
              value={item.description}
              onChange={(event) =>
                updateMenuItem(item.menu_item_id, { description: event.target.value })
              }
              className={inputStyle}
            />
          </label>

          <IngredientEditor item={item} />

          <fieldset>
            <legend className="mb-2 font-bold">맵기</legend>
            <div className="grid grid-cols-4 gap-2 text-sm">
              {SPICY_LEVELS.map((label, level) => (
                <ChoiceButton
                  key={label}
                  isSelected={item.spicy_level === level}
                  onClick={() => updateMenuItem(item.menu_item_id, { spicy_level: level })}
                >
                  {label}
                </ChoiceButton>
              ))}
            </div>
          </fieldset>

          <label className="flex min-h-12 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={item.is_raw ?? false}
              onChange={(event) => updateMenuItem(item.menu_item_id, { is_raw: event.target.checked })}
              className="size-5 accent-on-surface"
            />
            날것이 들어가요 (육회, 회 등)
          </label>
        </article>
      ))}
    </StepPage>
  );
}
