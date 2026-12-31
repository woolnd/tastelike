// 사장님이 고를 수 있는 알레르기와 고기·해산물 이름이다. 이름은 shared/labels.py와 똑같이 쓴다.
import type { MenuItem } from "./types";

export const MEATS = ["돼지고기", "소고기", "닭고기", "기타 고기"];
export const SEAFOODS = ["생선", "고등어", "새우", "게", "오징어", "조개류"];
export const OTHER_SEAFOOD = "해산물";
export const OTHER_ALLERGENS = [
  "달걀",
  "우유",
  "대두",
  "밀",
  "메밀",
  "보리",
  "땅콩",
  "호두",
  "잣",
  "견과류",
  "참깨",
  "복숭아",
  "토마토",
  "아황산류",
];

// 고기·해산물은 알레르기와 고기·해산물 종류 두 곳에 함께 저장한다. 한쪽만 바뀌면 채식 표시가 틀린다.
export function setContains(item: MenuItem, name: string, contains: boolean) {
  const change = (names: string[], target: string, isIncluded: boolean) =>
    isIncluded
      ? [...new Set([...names, target])]
      : names.filter((existing) => existing !== target);

  const isAllergen = name !== "기타 고기" && name !== OTHER_SEAFOOD;
  const allergens = isAllergen ? change(item.allergens, name, contains) : item.allergens;

  let meatAndSeafood = item.meat_and_seafood;
  if (MEATS.includes(name) || name === OTHER_SEAFOOD) {
    meatAndSeafood = change(meatAndSeafood ?? [], name, contains);
  } else if (SEAFOODS.includes(name)) {
    const hasSeafood = allergens.some((allergen) => SEAFOODS.includes(allergen));
    meatAndSeafood = change(meatAndSeafood ?? [], OTHER_SEAFOOD, hasSeafood);
  }
  return { allergens, meat_and_seafood: meatAndSeafood };
}
