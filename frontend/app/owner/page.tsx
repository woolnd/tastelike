// 사장님이 메뉴판 사진을 올리고, 만든 메뉴판을 보는 화면이다.
// 사진 고르기 → 올리기 → 메뉴 확인 화면 흐름이다. 메뉴판은 가게마다 하나다.
"use client";

import { ArrowLeft, Camera, Eye, Pencil, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ChangeEvent, useState } from "react";
import {
  badgeStyle,
  cardStyle,
  inputStyle,
  Photo,
  PrimaryButton,
  secondaryButtonStyle,
} from "@/components/ui";
import { updateStore, uploadMenuBoard, useMenuStore } from "@/library/menu_store";
import { shrinkPhoto } from "@/library/photo";

const MAX_PHOTOS = 5;

export default function OwnerHomePage() {
  const store = useMenuStore();
  const router = useRouter();
  const [photos, setPhotos] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  if (!store) return null;
  const hasMenuBoard = store.image_urls.length > 0;

  async function choosePhotos(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const files = [...(input.files ?? [])];
    const room = MAX_PHOTOS - photos.length;
    setMessage(files.length > room ? `사진은 ${MAX_PHOTOS}장까지만 올릴 수 있어요.` : "");
    try {
      const added = await Promise.all(files.slice(0, room).map(shrinkPhoto));
      setPhotos((current) => [...current, ...added].slice(0, MAX_PHOTOS));
    } catch {
      setMessage("사진을 열지 못했어요. 다른 사진을 골라 주세요.");
    }
    input.value = "";
  }

  function makeMenuBoard() {
    uploadMenuBoard(photos);
    router.push("/owner/menu-check");
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-[480px] flex-col gap-6 px-4 py-6">
      <header className="flex items-center gap-2 border-b border-outline pb-4">
        <Link href="/" aria-label="첫 화면으로" className={`${secondaryButtonStyle} min-w-12 px-0`}>
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Link>
        <h1 className="text-2xl font-bold">내 메뉴판</h1>
      </header>

      <main className="flex flex-col gap-6">
        <label className={cardStyle}>
          <span className="font-bold">가게 이름</span>
          <input
            value={store.store_name}
            onChange={(event) => updateStore({ store_name: event.target.value })}
            placeholder="가게 이름을 입력해 주세요"
            className={inputStyle}
          />
        </label>

        {hasMenuBoard ? (
          <section className={cardStyle}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold">{store.store_name || "우리 가게"} 메뉴판</h2>
              <span
                className={`${badgeStyle} shrink-0 ${
                  store.is_published
                    ? "bg-confirmed text-on-confirmed"
                    : "bg-unconfirmed text-on-unconfirmed"
                }`}
              >
                {store.is_published ? "게시 중" : "만드는 중"}
              </span>
            </div>
            <p className="text-sm text-on-surface-variant">메뉴 {store.menu_items.length}개</p>
            <div className="flex gap-2 border-t border-outline pt-4">
              <Link href="/owner/menu-check" className={`${secondaryButtonStyle} flex-1`}>
                <Pencil className="size-4" aria-hidden="true" />
                메뉴 수정
              </Link>
              {store.is_published && (
                <Link href={`/menu/${store.store_id}`} className={`${secondaryButtonStyle} flex-1`}>
                  <Eye className="size-4" aria-hidden="true" />
                  손님 화면 보기
                </Link>
              )}
            </div>
          </section>
        ) : (
          <section className={cardStyle}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">메뉴판 사진 올리기</h2>
              <span className="text-sm text-on-surface-variant">
                {photos.length} / {MAX_PHOTOS}장
              </span>
            </div>
            <p className="break-keep text-sm text-on-surface-variant">
              메뉴판이 여러 장이면 한꺼번에 올려 주세요. 읽은 메뉴는 하나로 합쳐요.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {photos.map((photo, index) => (
                <div key={index} className="relative">
                  <Photo url={photo} description={`올릴 메뉴판 사진 ${index + 1}`} />
                  <button
                    type="button"
                    aria-label={`사진 ${index + 1} 빼기`}
                    onClick={() => setPhotos(photos.filter((_, other) => other !== index))}
                    className={`${secondaryButtonStyle} absolute right-2 top-2 min-w-12 px-0`}
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
              {photos.length < MAX_PHOTOS && (
                <label className="flex h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-outline-strong bg-surface-container-low text-sm font-medium focus-within:outline-2 hover:bg-primary-soft">
                  <Camera className="size-6" aria-hidden="true" />
                  사진 추가
                  <input type="file" accept="image/*" multiple onChange={choosePhotos} className="sr-only" />
                </label>
              )}
            </div>
            {message && (
              <p role="alert" className="rounded-xl bg-error px-4 py-3 text-sm text-on-error">
                {message}
              </p>
            )}
            <PrimaryButton disabled={photos.length === 0} onClick={makeMenuBoard}>
              <Sparkles className="size-5" aria-hidden="true" />
              메뉴판 만들기
            </PrimaryButton>
          </section>
        )}
      </main>
    </div>
  );
}
