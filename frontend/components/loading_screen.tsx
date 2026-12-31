// AI가 일하는 동안 3D 로고가 돌아가는 화면이다.
// 안내 문구 바꿔 보여 주기 → 끝나면 찾은 메뉴를 하나씩 보여 주기 흐름이다.
"use client";

import { useEffect, useState } from "react";
import { Logo3D } from "./logo_3d";
import { badgeStyle } from "./ui";

const MESSAGE_MILLISECONDS = 1400;

type LoadingScreenProps = {
  messages: string[];
  foundNames?: string[]; // 일이 끝나면 넣는다
};

export function LoadingScreen({ messages, foundNames = [] }: LoadingScreenProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const isFinished = foundNames.length > 0;

  useEffect(() => {
    const timer = setInterval(
      () => setMessageIndex((index) => Math.min(index + 1, messages.length - 1)),
      MESSAGE_MILLISECONDS,
    );
    return () => clearInterval(timer);
  }, [messages.length]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col gap-4 px-5 pb-10 pt-14">
      <div role="status">
        <h1 key={isFinished ? "finished" : messageIndex} className="animate-rise text-[27px] font-extrabold leading-snug tracking-tight">
          {isFinished ? `메뉴 ${foundNames.length}개를 찾았어요` : messages[messageIndex]}
        </h1>
        <p className="mt-2 text-on-surface-variant">조금만 기다려 주세요</p>
      </div>
      <Logo3D motion="spin" />
      <ul className="flex min-h-24 flex-wrap content-start justify-center gap-2">
        {foundNames.map((name, index) => (
          <li
            key={index}
            className={`${badgeStyle} animate-rise bg-primary-soft`}
            style={{ animationDelay: `${index * 0.2}s` }}
          >
            {name}
          </li>
        ))}
      </ul>
    </main>
  );
}
