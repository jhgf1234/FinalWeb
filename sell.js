/* ===== sell.js : 책 팔기 (판매 신청 데모) =====
 * [A] estimate()  : 정가 x 등급 비율 - 상태 감점 (+ 절판 가산)로 예상 매입가 계산
 * [B] calc()      : 폼이 바뀔 때마다 가격/배지 갱신
 * [C] 신청        : 검증 -> localStorage('dasiSellList')에 저장 -> 목록 갱신
 * [D] 목록 렌더   : 삭제, 상태 표시(검수 대기)
 */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var won = function (n) { return n.toLocaleString('ko-KR') + '원'; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* [A] 매입가 규칙 (데모용 임의 기준) */
  var BASE = { '최상': 0.5, '상': 0.4, '중': 0.25 };            // 정가 대비 기본 비율
  var CUT = { under: { '없음': 0, '적음': 0.04, '보통': 0.08 }, wear: { '양호': 0, '약간': 0.03, '심함': 0.07 }, disc: { '없음': 0, '보통': 0.04, '심함': 0.08 } };
  function estimate(v) {
    var rate = BASE[v.grade] - CUT.under[v.under] - CUT.wear[v.wear] - CUT.disc[v.disc];
    if (v.oop) rate += 0.2;                                        // 절판 가산
    rate = Math.max(rate, 0.05);
    return { rate: rate, price: Math.max(Math.round(v.list * rate / 100) * 100, 500) };
  }
  function read() {
    return { title: $('sTitle').value.trim(), author: $('sAuthor').value.trim(), list: +$('sList').value || 0, cat: $('sCat').value,
             grade: $('sGrade').value, under: $('sUnder').value, wear: $('sWear').value, disc: $('sDisc').value, oop: $('sOop').checked };
  }

  /* [B] 실시간 계산 */
  function calc() {
    var v = read();
    if (!v.list) { $('sPrice').textContent = '0원'; $('sBasis').textContent = '정가를 입력하면 계산돼요.'; $('sBadges').innerHTML = ''; return null; }
    var e = estimate(v);
    $('sPrice').textContent = won(e.price);
    $('sBasis').textContent = '정가 ' + won(v.list) + ' × ' + Math.round(e.rate * 100) + '% (등급·밑줄·마모·변색을 반영' + (v.oop ? ', 절판 가산' : '') + ')';
    $('sBadges').innerHTML = '<span>등급 ' + esc(v.grade) + '</span><span>밑줄 ' + esc(v.under) + '</span><span>표지 ' + esc(v.wear) + '</span><span>변색 ' + esc(v.disc) + '</span>' + (v.oop ? '<span class="warn">절판</span>' : '');
    return e;
  }
  /* 예시로 채우기: 시연/테스트용 값을 한 번에 입력 */
  $('sFill').addEventListener('click', function () {
    $('sTitle').value = '밤의 도서관'; $('sAuthor').value = '이서윤'; $('sList').value = 15000;
    $('sCat').value = '소설'; $('sGrade').value = '상'; $('sUnder').value = '적음'; $('sWear').value = '약간'; $('sDisc').value = '없음';
    $('sOop').checked = false; $('sErr').textContent = ''; calc();
  });
  $('slForm').addEventListener('input', calc);
  $('slForm').addEventListener('change', calc);
  $('sPhoto').addEventListener('change', function () {            // 사진 미리보기 (파일은 저장하지 않음)
    var f = this.files && this.files[0], img = $('sPrev');
    if (img.src && img.src.indexOf('blob:') === 0) URL.revokeObjectURL(img.src);
    if (f && f.type.indexOf('image/') === 0) { img.src = URL.createObjectURL(f); img.hidden = false; } else { img.hidden = true; img.removeAttribute('src'); }
  });

  /* [C] 신청 */
  var list = [];
  try { list = JSON.parse(localStorage.getItem('dasiSellList') || '[]'); } catch (e) { list = []; }
  var save = function () { try { localStorage.setItem('dasiSellList', JSON.stringify(list)); } catch (e) {} };
  var timer;
  function toast(m) { var t = $('bkToast'); t.textContent = m; t.classList.add('show'); clearTimeout(timer); timer = setTimeout(function () { t.classList.remove('show'); }, 2200); }
  $('slForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var v = read(), err = '';
    if (!v.title) err = '책 제목을 입력해 주세요.';
    else if (!v.author) err = '저자를 입력해 주세요.';
    else if (!v.list || v.list < 1000) err = '정가는 1,000원 이상으로 입력해 주세요.';
    $('sErr').textContent = err;
    if (err) return;
    var e = estimate(v);
    list.unshift({ id: Date.now(), title: v.title, author: v.author, grade: v.grade, price: e.price, oop: v.oop, date: new Date().toLocaleDateString('ko-KR') });
    save(); render(); toast('판매 신청이 접수되었습니다');
    $('slForm').reset(); $('sPrev').hidden = true; calc();
  });

  /* [D] 목록 */
  function render() {
    $('sCount').textContent = list.length ? '(' + list.length + '건)' : '';
    $('sList2').innerHTML = list.length ? list.map(function (x) {
      return '<div class="sl-item"><div><b>' + esc(x.title) + '</b><small>' + esc(x.author) + ' · ' + esc(x.grade) + ' 등급' + (x.oop ? ' · 절판' : '') + ' · ' + esc(x.date) + ' 신청</small></div>' +
        '<div><b>' + won(x.price) + '</b> <span class="sl-stat">검수 대기</span> <button type="button" data-del="' + x.id + '">취소</button></div></div>';
    }).join('') : '<p class="sl-empty">아직 신청한 책이 없어요.</p>';
  }
  $('sList2').addEventListener('click', function (e) {
    var b = e.target.closest('[data-del]'); if (!b) return;
    list = list.filter(function (x) { return String(x.id) !== b.getAttribute('data-del'); });
    save(); render(); toast('신청을 취소했습니다');
  });
  render(); calc();
})();
