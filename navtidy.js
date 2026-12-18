/* NAVTIDY_V2084 Quinn 選了設計圖 D「極簡＋搜尋」
   上方只留：一個搜尋框（想做什麼？）＋三個常用（今日、課表、批改）。
   · 點搜尋框什麼都不打：列出全部功能（分好類）。
   · 打字：先找功能（也認得「錢」「故事」「出作業」這種說法），最後一行可以接著找學生、題目、課程（用原本的全站搜尋）。
   · 鍵盤：/ 叫出來，↑↓ 選，Enter 開，Esc 關。
   原本的按鈕都還在（藏起來），這裡只是代按，功能和權限都不變。 */
(function(){
  var FAV=[['今日','home',null],['課表','cal','button[data-id="calendar"]'],['批改','pen','button[data-id="grades"]']];
  var GROUPS=[
    {t:'學生',ic:'users',s:['[data-k="students"]','button[data-id="calendar"]','[data-k="acct"]','[data-k="rules"]','[data-k="oc"]']},
    {t:'作業與成績',ic:'pen',s:['[data-hwhub]','button[data-id="grades"]','[data-hwhub-due]','[data-k="files"]']},
    {t:'教材',ic:'book',s:['[data-k="lessons"]','[data-supp-menu]','[data-book-menu]','[data-k="lib"]','[data-k="hanzi"]','[data-py-menu]','[data-k="games"]']},
    {t:'收費',ic:'wallet',s:['[data-k="pay"]','[data-plans-menu]','[data-k="mb"]','[data-k="ops"]','#fchk-btn','[data-k="give"]','[data-k="tpl"]']},
    {t:'留學業務',ic:'plane',s:['[data-k="agency"]','[data-k="interview"]','[data-k="writing"]','[data-k="msgs"]','[data-k="replyst"]','[data-k="school"]']},
    {t:'合作老師',ic:'hand',s:['[data-k="tteach"]','[data-k="pstud"]']},
    {t:'設定',ic:'gear',s:['[data-k="siteed"]','button[data-id="__settings"]','[data-k="fbk"]']/* SITEED_V2260 */},
    {t:'工具',ic:'gear',s:['#pinyin-btn','#slides-btn','#books-btn','[data-cp-trash]','[data-cp-links]','[data-cp-logout]']}];/* 右上角那排（手機上收起來）也放進全部清單 */
  var RENAME={'[data-k="tpl"]':'文件範本','button[data-id="grades"]':'批改・成績'};
  var ALIAS={'學生':'名單 學員','課表':'行事曆 上課 時間 排課','派作業':'出作業 作業','批改・成績':'改作業 作業 成績 分數','教材與課程':'課本 講義 簡報 PPT 課程','補充教材':'補充 活動','繪本館':'故事 繪本 書','拼音練習':'注音 聲調','繳費':'錢 學費 收錢 付款 收款','付費方案':'方案 訂閱 會員 開通 購買 代辦 收費','月結單':'帳單','財務・營運':'收入 支出 錢','代辦申請':'留學 申請 簽證','面試練習':'面試','合作老師':'老師 合作','設定':'設置','🌐 官網編輯':'官網 網站 首頁 招生 老師介紹 常見問題 學費','官網編輯':'官網 網站 首頁 招生 老師介紹 常見問題 學費'};
  var ICON={home:'<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',cal:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c1.9.7 3.1 2.4 3.5 5.2"/>',book:'<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5C4.7 20 4 19.3 4 18.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z"/>',wallet:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14.5h2"/>',plane:'<path d="M3 13.5 21 6l-4.5 14-4-6-6-1z"/><path d="m12.5 14 4-4"/>',hand:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 19c.6-3 2.6-4.5 5-4.5s4.4 1.5 5 4.5M11 19c.6-3 2.6-4.5 5-4.5s4.4 1.5 5 4.5"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M4.2 6.2l2.1 2.1M17.7 15.7l2.1 2.1M2.5 12h3M18.5 12h3M4.2 17.8l2.1-2.1M17.7 8.3l2.1-2.1"/>'};
  function svg(k){return '<svg class="cp-i" viewBox="0 0 24 24" aria-hidden="true">'+(ICON[k]||'')+'</svg>';}
  function txt(e){return String(e&&e.textContent||'').replace(/\s+/g,' ').trim();}
  function cjk(s){for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);if(c>=0x3400&&c<=0x9FFF)return true;}return false;}
  function label(o,sel){if(RENAME[sel])return RENAME[sel];
    var c=o.cloneNode(true);c.querySelectorAll('.tn-n,svg').forEach(function(x){x.remove();});
    var t=txt(c),sp=t.indexOf(' ');if(sp>0&&!cjk(t.slice(0,sp)))t=t.slice(sp+1);
    t=t.replace(/^[^㐀-鿿A-Za-z0-9]+/,'');return t||String(o.getAttribute('title')||o.getAttribute('aria-label')||'').split(/[（(，,。：:]/)[0];}
  function cnt(o){var n=o&&o.querySelector('.tn-n');var v=n?txt(n):'';return /^\d+$/.test(v)&&v!=='0'?v:'';}
  function shown(b){return !!b&&!b.hidden&&b.style.display!=='none';}
  function find(sel){var nav=document.getElementById('tnav');return (nav&&nav.querySelector(sel+':not(.cp-x)'))||document.querySelector(sel+':not(.cp-x)');}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  /* 目前有哪些功能（員工看不到的不會列） */
  function items(){var out=[];GROUPS.forEach(function(g){g.s.forEach(function(sel){var o=find(sel);if(o&&shown(o)){var l=label(o,sel);out.push({o:o,l:l,g:g.t,ic:g.ic,n:cnt(o),k:(l+' '+g.t+' '+(ALIAS[l]||'')).toLowerCase()});}});});return out;}
  var W,IN,P,SEL=0,LIST=[];
  function open(){W.classList.add('open');render();}
  function close(){if(!W)return;W.classList.remove('open');IN.blur();}
  function go(r){close();IN.value='';if(r.qs){qs(r.qs);return;}
    /* 繪本館、補充教材直接在同一頁打開（手機開新分頁常被擋，也會掉登入） */
    if(r.o&&r.o.hasAttribute&&r.o.hasAttribute('data-book-menu')){location.href='books.html';return;}if(r.o&&r.o.hasAttribute&&r.o.hasAttribute('data-supp-menu')){location.href='supp.html#tasks';return;}
    r.o.click();}
  function qs(q){var b=[].slice.call(document.querySelectorAll('.tb-right button')).find(function(x){return /全站搜尋/.test(x.title||'');});if(!b)return;b.click();
    setTimeout(function(){var i=document.getElementById('qs-q');if(i){i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}));i.focus();}},120);}
  function render(){var q=IN.value.trim().toLowerCase(),all=items(),h='';LIST=[];W.__sg=all.map(function(r){return r.l+r.n;}).join('|');
    if(!q){GROUPS.forEach(function(g){var rs=all.filter(function(r){return r.g===g.t;});if(!rs.length)return;
        h+='<div class="cp-g"><div class="cp-gh">'+svg(g.ic)+esc(g.t)+'</div>';rs.forEach(function(r){LIST.push(r);h+=row(r,LIST.length-1,false);});h+='</div>';});
      P.innerHTML='<div class="cp-all">'+h+'</div><div class="cp-ft">打字就能找，也找得到學生、題目、課程　·　↑↓ 選　Enter 開　Esc 關</div>';}
    else{var ws=q.split(/\s+/);var hit=all.filter(function(r){return ws.every(function(w){return r.k.indexOf(w)>=0;});});
      hit.sort(function(a,b){return (a.l.toLowerCase().indexOf(q)===0?0:1)-(b.l.toLowerCase().indexOf(q)===0?0:1);});
      if(hit.length){h+='<div class="cp-h">功能</div>';hit.forEach(function(r){LIST.push(r);h+=row(r,LIST.length-1,true);});}
      LIST.push({qs:IN.value.trim()});h+='<div class="cp-h">其他</div><button type="button" class="cp-r" data-i="'+(LIST.length-1)+'">'+svg('search')+'<span class="cp-l">在學生、題目、課程裡找「'+esc(IN.value.trim())+'」</span></button>';
      P.innerHTML='<div class="cp-list">'+h+'</div>';}
    if(!q)SEL=-1;else if(SEL<0||SEL>=LIST.length)SEL=0;mark();}
  function row(r,i,withG){return '<button type="button" class="cp-r" data-i="'+i+'">'+(withG?svg(r.ic):'')+'<span class="cp-l">'+esc(r.l)+'</span>'+(r.n?'<em>'+esc(r.n)+'</em>':'')+(withG?'<small>'+esc(r.g)+'</small>':'')+'</button>';}
  function mark(){var bs=P.querySelectorAll('.cp-r');bs.forEach(function(b){b.classList.toggle('sel',+b.getAttribute('data-i')===SEL);});var s=P.querySelector('.cp-r.sel');if(s)s.scrollIntoView({block:'nearest'});}
  function mount(){var inner=document.querySelector('.topbar-inner'),nav=document.getElementById('tnav');if(!inner||!nav)return false;
    if(document.getElementById('cp-w'))return true;
    W=document.createElement('div');W.id='cp-w';
    W.innerHTML='<label class="cp-box">'+svg('search')+'<input id="cp-in" type="text" autocomplete="off" placeholder="想做什麼？例如：批改、繳費、繪本"><kbd>/</kbd></label><div class="cp-p" role="listbox"></div>';
    nav.parentNode.insertBefore(W,nav);IN=W.querySelector('input');P=W.querySelector('.cp-p');
    IN.addEventListener('focus',open);IN.addEventListener('input',function(){SEL=0;render();});
    IN.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();SEL=Math.min(LIST.length-1,SEL+1);mark();}
      else if(e.key==='ArrowUp'){e.preventDefault();SEL=Math.max(0,SEL-1);mark();}
      else if(e.key==='Enter'){e.preventDefault();var r=LIST[SEL];if(r)go(r);}
      else if(e.key==='Escape'){e.preventDefault();close();}});
    P.addEventListener('mousedown',function(e){e.preventDefault();});
    P.addEventListener('click',function(e){var b=e.target.closest('.cp-r');if(b){var r=LIST[+b.getAttribute('data-i')];if(r)go(r);}});
    /* V2079 Quinn：「手機沒辦法點進去繪本館，搜尋那邊的都不能點」——手機用手指點：放開手指就算點到（沒有滑動的話），不等瀏覽器的 click */
    var TS=null;P.addEventListener('touchstart',function(e){var t=e.touches&&e.touches[0];var b=e.target.closest&&e.target.closest('.cp-r');TS=(t&&b)?{x:t.clientX,y:t.clientY,i:+b.getAttribute('data-i')}:null;},{passive:true});
    P.addEventListener('touchend',function(e){var s=TS;TS=null;if(!s)return;var t=e.changedTouches&&e.changedTouches[0];if(!t||Math.abs(t.clientX-s.x)>10||Math.abs(t.clientY-s.y)>10)return;var r=LIST[s.i];if(!r)return;e.preventDefault();go(r);});
    document.addEventListener('mousedown',function(e){if(W.classList.contains('open')&&!W.contains(e.target))close();});
    /* 按 / 叫出這個搜尋框（原本的全站搜尋改成從這裡接著找） */
    window.addEventListener('keydown',function(e){if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey)return;var t=e.target,tg=t&&t.tagName;
      if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT'||(t&&t.isContentEditable))return;e.preventDefault();e.stopImmediatePropagation();IN.focus();},true);
    return true;}
  function favs(){var nav=document.getElementById('tnav');if(!nav)return;
    var orig=[].slice.call(nav.querySelectorAll(':scope>.tn-i:not(.cp-f)'));if(!orig.length)return;var dash=orig[0];
    orig.forEach(function(i){i.classList.add('cp-hide');});
    FAV.forEach(function(f,k){var it=nav.querySelector('.cp-f[data-f="'+k+'"]');
      if(!it){it=document.createElement('div');it.className='tn-i cp-f';it.setAttribute('data-f',k);
        it.innerHTML='<button type="button" class="tn-b cp-x">'+svg(f[1])+'<span></span></button>';it.querySelector('span').textContent=f[0];
        it.querySelector('button').addEventListener('click',function(e){e.preventDefault();var o=f[2]?find(f[2]):dash.querySelector('.tn-b');if(o)o.click();});
        nav.appendChild(it);}
      var o=f[2]?find(f[2]):dash.querySelector('.tn-b'),on=f[2]?!!(o&&o.classList.contains('on')):(dash.classList.contains('on')||!!(o&&o.classList.contains('on')));
      it.classList.toggle('on',on);it.style.display=(f[2]&&!(o&&shown(o)))?'none':'';});}
  var css=document.createElement('style');css.textContent=
    '#tnav>.tn-i.cp-hide{display:none!important}'
   +'.tb-right button[title^="全站搜尋"]{display:none!important}'
   +'.cp-i{width:17px;height:17px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}'
   +'#cp-w{position:relative;flex:0 1 460px;min-width:180px;margin:0 22px}'
   +'.cp-box{display:flex;align-items:center;gap:10px;height:40px;background:#fff;border:1px solid #DCE5F0;border-radius:12px;padding:0 12px 0 14px;color:#8E9CAF;cursor:text;box-shadow:0 1px 3px rgba(22,32,46,.04)}'
   +'#cp-w.open .cp-box{border-color:#1E4C86;box-shadow:0 0 0 3px rgba(30,76,134,.12)}'
   +'.cp-box input{all:unset;flex:1;min-width:0;font:inherit;font-size:15px;color:#16202E}.cp-box input::placeholder{color:#8E9CAF}'
   +'.cp-box kbd{font:inherit;font-size:11px;border:1px solid #DCE5F0;border-radius:5px;padding:0 6px;color:#8E9CAF}'
   +'.cp-p{display:none;position:absolute;top:calc(100% + 8px);left:0;z-index:600;background:#fff;border:1px solid #DCE5F0;border-radius:14px;box-shadow:0 20px 48px rgba(22,32,46,.16);padding:8px;width:max(100%,720px);max-height:min(80vh,680px);overflow:auto}'
   +'#cp-w.open .cp-p{display:block}'
   +'.cp-all{display:grid;grid-template-columns:repeat(4,1fr);gap:6px 14px;padding:6px}'
   +'.cp-gh{display:flex;align-items:center;gap:7px;font-size:12px;letter-spacing:.08em;color:#8E9CAF;padding:8px 8px 6px;border-bottom:1px solid #EEF2F7;margin-bottom:4px}.cp-gh .cp-i{width:14px;height:14px}'
   +'.cp-h{font-size:11px;letter-spacing:.14em;color:#8E9CAF;padding:8px 12px 4px}'
   +'.cp-r{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;padding:8px 10px;border-radius:9px;cursor:pointer;font-size:14px;color:#16202E}'
   +'.cp-list .cp-r{padding:10px 12px}'
   +'.cp-r:hover,.cp-r.sel{background:#EAF0F8;color:#1E4C86}'
   +'.cp-r .cp-l{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
   +'.cp-r em{font-style:normal;font-size:11px;padding:2px 7px;border-radius:999px;background:#E8EEF7;color:#1E4C86;font-weight:600}'
   +'.cp-r small{font-size:12px;color:#8E9CAF}'
   +'.cp-ft{font-size:12px;color:#8E9CAF;padding:10px 12px 4px;border-top:1px solid #EEF2F7;margin-top:6px}'
   +'#tnav .cp-f .tn-b{display:flex;align-items:center;gap:7px}'
   /* 順序：標誌、今日、課表、批改、搜尋框（Quinn：「那三個應該一起出現，而不是搜尋放在中間」） */
   +'@media(min-width:861px){#tnav{display:contents!important}.topbar-inner>*{order:10}#nav-toggle{order:0}.topbar-inner>.brand{order:1}#tnav>.cp-f[data-f="0"]{order:2}#tnav>.cp-f[data-f="1"]{order:3}#tnav>.cp-f[data-f="2"]{order:4}#cp-w{order:5;margin:0 4px 0 10px}}'
   /* 手機（Quinn：「手機版太怪胎了」）：搜尋框縮成一顆放大鏡，點了才展開成整排；標誌旁的字藏起來，不然上面那排會把整頁撐寬 */
   +'@media(max-width:860px){.topbar-inner>.brand>div:not(.brand-badge){display:none!important}#cp-w{flex:0 0 40px!important;min-width:0!important;margin:0!important}.cp-box{width:40px;padding:0!important;justify-content:center}.cp-box kbd{display:none}.cp-box input{flex:0 0 0!important;width:0!important;opacity:0}#cp-w.open .cp-box{position:fixed;left:10px;right:10px;top:10px;width:auto;z-index:601;padding:0 14px!important;justify-content:flex-start;background:#fff}#cp-w.open .cp-box input{flex:1 1 auto!important;width:auto!important;opacity:1}.cp-p{position:fixed!important;top:60px!important;left:10px!important;right:10px!important;width:auto!important;transform:none!important;max-height:calc(100vh - 80px)!important}.cp-all{grid-template-columns:repeat(2,1fr)!important}}';
  document.head.appendChild(css);
  var raf=0;function kick(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;try{favs();if(W&&W.classList.contains('open')&&!IN.value){var sg=items().map(function(r){return r.l+r.n;}).join('|');if(sg!==W.__sg)render();}/* 清單沒變就不要重畫，不然手指點到一半按鈕被換掉 */}catch(e){}});}
  var n=0,t=setInterval(function(){var nav=document.getElementById('tnav');if(nav&&mount()){clearInterval(t);favs();
    try{new MutationObserver(function(ms){if(ms.some(function(m){return !(m.target.closest&&m.target.closest('.cp-f'));}))kick();}).observe(nav,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden']});}catch(e){}
    setInterval(kick,2000);}else if(++n>400)clearInterval(t);},250);
})();
