# 모바일 타이포그래피 진행 기록

1. 기준 확인. wiki/typography.md의 10단계와 기존 화면을 대조했다. CDN, 확대 제한, 고정 높이와 main.tsx 업데이트 알림의 기본 크기 클래스를 확인했다. 기존 package.json과 잠금 파일 변경은 보존한다.
2. TDS 크기와 줄 높이를 rem으로 변환하고 자간, 긴 본문, 한글 줄바꿈, 버튼 최소 크기, 로컬 글꼴과 확대 설정을 적용했다. 개발 서버의 esbuild 상위 경로 접근 오류로 화면 점검은 빌드 산출물을 사용한다.
3. 화면별 제목, 미리보기, 메타 정보, 긴 본문, 차트와 탭에 토큰을 적용했다. 홈은 기존 일기 본문을 두 줄까지 표시하고 작성 제목의 sr-only는 유지했다. 375px에서 달력 7열의 터치 폭을 확보하도록 여백을 조정했다.
4. 최초 tsc와 웹·토스 빌드 모두 종료 코드 0. 두 빌드에서 jsdelivr 0건, Pretendard 92개(2,957,724바이트). 375px Chrome에서 토스 6개 화면을 확인했다. 150% 글자 확대 시 달력 링크 폭이 40px로 줄어 375px부터 열 최소 폭을 44px로 지정했다.
5. 최종 검증. npx tsc -b, npx vite build --configLoader runner, npx vite build --mode toss --configLoader runner 모두 0. 두 빌드 모두 글꼴 92개, 2,957,724바이트, jsdelivr 0건. src 전체 지정 grep 0건(제외 없음), git diff --check 통과. Browserslist 데이터 갱신 경고가 남았다.
6. 토스 산출물에서 임시 일기와 긴 URL로 홈·작성·목록·상세·통계·설정을 Chrome 375px, 글자 100%와 150%로 재검증했다. 문서 가로 넘침과 44px 미만의 표시된 버튼·링크는 없었다. 달력 링크 폭 44.42/44px, 홈 미리보기 두 줄 45px, 작성·본문 17/27.2px, Pretendard Variable 로드를 확인했다. 웹 모드 화면과 실기기는 미검증이다.

## 변경 파일

- `index.html`
- `src/components/BackButton.tsx`
- `src/components/BottomTabBar.tsx`
- `src/components/DiaryDetail.tsx`
- `src/components/DiaryEditor.tsx`
- `src/components/DiaryViewer.tsx`
- `src/components/EmotionSelector.tsx`
- `src/components/Header.tsx`
- `src/components/LoadingSpinner.tsx`
- `src/components/LoginModal.tsx`
- `src/components/MoodCalendar.tsx`
- `src/components/PWAInstallPrompt.tsx`
- `src/components/StatsChart.tsx`
- `src/index.css`
- `src/main.tsx`
- `src/pages/HomePage.tsx`
- `src/pages/ListPage.tsx`
- `src/pages/LoginPage.tsx`
- `src/pages/SettingsPage.tsx`
- `src/pages/StatsPage.tsx`
- `src/pages/WritePage.tsx`
- `tailwind.config.js`
- `progress-typo.md`
