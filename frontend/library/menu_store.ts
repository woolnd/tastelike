// 백엔드를 연결하기 전까지 서버 대신 메뉴판을 만들고 기억하는 파일이다.
// 사진 올리기 → 메뉴 확인 → 재료 질문 → 한국어 메뉴판 확정 → 나라별 설명 확정 → 게시 흐름이다.
// 함수 이름은 API 명세를 따른다. 새 탭을 열면 처음부터 다시 해 볼 수 있다.
import { useSyncExternalStore } from "react";
import englishLabels from "@/mock_data/english_labels.json";
import { LANGUAGE_CODES, MOCK_DISHES, MOCK_REVIEWS, STORE_ID } from "@/mock_data/menu";
import { MEATS, setContains } from "./allergens";
import type {
  CountryDescription,
  CountryMenuItem,
  IngredientQuestion,
  MenuItem,
  PaperSize,
  Review,
} from "./types";

type MenuStore = {
  store_id: string;
  store_name: string;
  is_published: boolean;
  image_urls: string[];
  menu_items: MenuItem[];
  is_analyzing: boolean; // 재료 분석을 시작한 뒤 확정하기 전인지. 이때는 메뉴를 추가할 수 없다
  questions: IngredientQuestion[];
  country_menu_items: CountryMenuItem[];
  mood: string;
  paper_size: PaperSize;
  reviews: Review[];
};

const STORAGE_KEY = "matpuri_menu_store";

const emptyStore: MenuStore = {
  store_id: STORE_ID,
  store_name: "",
  is_published: false,
  image_urls: [],
  menu_items: [],
  is_analyzing: false,
  questions: [],
  country_menu_items: [],
  mood: "따뜻한 한식",
  paper_size: "A4",
  reviews: MOCK_REVIEWS,
};

let store: MenuStore | null = null;
const listeners = new Set<() => void>();

function readStore(): MenuStore {
  if (!store) {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    store = saved ? (JSON.parse(saved) as MenuStore) : emptyStore;
  }
  return store;
}

function changeStore(change: Partial<MenuStore>) {
  store = { ...readStore(), ...change };
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // 사진이 많아 저장 공간이 모자라면 새로고침하기 전까지만 기억한다
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// 저장한 값을 브라우저에서 읽기 전에는 null이다
export function useMenuStore() {
  return useSyncExternalStore(subscribe, readStore, () => null);
}

// 진짜 AI가 일하는 것처럼 잠깐 기다린다. 백엔드를 연결하면 getJob으로 바꾼다
const waitForFakeJob = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

const createId = () => crypto.randomUUID();

function createMenuItem(name: string, price: number | null): MenuItem {
  return {
    menu_item_id: createId(),
    name,
    price,
    description: "",
    spicy_level: null,
    ingredients: [],
    allergens: [],
    unconfirmed_allergens: [],
    meat_and_seafood: null,
    vegetarian_type: null,
    is_raw: null,
    photo_url: null,
    is_confirmed: false,
  };
}

// 받침이 있으면 "이", 없으면 "가"를 붙인다
const addParticle = (word: string) =>
  word + ((word.charCodeAt(word.length - 1) - 0xac00) % 28 > 0 ? "이" : "가");

const findMockDish = (name: string) => MOCK_DISHES.find((dish) => dish.name === name);

export function hasUnansweredQuestion({ questions }: MenuStore) {
  return questions.some((question) => question.answer === null);
}

// 재료를 아직 분석하지 않은 메뉴가 있는지
export function needsAnalysis({ is_analyzing, menu_items }: MenuStore) {
  return !is_analyzing && menu_items.some((item) => !item.is_confirmed);
}

// 나라 설명까지 확인한 메뉴만 손님에게 보인다
export function listCustomerMenu({ menu_items, country_menu_items }: MenuStore, countryCode: string) {
  return menu_items.flatMap((item) => {
    const countryItem = country_menu_items.find(
      (candidate) =>
        candidate.menu_item_id === item.menu_item_id &&
        candidate.country_code === countryCode &&
        candidate.description !== "",
    );
    return item.is_confirmed && countryItem ? [{ item, countryItem }] : [];
  });
}

// 백엔드를 연결하면 getPublicMenu가 손님 언어로 바꾼 이름을 준다
export function translateNames(koreanNames: string[]) {
  return koreanNames.map((name) => englishLabels[name as keyof typeof englishLabels]).join(", ");
}

export function updateStore(change: Partial<Pick<MenuStore, "store_name" | "mood" | "paper_size">>) {
  changeStore(change);
}

export async function uploadMenuBoard(imageUrls: string[]) {
  await waitForFakeJob(3600);
  changeStore({
    image_urls: imageUrls,
    menu_items: MOCK_DISHES.map((dish) => createMenuItem(dish.name, dish.price)),
  });
}

export function addMenuItem() {
  changeStore({ menu_items: [...readStore().menu_items, createMenuItem("", null)] });
}

export function updateMenuItem(menuItemId: string, change: Partial<MenuItem>) {
  changeStore({
    menu_items: readStore().menu_items.map((item) => {
      if (item.menu_item_id !== menuItemId) return item;
      const changed = { ...item, ...change };
      return item.is_confirmed
        ? { ...changed, vegetarian_type: decideVegetarianType(changed) }
        : changed;
    }),
  });
}

export function deleteMenuItem(menuItemId: string) {
  const { menu_items, questions, country_menu_items } = readStore();
  const isOther = (row: { menu_item_id: string }) => row.menu_item_id !== menuItemId;
  const remaining = menu_items.filter(isOther);
  changeStore({
    menu_items: remaining,
    questions: questions.filter(isOther),
    country_menu_items: country_menu_items.filter(isOther),
    is_analyzing: readStore().is_analyzing && remaining.some((item) => !item.is_confirmed),
  });
}

// 아직 확정하지 않은 메뉴만 분석한다. 이미 분석했으면 답을 그대로 둔다
export async function confirmMenuAndPrices() {
  if (!needsAnalysis(readStore())) return;
  await waitForFakeJob(2600);
  const { menu_items } = readStore();

  const questions: IngredientQuestion[] = [];
  const analyzedItems = menu_items.map((item) => {
    if (item.is_confirmed) return item;
    const dish = findMockDish(item.name);
    const asked = dish ? Object.keys(dish.asked_ingredients) : ["돼지고기"];
    for (const subject of asked) {
      questions.push({
        question_id: createId(),
        menu_item_id: item.menu_item_id,
        question_type: MEATS.includes(subject) ? "meat_and_seafood" : "allergen",
        subject,
        question_text: `${item.name}에 ${addParticle(dish?.asked_ingredients[subject] ?? subject)} 들어가나요?`,
        answer: null,
      });
    }
    return {
      ...item,
      description: dish?.description ?? "예시 설명이에요. 직접 고쳐 주세요.",
      spicy_level: dish?.spicy_level ?? null,
      is_raw: false,
      photo_url: item.photo_url ?? dish?.photo_url ?? null,
      ingredients: (dish?.always_ingredients ?? []).map((name) => ({ name, is_confirmed: false })),
      unconfirmed_allergens: asked,
    };
  });
  changeStore({ menu_items: analyzedItems, questions, is_analyzing: true });
}

export function answerIngredientQuestion(questionId: string, answer: "yes" | "no") {
  const { menu_items, questions } = readStore();
  const question = questions.find((candidate) => candidate.question_id === questionId);
  if (!question) return;

  changeStore({
    questions: questions.map((candidate) =>
      candidate === question ? { ...candidate, answer } : candidate,
    ),
    menu_items: menu_items.map((item) => {
      if (item.menu_item_id !== question.menu_item_id) return item;
      const ingredientName =
        findMockDish(item.name)?.asked_ingredients[question.subject] ?? question.subject;
      const otherIngredients = item.ingredients.filter(({ name }) => name !== ingredientName);
      return {
        ...item,
        ...setContains(item, question.subject, answer === "yes"),
        unconfirmed_allergens: item.unconfirmed_allergens.filter((name) => name !== question.subject),
        ingredients:
          answer === "yes"
            ? [...otherIngredients, { name: ingredientName, is_confirmed: true }]
            : otherIngredients,
      };
    }),
  });
}

export function decideVegetarianType(item: MenuItem): MenuItem["vegetarian_type"] {
  if (item.meat_and_seafood === null) return null;
  if (item.meat_and_seafood.length > 0) return "none";
  return listEggMilkHoney(item).length > 0 ? "vegetarian" : "vegan";
}

// 꿀은 알레르기가 아니라서 재료 이름에서 찾는다
export function listEggMilkHoney(item: MenuItem) {
  const names = item.allergens.filter((name) => name === "달걀" || name === "우유");
  return item.ingredients.some(({ name }) => name.includes("꿀")) ? [...names, "꿀"] : names;
}

export function confirmKoreanMenu() {
  const current = readStore();
  if (hasUnansweredQuestion(current)) return;

  const newItems = current.menu_items.filter((item) => !item.is_confirmed);
  const countries = new Map(
    current.country_menu_items.map((item) => [item.country_code, item.language_code]),
  );
  changeStore({
    is_analyzing: false,
    questions: [],
    menu_items: current.menu_items.map((item) => {
      const checked = { ...item, meat_and_seafood: item.meat_and_seafood ?? [] };
      return {
        ...checked,
        is_confirmed: true,
        ingredients: item.ingredients.map(({ name }) => ({ name, is_confirmed: true })),
        vegetarian_type: decideVegetarianType(checked),
      };
    }),
    country_menu_items: [
      ...current.country_menu_items,
      ...[...countries].flatMap(([countryCode, languageCode]) =>
        newItems.map((item) => writeCountryDescription(item, countryCode, languageCode)),
      ),
    ],
  });
}

export const listLanguages = () => LANGUAGE_CODES;

function writeCountryDescription(
  item: MenuItem,
  countryCode: string,
  languageCode: string,
): CountryMenuItem {
  return {
    menu_item_id: item.menu_item_id,
    country_code: countryCode,
    language_code: languageCode,
    name: "",
    similar_food: "",
    difference: "",
    description: "",
    korean_explanation: "",
    waiting_change: findMockDish(item.name)?.country_description ?? {
      name: item.name,
      similar_food: "",
      difference: "",
      description: "Sample description. The real one will be written by AI.",
      korean_explanation: "예시 설명이에요. 진짜 설명은 AI를 연결하면 나와요.",
    },
  };
}

export async function createCountryMenu(countryCode: string, languageCode: string) {
  const isMade = () =>
    readStore().country_menu_items.some((item) => item.country_code === countryCode);
  if (isMade()) return;
  await waitForFakeJob(1800);
  if (isMade()) return;
  const { menu_items, country_menu_items } = readStore();
  changeStore({
    country_menu_items: [
      ...country_menu_items,
      ...menu_items
        .filter((item) => item.is_confirmed)
        .map((item) => writeCountryDescription(item, countryCode, languageCode)),
    ],
  });
}

// 확인을 기다리는 새 설명이 있으면 그것을 고친다
export function updateCountryMenuItem(target: CountryMenuItem, change: Partial<CountryDescription>) {
  changeStore({
    country_menu_items: readStore().country_menu_items.map((item) => {
      if (item !== target) return item;
      return item.waiting_change
        ? { ...item, waiting_change: { ...item.waiting_change, ...change } }
        : { ...item, ...change };
    }),
  });
}

export function confirmCountryMenu(countryCode: string) {
  changeStore({
    country_menu_items: readStore().country_menu_items.map((item) =>
      item.country_code === countryCode
        ? { ...item, ...item.waiting_change, waiting_change: null }
        : item,
    ),
  });
}

export function publishStore() {
  changeStore({ is_published: true });
}

export function createReview(review: Omit<Review, "review_id" | "is_visible">) {
  changeStore({
    reviews: [{ ...review, review_id: createId(), is_visible: false }, ...readStore().reviews],
  });
}
