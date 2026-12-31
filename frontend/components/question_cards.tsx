// 재료 질문을 카드 한 장에 하나씩 묻는 칸이다.
// 버튼을 누르거나 카드 밀기 → 다음 카드 → 모두 답하면 답 다시 보기 흐름이다.
"use client";

import { Undo2 } from "lucide-react";
import { type PointerEvent, useRef, useState } from "react";
import { answerIngredientQuestion } from "@/library/menu_store";
import type { IngredientQuestion } from "@/library/types";
import { IngredientPicture } from "./ingredient_picture";
import { secondaryButtonStyle } from "./ui";

const SWIPE_DISTANCE = 90;
const NEXT_CARD_MILLISECONDS = 350; // 카드가 바뀌는 동안 누른 것은 무시한다. 못 본 질문에 답하지 않게 한다

function getCardStyle(distance: number, answer: IngredientQuestion["answer"], dragX: number) {
  if (distance < 0) {
    const side = answer === "yes" ? 1 : -1;
    return {
      transform: `translate3d(${side * 130}%, -6%, 120px) rotateY(${side * 50}deg) rotateZ(${side * 16}deg)`,
      opacity: 0,
    };
  }
  if (distance === 0 && dragX) {
    return {
      transform: `translate3d(${dragX}px, 0, 40px) rotateY(${dragX / 9}deg) rotateZ(${dragX / 26}deg)`,
      transition: "none",
    };
  }
  return {
    transform: `translate3d(0, ${distance * 22}px, ${-distance * 90}px)`,
    opacity: distance > 2 ? 0 : 1,
  };
}

export function QuestionCards({ questions }: { questions: IngredientQuestion[] }) {
  // 새로고침해도 아직 답하지 않은 첫 질문부터 보여 준다
  const [position, setPosition] = useState(() => {
    const firstLeft = questions.findIndex((question) => question.answer === null);
    return firstLeft < 0 ? questions.length : firstLeft;
  });
  const [dragX, setDragX] = useState(0);
  const dragStart = useRef<number | null>(null);
  const lastAnswerTime = useRef(0);

  function answer(value: "yes" | "no", time: number) {
    if (time - lastAnswerTime.current < NEXT_CARD_MILLISECONDS) return;
    lastAnswerTime.current = time;
    answerIngredientQuestion(questions[position].question_id, value);
    setPosition(position + 1);
  }

  function startDrag(event: PointerEvent) {
    dragStart.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function endDrag(event: PointerEvent) {
    if (dragStart.current === null) return;
    const distance = event.clientX - dragStart.current;
    dragStart.current = null;
    setDragX(0);
    if (event.type === "pointerup" && Math.abs(distance) > SWIPE_DISTANCE) {
      answer(distance > 0 ? "yes" : "no", event.timeStamp);
    }
  }

  if (position >= questions.length) {
    return (
      <section className="flex animate-rise flex-col gap-2">
        {questions.map((question) => (
          <button
            key={question.question_id}
            type="button"
            onClick={() =>
              answerIngredientQuestion(
                question.question_id,
                question.answer === "yes" ? "no" : "yes",
              )
            }
            className="flex min-h-14 cursor-pointer items-center justify-between gap-4 rounded-2xl bg-surface-low px-5 py-3 text-left transition active:scale-[0.98]"
          >
            <span>{question.question_text}</span>
            <strong className={question.answer === "yes" ? "shrink-0" : "shrink-0 text-on-surface-variant"}>
              {question.answer === "yes" ? "예" : "아니요"}
            </strong>
          </button>
        ))}
      </section>
    );
  }

  return (
    <section className="flex flex-1 flex-col gap-4">
      <div className="flex min-h-12 items-center justify-between">
        <p role="status" className="font-semibold tabular-nums text-on-surface-variant">
          질문 {position + 1} / {questions.length}
        </p>
        {position > 0 && (
          <button type="button" onClick={() => setPosition(position - 1)} className={secondaryButtonStyle}>
            <Undo2 className="size-4" aria-hidden="true" />
            이전 질문
          </button>
        )}
      </div>

      <div className="relative -mx-5 min-h-80 flex-1 overflow-x-clip perspective-distant">
        {questions.map((question, index) => {
          const distance = index - position;
          return (
            <article
              key={question.question_id}
              inert={distance !== 0}
              onPointerDown={startDrag}
              onPointerMove={(event) =>
                dragStart.current !== null && setDragX(event.clientX - dragStart.current)
              }
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              style={{ zIndex: questions.length - index, ...getCardStyle(distance, question.answer, dragX) }}
              className="absolute inset-x-6 bottom-12 top-0 flex cursor-grab touch-pan-y select-none flex-col items-center justify-center gap-4 rounded-[2rem] bg-surface-low p-6 text-center shadow-[0_26px_40px_-26px_#0007] ring-1 ring-surface-high transition duration-500 ease-out"
            >
              <IngredientPicture name={question.subject} />
              <h2 className="text-2xl font-extrabold leading-snug tracking-tight">
                {question.question_text}
              </h2>
            </article>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {(["no", "yes"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={(event) => answer(value, event.timeStamp)}
            className="min-h-16 cursor-pointer rounded-2xl bg-surface-high text-lg font-bold transition hover:brightness-95 active:scale-[0.96]"
          >
            {value === "yes" ? "예" : "아니요"}
          </button>
        ))}
      </div>
    </section>
  );
}
