/* ══════ BOOKS_V1 繪本館・外掛（books-plug.js）══════
   由 db.js 最後面的 BOOKS_LOADER 自動載入，teacher.html／student.html 不用寫任何東西。
   · 繪本本身在 books.html，圖、朗讀音檔、書本資料在 picbook/ 資料夾。
   · 誰看得到：老師、你的學生（students 有這個帳號），和你開通過的會員（members.books 是 true）。
   · 老師後台：「教學」下拉多一個「📖 繪本館」，開新分頁；繪本館最下面有「繪本開通」名單。
   · 學生端：首頁右側多一張「繪本館」卡片。 */
(function(){
'use strict';
if (window.__BOOKS_PLUG__) return; window.__BOOKS_PLUG__ = true;
var isTeacher = /\/teacher(\.html)?$/.test(location.pathname);

if (isTeacher){
  var addMenu = function(){
    try{
      document.querySelectorAll('#tnav .tn-p').forEach(function(p){
        if (p.querySelector('[data-book-menu]')) return;
        var ref = p.querySelector('[data-py-menu]') || p.querySelector('button[data-id="hanzi"]') || p.querySelector('button[data-id="lessons"]'); if (!ref) return;
        var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-book-menu', '1');
        b.textContent = '📖 繪本館';
        b.addEventListener('click', function(ev){ ev.preventDefault(); ev.stopPropagation(); location.href = 'books.html'; /* SAMETAB_V2125 Quinn：「已經登入了，點進去繪本館為什麼還要登入一次？」——沒勾「記住我」的登入只在這個分頁有效，開新分頁就變成沒登入；改成同一頁打開 */ });
        ref.insertAdjacentElement('afterend', b);
      });
    }catch(x){}
  };
  addMenu();
  try { new MutationObserver(addMenu).observe(document.body, {childList:true, subtree:true}); } catch(e){}
  return;
}

/* 學生端 */
function L(o){ try { return (typeof LT === 'function') ? LT(o) : o.zh; } catch(e){ return o.zh; } }
function e(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function card(){
  return '<a class="card book-card" href="books.html" style="margin-top:10px;display:flex;align-items:center;gap:10px;text-decoration:none;color:inherit">'
    + '<span style="font-size:28px;width:32px;text-align:center">📖</span><span style="flex:1"><b>'
    + e(L({zh:'繪本館', cn:'绘本馆', en:'Picture books', vi:'Truyện tranh'})) + '</b><br><small class="muted">'
    + e(L({zh:'看故事、聽朗讀、認漢字', cn:'看故事、听朗读、认汉字', en:'Read stories and listen along', vi:'Đọc truyện, nghe đọc mẫu'}))
    + '</small></span><span class="btn btn-sm btn-accent">' + e(L({zh:'去看看', cn:'去看看', en:'Open', vi:'Mở'})) + '</span></a>';
}
function addCard(){
  try{
    var me = (typeof S !== 'undefined' && S) ? S.me : null;
    if (!me || me.id === '__preview') return;
    if (me.member && !(S.member && S.member.books === true)) return;   /* 會員要開通過才顯示 */
    var scr = document.getElementById('screen'); if (!scr || scr.querySelector('.book-card')) return;
    var side = scr.querySelector('.h-side'); if (side) side.insertAdjacentHTML('beforeend', card());
  }catch(x){}
}
var _home = window.renderHome;
if (typeof _home === 'function') window.renderHome = function(){ var r = _home.apply(this, arguments); addCard(); return r; };
addCard();
})();
