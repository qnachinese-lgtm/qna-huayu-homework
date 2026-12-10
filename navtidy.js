/* NAVTIDY_V2057 Quinn：「上面排版很醜」
   上方選單重新分組（學生／作業與成績／教材／合作老師／留學業務／收費／設定），
   V2057：上方只放文字、不放彩色小圖；下拉裡也拿掉小圖，只留文字和數字，看起來整齊一致。
   做法：原本的按鈕都還在（藏起來），新選單裡的每一顆是「代按」原本那一顆，功能和權限都不變。 */
(function(){
  var GROUPS=[
    {t:'學生',s:['[data-k="students"]','[data-k="acct"]','button[data-id="calendar"]','[data-k="rules"]','[data-k="oc"]']},
    {t:'作業與成績',s:['[data-hwhub]','[data-hwhub-due]','button[data-id="grades"]','[data-k="files"]']},
    {t:'教材',s:['[data-k="lessons"]','[data-k="lib"]','[data-supp-menu]','[data-book-menu]','[data-k="hanzi"]','[data-py-menu]','[data-k="games"]']},
    {t:'合作老師',s:['[data-k="tteach"]','[data-k="pstud"]']},
    {t:'留學業務',s:['[data-k="msgs"]','[data-k="replyst"]','[data-k="agency"]','[data-k="interview"]','[data-k="writing"]','[data-k="school"]']},
    {t:'收費',s:['[data-k="pay"]','[data-k="ops"]','[data-k="mb"]','#fchk-btn','[data-k="give"]','[data-k="tpl"]']},
    {t:'設定',s:['button[data-id="__settings"]','[data-k="fbk"]']}];
  /* 兩個都叫「回覆範本」：收費裡的那個是文件範本，改名分清楚 */
  var RENAME={'[data-k="tpl"]':'文件範本'};
  var HIDE=['教學','收費・財務','給學生的東西','線上練習','設定','留學業務'];
  var CH='<svg class="tn-c" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  function txt(e){return String(e&&e.textContent||'').replace(/\s+/g,' ').trim();}
  function cjk(s){for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);if(c>=0x3400&&c<=0x9FFF)return true;}return false;}
  function label(o,sel){
    if(RENAME[sel])return RENAME[sel];
    var c=o.cloneNode(true);c.querySelectorAll('.tn-n,svg').forEach(function(x){x.remove();});
    var t=txt(c),sp=t.indexOf(' ');
    if(sp>0&&!cjk(t.slice(0,sp)))t=t.slice(sp+1);           /* 前面的小圖拿掉 */
    t=t.replace(/^[^㐀-鿿A-Za-z0-9]+/,'');           /* 黏在一起的小圖也拿掉 */
    return t;}
  function cnt(o){var n=o.querySelector('.tn-n');var v=n?txt(n):'';return /^\d+$/.test(v)&&v!=='0'?v:'';}
  function shown(b){if(!b||b.hidden)return false;return b.style.display!=='none';}
  function canHover(){try{return matchMedia('(hover:hover) and (min-width:861px)').matches;}catch(e){return false;}}
  function build(){
    var nav=document.getElementById('tnav');if(!nav)return;
    var dash=nav.querySelector(':scope>.tn-i:not(.nt-i)');if(!dash)return;
    nav.querySelectorAll(':scope>.tn-i:not(.nt-i)').forEach(function(i){var t=txt(i.querySelector('.tn-b'));
      if(HIDE.some(function(h){return t.indexOf(h)===0;}))i.classList.add('nt-hide');});
    /* 今日總覽前面的小圖也拿掉 */
    var db=dash.querySelector('.tn-b');if(db&&!db.__nt){db.__nt=1;[].slice.call(db.childNodes).forEach(function(c){if(c.nodeType===3){var s=c.textContent.trim(),sp=s.indexOf(' ');if(sp>0&&!cjk(s.slice(0,sp)))c.textContent=s.slice(sp+1);}});}
    GROUPS.forEach(function(g,gi){
      var it=nav.querySelector('.nt-i[data-nt="'+gi+'"]');
      if(!it){it=document.createElement('div');it.className='tn-i has-sub nt-i';it.setAttribute('data-nt',gi);
        it.innerHTML='<button class="tn-b" type="button" aria-expanded="false" aria-haspopup="true"></button><div class="tn-p"></div>';
        it.querySelector('.tn-b').innerHTML='<span></span>'+CH;it.querySelector('.tn-b span').textContent=g.t;
        var setOpen=function(on){it.classList.toggle('open',on);it.querySelector('.tn-b').setAttribute('aria-expanded',String(on));
          if(on)nav.querySelectorAll('.tn-i.open').forEach(function(o){if(o!==it){o.classList.remove('open');var bb=o.querySelector('.tn-b');if(bb)bb.setAttribute('aria-expanded','false');}});};
        it.addEventListener('mouseenter',function(){if(canHover())setOpen(true);});
        it.addEventListener('mouseleave',function(){if(canHover())setOpen(false);});
        it.querySelector('.tn-b').addEventListener('click',function(e){e.preventDefault();e.stopPropagation();setOpen(!it.classList.contains('open'));});
        var prev=gi===0?dash:nav.querySelector('.nt-i[data-nt="'+(gi-1)+'"]');prev.insertAdjacentElement('afterend',it);
      }
      var p=it.querySelector('.tn-p'),on=false,rows=[];
      g.s.forEach(function(sel){var o=nav.querySelector(sel+':not(.nt-px)')||document.querySelector(sel+':not(.nt-px)');if(o&&shown(o))rows.push({o:o,l:label(o,sel),n:cnt(o)});});
      var s=rows.map(function(r){return r.l+'|'+r.n+'|'+(r.o.classList.contains('on')?1:0);}).join('#');
      if(p.__sig!==s){p.__sig=s;p.innerHTML='';
        rows.forEach(function(r){var b=document.createElement('button');b.type='button';b.className='nt-px'+(r.o.classList.contains('on')?' on':'');
          var a=document.createElement('span');a.className='nt-l';a.textContent=r.l;b.appendChild(a);
          if(r.n){var c=document.createElement('span');c.className='nt-c';c.textContent=r.n;b.appendChild(c);}
          b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();it.classList.remove('open');r.o.click();});p.appendChild(b);});}
      rows.forEach(function(r){if(r.o.classList.contains('on'))on=true;});
      it.classList.toggle('on',on);it.style.display=rows.length?'':'none';
    });
  }
  var css=document.createElement('style');css.textContent='#tnav .tn-i.nt-hide{display:none!important}'
    +'#tnav .nt-i .tn-p{min-width:190px;padding:6px}'
    +'#tnav .nt-px{display:flex!important;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:left;padding:9px 12px!important}'
    +'#tnav .nt-px .nt-l{flex:1}'
    +'#tnav .nt-px .nt-c{font-size:12px;line-height:1;padding:3px 8px;border-radius:999px;background:#E8EEF7;color:#1E4C86;font-weight:600}'
    +'#tnav .nt-px.on{color:#1E4C86;font-weight:600}';
  document.head.appendChild(css);
  var raf=0;function kick(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;try{build();}catch(e){}});}
  var n=0,t=setInterval(function(){var nav=document.getElementById('tnav');if(nav){clearInterval(t);build();
    try{new MutationObserver(function(ms){if(ms.some(function(m){return !(m.target.closest&&m.target.closest('.nt-i'));}))kick();}).observe(nav,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden']});}catch(e){}
    setInterval(kick,2000);}else if(++n>400)clearInterval(t);},250);
  document.addEventListener('click',function(e){if(!e.target.closest('#tnav .nt-i'))document.querySelectorAll('#tnav .nt-i.open').forEach(function(i){i.classList.remove('open');});});
})();
