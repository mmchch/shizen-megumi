// 全ページ共通「上へ戻る」ボタン
// 使い方：各ページの </body> の直前に <script src="/to-top.js" defer></script> を1行入れる
(function () {
  var SHOW_AFTER = 500; // この px 数だけ下に進んだら表示

  var style = document.createElement('style');
  style.textContent =
    '#to-top{position:fixed;right:calc(16px + env(safe-area-inset-right,0px));bottom:calc(20px + env(safe-area-inset-bottom,0px));' +
    'z-index:95;width:48px;height:48px;margin:0;padding:0;box-sizing:border-box;border:1.5px solid #fff;border-radius:50%;' +
    'background:rgba(59,109,17,.88);color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.22);cursor:pointer;' +
    'display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent;' +
    'opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s,background .2s}' +
    '#to-top.show{opacity:1;visibility:visible}' +
    '#to-top:hover{background:#234209}' +
    '#to-top:focus-visible{outline:3px solid #639922;outline-offset:3px}' +
    '#to-top svg{display:block;width:22px;height:22px}' +
    // スマホでは、最下部の文字がボタンに隠れないようフッターの下に余白をとる
    '@media(max-width:768px){footer{padding-bottom:88px!important}}' +
    '@media print{#to-top{display:none}}';
  document.head.appendChild(style);

  var btn = document.createElement('button');
  btn.id = 'to-top';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'ページの一番上へ戻る');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7"/></svg>';
  document.body.appendChild(btn);

  btn.addEventListener('click', function () {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' });
  });

  function update() {
    btn.classList.toggle('show', window.scrollY > SHOW_AFTER);
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
