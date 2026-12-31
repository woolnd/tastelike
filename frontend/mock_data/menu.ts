// 백엔드를 연결하기 전에 화면에서 쓰는 예시 데이터다. 어떤 사진을 올려도 이 메뉴가 나온다.
import type { CountryDescription, Review } from "@/library/types";

export const STORE_ID = "store_01";
export const LANGUAGE_CODES = ["ko", "en"];

type MockDish = {
  name: string;
  price: number | null;
  description: string;
  spicy_level: number | null;
  photo_url: string | null;
  always_ingredients: string[];
  asked_ingredients: Record<string, string>; // 물어볼 이름: 재료 이름
  country_description: CountryDescription;
};

export const MOCK_DISHES: MockDish[] = [
  {
    name: "김치찌개",
    price: 9000,
    description: "잘 익은 배추김치를 넣고 푹 끓인 새콤하고 칼칼한 찌개",
    spicy_level: 2,
    photo_url: "/images/kimchi_jjigae.jpg",
    always_ingredients: ["배추김치", "대파"],
    asked_ingredients: { 돼지고기: "돼지고기", 대두: "두부", 새우: "새우젓", 생선: "멸치 육수" },
    country_description: {
      name: "Kimchi-jjigae",
      similar_food: "Hot and sour soup",
      difference: "Thicker and spicier",
      description: "A hearty, tangy stew simmered with well-fermented kimchi.",
      korean_explanation: "핫 앤 사워 수프와 비슷하지만 더 걸쭉하고 매워요. 잘 익은 김치로 끓인 새콤하고 든든한 찌개예요.",
    },
  },
  {
    name: "제육볶음",
    price: 10000,
    description: "고기를 매콤달콤한 고추장 양념과 양파에 볶은 요리",
    spicy_level: 2,
    photo_url: "/images/jeyuk_bokkeum.jpg",
    always_ingredients: ["양파", "고추장"],
    asked_ingredients: { 돼지고기: "돼지고기", 밀: "밀이 든 고추장", 참깨: "참깨" },
    country_description: {
      name: "Jeyuk-bokkeum",
      similar_food: "Sweet and spicy BBQ",
      difference: "Stir-fried in a chili paste sauce",
      description: "Thin slices of meat stir-fried with onions in a smoky, sweet chili sauce.",
      korean_explanation: "달콤하고 매운 바비큐와 비슷하지만 고추장 양념에 볶아요. 얇게 썬 고기를 양파와 함께 볶은 요리예요.",
    },
  },
  {
    name: "계란말이",
    price: null,
    description: "대파와 당근을 잘게 썰어 넣어 부드럽게 말아 낸 달걀 요리",
    spicy_level: 0,
    photo_url: null,
    always_ingredients: ["대파", "당근"],
    asked_ingredients: { 달걀: "달걀", 우유: "우유" },
    country_description: {
      name: "Gyeran-mari",
      similar_food: "Rolled omelet",
      difference: "Sliced into bite-size pieces",
      description: "A soft, savory egg roll with finely chopped scallions and carrots.",
      korean_explanation: "돌돌 만 오믈렛과 비슷하지만 한입 크기로 썰어 나와요. 잘게 썬 파와 당근이 든 부드러운 달걀 요리예요.",
    },
  },
];

export const MOCK_REVIEWS: Review[] = [
  {
    review_id: "review_01",
    menu_item_id: null,
    country_code: "US",
    language_code: "en",
    text: "Friendly staff, and the food comparisons made ordering so easy!",
    is_visible: true,
  },
  {
    review_id: "review_02",
    menu_item_id: null,
    country_code: "JP",
    language_code: "ja",
    text: "旨味が強くて美味しかったです。",
    is_visible: true,
  },
];
