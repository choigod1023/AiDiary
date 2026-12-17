export interface DiaryEntry {
  id: string | number;
  title: string;
  date: string;
  emotion: string;
  entry: string;
  aiTitle?: boolean;
  aiEmotion?: boolean;
  safety?: boolean;
  aiFeedback?: string;
  visibility?: "private" | "shared";
  shareToken?: string;
  userId?: string;
  authorName?: string;
}
