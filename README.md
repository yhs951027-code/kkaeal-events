# 깨알줍줍 — 이벤트 큐레이션 사이트 (프로토타입)

깨알뉴스(@kkaeal.news)가 운영하는 **경품·쌀먹 이벤트 모음** 정적 웹사이트입니다.
한푼줍줍(hanpun.xyz)의 간결함 + 프리티켓(freeticket.co.kr)의 카드 목록을 합친 형태로,
**빌드 도구 없이 HTML/CSS/JS 세 파일만으로** 동작합니다.

## 파일 구성

```
event_portal/
├── index.html   # 화면 구조 (헤더 · 히어로 · 필터 · 목록(정적 프리렌더) · 칼럼 미리보기 · 참여 가이드 · 안내 · 광고주 모집 슬롯 · 푸터)
├── about.html   # 소개 · 이벤트 검수 기준 · 광고·제휴 안내
├── privacy.html # 개인정보처리방침 (쿠키 · Google AdSense 안내)
├── contact.html # 광고·제보 문의 안내
├── styles.css   # 디자인 토큰, 반응형(모바일/태블릿/데스크탑), 다크 모드, 콘텐츠 페이지
├── app.js       # 필터 · 검색 · 정렬 · D-day 계산 · 더 보기 · 공지 바 닫기
├── data.js      # 이벤트 데이터 (window.KKAEAL_DATA)
├── og.png       # SNS 공유 미리보기 이미지 (1200×630)
├── robots.txt   # 검색엔진 수집 허용 + sitemap 선언
├── sitemap.xml  # 색인 대상 URL (index · about · contact · privacy · columns 20개)
├── columns/     # 칼럼·가이드 (index.html = 목록, {slug}/index.html = 19편 상세, build_columns.py가 생성)
├── CNAME        # 커스텀 도메인 kkaeal.xyz (GitHub Pages가 읽어 도메인 연결)
├── .nojekyll    # GitHub Pages에서 Jekyll 처리 없이 그대로 배포
└── _build/      # 데이터 생성·검증 스크립트 (배포 시 제외 가능)
    ├── build_data.py    # 대시보드/응모로그/글로벌 목록 → data.js + index.html #grid 정적 프리렌더(상위 12건)
    ├── global_events.json # 글로벌(해외 디지털 경품) 9건 — 매 빌드마다 자동 합쳐짐
    ├── extra_events.json # 수동 추가 반영 이벤트(마루 이관 등) — 매 빌드마다 자동 합쳐짐
    ├── build_columns.py # 칼럼 배치 누적 병합 → columns/ 19편 + sitemap + 홈 카드
    ├── columns_data.json # 칼럼 누적 병합본(빌드 기준)
    ├── columns_batches/  # 마루가 보낸 원본 배치 보관
    ├── shots.py          # 데스크탑·모바일 스크린샷
    ├── qa.py             # 기능 자동 점검
    ├── qa_visitors.py    # 오늘 방문 횟수 배지 점검(증가·중복 방지·실패 시 숨김)
    ├── qa_columns.py     # 칼럼 전 편 링크·렌더링·애드센스·개인정보 점검
    └── verify_live.py    # 배포된 라이브 URL 점검
```

폰트는 Pretendard(jsDelivr CDN)를 불러오고, 실패하면 기기 기본 한글 폰트로 자연스럽게
떨어집니다. CDN을 쓰지 않으려면 `index.html`의 `pretendard...css` 링크만 지우면 됩니다.

## 기능

| 구분 | 내용 |
|---|---|
| 헤더 | 브랜드 · `@kkaeal.news` 인스타 연결 · 광고/제보 링크 |
| 히어로 | 통계(전체 / 오늘 마감 / 로그인 없이 / 이번 주 마감) + 오늘 방문 횟수 배지 + 오늘 마감 3건 미리보기 |
| 광고 슬롯 | 상단 안내 바(참여 가이드 칼럼·공식 출처) + 페이지 하단 `[AD SLOT 1]` 광고주님 모십니다 + `[AD SLOT 2]` 뮤즈 초대코드(46Z1LL) |
| 필터 | 전체 · 오늘 마감 · 로그인 없이 · SNS·댓글 · 퀴즈·설문 · 공모·체험단 · 쿠폰·혜택 · 🌐 글로벌 (개수 실시간 표시) |
| 검색 | 주최 · 경품 · 이벤트명 즉시 검색 (`/` 키로 포커스) |
| 정렬 | 마감 임박순(기본) · 최근 등록순 |
| 카드 | 주최 · D-day 배지 · 경품 강조 · 유형/로그인/소요시간 태그 · 발표일 · 원문 링크 |
| 기타 | URL 해시 공유(`#today`, `#nologin`…), 빈 상태, 더 보기(24개 단위), 다크 모드, 키보드 접근 |
| 칼럼 | `/columns/` 목록(참여 가이드 7 · 정답 요약 4 · 당첨 팁 7) + `/columns/{slug}/` 상세(목차·관련 칼럼·이전/다음) · 홈 이벤트 목록 바로 아래 미리보기 4장 |

D-day는 **방문자 기준 오늘 날짜로 매번 계산**되므로, 마감이 지난 카드는 자동으로
회색 `마감` 처리되고 정렬 맨 뒤로 밀립니다.

### 오늘 방문 횟수 배지

정적 사이트라 서버 집계가 없으므로, 무료 공개 카운터 [Abacus](https://abacus.jasoncameron.dev)
(`GET https://abacus.jasoncameron.dev/hit/kkaeal-xyz/d-YYYYMMDD`, CORS 허용)로 **한국 시간
기준 하루 방문 횟수**를 셉니다. 히어로 통계 아래 `오늘 방문 N명` 알약 배지(`#visitBadge`)에
작게 표시합니다.

- 한 세션(`sessionStorage` 키 `kkaeal-visit-day`)에서 한 번만 `hit`으로 +1, 새로고침은 `get`으로 조회만 합니다.
- API가 죽었거나 숫자가 아닌 응답이면 배지를 **그대로 숨깁니다**(깨진 숫자·`-` 표시 없음).
- 개인정보를 보내지 않고 쿠키도 쓰지 않습니다(요청은 카운터 키 하나뿐).

## 광고주 모집 슬롯 & 애드센스

**광고 자리**
- `AD SLOT 1` (`.ad-feature`, `#ad-inquiry`) — 「광고주님 모십니다」, 칼럼·참여 가이드 아래 페이지 하단 대표 자리. 인스타 DM 문의 버튼 1개.
- `AD SLOT 2` (`.ad-slot.ad-muse`, `#ad-muse`) — 운영자 메타 뮤즈(Muse) 초대코드 「46Z1LL」 홍보 카드, 페이지 하단 두 번째 자리.
  - 코드 버튼(`#museCode`, `data-copy="46Z1LL"`) 클릭 → 클립보드 복사 + 「복사됨!」·토스트 피드백 (`app.js`의 `initInviteCopy`).
  - 가입 링크 `https://muse.ai/join`(새 탭, `rel="noopener noreferrer"`), 48시간 내 입력 안내, `AD ·` 제휴 고지 포함.
- 헤더 아래 **상단 안내 바**(`#noticeBar`)는 매일 갱신되는 참여 가이드 칼럼과 공식 출처 검증 안내를 띄운다(닫기 버튼 있음, 새로고침하면 다시 나옴). 만료된 자체 이벤트 공지는 넣지 않는다.
- **홈 섹션 순서(2026-12-21)**: 히어로 → 필터 → 이벤트 목록(`#list`, `#grid`에 상위 12건 정적 프리렌더) → 칼럼·가이드(`#columns`) → 참여 가이드(`#guide`) → 안내 → 광고 슬롯(`#ad`). `build_data.py`가 매 빌드마다 `<!-- grid:start -->`~`<!-- grid:end -->` 사이에 정적 카드와 초기 카운트를 채운다.
- 문의 채널: 인스타그램 DM `@kkaeal.news` (https://www.instagram.com/kkaeal.news/) · 사이트 https://kkaeal.xyz/ — 사이트에는 개인 이메일을 노출하지 않는다.

**애드센스 슬롯 붙이는 법**
1. `index.html`에서 `<!-- AdSense Slot: list-bottom -->` / `article-mid` 주석을 찾는다.
2. 감싸고 있는 `<div class="adsense-slot" … hidden>`의 **`hidden` 속성을 지우고** 그 안에 애드센스 광고 단위 코드(`<ins class="adsbygoogle" …>` + push 스크립트)를 붙여넣는다.
3. 코드를 넣지 않으면 `:empty` + `hidden` 처리로 화면에서 완전히 접혀 보이지 않는다.
4. 승인 후 저장소 루트에 `ads.txt` 추가: `google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0` (pub-… 는 본인 게시자 ID).

**애드센스 승인용 페이지**: `about.html`(소개·검수 기준·광고 안내) · `privacy.html`(쿠키·Google AdSense·제3자 광고) · `contact.html`(문의처). 세 페이지 모두 헤더·푸터에서 연결되고 `sitemap.xml`에 등록된다. 사이트 자체는 개인정보를 수집하지 않으며, 응모는 주최 측 페이지에서만 이루어진다.

## 배포

**공개 주소: https://kkaeal.xyz/** (커스텀 도메인 · GitHub Pages · `yhs951027-code/kkaeal-events` 저장소 `main` 루트)

정적 호스팅이면 어디든 됩니다. 서버·DB·빌드 과정이 없습니다.
배포용 파일만 묶은 압축본: `downloads/kkaeal_event_portal_deploy.zip`

### GitHub Pages (권장)
```bash
git init
git add index.html styles.css app.js data.js og.png .nojekyll
git commit -m "깨알줍줍 프로토타입"
git branch -M main
git remote add origin https://github.com/<계정>/<저장소>.git
git push -u origin main
# GitHub → Settings → Pages → Source: Deploy from a branch → main / (root)
```
`https://kkaeal.xyz/` 로 열립니다. (기본 주소 `https://yhs951027-code.github.io/kkaeal-events/` 는 `CNAME`의 커스텀 도메인으로 301 리다이렉트됩니다.)

하위 폴더(`/event_portal/`)로 올릴 경우 `index.html`의 `href="./"`, `styles.css`,
`data.js` 경로는 상대 경로라 그대로 동작합니다.

### Cloudflare Pages
- Framework preset: **None**, Build command: 없음, Output directory: `event_portal`

### 커스텀 도메인 (적용됨: `kkaeal.xyz`)
- 저장소 루트 `CNAME` 파일에 `kkaeal.xyz` 한 줄 → GitHub Pages가 이 도메인으로 서비스.
- DNS(호스팅케이알): apex `A` → `185.199.108.153` · `185.199.109.153` · `185.199.110.153` · `185.199.111.153`, `www` → `yhs951027-code.github.io` CNAME.
- `canonical` · `og:url` · `og:image` · `sitemap.xml` · `robots.txt` 는 모두 `https://kkaeal.xyz/` 기준의 **절대 주소**입니다. (일부 SNS는 상대 경로를 읽지 못합니다.)
- `https://kkaeal.xyz/` 로 한 번 열어 인증서 발급이 끝나면 GitHub Settings → Pages 에서 **Enforce HTTPS** 를 켜 둡니다.

### 배포 전 체크
- [ ] `data.js`가 최신인지 (`_build/build_data.py` 재실행)
- [ ] 개인정보(전화번호·이메일)가 카드에 없는지 — 빌드 스크립트가 자동 제거하지만 한 번 더 확인
- [ ] 광고 슬롯 문구·연락 링크가 현재 운영 채널과 맞는지

## 데이터 갱신

`data.js`는 아래 스크립트로 다시 만들거나, 직접 배열을 수정해도 됩니다.

```bash
python3 _build/build_data.py     # → data.js 재생성
python3 _build/build_columns.py  # → columns/ 재생성 + sitemap·홈 카드 갱신
python3 _build/build_columns.py --batch ../downloads/새배치.json   # 새 칼럼 배치 병합
python3 _build/build_columns.py --check-only                       # 개인정보·형식 검사만
```

### 칼럼 운영
- 마루가 보낸 배치(JSON 배열: `title`·`slug`·`category`·`summary`·`date`·`tags`·`body`)를 `--batch`로 넣으면 `columns_data.json`에 **slug 기준 누적 병합**되고, 원본은 `columns_batches/`에 그대로 보관된다.
- `category`는 `참여 가이드`·`정답 요약`·`당첨 팁` 세 갈래만 쓴다. `slug`는 영소문자·숫자·하이픈 8~80자, URL `/columns/{slug}/`가 된다.
- 빌드 전 검사에서 **개인정보(이메일·휴대폰·주민번호·계좌·운영자 계정)·부적절한 표현·slug 중복**이 하나라도 걸리면 파일을 쓰지 않고 멈춘다. 공모전 접수처처럼 요강에 공개된 기관 메일만 `ALLOWED_EMAILS`에 허용한다.
- 본문은 마크다운(`##`·`###`·표·목록·**굵게**·URL 자동 링크)을 그대로 쓴다. `##` 제목이 목차(`.toc`)가 된다.

원본 소스
- `_build/global_events.json` (글로벌 카테고리 — 해외 사이트 디지털 경품 9건. `build_data.py`가 매 빌드마다 읽어 `scope: "global"`로 합치므로 국내 소스만 갱신해도 사라지지 않는다. 여기에 건을 추가하면 다음 빌드에 바로 반영된다)
- `../downloads/events_source_20261214.tsv` (2026-12-14 링크 검증 원장 — 마감일·제목·주최처·유형·경품·링크·검증 결과 719건. `검증 결과`가 `미확인`인 건과 조기 종료가 확인된 건은 빌드에서 빠진다. `downloads/events_source_*.tsv` 이름으로 두면 여러 원장을 함께 읽어 누적한다)
- `../downloads/maru_dashboard_220_parsed_full_20261213.json` (마루 대시보드 파싱본)
- `../downloads/events_entered_log.md` (응모 완료 기록 — 참여 방식 보강)
- `../downloads/events_need_maru_20261213.md` (네이버 로그인 필요 건)

`build_data.py`는 실행일(`datetime.date.today()`)을 기준일로 삼아 마감이 지난 건을 자동으로 뺀다.
검증 원장(TSV) 건은 기존 목록과 URL(쿼리 제외)·주최+마감+제목으로 대조해 중복을 걸러 낸다.
새 원장이 생기면 같은 이름 규칙(`events_source_YYYYMMDD.tsv`)으로 `downloads/`에 넣기만 하면 되고,
오래된 원장은 그대로 두면 된다(같은 이벤트는 중복으로 걸러진다).

**공개 데이터 원칙**: 이름·전화번호·이메일·접수번호·비밀번호 등 개인 정보는
`build_data.py`의 `SENSITIVE` 패턴으로 제거합니다. 새 소스를 추가할 때도 반드시 확인하세요.
퀴즈 정답 힌트(`(정답: …)`)도 제목에서 제거합니다.

이벤트 1건의 스키마:

```js
{
  id: "ev001",
  org: "과천시",                    // 주최
  title: "시민이 직접 고르는 2026 과천시 10대 뉴스 투표",
  reward: "커피 쿠폰 400명",         // 경품
  deadline: "2026-12-13",           // 마감 (YYYY-MM-DD). 상시 이벤트는 2099-12-31 + ongoing:true (카드에 '상시' 표시)
  announce: "12/23 발표",            // 발표일 (없으면 "")
  type: "quiz",                     // quiz(퀴즈·설문) | sns | contest | trial | coupon(쿠폰·혜택) — 'survey'는 빌드 때 quiz로 정규화
  login: "yes",                     // no | yes | check
  loginLabel: "네이버 로그인",
  method: "네이버폼",
  minutes: 2,
  url: "https://form.naver.com/response/…",
  added: "2026-12-13",              // 최초 등록일 (없으면 "")
  scope: "global",                  // 글로벌(해외 디지털 경품)만. 국내 건은 필드 없음
  region: "Worldwide (18+)",        // 글로벌: 응모 가능 지역
  caution: "마감 12/21 15:50 UTC = 12/22 00:50 KST"  // 글로벌: 유의사항(카드 배지 툴팀으로 표시)
}
```

> 매일 자동 갱신을 원하면 `build_data.py`를 도는 예약 작업(스케줄)을 만들고,
> 생성된 `data.js`를 저장소에 커밋·푸시하는 흐름으로 확장하면 됩니다.

## 확인 방법

```bash
cd event_portal
python3 -m http.server 8000    # → http://localhost:8000
```

스크린샷·자동 점검(Playwright 설치 환경):
```bash
python3 _build/shots.py   # 데스크탑/태블릿/모바일 캡처
python3 _build/qa.py      # 필터·검색·정렬·빈 상태 점검
python3 _build/qa_visitors.py  # 오늘 방문 배지: API 값 일치·세션 중복 방지·실패 시 숨김
```

## 분석·검색 등록 (2026-12-14)

- **Google Analytics 4**: 속성 `kkaeal.xyz`(계정 `깨알줍줍`) · 웹 스트림 `깨알줍줍` · **측정 ID `G-JWBC90PJ47`**.
  gtag.js 스니펫은 `index.html`·`about.html`·`contact.html`·`privacy.html`·`columns/*/index.html`의 `</head>` 앞에 `<!-- GA4 -->` 주석과 함께 들어 있습니다.
  **`_build/build_columns.py`의 `GA_HEAD` 상수**가 `page_head()`에 포함되므로 칼럼을 다시 빌드해도 빠지지 않습니다.
  새 페이지를 손으로 추가할 때는 `</head>` 앞에 같은 스니펫을 넣거나 `build_columns.py`로 생성하세요.
- **Google Search Console**: URL 접두어 속성 `https://kkaeal.xyz/` (소유권 확인: 저장소 루트 `googlec457c025e0de3f88.html` HTML 파일 업로드).
  **이 파일은 삭제하지 마세요** — 지우면 소유권 확인이 풀립니다. `sitemap.xml` 제출 완료.
- **네이버 서치어드바이저**: `index.html` `<head>`의 `<meta name="naver-site-verification" content="1cb7ca33b84cfde296df1453870df495188d224a" />`로 소유확인. **이 태그도 지우면 확인이 풀립니다.**
- **UTM 규칙**: `utm_source`(threads·instagram·blog·naver·dm) · `utm_medium`(social·referral·cpc) · `utm_campaign`(콘텐츠·이벤트 slug) · `utm_content`(card·caption·bio·story).
  예) `https://kkaeal.xyz/?utm_source=threads&utm_medium=social&utm_campaign=megacoffee-5&utm_content=card`
