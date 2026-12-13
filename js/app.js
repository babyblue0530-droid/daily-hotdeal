/*
 * DailyHotdeal - 메인 렌더링 스크립트
 *
 * 데이터 소스가 두 가지다.
 *  1) products.json - 저장소에 커밋되어 실제 방문자에게 공개 노출되는 "발행본" 데이터.
 *     GitHub Pages는 정적 호스팅이라 서버/DB가 없으므로, 상품 등록 결과가
 *     모든 방문자에게 보이려면 반드시 이 파일이 갱신되고 커밋/배포되어야 한다.
 *  2) localStorage(dh_products) - 관리자 화면에서 편집 중인 "임시 초안".
 *     이 값은 그 브라우저에만 남아있고 다른 방문자에게는 보이지 않는다.
 *
 * 그래서 첫 화면 로드시 products.json을 우선 fetch해서 보여주고,
 * (관리자 세션에서 방금 수정한 내용을 바로 미리보기하고 싶을 때만) 실패하거나
 * 로컬에 더 최신 초안이 있을 때 localStorage로 대체한다.
 */
window.DH_STORAGE_KEY = "dh_products";
window.DH_PRODUCTS_JSON_URL = "products.json";
window.DH_META_JSON_URL = "meta.json";

function dhGetProducts() {
  try {
    var raw = localStorage.getItem(window.DH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function dhSaveProducts(products) {
  localStorage.setItem(window.DH_STORAGE_KEY, JSON.stringify(products));
}

function dhFetchPublishedProducts() {
  return fetch(window.DH_PRODUCTS_JSON_URL, { cache: "no-store" })
    .then(function (res) { return res.ok ? res.json() : []; })
    .then(function (data) { return Array.isArray(data) ? data : []; })
    .catch(function () { return []; });
}

function dhFormatPrice(num) {
  var n = Number(num) || 0;
  return n.toLocaleString("ko-KR") + "원";
}

function dhEscapeHtml(str) {
  var div = document.createElement("div");
  div.textContent = str == null ? "" : String(str);
  return div.innerHTML;
}

function dhRenderCardsFromData(allProducts) {
  var grid = document.getElementById("cardGrid");
  var emptyMsg = document.getElementById("emptyMsg");
  if (!grid) return;

  var products = (allProducts || []).filter(function (p) { return !p.ended; });

  grid.innerHTML = "";

  if (products.length === 0) {
    emptyMsg.hidden = false;
    return;
  }
  emptyMsg.hidden = true;

  products.forEach(function (p) {
    var card = document.createElement("div");
    card.className = "deal-card";
    card.innerHTML =
      '<a class="deal-card-link" href="' + dhEscapeHtml(p.landingUrl) + '" target="_blank" rel="noopener sponsored nofollow" data-track-id="' + dhEscapeHtml(p.id) + '">' +
        '<div class="deal-img-wrap">' +
          '<img src="' + dhEscapeHtml(p.imageUrl) + '" alt="' + dhEscapeHtml(p.title) + '" loading="lazy">' +
        '</div>' +
        '<div class="deal-info">' +
          '<div class="deal-title">' + dhEscapeHtml(p.title) + '</div>' +
          '<div class="price-row">' +
            (p.originalPrice != null && Number(p.originalPrice) > 0 ? '<span class="original-price">' + dhFormatPrice(p.originalPrice) + '</span>' : '') +
            '<span class="sale-price">' + dhFormatPrice(p.salePrice) + '</span>' +
            '<span class="discount-badge">' + dhEscapeHtml(p.discountRate) + '%</span>' +
          '</div>' +
        '</div>' +
      '</a>';

    var link = card.querySelector(".deal-card-link");
    link.addEventListener("click", function () {
      if (typeof gtag === "function") {
        gtag("event", "select_item", {
          item_list_name: "goldbox_hotdeal",
          items: [{ item_id: p.id, item_name: p.title, price: p.salePrice }]
        });
      }
    });

    grid.appendChild(card);
  });
}

/*
 * 관리자 세션(sessionStorage.dh_admin_ok === "1")이면 localStorage의 초안을
 * 즉시 미리보기로 보여주고, 일반 방문자에게는 항상 products.json(발행본)을 보여준다.
 * products.json fetch가 실패하면(로컬에서 file://로 열었을 때 등) localStorage로 대체한다.
 */
function dhRenderCards() {
  var isAdminSession = sessionStorage.getItem("dh_admin_ok") === "1";

  if (isAdminSession) {
    dhRenderCardsFromData(dhGetProducts());
    return;
  }

  dhFetchPublishedProducts().then(function (published) {
    if (published.length > 0) {
      dhRenderCardsFromData(published);
    } else {
      dhRenderCardsFromData(dhGetProducts());
    }
  });
}

function dhCheckAdminAccess() {
  var params = new URLSearchParams(window.location.search);
  var adminParam = params.get("admin");
  var adminBtn = document.getElementById("adminBtn");
  if (adminParam === "1234") {
    sessionStorage.setItem("dh_admin_ok", "1");
  }
  if (sessionStorage.getItem("dh_admin_ok") === "1" && adminBtn) {
    adminBtn.hidden = false;
  }
}

/*
 * 가격 기준일 표시
 * meta.json의 updatedAt(YYYY-MM-DD)을 읽어 "가격 기준일"을 보여준다.
 * 기준일이 오늘(한국 시간)이 아니면 제목에서 "오늘의"를 빼서
 * 지난 가격이 오늘 가격처럼 보이지 않게 한다.
 * products.json을 갱신할 때 meta.json의 updatedAt도 함께 바꿔야 한다.
 */
function dhTodayKST() {
  var now = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return now.toISOString().slice(0, 10);
}

function dhRenderPriceBasis() {
  fetch(window.DH_META_JSON_URL, { cache: "no-store" })
    .then(function (res) { return res.ok ? res.json() : null; })
    .then(function (meta) {
      if (!meta || !/^\d{4}-\d{2}-\d{2}$/.test(meta.updatedAt || "")) return;
      var parts = meta.updatedAt.split("-");
      var label = Number(parts[0]) + "년 " + Number(parts[1]) + "월 " + Number(parts[2]) + "일";
      if (/^\d{2}:\d{2}:\d{2}$/.test(meta.updatedTime || "")) label += " " + meta.updatedTime + " (한국 시간)";
      var basis = document.getElementById("priceBasis");
      var title = document.querySelector(".page-title");
      if (meta.updatedAt === dhTodayKST()) {
        basis.textContent = "가격 기준: " + label + " (오늘 업데이트)";
      } else {
        basis.textContent = "가격 기준: " + label + " · 지금 가격은 쿠팡에서 꼭 확인해 주세요";
        if (title) title.textContent = "추천 할인 상품";
      }
      basis.hidden = false;
    })
    .catch(function () {});
}

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("year").textContent = new Date().getFullYear();
  dhCheckAdminAccess();
  dhRenderCards();
  dhRenderPriceBasis();
});
