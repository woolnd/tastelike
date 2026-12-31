// 재료 질문 카드에 그리는 그림이다. 그림이 없는 재료는 그릇을 보여 준다.
import type { ReactNode } from "react";

const PICTURES: Record<string, ReactNode> = {
  돼지고기: (
    <>
      <path d="M14 62c0-26 22-40 46-36 26 4 40 20 36 38-4 20-24 30-46 28S14 82 14 62Z" fill="#f08a7c" />
      <path d="M26 60c2-16 18-24 34-21 18 3 27 13 25 24M34 74c12 6 30 6 42-3" fill="none" stroke="#fff1ea" strokeWidth="8" strokeLinecap="round" />
    </>
  ),
  대두: (
    <>
      <path d="M18 42 56 24l38 18-38 18Z" fill="#fffdf5" />
      <path d="M18 42v32l38 18V60Z" fill="#efe3cb" />
      <path d="M94 42v32L56 92V60Z" fill="#dccbab" />
    </>
  ),
  새우: (
    <>
      <path d="M84 30C50 14 20 34 22 62c2 24 28 34 46 22l-8-14c-10 6-20 0-20-11 0-14 18-20 38-12Z" fill="#ff8f66" />
      <path d="m38 34 10 14M26 52l16 6M28 74l14-8" stroke="#ffd9c4" strokeWidth="5" strokeLinecap="round" />
      <path d="M84 30c10-4 16-12 16-20" fill="none" stroke="#ff8f66" strokeWidth="4" strokeLinecap="round" />
      <circle cx="76" cy="34" r="4" fill="#2a1208" />
    </>
  ),
  생선: (
    <>
      <path d="M12 56c18-26 48-28 70-4l18-16v42L82 62C60 84 30 82 12 56Z" fill="#7d9bb0" />
      <path d="M12 56c20 12 46 14 70 4-22 22-52 22-70-4Z" fill="#dbe7ee" />
      <circle cx="32" cy="52" r="4" fill="#17242d" />
    </>
  ),
  달걀: (
    <>
      <path d="M56 12c20 0 34 30 34 50S76 98 56 98 22 82 22 62s14-50 34-50Z" fill="#f3cfa8" />
      <path d="M44 26c-8 8-12 20-12 30" fill="none" stroke="#fff3e2" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  우유: (
    <>
      <path d="M34 40 44 22h24l10 18v56a6 6 0 0 1-6 6H40a6 6 0 0 1-6-6Z" fill="#fff" stroke="#dbe3ea" strokeWidth="3" />
      <path d="M34 58h44v26H34Z" fill="#6fb1e8" />
      <path d="M44 12h24v10H44Z" fill="#6fb1e8" />
    </>
  ),
  밀: (
    <>
      <path d="M56 104V30" stroke="#c98f3a" strokeWidth="5" strokeLinecap="round" />
      {[34, 52, 70].map((y) => (
        <path key={y} d={`M56 ${y + 18}c-20 0-26-10-26-20 14 0 26 6 26 20Zm0 0c20 0 26-10 26-20-14 0-26 6-26 20Z`} fill="#eebb5c" />
      ))}
      <path d="M56 34c-9-8-9-18 0-26 9 8 9 18 0 26Z" fill="#eebb5c" />
    </>
  ),
  참깨: (
    <>
      {[[34, 36, -30], [68, 28, 20], [52, 58, 0], [84, 62, 40], [28, 74, 25], [66, 86, -20]].map(([x, y, angle]) => (
        <ellipse key={x} cx={x} cy={y} rx="8" ry="13" fill="#e6c48d" transform={`rotate(${angle} ${x} ${y})`} />
      ))}
    </>
  ),
};

const BOWL = (
  <>
    <path d="M14 48h84c0 30-16 48-42 48S14 78 14 48Z" fill="#5b3521" />
    <ellipse cx="56" cy="48" rx="42" ry="14" fill="#ff8650" />
  </>
);

export function IngredientPicture({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 112 112" aria-hidden="true" className="size-28">
      {PICTURES[name] ?? BOWL}
    </svg>
  );
}
