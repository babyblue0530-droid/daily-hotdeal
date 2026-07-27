# DailyHotdeal

쿠팡 파트너스 골드박스 핫딜 안내 사이트 (순수 HTML/CSS/JS, GitHub Pages 배포)

## 폴더 구조

```
daily-hotdeal/
├── index.html          # 메인 페이지 (SEO/GEO 메타, 헤더/메인/푸터, 관리자 모달)
├── css/style.css        # 전체 스타일 (반응형)
├── js/geo-block.js      # 한국 전용 접근 제한 (클라이언트 GEO IP 체크)
├── js/app.js            # 카드 렌더링, localStorage 읽기
├── js/admin.js          # 관리자 CRUD, Claude in Chrome 연동 함수
├── sitemap.xml
├── robots.txt
├── CNAME                # daily-hotdeal.com 커스텀 도메인
└── .github/workflows/deploy.yml  # GitHub Pages 자동 배포
```

## GitHub에 올리고 배포하는 방법

1. 이 폴더 전체를 `babyblue0530-droid/daily-hotdeal` 저장소에 push 합니다.

   ```bash
   cd daily-hotdeal
   git init
   git add .
   git commit -m "Initial commit: DailyHotdeal site"
   git branch -M main
   git remote add origin https://github.com/babyblue0530-droid/daily-hotdeal.git
   git push -u origin main
   ```

2. GitHub 저장소 → **Settings → Pages** 에서 Source를 **GitHub Actions**로 설정합니다.
   (`.github/workflows/deploy.yml`이 push할 때마다 자동 배포합니다.)

3. **Settings → Pages → Custom domain**에 `daily-hotdeal.com` 입력 후 저장.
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
4. 모든 데이터는 브라우저의 **localStorage**에 저장됩니다 (서버/DB 없음).
   다른 브라우저·기기에서는 데이터가 공유되지 않으니, 실제 운영 시 여러 관리자가
   동시에 쓸 경우 별도 백엔드 연동이 필요합니다.

## Claude in Chrome으로 상품 가져오기

관리자 모달의 **"쿠팡 파트너스에서 가져오기"** 버튼을 누르면 쿠팡 파트너스 사이트가
새 탭으로 열립니다. 그 상태에서 Claude(Chrome 확장 연동)에게 다음과 같이 요청하세요.

> "지금 연 쿠팡 파트너스 골드박스 페이지에서 상품 정보를 읽어서
> DailyHotdeal 관리자 폼에 자동으로 입력해줘"

Claude in Chrome이 페이지 텍스트를 읽고, DailyHotdeal 관리자 탭에서
아래 전역 함수를 호출해 폼을 채웁니다.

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

## 한국 전용 서비스 안내

GitHub Pages는 정적 호스팅이라 서버 단에서 IP를 차단할 수 없습니다. 대신
`js/geo-block.js`가 무료 GEO IP API(ipapi.co)로 접속 국가를 확인해 KR이 아니면
안내 화면만 보여주고 콘텐츠를 숨깁니다. API 호출이 실패하면 접근을 막지 않습니다(fail-open).
더 엄격한 차단이 필요하면 Cloudflare 등 프록시 뒤에서 Workers로 국가 차단을 추가하는 것을 권장합니다.

## SEO/GEO 체크리스트

- title, meta description/keywords, canonical, hreflang(ko-KR), robots ✅
- Open Graph, Twitter Card ✅
- 네이버 사이트 인증 meta 태그 ✅
- Google Analytics(G-4F6MWSQD9Z) ✅
- geo.region/placename/position, content-language ✅
- JSON-LD WebSite 스키마 ✅
- sitemap.xml, robots.txt ✅

## OG 이미지

`og:image`가 `https://daily-hotdeal.com/og-image.png`로 지정되어 있습니다.
저장소 루트에 1200x630 크기의 `og-image.png`를 추가해주세요 (카카오톡/페이스북 공유 미리보기용).
