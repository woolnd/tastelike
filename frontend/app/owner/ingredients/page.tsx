// 사장님이 재료 질문에 답하는 화면이다.
// 카드를 한 장씩 보며 답하기 → 답 다시 보기 → 한국어 메뉴판 화면 흐름이다. 채식인지는 묻지 않는다.
"use client";

import { useRouter } from "next/navigation";
import { QuestionCards } from "@/components/question_cards";
import { PageSkeleton } from "@/components/skeleton";
import { StepPage } from "@/components/step_page";
import { PrimaryButton } from "@/components/ui";
import { hasUnansweredQuestion, useMenuStore } from "@/library/menu_store";

export default function IngredientsPage() {
  const store = useMenuStore();
  const router = useRouter();
  if (!store) return <PageSkeleton />;

  const { questions } = store;
  const isBeforeAnalysis =
    !store.is_analyzing && !store.menu_items.some((item) => item.is_confirmed);
  const hasLeft = hasUnansweredQuestion(store);

  let title = "재료를 알려 주세요";
  let description = "알레르기와 고기·해산물만 여쭤봐요.";
  if (questions.length === 0) {
    title = "답할 질문이 없어요";
    description = "다음으로 넘어가 주세요.";
  } else if (!hasLeft) {
    title = "이렇게 답했어요";
    description = "틀린 게 있으면 눌러서 바꿔 주세요.";
  }

  return (
    <StepPage
      title={title}
      description={description}
      step={2}
      backHref="/owner/menu-check"
      blockedReason={isBeforeAnalysis && "메뉴와 가격을 먼저 확인해 주세요."}
      footer={
        !hasLeft && (
          <PrimaryButton onClick={() => router.push("/owner/korean-menu")}>확인했어요</PrimaryButton>
        )
      }
    >
      {/* 메뉴를 추가해 질문이 새로 생기면 첫 카드부터 다시 보여 준다 */}
      {questions.length > 0 && <QuestionCards key={questions[0].question_id} questions={questions} />}
    </StepPage>
  );
}
