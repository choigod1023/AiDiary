# 한글 타이포그래피 기준 (2026-12-17)

근거
- TDS Mobile Typography: https://tossmini-docs.toss.im/tds-mobile/foundation/typography/ (web-fetch로 원문 확인, 표 값 일치)
- Gemini(gemini-4-hydrogen-high) 조사 초안: 세션 임시 폴더 gemini_typo.json. KRDS, WCAG 2.2, MDN, Pretendard 저장소 인용. 숫자 중 TDS 값만 원문 대조함.

## 글자 크기 단계 (TDS 기준, rem으로 적용)
| 토큰 | TDS | 크기/줄 높이 px | 쓰는 곳 |
|---|---|---|---|
| display | Typography 1 | 30/40 | 연속 기록 숫자, 통계 큰 숫자 |
| title-1 | Typography 2 | 26/35 | 홈 인사 제목 |
| title-2 | Typography 3 | 22/31 | 화면 제목 |
| title-3 | Typography 4 | 20/29 | 카드, 섹션 제목 |
| body-1 | Typography 5 | 17/25.5 | 일기 본문 읽기, 에디터 (긴 글은 줄 높이 1.6) |
| body-2 | sub 10 | 16/24 | 목록 제목, 버튼 |
| body-3 | Typography 6 | 15/22.5 | 미리보기, 설명 |
| caption-1 | sub 11 | 14/21 | 날짜, 칩 |
| caption-2 | Typography 7 | 13/19.5 | 보조 메타 |
| caption-3 | sub 12 | 12/18 | 달력 요일 (하한, 핵심 정보 금지) |

- 자간: TDS 문서에는 규정 없음. 실무 관례로 제목 -0.02em, 본문 -0.01em, 13px 이하 0.
- TDS는 값 하드코딩 대신 토큰 사용, 사용자 "더 큰 텍스트" 설정이 웹 본문에도 적용되어야 한다고 명시. 그래서 px 대신 rem, 고정 높이 대신 min-height.

## 줄바꿈
- 한글 본문, 제목, 버튼: word-break keep-all + overflow-wrap anywhere(긴 URL, 영문 대비). break-all 금지.
- 제목: text-wrap balance. 본문: text-wrap pretty(지원 브라우저만, 점진 적용).

## 글꼴
- Toss Product Sans는 외부 배포 불가. Pretendard Variable 동적 서브셋을 번들에 포함(외부 CDN 의존 제거), font-display swap, 시스템 글꼴 대체 목록 유지.
- 숫자(날짜, 통계, 글자 수)는 tabular-nums.

## 접근성
- 본문 대비 4.5:1 이상, 입력창 16px 이상(iOS 자동 확대 방지), viewport에 user-scalable=no 금지.
