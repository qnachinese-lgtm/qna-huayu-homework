/* SKINB_V2084 Quinn 選了設計圖 B「深藍標頭」
   · 上面那條改成深藍色，標誌、今日／課表／批改、搜尋框都換成白字。
   · 手機：上面只留標誌和搜尋；最下面固定一條「今日、課表、批改、全部」，大拇指就點得到。
     原本右上角那排小按鈕（拼音、投影片、垃圾桶、常用網站、語言、登出）在手機上收起來，改到「全部」清單最下面的「工具」。
   只改外觀和位置，按鈕都是代按原本那一顆，功能不變。 */
(function(){
  var NAVY='#16365F';
  var ICON={home:'<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',cal:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',grid:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'};
  function svg(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[k]+'</svg>';}
  var css=document.createElement('style');css.id='skinb-css';css.textContent=
    '.topbar{background:'+NAVY+'!important;border-bottom:0!important;box-shadow:0 1px 0 rgba(0,0,0,.08)!important}'
   +'.topbar .brand,.topbar .brand *{color:#fff!important}.topbar .brand-badge{background:#fff!important;color:'+NAVY+'!important}'
   +'.topbar .brand small,.topbar .brand .brand-sub{color:#9FB3CF!important}'
   +'#tnav .cp-f .tn-b{color:#D5E0EE!important;background:transparent!important}#tnav .cp-f .tn-b:hover{background:rgba(255,255,255,.1)!important;color:#fff!important}'
   +'#tnav .cp-f.on .tn-b{background:rgba(255,255,255,.16)!important;color:#fff!important;font-weight:600}'
   +'.cp-box{background:rgba(255,255,255,.1)!important;border-color:rgba(255,255,255,.2)!important;color:#B8C7DB!important;box-shadow:none!important}'
   +'.cp-box input{color:#fff!important}.cp-box input::placeholder{color:#AFC0D6!important}.cp-box kbd{border-color:rgba(255,255,255,.25)!important;color:#AFC0D6!important}'
   +'#cp-w.open .cp-box{background:#fff!important;border-color:#fff!important;color:#5B6B80!important}#cp-w.open .cp-box input{color:#16202E!important}#cp-w.open .cp-box input::placeholder{color:#8E9CAF!important}'
   +'.tb-right>.btn,.tb-right>a.btn,.tb-right>button,.tb-right .tb-ic>*{background:rgba(255,255,255,.08)!important;border-color:rgba(255,255,255,.18)!important;color:#DCE6F3!important}'
   +'.tb-right .btn:hover,.tb-right button:hover{background:rgba(255,255,255,.16)!important;color:#fff!important}'
   +'.tb-right .tb-ic{background:transparent!important;border-color:rgba(255,255,255,.18)!important}'
   +'#sk-tab{display:none}'
   +'@media(max-width:860px){'
     +'.topbar .tb-right{display:none!important}.topbar-inner{justify-content:space-between}#cp-w{margin-left:auto!important}'
     +'.cp-box{border-color:rgba(255,255,255,.3)!important}'
     +'body{padding-bottom:calc(72px + env(safe-area-inset-bottom))!important}'
     +'#sk-tab{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:550;background:#fff;border-top:1px solid #DCE4EE;padding:6px 0 calc(6px + env(safe-area-inset-bottom));justify-content:space-around;box-shadow:0 -4px 16px rgba(22,32,46,.06)}'
     +'#sk-tab button{all:unset;display:flex;flex-direction:column;align-items:center;gap:3px;width:72px;padding:4px 0;color:#7A8BA3;font-size:11.5px;cursor:pointer;-webkit-tap-highlight-color:transparent}'
     +'#sk-tab svg{width:23px;height:23px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}'
     +'#sk-tab button.on{color:#1E4C86;font-weight:600}'
   +'}';
  document.head.appendChild(css);

  /* V2091 Quinn：「看不到字」——原本的外觀設定有更強的規則把標題字壓成深色、右上角按鈕變淡，這裡用更強的寫法蓋過去（語言下拉選單裡面維持白底深字） */
  var c2=document.createElement('style');c2.id='skinb-css2';c2.textContent='html body #app .topbar .brand .brand-title,html body #app .topbar .brand b,html body #app .topbar .brand-title{color:#fff!important;-webkit-text-fill-color:#fff!important;opacity:1!important}'
   +'html body #app .topbar .brand .brand-sub{color:#9FB3CF!important;-webkit-text-fill-color:#9FB3CF!important}'
   +'html body #app .topbar .tb-right>.btn,html body #app .topbar .tb-right>a,html body #app .topbar .tb-right>button,html body #app .topbar .tb-right .tb-ic>*,html body #app .topbar #ui-lang{background:rgba(255,255,255,.08)!important;border-color:rgba(255,255,255,.2)!important;color:#E6EDF7!important;-webkit-text-fill-color:#E6EDF7!important;opacity:1!important;filter:none!important}'
   +'html body #app .topbar .tb-right svg{opacity:1!important}html body #app .topbar .tb-right .tb-ic{background:transparent!important;border-color:rgba(255,255,255,.2)!important}'
   +'html body #app .topbar #ui-lang-menu button{background:#fff!important;color:#16202E!important;-webkit-text-fill-color:#16202E!important;border-color:transparent!important}html body #app .topbar #ui-lang-menu button.on{background:#EAF0F8!important;color:#1E4C86!important;-webkit-text-fill-color:#1E4C86!important}';
  document.head.appendChild(c2);
  /* 右上角那排小按鈕做記號，讓「全部」清單的「工具」找得到（手機上它們收起來了） */
  function mark(){var r=document.querySelector('.tb-right');if(!r)return;
    [].slice.call(r.querySelectorAll('button,a')).forEach(function(b){var t=(b.title||'')+'|'+(b.textContent||'').trim();
      if(/垃圾桶/.test(t))b.setAttribute('data-cp-trash','');else if(/常用網站/.test(t))b.setAttribute('data-cp-links','');
      else if(/^\|?登出$/.test(t.replace(/^[^|]*\|/,'|'))||(b.textContent||'').trim()==='登出')b.setAttribute('data-cp-logout','');
      else if(b.id==='ui-lang')b.setAttribute('data-cp-lang','');});}
  function q(sel){return document.querySelector(sel);}
  var TABS=[['今日','home',function(){var d=q('#tnav>.tn-i:not(.cp-f) .tn-b');if(d)d.click();},function(){var d=q('#tnav>.tn-i:not(.cp-f)');return !!(d&&d.classList.contains('on'));}],
    ['課表','cal',function(){var b=q('#tnav button[data-id="calendar"]');if(b)b.click();},function(){var b=q('#tnav button[data-id="calendar"]');return !!(b&&b.classList.contains('on'));}],
    ['批改','pen',function(){var b=q('#tnav button[data-id="grades"]');if(b)b.click();},function(){var b=q('#tnav button[data-id="grades"]');return !!(b&&b.classList.contains('on'));}],
    ['全部','grid',function(){var i=document.getElementById('cp-in');if(i)i.focus();},function(){return false;}]];
  function tabbar(){var t=document.getElementById('sk-tab');
    if(!t){if(!q('#tnav'))return;t=document.createElement('nav');t.id='sk-tab';t.setAttribute('aria-label','主要功能');
      TABS.forEach(function(x,k){var b=document.createElement('button');b.type='button';b.innerHTML=svg(x[1])+'<span></span>';b.querySelector('span').textContent=x[0];
        b.addEventListener('click',function(e){e.preventDefault();x[2]();});t.appendChild(b);});document.body.appendChild(t);}
    var bs=t.querySelectorAll('button');TABS.forEach(function(x,k){var on=false;try{on=x[3]();}catch(e){}bs[k].classList.toggle('on',on);});}
  function tick(){try{mark();tabbar();}catch(e){}}
  var n=0,iv=setInterval(function(){if(q('#tnav')&&q('.tb-right')){clearInterval(iv);tick();setInterval(tick,1500);
    try{new MutationObserver(function(){tick();}).observe(q('#tnav'),{attributes:true,subtree:true,attributeFilter:['class']});}catch(e){}}else if(++n>400)clearInterval(iv);},250);
})();
