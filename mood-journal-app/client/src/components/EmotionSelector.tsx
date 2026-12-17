import type { ReactNode } from "react";

const moods = [
  { keys: ["happy", "joy", "행복", "기쁨"], faces: "😊😄😁😀🥰😍🙂😆🥳😂", color: "bg-mood-happy" },
  { keys: ["sad", "슬픔"], faces: "😢😭😞😔🥲☹", color: "bg-mood-sad" },
  { keys: ["angry", "분노"], faces: "😠😡🤬😤", color: "bg-mood-angry" },
  { keys: ["anxious", "fear", "불안"], faces: "😨😰😟😥😱", color: "bg-mood-anxious" },
  { keys: ["calm", "평온"], faces: "😌☺🌿", color: "bg-mood-calm" },
  { keys: ["surprised", "놀람"], faces: "😮😲", color: "bg-mood-happy" },
  { keys: ["disgust"], faces: "🤢", color: "bg-mood-angry" },
  { keys: ["neutral", "보통"], faces: "😐", color: "bg-mood-neutral" },
];

// 저장된 감정은 이모지 또는 감정 이름으로 들어와요.
export default function EmotionSelector({
  emotion, children,
}: { emotion: string; children?: ReactNode }) {
  const value = emotion?.trim().toLowerCase() || "";
  const face = Array.from(value)[0];
  const mood = moods.find(({ keys, faces }) =>
    keys.includes(value) || (face && faces.includes(face))
  );
  const emoji = /\p{Extended_Pictographic}/u.test(value)
    ? value
    : mood ? Array.from(mood.faces)[0] : "📝";

  return (
    <span className={`relative isolate flex items-center justify-center overflow-hidden ${children ? "gap-3 rounded-2xl p-3" : "aspect-square w-full max-w-10 rounded-full"}`}>
      <span aria-hidden="true" className={`absolute inset-0 -z-10 opacity-60 ${mood?.color ?? "bg-mood-neutral"}`} />
      <span className={children ? "text-display" : "text-title-3"}>{emoji}</span>
      {children}
    </span>
  );
}
