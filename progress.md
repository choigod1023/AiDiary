# moodjournal 진행 상황 (2026-12-17, AntRun 비서 세션에서 인계)

## 끝난 일 (master에 푸시됨)
- 2ae59da 리뉴얼 병합, 55ec522 토스 모드(기기 저장, /api/ai 무인증 경로, 백업, AI 고지)
- 6a3d46c 한글 타이포그래피(TDS 기준 토큰, Pretendard 번들), d0dfa43 AI 표시 정리
- c0b5927 서버: DB 연결 실패 시 종료하지 않음. 운영 서버 health 200, CORS와 안전 응답 정상

- 무인증 AI 경로 비용 방어와 모델 변경(gpt-6-luna, 제목과 감정 JSON 한 번 호출). 자세한 내용 wiki/apps-in-toss-port.md "AI 비용 방어와 모델"
- 2026-12-18 AI 응답 품질 수정(60eb388): 제목 사실성, 이모지 1개, 해요체. 운영 8편 시험 통과
- 2026-12-18 업로드 전 보완: 국외 이전 동의 7항목, 19세 안내 카드, wiki/toss-listing/(아이콘, 스크린샷 4장, 문안, 처리방침 초안), .ait 재생성
- 2026-12-18 처리방침 /privacy와 설정 링크(보호책임자 정보는 Vercel 환경변수로 관리)
- 2026-12-18 검토 요청(20261218-2). 마케팅 자료 초안 wiki/marketing/(tools.md, copy.md, images/ 5장, launch-plan.md). 출시하면 launch-plan.md 순서대로 진행

## 막힌 것 (사용자님 결정 필요)
- MongoDB 클러스터 주소가 DNS에 없음: 웹 모드 로그인과 서버 저장 불가(토스 모드는 무관)

## 사용자님이 하실 일
- 앱인토스 콘솔 가입, wiki/toss-listing/listing.md 문안과 이미지 입력, 고객문의 이메일 입력, 카테고리 선택
- 처리방침 초안의 운영자 이름, 이메일, 시행일 채우고 게시 방법 선택(GitHub Pages, Notion, 클라이언트 웹)
- 선택: Upstash Redis 무료 가입 후 Vercel 환경변수 UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN 등록(인스턴스 사이 공유 제한). 선택: AI_DAILY_LIMIT, OPENAI_MODEL

## 다음 할 일
- OpenAI 사용량 화면에서 실제 편당 토큰과 비용 확인(추정치 약 0.00025달러와 비교)
- 결제나 새 키 반영 후 운영 서버에서 analyze, feedback 재시험(시험 스크립트는 Node fetch 사용, Git Bash curl은 한글 인코딩 문제)
- 앱인토스 콘솔 가입, `npm run build:toss` 결과 .ait 업로드, QR 실기기 테스트(파일 저장과 가져오기 확인)
- 웹 모드 다크 모드 확인, 개인정보 처리방침 필요 여부 확인

## 참고
- 위키: wiki/apps-in-toss-port.md, wiki/typography.md
- 상태 카드: C:/Users/user/Documents/wiki/status/moodjournal.md
