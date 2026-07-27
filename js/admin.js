/*
 * DailyHotdeal - 관리자 패널 스크립트
 * ?admin=1234 로 접속 시 관리자 버튼이 노출되고(app.js에서 처리),
 * 이 파일에서 상품 등록/수정/삭제/종료 처리 및 모달 UI를 담당한다.
 * 데이터는 전부 localStorage(dh_products)에 저장된다.
 *
 * Claude in Chrome 연동:
 *  - "쿠팡 파트너스에서 가져오기" 버튼을 누르면 안내 알림을 띄운다.
 *  - Claude in Chrome이 쿠팡 파트너스 골드박스 페이지를 읽고,
 *    이 페이지의 콘솔/javascript_tool에서 window.dhImportProduct({...})를
 *    호출하면 등록 폼에 값이 자동으로 채워진다.
 */

function dhCalcDiscountRate(originalPrice, salePrice) {
  var o = Number(originalPrice);
  var s = Number(salePrice);
  if (!o || o <= 0 || s < 0 || s > o) return 0;
  return Math.round(((o - s) / o) * 100);
}

function dhOpenModal() {
  document.getElementById("adminModal").hidden = false;
  dhRenderAdminList();
}

function dhCloseModal() {
  document.getElementById("adminModal").hidden = true;
  dhResetForm();
}

function dhResetForm() {
  document.getElementById("productForm").reset();
  document.getElementById("productId").value = "";
  document.getElementById("discountRate").value = "0%";
  document.querySelector(".save-btn").textContent = "등록";
}

function dhUpdateDiscountPreview() {
  var o = document.getElementById("originalPrice").value;
  var s = document.getElementById("salePrice").value;
  var rate = dhCalcDiscountRate(o, s);
  document.getElementById("discountRate").value = rate + "%";
}

function dhRenderAdminList() {
  var list = document.getElementById("adminList");
  var products = dhGetProducts();
  list.innerHTML = "";

  if (products.length === 0) {
    list.innerHTML = '<p style="font-size:13px;color:#6b6b6b;">등록된 상품이 없습니다.</p>';
    return;
  }

  products.slice().reverse().forEach(function (p) {
    var row = document.createElement("div");
    row.className = "admin-row" + (p.ended ? " row-ended" : "");
    row.innerHTML =
      '<img src="' + dhEscapeHtml(p.imageUrl) + '" alt="">' +
      '<div class="admin-row-info">' +
        '<div class="admin-row-title">' + dhEscapeHtml(p.title) + (p.ended ? " (종료됨)" : "") + '</div>' +
        '<div class="admin-row-price">' + dhFormatPrice(p.salePrice) + ' · ' + p.discountRate + '% 할인</div>' +
      '</div>' +
      '<div class="admin-row-actions">' +
        '<button class="btn-edit" data-action="edit" data-id="' + p.id + '">수정</button>' +
        '<button class="btn-end" data-action="toggle-end" data-id="' + p.id + '">' + (p.ended ? "재개" : "종료") + '</button>' +
        '<button class="btn-delete" data-action="delete" data-id="' + p.id + '">삭제</button>' +
      '</div>';
    list.appendChild(row);
  });
}

function dhFillForm(p) {
  document.getElementById("productId").value = p.id;
  document.getElementById("imageUrl").value = p.imageUrl;
  document.getElementById("title").value = p.title;
  document.getElementById("originalPrice").value = p.originalPrice;
  document.getElementById("salePrice").value = p.salePrice;
  document.getElementById("landingUrl").value = p.landingUrl;
  dhUpdateDiscountPreview();
  document.querySelector(".save-btn").textContent = "수정 저장";
}

function dhHandleListClick(e) {
  var btn = e.target.closest("button[data-action]");
  if (!btn) return;
  var id = btn.getAttribute("data-id");
  var action = btn.getAttribute("data-action");
  var products = dhGetProducts();
  var idx = products.findIndex(function (p) { return p.id === id; });
  if (idx === -1) return;

  if (action === "edit") {
    dhFillForm(products[idx]);
  } else if (action === "toggle-end") {
    products[idx].ended = !products[idx].ended;
    dhSaveProducts(products);
    dhRenderAdminList();
    dhRenderCards();
  } else if (action === "delete") {
    if (confirm("이 상품을 삭제할까요?")) {
      products.splice(idx, 1);
      dhSaveProducts(products);
      dhRenderAdminList();
      dhRenderCards();
    }
  }
}

function dhHandleFormSubmit(e) {
  e.preventDefault();
  var id = document.getElementById("productId").value;
  var imageUrl = document.getElementById("imageUrl").value.trim();
  var title = document.getElementById("title").value.trim();
  var originalPrice = Number(document.getElementById("originalPrice").value);
  var salePrice = Number(document.getElementById("salePrice").value);
  var landingUrl = document.getElementById("landingUrl").value.trim();
  var discountRate = dhCalcDiscountRate(originalPrice, salePrice);

  var products = dhGetProducts();

  if (id) {
    var idx = products.findIndex(function (p) { return p.id === id; });
    if (idx !== -1) {
      products[idx] = Object.assign({}, products[idx], {
        imageUrl: imageUrl, title: title, originalPrice: originalPrice,
        salePrice: salePrice, discountRate: discountRate, landingUrl: landingUrl
      });
    }
  } else {
    products.push({
      id: "p_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      imageUrl: imageUrl, title: title, originalPrice: originalPrice,
      salePrice: salePrice, discountRate: discountRate, landingUrl: landingUrl,
      ended: false, createdAt: Date.now()
    });
  }

  dhSaveProducts(products);
  dhResetForm();
  dhRenderAdminList();
  dhRenderCards();
}

/*
 * Claude in Chrome이 쿠팡 파트너스 골드박스 페이지를 읽은 뒤
 * 아래 함수를 호출하면(javascript_tool 등으로) 폼에 값이 자동 입력된다.
 * 예: dhImportProduct({
 *   imageUrl: "https://...", title: "...", originalPrice: 39900,
 *   salePrice: 19900, landingUrl: "https://link.coupang.com/..."
 * });
 * discountRate은 원가/할인가로부터 자동 계산되므로 넘기지 않아도 된다.
 */
window.dhImportProduct = function (data) {
  data = data || {};
  document.getElementById("imageUrl").value = data.imageUrl || "";
  document.getElementById("title").value = data.title || "";
  document.getElementById("originalPrice").value = data.originalPrice || "";
  document.getElementById("salePrice").value = data.salePrice || "";
  document.getElementById("landingUrl").value = data.landingUrl || "";
  dhUpdateDiscountPreview();
  return "상품 정보가 폼에 입력되었습니다. 내용을 확인 후 등록 버튼을 눌러주세요.";
};

function dhHandleImportClick() {
  alert(
    "쿠팡 파트너스 골드박스 페이지를 새 탭에서 열어주세요.\n" +
    "그 후 Claude에게 '이 페이지에서 상품 정보를 가져와서 DailyHotdeal 관리자 폼에 입력해줘'라고 요청하면\n" +
    "Claude in Chrome이 페이지를 읽고 window.dhImportProduct()를 호출해 폼을 자동으로 채워줍니다."
  );
  window.open("https://partners.coupang.com/", "_blank", "noopener");
}

document.addEventListener("DOMContentLoaded", function () {
  var adminBtn = document.getElementById("adminBtn");
  var closeBtn = document.getElementById("closeModalBtn");
  var form = document.getElementById("productForm");
  var resetBtn = document.getElementById("resetFormBtn");
  var importBtn = document.getElementById("importBtn");
  var adminList = document.getElementById("adminList");
  var originalPriceInput = document.getElementById("originalPrice");
  var salePriceInput = document.getElementById("salePrice");

  if (adminBtn) adminBtn.addEventListener("click", dhOpenModal);
  if (closeBtn) closeBtn.addEventListener("click", dhCloseModal);
  if (form) form.addEventListener("submit", dhHandleFormSubmit);
  if (resetBtn) resetBtn.addEventListener("click", dhResetForm);
  if (importBtn) importBtn.addEventListener("click", dhHandleImportClick);
  if (adminList) adminList.addEventListener("click", dhHandleListClick);
  if (originalPriceInput) originalPriceInput.addEventListener("input", dhUpdateDiscountPreview);
  if (salePriceInput) salePriceInput.addEventListener("input", dhUpdateDiscountPreview);

  document.getElementById("adminModal").addEventListener("click", function (e) {
    if (e.target.id === "adminModal") dhCloseModal();
  });
});
