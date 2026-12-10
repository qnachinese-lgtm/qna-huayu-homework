/* PLANS_V1 付費方案（學生端）
   老師在後台「付費方案」開放的方案，學生在「我的資料」看得到 → 按「購買」→ 看付款帳號、轉帳 → 上傳截圖。
   存成 results 的 kind:'planbuy'，老師按「開通」後這裡會顯示「使用中，到 YYYY-MM-DD」。
   window.QNA_PLANS.has('supp') 這類檢查留給以後「付了才能用」的地方。 */
(function(){
  function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function L(m){try{return LT(m);}catch(err){return m.zh;}}
  function money(v,c){v=Number(v)||0;c=c||'TWD';return c==='VND'?(v.toLocaleString('en-US')+' VND'):((({TWD:'NT$',USD:'US$'})[c]||'')+v.toLocaleString('en-US'));}
  function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function ready(){return typeof S!=='undefined'&&typeof H!=='undefined'&&typeof DB!=='undefined'&&typeof splitResults==='function'&&typeof ppCardHtml==='function';}
  function plans(){return (S.site&&Array.isArray(S.site.plans))?S.site.plans.filter(function(p){return p&&p.open!==false;}):[];}
  function mine(){return (S.planbuys||[]).filter(function(x){return x&&!x.deleted_at;}).sort(function(a,b){return String(b.created_at||'').localeCompare(String(a.created_at||''));});}
  function active(r){return r.status==='ok'&&(!r.expires_on||r.expires_on>=today());}
  var FILE=null;

  function hookSplit(){if(splitResults.__pl)return;var o=splitResults;
    splitResults=function(d){o.apply(this,arguments);try{d=d||[];S.planbuys=d.filter(function(x){return x&&x.kind==='planbuy';});
      if(Array.isArray(S.results))S.results=S.results.filter(function(x){return !(x&&x.kind==='planbuy');});}catch(err){}};
    splitResults.__pl=1;
    try{if(Array.isArray(S.results)&&S.results.some(function(x){return x&&x.kind==='planbuy';})){S.planbuys=S.results.filter(function(x){return x&&x.kind==='planbuy';});S.results=S.results.filter(function(x){return !(x&&x.kind==='planbuy');});}}catch(err){}}

  function pill(r){var st=r.status||'new',b='border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700;';
    if(st==='ok'&&active(r))return '<span style="'+b+'background:#E6F4EC;color:#1F6A54">'+e(L({zh:'使用中',cn:'使用中',en:'Active',vi:'Đang dùng'}))+'</span>';
    if(st==='ok')return '<span style="'+b+'background:#EEF2F7;color:#5B6B80">'+e(L({zh:'已到期',cn:'已到期',en:'Expired',vi:'Đã hết hạn'}))+'</span>';
    if(st==='no')return '<span style="'+b+'background:#FBEAEA;color:#A33227">'+e(L({zh:'退回',cn:'退回',en:'Returned',vi:'Bị trả lại'}))+'</span>';
    return '<span style="'+b+'background:#E8EFF7;color:#1E4C86">'+e(L({zh:'等老師確認',cn:'等老师确认',en:'Waiting for teacher',vi:'Chờ giáo viên xác nhận'}))+'</span>';}

  function cardHtml(){if(S.preview||!S.me)return '';var ps=plans(),my=mine();if(!ps.length&&!my.length)return '';
    var h='<div class="ip-card"><div class="ip-h">💳 '+e(L({zh:'付費方案',cn:'付费方案',en:'Plans',vi:'Gói dịch vụ'}))+'</div>';
    if(my.length)h+=my.slice(0,6).map(function(r){return '<div style="padding:8px 0;border-top:1px solid #EEF2F7"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>'+e(r.plan_name||'')+'</b>'+pill(r)+'</div>'
      +'<div style="font-size:12.5px;color:#5B6B80">'+(r.status==='ok'?(r.expires_on?e(L({zh:'到 ',cn:'到 ',en:'Until ',vi:'Đến '}))+e(r.expires_on):e(L({zh:'不限時間',cn:'不限时间',en:'No time limit',vi:'Không giới hạn'}))):e(String(r.created_at||'').slice(0,10)))+'</div>'
      +((r.status==='no'&&r.reply)?'<div style="font-size:12.5px;color:#A33227">'+e(L({zh:'老師：',cn:'老师：',en:'Teacher: ',vi:'Giáo viên: '}))+e(r.reply)+'</div>':'')+'</div>';}).join('');
    if(ps.length)h+=ps.map(function(p){var wait=my.some(function(r){return r.plan_id===p.id&&(r.status||'new')==='new';});
      return '<div style="padding:10px 0;border-top:1px solid #EEF2F7"><div style="display:flex;gap:10px;align-items:flex-start"><div style="flex:1;min-width:0"><b>'+e(p.name)+'</b>'
        +'<div style="font-size:13.5px;color:#1E4C86;margin-top:2px">'+e(money(p.price,p.cur))+(Number(p.days)>0?' · '+e(p.days)+' '+e(L({zh:'天',cn:'天',en:'days',vi:'ngày'})):'')+'</div>'
        +(p.desc?'<div style="font-size:13px;color:#5B6B80;margin-top:4px;white-space:pre-line;line-height:1.6">'+e(p.desc)+'</div>':'')+'</div>'
        +(wait?'':'<button type="button" class="btn" data-act="plBuy" data-id="'+e(p.id)+'" style="flex:0 0 auto">'+e(L({zh:'購買',cn:'购买',en:'Buy',vi:'Mua'}))+'</button>')+'</div></div>';}).join('');
    return h+'</div>';}

  function acctHtml(cur){var s=S.site||{};
    var twq=(s.pay_tw_qr&&String(s.pay_tw_qr).trim())||'/tw-qr.png',vnq=(s.pay_vn_qr&&String(s.pay_vn_qr).trim())||'/vn-qr.png';
    var twt=(s.pay_tw&&String(s.pay_tw).trim())||'',vnt=(s.pay_vn&&String(s.pay_vn).trim())||'';
    function blk(flag,label,qr,txt){return '<div style="text-align:center;flex:1 1 180px"><div style="font-weight:700;margin-bottom:6px">'+flag+' '+e(label)+'</div><img src="'+e(qr)+'" alt="QR" style="width:170px;max-width:100%;border-radius:12px;border:1px solid #DCE5F0">'+(txt?'<div style="font-size:13px;color:#5B6B80;margin-top:6px;line-height:1.6;white-space:pre-line">'+e(txt)+'</div>':'')+'</div>';}
    var tw=cur!=='VND',vn=cur!=='TWD';
    return '<div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;margin:10px 0">'+(tw?blk('🇹🇼','台灣 · CTBC',twq,twt):'')+(vn?blk('🇻🇳','Việt Nam · BIDV',vnq,vnt):'')+'</div>';}

  async function shrink(file,max,q){var bm=await createImageBitmap(file);var k=Math.min(1,max/Math.max(bm.width,bm.height));
    var c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(bm,0,0,c.width,c.height);
    return await new Promise(function(r){c.toBlob(r,'image/jpeg',q);});}

  function install(){
    var o=ppCardHtml;ppCardHtml=function(){var a='';try{a=cardHtml();}catch(err){}var b='';try{b=o.apply(this,arguments)||'';}catch(err){}return a+b;};
    H.plBuy=function(id){var p=plans().find(function(x){return x.id===id;});if(!p)return;FILE=null;
      var ov=document.createElement('div');ov.id='pl-ov';ov.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(14,30,56,.5);display:flex;align-items:center;justify-content:center;padding:14px';
      ov.innerHTML='<div style="background:#fff;border-radius:18px;max-width:460px;width:100%;max-height:92vh;overflow:auto;padding:18px 18px 14px;box-shadow:0 18px 50px rgba(0,0,0,.25)">'
        +'<div style="display:flex;align-items:center;gap:8px"><b style="font-size:17px;flex:1">'+e(p.name)+'</b><button type="button" id="pl-x" style="all:unset;cursor:pointer;font-size:24px;color:#8E9CAF;padding:0 4px">×</button></div>'
        +'<div style="font-size:15px;color:#1E4C86;margin-top:4px;font-weight:700">'+e(money(p.price,p.cur))+'</div>'
        +'<div style="font-size:13.5px;color:#5B6B80;margin-top:10px;line-height:1.6">'+e(L({zh:'① 用銀行 App 掃 QR 或照帳號轉帳　② 上傳轉帳成功的截圖　③ 老師確認後就會開通',cn:'① 用银行 App 扫 QR 或照帐号转帐　② 上传转帐成功的截图　③ 老师确认后就会开通',en:'① Transfer with your banking app (scan the QR)  ② Upload a screenshot of the transfer  ③ Your teacher confirms and turns it on',vi:'① Chuyển khoản bằng app ngân hàng (quét QR)  ② Tải lên ảnh chụp giao dịch  ③ Giáo viên xác nhận và kích hoạt'}))+'</div>'
        +acctHtml(p.cur)
        +'<label style="display:block;margin-top:6px;font-size:13.5px;color:#5B6B80">'+e(L({zh:'轉帳截圖',cn:'转帐截图',en:'Screenshot',vi:'Ảnh chụp'}))+'<input type="file" accept="image/*" id="pl-file" style="display:block;margin-top:6px"></label><div id="pl-pv" style="margin-top:8px"></div>'
        +'<label style="display:block;margin-top:8px;font-size:13.5px;color:#5B6B80">'+e(L({zh:'留言給老師（選填）',cn:'留言给老师（选填）',en:'Note to teacher (optional)',vi:'Ghi chú cho giáo viên (không bắt buộc)'}))+'<input type="text" id="pl-note" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1.5px solid #DCE5F0;border-radius:10px;font:inherit;font-size:16px;margin-top:4px"></label>'
        +'<div id="pl-err" style="color:#A33227;font-size:13px;min-height:18px;margin-top:6px"></div>'
        +'<button type="button" class="btn" id="pl-send" style="width:100%;justify-content:center;background:#1E4C86;color:#fff;border-color:#1E4C86">'+e(L({zh:'送出給老師',cn:'送出给老师',en:'Send to teacher',vi:'Gửi cho giáo viên'}))+'</button></div>';
      document.body.appendChild(ov);
      ov.addEventListener('click',function(ev){if(ev.target===ov||ev.target.id==='pl-x')ov.remove();});
      ov.querySelector('#pl-file').onchange=function(ev){var f=ev.target.files&&ev.target.files[0];if(!f)return;FILE=f;ov.querySelector('#pl-pv').innerHTML='<img src="'+URL.createObjectURL(f)+'" alt="" style="max-width:100%;max-height:200px;border-radius:8px;display:block">';};
      ov.querySelector('#pl-send').onclick=function(){send(ov,p);};};
  }
  async function send(ov,p){var err=ov.querySelector('#pl-err'),btn=ov.querySelector('#pl-send');
    if(!FILE){err.textContent=L({zh:'請先選轉帳截圖',cn:'请先选转帐截图',en:'Please choose the screenshot first',vi:'Vui lòng chọn ảnh trước'});return;}
    btn.disabled=true;btn.textContent=L({zh:'上傳中…',cn:'上传中…',en:'Uploading…',vi:'Đang tải lên…'});err.textContent='';
    try{var uid=(typeof myUid==='function'&&myUid())||'',img='',path='';
      if(uid&&window.firebase&&firebase.storage){try{var b=await shrink(FILE,1600,0.82);var ref=firebase.storage().ref('uploads/'+uid+'/planbuy_'+Date.now()+'.jpg');
        await ref.put(b,{contentType:'image/jpeg'});img=await ref.getDownloadURL();path=ref.fullPath;}catch(x){img='';}}
      if(!img){var b2=await shrink(FILE,1000,0.6);img=await new Promise(function(r){var fr=new FileReader();fr.onload=function(){r(fr.result);};fr.readAsDataURL(b2);});
        if(img.length>900000)throw new Error(L({zh:'圖片太大',cn:'图片太大',en:'Image too large',vi:'Ảnh quá lớn'}));}
      var u=(S.me&&S.me.uid)||uid||'';
      await DB.insert('results',{kind:'planbuy',uid:u,student_id:(S.me&&S.me.id)||'',student_name:(S.me&&S.me.name)||'',plan_id:p.id,plan_name:p.name,plan_kind:p.kind||'other',
        price:Number(p.price)||0,cur:p.cur||'TWD',days:Number(p.days)||0,note:String(ov.querySelector('#pl-note').value||'').trim(),img:img,img_path:path,status:'new',reply:'',created_at:new Date().toISOString()});
      var rAll=u?await DB.listWhere('results','uid',u):(await DB.list('results')).filter(function(x){return x.student_id===S.me.id;});
      splitResults(rAll);ov.remove();
      try{toast(L({zh:'已送出，等老師確認',cn:'已送出，等老师确认',en:'Sent — waiting for your teacher',vi:'Đã gửi, chờ giáo viên xác nhận'}));}catch(x){}
      try{renderSection();}catch(x){}}
    catch(x){btn.disabled=false;btn.textContent=L({zh:'送出給老師',cn:'送出给老师',en:'Send to teacher',vi:'Gửi cho giáo viên'});err.textContent=L({zh:'送出失敗：',cn:'送出失败：',en:'Failed: ',vi:'Không gửi được: '})+((x&&x.message)||x);}}
  window.QNA_PLANS={has:function(kind){try{return (S.planbuys||[]).some(function(r){return r&&r.plan_kind===kind&&active(r);});}catch(err){return false;}}};
  var n=0,t=setInterval(function(){if(!ready()){if(++n>240)clearInterval(t);return;}clearInterval(t);try{hookSplit();install();}catch(err){}},250);
})();
