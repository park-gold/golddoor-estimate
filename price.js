/* 금문 공용 단가표 — 견적기(index.html)와 3D 쇼룸(showroom/index.html)이 함께 씁니다.
   단가를 바꿀 때는 이 파일만 고치면 두 화면에 같이 반영됩니다. (단위: 원, 부가세 별도) */
(function(){
var DOORS = [
  {
    id: 'slim3',
    name: '슬림3연동도어',
    tag: '3연동 · 개방감',
    desc: '초슬림 알루미늄 프레임으로 넓고 세련된 현관 연출',
    ruleText: '※ 넓이 1,400mm까지 기본가 (초과 시 100mm당 +5만원)',
    baseWidth: 1400,
    maxWidth: 1900,
    base: 680000,
    enabled: true,
    custom: false
  },
  {
    id: 'oneslide',
    name: '원슬라이딩도어',
    tag: '모던 · 최대 1350',
    desc: '분할 없는 통유리 디자인으로 인테리어 효과 극대화',
    ruleText: '※ 전체 프레임 폭 최대 1,350mm',
    baseWidth: 1350,
    maxWidth: 1350,
    base: 680000,
    enabled: true,
    custom: false
  },
  {
    id: 'asym',
    name: '비대칭양개도어(유압)',
    tag: '유압경첩 · 여닫이',
    desc: '부드러운 유압 자동복귀 경첩 적용, 큰 짐 이동이 편리한 양개 도어',
    ruleText: '※ 넓이 1,400mm까지 기본가 (초과 시 추가금 적용)',
    baseWidth: 1400,
    maxWidth: 1900,
    base: 1150000,
    enabled: true,
    custom: false
  },
  {
    id: 'swing',
    name: '스윙도어',
    tag: '양방향 · 최대 1350',
    desc: '앞뒤 양방향 개폐 및 90도 고정 기능으로 좁은 현관 동선 확보',
    ruleText: '※ 전체 프레임 폭 최대 1,350mm',
    baseWidth: 1350,
    maxWidth: 1350,
    base: 1150000,
    enabled: true,
    custom: false
  },
  {
    id: 'auto3',
    name: '3연동자동문',
    tag: '스마트 · 초슬림',
    desc: '터치·센서 자동 개폐로 양손에 짐이 있어도 편리한 출입',
    ruleText: '※ 넓이 1,400mm까지 기본가 (초과 시 추가금 적용)',
    baseWidth: 1400,
    maxWidth: 1900,
    base: 1700000,
    enabled: true,
    custom: false
  },
  {
    id: 'auto1',
    name: '원슬라이딩자동문',
    tag: '프리미엄 · 자동',
    desc: '부드러운 저소음 구동과 탁 트인 시야의 하이엔드 자동문',
    ruleText: '※ 넓이 1,400mm까지 기본가 (초과 시 추가금 적용)',
    baseWidth: 1400,
    maxWidth: 1900,
    base: 1500000,
    enabled: true,
    custom: false
  },
  {
    id: 'folding',
    name: '폴딩도어',
    tag: '완전개방 · 다용도',
    desc: '도어를 한쪽으로 접어 현관 공간을 100% 개방 가능',
    ruleText: '※ 1짝(door)당 가격 · 짝수를 선택하세요',
    baseWidth: 1400,
    maxWidth: 1900,
    base: 350000,
    enabled: true,
    custom: false
  }
];

var WIDTHS = [
  { id: 'w1350', name: '1,350mm 이하', sub: '원슬라이딩·스윙 최대 규격', maxMm: 1350, add: 0, enabled: true, custom: false },
  { id: 'w1400', name: '1,351 ~ 1,400mm', sub: '슬림3연동·비대칭양개(유압) 기본', maxMm: 1400, add: 0, enabled: true, custom: false },
  { id: 'w1500', name: '1,401 ~ 1,500mm', sub: '1,400mm 초과 (+100mm)', maxMm: 1500, add: 50000, enabled: true, custom: false },
  { id: 'w1600', name: '1,501 ~ 1,600mm', sub: '1,400mm 초과 (+200mm)', maxMm: 1600, add: 100000, enabled: true, custom: false },
  { id: 'w1700', name: '1,601 ~ 1,700mm', sub: '1,400mm 초과 (+300mm)', maxMm: 1700, add: 150000, enabled: true, custom: false },
  { id: 'w1800', name: '1,701 ~ 1,800mm', sub: '1,400mm 초과 (+400mm)', maxMm: 1800, add: 200000, enabled: true, custom: false }
];

var GLASSES = [
  { id: 'clear', category: '투명계열', name: '투명 강화유리', add: 0, enabled: true, custom: false },
  { id: 'bronze', category: '투명계열', name: '브론즈 강화유리', add: 30000, enabled: true, custom: false },
  { id: 'dark', category: '투명계열', name: '다크그레이 강화유리', add: 50000, enabled: true, custom: false },
  { id: 'aqua', category: '불투명계열', name: '아쿠아 강화유리', add: 30000, enabled: true, custom: false },
  { id: 'gobang', category: '불투명계열', name: '고방 강화유리', add: 30000, enabled: true, custom: false },
  { id: 'bronze_satin', category: '불투명계열', name: '브론즈사틴 강화유리', add: 50000, enabled: true, custom: false },
  { id: 'clear_satin', category: '불투명계열', name: '투명사틴 강화유리', add: 50000, enabled: true, custom: false },
  { id: 'moru', category: '불투명계열', name: '모루 강화유리', add: 50000, enabled: true, custom: false },
  { id: 'fluted', category: '불투명계열', name: '플루트 강화유리', add: 80000, enabled: true, custom: false }
];

var COLORS = [
  { id: 'white', name: '화이트 (무광)', hex: '#F8FAFC', border: '#CBD5E1', add: 0, enabled: true, custom: false },
  { id: 'black', name: '블랙 (무광)', hex: '#1E293B', border: '#1E293B', add: 0, enabled: true, custom: false },
  { id: 'champagne', name: '샴페인골드', hex: '#D4AF37', border: '#B4941F', add: 0, enabled: true, custom: false },
  { id: 'gray', name: '다크그레이', hex: '#475569', border: '#334155', add: 0, enabled: true, custom: false }
];


var GOLD_ADD = { slim3: 100000, oneslide: 50000 };   // 샴페인골드 추가금(나머지 도어는 '추가금 상담')
var GOSI_ADD = 50000;                                // 고시 추가
window.GD_PRICE = { doors: DOORS, widths: WIDTHS, glasses: GLASSES, colors: COLORS, goldAdd: GOLD_ADD, gosiAdd: GOSI_ADD };
})();
