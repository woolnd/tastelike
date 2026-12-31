// 내용을 불러오는 동안 자리를 잡아 주는 회색 뼈대다.
import { cardStyle } from "./ui";

function Bone({ className }: { className: string }) {
  return (
    <span
      className={`block animate-shine rounded-lg bg-[linear-gradient(100deg,var(--color-surface-high)_35%,var(--color-surface-low)_50%,var(--color-surface-high)_65%)] bg-[length:300%_100%] ${className}`}
    />
  );
}

export function CardSkeletons({ count = 3 }: { count?: number }) {
  return (
    <div role="status" aria-label="불러오는 중" className="flex flex-col gap-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={cardStyle}>
          <div className="flex items-center gap-4">
            <Bone className="size-14 rounded-2xl" />
            <div className="flex flex-1 flex-col gap-2">
              <Bone className="h-5 w-3/5" />
              <Bone className="h-4 w-2/5" />
            </div>
          </div>
          <Bone className="h-12 w-full rounded-2xl" />
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col gap-6 px-5 pt-20">
      <Bone className="h-8 w-3/5" />
      <CardSkeletons />
    </main>
  );
}
