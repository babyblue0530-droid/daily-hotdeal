/* Independent LinkPrice section. Source prices are not checkout guarantees. */
(function () {
  'use strict';
  function text(tag, cls, value) { var el=document.createElement(tag); el.className=cls||''; el.textContent=value; return el; }
  function money(value) { return Number(value).toLocaleString('ko-KR')+'원'; }
  function track(name, params) { if(typeof window.gtag==='function') window.gtag('event',name,params); }
  function allowed(raw) {
    try {
      var url=new URL(raw);
      if(url.protocol!=='https:'||url.hostname!=='click.linkprice.com'||url.searchParams.get('a')!=='A100704611') return false;
      // 승인완료/자동 승인된 제휴처만 수익이 지급되므로, 승인 목록에 있는 머천트만 노출합니다.
      var code=url.searchParams.get('m')||'';
      return typeof window.LP_isApprovedMerchant==='function'&&window.LP_isApprovedMerchant(code);
    } catch(e) { return false; }
  }
  function render(data) {
    var grid=document.getElementById('otherDealGrid'), state=document.getElementById('otherDealState');
    if(!grid) return;
    var products=(Array.isArray(data.products)?data.products:[]).filter(function(p){return !p.ended&&p.name&&Number(p.price)>0&&allowed(p.affiliateUrl);});
    grid.replaceChildren();
    var basis=document.getElementById('otherPriceBasis');
    if(basis&&data.checkedAt) {
      var date=new Date(data.checkedAt);
      if(!isNaN(date)) {
        basis.textContent='가격 기준: '+date.toLocaleString('ko-KR',{timeZone:'Asia/Seoul',hour12:false})+' (한국 시간) · 링크프라이스 BEST 표시 가격';
        var today=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Seoul'});
        if(today!==date.toLocaleDateString('en-CA',{timeZone:'Asia/Seoul'})) basis.textContent+=' · 지난 기준의 가격입니다';
      }
    }
    products.forEach(function(p) {
      var card=text('article','deal-card',''); card.dataset.productId=p.id;
      var link=document.createElement('a'); link.className='other-deal-link'; link.href=p.affiliateUrl; link.target='_blank'; link.rel='noopener sponsored nofollow';
      var wrap=text('div','deal-img-wrap',''), image=document.createElement('img');
      if(/^https:\/\//.test(p.image)) image.src=p.image;
      image.alt=p.name; image.loading='lazy'; image.width=212; image.height=212; wrap.appendChild(image);
      var info=text('div','deal-info','');
      info.append(text('span','deal-category',p.merchant+' · '+p.category),text('h3','deal-title',p.name));
      var prices=text('div','price-row','');
      if(Number(p.originalPrice)>Number(p.price)) prices.appendChild(text('span','original-price',money(p.originalPrice)));
      prices.appendChild(text('span','sale-price',money(p.price)));
      info.appendChild(prices);
      var check=p.category==='식품'?'수량·선택 옵션·배송비를 확인하세요.':p.category==='뷰티'?'용량·구성·성분을 확인하세요.':p.category==='게임'?'기종·게임 구성·출고일을 확인하세요.':'모델·구성품·배송 및 설치 조건을 확인하세요.';
      info.appendChild(text('p','deal-check',check));
      var cta=text('span','deal-cta',p.merchant+'에서 현재 가격 확인');
      cta.appendChild(text('span','sr-only',': '+p.name+' (새 창)')); info.appendChild(cta);
      link.append(wrap,info); card.appendChild(link); grid.appendChild(card);
      link.addEventListener('click',function(){track('affiliate_click',{affiliate_network:'linkprice',merchant:p.merchant,product_id:p.id,product_name:p.name,item_category:p.category,link_domain:'click.linkprice.com',displayed_price:p.price,currency:'KRW'});});
    });
    state.textContent=products.length?'롯데온·하이마트 '+products.length+'개 · 쿠팡 상품 목록과 별도로 제공됩니다.':'현재 표시할 제휴 상품이 없습니다.';
    if(products.length) track('view_item_list',{item_list_name:'linkprice_hotdeal',items:products.map(function(p){return {item_id:p.id,item_name:p.name,item_brand:p.merchant,item_category:p.category,price:p.price,currency:'KRW'};})});
  }
  document.addEventListener('DOMContentLoaded',function(){
    fetch('linkprice-products.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw Error('load');return r.json();}).then(render).catch(function(){var state=document.getElementById('otherDealState');if(state)state.textContent='다른 쇼핑몰 상품을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';});
  });
})();
