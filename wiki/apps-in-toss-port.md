# 앱인토스 이식 (2026-12-17)

근거: 커밋 55ec522(토스 모드), 6a3d46c(타이포그래피). 요건은 apps-in-toss-requirements.md.

## 구조
- `VITE_APP_TARGET=toss`(client/.env.toss)일 때 토스 모드. `npm run build:toss` = tsc, vite build --mode toss, ait build.
- 저장: client/src/utils/diaryRepo.ts. 토스 모드는 localStorage `mj_entries_v1`, 웹 모드는 기존 서버 API.
- 인증: 토스 모드는 로컬 사용자로 고정, Google OAuth와 로그인 화면 제외(dist에 accounts.google.com 0건 확인).
- AI: 서버 server/src/routes/aiPublicRoutes.ts의 POST /api/ai/analyze, /api/ai/feedback. 본문 저장 안 함, IP당 시간당 30회(인스턴스 메모리 기준), 5000자 제한, 자살·자해 표현이면 109 안내 고정 응답(safety true).
- CORS: server.ts 기본 허용에 https://moodjournal.apps.tossmini.com, .private-apps.tossmini.com 추가.
- AI 동의: localStorage `mj_ai_consent_v1`, 첫 저장 전 화면 안 카드. 거절하면 AI 없이 저장.
- 설정 화면(/settings): 백업 내보내기, 가져오기(id 기준 병합), 전체 삭제.
- apps-in-toss.config.ts: appName moodjournal, 라이트, 권한 없음.

## 확인한 것과 못 한 것
- 웹, 토스 빌드와 서버 tsc 통과. ait build로 .ait 약 180KB 생성(Codex 보고).
- 미검증: 서버 배포 후 실호출, 토스 앱 실기기, 파일 저장과 가져오기의 토스 웹뷰 동작.
- 레이트 제한은 서버리스 인스턴스마다 따로 세므로 강한 제한이 아님. 남용이 보이면 외부 저장소 기반 제한 필요.

## 운영 서버 점검 (2026-12-17)
- Vercel 프로젝트 ai-diary-server는 master 푸시마다 자동 배포됨.
- MongoDB 클러스터 주소 cluster0.wmqbdgw.mongodb.net이 DNS에 없음(8.8.8.8 조회 Non-existent domain). 연결 실패 시 서버가 종료해 모든 요청이 500이었음. c0b5927에서 종료하지 않게 고침. 웹 모드(로그인, 서버 저장)는 DB가 복구될 때까지 동작 불가.
- 배포 후 확인: /api/health 200, 토스 주소 CORS 사전 요청 200(허용 헤더 정상), 위험 표현 안전 응답 200, /api/diary 401.
- OpenAI 호출은 429 billing_not_active(계정 결제 비활성)로 실패. analyze, feedback은 502. 결제를 다시 켜거나 새 키를 넣어야 AI 기능이 동작함. 토스 모드는 실패 시 본문 앞 20자 제목과 😐로 저장됨.
