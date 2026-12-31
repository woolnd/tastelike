// 사장님이 나라를 고르고 나라별 설명을 확인하는 화면이다.
// 나라 고르기 → 설명과 한국어 풀이 확인 → 확정 → 디자인 화면 흐름이다.
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CardSkeletons, PageSkeleton } from "@/components/skeleton";
import { StepPage } from "@/components/step_page";
import { cardStyle, ChoiceButton, inputStyle, PrimaryButton } from "@/components/ui";
import { COUNTRIES } from "@/library/countries";
import {
  confirmCountryMenu,
  createCountryMenu,
  listLanguages,
  updateCountryMenuItem,
  useMenuStore,
} from "@/library/menu_store";

export default function CountriesPage() {
  const store = useMenuStore();
  const router = useRouter();
  const [chosenCountry, setChosenCountry] = useState("");
  const [isWriting, setIsWriting] = useState(false);
  if (!store) return <PageSkeleton />;

  const countryCode = chosenCountry || store.country_menu_items[0]?.country_code;
  const countries = COUNTRIES.filter((country) => listLanguages().includes(country.language_code));
  const countryItems = store.country_menu_items.filter((item) => item.country_code === countryCode);
  const hasEmptyText = countryItems.some((item) => {
    const shown = item.waiting_change ?? item;
    return !shown.name.trim() || !shown.description.trim();
  });

  async function chooseCountry(country: (typeof COUNTRIES)[number]) {
    setChosenCountry(country.country_code);
    setIsWriting(true);
    await createCountryMenu(country.country_code, country.language_code);
    setIsWriting(false);
  }

  function confirmCountry() {
    confirmCountryMenu(countryCode);
    router.push("/owner/design");
  }

  return (
    <StepPage
      title="어느 나라 손님에게 보여 줄까요?"
      description="알레르기 번역을 확인한 나라만 고를 수 있어요."
      step={4}
      backHref="/owner/korean-menu"
      blockedReason={
        !store.menu_items.some((item) => item.is_confirmed) && "한국어 메뉴판을 먼저 확정해 주세요."
      }
      footer={
        <PrimaryButton disabled={countryItems.length === 0 || hasEmptyText} onClick={confirmCountry}>
          확정하기
        </PrimaryButton>
      }
    >
        <div className="flex flex-wrap gap-2">
          {countries.map((country) => (
            <ChoiceButton
              key={country.country_code}
              isSelected={country.country_code === countryCode}
              onClick={() => chooseCountry(country)}
            >
              {country.korean_name}
            </ChoiceButton>
          ))}
        </div>

      {isWriting && countryItems.length === 0 && (
        <>
          <p className="font-semibold">손님이 읽을 설명을 쓰고 있어요</p>
          <CardSkeletons count={store.menu_items.length} />
        </>
      )}

      {countryItems.map((item) => {
        const shown = item.waiting_change ?? item;
        const koreanName = store.menu_items.find(
          (menuItem) => menuItem.menu_item_id === item.menu_item_id,
        )?.name;
        const fields = [
          { key: "name", label: "메뉴 이름" },
          { key: "similar_food", label: "비슷한 음식" },
          { key: "difference", label: "다른 점" },
        ] as const;
        return (
          <article key={item.menu_item_id} className={`${cardStyle} animate-rise`}>
            <h2 className="text-xl font-bold">{koreanName}</h2>
            <div className="flex flex-col gap-2 rounded-2xl bg-surface p-4 text-sm">
              <h3 className="font-bold">한국어 풀이</h3>
              <p>{shown.korean_explanation}</p>
            </div>
            {fields.map(({ key, label }) => (
              <label key={key} className="flex flex-col gap-2 text-sm">
                {label}
                <input
                  lang={item.language_code}
                  value={shown[key]}
                  onChange={(event) => updateCountryMenuItem(item, { [key]: event.target.value })}
                  className={`${inputStyle} text-base`}
                />
              </label>
            ))}
            <label className="flex flex-col gap-2 text-sm">
              손님이 읽을 설명
              <textarea
                rows={3}
                lang={item.language_code}
                value={shown.description}
                onChange={(event) => updateCountryMenuItem(item, { description: event.target.value })}
                className={`${inputStyle} text-base`}
              />
            </label>
          </article>
        );
      })}
    </StepPage>
  );
}
