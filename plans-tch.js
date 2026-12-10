/* PLANS_V1 付費方案（老師端）
   Quinn：「你覺得哪些可以來做收費的」→ 選 12345，價格自己在後台填，先做共用系統＋代辦服務。
   · 方案存在 site 文件的 plans（跟開班設定 join_classes 一樣的地方）。
   · 學生在學生端「我的資料」看到開放的方案 → 轉帳 → 上傳截圖 → results 的 kind:'planbuy'（跟轉帳截圖同一套）。
   · 這裡按「✓ 開通」：有天數的方案從今天起算到期日，到期自動不算數；也可以順便記進那位學生的繳費記錄。
   · 也可以不經過學生，直接幫某位學生開通（當面收現金的時候）。
   · 以後要「付了才能用」的地方（補充教材、TOCFL、繪本館、合作老師）都查 planbuy，種類用 kind 分。 */
(function(){
  var KINDS=[['agency','代辦申請'],['interview','面試練習'],['writing','代書'],['supp','補充教材'],['tocfl','TOCFL 練習'],['books','繪本館'],['tteach','合作老師平台'],['other','其他']];
  function kindZh(k){for(var i=0;i<KINDS.length;i++)if(KINDS[i][0]===k)return KINDS[i][1];return '其他';}
  function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function money(v,c){v=Number(v)||0;c=c||'TWD';return c==='VND'?(v.toLocaleString('en-US')+' VND'):((({TWD:'NT$',USD:'US$'})[c]||'')+v.toLocaleString('en-US'));}
  function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function addDays(n){var d=new Date();d.setDate(d.getDate()+Number(n||0));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function ready(){return typeof S!=='undefined'&&typeof H!=='undefined'&&typeof DB!=='undefined'&&typeof openModal==='function'&&typeof splitResults==='function';}
  function plans(){return (S.site&&Array.isArray(S.site.plans))?S.site.plans:[];}
  function buys(){return (S.planbuys||[]).filter(function(x){return x&&!x.deleted_at;});}
  function pending(){return buys().filter(function(x){return (x.status||'new')==='new';});}
  function active(r){return r.status==='ok'&&(!r.expires_on||r.expires_on>=today());}
  function stuOf(r){var a=S.students||[];return a.find(function(x){return x.id===r.student_id;})||(r.uid?a.find(function(x){return x.uid===r.uid;}):null)||null;}
  var TAB='new',EDIT=null;

  /* results 裡的 planbuy 不要混進作業清單 */
  function hookSplit(){if(splitResults.__pl)return;var o=splitResults;
    splitResults=function(d){o.apply(this,arguments);try{d=d||[];S.planbuys=d.filter(function(x){return x&&x.kind==='planbuy';});
      if(Array.isArray(S.results))S.results=S.results.filter(function(x){return !(x&&x.kind==='planbuy');});}catch(err){}badge();};
    splitResults.__pl=1;
    try{if(Array.isArray(S.results)&&S.results.some(function(x){return x&&x.kind==='planbuy';})){S.planbuys=S.results.filter(function(x){return x&&x.kind==='planbuy';});S.results=S.results.filter(function(x){return !(x&&x.kind==='planbuy');});}}catch(err){}}

  /* 選單：放在「繳費」那一組，數字是等你確認的 */
  function menu(){var pay=document.querySelector('#tnav [data-k="pay"]');if(!pay)return;var p=pay.parentElement;
    var b=document.querySelector('[data-plans-menu]');
    if(!b){b=document.createElement('button');b.type='button';b.setAttribute('data-plans-menu','');b.innerHTML='💳 付費方案<span class="tn-n"></span>';
      b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();H.plOpen();});p.insertBefore(b,pay.nextSibling);}
    badge();}
  function badge(){var b=document.querySelector('[data-plans-menu] .tn-n');if(!b)return;var n=pending().length;var t=n?String(n):'';if(b.textContent!==t)b.textContent=t;}

  function css(){if(document.getElementById('pl-css'))return;var st=document.createElement('style');st.id='pl-css';
    st.textContent='.pl-tabs{display:flex;gap:6px;margin:0 0 12px;flex-wrap:wrap}.pl-tabs button{all:unset;cursor:pointer;padding:7px 14px;border-radius:999px;font-size:14px;color:#16202E}'
      +'.pl-tabs button.on{background:#EAF0F8;color:#1E4C86;font-weight:600}.pl-tabs em{font-style:normal;font-size:11px;margin-left:5px;background:#1E4C86;color:#fff;border-radius:999px;padding:1px 7px}'
      +'.pl-r{display:flex;gap:12px;border:1px solid #DCE5F0;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fff}'
      +'.pl-img{width:92px;height:92px;object-fit:cover;border-radius:10px;border:1px solid #DCE5F0;cursor:zoom-in;flex:0 0 auto}'
      +'.pl-m{flex:1;min-width:0}.pl-h{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:14px}.pl-a{font-size:13.5px;margin-top:4px;color:#33415C}'
      +'.pl-b{display:flex;gap:7px;flex-wrap:wrap;align-items:center;margin-top:8px;font-size:13px}'
      +'.pl-b input,.pl-b select,.pl-f input,.pl-f select,.pl-f textarea{padding:7px 9px;border:1px solid #DCE5F0;border-radius:8px;font-family:inherit;font-size:14px;box-sizing:border-box}'
      +'.pl-tag{font-size:12px;background:#EAF0F8;color:#1E4C86;border-radius:999px;padding:1px 8px}'
      +'.pl-f{display:grid;grid-template-columns:1fr 1fr;gap:10px 12px}.pl-f label{display:flex;flex-direction:column;gap:4px;font-size:13px;color:#5B6B80}.pl-f .w2{grid-column:1/-1}'
      +'.pl-empty{color:#8E9CAF;padding:14px 2px;font-size:14px;line-height:1.7}'
      +'@media(max-width:560px){.pl-r{flex-direction:column}.pl-img{width:100%;height:180px}.pl-f{grid-template-columns:1fr}}';
    document.head.appendChild(st);}

  function tabs(){var n=pending().length,a=buys().filter(active).length;
    return '<div class="pl-tabs">'
      +'<button data-act="plTab" data-id="new" class="'+(TAB==='new'?'on':'')+'">等你確認'+(n?'<em>'+n+'</em>':'')+'</button>'
      +'<button data-act="plTab" data-id="on" class="'+(TAB==='on'?'on':'')+'">已開通 '+(a||'')+'</button>'
      +'<button data-act="plTab" data-id="set" class="'+(TAB==='set'?'on':'')+'">方案設定 '+(plans().length||'')+'</button></div>';}

  function rowNew(r){var id=e(r.id),s=stuOf(r),cur=r.cur||'TWD',k=cur==='VND'?Math.round((Number(r.price)||0)/10)/100:(Number(r.price)||0);
    return '<div class="pl-r">'+(r.img?'<img class="pl-img" src="'+e(r.img)+'" alt="轉帳截圖" data-act="plZoom" data-id="'+id+'">':'')
      +'<div class="pl-m"><div class="pl-h"><b>'+e(r.student_name||(s&&s.name)||'（沒有名字）')+'</b><span class="pl-tag">'+e(kindZh(r.plan_kind))+'</span><span class="muted">'+e(String(r.created_at||'').slice(0,10))+'</span></div>'
      +'<div class="pl-a">買：<b>'+e(r.plan_name||'')+'</b>　'+e(money(r.price,cur))+(Number(r.days)>0?('・'+e(r.days)+' 天'):'・不限時間')+'</div>'
      +(r.note?'<div class="pl-a">學生留言：'+e(r.note)+'</div>':'')
      +'<div class="pl-b"><label style="display:flex;align-items:center;gap:6px"><input type="checkbox" id="pl-log-'+id+'"'+(s?' checked':' disabled')+'> 同時記進繳費記錄</label>'
      +'<input id="pl-k-'+id+'" type="number" min="0" step="any" value="'+e(String(k))+'" style="width:110px" title="'+(cur==='VND'?'越南盾打千位（500＝500,000 VND）':'金額')+'">'
      +'<span class="muted">'+(cur==='VND'?'千 VND':cur)+'</span></div>'
      +'<div class="pl-b"><button class="btn btn-sm btn-primary" data-act="plOk" data-id="'+id+'">✓ 開通</button>'
      +'<input id="pl-r-'+id+'" type="text" placeholder="退回原因（選填）" style="flex:1 1 160px;min-width:0"><button class="btn btn-sm" data-act="plNo" data-id="'+id+'">↩ 退回</button></div>'
      +'</div></div>';}
  function rowOn(r){var id=e(r.id),s=stuOf(r),on=active(r);
    return '<div class="pl-r"><div class="pl-m"><div class="pl-h"><b>'+e(r.student_name||(s&&s.name)||'')+'</b><span class="pl-tag">'+e(kindZh(r.plan_kind))+'</span>'
      +(on?'<span class="badge badge-ok">使用中</span>':'<span class="badge">已到期</span>')+'</div>'
      +'<div class="pl-a">'+e(r.plan_name||'')+'　'+(r.expires_on?('到 '+e(r.expires_on)):'不限時間')+'　<span class="muted">開通：'+e(String(r.approved_at||r.created_at||'').slice(0,10))+(r.by_teacher?'（你直接開通）':'')+'</span></div>'
      +(on?'<div class="pl-b"><button class="btn btn-sm btn-ghost" data-act="plStop" data-id="'+id+'">提前關閉</button></div>':'')+'</div></div>';}

  function planForm(p){p=p||{};var ks=KINDS.map(function(k){return '<option value="'+k[0]+'"'+((p.kind||'agency')===k[0]?' selected':'')+'>'+k[1]+'</option>';}).join('');
    return '<div class="pl-r" style="display:block"><div class="pl-f">'
      +'<label class="w2">方案名稱<input id="pf-name" value="'+e(p.name||'')+'" placeholder="例如：面試練習 5 次"></label>'
      +'<label>種類<select id="pf-kind">'+ks+'</select></label>'
      +'<label>開放購買<select id="pf-open"><option value="1"'+(p.open!==false?' selected':'')+'>開放</option><option value="0"'+(p.open===false?' selected':'')+'>先不開放</option></select></label>'
      +'<label>價格<input id="pf-price" type="number" min="0" step="any" value="'+e(p.price!=null?p.price:'')+'" placeholder="完整金額，例如 500000"></label>'
      +'<label>幣別<select id="pf-cur">'+['TWD','VND','USD'].map(function(c){return '<option value="'+c+'"'+((p.cur||'VND')===c?' selected':'')+'>'+({TWD:'臺幣',VND:'越南盾',USD:'美元'})[c]+'</option>';}).join('')+'</select></label>'
      +'<label>可以用幾天<input id="pf-days" type="number" min="0" step="1" value="'+e(p.days!=null?p.days:'')+'" placeholder="0＝不限時間"></label>'
      +'<label class="w2">說明（學生看得到）<textarea id="pf-desc" rows="3" placeholder="包含什麼、怎麼進行">'+e(p.desc||'')+'</textarea></label>'
      +'</div><div class="pl-b" style="margin-top:12px"><button class="btn btn-primary btn-sm" data-act="plSave" data-id="'+e(p.id||'')+'">儲存</button><button class="btn btn-sm btn-ghost" data-act="plCancel">取消</button>'
      +(p.id?'<span style="flex:1"></span><button class="btn btn-sm btn-ghost" data-act="plDel" data-id="'+e(p.id)+'" style="color:#A33227">刪掉這個方案</button>':'')+'</div></div>';}
  function rowPlan(p){return '<div class="pl-r"><div class="pl-m"><div class="pl-h"><b>'+e(p.name)+'</b><span class="pl-tag">'+e(kindZh(p.kind))+'</span>'+(p.open===false?'<span class="badge">沒開放</span>':'<span class="badge badge-ok">開放中</span>')+'</div>'
      +'<div class="pl-a">'+e(money(p.price,p.cur))+'・'+(Number(p.days)>0?e(p.days)+' 天':'不限時間')+'</div>'+(p.desc?'<div class="pl-a muted" style="white-space:pre-line">'+e(p.desc)+'</div>':'')
      +'<div class="pl-b"><button class="btn btn-sm" data-act="plEdit" data-id="'+e(p.id)+'">修改</button><button class="btn btn-sm btn-ghost" data-act="plGive" data-id="'+e(p.id)+'">直接幫學生開通</button></div></div></div>';}

  function body(){var h=tabs();
    if(TAB==='new'){var a=pending();h+=a.length?a.map(rowNew).join(''):'<div class="pl-empty">目前沒有要確認的購買。<br>學生在學生端「我的資料」選方案、上傳轉帳截圖後，會出現在這裡。</div>';}
    else if(TAB==='on'){var b=buys().filter(function(x){return x.status==='ok';}).sort(function(x,y){return (active(y)?1:0)-(active(x)?1:0)||String(y.approved_at||'').localeCompare(String(x.approved_at||''));});
      h+=b.length?b.map(rowOn).join(''):'<div class="pl-empty">還沒有人開通。</div>';}
    else{if(EDIT!==null)h+=planForm(EDIT==='new'?null:plans().find(function(p){return p.id===EDIT;}));
      else h+='<div class="pl-b" style="margin:0 0 10px"><button class="btn btn-primary btn-sm" data-act="plEdit" data-id="new">＋ 新增方案</button></div>';
      var ps=plans();h+=ps.length?ps.map(rowPlan).join(''):(EDIT===null?'<div class="pl-empty">還沒有方案。按「＋ 新增方案」，填名稱、價格、天數就好。<br>開放的方案，學生在學生端「我的資料」就看得到。</div>':'');}
    return h;}
  function show(){css();openModal('<div class="modal modal-wide modal-tall"><div class="modal-head"><h3>💳 付費方案</h3><button class="x" data-act="closeModal">×</button></div><div class="modal-body" id="pl-body">'+body()+'</div><div class="modal-foot"><button class="btn btn-ghost" data-act="closeModal">關閉</button></div></div>');}
  function repaint(){var b=document.getElementById('pl-body');if(b)b.innerHTML=body();else show();badge();}
  async function reload(){try{if(typeof loadAll==='function')await loadAll();}catch(err){}}

  function install(){
    H.plOpen=function(){TAB=pending().length?'new':(plans().length?'on':'set');EDIT=null;show();};
    H.plTab=function(t){TAB=t;EDIT=null;repaint();};
    H.plEdit=function(id){TAB='set';EDIT=id||'new';repaint();};
    H.plCancel=function(){EDIT=null;repaint();};
    H.plSave=async function(id){var g=function(x){var el=document.getElementById(x);return el?el.value:'';};
      var name=String(g('pf-name')).trim();if(!name)return toast('請填方案名稱');var price=Number(g('pf-price'));if(!(price>=0)||g('pf-price')==='')return toast('請填價格');
      if(!S.site||!S.site.id)return toast('讀不到網站設定，請重新整理再試');
      var p={id:id||('pl'+Date.now().toString(36)),name:name,kind:g('pf-kind'),open:g('pf-open')==='1',price:price,cur:g('pf-cur'),days:Math.max(0,Math.round(Number(g('pf-days'))||0)),desc:String(g('pf-desc')).trim()};
      var list=plans().slice(),i=list.findIndex(function(x){return x.id===p.id;});if(i>=0)list[i]=p;else list.push(p);
      try{if(typeof ensureAuthFresh==='function')await ensureAuthFresh();await DB.update('site',S.site.id,{plans:list});S.site.plans=list;EDIT=null;repaint();toast('已儲存'+(p.open?'，學生馬上看得到':''));}
      catch(err){toast(typeof writeErr==='function'?writeErr('儲存失敗',err):'儲存失敗');}};
    H.plDel=async function(id){if(!confirm('刪掉這個方案？已經開通的學生不受影響。'))return;var list=plans().filter(function(x){return x.id!==id;});
      try{if(typeof ensureAuthFresh==='function')await ensureAuthFresh();await DB.update('site',S.site.id,{plans:list});S.site.plans=list;EDIT=null;repaint();toast('已刪掉');}
      catch(err){toast(typeof writeErr==='function'?writeErr('刪除失敗',err):'刪除失敗');}};
    H.plZoom=function(id){var r=buys().find(function(x){return x.id===id;});if(!r||!r.img)return;var z=document.createElement('div');
      z.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(10,20,40,.85);display:grid;place-items:center;padding:16px;cursor:zoom-out';
      z.innerHTML='<img src="'+e(r.img)+'" alt="" style="max-width:100%;max-height:100%;border-radius:10px">';z.onclick=function(){z.remove();};document.body.appendChild(z);};
    H.plOk=async function(id){var r=buys().find(function(x){return x.id===id;});if(!r)return;var s=stuOf(r);
      var log=document.getElementById('pl-log-'+id),k=document.getElementById('pl-k-'+id);var now=new Date().toISOString();
      var patch={status:'ok',approved_at:now,expires_on:Number(r.days)>0?addDays(r.days):'',reply:''};
      try{if(typeof ensureAuthFresh==='function')await ensureAuthFresh();
        if(log&&log.checked&&s){var amount=Number(k&&k.value);if(!(amount>=0))return toast('請填金額');
          var entry={date:today(),amount:amount,currency:r.cur||'TWD',sessions:null,note:('付費方案：'+(r.plan_name||'')).slice(0,120),conv:null,proof_id:r.id};
          var payments=(s.payments||[]).concat([entry]);
          await DB.update('students',s.id,{payments:payments,payment_date:payments.map(function(p){return p&&p.date;}).filter(Boolean).sort().pop()||s.payment_date||null});}
        await DB.update('results',id,patch);Object.assign(r,patch);await reload();repaint();if(typeof render==='function')render();
        toast('已開通'+(patch.expires_on?('，到 '+patch.expires_on):''));}
      catch(err){toast(typeof writeErr==='function'?writeErr('開通失敗',err):'開通失敗');}};
    H.plNo=async function(id){var r=buys().find(function(x){return x.id===id;});if(!r)return;var el=document.getElementById('pl-r-'+id);var reply=el?String(el.value||'').trim():'';
      try{if(typeof ensureAuthFresh==='function')await ensureAuthFresh();var patch={status:'no',reply:reply,answered_at:new Date().toISOString()};
        await DB.update('results',id,patch);Object.assign(r,patch);repaint();toast('已退回，學生看得到原因');}
      catch(err){toast(typeof writeErr==='function'?writeErr('退回失敗',err):'退回失敗');}};
    H.plStop=async function(id){var r=buys().find(function(x){return x.id===id;});if(!r)return;if(!confirm('提前關閉「'+(r.plan_name||'')+'」？'))return;
      var d=new Date();d.setDate(d.getDate()-1);var y=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
      try{if(typeof ensureAuthFresh==='function')await ensureAuthFresh();await DB.update('results',id,{expires_on:y,stopped_at:new Date().toISOString()});r.expires_on=y;repaint();toast('已關閉');}
      catch(err){toast(typeof writeErr==='function'?writeErr('關閉失敗',err):'關閉失敗');}};
    /* 當面收錢：直接幫學生開通（不用截圖） */
    H.plGive=function(pid){var p=plans().find(function(x){return x.id===pid;});if(!p)return;
      var st=(S.students||[]).filter(function(s){return s&&!s.deleted_at&&!s.archived;}).slice().sort(function(a,b){return String(a.name||'').localeCompare(String(b.name||''));});
      var b=document.getElementById('pl-body');if(!b)return;
      b.innerHTML=tabs()+'<div class="pl-r" style="display:block"><div class="pl-h"><b>直接幫學生開通：'+e(p.name)+'</b></div><div class="pl-f" style="margin-top:10px">'
        +'<label class="w2">學生<select id="pg-s"><option value="">選一位學生</option>'+st.map(function(s){return '<option value="'+e(s.id)+'">'+e(s.name||s.id)+'</option>';}).join('')+'</select></label>'
        +'<label class="w2" style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" id="pg-log" checked> 同時記進繳費記錄（'+e(money(p.price,p.cur))+'）</label></div>'
        +'<div class="pl-b" style="margin-top:12px"><button class="btn btn-primary btn-sm" data-act="plGiveGo" data-id="'+e(p.id)+'">開通</button><button class="btn btn-sm btn-ghost" data-act="plCancel">取消</button></div></div>';};
    H.plGiveGo=async function(pid){var p=plans().find(function(x){return x.id===pid;});var sid=(document.getElementById('pg-s')||{}).value;if(!p)return;if(!sid)return toast('請選學生');
      var s=(S.students||[]).find(function(x){return x.id===sid;});if(!s)return;var log=document.getElementById('pg-log');var now=new Date().toISOString();
      var doc={kind:'planbuy',uid:s.uid||'',student_id:s.id,student_name:s.name||'',plan_id:p.id,plan_name:p.name,plan_kind:p.kind,price:p.price,cur:p.cur,days:p.days,
        img:'',note:'',status:'ok',by_teacher:true,approved_at:now,expires_on:Number(p.days)>0?addDays(p.days):'',reply:'',created_at:now};
      try{if(typeof ensureAuthFresh==='function')await ensureAuthFresh();
        if(log&&log.checked){var amt=p.cur==='VND'?Math.round((Number(p.price)||0)/10)/100:(Number(p.price)||0);
          var payments=(s.payments||[]).concat([{date:today(),amount:amt,currency:p.cur,sessions:null,note:('付費方案：'+p.name).slice(0,120),conv:null}]);
          await DB.update('students',s.id,{payments:payments,payment_date:payments.map(function(x){return x&&x.date;}).filter(Boolean).sort().pop()||null});}
        await DB.insert('results',doc);await reload();TAB='on';EDIT=null;repaint();toast('已幫 '+(s.name||'')+' 開通');}
      catch(err){toast(typeof writeErr==='function'?writeErr('開通失敗',err):'開通失敗');}};
    /* 以後要「付了才能用」的地方共用 */
    window.QNA_PLANS={list:plans,buys:buys,active:active,kindZh:kindZh};
  }
  var n=0,t=setInterval(function(){if(!ready()){if(++n>240)clearInterval(t);return;}clearInterval(t);
    try{hookSplit();install();}catch(err){}
    menu();setInterval(function(){try{menu();}catch(err){}},2000);},250);
})();
