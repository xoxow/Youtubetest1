// episodes/ 폴더의 JSON을 모두 자동 등록 (새 에피소드 = JSON 파일 추가만)
import type { Episode } from "../core/episode";

const ctx = (require as unknown as { context: (dir: string, deep: boolean, re: RegExp) => { keys(): string[]; (k: string): unknown } }).context(".", false, /\.json$/);

const byId = new Map<string, Episode>();
for (const k of ctx.keys().sort()) {
  const ep = ctx(k) as Episode;
  byId.set(ep.id, ep);
}
export const EPISODES: Episode[] = [...byId.values()];
