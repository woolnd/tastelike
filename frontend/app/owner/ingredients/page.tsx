// 사장님이 재료 질문에 답하는 화면이다.
// 질문 보기 → 예·아니요로 답하기 → 한국어 메뉴판 화면 흐름이다. 채식인지는 묻지 않는다.
"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { StepPage } from "@/components/step_page";
import { cardStyle, ChoiceButton, PrimaryButton } from "@/components/ui";
import { answerIngredientQuestion, useMenuStore } from "@/library/menu_store";

export default function IngredientsPage() {
  const store = useMenuStore();
  const router = useRouter();
  if (!store) return null;

  const leftCount = store.questions.filter((question) => question.answer === null).length;
  const isBeforeAnalysis =
    !store.is_analyzing && !store.menu_items.some((item) => item.is_confirmed);

  return (
    <StepPage
      title="재료 확인"
      step={2}
      backHref="/owner/menu-check"
      blockedReason={isBeforeAnalysis && "메뉴와 가격을 먼저 확인해 주세요."}
      footer={
        <PrimaryButton disabled={leftCount > 0} onClick={() => router.push("/owner/korean-menu")}>
          다음
          <ArrowRight className="size-5" aria-hidden="true" />
        </PrimaryButton>
      }
    >
      <div className="flex items-center justify-between gap-4 rounded-xl border border-outline bg-surface-container-low p-4 text-sm">
        <p className="break-keep">알레르기와 고기·해산물만 여쭤봐요.</p>
        <p role="status" className="shrink-0 font-bold">
          {store.questions.length === 0
            ? "답할 질문이 없어요"
            : leftCount > 0
              ? `남은 질문 ${leftCount}개`
              : "모두 답했어요"}
        </p>
      </div>

      {store.questions.map((question) => (
        <article key={question.question_id} className={cardStyle}>
          <h2 className="break-keep text-lg font-bold">{question.question_text}</h2>
          <div className="grid grid-cols-2 gap-2">
            {(["yes", "no"] as const).map((answer) => (
              <ChoiceButton
                key={answer}
                isSelected={question.answer === answer}
                aria-label={`${question.question_text} ${answer === "yes" ? "예" : "아니요"}`}
                onClick={() => answerIngredientQuestion(question.question_id, answer)}
              >
                {answer === "yes" ? "예" : "아니요"}
              </ChoiceButton>
            ))}
          </div>
        </article>
      ))}
    </StepPage>
  );
}
