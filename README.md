# DailyHotdeal

쿠팡 파트너스 골드박스 핫딜 안내 사이트 (순수 HTML/CSS/JS, GitHub Pages 배포)

## 폴더 구조

```
daily-hotdeal/
├── index.html          # 메인 페이지 (SEO/GEO 메타, 헤더/메인/푸터, 관리자 모달)
├── css/style.css        # 전체 스타일 (반응형)
├── js/app.js            # 카드 렌더링, localStorage 읽기
├── js/admin.js          # 관리자 CRUD, Claude in Chrome 연동 함수
├── meta.json            # 가격 기준일(updatedAt)
├── og-image.png         # 공유 미리보기 이미지(1200x630)
├── sitemap.xml
├── robots.txt
└── CNAME                # daily-hotdeal.com 커스텀 도메인
```

## GitHub 배포 (완료됨)

`babyblue0530-droid/daily-hotdeal` 저장소의 `main` 브랜치에 이미 push 완료했습니다.

GitHub Pages 배포 설정만 하면 됩니다.

1. 저장소 → **Settings → Pages** 에서 Source를 **Deploy from a branch**로 설정,
   Branch는 `main` / `/(root)`로 선택 후 저장.
   (fine-grained PAT에 `workflow` 권한이 없어 GitHub Actions 배포 대신
   브랜치 기반 배포 방식을 사용합니다.)

2. **Settings → Pages → Custom domain**에 `daily-hotdeal.com` 입력 후 저장.
   도메인 등록기관(가비아 등)에서 아래 DNS를 설정합니다.
   - A 레코드 4개를 GitHub Pages IP로: 185.199.108.153 / .109.153 / .110.153 / .111.153
   - 또는 CNAME을 `babyblue0530-droid.github.io`로

4. 네이버 서치어드바이저에 `daily-hotdeal.com` 등록 (이미 meta 태그로 인증코드 삽입됨).

## 관리자 사용법

1. `https://daily-hotdeal.com/?admin=1234` 로 접속하면 헤더에 **관리자** 버튼이 나타납니다.
   (한 번 접속하면 세션 동안 계속 버튼이 보입니다.)
2. 관리자 버튼 클릭 → 상품 등록 폼에서 이미지URL/제품명/원가/할인가/랜딩URL 입력.
   할인율은 원가·할인가 입력 시 자동 계산됩니다.
3. 등록된 상품은 하단 목록에서 **수정 / 종료 / 삭제** 가능합니다.
   "종료" 처리된 상품은 메인 화면 카드 그리드에서 숨겨집니다.
4. 관리자 화면 자체의 데이터는 브라우저 **localStorage**에 저장되는 "임시 초안"입니다.
   실제 방문자에게 보이는 건 저장소에 커밋된 **`products.json`**뿐입니다
   (아래 "실제 공개 데이터: products.json" 참고). localStorage 편집만으로는
   다른 방문자에게 아무 변화가 없습니다.

## 실제 공개 데이터: products.json

GitHub Pages는 서버/DB가 없는 정적 호스팅이라, 관리자 화면의 localStorage만으로는
실제 방문자에게 상품이 보이지 않습니다. 그래서 `products.json`(저장소 루트)이
"발행본" 역할을 하고, `js/app.js`가 페이지 로드시 이 파일을 fetch해서 카드 그리드를
렌더링합니다. 이미지 파일은 `images/p1.jpg` ~ `images/p12.jpg`처럼 저장소에
함께 커밋되어 있습니다.

즉 상품을 실제로 등록/수정하려면 `products.json`(과 필요하면 `images/`)을 갱신하고
GitHub에 push까지 해야 합니다. 관리자 화면에서 입력한 내용은 그 브라우저의 미리보기일
뿐이므로, 실제 반영은 Claude에게 요청해서 처리하는 방식을 권장합니다.

## Claude in Chrome으로 상품 가져오기

쿠팡 파트너스(partners.coupang.com)는 Claude in Chrome의 안전 정책상 접근이
차단된 도메인이라 자동 스크래핑은 불가능합니다. 대신 다음 방식으로 등록합니다.

1. 쿠팡 파트너스 골드박스 목록 화면을 캡처(스크린샷)해서 Claude에게 전달
2. 각 상품의 파트너스 링크(URL)를 함께 전달
3. Claude가 스크린샷에서 상품 이미지를 잘라내고, 제목/원가/할인가를 읽어
   `products.json`에 추가한 뒤 GitHub에 커밋/push

관리자 모달의 **"쿠팡 파트너스에서 가져오기"** 버튼은 참고용으로 파트너스 사이트를
새 탭으로 열어주지만, 실제 등록은 위 스크린샷 공유 방식으로 진행하면 됩니다.
브라우저 폼에 직접 입력하는 경우 아래 전역 함수를 사용할 수도 있습니다
(단, 이 경우도 localStorage 초안일 뿐 별도 게시 작업이 필요합니다).

```js
dhImportProduct({
  imageUrl: "https://...",
  title: "상품명",
  originalPrice: 39900,
  salePrice: 19900,
  landingUrl: "https://link.coupang.com/..."
});
```

할인율은 자동 계산되므로 넘기지 않아도 됩니다. 값을 확인한 뒤 **등록** 버튼을 누르면 됩니다.

## 가격 기준일 (meta.json)

`meta.json`의 `updatedAt`(YYYY-MM-DD)이 화면에 "가격 기준일"로 표시됩니다.
기준일이 오늘(한국 시간)이 아니면 제목이 "오늘의 추천 할인 상품"에서 "추천 할인 상품"으로 바뀝니다.
`products.json`을 갱신할 때 `meta.json`의 `updatedAt`도 같은 날짜로 함께 바꿔주세요.

## 해외 접속 차단 제거 (2026-12)

예전에는 `js/geo-block.js`가 해외 IP에 콘텐츠를 숨겼지만, 구글 검색 로봇이 미국에서
접속하기 때문에 검색 노출을 막을 수 있어 제거했습니다.

## SEO/GEO 체크리스트

- title, meta description/keywords, canonical, hreflang(ko-KR), robots ✅
- Open Graph, Twitter Card ✅
- 네이버 사이트 인증 meta 태그 ✅
- Google Analytics(G-4F6MWSQD9Z) ✅
- geo.region/placename/position, content-language ✅
- JSON-LD WebSite 스키마 ✅
- sitemap.xml, robots.txt ✅

## OG 이미지

저장소 루트의 `og-image.png`(1200x630)가 카카오톡/페이스북 공유 미리보기로 쓰입니다.

## LinkPrice 제휴처 승인 필터

`js/linkprice-merchants.js`가 계정(A100704611)에서 승인완료·자동 승인된 링크프라이스 제휴처 목록을 가지고 있고, `js/other-deals.js`와 `js/affiliate-events.js`는 이 목록에 없는 머천트의 상품·행사를 화면에 그리지 않습니다. 승인 상태가 바뀌면 이 파일의 `approved`/`rejected`를 갱신하고 `checkedAt`을 고쳐 주세요. 승인거부(트립닷컴·호텔스닷컴·알리익스프레스) 상태에서는 수익이 지급되지 않습니다.
