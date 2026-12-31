// 여러 화면이 함께 쓰는 버튼, 입력 칸, 카드 모양이다.
import type { ComponentProps } from "react";

export const cardStyle =
  "flex flex-col gap-4 rounded-2xl border border-outline bg-surface-container p-4";

export const inputStyle =
  "min-h-12 w-full rounded-xl border border-outline-strong bg-surface-container px-4 py-2 placeholder:text-on-surface-variant";

export const primaryButtonStyle =
  "inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-6 py-2 font-bold text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-surface-container-low disabled:text-on-surface-variant";

export const secondaryButtonStyle =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-outline-strong bg-surface-container px-4 py-2 text-sm font-medium transition-colors hover:bg-surface-container-low";

export const badgeStyle =
  "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium";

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
      className={`inline-flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 transition-colors ${
        isSelected
          ? "border-primary-border bg-primary font-bold text-on-primary"
          : "border-outline-strong bg-surface-container hover:bg-surface-container-low"
      }`}
      {...props}
    />
  );
}

export function Photo({ url, description }: { url: string; description: string }) {
  return (
    // 사장님이 방금 고른 사진은 크기를 미리 알 수 없어 next/image 대신 img를 쓴다
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={description}
      className="h-40 w-full rounded-xl border border-outline object-cover"
    />
  );
}
