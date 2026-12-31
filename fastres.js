/* FASTRES_V2314 Quinn：「手機版為什麼跑教師網頁那麼慢」——作業紀錄先讀最近 3 個月＋所有還沒批改的，
   更早的在背景補進來（補好畫面自動更新）。之後每次存檔重讀，只重讀最近的部分，舊的用記住的那份。
   只有主管理員這樣做；其他管理員照舊整包讀。任何一步出錯就退回原本「整包讀」的做法。 */
(function(){
  if(!window.DB||!DB.list||!window.firebase||!firebase.firestore)return;
  var origList=DB.list,origUpdate=DB.update,origRemove=DB.remove,origUpsert=DB.upsertResult,origInsert=DB.insert;
  var OLD=null,full=false,cutISO=null,bgP=null;
  function isOwnerNow(){try{return typeof IS_OWNER!=='undefined'&&!!IS_OWNER;}catch(e){return false;}}
  function byCreated(a,b){return String(a.created_at||'').localeCompare(String(b.created_at||''));}
  async function recent(){
    if(!cutISO)cutISO=new Date(Date.now()-90*864e5).toISOString();
    var col=firebase.firestore().collection('results');
    var r=await Promise.all([col.where('created_at','>=',cutISO).get(),col.where('status','in',['pending','submitted']).get()]);
    var m=new Map();r[0].docs.concat(r[1].docs).forEach(function(d){m.set(d.id,Object.assign({id:d.id},d.data()));});
    return m;}
  function arr(m){return Array.from(m.values()).sort(byCreated);}
  function apply(){
    try{
      if(typeof splitResults!=='function'||typeof S==='undefined'||!OLD)return;
      var keys=['results','mistakes','acts','hanzis','leavereqs','payproofs','reviews','sentences','quizResults','discussions','shadows','gpracs','hwvs','wbdocs','lqps','wts','fhws'];
      var cur=[],have=new Set();
      keys.forEach(function(k){(S[k]||[]).forEach(function(x){if(x&&!have.has(x.id)){have.add(x.id);cur.push(x);}});});
      OLD.forEach(function(v,k){if(!have.has(k))cur.push(v);});
      cur.sort(byCreated);splitResults(cur);
      var mr=document.getElementById('modal-root'),ae=document.activeElement;
      var busy=(mr&&mr.innerHTML.trim())||(ae&&(/INPUT|TEXTAREA|SELECT/.test(ae.tagName)||ae.isContentEditable));
      if(!busy&&typeof render==='function')render();
    }catch(e){}}
  function bg(){
    return origList('results').then(function(all){
      OLD=new Map();all.forEach(function(r){if(!(typeof r.created_at==='string'&&r.created_at>=cutISO))OLD.set(r.id,r);});
      full=true;apply();
    }).catch(function(){bgP=null;});}
  DB.list=async function(table){
    if(table!=='results'||!isOwnerNow())return origList.apply(this,arguments);
    try{
      var m=await recent();
      if(full&&OLD){OLD.forEach(function(v,k){if(!m.has(k))m.set(k,v);});return arr(m);}
      if(!bgP)bgP=bg();
      return arr(m);
    }catch(e){return origList.apply(this,arguments);}};
  function invalidate(){OLD=null;full=false;bgP=null;}
  DB.update=async function(table,id,patch){var r=await origUpdate.apply(this,arguments);
    try{if(table==='results'&&OLD&&OLD.has(id))Object.assign(OLD.get(id),patch||{});}catch(e){}return r;};
  DB.remove=async function(table,id){var r=await origRemove.apply(this,arguments);
    try{if(table==='results'&&OLD)OLD.delete(id);else if(table==='lessons'||table==='students')invalidate();}catch(e){}return r;};
  if(origUpsert)DB.upsertResult=async function(){var r=await origUpsert.apply(this,arguments);invalidate();return r;};
  window.__fastres={invalidate:invalidate,state:function(){return {full:full,old:OLD?OLD.size:null,cut:cutISO};}};
})();
