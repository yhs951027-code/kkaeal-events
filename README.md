# 깨알줍줍

깨알뉴스(@kkaeal.news)가 운영하는 **경품·쌀먹 이벤트 모음** 정적 사이트입니다.
지자체·공공기관·브랜드가 받고 있는 이벤트를 마감 임박순으로 정리합니다.

- 공개 주소: **https://kkaeal.xyz/** — 커스텀 도메인 · GitHub Pages(`main` 루트, `CNAME`)
  (기본 주소 `https://yhs951027-code.github.io/kkaeal-events/` 는 `kkaeal.xyz` 로 리다이렉트)
- 인스타그램: https://www.instagram.com/kkaeal.news/
- 쓰레드: https://www.threads.net/@kkaeal.news

## 구성

```
index.html   # 화면 구조 · 이벤트 목록(정적 프리렌더) · 칼럼 미리보기 · 참여 가이드 · 광고주 모집 슬롯
about.html   # 소개 · 이벤트 검수 기준 · 광고·제휴 안내
privacy.html # 개인정보처리방침 (쿠키 · Google AdSense)
contact.html # 광고·제보 문의
styles.css   # 디자인 · 반응형 · 다크 모드
app.js       # 필터 · 검색 · 정렬 · D-day 계산 · 더 보기 · 🌐 글로벌 배지
data.js      # 이벤트 데이터 (window.KKAEAL_DATA)
columns/     # 칼럼·가이드 (/columns/ 목록 + /columns/{slug}/ 상세 34편)
sitemap.xml  # 색인 URL (index · about · contact · privacy · columns 35개: 목록 1 + 상세 34)
CNAME        # 커스텀 도메인 kkaeal.xyz
og.png       # SNS 공유 미리보기 이미지
.nojekyll    # GitHub Pages에서 Jekyll 처리 없이 배포
```

빌드 도구 없이 위 파일만으로 동작하며, `main` 브랜치 루트를 그대로 GitHub Pages로 배포합니다.

## 광고

- `AD SLOT 1`(페이지 하단 대표 자리) · `AD SLOT 2`(페이지 하단 두 번째 자리) — 인스타그램 DM `@kkaeal.news`(https://www.instagram.com/kkaeal.news/)로 문의.
- 애드센스: `index.html`의 `<!-- AdSense Slot: … -->` 자리에 승인 후 광고 단위 코드를 넣으면 됩니다. 넣기 전에는 화면에서 접혀 보이지 않습니다.

## 데이터

`data.js`의 `window.KKAEAL_DATA.events` 배열을 갱신하면 사이트에 바로 반영됩니다.
이벤트 1건의 형식:

```js
{
  id: "ev001",
  org: "과천시",                 // 주최
  title: "…",                    // 이벤트명
  reward: "커피 쿠폰 400명",      // 경품
  deadline: "2026-12-13",        // 마감 (YYYY-MM-DD)
  announce: "12/23 발표",
  type: "quiz",                  // quiz | sns | contest | trial
  login: "yes",                  // no | yes | check
  loginLabel: "네이버 로그인",
  method: "네이버폼",
  minutes: 2,
  url: "https://…",
  added: "2026-12-13",
  scope: "global",               // 글로벌(해외 디지털 경품)만. 국내 건은 없음
  region: "Worldwide (18+)",     // 글로벌: 응모 가능 지역
  caution: "마감 12/22 00:50 KST" // 글로벌: 유의사항(배지 툴팀)
}
```

필터는 `전체 · 오늘 마감 · 로그인 없이 · SNS·댓글 · 퀴즈·설문 · 공모·체험단 · 🌐 글로벌`입니다.
`🌐 글로벌`은 해외 사이트가 이메일로 보내주는 디지털 경품(정품 라이선스 키·기프트카드·게임 코드)만 따로 모은 칩입니다.
국내 목록은 `event_portal/_build/global_events.json`(해외 디지털 경품)과
`event_portal/_build/extra_events.json`(수동 추가 반영)에서 매일 자동으로 합쳐집니다.

개인정보(이름·연락처·이메일·접수번호)는 싣지 않습니다. 각 이벤트의 응모 조건·경품·일정은
주최 기관의 공지가 우선합니다.

© 2026 깨알뉴스
