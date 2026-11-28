import { continueRender, delayRender, staticFile } from "remotion";
import { FONT_FAMILY } from "./theme";

// 폰트가 다 로드되기 전에 프레임을 찍으면 대체 글꼴로 렌더돼 결과가 흔들린다.
// delayRender로 로드가 끝날 때까지 렌더를 막는다.
const FACES = [
  { file: "fonts/Pretendard-Bold.woff2", weight: "700" },
  { file: "fonts/Pretendard-ExtraBold.woff2", weight: "800" },
];

let loaded = false;

export const loadFonts = () => {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  const handle = delayRender("Loading Pretendard");
  Promise.all(
    FACES.map(async ({ file, weight }) => {
      const face = new FontFace(FONT_FAMILY, `url(${staticFile(file)}) format("woff2")`, { weight });
      await face.load();
      (document.fonts as unknown as { add: (f: FontFace) => void }).add(face);
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
};
