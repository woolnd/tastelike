// 휴대폰 홈 화면에 추가했을 때 앱처럼 열리게 하는 설정이다.
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "맛풀이",
    short_name: "맛풀이",
    description: "처음 보는 한식을, 아는 맛으로 풀어 주는 메뉴판",
    lang: "ko",
    start_url: "/owner",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [{ src: "/images/app_icon.png", sizes: "512x512", type: "image/png" }],
  };
}
