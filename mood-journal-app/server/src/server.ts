import express, { Request, RequestHandler, Response } from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import { DiaryEntryModel } from "../models/DiaryEntry";
import {
  summarizeTitle,
  convertEmotionToEmoji,
  generateAIFeedback,
} from "../utils/summaryUtils";
import {
  analyzeDiaryEntries,
  saveEmotionAnalysis,
  getLatestEmotionAnalyses,
  getOverallEmotionStats,
} from "../utils/emotionAnalysis";
import swaggerUi from "swagger-ui-express";
import { specs } from "./swagger";
import diaryRoutes from "./routes/diaryRoutes";
import authRoutes from "../src/authRoutes";
import commentRoutes from "./routes/commentRoutes";
import emotionRoutes from "./routes/emotionRoutes";
import aiFeedbackRoutes from "./routes/aiFeedbackRoutes";
import aiPublicRoutes from "./routes/aiPublicRoutes";
import shareRoutes from "./routes/shareRoutes";

// 개발 환경에서만 dotenv를 사용
if (process.env.NODE_ENV !== "production") {
  const dotenv = require("dotenv");
  dotenv.config();
}

// MongoDB 연결 문자열 확인
// DB가 없어도 /api/ai 경로는 동작해야 하므로 종료하지 않는다.
if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI 환경 변수가 설정되지 않았습니다. DB 경로는 실패합니다.");
}

const app = express();

// 프록시 신뢰 (Secure 쿠키 및 req.secure 동작을 위해)
app.set("trust proxy", 1);

// 공통 허용 Origin 구성 (환경변수로 확장 가능)
const defaultAllowedOrigins = [
  "https://ai-diary-eight-drab.vercel.app",
  "https://ai-diary-server.vercel.app",
  "https://choigod1023.p-e.kr",
  "http://choigod1023.p-e.kr",
  "http://choigod1023.p-e.kr:5173",
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:5000",
  // 앱인토스 미니앱 (appName: moodjournal)
  "https://moodjournal.apps.tossmini.com",
  "https://moodjournal.private-apps.tossmini.com",
];
const extraOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const allowedOriginsAll = Array.from(
  new Set([...defaultAllowedOrigins, ...extraOrigins])
);

// Preflight/CORS headers (explicit) prior to cors() for reliability on Vercel/edge
app.use((req, res, next) => {
  const origin = req.headers.origin as string | undefined;

  // 프록시 요청인지 확인 (Vercel 프록시를 통한 요청)
  const isProxyRequest =
    req.headers["x-forwarded-for"] || req.headers["x-vercel-id"];

  if (origin && allowedOriginsAll.includes(origin)) {
    res.header("Access-Control-Allow-Origin", origin);
    res.header("Vary", "Origin");
    res.header("Access-Control-Allow-Credentials", "true");
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, Content-Type, Authorization, X-Requested-With, Accept"
    );
    res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.header("Access-Control-Expose-Headers", "Content-Type, Authorization");
  } else if (isProxyRequest) {
    // 프록시 요청인 경우 CORS 헤더 설정
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Credentials", "true");
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, Content-Type, Authorization, X-Requested-With, Accept"
    );
    res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.header("Access-Control-Expose-Headers", "Content-Type, Authorization");
  }

  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

// CORS 설정
const allowedOrigins = allowedOriginsAll;

const corsOptions = {
  origin: function (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void
  ) {
    // 개발 환경에서는 모든 origin 허용
    if (process.env.NODE_ENV !== "production") {
      callback(null, true);
      return;
    }

    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.log("CORS blocked origin:", origin);
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Origin",
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
  ],
  credentials: true,
  optionsSuccessStatus: 200,
};

// CORS 미들웨어 적용
app.use(cors(corsOptions));
app.use(cookieParser());

// OPTIONS 요청 처리
app.options("*", cors(corsOptions));

app.use(express.json());

// MongoDB 연결
// 연결 실패 시 DB 경로만 즉시 오류를 내고, DB가 필요 없는 경로(/api/ai, /api/health)는 계속 동작한다.
mongoose.set("bufferCommands", false);
if (process.env.MONGODB_URI) {
  mongoose
    .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
    .then(() => console.log("MongoDB connected successfully"))
    .catch((err) => {
      console.error("MongoDB connection error:", err);
    });
}

// Swagger UI 마운트
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs));

// API 라우트들 마운트
app.use("/api/auth", authRoutes);
app.use("/api/diary", diaryRoutes);
app.use("/api/diary", commentRoutes);
app.use("/api/diary", aiFeedbackRoutes);
app.use("/api/emotions", emotionRoutes);
app.use("/api/share", shareRoutes);
app.use("/api/ai", aiPublicRoutes);

// 공개 일기 엔드포인트는 제거되었습니다. 인증된 라우터만 사용합니다.

// 테스트용 헬스체크 엔드포인트 추가
app.get("/api/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    message: "Server is running",
    headers: req.headers,
  });
});

const PORT = process.env.PORT || 5000;
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default app;
