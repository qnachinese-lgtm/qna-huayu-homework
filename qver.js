/* QVER_V2043 Quinn：「之前所說的要寫更新版本，你沒放上去欸，所以根本不知道是哪一個版本，這樣網頁如果沒有重新整理就不知道」
   ・每一頁左下角一個小小的版本標籤（例如 V2043），看得出現在開著的是哪一版。
   ・每 2 分鐘去看一次 ver.json；網站有更新、這一頁還是舊的，就在上面跳一條「網站已更新到 V2044・重新整理」，按一下就換新版。
   ・版本號只寫在 ver.json 一個地方，每次上正式站順便改它。列印時不會印出來。 */
(function(){
  if(window.__QVER)return;window.__QVER=1;
  var LOADED='',bar=null,tag=null;
  function get(cb){try{fetch('/ver.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(j){cb(j&&j.v?String(j.v):'');}).catch(function(){cb('');});}catch(e){cb('');}}
  function css(){var s=document.createElement('style');s.textContent=
    '.qver-tag{position:fixed;left:8px;bottom:6px;z-index:2147483000;font:600 10.5px/1 "Times New Roman",Tinos,serif;letter-spacing:.8px;color:#7A8BA3;background:rgba(255,255,255,.82);border:1px solid #E3E9F2;border-radius:999px;padding:3px 8px;pointer-events:auto;cursor:default;user-select:none;opacity:.75}'
    +'.qver-tag:hover{opacity:1}'
    +'.qver-bar{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:2147483001;display:flex;align-items:center;gap:12px;background:#1E4C86;color:#fff;border-radius:999px;padding:9px 10px 9px 18px;box-shadow:0 10px 30px rgba(22,32,46,.28);font:600 14px/1.3 "Noto Sans TC","PingFang TC",sans-serif;max-width:calc(100vw - 24px)}'
    +'.qver-bar button{border:0;border-radius:999px;padding:7px 14px;font:inherit;cursor:pointer}.qver-bar .go{background:#fff;color:#1E4C86}.qver-bar .no{background:transparent;color:rgba(255,255,255,.75);padding:7px 8px}'
    +'.qver-tag.qver-new{background:#1E4C86;color:#fff;border-color:#1E4C86;opacity:1;cursor:pointer;font:600 12px/1.2 "Noto Sans TC","PingFang TC",sans-serif;letter-spacing:0;padding:5px 11px}.qver-tag.qver-new:hover{background:#16365F}'+'@media print{.qver-tag,.qver-bar{display:none!important}}';document.head.appendChild(s);}
  function showTag(v){if(!v||!document.body)return;if(!tag){tag=document.createElement('div');tag.className='qver-tag';document.body.appendChild(tag);}if(tag.classList.contains('qver-new'))return;tag.textContent=v;tag.title='目前開著的版本：'+v;}
  function showBar(v){/* QVERTAG_V2179 Quinn：「不要顯示在這邊，很怪」——不再從上面跳一條，改成左下角版本標籤變深藍「有新版・點這裡更新」 */if(tag){tag.textContent='有新版 '+v+'・點這裡更新';tag.classList.add('qver-new');tag.title='網站已更新到 '+v+'，點一下重新整理';tag.onclick=function(){location.reload();};}return;if(bar||!document.body)return;bar=document.createElement('div');bar.className='qver-bar';
    bar.innerHTML='<span>網站已更新到 '+v+'</span><button type="button" class="go">重新整理</button><button type="button" class="no" aria-label="先不要">✕</button>';
    bar.querySelector('.go').onclick=function(){location.reload();};
    bar.querySelector('.no').onclick=function(){bar.remove();bar=null;LOADED=v;};
    document.body.appendChild(bar);}
  function boot(){css();get(function(v){LOADED=v;showTag(v);});
    setInterval(function(){get(function(v){if(v&&LOADED&&v!==LOADED)showBar(v);});},120000);
    document.addEventListener('fullscreenchange',function(){if(tag)tag.style.display=document.fullscreenElement?'none':'';});
    document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')get(function(v){if(v&&LOADED&&v!==LOADED)showBar(v);});});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
