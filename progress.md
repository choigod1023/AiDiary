# moodjournal 진행 상황 (2026-12-17, AntRun 비서 세션에서 인계)

## 끝난 일 (master에 푸시됨)
- 2ae59da 리뉴얼 병합, 55ec522 토스 모드(기기 저장, /api/ai 무인증 경로, 백업, AI 고지)
- 6a3d46c 한글 타이포그래피(TDS 기준 토큰, Pretendard 번들), d0dfa43 AI 표시 정리
- c0b5927 서버: DB 연결 실패 시 종료하지 않음. 운영 서버 health 200, CORS와 안전 응답 정상

- 무인증 AI 경로 비용 방어와 모델 변경(gpt-6-luna, 제목과 감정 JSON 한 번 호출). 자세한 내용 wiki/apps-in-toss-port.md "AI 비용 방어와 모델"

## 막힌 것 (사용자님 결정 필요)
- OpenAI 결제 비활성(billing_not_active)으로 /api/ai/analyze, feedback이 502
- MongoDB 클러스터 주소가 DNS에 없음: 웹 모드 로그인과 서버 저장 불가(토스 모드는 무관)

## 사용자님이 하실 일
- OpenAI 결제 켜기(선불 5달러, 자동 충전 끔). 가능하면 OpenAI 프로젝트 사용 한도도 설정
- 선택: Upstash Redis 무료 가입 후 Vercel 환경변수 UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN 등록(인스턴스 사이 공유 제한). 선택: AI_DAILY_LIMIT, OPENAI_MODEL

## 다음 할 일
- 결제 후 gpt-6-luna 실호출로 한국어 제목, 이모지, 한마디 품질과 실제 토큰 수 확인(reasoning_effort none이 거부되면 gpt-4o-mini로 자동 대체됨, 로그 확인)
- 결제나 새 키 반영 후 운영 서버에서 analyze, feedback 재시험(시험 스크립트는 Node fetch 사용, Git Bash curl은 한글 인코딩 문제)
- 앱인토스 콘솔 가입, `npm run build:toss` 결과 .ait 업로드, QR 실기기 테스트(파일 저장과 가져오기 확인)
- 웹 모드 다크 모드 확인, 개인정보 처리방침 필요 여부 확인

## 참고
- 위키: wiki/apps-in-toss-port.md, wiki/typography.md
- 상태 카드: C:/Users/user/Documents/wiki/status/moodjournal.md
