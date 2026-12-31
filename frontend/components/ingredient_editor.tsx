// 사장님이 메뉴 하나의 재료와 알레르기를 고치는 칸이다.
// 재료 추가하거나 빼기 → 알레르기도 확인하기 → 함께 저장 흐름이다.
"use client";

import { Check, Plus, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import {
  MEATS,
  OTHER_ALLERGENS,
  OTHER_SEAFOOD,
  SEAFOODS,
  setContains,
} from "@/library/allergens";
import { listEggMilkHoney, updateMenuItem } from "@/library/menu_store";
import type { MenuItem } from "@/library/types";
import { ChoiceButton, inputStyle, secondaryButtonStyle } from "./ui";

const NAME_GROUPS = [
  { title: "고기·해산물", names: [...MEATS, ...SEAFOODS, OTHER_SEAFOOD] },
  { title: "그 밖의 알레르기", names: OTHER_ALLERGENS },
];

export function IngredientEditor({ item }: { item: MenuItem }) {
  const [newName, setNewName] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isChanged, setIsChanged] = useState(false);

  const meatAndSeafood = item.meat_and_seafood ?? [];
  const eggMilkHoney = listEggMilkHoney(item);
  const selected = [...item.allergens, ...meatAndSeafood];
  const otherAllergens = item.allergens.filter(
    (name) => OTHER_ALLERGENS.includes(name) && name !== "달걀" && name !== "우유",
  );

  function saveIngredients(ingredients: MenuItem["ingredients"]) {
    updateMenuItem(item.menu_item_id, { ingredients });
    setIsOpen(true);
    setIsChanged(true);
  }

  function addIngredient(event: FormEvent) {
    event.preventDefault();
    const name = newName.trim();
    if (name && !item.ingredients.some((ingredient) => ingredient.name === name)) {
      saveIngredients([...item.ingredients, { name, is_confirmed: true }]);
    }
    setNewName("");
  }

  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-bold">들어가는 재료</h3>
      <ul className="flex flex-wrap gap-2">
        {item.ingredients.map((ingredient) => (
          <li key={ingredient.name}>
            <button
              type="button"
              aria-label={`${ingredient.name} 빼기`}
              onClick={() =>
                saveIngredients(item.ingredients.filter((other) => other !== ingredient))
              }
              className={secondaryButtonStyle}
            >
              {ingredient.name}
              <X className="size-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={addIngredient} className="flex gap-2">
        <input
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          aria-label={`${item.name}에 빠진 재료`}
          placeholder="빠진 재료 추가 (예: 꿀)"
          className={`${inputStyle} min-w-0 flex-1`}
        />
        <button type="submit" className={secondaryButtonStyle}>
          추가
        </button>
      </form>

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-xl border border-outline bg-surface-container-low p-4 text-sm">
        {[
          { title: "고기·해산물", names: meatAndSeafood },
          { title: "달걀·우유·꿀", names: eggMilkHoney },
          { title: "그 밖의 알레르기", names: otherAllergens },
          { title: "확인 안 됨", names: item.unconfirmed_allergens },
        ]
          .filter(({ title, names }) => title !== "확인 안 됨" || names.length > 0)
          .map(({ title, names }) => (
            <div key={title} className="contents">
              <dt className="text-on-surface-variant">{title}</dt>
              <dd className="font-bold">{names.join(", ") || "없음"}</dd>
            </div>
          ))}
      </dl>
      {meatAndSeafood.length === 0 && (
        <p className="break-keep rounded-xl bg-unconfirmed px-4 py-3 text-sm text-on-unconfirmed">
          육수, 액젓, 젓갈도 없나요? 있으면 아래에서 골라 주세요.
        </p>
      )}

      <details open={isOpen} onToggle={(event) => setIsOpen(event.currentTarget.open)}>
        <summary className="flex min-h-12 cursor-pointer items-center text-sm font-medium underline underline-offset-4">
          알레르기와 고기·해산물 고치기
        </summary>
        {isChanged && (
          <p role="status" className="mb-3 rounded-xl bg-unconfirmed px-4 py-3 text-sm text-on-unconfirmed">
            재료가 바뀌었어요. 알레르기도 확인해 주세요.
          </p>
        )}
        {NAME_GROUPS.map(({ title, names }) => (
          <fieldset key={title} className="mb-4">
            <legend className="mb-2 text-sm text-on-surface-variant">{title}</legend>
            <div className="flex flex-wrap gap-2 text-sm">
              {names.map((name) => {
                const isSelected = selected.includes(name);
                return (
                  <ChoiceButton
                    key={name}
                    isSelected={isSelected}
                    onClick={() =>
                      updateMenuItem(item.menu_item_id, setContains(item, name, !isSelected))
                    }
                  >
                    {isSelected ? (
                      <Check className="size-4" aria-hidden="true" />
                    ) : (
                      <Plus className="size-4" aria-hidden="true" />
                    )}
                    {name === OTHER_SEAFOOD ? "그 밖의 해산물" : name}
                  </ChoiceButton>
                );
              })}
            </div>
          </fieldset>
        ))}
      </details>
    </section>
  );
}
