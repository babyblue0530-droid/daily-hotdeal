/* Only account-approved, in-date campaigns with real affiliate links are shown. */
(function () {
  'use strict';
  function node(tag, cls, value) { var n=document.createElement(tag); n.className=cls||''; n.textContent=value||''; return n; }
  function todayKST() { return new Date(Date.now()+9*3600000).toISOString().slice(0,10); }
  function valid(e, day) {
    // 승인완료/자동 승인된 제휴처만 수익이 지급되므로, 승인 목록에 있는 머천트만 노출합니다.
    if(typeof window.LP_isApprovedMerchant!=='function'||!window.LP_isApprovedMerchant(e&&e.merchantCode)) return false;
    if(!e||e.approved!==true||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(e.startDate||'')||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(e.endDate||'')) return false;
    if(e.startDate>day||e.endDate<day) return false;
    try { var u=new URL(e.affiliateUrl), target=new URL(u.searchParams.get('tu'));
      return u.protocol==='https:'&&['bestmore.net','click.linkprice.com'].includes(u.hostname)&&u.pathname==='/click.php'&&u.searchParams.get('a')==='A100704611'&&u.searchParams.get('m')===e.merchantCode&&target.protocol==='https:'&&({kkday:'www.kkday.com',himart:'www.e-himart.co.kr'})[e.merchantCode]===target.hostname;
    } catch(err) { return false; }
  }
  function track(name, params) { if(typeof window.gtag==='function') window.gtag('event',name,params); }
  function render(data) {
    var grid=document.getElementById('affiliateEventGrid'), state=document.getElementById('affiliateEventState');
    if(!grid) return;
    var events=(Array.isArray(data.events)?data.events:[]).filter(function(e){return valid(e,todayKST());});
    grid.replaceChildren();
    state.textContent=events.length?'진행 중인 할인코드·기획전 '+events.length+'개':'현재 진행 중인 제휴 행사가 없습니다.';
    var basis=document.getElementById('affiliateEventBasis'), checked=new Date(data.checkedAt);
    if(basis&&!isNaN(checked)) basis.textContent='확인 시각: '+checked.toLocaleString('ko-KR',{timeZone:'Asia/Seoul',hour12:false})+' (한국 시간) · 링크프라이스 행사 안내 기준';
    events.forEach(function(e){
      var card=node('article','affiliate-event-card',''); card.dataset.eventId=e.id;
      card.appendChild(node('span','deal-category',e.merchant+' · '+(e.codes?'할인코드':'기획전')));
      card.appendChild(node('h3','affiliate-event-title',e.title));
      card.appendChild(node('p','affiliate-event-benefit',e.benefit));
      card.appendChild(node('p','affiliate-event-period','사용 기간: '+e.startDate+' ~ '+e.endDate+' (한국 시간)'));
      if(e.codes) e.codes.forEach(function(c){
        var row=node('div','affiliate-code-row',''), label=node('p','affiliate-code-condition',c.condition), code=node('code','affiliate-code',c.code), button=node('button','affiliate-copy','코드 복사');
        button.type='button'; button.setAttribute('aria-label',c.code+' 할인코드 복사');
        button.addEventListener('click',function(){
          if(!navigator.clipboard){button.textContent='코드를 직접 복사해 주세요';return;}
          navigator.clipboard.writeText(c.code).then(function(){button.textContent='복사 완료';track('coupon_copy',{coupon:c.code,merchant:e.merchant,campaign_id:e.id});}).catch(function(){button.textContent='코드를 직접 복사해 주세요';});
        });
        row.append(label,code,button);card.appendChild(row);
      });
      if(e.highlights){var benefits=node('ul','affiliate-event-highlights','');e.highlights.forEach(function(h){benefits.appendChild(node('li','',h));});card.appendChild(benefits);}
      var conditions=node('ul','affiliate-event-conditions','');(e.conditions||[]).forEach(function(c){conditions.appendChild(node('li','',c));});card.appendChild(conditions);
      if(e.excludedProductsUrl){try{var excluded=new URL(e.excludedProductsUrl);if(excluded.protocol==='https:'&&excluded.hostname==='docs.google.com'){var exclusions=node('a','affiliate-exclusions','쿠폰 미적용 상품 목록 확인 (새 창)');exclusions.href=excluded.href;exclusions.target='_blank';exclusions.rel='noopener noreferrer';card.appendChild(exclusions);}}catch(err){}}
      var link=node('a','deal-cta affiliate-event-link',e.merchant+'에서 행사 확인');link.href=e.affiliateUrl;link.target='_blank';link.rel='noopener sponsored nofollow';link.appendChild(node('span','sr-only',': '+e.title+' (새 창)'));
      link.addEventListener('click',function(){track('affiliate_click',{affiliate_network:'linkprice',merchant:e.merchant,campaign_id:e.id,link_domain:new URL(e.affiliateUrl).hostname,content_type:'promotion'});});
      card.appendChild(link);grid.appendChild(card);
    });
  }
  document.addEventListener('DOMContentLoaded',function(){
    fetch('linkprice-events.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw Error('load');return r.json();}).then(function(data){render(data);setInterval(function(){render(data);},60000);}).catch(function(){var s=document.getElementById('affiliateEventState');if(s)s.textContent='행사를 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';});
  });
})();
