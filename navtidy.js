/* NAVTIDY_V2056 Quinn：「我覺得還是很亂」→ 選「照這樣改」
   上面的選單重新分組：學生／作業與成績／教材／合作老師／留學業務／收費／設定。
   做法：原本的按鈕都還在（藏起來），新選單裡的每一顆是「代按」原本那一顆，
   所以每個功能、權限（員工看不到的照樣看不到）、外掛晚一點才加的按鈕（派作業、補充教材、繪本館、拼音練習、收費體檢）都不用改。 */
(function(){
  var GROUPS=[
    {t:'👥 學生',s:['[data-k="students"]','[data-k="acct"]','button[data-id="calendar"]','[data-k="rules"]','[data-k="oc"]']},
    {t:'📝 作業與成績',s:['[data-hwhub]','[data-hwhub-due]','button[data-id="grades"]','[data-k="files"]']},
    {t:'📚 教材',s:['[data-k="lessons"]','[data-k="lib"]','[data-supp-menu]','[data-book-menu]','[data-k="hanzi"]','[data-py-menu]','[data-k="games"]']},
    {t:'🏫 合作老師',s:['[data-k="tteach"]','[data-k="pstud"]']},
    {t:'💰 收費',s:['[data-k="pay"]','[data-k="ops"]','[data-k="mb"]','#fchk-btn','[data-k="give"]','[data-k="tpl"]']},
    {t:'⚙️ 設定',s:['button[data-id="__settings"]','[data-k="fbk"]']}];
  /* 這幾個原本的下拉整個藏起來（裡面的按鈕都搬到新選單了） */
  var HIDE=['教學','收費・財務','給學生的東西','線上練習','設定'];
  var CH='<svg class="tn-c" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  function txt(e){return String(e&&e.textContent||'').replace(/\s+/g,' ').trim();}
  function shown(b){if(!b)return false;if(b.hidden)return false;var d=b.style.display;return d!=='none';}
  function canHover(){try{return matchMedia('(hover:hover) and (min-width:861px)').matches;}catch(e){return false;}}
  function build(){
    var nav=document.getElementById('tnav');if(!nav)return;
    var ref=[].slice.call(nav.querySelectorAll(':scope>.tn-i')).find(function(i){return /留學業務/.test(txt(i.querySelector('.tn-b')));});
    var dash=nav.querySelector(':scope>.tn-i');if(!dash)return;
    nav.querySelectorAll(':scope>.tn-i:not(.nt-i)').forEach(function(i){var t=txt(i.querySelector('.tn-b'));
      if(HIDE.some(function(h){return t.indexOf(h)===0;}))i.classList.add('nt-hide');});
    GROUPS.forEach(function(g,gi){
      var it=nav.querySelector('.nt-i[data-nt="'+gi+'"]');
      if(!it){it=document.createElement('div');it.className='tn-i has-sub nt-i';it.setAttribute('data-nt',gi);
        it.innerHTML='<button class="tn-b" type="button" aria-expanded="false" aria-haspopup="true">'+g.t+'<span class="tn-n nt-gn"></span>'+CH+'</button><div class="tn-p"></div>';
        var setOpen=function(on){it.classList.toggle('open',on);it.querySelector('.tn-b').setAttribute('aria-expanded',String(on));
          if(on)nav.querySelectorAll('.tn-i.open').forEach(function(o){if(o!==it){o.classList.remove('open');var bb=o.querySelector('.tn-b');if(bb)bb.setAttribute('aria-expanded','false');}});};
        it.addEventListener('mouseenter',function(){if(canHover())setOpen(true);});
        it.addEventListener('mouseleave',function(){if(canHover())setOpen(false);});
        it.querySelector('.tn-b').addEventListener('click',function(e){e.preventDefault();e.stopPropagation();setOpen(!it.classList.contains('open'));});
        /* 合作老師、收費、設定放在留學業務兩邊，順序：學生、作業與成績、教材、合作老師、留學業務、收費、設定 */
        if(gi<=3){var prev=gi===0?dash:nav.querySelector('.nt-i[data-nt="'+(gi-1)+'"]');prev.insertAdjacentElement('afterend',it);}
        else{var prev2=gi===4?(ref||nav.querySelector('.nt-i[data-nt="3"]')):nav.querySelector('.nt-i[data-nt="'+(gi-1)+'"]');prev2.insertAdjacentElement('afterend',it);}
      }
      var p=it.querySelector('.tn-p'),sig=[],tot=0,on=false;
      var rows=g.s.map(function(sel){var o=nav.querySelector(sel+':not(.nt-px)')||document.querySelector(sel+':not(.nt-px)');return o;}).filter(function(o){return o&&shown(o);});
      rows.forEach(function(o){sig.push(o.innerHTML+'|'+(o.classList.contains('on')?1:0));});
      var s=sig.join('#');
      if(p.__sig!==s){p.__sig=s;p.innerHTML='';
        rows.forEach(function(o){var b=document.createElement('button');b.type='button';b.className='nt-px'+(o.classList.contains('on')?' on':'');b.innerHTML=o.innerHTML;
          b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();it.classList.remove('open');o.click();});p.appendChild(b);});}
      rows.forEach(function(o){var n=o.querySelector('.tn-n');var v=n?Number(txt(n))||0:0;if(o.classList.contains('on'))on=true;});
      it.classList.toggle('on',on);it.style.display=rows.length?'':'none';
    });
  }
  var css=document.createElement('style');css.textContent='#tnav .tn-i.nt-hide{display:none!important}#tnav .nt-i .tn-p{min-width:200px}#tnav .nt-gn:empty{display:none}';
  document.head.appendChild(css);
  var raf=0;function kick(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;try{build();}catch(e){}});}
  var n=0,t=setInterval(function(){var nav=document.getElementById('tnav');if(nav){clearInterval(t);build();
    try{new MutationObserver(function(ms){if(ms.some(function(m){return !(m.target.closest&&m.target.closest('.nt-i'));}))kick();}).observe(nav,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden']});}catch(e){}
    setInterval(kick,2000);}else if(++n>400)clearInterval(t);},250);
  document.addEventListener('click',function(e){if(!e.target.closest('#tnav .nt-i'))document.querySelectorAll('#tnav .nt-i.open').forEach(function(i){i.classList.remove('open');});});
})();
