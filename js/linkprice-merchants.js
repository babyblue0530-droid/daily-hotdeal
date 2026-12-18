/* LinkPrice 머천트 승인 상태 (계정 A100704611)
   수익이 실제로 지급될 수 있는 제휴처만 사이트에 노출하기 위한 기준값입니다.
   승인완료/자동 승인된 제휴처만 approved 에 넣고, 목록에 없는 제휴처는 노출하지 않습니다.
   출처: https://ac.linkprice.net/merchants/cps (머천트 승인 상태) */
window.LP_MERCHANT_APPROVALS = {
  affiliateId: 'A100704611',
  checkedAt: '2026-12-18',
  source: 'https://ac.linkprice.net/merchants/cps',
  approved: {
    kkday: '승인완료',
    lotteon: '승인완료',
    himart: '승인완료',
    klook: '승인완료',
    cjbrand: '승인완료',
    agoda: '승인완료',
    gmarket: '승인완료',
    yanolja: '승인완료',
    yes24: '승인완료',
    auction: '승인완료',
    kbbook: '승인완료',
    soomgo: '승인완료',
    hmall: '승인완료',
    myrealtrip: '승인완료',
    wconcept: '승인완료',
    shockzkr: '자동 승인',
    socar: '자동 승인',
    tossshop: '자동 승인'
  },
  rejected: {
    ctrip: '승인거부',
    hotelskr: '승인거부',
    aliexpress: '승인거부'
  }
};
window.LP_isApprovedMerchant = function (code) {
  var map = window.LP_MERCHANT_APPROVALS && window.LP_MERCHANT_APPROVALS.approved;
  return !!(code && map && Object.prototype.hasOwnProperty.call(map, code));
};
