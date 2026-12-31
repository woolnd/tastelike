// 화면에서 쓰는 데이터 형식이다. 항목 이름은 shared/의 Python 형식과 똑같이 쓴다.
export type Ingredient = { name: string; is_confirmed: boolean };

export type MenuItem = {
  menu_item_id: string;
  name: string;
  price: number | null;
  description: string;
  spicy_level: number | null;
  ingredients: Ingredient[];
  allergens: string[];
  unconfirmed_allergens: string[];
  meat_and_seafood: string[] | null;
  vegetarian_type: "vegan" | "vegetarian" | "none" | null;
  is_raw: boolean | null;
  photo_url: string | null;
  is_confirmed: boolean;
};

export type IngredientQuestion = {
  question_id: string;
  menu_item_id: string;
  question_type: "allergen" | "meat_and_seafood";
  subject: string;
  question_text: string;
  answer: "yes" | "no" | null;
};

export type CountryDescription = {
  name: string;
  similar_food: string;
  difference: string;
  description: string;
  korean_explanation: string;
};

export type CountryMenuItem = CountryDescription & {
  menu_item_id: string;
  country_code: string;
  language_code: string;
  waiting_change: CountryDescription | null; // 사장님 확인을 기다리는 새 설명
};

export type Review = {
  review_id: string;
  menu_item_id: string | null;
  country_code: string;
  language_code: string;
  text: string;
  is_visible: boolean;
};

export type PaperSize = "A4" | "A3" | "TABLE";
