/* DailyHotdeal: published product data stays separate from editorial guidance.
 * GA4 measures outbound affiliate clicks, NOT completed purchases or revenue.
 * Purchase and commission results must be checked in Coupang Partners reports.
 */
window.DH_STORAGE_KEY = "dh_products";
window.DH_PRODUCTS_JSON_URL = "products.json";
window.DH_META_JSON_URL = "meta.json";
var dhAllProducts = [];
var dhCategories = [
  {id:"all", label:"전체"}, {id:"household", label:"생활용품"},
  {id:"beauty", label:"뷰티"}, {id:"food", label:"식품·음료"},
  {id:"travel", label:"여행·레저"}, {id:"hobby", label:"패션·취미"},
  {id:"pet", label:"반려동물"}
];
var dhCategory = new URLSearchParams(window.location.search).get("category") || "all";
if (!dhCategories.some(function(c){ return c.id === dhCategory; })) dhCategory = "all";
var dhSort = "discount";

function dhGetProducts() {
  try { return JSON.parse(localStorage.getItem(window.DH_STORAGE_KEY) || "[]"); }
  catch (e) { return []; }
}
function dhSaveProducts(products) {
  try { localStorage.setItem(window.DH_STORAGE_KEY, JSON.stringify(products)); } catch(e) {}
}
function dhFetchPublishedProducts() {
  return fetch(window.DH_PRODUCTS_JSON_URL, {cache:"no-store"})
    .then(function(r){return r.ok ? r.json() : [];})
    .then(function(d){return Array.isArray(d) ? d : [];})
    .catch(function(){return [];});
}
function dhFormatPrice(num) { return (Number(num)||0).toLocaleString("ko-KR") + "원"; }
function dhEscapeHtml(str) {
  var div = document.createElement("div");
  div.textContent = str == null ? "" : String(str);
  return div.innerHTML;
}
function dhTrack(name, params) {
  if (typeof window.gtag === "function") window.gtag("event", name, params);
}
function dhCategoryLabel(id) {
  var c = dhCategories.find(function(v){return v.id === id;});
  return c ? c.label : "기타";
}
/* Guidance is based on the product name only; no invented reviews or benefits. */
function dhEditorial(p) {
  var t = p.title || "";
  if (/강아지|고양이|사료/.test(t)) return {category:"pet", audience:"반려동물 사료를 비교할 때", check:"급여 대상·원료·급여량을 상세페이지에서 확인하세요."};
  if (/아쿠아리움|서울스카이|어드벤처|주렁주렁|리프트|스키/.test(t)) return {category:"travel", audience:"나들이·레저 이용권을 찾을 때", check:"방문일·인원·이용 범위와 취소 조건을 확인하세요."};
  if (/리조트|스위트|스카이|호텔|숙박/.test(t)) return {category:"travel", audience:"숙박 상품을 비교할 때", check:"숙박일·객실·기준 인원과 추가 요금을 확인하세요."};
  if (/로션|팩트|샴푸|선스틱|에센스/.test(t)) return {category:"beauty", audience:"뷰티·바디케어 제품을 비교할 때", check:"색상·용량·구성품과 성분을 확인하세요."};
  if (/환타|요거트|프로틴|생지|알뜰배|사과|드링크/.test(t)) return {category:"food", audience:"식품·음료 묶음 구성을 찾을 때", check:"수량·보관 방법·소비기한을 확인하세요."};
  if (/클리너|섬유유연제|화장지|세제/.test(t)) return {category:"household", audience:"집에서 쓰는 생활용품을 비교할 때", check:"용량·수량과 사용 방법을 확인하세요."};
  if (/피아노|건반/.test(t)) return {category:"hobby", audience:"전자 피아노를 비교할 때", check:"모델·건반 수·구성품과 설치 공간을 확인하세요."};
  if (/넥워머|의류|운동화/.test(t)) return {category:"hobby", audience:"패션·방한용품을 비교할 때", check:"색상·크기·소재와 관리 방법을 확인하세요."};
  return {category:"hobby", audience:"상품 구성을 비교할 때", check:"옵션·구성품과 반품 조건을 확인하세요."};
}
function dhItem(p) {
  var e = dhEditorial(p);
  return {item_id:p.id, item_name:p.title, item_category:dhCategoryLabel(e.category), price:p.salePrice, currency:"KRW"};
}
function dhRenderCategoryFilters() {
  var nav = document.getElementById("categoryFilters");
  if (!nav) return;
  nav.innerHTML = "";
  dhCategories.forEach(function(c) {
    var n = dhAllProducts.filter(function(p){return c.id === "all" || dhEditorial(p).category === c.id;}).length;
    if (c.id !== "all" && n === 0) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "category-filter";
    btn.setAttribute("aria-pressed", String(c.id === dhCategory));
    btn.setAttribute("data-category", c.id);
    btn.textContent = c.label + " " + n;
    btn.addEventListener("click", function() {
      if (dhCategory === c.id) return;
      dhCategory = c.id;
      try {
        var url = new URL(window.location.href);
        if(c.id === "all") url.searchParams.delete("category"); else url.searchParams.set("category", c.id);
        history.replaceState(null, "", url);
      } catch(e) {}
      dhRenderCategoryFilters();
      dhApplyFilters();
      dhTrack("category_filter", {item_category:dhCategoryLabel(c.id), category_id:c.id});
    });
    nav.appendChild(btn);
  });
}
function dhApplyFilters() {
  var grid = document.getElementById("cardGrid");
  var empty = document.getElementById("emptyMsg");
  if (!grid) return;
  var products = dhAllProducts.filter(function(p){return dhCategory === "all" || dhEditorial(p).category === dhCategory;});
  products.sort(function(a,b) {return dhSort === "price" ? a.salePrice-b.salePrice : b.discountRate-a.discountRate;});
  grid.innerHTML = "";
  if (empty) {empty.hidden = products.length !== 0; empty.textContent = "이 분류에 표시할 상품이 없습니다.";}
  var count = document.getElementById("resultCount");
  if (count) count.textContent = dhCategoryLabel(dhCategory) + " " + products.length + "개 · " + (dhSort === "price" ? "가격 낮은 순" : "할인율 높은 순");
  products.forEach(function(p,index) {
    var ed = dhEditorial(p);
    var card = document.createElement("article");
    card.className = "deal-card";
    card.setAttribute("data-product-id",p.id);
    card.innerHTML =
      '<a class="deal-card-link" href="'+dhEscapeHtml(p.landingUrl)+'" target="_blank" rel="noopener sponsored nofollow" data-track-id="'+dhEscapeHtml(p.id)+'">'+
      '<div class="deal-img-wrap"><img src="'+dhEscapeHtml(p.imageUrl)+'" alt="'+dhEscapeHtml(p.title)+'" loading="'+(index<4?'eager':'lazy')+'" width="212" height="212"></div>'+
      '<div class="deal-info"><span class="deal-category">'+dhCategoryLabel(ed.category)+'</span>'+
      '<h2 class="deal-title">'+dhEscapeHtml(p.title)+'</h2>'+
      '<p class="deal-audience">'+dhEscapeHtml(ed.audience)+'</p>'+
      '<div class="price-row">'+
      (p.originalPrice != null && Number(p.originalPrice)>0 ? '<span class="original-price">'+dhFormatPrice(p.originalPrice)+'</span>' : '')+
      '<span class="sale-price">'+dhFormatPrice(p.salePrice)+'</span><span class="discount-badge">'+dhEscapeHtml(p.discountRate)+'%</span></div>'+
      '<p class="deal-check">'+dhEscapeHtml(ed.check)+'</p>'+
      '<span class="deal-cta">쿠팡에서 현재 가격 확인<span class="sr-only">: '+dhEscapeHtml(p.title)+' (새 창)</span></span></div></a>';
    card.querySelector(".deal-card-link").addEventListener("click",function(){
      dhTrack("select_item", {item_list_name:"goldbox_hotdeal", items:[dhItem(p)]});
      dhTrack("affiliate_click", {product_id:p.id, product_name:p.title, item_category:dhCategoryLabel(ed.category), link_domain:"link.coupang.com", displayed_price:p.salePrice, currency:"KRW"});
    });
    grid.appendChild(card);
  });
  if (products.length) dhTrack("view_item_list",{item_list_name:"goldbox_hotdeal", item_list_id:dhCategory, items:products.map(dhItem)});
}
function dhRenderCardsFromData(allProducts) {
  dhAllProducts = (Array.isArray(allProducts)?allProducts:[]).filter(function(p){return !p.ended;});
  dhRenderCategoryFilters();
  dhApplyFilters();
}
function dhRenderCards() {
  var admin = false;
  try {admin = sessionStorage.getItem("dh_admin_ok") === "1";} catch(e) {}
  if (admin) {dhRenderCardsFromData(dhGetProducts()); return;}
  dhFetchPublishedProducts().then(function(p){dhRenderCardsFromData(p.length ? p : dhGetProducts());});
}
function dhCheckAdminAccess() {
  try {
    if(new URLSearchParams(window.location.search).get("admin") === "1234") sessionStorage.setItem("dh_admin_ok","1");
    var b = document.getElementById("adminBtn");
    if(sessionStorage.getItem("dh_admin_ok") === "1" && b) b.hidden=false;
  } catch(e) {}
}
function dhTodayKST() {return new Date(Date.now()+9*3600000).toISOString().slice(0,10);}
function dhRenderPriceBasis() {
  fetch(window.DH_META_JSON_URL,{cache:"no-store"}).then(function(r){return r.ok?r.json():null;}).then(function(meta){
    if(!meta || !/^\d{4}-\d{2}-\d{2}$/.test(meta.updatedAt||"")) return;
    var parts=meta.updatedAt.split("-");
    var label=Number(parts[0])+"년 "+Number(parts[1])+"월 "+Number(parts[2])+"일";
    if(/^\d{2}:\d{2}:\d{2}$/.test(meta.updatedTime||"")) label+=" "+meta.updatedTime+" (한국 시간)";
    var basis=document.getElementById("priceBasis"), title=document.querySelector(".page-title"), stale=document.getElementById("staleNotice");
    var today=meta.updatedAt===dhTodayKST();
    if(basis){basis.textContent="가격 기준: "+label+(today?" (오늘 업데이트)":" · 현재 가격은 쿠팡에서 확인해 주세요");basis.hidden=false;}
    if(!today && title)title.textContent="추천 할인 상품";
    if(stale)stale.hidden=today;
  }).catch(function(){});
}
document.addEventListener("DOMContentLoaded",function(){
  var year=document.getElementById("year");if(year)year.textContent=new Date().getFullYear();
  dhCheckAdminAccess();dhRenderCards();dhRenderPriceBasis();
  var sort=document.getElementById("dealSort");
  if(sort)sort.addEventListener("change",function(){dhSort=sort.value;dhApplyFilters();dhTrack("deal_sort",{sort_order:dhSort});});
  var guide=document.getElementById("shoppingGuideLink");
  if(guide)guide.addEventListener("click",function(){dhTrack("select_content",{content_type:"shopping_guide",item_id:"buying_checklist"});});
});
