/* DASHTIDY_V2054 Quinn：「老師後台首頁我覺得太亂了」「我現在要新增很多區域，請你幫我調整」
   首頁下面那一大串（📋 更多：今天要處理、面試待辦、一週沒做練習、好久沒上課、資料健檢……）改成一格一格的小卡：
   · 每一格只顯示標題、數字、前兩件事；點下去才在視窗裡看全部（按鈕照常可以按）。
   · 以後新增的區域只要是同一種寫法（details.dash-sec），會自動變成一格，不用再排版。
   · 重複的東西拿掉：舊的「今日總覽」標題列、跟行事曆重複的「今天的課」。數字列（待批改、還沒收到…）留著，縮成一排。
   只改畫面的排法，資料和按鈕的功能都沒動。 */
(function(){
  var OPEN=null,BUSY=false,T=null;
  function txt(e){return String(e&&e.innerText||'').replace(/\s+/g,' ').trim();}
  function closeM(){var o=document.getElementById('dt-ov');if(!o)return;
    var src=o.__src,body=o.querySelector('.dt-mb');
    if(src&&body&&src.isConnected){while(body.firstChild)src.appendChild(body.firstChild);}
    o.remove();OPEN=null;}
  function openM(key){var root=document.getElementById('tc-old');if(!root)return;
    var sec=root.querySelector('[data-dt="'+key+'"]');if(!sec)return;
    closeM();var b=sec.querySelector(':scope>.dash-sec-b')||sec;
    var o=document.createElement('div');o.id='dt-ov';o.__src=b;
    o.innerHTML='<div class="dt-m" role="dialog" aria-modal="true"><div class="dt-mh"><b></b><button type="button" class="dt-x" aria-label="關閉">×</button></div><div class="dt-mb"></div></div>';
    o.querySelector('b').textContent=(sec.__dt&&sec.__dt.title)||txt(sec.querySelector('summary'));
    var mb=o.querySelector('.dt-mb');[].slice.call(b.childNodes).forEach(function(c){if(c.nodeName!=='SUMMARY')mb.appendChild(c);});
    document.body.appendChild(o);OPEN=key;
    o.addEventListener('click',function(e){if(e.target===o||e.target.closest('.dt-x'))closeM();});
    /* 裡面的按鈕（去處理、去點名…）按下去會開別的視窗，先讓那個動作跑完，再把這個清單收起來，免得擋住 */
    o.addEventListener('click',function(e){var a=e.target.closest('[data-act],a[href]');if(a&&!a.closest('.dt-mh'))setTimeout(closeM,0);},true);}
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&OPEN)closeM();});
  function tidy(){
    var body=document.getElementById('dashboard-body'),old=document.getElementById('tc-old');
    if(!body||!old||old.getAttribute('data-dt-done'))return;
    BUSY=true;
    try{
      old.setAttribute('data-dt-done','1');old.style.display='none';
      var ob=old.querySelector('.tc-oldb')||old;
      var grid=document.createElement('div');grid.id='dt-wrap';
      var hs=ob.querySelector('.hstats');
      /* 除了標題列、更新時間、數字列以外，每一個區塊（不管是 details 還是一般的卡片）都變成一格 */
      var secs=[].slice.call(ob.children).filter(function(e){return !e.matches('.section-head,.dash-upd,.hstats,script,style')&&txt(e);});
      var tiles=[];
      secs.forEach(function(d,i){var s=d.tagName==='DETAILS'?d.querySelector(':scope>summary'):null;var t=s?txt(s):(txt(d.querySelector('.lesson-label,h2,h3,b'))||txt(d).slice(0,24));
        if(/^📅\s*今天的課/.test(t))return;              /* 行事曆上已經有 */
        var nEl=s&&s.querySelector('.dash-n'),n=nEl?txt(nEl):'';
        var title=t.replace(n,'').trim();
        var key='k'+i+'_'+title.slice(0,8);d.setAttribute('data-dt',key);
        var rr=[].slice.call(d.querySelectorAll('.dash-row'));if(!rr.length)rr=[].slice.call(d.querySelectorAll(':scope>div,:scope>.dash-sec-b>div,:scope>.dash-sec-b>*')).filter(function(x){return x.nodeName!=='SUMMARY'&&txt(x);});
        var rows=rr.slice(0,2).map(function(r){return txt(r).slice(0,46);});
        var hasMore=rr.length>2;
        tiles.push('<button type="button" class="dt-t" data-dt-k="'+key+'"><div class="dt-th"><span class="dt-tt"></span>'+(n?'<span class="dt-n">'+n+'</span>':'')+'</div>'
          +'<div class="dt-pv">'+(rows.length?rows.map(function(r){return '<div class="dt-r"></div>';}).join(''):'<div class="dt-r dt-mut">點開看內容</div>')+'</div>'
          +'<div class="dt-more">'+(hasMore?'看全部 '+(n||'')+' →':'打開 →')+'</div></button>');
        d.__dt={title:title,rows:rows};});
      grid.innerHTML=(hs?'<div class="dt-stats"></div>':'')+'<div class="dt-h">📋 要處理的事</div><div class="dt-grid">'+(tiles.join('')||'<div class="dt-empty">目前沒有要處理的事 🎉</div>')+'</div>';
      if(hs)grid.querySelector('.dt-stats').appendChild(hs);
      /* 舊標題列「⋯ 更多」裡面，上面快捷鍵沒有的按鈕（記一堂課、去批改、寫回饋單、資料健檢、上課約定…）搬到數字列下面一排 */
      try{var have={};[].slice.call(document.querySelectorAll('.tc-qa [data-act]')).forEach(function(x){have[x.getAttribute('data-act')+'|'+txt(x)]=1;});
        var sh=ob.querySelector('.section-head'),ex=sh?[].slice.call(sh.querySelectorAll('[data-act]')).filter(function(x){return !have[x.getAttribute('data-act')+'|'+txt(x)]&&!/更多/.test(txt(x));}):[];
        if(ex.length){var row=document.createElement('div');row.className='dt-acts';ex.forEach(function(x){x.classList.add('btn','btn-sm');row.appendChild(x);});grid.insertBefore(row,grid.querySelector('.dt-h'));}}catch(e){}
      /* 用 textContent 放字，避免學生名字裡的符號被當成 HTML */
      secs.forEach(function(d){if(!d.__dt)return;var k=d.getAttribute('data-dt');var t=grid.querySelector('[data-dt-k="'+k+'"]');if(!t)return;
        t.querySelector('.dt-tt').textContent=d.__dt.title;var rs=t.querySelectorAll('.dt-r:not(.dt-mut)');d.__dt.rows.forEach(function(r,i){if(rs[i])rs[i].textContent=r;});});
      grid.addEventListener('click',function(e){var t=e.target.closest('[data-dt-k]');if(t)openM(t.getAttribute('data-dt-k'));});
      var prev=document.getElementById('dt-wrap');if(prev)prev.remove();
      old.parentNode.insertBefore(grid,old);
      if(OPEN){var k=OPEN;OPEN=null;var o=document.getElementById('dt-ov');if(o)o.remove();openM(k);}
    }catch(e){try{old.style.display='';}catch(x){}}
    BUSY=false;}
  /* V2074 Quinn：「首頁按顯示費用就閃」——首頁一重畫，舊的排法會先出現一下才變成小卡。改成馬上整理（在畫面顯示之前），30ms 後再補一次 */
  function kick(){if(BUSY)return;try{tidy();}catch(e){}clearTimeout(T);T=setTimeout(tidy,30);}
  var css=document.createElement('style');css.textContent=
    '#dt-wrap{margin:14px 0 8px;display:flex;flex-direction:column;gap:10px}'
    +'.dt-stats .hstats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:0}.dt-stats .hst{min-height:0!important;padding:10px 12px!important}.dt-stats .hst .v{font-size:22px!important;margin-top:4px!important}.dt-stats .hst{justify-content:flex-start!important}'
    +'.dt-acts{display:flex;flex-wrap:wrap;gap:6px}.dt-acts [data-act]{display:inline-flex!important}'
    +'.dt-h{font-weight:800;font-size:17px;color:#16202E;margin-top:4px}'
    +'.dt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}'
    +'.dt-t{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:6px;background:#fff;border:1.5px solid #DCE5F0;border-radius:14px;padding:12px 14px;min-height:118px}'
    +'.dt-t:hover{border-color:#1E4C86;box-shadow:0 4px 14px rgba(30,76,134,.10)}.dt-t:focus-visible{outline:2px solid #1E4C86;outline-offset:2px}'
    +'.dt-th{display:flex;align-items:center;gap:8px}.dt-tt{font-weight:700;font-size:15px;color:#16202E;flex:1;min-width:0}'
    +'.dt-n{background:#1E4C86;color:#fff;border-radius:999px;font-size:12.5px;font-weight:700;padding:1px 9px}'
    +'.dt-pv{display:flex;flex-direction:column;gap:3px;flex:1}.dt-r{font-size:13px;color:#5B6B80;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dt-mut{color:#8E9CAF}'
    +'.dt-more{font-size:12.5px;color:#1E4C86;font-weight:700}.dt-empty{color:#5B6B80;padding:10px 2px}'
    +'#dt-ov{position:fixed;inset:0;z-index:900;background:rgba(14,30,56,.45);display:flex;align-items:flex-start;justify-content:center;padding:5vh 14px}'
    +'.dt-m{background:#F4F7FB;border-radius:16px;width:min(880px,100%);max-height:88vh;display:flex;flex-direction:column;box-shadow:0 18px 50px rgba(0,0,0,.25)}'
    +'.dt-mh{display:flex;align-items:center;padding:12px 16px;border-bottom:1px solid #DCE5F0;background:#fff;border-radius:16px 16px 0 0}.dt-mh b{flex:1;font-size:17px}'
    +'.dt-x{all:unset;cursor:pointer;font-size:26px;color:#8E9CAF;padding:0 6px}.dt-mb{overflow:auto;padding:12px 14px}'
    +'@media(max-width:560px){.dt-grid{grid-template-columns:1fr}.dt-t{min-height:0}}';
  document.head.appendChild(css);
  function boot(){var b=document.getElementById('dashboard-body');if(!b){setTimeout(boot,500);return;}
    new MutationObserver(kick).observe(b,{childList:true,subtree:true});kick();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

/* V2070 手機：小卡不能比畫面寬（長的作業名稱會把整頁撐寬，變成要左右滑） */
(function(){var s=document.createElement('style');s.textContent='.dt-grid{grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr))!important}.dt-t{min-width:0!important;max-width:100%;overflow:hidden}.dt-t *{min-width:0;overflow-wrap:anywhere}';document.head.appendChild(s);})();
