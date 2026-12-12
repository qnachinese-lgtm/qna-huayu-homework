/* ══════ EASY_V1 後台好懂一點（easy.js）══════
   Quinn：「整個老師後台，每一個區域都要改好懂一點」
   第一步：上面那排只有圖示的按鈕，旁邊加上字（投影片、拼音練習、繪本館、搜尋、垃圾桶、常用連結），
   不用再猜圖示是什麼。螢幕太窄放不下時，字會自動藏起來，只剩圖示（滑鼠移過去還是有說明）。
   由 db.js 的 EASY_LOADER 自動載入，teacher.html／teacher-app.js 不用寫任何東西。這一段請保留。 */
(function () {
  if (!/\/teacher(\.html)?$/.test(location.pathname)) return;
  var MAP = [
    [function (b) { return b.id === 'slides-btn'; }, '投影片'],
    [function (b) { return b.id === 'pinyin-btn'; }, '拼音練習'],
    [function (b) { return b.id === 'books-btn'; }, '繪本館'],
    [function (b) { return /^全站搜尋/.test(b.title || ''); }, '搜尋'],
    [function (b) { return /^垃圾桶/.test(b.title || ''); }, '垃圾桶'],
    [function (b) { return /^常用網站/.test(b.title || ''); }, '常用連結']
  ];
  var css = document.createElement('style');
  css.textContent = '.topbar .ez-lb{font-size:13px;font-weight:600;margin-left:5px;white-space:nowrap;letter-spacing:.02em}'
    + '.topbar .ez-has{display:inline-flex!important;align-items:center;width:auto!important;padding-left:10px!important;padding-right:11px!important}'
    + '@media(max-width:1599px){.topbar .ez-lb{display:none}.topbar .ez-has{padding-left:revert!important;padding-right:revert!important}}';
  document.head.appendChild(css);
  function label() {
    var tb = document.querySelector('.topbar'); if (!tb) return;
    tb.querySelectorAll('button, a').forEach(function (b) {
      if (b.querySelector('.ez-lb')) return;
      for (var i = 0; i < MAP.length; i++) {
        if (MAP[i][0](b)) {
          if (b.id === 'pinyin-btn') b.textContent = '';
          var s = document.createElement('span'); s.className = 'ez-lb'; s.textContent = MAP[i][1];
          if (b.id === 'pinyin-btn') { var ic = document.createElement('span'); ic.textContent = 'ā'; ic.style.fontFamily = "'Times New Roman',Times,serif"; ic.style.fontSize = '17px'; b.appendChild(ic); }
          b.appendChild(s); b.classList.add('ez-has'); break;
        }
      }
    });
  }
  var t = 0;
  function start() { label(); try { new MutationObserver(function () { clearTimeout(t); t = setTimeout(label, 80); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
