import { Config } from "@remotion/cli/config";

// 3D(WebGL)를 GPU 없는 환경에서도 같은 결과로 렌더하기 위해 소프트웨어 GL(SwiftShader)을 쓴다.
Config.setChromiumOpenGlRenderer("swangle");
Config.setVideoImageFormat("png");
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");
Config.setOverwriteOutput(true);

// 브라우저: REMOTION_BROWSER_EXECUTABLE 환경변수가 있으면 그 경로를 쓴다.
// 없으면 Remotion이 Chrome Headless Shell을 자동으로 내려받는다(일반 PC는 이쪽).
if (process.env.REMOTION_BROWSER_EXECUTABLE) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER_EXECUTABLE);
}
