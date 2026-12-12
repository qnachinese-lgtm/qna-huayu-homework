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
    + '.topbar.ez-tight .ez-lb{font-size:10.5px;margin:1px 0 0;line-height:1;font-weight:600}.topbar.ez-tight .ez-has{flex-direction:column;justify-content:center;gap:0;height:auto!important;min-height:36px;padding:3px 7px!important;min-width:44px}'
    + '.topbar.ez-icon .ez-lb{display:none}.topbar.ez-icon .ez-has{padding-left:9px!important;padding-right:9px!important;min-width:36px;justify-content:center}'
    + '#py-les-card{display:none!important}'
    + '.ez-h{font-weight:800;font-size:15px;color:#1E4C86;margin:16px 0 8px;display:flex;align-items:baseline;gap:10px}.ez-h small{font-weight:400;font-size:12.5px;color:#7a879c}';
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
  /* 字放上去以後，如果上面那排被擠到換行，就把字藏起來（只剩圖示） */
  function wrappedTb(tb) {
    var bs = [].slice.call(tb.querySelectorAll('.ez-has')); if (!bs.length) return false;
    var top = bs[0].getBoundingClientRect().top;
    return [].slice.call(tb.querySelectorAll('button, a')).some(function (b) { var r = b.getBoundingClientRect(); return r.width && Math.abs(r.top - top) > 24; });
  }
  function fit() {
    var tb = document.querySelector('.topbar'); if (!tb) return;
    tb.classList.remove('ez-tight', 'ez-icon');
    if (!wrappedTb(tb)) return;
    tb.classList.add('ez-tight'); if (!wrappedTb(tb)) return;
    tb.classList.remove('ez-tight'); tb.classList.add('ez-icon');
  }
  /* 首頁：數字那一排、按鈕那一排各加一個小標題，知道它們是什麼 */
  function dash() {
    var w = document.getElementById('dt-wrap'); if (!w) return;
    var st = w.querySelector('.dt-stats'); if (st && !w.querySelector('.ez-h-st')) st.insertAdjacentHTML('beforebegin', '<div class="ez-h ez-h-st">📊 數字一覽<small>點數字會跳到那一頁</small></div>');
    var ac = w.querySelector('.dt-acts'); if (ac && !w.querySelector('.ez-h-ac')) ac.insertAdjacentHTML('beforebegin', '<div class="ez-h ez-h-ac">🧰 其他常用</div>');
  }
  var t = 0;
  function start() { label(); fit(); dash(); addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fit, 120); }); try { new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { label(); fit(); dash(); }, 80); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
