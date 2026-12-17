import ky from "ky";
import { IS_TOSS } from "../config/target";
import type { DiaryEntry } from "../types/diary";
import { api, API_BASE_URL, diaryApi } from "./api";
import { parseDiaryDate } from "./date";

const entriesKey = "mj_entries_v1";
export const consentKey = "mj_ai_consent_v1";
export const canUseAI = () => !IS_TOSS || localStorage.getItem(consentKey) === "true";

function parseEntries(json: string): DiaryEntry[] {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data)) throw new Error("잘못된 백업 파일이에요.");
  return data.map(item => {
    const validId = typeof item?.id === "string"
      ? /^[a-zA-Z0-9_-]+$/.test(item.id) && item.id !== "new"
      : Number.isSafeInteger(item?.id);
    if (!validId ||
        typeof item.title !== "string" || typeof item.entry !== "string" ||
        typeof item.emotion !== "string" || typeof item.date !== "string" || !parseDiaryDate(item.date) ||
        (item.aiFeedback !== undefined && typeof item.aiFeedback !== "string")) {
      throw new Error("일기 형식을 확인해 주세요.");
    }
    const { title, date, entry, emotion, aiFeedback } = item;
    return {
      id: item.id, title, date, entry, emotion, aiFeedback,
      userId: "local", authorName: "나", visibility: "private",
      aiTitle: item.aiTitle === true, aiEmotion: item.aiEmotion === true, safety: item.safety === true,
    };
  });
}

const read = () => parseEntries(localStorage.getItem(entriesKey) ?? "[]");
const write = (entries: DiaryEntry[]) => localStorage.setItem(entriesKey, JSON.stringify(entries));

export function mergeBackup(json: string) {
  const existing = read();
  const merged = new Map(existing.map(item => [String(item.id), item]));
  for (const item of parseEntries(json)) {
    if (!merged.has(String(item.id))) merged.set(String(item.id), item);
  }
  write([...merged.values()].sort((a, b) => parseDiaryDate(b.date)!.getTime() - parseDiaryDate(a.date)!.getTime()));
  return { added: merged.size - existing.length, total: merged.size };
}

export function clearEntries() {
  localStorage.removeItem(entriesKey);
}

function findEntry(entries: DiaryEntry[], id: string) {
  const item = entries.find(row => String(row.id) === id);
  if (!item) throw new Error("일기를 찾을 수 없어요.");
  return item;
}

const publicAI = ky.create({
  prefixUrl: API_BASE_URL, credentials: "omit", retry: 0, timeout: 30000,
});

type Draft = Parameters<typeof diaryApi.create>[0];
type Feedback = { feedback: string; safety?: boolean };

async function analyze({ entry, title, useAITitle = false }: Draft) {
  const fallback = title?.trim() || Array.from(entry.trim()).slice(0, 20).join("");
  if (canUseAI()) {
    try {
      const result = await publicAI.post("api/ai/analyze", {
        json: { entry, useAITitle },
      }).json<{ title?: string; emotion: string }>();
      const generated = useAITitle && result.title?.trim();
      if (result.emotion.trim()) {
        return { title: generated || fallback, emotion: result.emotion, aiTitle: !!generated, aiEmotion: true };
      }
    } catch {
      // 분석이 실패해도 작성한 일기는 기기에 저장해요.
    }
  }
  return { title: fallback, emotion: "😐", aiTitle: false, aiEmotion: false };
}

type DiaryRepo = Pick<typeof diaryApi, "getList" | "getById" | "create" | "update" | "getEmotionStats"> & {
  remove: typeof diaryApi.delete;
  requestFeedback: (id: string, data: { entry: string; emotion: string }) => Promise<Feedback>;
};

const localRepo: DiaryRepo = {
  getList: async () => read(),
  getById: async id => findEntry(read(), id),
  async create(draft) {
    if (localStorage.getItem(consentKey) === null) localStorage.setItem(consentKey, "false");
    const analysis = await analyze(draft);
    const id = Date.now();
    const date = new Date(id).toLocaleString("ko-KR", {
      timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hour12: false,
    });
    const entry: DiaryEntry = {
      id, date, ...analysis, entry: draft.entry, visibility: "private", userId: "local", authorName: "나",
    };
    write([entry, ...read()]);
    return { message: "일기를 저장했어요.", entry };
  },
  async update(id, draft) {
    const previous = findEntry(read(), id);
    const changed = previous.entry !== draft.entry;
    const analysis = changed || draft.useAITitle ? await analyze(draft) : null;
    const entries = read();
    const item = findEntry(entries, id);
    if (changed) {
      delete item.aiFeedback;
      delete item.safety;
    }
    const title = analysis?.title ?? (draft.title?.trim() || Array.from(draft.entry.trim()).slice(0, 20).join(""));
    const aiTitle = analysis?.aiTitle || (item.aiTitle && title === item.title);
    Object.assign(item, analysis, { entry: draft.entry, title, aiTitle });
    write(entries);
    return {};
  },
  async remove(id) {
    write(read().filter(item => String(item.id) !== id));
  },
  async requestFeedback(id, { entry, emotion }) {
    if (!canUseAI()) throw new Error("AI 사용 동의가 필요해요.");
    const result = await publicAI.post("api/ai/feedback", { json: { entry, emotion } }).json<Feedback>();
    const entries = read();
    const item = findEntry(entries, id);
    if (item.entry !== entry || !result.feedback.trim()) throw new Error("한마디를 저장하지 못했어요.");
    item.aiFeedback = result.feedback;
    item.safety = result.safety === true;
    write(entries);
    return result;
  },
  async getEmotionStats() {
    const entries = read();
    const analyzed = entries.filter(item => item.aiEmotion);
    const counts = new Map<string, number>();
    const emotionTrends = analyzed.map(({ date, emotion }) => {
      counts.set(emotion, (counts.get(emotion) ?? 0) + 1);
      return { date, emotions: { [emotion]: 100 } };
    });
    const averageEmotions = Object.fromEntries(
      [...counts].map(([key, count]) => [key, count * 100 / analyzed.length])
    );
    return { totalEntries: entries.length, averageEmotions, emotionTrends };
  },
};

// getList는 첫 페이지의 일기만 반환하고 전체 편수는 생략해요.
const pageSize = 10;
async function getHistory(signal: AbortSignal) {
  const older: DiaryEntry[] = [];
  for (let page = 2; ; page++) {
    const result = await api.get("api/diary", {
      searchParams: { page, limit: pageSize }, signal,
    }).json<{
      entries: (DiaryEntry & { entryId?: number })[];
      total: number;
      totalPages: number;
    }>();
    for (const entry of result.entries) {
      older.push({ ...entry, id: entry.entryId ?? entry.id });
    }
    if (page >= result.totalPages || !result.entries.length) {
      return { older, total: result.total };
    }
  }
}

const webRepo: DiaryRepo = { ...diaryApi, remove: diaryApi.delete };

export const diaryRepo = {
  ...(IS_TOSS ? localRepo : webRepo),
  pageSize,
  getHistory,
  getComments: diaryApi.getComments,
  addComment: diaryApi.addComment,
};
