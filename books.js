/* ===== books.js : 중고도서 비교·담기 (Vanilla JS) =====
 * 구조 요약
 *  [A] BOOKS 더미 데이터        : 도서/등급별 옵션(가격·배송비·상태 속성)
 *  [B] art()                     : SVG 데이터 URL로 표지/책등/내지/모서리 이미지 생성
 *  [C] 상태 배지 / 가격 계산     : badges(), totalOf()
 *  [D] 목록 렌더 + 필터/정렬     : renderList()   ← 기능3, 기능2(정렬)
 *  [E] 상세 패널                 : openDetail(), renderDetail()   ← 기능1(뷰어), 기능2(등급 카드)
 *  [F] 장바구니                  : addToCart(), renderCart()      ← 기능3
 */
(function () {
  'use strict';

  /* ---------- [A] 더미 데이터 ---------- */
  // opt(): 등급별 옵션 생성 도우미. price=책값, ship=배송비, 나머지는 상태 속성
  function opt(price, ship, underline, coverWear, discoloration) {
    return { price: price, shippingFee: ship, underline: underline, coverWear: coverWear, discoloration: discoloration };
  }
  var BOOKS = [
    { id: 'k1', title: '밤의 도서관', author: '이서윤', cat: '소설', color: '#2f5d50', outOfPrint: false,
      options: { '최상': opt(9800, 3000, '없음', '양호', '없음'), '상': opt(7800, 3000, '적음', '양호', '없음'), '중': opt(5800, 3000, '보통', '약간', '보통') } },
    { id: 'k2', title: '천천히 걷는 법', author: '박도현', cat: '에세이', color: '#b5432c', outOfPrint: false,
      options: { '최상': opt(10500, 0, '없음', '양호', '없음'), '상': opt(8500, 2500, '적음', '약간', '없음') } },
    { id: 'k3', title: '작은 문장 수업', author: '최하윤', cat: '인문', color: '#6b4a2f', outOfPrint: false,
      options: { '상': opt(9200, 2500, '적음', '양호', '없음'), '중': opt(6900, 2500, '보통', '약간', '보통') } },
    { id: 'k4', title: '기초 통계학', author: '김민재', cat: '학습', color: '#3a3350', outOfPrint: false,
      options: { '최상': opt(15000, 3500, '없음', '양호', '없음'), '상': opt(11000, 3500, '적음', '양호', '없음'), '중': opt(8000, 3500, '보통', '심함', '보통') } },
    { id: 'k5', title: '절판 시집 모음', author: '한유리', cat: '시', color: '#7a3b52', outOfPrint: true,
      options: { '상': opt(22000, 3000, '없음', '약간', '보통'), '중': opt(16000, 3000, '적음', '심함', '심함') } },
    { id: 'k6', title: '낡은 일기장의 비밀', author: '정우성', cat: '소설', color: '#8a6a1f', outOfPrint: true,
      options: { '중': opt(13500, 0, '보통', '심함', '심함') } },
    { id: 'k7', title: '디자인의 기초', author: '오지안', cat: '학습', color: '#2a5f8a', outOfPrint: false,
      options: { '최상': opt(18000, 3000, '없음', '양호', '없음'), '상': opt(13500, 3000, '적음', '양호', '없음'), '중': opt(9900, 3000, '보통', '약간', '보통') } },
    { id: 'k8', title: '사라진 도시의 지도', author: '송가람', cat: '인문', color: '#4d6a3a', outOfPrint: true,
      options: { '최상': opt(30000, 3500, '없음', '양호', '없음'), '상': opt(24000, 3500, '적음', '약간', '보통') } },
    { id: 'k9', title: '퇴근 후 한 줄 일기', author: '윤서진', cat: '에세이', color: '#c9972b', outOfPrint: false,
      options: { '상': opt(6500, 0, '없음', '양호', '없음'), '중': opt(4500, 2500, '적음', '약간', '보통') } },
    { id: 'k10', title: '코딩 입문 노트', author: '강태오', cat: '학습', color: '#1f6f78', outOfPrint: false,
      options: { '최상': opt(14000, 3000, '없음', '양호', '없음'), '중': opt(7500, 3000, '보통', '약간', '보통') } }
  ];
  var GRADES = ['최상', '상', '중'];
  var PARTS = ['표지', '책등', '내지', '모서리'];

  /* ---------- 공통 도우미 ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var won = function (n) { return n.toLocaleString('ko-KR') + '원'; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var byId = function (id) { return BOOKS.filter(function (b) { return b.id === id; })[0]; };
  var grades = function (b) { return GRADES.filter(function (g) { return b.options[g]; }); };
  var totalOf = function (o) { return o.price + o.shippingFee; };       // [기능2] 배송비 포함 총액
  var cheapest = function (b) {                                          // 총액이 가장 낮은 등급
    return grades(b).sort(function (x, y) { return totalOf(b.options[x]) - totalOf(b.options[y]); })[0];
  };

  /* ---------- [B] 실물 이미지(SVG 데이터 URL) ---------- */
  var WEAR = { '양호': 0, '약간': 1, '심함': 2 };
  function dataUrl(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
  function scuffs(n, w, h, seed) {          // 상처/스크래치 선: 개수 n, 결정적 위치(seed)
    var s = '';
    for (var i = 0; i < n; i++) {
      var x = (seed * 37 + i * 53) % (w - 40) + 10, y = (seed * 19 + i * 71) % (h - 40) + 10;
      s += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + 22 + (i % 3) * 8) + '" y2="' + (y + 6 + (i % 4) * 5) + '" stroke="rgba(255,255,255,.55)" stroke-width="2"/>';
    }
    return s;
  }
  function stain(level, w, h) {             // 변색: 누렇게 번지는 얼룩
    if (!level) return '';
    var a = level === 2 ? .38 : .2;
    return '<ellipse cx="' + w * .72 + '" cy="' + h * .3 + '" rx="' + w * .28 + '" ry="' + h * .18 + '" fill="#a9741a" opacity="' + a + '"/>' +
           '<ellipse cx="' + w * .3 + '" cy="' + h * .78 + '" rx="' + w * .22 + '" ry="' + h * .12 + '" fill="#8a5a12" opacity="' + a + '"/>';
  }
  function art(book, o, part) {             // part: 표지|책등|내지|모서리
    var c = book.color, wear = WEAR[o.coverWear], disc = o.discoloration === '심함' ? 2 : o.discoloration === '보통' ? 1 : 0;
    var seed = book.id.length * 7 + book.title.length, F = 'font-family="Noto Serif KR,serif"', svg;
    if (part === '표지') {
      svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 320"><rect width="240" height="320" rx="6" fill="' + c + '"/>' +
        '<rect x="14" y="14" width="212" height="292" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2"/>' +
        '<text x="120" y="130" text-anchor="middle" ' + F + ' font-size="26" font-weight="900" fill="#fff">' + esc(book.title.length > 8 ? book.title.slice(0, 8) : book.title) + '</text>' +
        (book.title.length > 8 ? '<text x="120" y="162" text-anchor="middle" ' + F + ' font-size="26" font-weight="900" fill="#fff">' + esc(book.title.slice(8)) + '</text>' : '') +
        '<text x="120" y="270" text-anchor="middle" ' + F + ' font-size="15" fill="rgba(255,255,255,.85)">' + esc(book.author) + '</text>' +
        scuffs(wear * 5, 240, 320, seed) + stain(disc, 240, 320) + '</svg>';
    } else if (part === '책등') {
      svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 320"><rect width="120" height="320" fill="' + c + '"/>' +
        '<rect x="0" y="0" width="120" height="26" fill="rgba(0,0,0,.25)"/><rect x="0" y="294" width="120" height="26" fill="rgba(0,0,0,.25)"/>' +
        '<text transform="translate(68 160) rotate(90)" text-anchor="middle" ' + F + ' font-size="20" font-weight="900" fill="#fff">' + esc(book.title) + '</text>' +
        (wear ? '<line x1="22" y1="40" x2="26" y2="280" stroke="rgba(255,255,255,.5)" stroke-width="' + (wear + 1) + '"/>' : '') +
        scuffs(wear * 3, 120, 320, seed + 3) + stain(disc, 120, 320) + '</svg>';
    } else if (part === '내지') {
      var lines = '', n = 0;
      for (var y = 50; y < 290; y += 22) {
        lines += '<line x1="30" y1="' + y + '" x2="210" y2="' + y + '" stroke="#bdb09a" stroke-width="3"/>';
        // 밑줄: '적음'은 2줄, '보통'은 5줄 (빨간 밑줄)
        var hit = o.underline === '적음' ? [2, 5] : o.underline === '보통' ? [1, 3, 4, 6, 8] : [];
        if (hit.indexOf(n) >= 0) lines += '<line x1="40" y1="' + (y + 5) + '" x2="' + (130 + (n % 3) * 25) + '" y2="' + (y + 5) + '" stroke="#d94f3a" stroke-width="3"/>';
        n++;
      }
      svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 320"><rect width="240" height="320" fill="#fbf6e9"/>' +
        '<text x="30" y="32" ' + F + ' font-size="13" fill="#8a7a68">p.' + (40 + seed) + '</text>' + lines + stain(disc, 240, 320) + '</svg>';
    } else { // 모서리: 확대한 모서리. 마모가 심할수록 둥글게 닳고 접힘
      var r = [4, 22, 46][wear];
      svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" fill="#efe6d3"/>' +
        '<path d="M40 220 L40 ' + (40 + r) + ' Q40 40 ' + (40 + r) + ' 40 L220 40 L220 220 Z" fill="' + c + '"/>' +
        '<path d="M52 208 L52 ' + (52 + r * .8) + ' Q52 52 ' + (52 + r * .8) + ' 52 L208 52 L208 208 Z" fill="#fbf6e9" stroke="#d8ccb2" stroke-width="2"/>' +
        '<path d="M60 200 L60 ' + (60 + r * .6) + ' Q60 60 ' + (60 + r * .6) + ' 60 L200 60" fill="none" stroke="#e4d9c0" stroke-width="2"/>' +
        (wear === 2 ? '<polygon points="40,40 ' + (40 + r) + ',40 40,' + (40 + r) + '" fill="#d8ccb2"/>' : '') +
        scuffs(wear * 3, 240, 240, seed + 5) + stain(disc, 240, 240) + '</svg>';
    }
    return dataUrl(svg);
  }
  function describe(o, part) {              // 부위별 설명 문구
    var w = o.coverWear, d = o.discoloration;
    if (part === '표지') return '표지 마모: ' + w + ' · 변색: ' + d + '. ' + (w === '양호' ? '모서리 쓸림이 거의 없는 깨끗한 표지예요.' : w === '약간' ? '가볍게 쓸린 자국이 조금 있어요.' : '긁힘과 쓸림이 눈에 띄어요. 읽는 데는 지장 없어요.');
    if (part === '책등') return '책등 상태: ' + (w === '양호' ? '꺾임·갈라짐 없이 깨끗해요.' : w === '약간' ? '가는 주름이 한 줄 있어요.' : '주름과 색 바램이 있어요.');
    if (part === '내지') return '밑줄/필기: ' + o.underline + ' · 변색: ' + d + '. ' + (o.underline === '없음' ? '필기 없이 깨끗한 내지예요.' : o.underline === '적음' ? '연필 밑줄이 몇 군데 있어요.' : '밑줄이 곳곳에 있어요.');
    return '모서리: ' + (w === '양호' ? '각이 살아 있어요.' : w === '약간' ? '살짝 둥글게 닳았어요.' : '둥글게 닳고 접힌 부분이 있어요.');
  }

  /* ---------- [C] 상태 체크리스트 배지 ---------- */
  function badges(g, o) {
    var lvl = function (v, bad) { return v === bad ? 'bad' : v === '없음' || v === '양호' ? '' : 'warn'; };
    return '<span>등급 ' + esc(g) + '</span>' +
      '<span class="' + lvl(o.underline, '보통') + '">밑줄 ' + esc(o.underline) + '</span>' +
      '<span class="' + lvl(o.coverWear, '심함') + '">표지 ' + esc(o.coverWear) + '</span>' +
      '<span class="' + lvl(o.discoloration, '심함') + '">변색 ' + esc(o.discoloration) + '</span>';
  }

  /* ---------- 상태(State) ---------- */
  var cardGrade = {};      // 카드별로 선택된 등급 { bookId: '상' }
  var detail = { id: null, grade: null, part: '표지' };
  var cart = [];           // [{ id, grade, qty }]
  try { cart = JSON.parse(localStorage.getItem('dasiBooksCart') || '[]'); } catch (e) { cart = []; }
  var saveCart = function () { try { localStorage.setItem('dasiBooksCart', JSON.stringify(cart)); } catch (e) {} };
  // (페이지가 열릴 때 syncFromMain()으로 메인 장바구니와 맞춘다. 아래 [F] 참고)

  /* ---------- [D] 목록 렌더 + 필터/정렬 ---------- */
  function shownGrade(b) {                       // 카드에 표시할 등급: 필터 등급 > 직접 고른 등급 > 최저 총액 등급
    var fg = $('fGrade').value;
    if (fg && b.options[fg]) return fg;
    return cardGrade[b.id] && b.options[cardGrade[b.id]] ? cardGrade[b.id] : cheapest(b);
  }
  function filtered() {                          // [기능3] 검색어 + 장르 + 등급 + 절판 조건 조합
    var q = $('fQ').value.trim().toLowerCase(), cat = $('fCat').value, fg = $('fGrade').value, oop = $('fOop').checked;
    var list = BOOKS.filter(function (b) {
      return (!q || (b.title + b.author).toLowerCase().indexOf(q) >= 0) &&
             (!cat || b.cat === cat) && (!fg || b.options[fg]) && (!oop || b.outOfPrint);
    });
    var sort = $('fSort').value;                 // [기능2] 정렬
    var tot = function (b) { return totalOf(b.options[shownGrade(b)]); };
    var pr = function (b) { return b.options[shownGrade(b)].price; };
    if (sort === 'total') list.sort(function (a, b) { return tot(a) - tot(b); });       // 배송비 포함 낮은순
    if (sort === 'price') list.sort(function (a, b) { return pr(a) - pr(b); });
    if (sort === 'priceDesc') list.sort(function (a, b) { return pr(b) - pr(a); });
    return list;
  }
  function cardHtml(b) {
    var g = shownGrade(b), o = b.options[g];
    var chips = GRADES.map(function (x) {
      return '<button type="button" data-chip="' + b.id + '|' + x + '" class="' + (x === g ? 'on' : '') + '"' + (b.options[x] ? '' : ' disabled') + '>' + x + '</button>';
    }).join('');
    return '<article class="bk-card" id="card-' + b.id + '">' +
      '<div class="bk-im" data-open="' + b.id + '">' + (b.outOfPrint ? '<span class="bk-oop">절판</span>' : '') + '<img src="' + art(b, o, '표지') + '" alt="' + esc(b.title) + ' 표지"></div>' +
      '<div class="bk-in"><span class="bk-cat">' + esc(b.cat) + '</span><h4 data-open="' + b.id + '">' + esc(b.title) + '</h4><span class="bk-au">' + esc(b.author) + '</span>' +
      '<div class="bk-chips">' + chips + '</div>' +
      '<div class="bk-badges">' + badges(g, o) + '</div>' +
      '<div class="bk-price"><span>책값 ' + won(o.price) + '</span><span>배송비 ' + (o.shippingFee ? won(o.shippingFee) : '무료') + '</span><span class="bk-tot">총 ' + won(totalOf(o)) + '</span></div>' +
      '<div class="bk-acts"><button type="button" class="bk-detailbtn" data-open="' + b.id + '">상세·비교</button>' +
      '<button type="button" class="bk-quick" data-quick="' + b.id + '">빠른 담기</button></div></div></article>';
  }
  function renderList() {
    var list = filtered();
    $('bkGrid').innerHTML = list.map(cardHtml).join('');
    $('bkEmpty').hidden = list.length > 0;
    $('bkResult').textContent = '총 ' + list.length + '권' + ($('fSort').value === 'total' ? ' · 배송비 포함 총액 낮은 순' : '');
  }

  /* ---------- [E] 상세 패널 ---------- */
  function openDetail(id) {
    var b = byId(id);
    detail = { id: id, grade: shownGrade(b), part: '표지' };
    $('detailBg').hidden = false; renderDetail();
  }
  // 등급/부위가 바뀌면 이 함수 하나로 가격·총액·체크리스트·뷰어 이미지·담기 대상이 동시에 갱신됨
  function renderDetail() {
    var b = byId(detail.id), g = detail.grade, o = b.options[g];
    $('dTitle').textContent = b.title;
    $('dMeta').textContent = b.author + ' · ' + b.cat;
    $('dOop').hidden = !b.outOfPrint;
    // [기능1] 실물 뷰어: 탭 클릭 → 해당 부위 이미지/설명
    $('vTabs').innerHTML = PARTS.map(function (p) { return '<button type="button" data-part="' + p + '" class="' + (p === detail.part ? 'on' : '') + '">' + p + '</button>'; }).join('');
    $('vImg').src = art(b, o, detail.part); $('vImg').alt = b.title + ' ' + detail.part;
    $('vDesc').textContent = describe(o, detail.part);
    // [기능2] 등급별 비교 카드 (가로 3칸)
    $('dGrades').innerHTML = GRADES.map(function (x) {
      var ox = b.options[x];
      if (!ox) return '<button type="button" class="bk-gcard" disabled><b>' + x + '</b><small>재고 없음</small></button>';
      return '<button type="button" class="bk-gcard ' + (x === g ? 'on' : '') + '" data-grade="' + x + '"><b>' + x + '</b>' +
        '<small>책값 ' + won(ox.price) + '<br>배송비 ' + (ox.shippingFee ? won(ox.shippingFee) : '무료') + '</small><div class="bk-t">' + won(totalOf(ox)) + '</div></button>';
    }).join('');
    $('dBadges').innerHTML = badges(g, o);
    $('dSum').innerHTML = '선택: <b>' + esc(g) + '</b> 등급<br>책값 ' + won(o.price) + ' + 배송비 ' + (o.shippingFee ? won(o.shippingFee) : '무료') + ' = <b>총 ' + won(totalOf(o)) + '</b>';
    $('dAdd').textContent = '[' + g + '] ' + won(totalOf(o)) + ' 장바구니 담기';
  }

  /* ---------- [F] 장바구니 ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $('bkToast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2000);
  }
  /* 메인 장바구니(site.js의 DASI.cart)와 연결: 책+등급을 상품으로 등록하고 같은 수량으로 맞춘다 */
  var pid = function (l) { return l.id + '-' + l.grade; };
  function mirror(l, qty) {
    if (!window.DASI || !DASI.cart) return;
    var b = byId(l.id), o = b.options[l.grade];
    DASI.registerProduct({ id: pid(l), name: b.title + ' [' + l.grade + ']', cat: b.cat, color: b.color, price: o.price, old: 0, grade: l.grade });
    DASI.cart.put(pid(l), qty);
  }
  function syncFromMain() {                        // 메인 장바구니에서 이미 주문·삭제된 책은 이 목록에서도 뺀다
    if (!window.DASI || !DASI.cart) return;
    var main = DASI.cart.get();
    cart = cart.filter(function (l) { return main.some(function (i) { return i.id === pid(l); }); })
               .map(function (l) { var i = main.filter(function (x) { return x.id === pid(l); })[0]; l.qty = i.qty; return l; });
    saveCart();
  }
  function addToCart(id, grade) {                // 같은 책+등급이면 수량만 증가
    var line = cart.filter(function (l) { return l.id === id && l.grade === grade; })[0];
    if (line) line.qty++; else { line = { id: id, grade: grade, qty: 1 }; cart.push(line); }
    mirror(line, line.qty);
    saveCart(); renderCart(); toast('장바구니에 담겼습니다 (🛒에서 주문할 수 있어요)');
  }
  function renderCart() {
    var books = 0, ship = 0, count = 0;
    var html = cart.map(function (l, i) {
      var b = byId(l.id), o = b.options[l.grade];
      books += o.price * l.qty; ship += o.shippingFee * l.qty; count += l.qty;
      return '<div class="bk-line"><img src="' + art(b, o, '표지') + '" alt=""><div><h6>' + esc(b.title) + '</h6><small>[' + esc(l.grade) + '] 책값 ' + won(o.price) + ' + 배송비 ' + (o.shippingFee ? won(o.shippingFee) : '무료') + '</small>' +
        '<div class="bk-qty"><button type="button" data-dec="' + i + '" aria-label="수량 감소">−</button><span>' + l.qty + '</span><button type="button" data-inc="' + i + '" aria-label="수량 증가">+</button></div></div>' +
        '<div><button type="button" class="bk-rm" data-rm="' + i + '">삭제</button><div class="bk-sub">' + won(totalOf(o) * l.qty) + '</div></div></div>';
    }).join('');
    $('cList').innerHTML = html || '<p class="bk-cempty">담긴 책이 없어요.<br>마음에 드는 책을 담아 보세요.</p>';
    $('cBooks').textContent = won(books); $('cShip').textContent = won(ship); $('cTotal').textContent = won(books + ship);
    $('bkCount').textContent = count;            // 상단 장바구니 카운트
  }

  /* ---------- 이벤트 연결 (이벤트 위임) ---------- */
  ['fQ', 'fCat', 'fGrade', 'fOop', 'fSort'].forEach(function (id) {
    $(id).addEventListener(id === 'fQ' ? 'input' : 'change', renderList);   // 입력 즉시 필터링
  });
  $('bkGrid').addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-chip]'))) {                // 카드 안 등급 칩: 그 카드만 갱신(순서 유지)
      var p = t.getAttribute('data-chip').split('|'); cardGrade[p[0]] = p[1];
      if ($('fGrade').value) $('fGrade').value = '';            // 칩을 직접 고르면 등급 필터 해제
      var el = $('card-' + p[0]), tmp = document.createElement('div'); tmp.innerHTML = cardHtml(byId(p[0])); el.replaceWith(tmp.firstChild); return;
    }
    if ((t = e.target.closest('[data-quick]'))) { var b = byId(t.getAttribute('data-quick')); addToCart(b.id, shownGrade(b)); return; }  // 빠른 담기
    if ((t = e.target.closest('[data-open]'))) openDetail(t.getAttribute('data-open'));
  });
  $('vTabs').addEventListener('click', function (e) { var t = e.target.closest('[data-part]'); if (t) { detail.part = t.getAttribute('data-part'); renderDetail(); } });
  $('dGrades').addEventListener('click', function (e) {
    var t = e.target.closest('[data-grade]'); if (!t) return;
    detail.grade = t.getAttribute('data-grade'); cardGrade[detail.id] = detail.grade; renderDetail();
  });
  $('dAdd').addEventListener('click', function () { addToCart(detail.id, detail.grade); });   // 선택된 등급이 담김
  var closeDetail = function () { $('detailBg').hidden = true; renderList(); };
  $('dClose').addEventListener('click', closeDetail);
  $('detailBg').addEventListener('click', function (e) { if (e.target === this) closeDetail(); });
  $('openCart').addEventListener('click', function () { $('cartBg').hidden = false; });
  $('cClose').addEventListener('click', function () { $('cartBg').hidden = true; });
  $('cartBg').addEventListener('click', function (e) { if (e.target === this) this.hidden = true; });
  $('cList').addEventListener('click', function (e) {          // 수량 조절/삭제
    var t;
    var line;
    if ((t = e.target.closest('[data-inc]'))) { line = cart[+t.getAttribute('data-inc')]; line.qty++; mirror(line, line.qty); }
    else if ((t = e.target.closest('[data-dec]'))) { line = cart[+t.getAttribute('data-dec')]; if (line.qty > 1) { line.qty--; mirror(line, line.qty); } }
    else if ((t = e.target.closest('[data-rm]'))) { line = cart.splice(+t.getAttribute('data-rm'), 1)[0]; mirror(line, 0); }
    else return;
    saveCart(); renderCart();
  });
  $('cPay').addEventListener('click', function () { if (cart.length) location.href = 'cart.html'; else toast('담긴 책이 없어요'); });   // 주문은 메인 장바구니에서
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!$('detailBg').hidden) closeDetail(); $('cartBg').hidden = true; } });

  /* ---------- 초기화 ---------- */
  var cats = []; BOOKS.forEach(function (b) { if (cats.indexOf(b.cat) < 0) cats.push(b.cat); });
  $('fCat').innerHTML += cats.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('');
  syncFromMain();
  renderList(); renderCart();
})();
