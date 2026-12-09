/* QZQR_V2045 Quinn：「隨堂小考做完以後，在我的 PPT 那邊出現 QR code，讓學生登入進去自己做聽寫考試」
   學生掃 student.html?quiz=小考id → 登入（還沒登入就先出登入畫面）→ 資料載完自動開始這份小考 */
(function(){
  var id = '';
  try { id = new URLSearchParams(location.search).get('quiz') || ''; } catch(e){}
  try { if (id) sessionStorage.setItem('qna-quiz-go', id); else id = sessionStorage.getItem('qna-quiz-go') || ''; } catch(e){}
  if (!id) return;
  var ok = 0, tries = 0;
  function clear(){ try { sessionStorage.removeItem('qna-quiz-go'); } catch(e){}
    try { var u = new URL(location.href); u.searchParams.delete('quiz'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch(e){} }
  function say(m){ try { toast(m); } catch(e){ alert(m); } }
  function tick(){
    tries++;
    var ready = false;
    try {
      var app = document.getElementById('app');
      ready = !!(S && S.me && !S.preview && app && !app.classList.contains('hide') && !document.getElementById('app-loading'));
    } catch(e){}
    if (!ready){ ok = 0; if (tries < 1200) setTimeout(tick, 500); return; } /* 沒登入就一直等（最多 10 分鐘） */
    if (++ok < 3){ setTimeout(tick, 500); return; }
    clear();
    var qz = (S.quizzes || []).find(function(x){ return x && x.id === id; });
    if (!qz){ say('找不到這份小考，可能還沒指派給你，請跟老師說。'); return; }
    try { if (typeof assignedToMe === 'function' && !assignedToMe(qz)){ say('這份小考沒有指派給你，請跟老師說。'); return; } } catch(e){}
    var done = (S.quizResults || []).some(function(r){ return r && r.quiz_id === id; });
    if (done){ say('這份小考你已經考過了。'); return; }
    try { H.startQuiz(id); } catch(e){ say('開不了小考，請到「作業」頁再試一次。'); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(tick, 800); });
  else setTimeout(tick, 800);
})();
