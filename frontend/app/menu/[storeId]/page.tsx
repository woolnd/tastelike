// 손님이 QR로 들어와 메뉴와 리뷰를 보는 화면이다.
// 언어 고르기 → 메뉴와 알레르기 보기 → 리뷰 쓰기 흐름이다.
"use client";

import { Flame, Info, Leaf } from "lucide-react";
import { type FormEvent, useState } from "react";
import {
  badgeStyle,
  cardStyle,
  ChoiceButton,
  inputStyle,
  Photo,
  primaryButtonStyle,
} from "@/components/ui";
import { COUNTRIES } from "@/library/countries";
import { CUSTOMER_TEXT } from "@/library/customer_text";
import {
  createReview,
  listCustomerMenu,
  translateNames,
  useMenuStore,
} from "@/library/menu_store";

export default function CustomerMenuPage() {
  const store = useMenuStore();
  const [chosenCountry, setChosenCountry] = useState("");
  const [reviewItemId, setReviewItemId] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  if (!store) return null;

  const text = CUSTOMER_TEXT.en;
  const countries = COUNTRIES.filter(
    ({ country_code }) => listCustomerMenu(store, country_code).length > 0,
  );
  const country =
    countries.find(({ country_code }) => country_code === chosenCountry) ?? countries[0];

  if (!store.is_published || !country) {
    return (
      <main lang="en" className="mx-auto max-w-[480px] px-4 py-16 text-center">
        {text.notReady}
      </main>
    );
  }

  const menu = listCustomerMenu(store, country.country_code);
  const reviews = store.reviews.filter((review) => review.is_visible);

  function submitReview(event: FormEvent) {
    event.preventDefault();
    if (!reviewText.trim()) return;
    createReview({
      menu_item_id: reviewItemId || null,
      country_code: country.country_code,
      language_code: country.language_code,
      text: reviewText.trim(),
    });
    setReviewText("");
    setIsSubmitted(true);
  }

  return (
    <div
      lang={country.language_code}
      className="mx-auto flex min-h-screen max-w-[480px] flex-col gap-6 px-4 py-6"
    >
      <header className="flex flex-col gap-4 border-b border-outline pb-4">
        <h1 className="text-2xl font-bold">{store.store_name || text.menu}</h1>
        <nav aria-label="Language" className="flex flex-wrap gap-2">
          {countries.map(({ country_code, button_name }) => (
            <ChoiceButton
              key={country_code}
              isSelected={country_code === country.country_code}
              onClick={() => setChosenCountry(country_code)}
            >
              {button_name}
            </ChoiceButton>
          ))}
        </nav>
        <p className="flex items-start gap-2 rounded-xl border border-outline bg-surface-container-low p-4 text-sm">
          <Info className="size-5 shrink-0" aria-hidden="true" />
          {text.allergyNotice}
        </p>
      </header>

      <main className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">{text.menu}</h2>
        {menu.map(({ item, countryItem }) => (
          <article key={item.menu_item_id} className={cardStyle}>
            {item.photo_url && <Photo url={item.photo_url} description={countryItem.name} />}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold">{countryItem.name}</h3>
                <p lang="ko" className="text-sm text-on-surface-variant">
                  {item.name}
                </p>
              </div>
              <p className="shrink-0 text-lg font-bold tabular-nums">
                {item.price === null ? text.askPrice : `₩${item.price.toLocaleString("en-US")}`}
              </p>
            </div>
            <div className="flex flex-col gap-2 rounded-xl border border-outline bg-surface-container-low p-4">
              {countryItem.similar_food && (
                <p className="font-bold">
                  {text.similarTo}: {countryItem.similar_food}
                </p>
              )}
              {countryItem.difference && <p className="text-sm">{countryItem.difference}</p>}
              <p>{countryItem.description}</p>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-on-surface-variant">{text.allergens}</dt>
              <dd className="font-bold">{translateNames(item.allergens) || text.noAllergens}</dd>
              {item.meat_and_seafood && item.meat_and_seafood.length > 0 && (
                <>
                  <dt className="text-on-surface-variant">{text.meatAndSeafood}</dt>
                  <dd className="font-bold">{translateNames(item.meat_and_seafood)}</dd>
                </>
              )}
            </dl>
            <div className="flex flex-wrap gap-2">
              {item.spicy_level !== null && (
                <span className={`${badgeStyle} bg-surface-container-low`}>
                  <Flame className="size-4" aria-hidden="true" />
                  {text.spicyLevels[item.spicy_level]}
                </span>
              )}
              {(item.vegetarian_type === "vegan" || item.vegetarian_type === "vegetarian") && (
                <span className={`${badgeStyle} bg-confirmed text-on-confirmed`}>
                  <Leaf className="size-4 shrink-0" aria-hidden="true" />
                  {text[item.vegetarian_type]}
                </span>
              )}
              {item.is_raw && (
                <span className={`${badgeStyle} bg-unconfirmed text-on-unconfirmed`}>{text.raw}</span>
              )}
            </div>
          </article>
        ))}
      </main>

      <section className="flex flex-col gap-4 border-t border-outline pt-6">
        <h2 className="text-lg font-bold">
          {text.reviews} ({reviews.length})
        </h2>
        {reviews.length === 0 && <p className="text-sm">{text.noReviews}</p>}
        {reviews.map((review) => (
          <p key={review.review_id} lang={review.language_code} className={cardStyle}>
            {review.text}
          </p>
        ))}
        <form onSubmit={submitReview} className={cardStyle}>
          <label className="flex flex-col gap-2 font-bold">
            {text.reviewTarget}
            <select
              value={reviewItemId}
              onChange={(event) => setReviewItemId(event.target.value)}
              className={`${inputStyle} font-normal`}
            >
              <option value="">{text.wholeStore}</option>
              {menu.map(({ item, countryItem }) => (
                <option key={item.menu_item_id} value={item.menu_item_id}>
                  {countryItem.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2 font-bold">
            {text.reviewLabel}
            <textarea
              rows={3}
              required
              value={reviewText}
              onChange={(event) => setReviewText(event.target.value)}
              placeholder={text.reviewPlaceholder}
              className={`${inputStyle} font-normal`}
            />
          </label>
          <button type="submit" className={primaryButtonStyle}>
            {text.submitReview}
          </button>
          {isSubmitted && (
            <p role="status" className="rounded-xl bg-confirmed p-4 text-sm text-on-confirmed">
              {text.reviewSubmitted}
            </p>
          )}
        </form>
      </section>
    </div>
  );
}
