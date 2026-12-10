/* NAVTIDY_V2061 Quinn：「一堆功能，太難用了」「還是不夠乾淨」
   上方只剩 6 個字，點了直接到那一頁（不再有下拉）：今日總覽／學生／作業／教材／收費／留學
   其他所有功能收在最右邊「☰ 全部」，打開是一張分好類的清單。原本的按鈕都還在（藏起來），這裡只是代按，功能和權限都不變。 */
(function(){
  var TOP=[['學生','[data-k="students"]'],['作業','button[data-id="grades"]'],['教材','[data-k="lessons"]'],['收費','[data-k="pay"]'],['留學','[data-k="agency"]']];
  var GROUPS=[
    {t:'學生',s:['[data-k="students"]','button[data-id="calendar"]','[data-k="acct"]','[data-k="rules"]','[data-k="oc"]']},
    {t:'作業與成績',s:['[data-hwhub]','button[data-id="grades"]','[data-hwhub-due]','[data-k="files"]']},
    {t:'教材',s:['[data-k="lessons"]','[data-supp-menu]','[data-book-menu]','[data-k="lib"]','[data-k="hanzi"]','[data-py-menu]','[data-k="games"]']},
    {t:'收費',s:['[data-k="pay"]','[data-k="mb"]','[data-k="ops"]','#fchk-btn','[data-k="give"]','[data-k="tpl"]']},
    {t:'留學業務',s:['[data-k="agency"]','[data-k="interview"]','[data-k="writing"]','[data-k="msgs"]','[data-k="replyst"]','[data-k="school"]']},
    {t:'合作老師',s:['[data-k="tteach"]','[data-k="pstud"]']},
    {t:'設定',s:['button[data-id="__settings"]','[data-k="fbk"]']}];
  var RENAME={'[data-k="tpl"]':'文件範本','button[data-id="grades"]':'批改・成績'};
  function txt(e){return String(e&&e.textContent||'').replace(/\s+/g,' ').trim();}
  function cjk(s){for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);if(c>=0x3400&&c<=0x9FFF)return true;}return false;}
  function label(o,sel){if(RENAME[sel])return RENAME[sel];
    var c=o.cloneNode(true);c.querySelectorAll('.tn-n,svg').forEach(function(x){x.remove();});
    var t=txt(c),sp=t.indexOf(' ');if(sp>0&&!cjk(t.slice(0,sp)))t=t.slice(sp+1);
    return t.replace(/^[^㐀-鿿A-Za-z0-9]+/,'');}
  function cnt(o){var n=o&&o.querySelector('.tn-n');var v=n?txt(n):'';return /^\d+$/.test(v)&&v!=='0'?v:'';}
  function shown(b){return !!b&&!b.hidden&&b.style.display!=='none';}
  function find(nav,sel){return nav.querySelector(sel+':not(.nt-px)')||document.querySelector(sel+':not(.nt-px)');}
  function build(){
    var nav=document.getElementById('tnav');if(!nav)return;
    var items=[].slice.call(nav.querySelectorAll(':scope>.tn-i:not(.nt-i)'));if(!items.length)return;
    var dash=items[0];
    items.forEach(function(i,k){if(k>0)i.classList.add('nt-hide');});
    nav.querySelectorAll(':scope>.nt-old').forEach(function(x){x.remove();});
    var db=dash.querySelector('.tn-b');if(db&&!db.__nt){db.__nt=1;[].slice.call(db.childNodes).forEach(function(c){if(c.nodeType===3){var s=c.textContent.trim(),sp=s.indexOf(' ');if(sp>0&&!cjk(s.slice(0,sp)))c.textContent=s.slice(sp+1);}});}
    var prev=dash,anyOn=false;
    TOP.forEach(function(d,k){
      var it=nav.querySelector('.nt-d[data-nd="'+k+'"]');
      if(!it){it=document.createElement('div');it.className='tn-i nt-i nt-d';it.setAttribute('data-nd',k);
        it.innerHTML='<button class="tn-b" type="button"><span></span><span class="nt-c"></span></button>';
        it.querySelector('span').textContent=d[0];
        it.querySelector('.tn-b').addEventListener('click',function(e){e.preventDefault();e.stopPropagation();closeAll();var o=find(nav,d[1]);if(o)o.click();});}
      if(prev.nextElementSibling!==it)prev.insertAdjacentElement('afterend',it);prev=it;
      var o=find(nav,d[1]);it.style.display=o&&shown(o)?'':'none';
      var c=it.querySelector('.nt-c'),v=cnt(o);if(c.textContent!==v)c.textContent=v;
      it.classList.toggle('on',!!(o&&o.classList.contains('on')));
    });
    var all=nav.querySelector('.nt-all');
    if(!all){all=document.createElement('div');all.className='tn-i nt-i nt-all';
      all.innerHTML='<button class="tn-b" type="button" aria-expanded="false">☰ 全部</button><div class="nt-mega" role="menu"></div>';
      all.querySelector('.tn-b').addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var on=!all.classList.contains('open');all.classList.toggle('open',on);if(on)place(all);this.setAttribute('aria-expanded',String(on));});}
    if(prev.nextElementSibling!==all)prev.insertAdjacentElement('afterend',all);
    var m=all.querySelector('.nt-mega'),sig=[],html=[];
    GROUPS.forEach(function(g){var rows=[];g.s.forEach(function(sel){var o=find(nav,sel);if(o&&shown(o))rows.push({o:o,l:label(o,sel),n:cnt(o),on:o.classList.contains('on')});});
      if(!rows.length)return;sig.push(g.t+':'+rows.map(function(r){return r.l+r.n+(r.on?1:0);}).join(','));html.push({t:g.t,rows:rows});});
    var s=sig.join('|');
    if(m.__sig!==s){m.__sig=s;m.innerHTML='';
      html.forEach(function(g){var sec=document.createElement('div');sec.className='nt-g';var h=document.createElement('div');h.className='nt-gh';h.textContent=g.t;sec.appendChild(h);
        g.rows.forEach(function(r){var b=document.createElement('button');b.type='button';b.className='nt-px'+(r.on?' on':'');
          var a=document.createElement('span');a.textContent=r.l;b.appendChild(a);
          if(r.n){var c=document.createElement('em');c.textContent=r.n;b.appendChild(c);}
          b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();closeAll();r.o.click();});sec.appendChild(b);});
        m.appendChild(sec);});}
  }
  /* V2061：清單照按鈕的位置往右展開，不會被左邊切掉 */
  function place(all){var m=all.querySelector('.nt-mega'),r=all.getBoundingClientRect();if(innerWidth<=860){m.style.left=m.style.top='';return;}
    var w=Math.min(720,innerWidth*.92);m.style.top=(r.bottom+8)+'px';m.style.left=Math.max(16,Math.min(r.left-16,innerWidth-w-16))+'px';}
  addEventListener('resize',function(){var a=document.querySelector('#tnav .nt-all.open');if(a)place(a);});
  function closeAll(){document.querySelectorAll('#tnav .nt-all.open').forEach(function(i){i.classList.remove('open');var b=i.querySelector('.tn-b');if(b)b.setAttribute('aria-expanded','false');});}
  var css=document.createElement('style');css.textContent=
    '#tnav .tn-i.nt-hide{display:none!important}'
   +'#tnav .nt-d .nt-c{display:none}'
   +'#tnav .nt-all{position:relative}'
   +'#tnav .nt-all .nt-mega{display:none;position:fixed;z-index:500;background:#fff;border:1px solid #DCE5F0;border-radius:14px;box-shadow:0 18px 40px rgba(22,32,46,.14);padding:16px 18px;width:min(720px,92vw);grid-template-columns:repeat(4,1fr);gap:14px 20px}'
   +'#tnav .nt-all.open .nt-mega{display:grid}'
   +'#tnav .nt-gh{font-size:12px;color:#8E9CAF;letter-spacing:.06em;margin:0 0 6px;padding-bottom:6px;border-bottom:1px solid #EEF2F7}'
   +'#tnav .nt-mega .nt-px{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:6px 8px;margin:0 -8px;border-radius:8px;cursor:pointer;font-size:14px;color:#16202E}'
   +'#tnav .nt-mega .nt-px:hover{background:#F1F5FA}'
   +'#tnav .nt-mega .nt-px.on{color:#1E4C86;font-weight:600}'
   +'#tnav .nt-mega .nt-px em{font-style:normal;font-size:11px;padding:2px 6px;border-radius:999px;background:#E8EEF7;color:#1E4C86;font-weight:600}'
   +'@media(max-width:860px){#tnav .nt-all .nt-mega{position:static!important;width:auto;grid-template-columns:repeat(2,1fr);box-shadow:none;margin-top:6px}}';
  document.head.appendChild(css);
  var raf=0;function kick(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;try{build();}catch(e){}});}
  var n=0,t=setInterval(function(){var nav=document.getElementById('tnav');if(nav){clearInterval(t);build();
    try{new MutationObserver(function(ms){if(ms.some(function(m){return !(m.target.closest&&m.target.closest('.nt-i'));}))kick();}).observe(nav,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden']});}catch(e){}
    setInterval(kick,2000);}else if(++n>400)clearInterval(t);},250);
  document.addEventListener('click',function(e){if(!e.target.closest('#tnav .nt-all'))closeAll();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeAll();});
})();
