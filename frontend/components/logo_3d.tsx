// 3D 로고를 보여 주는 칸이다. 3D를 쓸 수 없는 휴대폰에서는 그림 로고를 보여 준다.
"use client";

import { useEffect, useRef, useState } from "react";
import type { LogoMotion } from "@/library/logo_model";
import { BrandIcon } from "./brand_mark";

export function Logo3D({ motion }: { motion: LogoMotion }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [isFailed, setIsFailed] = useState(false);

  useEffect(() => {
    let isGone = false;
    let removeLogo = () => {};
    // 3D 코드는 무거워서 이 칸이 보일 때만 받는다
    import("@/library/logo_model")
      .then(({ showLogo }) => {
        if (!isGone && boxRef.current) removeLogo = showLogo(boxRef.current, motion);
      })
      .catch(() => setIsFailed(true));
    return () => {
      isGone = true;
      removeLogo();
    };
  }, [motion]);

  return (
    <div
      ref={boxRef}
      role="img"
      aria-label="맛풀이 로고"
      className="relative grid min-h-64 flex-1 cursor-grab touch-pan-y place-items-center"
    >
      {isFailed && <BrandIcon size={180} />}
    </div>
  );
}
