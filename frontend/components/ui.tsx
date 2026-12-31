// 여러 화면이 함께 쓰는 버튼, 입력 칸, 카드 모양이다.
import type { ComponentProps } from "react";

export const pageStyle =
  "mx-auto flex min-h-dvh max-w-[480px] flex-col gap-6 px-5 pt-[max(1rem,env(safe-area-inset-top))]";

export const titleStyle = "text-[27px] font-extrabold leading-snug tracking-tight";

// 화면 아래에 붙어 따라오는 버튼 칸
export const bottomBarStyle =
  "sticky bottom-0 z-10 -mx-5 mt-auto flex flex-col gap-2 bg-linear-to-t from-surface from-85% to-transparent px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6";

export const cardStyle = "flex flex-col gap-4 rounded-3xl bg-surface-low p-5";

export const inputStyle =
  "min-h-13 w-full rounded-2xl bg-surface px-4 py-3 text-base font-medium ring-1 ring-surface-high placeholder:font-normal placeholder:text-on-surface-variant";

export const primaryButtonStyle =
  "inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-[17px] font-bold text-on-primary transition hover:bg-primary-hover active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-surface-high disabled:text-on-surface-variant disabled:active:scale-100";

export const secondaryButtonStyle =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-surface-high px-4 text-[15px] font-semibold transition hover:brightness-95 active:scale-[0.97]";

export const iconButtonStyle =
  "-ml-3 inline-flex size-12 cursor-pointer items-center justify-center rounded-full transition hover:bg-surface-low active:scale-90";

export const badgeStyle =
  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold";

export function PrimaryButton(props: ComponentProps<"button">) {
  return <button type="button" className={primaryButtonStyle} {...props} />;
}

// 여러 개 중에서 고르는 버튼
export function ChoiceButton({
  isSelected,
  ...props
}: ComponentProps<"button"> & { isSelected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      className={`inline-flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-2xl px-3.5 font-semibold transition active:scale-[0.96] ${
        isSelected
          ? "bg-primary text-on-primary"
          : "bg-surface ring-1 ring-surface-high hover:bg-surface-high"
      }`}
      {...props}
    />
  );
}

export function Photo({ url, description }: { url: string; description: string }) {
  return (
    // 사장님이 방금 고른 사진은 크기를 미리 알 수 없어 next/image 대신 img를 쓴다
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt={description} className="h-44 w-full rounded-2xl object-cover" />
  );
}
