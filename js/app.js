/*
 * DailyHotdeal - 메인 렌더링 스크립트
 * localStorage에 저장된 상품 데이터를 읽어 카드 그리드로 렌더링한다.
 * 데이터는 admin.js 에서 등록/수정/삭제되며 이 파일과 STORAGE_KEY를 공유한다.
 */
window.DH_STORAGE_KEY = "dh_products";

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

function dhFormatPrice(num) {
  var n = Number(num) || 0;
  return n.toLocaleString("ko-KR") + "원";
}

function dhEscapeHtml(str) {
  var div = document.createElement("div");
  div.textContent = str == null ? "" : String(str);
  return div.innerHTML;
}

function dhRenderCards() {
  var grid = document.getElementById("cardGrid");
  var emptyMsg = document.getElementById("emptyMsg");
  if (!grid) return;

  var products = dhGetProducts().filter(function (p) { return !p.ended; });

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
          '<span class="discount-badge">' + dhEscapeHtml(p.discountRate) + '%</span>' +
        '</div>' +
        '<div class="deal-info">' +
          '<div class="deal-title">' + dhEscapeHtml(p.title) + '</div>' +
          '<div class="price-row">' +
            '<span class="original-price">' + dhFormatPrice(p.originalPrice) + '</span>' +
            '<span class="sale-price">' + dhFormatPrice(p.salePrice) + '</span>' +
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

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("year").textContent = new Date().getFullYear();
  dhCheckAdminAccess();
  dhRenderCards();
});
