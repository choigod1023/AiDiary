# 무드저널 개인정보 처리방침 (2026-12-18)

게시본 원문은 `mood-journal-app/server/src/privacyPage.ts`이고, 운영 서버 `https://ai-diary-server.vercel.app/privacy`로 보여요. 이 파일에는 점검 결과와 근거만 둬요. 시행일 2026-12-18.

## 보호책임자 정보
- 이름과 이메일은 Vercel 환경변수(PRIVACY_OWNER_NAME, PRIVACY_CONTACT_EMAIL, ai-diary-server의 production과 preview)로 관리해요. 공개 저장소에는 쓰지 않아요. 값이 없으면 "운영자 정보 준비 중"으로 보이고, HTML에 넣을 때 이스케이프해요.

## 필수 항목 점검 (개인정보 보호법 제30조, 개인정보보호위원회 처리방침 작성지침 기준)
| 항목 | 게시본 위치 | 이번에 보완한 점 |
|---|---|---|
| 처리 목적 | 1 | 목적 변경 시 재동의, 요청 횟수 제한 목적 추가 |
| 처리 항목과 수집 방법 | 2 | 앱이 보내는 정보와 자동 생성 정보(IP) 구분, 받지 않는 정보 명시 |
| 보유 기간 | 3 | Vercel 접속 기록은 Vercel 정책을 따른다는 점 추가 |
| 파기 절차와 방법 | 4 | 새로 추가(자동 삭제, 복구 불가 삭제, 종이 문서 없음, 기기 삭제 방법) |
| 제3자 제공 | 5 | 새로 추가(제공하지 않음) |
| 처리 위탁 | 6 | 새로 추가(Vercel: 서버 운영, OpenAI: AI 생성) |
| 국외 이전 | 7 | 앱 동의 화면 7항목과 같은 내용으로 맞춤. 거부 방법(AI 없이 쓸게요, 설정에서 철회) 추가 |
| 정보주체 권리와 행사 방법 | 8 | 새로 추가(기기에서 직접 열람, 정정, 삭제, 백업, 동의 철회) |
| 만 19세 이상, 만 14세 미만 미수집 | 9 | 새로 추가 |
| 자동 수집 장치 | 10 | 새로 추가(쿠키 미사용, 로컬 저장소 3가지와 삭제 방법) |
| 안전성 확보 조치 | 11 | 인증키 서버 환경변수 보관 추가 |
| 보호책임자 | 12 | Vercel 환경변수로 관리 |
| 권익침해 구제 | 13 | 새로 추가(1833-6972, 118, 1301, 182) |
| 변경 고지 | 14 | 새로 추가(7일 전, 중요 변경 30일 전) |
| 시행일 | 15 | 2026-12-18 |

- 이전받는 자의 연락처는 이메일 대신 각 사 개인정보 처리방침 URL로 표기해요(OpenAI 한국 부속서, Vercel Privacy Notice). 처리방침과 앱 동의 화면이 같아요. 공개 저장소의 푸시 가드가 이메일을 막아서 2026-12-18에 바꿨어요.
- 앱 동의 화면(client/src/components/AIConsent.tsx)도 같은 날 맞춤: 이용 목적에 요청 횟수 제한, IP는 Vercel에만, "거부 방법과 불이익" 항목에 설정에서 철회 가능.
- Upstash 공유 제한을 켜면 Upstash(이전받는 자, 국가)를 6번, 7번과 동의 화면에 추가해야 해요.
- 권익침해 구제 기관의 전화번호는 비서 세션 지시문 기준이고, 누리집 주소는 일반적으로 알려진 주소를 썼어요(이번에 다시 조회하지 않음).
- 법률 검토를 받은 문서가 아니에요.

## 근거 (게시본에는 넣지 않아도 돼요)
- OpenAI API 데이터 보관 최대 30일, 학습 미사용: https://developers.openai.com/api/docs/guides/your-data , https://openai.com/enterprise-privacy/
- OpenAI 한국 개인정보처리자 표기(OpenAI OpCo, L.L.C., 미국 서버): https://openai.com/ko-KR/policies/kr-privacy-policy-addendum
- Vercel 개인정보 처리방침(문의 방법 포함): https://vercel.com/legal/privacy-notice (회사 주소는 요약본에서만 확인돼 표에서 뺐어요)
- Vercel 함수 기본 지역 iad1(미국 워싱턴 D.C.): https://vercel.com/docs/functions/configuring-functions/region . 이 프로젝트의 실제 지역 설정은 확인하지 않았어요.
- IP 집계: server/src/routes/aiPublicRoutes.ts (시간 키, 하루 키, 메모리 또는 Upstash, 만료 시 삭제)
- 2026-12-18 조회. 법률 검토를 받은 문서가 아니에요.

