/* BOOKSBTN_V1 教師後台「小小繪本館」圖示鈕（開新分頁）。
   跟 slides-btn.js 一樣是獨立外掛，由 db.js 的 BOOKS_LOADER 自動載入，teacher.html 不用改。 */
(function(){
  function add(){
    if(document.getElementById("books-btn")) return true;
    var box = document.querySelector(".tb-ic"); if(!box) return false;
    var a = document.createElement("a");
    a.id = "books-btn"; a.href = "books.html"; a.target = "qnaBooks"; a.rel = "noopener";
    a.className = "btn btn-sm btn-ghost"; a.title = "小小繪本館（開新分頁）"; a.setAttribute("aria-label", "小小繪本館");
    a.innerHTML = '<svg class="tb-svg" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5C4.5 4.2 8 4 12 6c4-2 7.5-1.8 10-.5V19c-2.5-1.3-6-1.5-10 .5-4-2-7.5-1.8-10-.5Z"/><path d="M12 6v13.5"/></svg>';
    var s = document.getElementById("slides-btn");
    if(s && s.parentNode === box) box.insertBefore(a, s.nextSibling); else box.insertBefore(a, box.firstChild);
    return true;
  }
  if(!add()){ var n = 0, t = setInterval(function(){ if(add() || ++n > 40) clearInterval(t); }, 250); }
  function watch(){ add(); try { new MutationObserver(function(){ if(!document.getElementById("books-btn")) add(); }).observe(document.body, {childList: true, subtree: true}); } catch(e){} }
  if(document.body) watch(); else document.addEventListener("DOMContentLoaded", watch);
})();
