# 깨알줍줍

깨알뉴스(@kkaeal.news)가 운영하는 **경품·쌀먹 이벤트 모음** 정적 사이트입니다.
지자체·공공기관·브랜드가 받고 있는 이벤트를 마감 임박순으로 정리합니다.

- 공개 주소: https://yhs951027-code.github.io/kkaeal-events/
- 인스타그램: https://www.instagram.com/kkaeal.news/
- 쓰레드: https://www.threads.net/@kkaeal.news

## 구성

```
index.html   # 화면 구조
styles.css   # 디자인 · 반응형 · 다크 모드
app.js       # 필터 · 검색 · 정렬 · D-day 계산 · 더 보기
data.js      # 이벤트 데이터 (window.KKAEAL_DATA)
og.png       # SNS 공유 미리보기 이미지
.nojekyll    # GitHub Pages에서 Jekyll 처리 없이 배포
```

빌드 도구 없이 위 파일만으로 동작하며, `main` 브랜치 루트를 그대로 GitHub Pages로 배포합니다.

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
  added: "2026-12-13"
}
```

개인정보(이름·연락처·이메일·접수번호)는 싣지 않습니다. 각 이벤트의 응모 조건·경품·일정은
주최 기관의 공지가 우선합니다.

© 2026 깨알뉴스
