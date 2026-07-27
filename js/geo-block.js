/*
 * DailyHotdeal - 한국 전용 접근 제한
 * GitHub Pages는 정적 호스팅이라 서버단 IP 차단이 불가능하므로,
 * 클라이언트에서 무료 GEO IP API(ipapi.co)로 국가 코드를 확인한 뒤
 * 비한국(KR 아닌) IP는 사이트 콘텐츠를 숨기고 안내 화면만 보여준다.
 * API 호출이 실패하는 경우(네트워크 차단 등)에는 접근을 막지 않고
 * 사이트를 정상 노출한다 (fail-open).
 */
(function () {
  var GEO_CACHE_KEY = "dh_geo_country";
  var GEO_CACHE_TTL = 1000 * 60 * 60 * 6; // 6시간 캐시

  function showApp() {
    document.getElementById("app").hidden = false;
  }

  function showBlock() {
    document.getElementById("geo-block").hidden = false;
  }

  function getCachedCountry() {
    try {
      var raw = localStorage.getItem(GEO_CACHE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (Date.now() - data.ts > GEO_CACHE_TTL) return null;
      return data.country;
    } catch (e) {
      return null;
    }
  }

  function setCachedCountry(country) {
    try {
      localStorage.setItem(GEO_CACHE_KEY, JSON.stringify({ country: country, ts: Date.now() }));
    } catch (e) {}
  }

  function decide(country) {
    if (!country || country === "KR") {
      showApp();
    } else {
      showBlock();
    }
  }

  var cached = getCachedCountry();
  if (cached) {
    decide(cached);
    return;
  }

  fetch("https://ipapi.co/json/")
    .then(function (res) { return res.json(); })
    .then(function (data) {
      var country = data && data.country_code ? data.country_code : null;
      setCachedCountry(country);
      decide(country);
    })
    .catch(function () {
      // API 호출 실패 시 접근 차단하지 않음
      showApp();
    });
})();
