/* 이용약관 · 개인정보처리방침 팝업 (모든 페이지 공통) — 수업용 데모 문서입니다 */
(function () {
  var DOCS = {
    terms: {
      title: '이용약관',
      body:
        '<p style="color:#8a7a68;font-size:13px;margin-bottom:12px">※ 수업용 데모 사이트의 예시 약관입니다.</p>' +
        '<h5>제1조 (목적)</h5><p>이 약관은 다시책방(이하 "사이트")이 제공하는 중고 도서·문구 거래 서비스의 이용 조건과 절차, 이용자와 사이트의 권리·의무를 정하는 것을 목적으로 합니다.</p>' +
        '<h5>제2조 (회원가입)</h5><p>회원은 가입 양식에 따라 정보를 입력하고 약관에 동의하면 가입할 수 있습니다. 타인의 정보를 도용해서는 안 됩니다.</p>' +
        '<h5>제3조 (상품과 상태 등급)</h5><p>모든 상품은 직접 검수한 뒤 S·A·B 등급과 사진으로 안내합니다. 등급 기준과 다른 상품을 받은 경우 수령 후 7일 이내에 문의할 수 있습니다.</p>' +
        '<h5>제4조 (주문과 배송)</h5><p>3만 원 이상 주문은 무료배송이며, 미만일 때는 배송비 3,000원이 부과됩니다. 연말 등 택배 사정에 따라 배송이 지연될 수 있습니다.</p>' +
        '<h5>제5조 (이용자의 의무)</h5><p>이용자는 사이트 운영을 방해하는 행위, 타인에게 피해를 주는 게시물 작성을 해서는 안 됩니다. 방명록의 글은 운영 기준에 따라 정리될 수 있습니다.</p>' +
        '<h5>제6조 (약관의 변경)</h5><p>약관이 바뀌면 공지사항을 통해 미리 알립니다.</p>'
    },
    privacy: {
      title: '개인정보처리방침',
      body:
        '<p style="color:#8a7a68;font-size:13px;margin-bottom:12px">※ 수업용 데모 사이트의 예시 방침입니다. 실제 개인정보는 입력하지 마세요.</p>' +
        '<h5>1. 수집하는 항목</h5><p>회원가입 시 아이디, 비밀번호, 이름, 이메일, 휴대폰 번호를 수집합니다. 문의 시에는 이름과 연락처, 문의 내용을 수집할 수 있습니다.</p>' +
        '<h5>2. 이용 목적</h5><p>회원 확인, 주문과 배송 안내, 고객 문의 응대에만 사용하며 그 밖의 목적으로 쓰지 않습니다.</p>' +
        '<h5>3. 보관 방식</h5><p>이 데모 사이트는 서버 없이 동작하므로 정보가 이용자의 브라우저 저장소(localStorage)에만 저장됩니다. 비밀번호는 암호화(해시)해서 저장합니다.</p>' +
        '<h5>4. 보관 기간과 삭제</h5><p>회원 탈퇴 시 저장된 정보를 삭제합니다. 브라우저 저장소를 비우면 정보가 함께 삭제됩니다.</p>' +
        '<h5>5. 제3자 제공</h5><p>이용자의 동의 없이 개인정보를 외부에 제공하지 않습니다. 단, 방명록(Giscus)과 문의 폼(구글 폼)은 각 외부 서비스의 정책을 따릅니다.</p>' +
        '<h5>6. 문의</h5><p>개인정보 관련 문의는 고객센터를 이용해 주세요.</p>'
    }
  };
  var bg, box, ttl, body;
  function build() {
    if (bg) return;
    bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.style.display = 'none';
    bg.innerHTML = '<div class="modal" role="dialog" aria-modal="true" style="max-width:640px;position:relative">' +
      '<button class="x" type="button" aria-label="닫기">×</button><h4></h4><div class="doc-body" style="font-size:14.5px;line-height:1.7;color:#4a3a2b"></div>' +
      '<div style="margin-top:18px;text-align:right"><button type="button" class="btn btn-ghost doc-close">닫기</button></div></div>';
    document.body.appendChild(bg);
    box = bg.querySelector('.modal'); ttl = bg.querySelector('h4'); body = bg.querySelector('.doc-body');
    bg.addEventListener('click', function (e) { if (e.target === bg) close(); });
    bg.querySelector('.x').addEventListener('click', close);
    bg.querySelector('.doc-close').addEventListener('click', close);
    var st = document.createElement('style');
    st.textContent = '.doc-body h5{font-size:15px;margin:14px 0 4px;color:#2b2118}.doc-body p{margin:0}';
    document.head.appendChild(st);
  }
  function open(key) {
    var d = DOCS[key]; if (!d) return;
    build(); ttl.textContent = d.title; body.innerHTML = d.body; box.scrollTop = 0;
    bg.style.display = 'flex'; bg.querySelector('.doc-close').focus();
  }
  function close() { if (bg) bg.style.display = 'none'; }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-doc]');
    if (!a) return; e.preventDefault(); open(a.getAttribute('data-doc'));
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
