/* SPLASH_V1 Quinn：「如果網頁跑的時候，可以出現類似這樣的畫面可以嗎」（參考小小繪本館的開場畫面）
   每一頁 <body> 一開始就放這支：畫面中間「美」字方塊＋這一頁的名字＋美娟華語工作室 · QNA CHINESE＋跑動的進度條。
   網頁載入好就淡出；最多 8 秒一定收起來。放在 iframe 裡（例如批改左右分割）不顯示。 */
(function(){
  try { if (window.top !== window) return; } catch(e){ return; }
  var me = document.currentScript, name = (me && me.getAttribute('data-t')) || '美娟華語';
  var css = document.createElement('style');
  css.textContent = '#qsp{position:fixed;inset:0;z-index:2147483600;display:flex;flex-direction:column;align-items:center;justify-content:center;'
    + 'background:linear-gradient(180deg,#EAF1FA 0%,#F2F2F0 45%,#F6F3EC 100%);transition:opacity .35s ease;font-family:"Noto Serif TC","Songti TC","PMingLiU","Times New Roman",serif}'
    + '#qsp.out{opacity:0;pointer-events:none}'
    + '#qsp .q1{width:80px;height:80px;border-radius:18px;background:#1E4C86;color:#fff;display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:700;box-shadow:0 12px 30px rgba(30,76,134,.22)}'
    + '#qsp .q2{margin-top:26px;font-size:32px;font-weight:700;letter-spacing:6px;color:#1E4C86;text-indent:6px}'
    + '#qsp .q3{margin-top:14px;font-size:15px;letter-spacing:3px;color:#7A8BA3;text-indent:3px}'
    + '#qsp .q4{margin-top:30px;width:174px;height:3px;border-radius:3px;background:#DCE5F1;overflow:hidden;position:relative}'
    + '#qsp .q4 i{position:absolute;top:0;left:-40%;width:40%;height:100%;border-radius:3px;background:#1E4C86;animation:qspRun 1.2s ease-in-out infinite}'
    + '@keyframes qspRun{0%{left:-40%}100%{left:100%}}'
    + '@media (max-width:600px){#qsp .q1{width:64px;height:64px;font-size:32px;border-radius:15px}#qsp .q2{font-size:25px;letter-spacing:4px}#qsp .q3{font-size:12.5px;letter-spacing:2px}}'
    + '@media print{#qsp{display:none!important}}';
  (document.head || document.documentElement).appendChild(css);
  var d = document.createElement('div'); d.id = 'qsp'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = '<div class="q1">美</div><div class="q2"></div><div class="q3">美娟華語工作室 · QNA CHINESE</div><div class="q4"><i></i></div>';
  d.querySelector('.q2').textContent = name;
  (document.body || document.documentElement).appendChild(d);
  var t0 = Date.now(), done = false;
  function hide(){ if (done) return; done = true; var w = Math.max(0, 450 - (Date.now() - t0));
    setTimeout(function(){ d.classList.add('out'); setTimeout(function(){ try { d.remove(); } catch(e){} }, 400); }, w); }
  /* SPLASH2_V2266 Quinn：「跑的時候是這樣ㄟ」（白底只有轉圈圈）——有 #app／#gate 的頁面，等後台或登入畫面真的出現才收；其他頁面等載入完。最多 12 秒 */
  var gs = 0;
  function vis(e){ return !!e && !e.classList.contains('hide') && getComputedStyle(e).display !== 'none' && e.offsetHeight > 0; }
  function ready(){ var a = document.getElementById('app'), g = document.getElementById('gate');
    if (!a && !g) return document.readyState === 'complete';
    if (vis(a)) return true;
    if (vis(g)){ gs = gs || Date.now(); return Date.now() - gs > 700; }
    gs = 0; return false; }
  var iv = setInterval(function(){ if (ready()){ clearInterval(iv); setTimeout(hide, 150); } }, 120);
  setTimeout(function(){ clearInterval(iv); hide(); }, 12000);
  window.QNA_SPLASH_HIDE = hide;
})();
