// 맛풀이 로고다.
export function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={30} height={30} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path
          d="M16 4C9.1 4 3.5 8.9 3.5 15C3.5 18 4.9 20.8 7.1 22.8L5.8 27.3C5.6 27.9 6.2 28.5 6.8 28.2L11.6 26.3C13 26.8 14.5 27 16 27C22.9 27 28.5 22.1 28.5 15.5C28.5 8.9 22.9 4 16 4Z"
          fill="#43302B"
        />
        <ellipse cx="11.6" cy="11.8" rx="2.6" ry="3.3" fill="#FFFBF5" />
        <rect x="10.75" y="14.5" width="1.7" height="7.7" rx="0.85" fill="#FFFBF5" />
        <rect x="17.3" y="8.6" width="1.6" height="13.6" rx="0.8" fill="#FFFBF5" />
        <rect x="20.3" y="8.6" width="1.6" height="13.6" rx="0.8" fill="#FFFBF5" />
      </svg>
      <span className="text-[22px] font-bold leading-none tracking-tight">맛풀이</span>
    </span>
  );
}
