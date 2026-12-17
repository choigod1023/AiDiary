# 앱인토스 출시 요건 (2026-12-17 조사)

근거: developers-apps-in-toss.toss.im 의 FAQ, 비게임 체크리스트(/checklist/app-nongame), 인증 안내(/guide/authentication/intro.md), 사업자 등록(/guide/operation/register-business.md), SDK 3.x 문서, toss.im 블로그 2026-08-27·09-10 공지. 비서 세션이 web-fetch로 조회.

## MoodJournal에 직접 걸리는 것
- 로그인: 미니앱 안에서는 토스 로그인만 허용. Google OAuth는 제거해야 함.
- 토스 로그인은 사업자 등록 필수(개인사업자 가능, 면세사업자 불가, 업종 일치). 로그인 없이 출시는 개인도 가능.
- 다크 모드 미지원, 라이트 모드만.
- 자체 뒤로가기 버튼과 토스 내비게이션 바 중복 금지, 첫 화면 뒤로가기는 종료, 자체 로고 바 불가.
- 앱 설치 유도 금지: PWA 설치 안내 제거 권장(명시 조항은 못 찾음, 해석).
- 진입 직후 바텀시트(로그인, 알림 동의 포함) 금지.
- AI 생성 결과에 AI 표시, 첫 사용 시 AI 사용 고지. 감정에 응답하는 상담형이면 위험 키워드 필터와 자살·자해 안전 응답 필요. 민감 주제는 검수 최대 1주.
- OpenAI, 해외 리전 DB에 개인정보 저장 시 국외 이전 동의문 필수.
- 만 19세 이상 이용. 문구는 해요체.

## 기술
- `@apps-in-toss/web-framework` 3.x, `apps-in-toss.config.ts`, `vite build && ait build`, `.ait` 번들(압축 해제 100MB 이하) 콘솔 업로드, 토스앱 QR 테스트 후 출시 요청.
- HTTPS만, 서드파티 쿠키 차단(토큰 인증), CSR/SSG만, eval 금지, 자사 도메인 iframe 임베드 금지.
- 서버 CORS Origin: `https://<appName>.apps.tossmini.com`, `https://<appName>.private-apps.tossmini.com` (3.0.x는 `*.web.tossmini.com`, `*.private-web.tossmini.com`).
- 로컬 저장소는 앱 삭제 시 지워짐.
- 공유 링크는 `intoss://` 스킴.

## 검수
- 3~5영업일(블로그는 2~3일). 반려 사유는 콘솔에서 확인 후 재검수.
- 2026-09-30부터 비게임 전체 점검, 지적 후 14일 안에 수정.

## 등록 규격 (2026-12-18 확인, 근거 wiki/toss-listing/listing.md)
- 앱 로고 600 × 600px PNG, 불투명 배경, 둥근 모서리 금지, 사람 얼굴과 토스 리소스 금지. 스크린샷은 선택, 내면 세로형 636 × 1048px 3장 이상 또는 가로형 1504 × 741px 1장 이상. 부제는 짧게, 느낌표 금지. 검색 키워드 입력란 있음. 앱 등록 검토 3~7영업일.
- 처리방침 URL 제출 의무 문장은 문서에서 못 찾음(콘솔 항목은 있음).

## 확인 못 함
외부 API 도메인 허용 목록, 스플래시 규정, 공유·댓글 UGC 모니터링 규정, 개인정보 처리방침 URL 요구, 로그인 없이 anonKey만으로 쓰는 구조 허용 여부.
