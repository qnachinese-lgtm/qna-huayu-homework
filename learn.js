/* PRACT_V1781 學生練習帳號（learn.html）
   Quinn：學生可以用班級代碼，或註冊「練習帳號」自己練習。
   - 註冊要 Email 驗證；資料存在 pstudents/{uid}，跟學習平台 students、線上課 members 分開。
   - 自己練習用華語八千詞（pinyin-words.js 的 PY8000，七個等級）。
   - 免費開放到 psettings/main.free_to（預設到準備二級）；再往上要填回饋申請，老師在後台開通（pstudents.lv_to）。
   - 每一次練習存在 pstudents/{uid}/sessions；錯的詞記在 pstudents.wrong（錯題本）。 */
(function(){
'use strict';
var VER='V1947';/* VERNUM_V1888 Quinn：「我希望是以版本放上來而不是寫日期」——跟 learn.js?v= 同一個號碼，每次更新都加一 */
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var tt=null;function toast(s,ms){var t=$('toast');t.textContent=s;t.hidden=false;clearTimeout(tt);tt=setTimeout(function(){t.hidden=true},ms||2400)}
var LVS=['準備一級','準備二級','入門級','基礎級','進階級','高階級','流利級'];
var COUNTRIES=['越南','臺灣','泰國','印尼','菲律賓','日本','韓國','美國','其他'];
var FREE_DEFAULT=1;
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function dayStr(off){var d=new Date();d.setDate(d.getDate()-off);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}

/* ====== 拼音核心（跟 pinyin.html 同一套） ====== */
var TONES={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù','ü':'ǖǘǚǜ'};
var REV={};Object.keys(TONES).forEach(function(b){TONES[b].split('').forEach(function(c,i){REV[c]=[b,i+1]})});
var VOW='aeiouü';
function norm(s){return String(s).normalize('NFC').toLowerCase().replace(/u:/g,'ü').replace(/v/g,'ü')}
var SYL=/(zh|ch|sh|[bpmfdtnlgkhjqxzcsrwy])?([aeiouü]+)(ng|n|r)?(?![aeiouü])/y;
function segment(p){var out=[],i=0;while(i<p.length){SYL.lastIndex=i;var m=SYL.exec(p);if(m&&m[0].length){out.push([i,i+m[0].length,false]);i+=m[0].length}else{out.push([i,i+1,true]);i++}}return out}
function parsePinyin(str){var s=norm(str),syls=[],chunk=[];
  function flush(d){if(!chunk.length)return;var plain=chunk.map(function(c){return c.ch}).join('');var segs=segment(plain);
    segs.forEach(function(sg,k){var a=sg[0],b=sg[1],t=0;for(var j=a;j<b;j++)if(chunk[j].t)t=chunk[j].t;if(!t&&k===segs.length-1&&d!=null)t=d;
      var base=plain.slice(a,b).replace(/^([jqxy])ü/,'$1u');syls.push({base:base,tone:t||5,junk:sg[2]})});chunk=[]}
  for(var ci=0;ci<s.length;ci++){var c=s[ci];
    if(REV[c])chunk.push({ch:REV[c][0],t:REV[c][1]});else if(/[a-zü]/.test(c))chunk.push({ch:c,t:0});else if(/[0-5]/.test(c))flush(c==='0'?5:+c);else flush(null)}
  flush(null);return syls}
function markIndex(b){if(b.indexOf('a')>=0)return b.indexOf('a');if(b.indexOf('e')>=0)return b.indexOf('e');if(b.indexOf('ou')>=0)return b.indexOf('o');for(var i=b.length-1;i>=0;i--)if(VOW.indexOf(b[i])>=0)return i;return -1}
function markSyl(b,t){var bb=b.replace(/^([nl])u$/,'$1u');if(t===5)return bb;var i=markIndex(bb);if(i<0)return bb;return bb.slice(0,i)+TONES[bb[i]][t-1]+bb.slice(i+1)}
function makeItem(line){var sp=line.indexOf(' ');if(sp<0)return null;var h=line.slice(0,sp).trim(),p=line.slice(sp+1).trim();
  var pp=p.split('|');var words=pp[0].trim().split(/\s+/).map(function(w){return parsePinyin(w)}).filter(function(w){return w.length});
  var syls=[].concat.apply([],words);
  if(pp[1]){var A=parsePinyin(pp[1]);if(A.length===syls.length)A.forEach(function(a,i){if(a.base===syls[i].base&&a.tone!==syls[i].tone)syls[i].alt=a.tone;else if(a.base!==syls[i].base){syls[i].altb=a.base;syls[i].altt=a.tone}})}/*ALTB_V1939 Quinn：「shǐjìn shǐjìng 兩種都可以」——詞表「|」後面音節不同的讀法也算對*/
  /* PYALT_V1824 Quinn：「有些如果是兩個都行，就兩個都可以」——八千詞和教育部辭典只差輕聲的，兩種都算對 */
  var PA=window.PY_ALT&&window.PY_ALT[h];if(PA){var B=parsePinyin(PA);if(B.length===syls.length)B.forEach(function(a,i){if(a.base===syls[i].base&&a.tone!==syls[i].tone&&syls[i].alt==null)syls[i].alt=a.tone})}
  var hz=Array.from(h).filter(function(c){return /[\u3400-\u9fff]/.test(c)});
  /* BUNEU_V1798 Quinn：「對不起應該是 duì bù qǐ」——詞中間輕聲的「不」改成本調（照變調規則），輕聲的讀法當「也算對」 */
  if(hz.length===syls.length)hz.forEach(function(c,i){var s=syls[i];if(c==='不'&&s.tone===5&&s.base==='bu'){var nt=syls[i+1]&&syls[i+1].tone===4?2:4;s.alt=5;s.tone=nt;}});
  return {h:h,p:pp[0].trim(),syls:syls,ok:syls.length&&!syls.some(function(s){return s.junk})&&hz.length===syls.length&&hz.length===Array.from(h).length}}
var LEVEL_CACHE={};
function levelItems(j){if(LEVEL_CACHE[j])return LEVEL_CACHE[j];var raw=(window.PY8000||[])[j]||'';
  var arr=raw.split('\n').map(function(x){return makeItem(x)}).filter(function(x){return x&&x.ok});LEVEL_CACHE[j]=arr;return arr}
function isZY(){return S.prof&&S.prof.scr==='zy'}
function showSyls(syls){return isZY()?syls.map(function(s){return ZY.syl(s.base,s.tone)}).join(' '):syls.map(function(s){return markSyl(s.base,s.tone)}).join('')}
function sylAnswer(it){return showSyls(it.syls)}

/* ====== Firebase ====== */
var auth=null,db=null;
try{if(!firebase.apps.length)firebase.initializeApp(window.FIREBASE_CONFIG);auth=firebase.auth();db=firebase.firestore();}catch(e){}
var FV=firebase.firestore&&firebase.firestore.FieldValue;
var S={mode:(location.hash==='#reg'||/[?&]c=CUZ2WL\b/i.test(location.search)?'reg':location.hash==='#login'?'acc':'code'),/*UREG2_V1917 這個班的連結直接開註冊頁*/rd:{},user:null,prof:null,set:{free_to:FREE_DEFAULT},lv:0,run:null,cls:{}};
/* PREVIEW_V1842 Quinn：「老師那邊也可以進去看到學生的畫面」——learn.html?preview=1 老師預覽：不用學生帳號、不存任何紀錄
   &sid=學生 uid：照這位學生的設定（拼音/注音、首頁顯示、老師給的詞）；&pc=班級代碼：照這個班的首頁設定；&scr=zy 看注音 */
var PV=(function(){try{var q=new URLSearchParams(location.search);if(q.get('preview')!=='1')return null;return {sid:q.get('sid')||'',pc:String(q.get('pc')||'').toUpperCase().replace(/[^A-Z0-9]/g,''),scr:q.get('scr')||''}}catch(e){return null}})();
var PVREF={get:function(){return Promise.resolve({exists:false,data:function(){return null}})},update:function(){return Promise.resolve()},set:function(){return Promise.resolve()},delete:function(){return Promise.resolve()},collection:function(){return {add:function(){return Promise.resolve()}}}};
async function pvStart(u){S.preview=true;S.user={uid:'__preview__',email:'',emailVerified:true};var prof=null;
  if(PV.sid&&u){try{var d=await db.collection('pstudents').doc(PV.sid).get();if(d.exists)prof=JSON.parse(JSON.stringify(d.data()))}catch(e){}}
  if(!prof)prof={name:'學生',scr:'py',classes:PV.pc?[PV.pc]:[],total:0,ok:0,days:{},wrong:{},lessons:{}};
  if(PV.scr==='zy'||PV.scr==='py')prof.scr=PV.scr;prof.req=null;S.prof=prof;S.pvName=PV.sid?(prof.name||'這位學生'):'';
  try{var st=await db.collection('psettings').doc('main').get();if(st.exists&&st.data().free_to!=null)S.set.free_to=+st.data().free_to}catch(e){}
  S.lv=Math.min(S.lv,maxOpen());home()}
function pvBind(){if(!S.preview)return;var o=$('out');if(o){var osp=o.querySelector('span');(osp||o).textContent='結束預覽';o.onclick=function(){try{if(window.opener){window.close();return}}catch(e){}if(history.length>1)history.back();else location.href='class.html'}}
  var b=document.createElement('div');b.className='pv-bar';var zy=isZY();
  b.innerHTML='<span class="pv-t">👀 老師預覽'+(S.pvName?'：'+esc(S.pvName)+' 看到的畫面':'：學生看到的畫面')+'</span><small>練習不會存紀錄</small><span class="pv-seg"><button type="button" data-pvz="py" class="'+(zy?'':'on')+'">拼音</button><button type="button" data-pvz="zy" class="'+(zy?'on':'')+'">注音</button></span>';
  var st=$('stage');if(st&&st.firstChild)st.insertBefore(b,st.firstChild);
  b.querySelectorAll('[data-pvz]').forEach(function(x){x.onclick=function(){S.prof.scr=x.dataset.pvz;home()}})}
/* GUEST_V1866 Quinn：「臺北美國學校老師的學生，只打班級代碼也看到跟練習帳號一樣的首頁」
   老師在班級「設定」打開 full_home，學生輸入這個班的代碼＋名字，就用「代碼學生」身分進練習首頁。
   不用帳號：紀錄存在這台裝置（localStorage qna_gprof）；練習的總數另外寫一份到 tstudents/{班級}_{裝置}.prac 給老師看。 */
var GKEY='qna_gprof';
function gGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function gSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function gDev(){var d=gGet('qna_guest_dev');if(!d){d=Math.random().toString(36).slice(2)+Date.now().toString(36);gSet('qna_guest_dev',d)}return d}
function GFP(){this.segs=[].slice.call(arguments)}
var GFV={increment:function(n){return {__inc:n}},delete:function(){return {__del:1}}};
function gApply(o,path,v){var segs=path instanceof GFP?path.segs:String(path).split('.'),x=o;for(var i=0;i<segs.length-1;i++){if(typeof x[segs[i]]!=='object'||x[segs[i]]==null)x[segs[i]]={};x=x[segs[i]]}var k=segs[segs.length-1];
  if(v&&v.__del)delete x[k];else if(v&&v.__inc!=null)x[k]=(+x[k]||0)+v.__inc;else x[k]=v}
/* GSAVE_V1887 Quinn：「臺北美國學校的學生進入班級就做，不需要註冊也存起來；除了臺北美國學校，全部都要註冊才可以存紀錄跟貼紙」
   GSAVE 裡的班（或班級資料 guest_save:true）：代碼學生的紀錄、貼紙存在裝置，也回報給老師。其他班：可以玩，但練習紀錄和貼紙不存，提醒去註冊。老師出的作業成績照舊記錄。 */
var GSAVE=['TELRUG'];/* V1889 Quinn：臺北美國學校換成 TELRUG 這個班 */
function gCan(){if(!S.guest)return true;var c=gGet('qna_gcls')||'';var x=S.cls&&S.cls[c];if(x&&x.guest_save===false)return false;if(GSAVE.indexOf(c)>=0)return true;return true}/* GREC_V2286 Quinn：「這裡幫我也紀錄」——代碼學生的自己練習都記下來、回報老師（班級 guest_save:false 才不存） */
function gBasic(p){var o={};['name','scr','country','lang','contact','classes'].forEach(function(k){if(p[k]!=null)o[k]=p[k]});return o}
function gPersist(p){gSet(GKEY,JSON.stringify(gCan()?p:gBasic(p)))}
function regNote(t){return S.guest&&!gCan()?'<div class="rg-note"><span>📌 '+(t||'這次的紀錄和貼紙沒有存起來。')+'</span><button type="button" data-goreg>註冊練習帳號就能存 →</button></div>':''}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-goreg]');if(!b)return;e.preventDefault();/* GMIG_V2293 Quinn 選 5：代碼學生按「註冊」時，把這台裝置的紀錄帶到新帳號 */try{var _gp=gGet(GKEY);if(_gp)localStorage.setItem('qna_gmig',JSON.stringify({p:JSON.parse(_gp),c:gGet('qna_gcls')||'',at:Date.now()}))}catch(x){}try{localStorage.removeItem('qna_gcls')}catch(x){}location.href='learn.html#reg';setTimeout(function(){location.reload()},50)});
(function(){var st=document.createElement('style');st.textContent='.rg-note{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#FFF8E8;border:1px solid #F3DDA8;border-radius:14px;padding:10px 14px;margin:0 0 12px;text-align:left;font-size:14px;color:#7A5A3A}.rg-note span{flex:1;min-width:180px}.rg-note button{border:0;background:var(--p);color:#fff;border-radius:999px;padding:8px 14px;font-family:inherit;font-size:14px;cursor:pointer;white-space:nowrap}';document.head.appendChild(st)})();
var GREF={get:function(){return Promise.resolve({exists:true,data:function(){return JSON.parse(JSON.stringify(S.prof))}})},
  update:function(){var a=arguments,p=S.prof;if(a.length===1&&typeof a[0]==='object'&&!(a[0] instanceof GFP)){Object.keys(a[0]).forEach(function(k){gApply(p,k,a[0][k])})}else{for(var i=0;i+1<a.length;i+=2)gApply(p,a[i],a[i+1])}
    gPersist(p);if(gCan())gReport();return Promise.resolve()},
  set:function(o){Object.assign(S.prof,o);gPersist(S.prof);return Promise.resolve()},delete:function(){return Promise.resolve()},
  collection:function(){return {add:function(){return Promise.resolve()}}}};
function gReport(){var c=gGet('qna_gcls');if(!c||!S.prof)return;var p=S.prof,cl=S.cls&&S.cls[c];clearTimeout(gReport.t);gReport.t=setTimeout(function(){
  try{db.collection('tstudents').doc(c+'_'+gDev()).set({class_code:c,owner_uid:(cl&&cl.owner_uid)||'',name:p.name||'同學',dev:gDev(),last_at:new Date().toISOString(),tasks:{__prac:{total:p.total||0,ok:p.ok||0,days:Object.keys(p.days||{}).length,stickers:Object.keys(p.stickers||{}).length,at:new Date().toISOString(),dmap:(function(){var o={},d=p.days||{};Object.keys(d).sort().slice(-14).forEach(function(k){o[k]=+d[k]||0});return o})(),wr:Object.keys(p.wrong||{}).map(function(k){var w=p.wrong[k]||{};return [k,+w.n||0,w.p||'']}).sort(function(a,b){return b[1]-a[1]}).slice(0,12).map(function(a){return a[0]+(a[2]?'('+a[2]+')':'')}),tstat:p.tstat||{},goal:+p.goal||0}}},{merge:true})/* GUEST_V1867 規則只准 tasks 這幾個欄位，所以記在 tasks.__prac */.catch(function(){})}catch(e){}},800)}
async function gStart(){var c=gGet('qna_gcls');if(!c)return false;S.guest=true;S.gdev=gDev();
  FV=GFV;try{firebase.firestore.FieldPath=GFP}catch(e){}
  S.user={uid:'g_'+S.gdev,email:'',emailVerified:true};var p=null;try{p=JSON.parse(gGet(GKEY)||'null')}catch(e){}
  var nm=gGet('qna_guest_name')||'同學';if(!p)p={name:nm,scr:'py',country:''};if(false&&GSAVE.indexOf(c)<0&&!p.__keep){p=Object.assign({total:0,ok:0,days:{},wrong:{},lessons:{},stickers:{}},gBasic(p))}['total','ok'].forEach(function(k){if(p[k]==null)p[k]=0});['days','wrong','lessons'].forEach(function(k){if(!p[k])p[k]={}});p.classes=[c];p.req=null;S.prof=p;gPersist(p);
  try{var st=await db.collection('psettings').doc('main').get();if(st.exists&&st.data().free_to!=null)S.set.free_to=+st.data().free_to}catch(e){}
  S.lv=Math.min(S.lv,maxOpen());home();return true}
function gOut(){try{localStorage.removeItem('qna_gcls')}catch(e){}location.href='learn.html'}
function pref(){if(S.preview)return PVREF;if(S.guest)return GREF;return db.collection('pstudents').doc(S.user.uid)}


/* ====== ① 入口：班級代碼／登入／註冊 ====== */
/* HDOUT_V1843 Quinn：「登出可以放在上面，這裡太醜了」——登出移到最上面那條，跟語言、官網放一起 */
function hdOut(){var bar=document.querySelector('header.bar');if(!bar)return;var old=document.getElementById('out');if(old)old.remove();var b=document.createElement('button');b.type='button';b.id='out';b.className='home2 hd-out';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5"/><path d="M5 12h11"/></svg><span>登出</span>';bar.appendChild(b);
  var om=document.getElementById('hd-me');if(om)om.remove();var p=S.prof||{};var me=document.createElement('button');me.type='button';me.title='我的資料';me.onclick=profOpen;me.id='hd-me';me.className='hd-me';var cl=clsLeft();me.innerHTML='<span class="hd-av">'+esc(String(p.name||'?').slice(0,1))+(cl?'<i class="hd-dot">'+cl+'</i>':'')+'</span><span class="hd-nm"><b>'+(function(){try{var b=badgeNow();return b?'<i class="hd-bd" title="'+b[2]+'">'+b[1]+'</i>':''}catch(e){return ''}})()+esc(p.name||'')+'</b><small>'+(S.guest?'代碼學生':'練習帳號')+'・'+(isZY()?'注音':'拼音')+'</small></span>';var sw=bar.querySelector('.lg-sw')||bar.querySelector('.home2');bar.insertBefore(me,sw)}
/* PROF_V1852 Quinn：「我覺得這裡設計得不好」——我的資料改成左右兩欄：左邊頭像、名字和學習成績，右邊是一行一行的設定（下拉選單，不用一整排按鈕） */
function profOpen(){var p=S.prof||{},zy=isZY(),LG=['越南語','印尼語','泰語','菲律賓語','英語','日語','韓語','其他'];
  var ct=String(p.contact||''),ci=ct.indexOf('：'),ctT=ci>0?ct.slice(0,ci):'LINE',ctV=ci>0?ct.slice(ci+1):ct;
  var acc=p.total?Math.round((p.ok||0)/p.total*100):null,days=Object.keys(p.days||{}).length,stk=Object.keys(p.stickers||{}).length,lg0=p.lang||(p.req&&p.req.lang)||'';
  var OPT=function(arr,cur,ph){return (ph?'<option value=""'+(cur?'':' selected')+'>'+ph+'</option>':'')+arr.map(function(x){return '<option value="'+x+'"'+(x===cur?' selected':'')+'>'+x+'</option>'}).join('')};
  var m=document.createElement('div');m.className='mdl a4-m';
  m.innerHTML='<div class="pf2"><button class="pf2-x" type="button" aria-label="關閉">×</button>'
   +'<aside class="pf2-l"><span class="pf2-av" id="pf-av">'+esc(String(p.name||'?').slice(0,1))+'</span><b class="pf2-nm" id="pf-nm2">'+esc(p.name||'')+'</b><small class="pf2-em">'+(S.guest?'代碼學生・紀錄存在這台裝置':(isU(S.user&&S.user.email)?'帳號：'+esc(uOf(S.user.email)):esc((S.user&&S.user.email)||'')))+'</small><div class="pf2-acc"><button type="button" id="pf-pw">🔑 改密碼</button><button type="button" id="pf-em">'+(isU(S.user&&S.user.email)?'✉️ 加 Email':'✉️ 要換 Email？')+'</button></div>'
   +'<div class="pf2-st"><div><i>📝</i><span>練習題數</span><b>'+(p.total||0)+'</b></div><div><i>🎯</i><span>答對率</span><b>'+(acc!=null?acc+'%':'—')+'</b></div><div><i>📅</i><span>練習天數</span><b>'+days+'</b></div><div data-stkbook style="cursor:pointer"><i>⭐</i><span>貼紙簿 →</span><b>'+(stk+kidStk().length)+'</b></div></div></aside>'
   +'<section class="pf2-r"><h2>我的資料</h2>'
   +'<label class="pf2-f"><span>名字</span><input id="pf-nm" maxlength="40" value="'+esc(p.name||'')+'"></label>'
   +'<div class="pf2-2"><label class="pf2-f"><span>國家／地區</span><select id="pf-c">'+OPT(COUNTRIES,p.country,'請選擇')+'</select></label><label class="pf2-f"><span>母語</span><select id="pf-lg">'+OPT(LG,lg0,'請選擇')+'</select></label></div>'
   +'<div class="pf2-f"><span>讀音用什麼看</span><div class="pf2-seg" id="pf-z"><button type="button" data-z="py" class="'+(zy?'':'on')+'"><i>ā</i>拼音</button><button type="button" data-z="zy" class="'+(zy?'on':'')+'"><i>ㄅ</i>注音</button></div></div>'
   +'<div class="pf2-f"><span>聯絡方式 <em>選填</em></span><div class="pf2-ct"><select id="pf-ct">'+OPT(['LINE','Zalo','WhatsApp','電話','Email'],ctT)+'</select><input id="pf-cv" maxlength="100" placeholder="ID 或號碼" value="'+esc(ctV)+'"></div></div>'
   +pfCls()
   +'<div class="pf2-msg" id="pf-msg"></div><div class="pf2-ft"><button type="button" class="pf2-no" id="pf-no">取消</button><button type="button" class="pf2-ok" id="pf-ok">儲存</button></div></section></div>';
  document.body.appendChild(m);function close(){m.remove()}
  m.querySelector('.pf2-x').onclick=close;$('pf-no').onclick=close;m.onclick=function(e){if(e.target===m)close()};
  m.querySelectorAll('#pf-z button').forEach(function(b){b.onclick=function(){m.querySelectorAll('#pf-z button').forEach(function(x){x.classList.toggle('on',x===b)})}});
  if($('jb'))$('jb').onclick=async function(){await joinClass();var o=document.querySelector('.pf2');if(o&&S.prof&&(S.prof.classes||[]).length!==ncls){close();profOpen()}};var ncls=(p.classes||[]).length;
  /* ACCT_V1865 Quinn 同意：Email 不讓學生自己改（要聯絡老師）；加「改密碼」——寄重設密碼的信到學生的信箱 */
  if(S.guest){var ac=m.querySelector('.pf2-acc');if(ac)ac.remove()}
  if($('pf-em')&&isU(S.user&&S.user.email))$('pf-em').onclick=async function(){var v=await askBox('加 Email','你的 Email','email','請填寫你的 Email','加了以後可以用 Email 登入，忘記密碼也能寄信重設。我們會先寄一封確認信，按信裡的連結才會換好；換好以後請用 Email 登入。');if(!v)return;if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v))return toast('Email 格式不對');
    try{setMailLang();await S.user.verifyBeforeUpdateEmail(v,{url:location.origin+'/learn.html'});try{await pref().update({email_pending:v.toLowerCase()})}catch(e){}toast('已寄確認信到 '+v+'，請去收信按連結',5000)}catch(e){var c=String(e&&e.code||'');toast(/recent-login/.test(c)?'為了安全，請先登出再登入一次，再加 Email':/email-already/.test(c)?'這個 Email 已經被別的帳號用了':/invalid-email/.test(c)?'Email 格式不對':'加不了：'+(e&&e.message||e),5000)}};
  else if($('pf-em'))$('pf-em').onclick=function(){var b=$('ft-mail');if(b){close();b.click()}else toast('請寫信給美娟老師，告訴老師新的 Email')};
  if($('pf-pw')&&isU(S.user&&S.user.email))$('pf-pw').onclick=async function(){var v=await askBox('改密碼','新的密碼（至少 6 個字）','password','');if(!v)return;if(v.length<6)return toast('密碼至少 6 個字');try{await S.user.updatePassword(v);toast('密碼改好了 ✓')}catch(e){toast(/recent-login/.test(String(e&&e.code))?'為了安全，請先登出再登入一次，再改密碼':'改不了，請稍後再試',5000)}};
  else if($('pf-pw'))$('pf-pw').onclick=async function(){if(S.preview)return toast('預覽模式不會寄信');var em=S.user&&S.user.email;if(!em)return;var b=this;b.disabled=true;
    try{setMailLang();await auth.sendPasswordResetEmail(em);b.textContent='✓ 已寄出';toast('改密碼的信已經寄到 '+em+'，打開信按連結就能設定新密碼',5000)}catch(e){b.disabled=false;toast('寄不出去，請稍後再試')}};
  $('pf-nm').oninput=function(){var v=this.value.trim();$('pf-av').textContent=(v||'?').slice(0,1);$('pf-nm2').textContent=v};
  $('pf-ok').onclick=async function(){var nm=$('pf-nm').value.trim();if(!nm){$('pf-msg').textContent='請寫名字';$('pf-nm').focus();return}
    var z=m.querySelector('#pf-z button.on'),cv=$('pf-cv').value.trim();
    var up={name:nm.slice(0,40),country:$('pf-c').value||'',lang:$('pf-lg').value||'',scr:z?z.dataset.z:(p.scr||'py'),contact:cv?$('pf-ct').value+'：'+cv:''};
    this.disabled=true;try{await pref().update(up);Object.assign(S.prof,up);close();toast(S.preview?'預覽模式不會存':'存好了 ✓');home()}catch(e){this.disabled=false;$('pf-msg').textContent='存不起來，請稍後再試'}}}
/* CLS2PROF_V1864 我的資料裡的「我的班級」：每個班一行（作業還剩幾份、進入班級），下面可以輸入代碼加入新班級 */
function clsLeft(){var n=0;(S.prof&&S.prof.classes||[]).forEach(function(c){var x=S.cls&&S.cls[c];if(x&&!x.gone)n+=Math.max(0,(x.tn||0)-(x.dn||0))});return n}
function pfCls(){var cs=(S.prof&&S.prof.classes)||[];
  return '<div class="pf2-f"><span>我的班級'+(cs.length?' <em>'+cs.length+' 個</em>':'')+'</span><div class="pf2-cls">'+cs.map(function(c,i){var x=S.cls[c]||{},col=CLS_C[i%CLS_C.length],tn=x.tn||0,dn=x.dn||0,left=Math.max(0,tn-dn);
    return '<div class="pc"><span class="pc-ic" style="background:linear-gradient(135deg,'+col[0]+','+col[1]+')">班</span><div class="pc-t"><b>'+esc(x.name||c)+'</b><small>'+(x.gone?'這個班級已經關閉':tn===0?'老師還沒出作業':left?'還有 '+left+' 份作業':'作業都做完了 🎉')+'</small></div>'+(x.gone?'':'<a class="pc-go'+(left?' hot':'')+'" href="room.html?c='+encodeURIComponent(c)+(S.guest?'&hw=1':'')+'">'+(left?left+' 份作業 →':'進入 →')+'</a>')+'</div>'}).join('')
   +'<div class="pc-join"><input id="jc" maxlength="8" placeholder="輸入老師給的班級代碼" autocomplete="off"><button type="button" id="jb">加入</button></div></div></div>'}
function hdOutRm(){var o=document.getElementById('out');if(o&&o.closest('header'))o.remove();var me=document.getElementById('hd-me');if(me)me.remove()}
/* UNAME_V1913 Quinn：「直接有一種是姓名、帳號、密碼。不用 email。但是學生可以透過她的基本資料新增 email」——帳號註冊：登入用的 Email 是「帳號@id.qnachinese.invalid」（不會寄信、不用驗證）；之後在我的資料加 Email，就改成用那個 Email 登入 */
var UDOM='@id.qnachinese.invalid';/*UREG_V1914 Quinn：「目前先限定這個班，其他班級不要影響」——只有這些班的學生看得到「用帳號註冊」*/var UREG=['CUZ2WL'];function uregCls(){var c='';try{c=(new URLSearchParams(location.search).get('c')||'').toUpperCase()}catch(e){}if(UREG.indexOf(c)<0){c=String(gGet('qna_gcls')||'').toUpperCase()}if(UREG.indexOf(c)<0&&S.rd&&S.rd.cls)c=S.rd.cls;return UREG.indexOf(c)>=0?c:''}function isU(em){return /@id\.qnachinese\.invalid$/i.test(String(em||''))}function uOf(em){return isU(em)?String(em).replace(/@.*/,''):''}
function askBox(title,label,type,ph,tip){return new Promise(function(res){var w=document.createElement('div');w.className='mdl';w.innerHTML='<div class="ask-b"><h3>'+esc(title)+'</h3>'+(tip?'<p>'+tip+'</p>':'')+'<label>'+esc(label)+'<input type="'+(type||'text')+'" placeholder="'+esc(ph||'')+'"></label><div class="ask-a"><button type="button" class="btn ghost" data-n>取消</button><button type="button" class="btn" data-y>確定</button></div></div>';document.body.appendChild(w);var i=w.querySelector('input');setTimeout(function(){i.focus()},30);
  var done=function(v){w.remove();res(v)};w.querySelector('[data-n]').onclick=function(){done(null)};w.querySelector('[data-y]').onclick=function(){done(i.value.trim())};i.onkeydown=function(e){if(e.key==='Enter')done(i.value.trim())};w.onclick=function(e){if(e.target===w)done(null)}})}
(function(){var st=document.createElement('style');st.textContent='.ask-b{background:#fff;border-radius:20px;padding:22px;width:min(420px,calc(100vw - 32px));display:flex;flex-direction:column;gap:12px;box-shadow:0 20px 60px rgba(0,0,0,.25)}.ask-b h3{margin:0;font-size:18px}.ask-b p{margin:0;color:var(--mut);font-size:14px;line-height:1.6}.ask-b label{display:flex;flex-direction:column;gap:6px;font-size:13.5px;font-weight:700;color:#4A5B75}.ask-b input{height:46px;border:1px solid var(--line);border-radius:12px;padding:0 12px;font:inherit;font-size:16px;font-weight:400}.ask-a{display:flex;gap:8px;justify-content:flex-end}.ask-a .btn{width:auto;padding:0 18px}.rk{display:flex;gap:6px;margin:2px 0 4px}.rk button{flex:1;border:1px solid var(--line);background:#fff;border-radius:10px;padding:8px 4px;font:inherit;font-size:13.5px;cursor:pointer;color:#4A5B75}.rk button.on{background:var(--ps,#E8F0FA);border-color:var(--p);color:var(--p);font-weight:700}';document.head.appendChild(st)})();
function entry(msg){hdOutRm();var m=S.mode;
  var h='<div class="card narrow"><span class="chip">學生專區 · For students</span><h2>開始練習</h2><p class="sub">選一種方式進來</p>'
   +'<div class="seg"><button type="button" data-m="code" class="'+(m==='code'?'on':'')+'">用班級代碼</button><button type="button" data-m="acc" class="'+(m==='acc'?'on':'')+'">登入練習帳號</button><button type="button" data-m="reg" class="'+(m==='reg'?'on':'')+'">註冊</button></div>'
   +'<div class="f" id="f">';
  if(m==='code')h+='<label class="l">班級代碼</label><input class="t cc" id="cc" maxlength="8" placeholder="輸入代碼" autocomplete="off">'
   +'<label class="l">你的名字</label><input class="t" id="nm" maxlength="40" placeholder="寫你的名字">'
   +'<div class="rowx">不用帳號，輸入代碼就能做老師的題目</div><button class="btn" id="go" type="button">開始</button>';
  if(m==='acc')h+='<label class="l">帳號或 Email</label><input class="t" id="le" type="text" autocomplete="username" autocapitalize="none" placeholder="請填寫你的帳號或 Email">'
   +'<label class="l">密碼</label><input class="t" id="lp" type="password" autocomplete="current-password">'+window.QREM_HTML
   +'<button class="btn" id="go" type="button">登入</button><p class="foot"><button type="button" class="lnk" id="fg">忘記密碼？</button></p>';
  if(m==='reg'){S.rd=S.rd||{};var UC=uregCls();if(UC)S.rd.cls=UC;var RK=UC?((S.rd&&S.rd.k)||'acct'):'email';S.rd.k=RK;h+=(UC?'':'<!--')+'<div class="rk" id="rk"><button type="button" data-k="acct" class="'+(RK==='acct'?'on':'')+'">用帳號（不用 Email）</button><button type="button" data-k="email" class="'+(RK==='email'?'on':'')+'">用 Email</button></div>'+(UC?'':'-->')
   +'<label class="l">你的名字</label><input class="t" id="rn" maxlength="40" placeholder="寫你的名字">'
   +(RK==='acct'?'<label class="l">帳號 <span>英文或數字，3–20 個字</span></label><input class="t" id="re" type="text" autocomplete="username" autocapitalize="none" maxlength="20" placeholder="請填寫你的帳號名稱">':'<label class="l">Email</label><input class="t" id="re" type="email" autocomplete="email" placeholder="寫你收得到信的 Email">')
   +'<label class="l">密碼 <span>至少 6 個字</span></label><input class="t" id="rp" type="password" autocomplete="new-password">'
   +'<label class="l">國籍</label><div class="dd" id="dd"><button type="button" class="ddb" id="ddb"><span id="ddv">選你的國籍</span></button><div class="ddp" id="ddp" hidden>'
   +COUNTRIES.map(function(c){return '<button type="button" data-v="'+c+'">'+c+'</button>'}).join('')+'</div></div><input class="t" id="rco" maxlength="40" placeholder="寫你的國籍" style="display:none;margin-top:8px">'
   +'<label class="l">拼音或注音</label><div class="pz2" id="pz"><button type="button" data-z="py">拼音</button><button type="button" data-z="zy">注音</button></div>'
   +window.QREM_HTML+(RK==='acct'?'<button class="btn" id="go" type="button">註冊</button><p class="foot">不用 Email 也能註冊。註冊後請到「我的資料」加 Email 並到信箱確認，忘記帳號或密碼時才找得回來</p>':'<button class="btn" id="go" type="button">註冊</button>')}
  h+='<div class="msg" id="msg">'+(msg?esc(msg):'')+'</div></div></div>';
  $('stage').innerHTML=h;
  document.querySelectorAll('.seg button').forEach(function(b){b.onclick=function(){S.mode=b.dataset.m;entry()}});
  if(m==='code'){try{$('nm').value=localStorage.getItem('qna_guest_name')||''}catch(e){}try{var qc=new URLSearchParams(location.search).get('c');if(qc)$('cc').value=qc.toUpperCase()}catch(e){}
    $('cc').onkeydown=$('nm').onkeydown=function(e){if(e.key==='Enter')$('go').click()}}
  if(m==='acc'){$('lp').onkeydown=function(e){if(e.key==='Enter')$('go').click()};
    $('fg').onclick=async function(){var em=$('le').value.trim();if(!em){say('先填 Email，再按忘記密碼');return}if(em.indexOf('@')<0){say('用帳號註冊、還沒加 Email 的，沒辦法寄重設密碼的信，請跟老師說');return}
      try{setMailLang();await auth.sendPasswordResetEmail(em);say('已寄出重設密碼的信，請收信',1)}catch(e){say('寄不出去，請確認 Email')}}}
  if(m==='reg')regBind();
  $('go').onclick=function(){({code:goCode,acc:goLogin,reg:goReg})[m]()};}
function say(s,ok){var e=$('msg');if(!e)return toast(s);e.className='msg'+(ok?' ok':'');e.textContent=s}
function rosterPick(cd,cb){var f=$('f');if(!f)return;f.innerHTML='<p class="rp-h">點你的名字 · Tap your name</p><div class="rp-g">'+cd.roster.map(function(x){return '<button type="button" data-rn="'+esc(x)+'">'+esc(x)+'</button>'}).join('')+'</div><button type="button" class="lnk rp-no" id="rp-no">我的名字不在這裡 · Not here</button><div class="msg" id="msg"></div>';
  f.querySelectorAll('[data-rn]').forEach(function(b){b.onclick=function(){var v=b.dataset.rn;S.rpOk=1;S.mode='code';entry();try{$('cc').value=String(cd.__code||'');}catch(e){}cb(v)}});
  $('rp-no').onclick=function(){S.rpOk=1;S.mode='code';entry();try{$('cc').value=String(cd.__code||'');$('nm').focus()}catch(e){}}}
(function(){var st=document.createElement('style');st.textContent='.rp-h{text-align:center;font-weight:700;font-size:17px;margin:4px 0 12px}.rp-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px}.rp-g button{min-height:56px;border:1px solid var(--line);background:#fff;border-radius:14px;font:inherit;font-size:18px;font-weight:700;color:var(--ink);cursor:pointer}.rp-g button:hover{border-color:var(--p);background:#F4F8FE}.rp-no{display:block;margin:14px auto 0}';document.head.appendChild(st)})();
async function goCode(){var c=$('cc').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,''),n=$('nm').value.trim().slice(0,40);
  if(!c)return say('請輸入班級代碼');
  $('go').disabled=true;say('');
  var ok=false,cd=null;try{var dd=await db.collection('tclasses').doc(c).get();ok=dd.exists;cd=dd.exists?dd.data():null}catch(e){ok=true}
  $('go').disabled=false;if(!ok)return say('找不到這個班級，請再確認代碼');
  /* ROSTER_V1925 老師輸入了全班名單：小朋友點自己的名字就好，不用打字 */
  if(!S.rpOk&&cd&&Array.isArray(cd.roster)&&cd.roster.length){cd.__code=c;rosterPick(cd,function(v){$('nm').value=v;goCode()});return}
  if(!n)return say('請寫你的名字');
  try{localStorage.setItem('qna_guest_name',n)}catch(e){}
  /* GUEST_V1866 老師打開「代碼學生看完整首頁」的班：直接進練習首頁 */
  if(cd&&cd.full_home!==false){/* ALLFULL_V1872 Quinn：「代碼學生還是註冊帳號學生都可以看到這些」——預設全部班級都打開，老師關掉（false）才只看作業 */gSet('qna_gcls',c);gSet('qna_cls_name_'+c,n);try{var pp=JSON.parse(gGet(GKEY)||'null');if(pp&&pp.name!==n){pp.name=n;gSet(GKEY,JSON.stringify(pp))}}catch(e){}
    try{await db.collection('tstudents').doc(c+'_'+gDev()).set({class_code:c,owner_uid:cd.owner_uid,name:n,dev:gDev(),joined_at:new Date().toISOString(),last_at:new Date().toISOString()},{merge:true})}catch(e){}
    gStart();return}
  location.href='room.html?c='+encodeURIComponent(c)+'&join=1'}/* JOIN1_V1785 名字已經在這裡填過了，班級頁不要再問一次 */
async function goLogin(){var em=$('le').value.trim(),pw=$('lp').value;if(!em||!pw)return say('請填帳號或 Email，還有密碼');if(em.indexOf('@')<0)em=em.toLowerCase()+UDOM;
  $('go').disabled=true;say('登入中…',1);
  try{await auth.signInWithEmailAndPassword(em,pw)}
  catch(e){$('go').disabled=false;var c=String(e&&e.code||'');say(/wrong-password|invalid-credential|user-not-found|invalid-login/.test(c)?'帳號（Email）或密碼不對':/too-many/.test(c)?'試太多次了，請等一下再試':/invalid-email/.test(c)?'Email 格式不對':'登入失敗，請再試一次')}}
function regBind(){var R=S.rd;R.k=R.k||'email';document.querySelectorAll('#rk button').forEach(function(b){b.onclick=function(){if(R.k!==b.dataset.k){R.k=b.dataset.k;R.e='';entry()}}});
  ['rn','re','rp','rco'].forEach(function(id){var k={rn:'n',re:'e',rp:'p',rco:'co'}[id];if(R[k]!=null)$(id).value=R[k];$(id).addEventListener('input',function(){R[k]=this.value})});
  function setC(v){R.c=v;$('ddv').textContent=v;$('ddb').classList.add('has');document.querySelectorAll('#ddp button').forEach(function(x){x.classList.toggle('on',x.dataset.v===v)});$('rco').style.display=v==='其他'?'block':'none'}
  if(R.c)setC(R.c);
  $('ddb').onclick=function(e){e.stopPropagation();var p=$('ddp');p.hidden=!p.hidden;$('dd').classList.toggle('open',!p.hidden)};
  document.querySelectorAll('#ddp button').forEach(function(b){b.onclick=function(){setC(b.dataset.v);$('ddp').hidden=true;$('dd').classList.remove('open');if(b.dataset.v==='其他')setTimeout(function(){$('rco').focus()},0)}});
  document.addEventListener('click',function(){var p=$('ddp');if(p){p.hidden=true;var d=$('dd');if(d)d.classList.remove('open')}});
  function setZ(z){R.z=z;document.querySelectorAll('#pz button').forEach(function(x){x.classList.toggle('on',x.dataset.z===z)})}
  if(R.z)setZ(R.z);document.querySelectorAll('#pz button').forEach(function(b){b.onclick=function(){setZ(b.dataset.z)}});
  var rb=document.querySelector('#f input.qrem');if(rb){rb.checked=!!R.rem;rb.onchange=function(){R.rem=this.checked}}
  if(S.focusEmail){S.focusEmail=0;setTimeout(function(){$('re').focus();$('re').select()},30)}}
async function goReg(){var R=S.rd,n=(R.n||'').trim(),em=(R.e||'').trim(),pw=R.p||'',c=R.c==='其他'?(R.co||'').trim():(R.c||''),UC=uregCls(),UA=!!UC&&R.k==='acct',un='';
  if(!n)return say('請寫你的名字');if(UA){un=em.toLowerCase();if(!un)return say('請寫帳號');if(!/^[a-z0-9_.-]{3,20}$/.test(un))return say('帳號只能用英文、數字、底線，3–20 個字');em=un+UDOM}else{if(!em)return say('請寫 Email');if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return say('Email 格式不對')}
  if(pw.length<6)return say('密碼至少 6 個字');if(!c)return say('請選國籍');if(!R.z)return say('請選拼音或注音');
  $('go').disabled=true;say('註冊中…',1);S.registering=true;
  /* SAMEMAIL_V1806 Quinn：「這兩邊的帳號可以是同一個信箱」——老師帳號的 Email 也能開練習帳號（同一組密碼） */
  function mkP(uid,ver){return db.collection('pstudents').doc(uid).set({uid:uid,name:n.slice(0,40),email:UA?'':em.toLowerCase(),uname:UA?un:'',country:c.slice(0,40),scr:R.z,
      created_at:new Date().toISOString(),last_at:new Date().toISOString(),email_verified:!!ver,total:0,ok:0,days:{},wrong:{},classes:(UA&&UC)?[UC]:[],ua:String(navigator.userAgent||'').slice(0,160)})}
  try{var cr=await auth.createUserWithEmailAndPassword(em,pw);
    await mkP(cr.user.uid,false);
    if(UA){S.registering=false;await afterAuth(cr.user);return}
    /* NOVERIFY_V2282 Quinn：「請幫我取消註冊驗證 email」——註冊不再寄驗證信 */
    S.registering=false;await afterAuth(cr.user)}
  catch(e){var code=String(e&&e.code||'');
    if(UA){S.registering=false;$('go').disabled=false;return say(/email-already/.test(code)?'這個帳號已經有人用了，請換一個':/weak-password/.test(code)?'密碼太短，至少 6 個字':('註冊失敗：'+(e&&e.message||e)))}
    if(/email-already/.test(code)){var si=null;try{si=await auth.signInWithEmailAndPassword(em,pw)}catch(e2){}
      if(si){try{var ex=await db.collection('pstudents').doc(si.user.uid).get();if(!ex.exists)await mkP(si.user.uid,si.user.emailVerified);
          
          S.registering=false;await afterAuth(si.user);return}
        catch(e4){try{await auth.signOut()}catch(e5){}}}
      S.registering=false;$('go').disabled=false;
      return say(si?'開不了練習帳號，請再試一次':'這個 Email 已經有帳號了（例如老師帳號）。請用同一組密碼註冊，就會開通練習帳號；已經是練習帳號的話，請按「登入練習帳號」。')}
    S.registering=false;$('go').disabled=false;
    say(/email-already/.test(code)?'這個 Email 已經註冊過，請按「登入練習帳號」。':/weak-password/.test(code)?'密碼太短，至少 6 個字':/invalid-email/.test(code)?'Email 格式不對':('註冊失敗：'+(e&&e.message||e)))}}

/* ====== 登入之後 ====== */
async function gMig(u){var m=null;try{m=JSON.parse(localStorage.getItem('qna_gmig')||'null')}catch(e){}if(!m||!m.p||Date.now()-(+m.at||0)>3*864e5){try{localStorage.removeItem('qna_gmig')}catch(e){}return}var p=m.p,ref=db.collection('pstudents').doc(u.uid),FP=firebase.firestore.FieldPath,inc=FV.increment,a=[];if(+p.total)a.push('total',inc(+p.total));if(+p.ok)a.push('ok',inc(+p.ok));Object.keys(p.days||{}).forEach(function(k){if(+p.days[k])a.push(new FP('days',k),inc(+p.days[k]))});Object.keys(p.wrong||{}).forEach(function(k){a.push(new FP('wrong',k),p.wrong[k])});Object.keys(p.stickers||{}).forEach(function(k){a.push(new FP('stickers',k),p.stickers[k])});Object.keys(p.tstat||{}).forEach(function(k){a.push(new FP('tstat',k),p.tstat[k])});if(+p.goal)a.push('goal',+p.goal);if(m.c)a.push('classes',FV.arrayUnion(m.c));if(!a.length){try{localStorage.removeItem('qna_gmig')}catch(e){}return}try{await ref.update.apply(ref,a);localStorage.removeItem('qna_gmig');try{localStorage.removeItem(GKEY)}catch(e){}setTimeout(function(){toast('之前用班級代碼練的紀錄已經帶到這個帳號 ✓',4000)},1200)}catch(e){}}
async function afterAuth(u){S.user=u;var d=null;try{if(!S.guest&&!S.preview)await gMig(u)}catch(e){}
  try{d=await pref().get()}catch(e){$('stage').innerHTML='<div class="card narrow"><h2>暫時讀不到資料</h2><p class="sub">可能是網路不穩，請重新整理再試一次。</p><button class="btn" onclick="location.reload()">重新整理</button></div>';return}
  if(!d.exists){S.user=null;S.mode='reg';S.rd=S.rd||{};S.rd.e=u.email;S.pendMsg='這個 Email 還沒開練習帳號（可能是老師帳號）。填好下面的資料，密碼用同一組，就能開通。';await auth.signOut();return}/* SAMEMAIL_V1806 */
  S.prof=d.data();
  /* NOVERIFY_V2282 不用驗證 Email 也能直接進去 */
  if(S.prof.uname&&!isU(u.email)&&u.email&&S.prof.email!==u.email.toLowerCase()){S.prof.email=u.email.toLowerCase();pref().update({email:S.prof.email,email_verified:true,email_pending:''}).catch(function(){})}/* TOK_V1797 老師直接開通的，不用等驗證信 */
  var up={last_at:new Date().toISOString()};if(!S.prof.email_verified&&u.emailVerified)up.email_verified=true;pref().update(up).catch(function(){});
  try{var st=await db.collection('psettings').doc('main').get();if(st.exists&&st.data().free_to!=null)S.set.free_to=+st.data().free_to}catch(e){}
  S.lv=Math.min(S.lv,maxOpen());
  /* ACCT_V1795 從「這個班要登入」過來的：登入後加入班級、回到班級頁 */
  try{var rc=String(new URLSearchParams(location.search).get('cls')||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(rc){var cs0=(S.prof.classes||[]).slice();if(cs0.indexOf(rc)<0){cs0.push(rc);try{await pref().update({classes:cs0})}catch(e){}}location.replace('room.html?c='+encodeURIComponent(rc));return}}catch(e){}
  home()}
if(auth)auth.onAuthStateChanged(function(u){if(PV){if(!S.preview)pvStart(u);return}if(S.registering)return;if(!u){if(gGet('qna_gcls')){gStart();return}S.user=null;S.prof=null;var pm=S.pendMsg;S.pendMsg=null;entry(pm);return}S.guest=false;afterAuth(u)});
else $('stage').innerHTML='<div class="card narrow"><h2>連不上</h2><p class="sub">請重新整理再試一次。</p></div>';

/* ====== Email 驗證 ====== */
var vt=null,lastSend=Date.now();
/* MAILLANG_V1798 Quinn：驗證信照學生的語言寄。介面選了英文／越南文就用那個；沒選的話越南用越南文、台灣用中文、其他國家用英文 */
function mailLang(){var ui='';try{ui=localStorage.getItem('qna_ui_lang')||''}catch(e){}if(ui==='en'||ui==='vi')return ui;
  var c=(S.prof&&S.prof.country)||(S.rd&&(S.rd.c==='其他'?S.rd.co:S.rd.c))||'';if(c==='越南')return 'vi';if(c==='臺灣'||c==='台灣'||ui==='zh')return 'zh-TW';return c?'en':'zh-TW';}
function setMailLang(){try{auth.languageCode=mailLang()}catch(e){}}
function verify(){hdOutRm();var u=S.user;clearInterval(vt);
  $('stage').innerHTML='<div class="card narrow"><div style="font-size:44px">✉️</div><h2>請到信箱驗證</h2><p class="sub">驗證信已經寄到<br><b style="color:var(--ink)">'+esc(u.email)+'</b><br>打開信，按裡面的連結，帳號就會開通。<br>信可能要幾分鐘才會到。沒收到的話，看看垃圾郵件、促銷內容，或在信箱搜尋 <b>firebaseapp</b>。<br>一直收不到，可以請老師直接幫你開通。</p>'
   +'<button class="btn" id="vd" type="button">我已經驗證好了</button><button class="btn ghost" id="vr" type="button">重寄驗證信</button>'
   +'<p class="foot"><button class="lnk" id="vb" type="button">Email 寫錯了？回去改</button>　·　<button class="lnk" id="vo" type="button">登出</button></p><div class="msg" id="msg"></div></div>';
  async function check(manual){try{await u.reload()}catch(e){}var cu=auth.currentUser;
    if(cu&&cu.emailVerified){clearInterval(vt);try{await cu.getIdToken(true)}catch(e){}
      $('stage').innerHTML='<div class="card narrow"><div class="okc">✓</div><h2>Email 已驗證</h2><p class="sub">帳號開通了，歡迎！</p></div>';
      setTimeout(function(){afterAuth(cu)},1200);return}
    try{var dd=await pref().get();if(dd.exists&&dd.data().t_ok){clearInterval(vt);S.prof=dd.data();$('stage').innerHTML='<div class="card narrow"><div class="okc">✓</div><h2>老師幫你開通了</h2><p class="sub">歡迎！</p></div>';setTimeout(function(){afterAuth(u)},1200);return}}catch(e){}
    if(manual)say('還沒驗證喔，請先按信裡的連結。收不到信的話，可以請老師幫你開通')}
  vt=setInterval(function(){check(false)},4000);
  $('vd').onclick=function(){check(true)};
  /* TOK_V1797 重寄按鈕倒數；被 Firebase 擋下來的時候講清楚是「剛剛寄過了」 */
  function vtick(){var b=$('vr');if(!b)return;var w=Math.ceil((60000-(Date.now()-lastSend))/1000);if(w>0){b.disabled=true;b.textContent=w+' 秒後可以重寄';setTimeout(vtick,1000)}else{b.disabled=false;b.textContent='重寄驗證信'}}
  vtick();
  $('vr').onclick=async function(){var w=Math.ceil((60000-(Date.now()-lastSend))/1000);if(w>0)return vtick();
    var ok=false,err=null;setMailLang();try{await u.sendEmailVerification({url:location.origin+'/auth.html?mode=done&next=learn.html'});ok=true}catch(e){err=e;if(!/too-many/.test(String(e&&e.code))){try{await u.sendEmailVerification();ok=true}catch(e2){err=e2}}}
    lastSend=Date.now();vtick();
    if(ok)say('已重寄到 '+u.email+'，請等幾分鐘再看信箱',1);
    else say(/too-many/.test(String(err&&err.code))?'剛剛已經寄過了，信可能還在路上。請先去信箱找（包含垃圾郵件），10 分鐘後還沒收到再按一次':'寄不出去，請稍後再試，或請老師直接幫你開通')};
  $('vo').onclick=function(){clearInterval(vt);auth.signOut()};
  $('vb').onclick=async function(){if(!confirm('要回去改 Email 嗎？剛剛這個帳號會刪掉，重新註冊一次。'))return;clearInterval(vt);
    var p=Object.assign({},S.prof||{});if(p.country==='台灣')p.country='臺灣';/* TW_V1809 */S.rd={n:p.name,c:COUNTRIES.indexOf(p.country)>=0?p.country:'其他',co:COUNTRIES.indexOf(p.country)>=0?'':p.country,z:p.scr,e:u.email};
    try{await pref().delete()}catch(e){}try{await u.delete()}catch(e){await auth.signOut()}
    S.mode='reg';S.focusEmail=1;S.user=null;S.prof=null;S.pendMsg='請改好 Email，再按一次註冊';if(!auth.currentUser){var pm=S.pendMsg;S.pendMsg=null;entry(pm)}}}

/* ====== 等級開通 ====== */
function maxOpen(){var a=S.set.free_to==null?FREE_DEFAULT:S.set.free_to,b=S.prof&&S.prof.lv_to!=null?+S.prof.lv_to:-1;return Math.max(a,b)}
function lvOpen(j){return j<=maxOpen()}
/* ASKOPEN_V1812 Quinn：「這裡資訊不夠」——申請開通：先說這個等級有什麼、你目前的進度、開通後會怎樣；再問學多久、為什麼學、想加強什麼、想不想上課 */
(function(){var st=document.createElement('style');st.textContent=
 '.ao{max-width:520px!important;text-align:left!important}.ao h2{text-align:center;margin:4px 0 6px}.ao .lead{text-align:center;color:var(--mut);font-size:14px;margin:0 0 14px;line-height:1.6}'
+'.ao-info{background:#F4F7FB;border-radius:14px;padding:12px 14px;margin-bottom:10px;font-size:14px;line-height:1.7}.ao-info b{color:var(--p)}.ao-info .ex{font-size:17px;letter-spacing:1px}'
+'.ao-pr{display:flex;flex-direction:column;gap:6px;margin-top:4px}.ao-pr div{display:flex;align-items:center;gap:8px;font-size:13.5px}.ao-pr span{flex:none;width:5.5em;color:#4A5B75}.ao-pr i{flex:1;height:7px;border-radius:9px;background:#DCE4EF;overflow:hidden;display:block}.ao-pr i u{display:block;height:100%;background:var(--ok)}.ao-pr em{font-style:normal;color:var(--mut);font-size:12.5px;flex:none;min-width:4.5em;text-align:right}'
+'.ao .l{display:block;font-weight:700;font-size:14.5px;margin:16px 0 8px}.ao .l span{font-weight:400;color:var(--mut);font-size:12.5px}'
+'.ao-ch{display:flex;flex-wrap:wrap;gap:6px}.ao-ch button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 13px;font-size:14px;cursor:pointer;font-family:inherit;color:var(--ink)}.ao-ch button.on{background:var(--ps);border-color:var(--p);color:var(--p);font-weight:700}'
+'.ao textarea.t{min-height:70px}.ao .btn{margin-top:18px;width:100%}';document.head.appendChild(st)})();
function askOpen(j){var r=S.prof.req;if(r&&r.status==='pending')return toast('已經送出申請了，請等老師開通');
  /* ASK4_V1849 Quinn：「這些資料我覺得太敷衍了」——開通申請改成四個步驟：認識你、學習目標、你的程度、上課和聯絡 */
  var mo=maxOpen(),its=levelItems(j),nL=lsnCount(j);
  var prog=[];for(var i=0;i<=mo&&i<LVS.length;i++){var n=lsnCount(i),d=0;for(var k=0;k<n;k++)if(lsnDone(i,k))d++;prog.push({lv:LVS[i],d:d,n:n})}
  var acc=S.prof.total?Math.round((S.prof.ok||0)/S.prof.total*100):null;
  var progTxt=prog.map(function(x){return x.lv+' '+x.d+'/'+x.n+' 課'}).join('、')+(acc!=null?'；答對率 '+acc+'%（'+S.prof.total+' 題）':'');
  var CH=function(id,arr,multi){return '<div class="a4-ch" id="'+id+'" data-multi="'+(multi?1:0)+'">'+arr.map(function(x){return '<button type="button" data-v="'+x+'">'+x+'</button>'}).join('')+'</div>'};
  var Q=function(t,need,sub,body){return '<div class="a4-q"><b>'+t+(need?'<em>*</em>':'')+(sub?'<small>'+sub+'</small>':'')+'</b>'+body+'</div>'};
  var SK=['聽','說','讀','寫'];
  var m=document.createElement('div');m.className='mdl a4-m';
  m.innerHTML='<div class="a4"><div class="a4-hd"><button class="a4-x" type="button" aria-label="關閉">×</button><h2>🔒 申請開通「'+LVS[j]+'」</h2><p>回答幾個問題，美娟老師會依你的情況幫你開通，也會給你學習建議。大約 2 分鐘。</p>'
   +'<div class="a4-stp"><div>1. 認識你</div><div>2. 學習目標</div><div>3. 你的程度</div><div>4. 上課和聯絡</div></div></div><div class="a4-bd">'
   +'<section data-s="0"><div class="a4-info">「'+LVS[j]+'」有 <b>'+its.length+'</b> 個詞，分成 <b>'+nL+'</b> 課。<br>你目前的進度'+(acc!=null?'・答對率 <b>'+acc+'%</b>（'+S.prof.total+' 題）':'')
     +'<div class="a4-pr">'+prog.map(function(x){return '<div><span>'+x.lv+'</span><i><u style="width:'+(x.n?Math.round(x.d/x.n*100):0)+'%"></u></i><em>'+x.d+' / '+x.n+' 課</em></div>'}).join('')+'</div></div>'
     +Q('你的母語是？',1,'',CH('a-lang',['越南語','印尼語','泰語','菲律賓語','英語','日語','韓語','其他']))
     +Q('學華語多久了？',1,'',CH('a-yrs',['剛開始','不到半年','半年到一年','一到三年','三年以上']))
     +Q('之前怎麼學的？',0,'可以選好幾個',CH('a-how',['自己學','學校／大學','補習班','家教','線上課程','在臺灣生活學的'],1))
     +Q('考過 TOCFL 嗎？',0,'',CH('a-test',['還沒考過','準備級','入門級 A1','基礎級 A2','進階級 B1','高階級以上']))
     +Q('看得懂哪一種漢字？',0,'',CH('a-scr',['繁體','簡體','兩種都可以','還不太會看']))+'</section>'
   +'<section data-s="1">'+Q('為什麼學華語？',1,'可以選好幾個',CH('a-why',['工作需要','考 TOCFL','在臺灣生活','來臺灣讀書','跟家人、朋友溝通','陪孩子學中文','興趣','其他'],1))
     +Q('想考哪一級 TOCFL？',0,'',CH('a-tgt',['不考試','入門級 A1','基礎級 A2','進階級 B1','高階級 B2','還不確定']))
     +Q('希望多久達到目標？',0,'',CH('a-when',['3 個月內','半年內','一年內','慢慢來']))
     +Q('每週可以練幾天？',0,'',CH('a-days',['1～2 天','3～4 天','5～6 天','每天']))
     +Q('每次大概練多久？',0,'',CH('a-mins',['10 分鐘','20 分鐘','30 分鐘','1 小時以上']))+'</section>'
   +'<section data-s="2">'+Q('你覺得自己的聽、說、讀、寫怎麼樣？',1,'',
       '<div class="a4-sk"><span></span>'+['很難','有點難','還可以','不錯','很好'].map(function(x){return '<span class="h">'+x+'</span>'}).join('')+SK.map(function(x){return '<span>'+x+'</span>'+[1,2,3,4,5].map(function(v){return '<button type="button" data-k="'+x+'" data-v="'+v+'">'+v+'</button>'}).join('')}).join('')+'</div>')
     +Q('最困難的是什麼？',1,'可以選好幾個',CH('a-hard',['聲調','發音','生詞記不住','聽不懂別人說','不敢開口','看不懂漢字','寫漢字','文法、句子'],1))
     +Q('這個網站練下來，覺得怎麼樣？',1,'','<textarea id="a-fb" maxlength="500" placeholder="請寫下你的想法"></textarea>')+'</section>'
   +'<section data-s="3">'+Q('想跟美娟老師上課嗎？',1,'',CH('a-cls',['想上一對一','想上小班','想先了解','先自己練習就好']))
     +Q('上課方式',0,'',CH('a-mode',['線上','實體（臺灣）'],1))
     +Q('方便上課的時間',0,'可以選好幾個',CH('a-time',['平日白天','平日晚上','週末白天','週末晚上'],1))
     +Q('怎麼聯絡你比較方便？',0,'選填','<div class="a4-row2"><select id="a-ct"><option value="LINE">LINE</option><option value="Zalo">Zalo</option><option value="WhatsApp">WhatsApp</option><option value="電話">電話</option><option value="Email">Email</option></select><input id="a-cv" maxlength="100" placeholder="你的 ID 或號碼"></div>')
     +Q('還有什麼想跟老師說的？',0,'選填','<textarea id="a-note" maxlength="500" placeholder="寫在這裡"></textarea>')+'</section>'
   +'</div><div class="a4-msg" id="a-msg"></div><div class="a4-ft"><button type="button" class="a4-pv" id="a-pv"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>上一步</button><span class="a4-cnt" id="a-cnt"></span><button type="button" class="a4-nx" id="a-nx"></button></div></div>';
  document.body.appendChild(m);var st=0,N=4,sk={};function close(){m.remove()}
  m.querySelector('.a4-x').onclick=close;m.onclick=function(e){if(e.target===m)close()};
  m.querySelectorAll('.a4-ch').forEach(function(g){var multi=g.dataset.multi==='1';g.querySelectorAll('button').forEach(function(b){b.onclick=function(){if(!multi)g.querySelectorAll('button').forEach(function(x){if(x!==b)x.classList.remove('on')});b.classList.toggle('on')}})});
  m.querySelectorAll('.a4-sk button').forEach(function(b){b.onclick=function(){var k=b.dataset.k;sk[k]=+b.dataset.v;m.querySelectorAll('.a4-sk button[data-k="'+k+'"]').forEach(function(x){x.classList.toggle('on',x===b)})}});
  var pick=function(id){return [].map.call(m.querySelectorAll('#'+id+' button.on'),function(b){return b.dataset.v||b.textContent})};/* I18N_V1858 存中文原文，不存翻譯後的字 */
  var NEED=[function(){return !pick('a-lang').length?'你的母語':!pick('a-yrs').length?'學華語多久了':''},function(){return !pick('a-why').length?'為什麼學華語':''},
    function(){return SK.some(function(x){return !sk[x]})?'聽、說、讀、寫的程度':!pick('a-hard').length?'最困難的是什麼':!$('a-fb').value.trim()?'練下來覺得怎麼樣':''},function(){return !pick('a-cls').length?'想跟美娟老師上課嗎':''}];
  function go(){m.querySelectorAll('.a4-bd section').forEach(function(s){s.classList.toggle('show',+s.dataset.s===st)});m.querySelectorAll('.a4-stp div').forEach(function(d,i){d.className=i<st?'dn':i===st?'on':''});
    $('a-pv').style.visibility=st?'visible':'hidden';var nx=$('a-nx');nx.classList.toggle('go',st===N-1);nx.innerHTML=st===N-1?'送出申請<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>':'下一步<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>';
    $('a-cnt').textContent='第 '+(st+1)+' 步，共 '+N+' 步';$('a-msg').textContent='';m.querySelector('.a4-bd').scrollTop=0}
  $('a-pv').onclick=function(){if(st){st--;go()}};
  $('a-nx').onclick=async function(){var miss=NEED[st]();if(miss){$('a-msg').textContent='請填「'+miss+'」';return}if(st<N-1){st++;go();return}
    var cv=$('a-cv').value.trim(),fb=$('a-fb').value.trim(),hard=pick('a-hard');
    var req={lv:j,lv_name:LVS[j],a1:fb,a2:hard.join('、'),a3:cv?$('a-ct').value+'：'+cv:'',yrs:pick('a-yrs')[0]||'',why:pick('a-why').join('、'),cls:pick('a-cls')[0]||'',prog:progTxt,
      lang:pick('a-lang')[0]||'',how:pick('a-how').join('、'),test:pick('a-test')[0]||'',script:pick('a-scr')[0]||'',tgt:pick('a-tgt')[0]||'',when:pick('a-when')[0]||'',days:pick('a-days')[0]||'',mins:pick('a-mins')[0]||'',
      sk:SK.map(function(x){return x+' '+sk[x]}).join('、'),mode:pick('a-mode').join('、'),time:pick('a-time').join('、'),note:$('a-note').value.trim(),v:2,at:new Date().toISOString(),status:'pending'};
    this.disabled=true;try{await pref().update({req:req});S.prof.req=req;close();toast('已送出，老師開通後就能練了');home()}catch(e){this.disabled=false;$('a-msg').textContent='送不出去，請稍後再試'}};
  go()}

/* ====== ③④ 首頁 ====== */
function stats(){var p=S.prof,days=p.days||{},week=0,streak=0;for(var i=0;i<7;i++)week+=+days[dayStr(i)]||0;
  var s=days[dayStr(0)]?0:1;for(var k=s;k<400;k++){if(days[dayStr(k)])streak++;else break}
  return {week:week,streak:streak,acc:p.total?Math.round((p.ok||0)/p.total*100):null}}
function wrongList(){var w=S.prof.wrong||{};return Object.keys(w).map(function(h){return {h:h,p:w[h].p,n:w[h].n||1,r:w[h].r||0}}).sort(function(a,b){return b.n-a.n})}
async function loadClasses(){var cs=S.prof.classes||[];for(var i=0;i<cs.length;i++){var c=cs[i];if(S.cls[c])continue;
  try{var d=await db.collection('tclasses').doc(c).get();S.cls[c]=d.exists?d.data():{name:'（找不到這個班級）',gone:1}}catch(e){S.cls[c]={name:c}}
  /* CLSUI_V1827 作業數、做了幾份 */
  if(!S.cls[c].gone){try{var ts=await db.collection('ttasks').where('class_code','==',c).get();var tl=ts.docs.map(function(x){return Object.assign({id:x.id},x.data())}).filter(function(t){return !t.deleted_at});S.cls[c].tn=tl.length;
    S.cls[c].due=tl.filter(function(t){return t.due}).map(function(t){return t.due}).sort()[0]||'';var mine={};try{var sid=S.guest?(c+'_'+S.gdev):(c+'_u_'+S.user.uid),sd=await db.collection('tstudents').doc(sid).get();mine=(sd.exists&&sd.data().tasks)||{};/*ROSTER_V1920 Quinn：「一般註冊的學生沒有出現在學生名單」——用帳號加入班級的學生，一登入就放進老師的學生名單*/if(!S.guest&&!S.preview&&S.cls[c].owner_uid){var nt=new Date().toISOString();db.collection('tstudents').doc(sid).set(sd.exists?{last_at:nt,name:S.prof.name||'同學'}:{class_code:c,owner_uid:S.cls[c].owner_uid,name:S.prof.name||'同學',dev:'u_'+S.user.uid,joined_at:nt,last_at:nt},{merge:true}).catch(function(){})}}catch(e){}
    S.cls[c].dn=tl.filter(function(t){return mine[t.id]}).length;S.cls[c].todo=tl.filter(function(t){return !mine[t.id]}).sort(function(a,b){return String(b.created_at).localeCompare(String(a.created_at))}).map(function(t){return {id:t.id,title:t.title||'作業',kind:t.kind,game:t.game,due:t.due||''}});}catch(e){}}}}
/* HWHOME_V1917 Quinn：「學生要點擊來去才能看到，對新手非常不友善」——還沒做的作業直接放在首頁最上面，按一下就開始 */
/* MAILTIP_V1923 Quinn：「學生如果忘記密碼或是忘記帳號的話，請他要自己驗證 email，以免帳號或是密碼無法找回」 */
function hmMailTip(){if(S.guest||!S.user||!isU(S.user.email))return '';var pend=S.prof&&S.prof.email_pending;return '<div class="mt-tip"><span>🔐</span><div><b>'+(pend?'請到信箱按確認連結':'請加上你的 Email')+'</b><small>'+(pend?'確認信寄到 '+esc(pend)+'，按信裡的連結才算完成。':'沒有 Email，忘記帳號或密碼時就找不回來。')+'</small></div><button type="button" data-mailtip>'+(pend?'重新寄':'加 Email')+' →</button></div>'}
(function(){var st=document.createElement('style');st.textContent='.mt-tip{display:flex;align-items:center;gap:12px;background:#FFF8E6;border:1px solid #F3D9A4;border-radius:16px;padding:12px 16px;margin-bottom:14px}.mt-tip>span{font-size:22px}.mt-tip>div{flex:1;min-width:0;display:flex;flex-direction:column}.mt-tip b{font-size:15px;color:#7A4A00}.mt-tip small{font-size:13px;color:#8A6A2E}.mt-tip button{flex:none;border:0;background:#E8A317;color:#fff;border-radius:999px;padding:8px 16px;font:inherit;font-size:14px;font-weight:700;cursor:pointer}';document.head.appendChild(st)})();
function hwUrl(c,t){var q='?class='+encodeURIComponent(c)+'&task='+encodeURIComponent(t.id),g=t.game;/* PICKG_V2032 自選遊戲 → 班級頁選遊戲 */if(t.kind==='game'&&t.choose&&t.choose.length>1)return 'room.html?c='+encodeURIComponent(c);
  if(t.kind==='hanzi')return 'hanzi.html'+q;if(t.kind==='game'){if(['fill','order','listen'].indexOf(g)>=0)return 'quiz.html'+q;if(['flip','quiz','bingo','fw','mole','wmole','kq','kfish','kbub','kfeed','kflip','kfrog','kblk','ktrain'].indexOf(g)>=0)return 'cgame.html'+q;if(g==='pinyin'||g==='pic')return 'pinyin.html'+q;return 'games.html'+q}return 'pinyin.html'+q}
function hmHw(){var rows=[];(S.prof&&S.prof.classes||[]).concat(S.guest&&gGet('qna_gcls')&&(S.prof.classes||[]).indexOf(gGet('qna_gcls'))<0?[gGet('qna_gcls')]:[]).forEach(function(c){var x=S.cls&&S.cls[c];if(x&&!x.gone&&x.todo)x.todo.forEach(function(t){rows.push([c,t])})});
  if(!rows.length)return '';var IC={hanzi:'字',game:'🎮'};
  return '<div class="hw-box"><div class="hw-h"><b>📝 老師的作業</b><small>還有 '+rows.length+' 份</small></div>'+rows.slice(0,4).map(function(r){var t=r[1];return '<a class="hw-r" href="'+hwUrl(r[0],t)+'"><i>'+(IC[t.kind]||'ā')+'</i><span><b>'+esc(t.title)+'</b>'+(t.due?'<small>截止 '+esc(t.due.slice(5).replace('-','/'))+'</small>':'')+'</span><em>開始 →</em></a>'}).join('')+(rows.length>4?'<a class="hw-more" href="room.html?c='+encodeURIComponent(rows[0][0])+(S.guest?'&hw=1':'')+'">看全部 '+rows.length+' 份 →</a>':'')+'</div>'}
(function(){var st=document.createElement('style');st.textContent='.hw-box{background:#fff;border-radius:20px;box-shadow:0 10px 30px rgba(30,60,110,.07);padding:16px 18px;margin-bottom:14px;border-left:5px solid #E8833A}.hw-h{display:flex;align-items:baseline;gap:10px;margin-bottom:8px}.hw-h b{font-size:17px}.hw-h small{color:#C0601F;font-weight:700}.hw-r{display:flex;align-items:center;gap:12px;padding:10px 4px;border-top:1px solid #EEF2F8;text-decoration:none;color:var(--ink)}.hw-r:first-of-type{border-top:0}.hw-r i{font-style:normal;width:38px;height:38px;border-radius:11px;background:#FFF1E4;color:#C0601F;display:grid;place-items:center;font-weight:700;flex:none}.hw-r span{flex:1;min-width:0;display:flex;flex-direction:column}.hw-r b{font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hw-r small{font-size:12px;color:var(--mut)}.hw-r em{font-style:normal;background:#E8833A;color:#fff;border-radius:999px;padding:6px 14px;font-size:13.5px;font-weight:700;flex:none}.hw-r:hover em{background:#CF6A22}.hw-more{display:block;text-align:right;font-size:13.5px;color:var(--p);text-decoration:none;margin-top:4px}';document.head.appendChild(st)})();
/* HOME_V1811 Quinn：「學生可以選擇他要學習什麼」「畫面有點醜，重新排版」——先選要學什麼（免費課程／主題生詞／自己練習／老師的班級），下面只顯示那一塊 */
(function(){var st=document.createElement('style');st.textContent=
 '.hm-me{display:flex;align-items:center;gap:14px;margin-bottom:20px;flex-wrap:wrap}.hm-me .av{width:54px;height:54px;font-size:23px}.hm-me h2{margin:0;font-size:23px;line-height:1.3}.hm-me small{color:var(--mut);font-size:13.5px}.hm-me .grow{flex:1}'
+'.hm-st{display:flex;gap:10px}.hm-st div{background:#fff;border:1px solid var(--line);border-radius:14px;padding:7px 14px;text-align:center;min-width:84px}.hm-st b{display:block;font-size:20px;color:var(--p)}.hm-st span{font-size:12px;color:var(--mut)}'
+'.hm-me .out{border:1px solid var(--line);background:#fff;border-radius:999px;padding:8px 16px;cursor:pointer;font-family:inherit;font-size:15px}'
+'.hm-q{font-size:18px;font-weight:700;margin:0 0 12px}'
+'.hm-pk{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px}'
+'.hm-pk button{border:2px solid transparent;background:#fff;border-radius:16px;padding:12px 14px;text-align:left;cursor:pointer;display:grid;grid-template-columns:40px 1fr;column-gap:12px;row-gap:2px;align-items:center;position:relative;font-family:inherit;color:var(--ink);box-shadow:0 2px 10px rgba(30,60,110,.06)}.hm-pk button i{grid-row:1/3}'
+'.hm-pk button:hover{border-color:#D6E3F4}.hm-pk i{font-style:normal;width:40px;height:40px;border-radius:12px;background:var(--ps);display:grid;place-items:center;font-size:20px}'
+'.hm-pk b{font-size:16px;align-self:end}.hm-pk small{color:var(--mut);font-size:12.5px;line-height:1.4;align-self:start;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hm-pk button.on{border-color:var(--p);background:var(--p);color:#fff;box-shadow:0 8px 22px rgba(30,76,134,.22)}.hm-pk button.on small{color:#CFDCEE}.hm-pk button.on i{background:rgba(255,255,255,.16)}'
+'.hm-pk em{position:absolute;top:8px;right:10px;font-style:normal;font-size:11px;background:#FFF3CF;color:#8A5A00;border-radius:999px;padding:2px 8px}'
+'.hm-pn{background:#fff;border-radius:22px;box-shadow:0 10px 30px rgba(30,60,110,.07);padding:24px;margin-bottom:18px}'
+'.hm-ph{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:16px}.hm-ph h3{margin:0;font-size:20px}.hm-ph small{color:var(--mut);font-size:13.5px}'
+'.hm-nx{display:flex;align-items:center;gap:16px;background:linear-gradient(135deg,#EEF4FC,#F7FAFE);border:1px solid #D6E3F4;border-radius:18px;padding:18px 20px;margin:4px 0 18px}'
+'.hm-nx .bg{width:64px;height:64px;border-radius:16px;background:var(--p);color:#fff;display:grid;place-items:center;flex:none;font-size:13px;line-height:1.2;text-align:center}.hm-nx .bg b{display:block;font-size:24px}'
+'.hm-nx .t{flex:1;min-width:0}.hm-nx .t b{font-size:17px;display:block}.hm-nx .t small{color:var(--mut);font-size:13.5px}'
+'.hm-bar{height:8px;border-radius:9px;background:var(--line);overflow:hidden;margin-top:8px}.hm-bar i{display:block;height:100%;background:var(--ok);border-radius:9px}'
+'.hm-go{border:0;background:var(--p);color:#fff;border-radius:14px;padding:12px 22px;font-size:16px;font-weight:700;cursor:pointer;white-space:nowrap;font-family:inherit;text-decoration:none}'
+'.cl-lv{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:14px}.cl-lv .lv{margin:0}'
+'.cl-lk{border:0;background:none;color:var(--mut);font-size:13.5px;font-family:inherit;cursor:pointer;padding:6px 4px}button.cl-lk:hover{color:var(--p);text-decoration:underline}'
+'.cl-pg{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.cl-pg button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:5px 12px;font-size:13px;cursor:pointer;font-family:inherit;color:#4A5B75}.cl-pg button.on{background:var(--ps);border-color:var(--p);color:var(--p);font-weight:700}'
+'.cl-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}'
+'.cl-c{border:1px solid var(--line);background:#fff;border-radius:14px;padding:12px 12px 10px;text-align:left;cursor:pointer;font-family:inherit;color:var(--ink);display:flex;flex-direction:column;gap:4px;min-width:0;transition:.12s}.cl-c:hover{border-color:#B9CBE4;box-shadow:0 4px 14px rgba(30,60,110,.08)}'
+'.cl-n{font-size:13px;color:var(--mut);display:flex;align-items:center;gap:6px}.cl-n em{font-style:normal;margin-left:auto;font-size:12px;color:var(--ok);font-weight:700}.cl-n em.nx{color:#fff;background:var(--p);border-radius:999px;padding:1px 8px;font-weight:400}'
+'.cl-w{font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cl-s{font-size:12px;color:var(--mut)}'
+'.cl-c.dn{background:#F3FAF6;border-color:#CBE8D6}.cl-c.dn .cl-s{color:var(--ok)}.cl-c.nx{border:2px solid var(--p);padding:11px 11px 9px}'
+'.hm-pn .lsn{grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px;max-height:none}.hm-pn .lsn button{height:52px;font-size:16px;border-radius:12px}'
+'.hm-tp{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}.hm-tp button{border:1px solid var(--line);background:#fff;border-radius:16px;padding:14px 10px;text-align:center;cursor:pointer;font-family:inherit;color:var(--ink)}.hm-tp button:hover{border-color:#B9CBE4;box-shadow:0 4px 14px rgba(30,60,110,.08)}'
+'.hm-tp i{font-style:normal;font-size:32px;display:block}.hm-tp b{display:block;font-size:16px;margin-top:6px}.hm-tp small{color:var(--mut);font-size:12.5px}'
+'.opts button.pk-o{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 6px}.pk-o b{font-size:24px;font-weight:400;line-height:1.2}.pk-o small{font-size:15px;color:var(--p);font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif}.pk-o.sel b{font-weight:700}'
+'.zs{display:inline-flex;align-items:center;gap:3px;flex-wrap:wrap;justify-content:center;max-width:100%}.zs-c{display:inline-flex;align-items:center}.zs-c b{font-size:24px;font-weight:400;line-height:1}'
+'.zs-z{display:inline-grid;grid-template-columns:auto auto;align-items:center;margin-left:2px;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;color:var(--p)}.zs-z i{font-style:normal;font-size:12px;line-height:1.05;grid-column:1;text-align:center}.zs-z .zs-t{grid-column:2;grid-row:span 1;align-self:end;font-size:11px;margin-left:1px}.zs-z .zs-n{font-size:12px;line-height:.6}'
+'.pk-o.sel .zs-c b{font-weight:700}.zs-fl .zs-c b{font-size:clamp(17px,4.4vw,26px)}.zs-fl .zs-z i{font-size:clamp(9px,2.4vw,12px)}.zs-tp .zs-c b{font-size:20px}'
+'.tp-ws span.zs{border:0!important;padding:0!important;min-width:0!important;flex-direction:row!important;flex-wrap:nowrap!important;margin-top:2px}.fl-grid{grid-template-columns:repeat(4,minmax(0,1fr))!important}.tp-ws .zs span{border:0!important;padding:0!important;min-width:0!important;border-radius:0!important}.tp-ws .zs-c{display:inline-flex!important;flex-direction:row!important;align-items:center!important}.tp-ws .zs-z{display:inline-grid!important}.tp-ws .zs-z i{font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif!important;font-size:11px!important;color:var(--p)}'
+'.rd-row{text-align:center;margin:-2px 0 6px}.rd-b{border:1px solid var(--line);background:#fff;border-radius:999px;padding:5px 14px;font:inherit;font-size:13px;color:#5B6B82;cursor:pointer}'
+'.src-tp{margin-top:-6px}.src-tp .src-lab{font-size:13px;color:var(--mut);align-self:center;margin-right:2px}.src-tp button{font-size:13.5px!important;padding:6px 12px!important}'
+'.tq-back{display:block;margin:0 0 10px!important}.tq-hero{display:flex;align-items:center;gap:16px;background:linear-gradient(120deg,#FFF4DD 0%,#FFE9D6 55%,#FDE3E8 100%);border-radius:22px;padding:20px 24px;min-height:140px;position:relative;overflow:hidden}'
+'.tq-hero h3{margin:0;font-size:32px;letter-spacing:2px}.tq-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}.tq-chips span{background:rgba(255,255,255,.75);border-radius:999px;padding:4px 12px;font-size:13px;color:#7A5A3A}'
+'.tq-col{margin-left:auto;position:relative;width:300px;height:120px;flex:none}.tq-col img{position:absolute;top:5px;width:110px;height:110px;object-fit:contain;mix-blend-mode:multiply}.tq-col .c0{left:0}.tq-col .c1{left:95px;top:0}.tq-col .c2{left:190px;top:12px}.tq-col i{position:absolute;right:20px;top:10px;font-style:normal;font-size:84px}'
+'.tq-lab{display:flex;align-items:baseline;gap:8px;margin:22px 0 12px}.tq-lab b{font-size:17px}.tq-lab small{color:var(--mut);font-size:13px}'
+'.tq-modes{display:grid;gap:12px}.tq-m{border:0;border-radius:18px;padding:16px 8px 14px;cursor:pointer;font-family:inherit;color:var(--ink);display:flex;flex-direction:column;align-items:center;gap:6px;background:var(--c1);min-width:0;transition:.15s}.tq-m:hover{transform:translateY(-2px);box-shadow:0 8px 18px rgba(30,60,110,.10)}'
+'.tq-m i{font-style:normal;width:50px;height:50px;border-radius:16px;background:#fff;color:var(--c2);display:grid;place-items:center;font-size:23px;font-weight:700;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;box-shadow:0 2px 6px rgba(0,0,0,.05)}.tq-m b{font-size:15.5px;white-space:nowrap}.tq-m small{font-size:12.5px;color:#5F6F86;white-space:nowrap}'
+'.tq-ws{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}.tq-w{border-radius:18px;padding:12px 6px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:var(--wb);min-width:0}.tq-w img{width:84%;aspect-ratio:1;object-fit:contain;mix-blend-mode:multiply}'
+'.tq-w>b{font-size:22px;font-weight:400;margin-top:4px}.tq-w>span{font-size:14px;color:var(--p);font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif}.tq-w.noimg{min-height:150px}.tq-w.noimg>b{font-size:34px}'
+'.hm-tp button{border:0!important;background:var(--tb,#fff)!important;border-radius:18px!important;transition:.15s}.hm-tp button:hover{transform:translateY(-2px);box-shadow:0 8px 18px rgba(30,60,110,.10)!important}.hm-tp .tp-im{mix-blend-mode:multiply;width:72px;height:72px}.hm-tp i{font-size:46px!important;height:72px;line-height:72px}.hm-tp small{color:#6B7A90!important}'
+'@media(max-width:760px){.tq-hero{padding:18px;min-height:0}.tq-hero h3{font-size:27px}.tq-col{position:absolute;right:-4px;top:10px;width:136px;height:80px}.tq-col img{width:64px;height:64px}.tq-col .c1{left:58px}.tq-col .c2{display:none}.tq-col i{font-size:60px}.tq-ht{position:relative;z-index:1}'
+'.tq-modes{display:grid!important;grid-template-columns:repeat(6,1fr)!important;gap:8px}.tq-m{grid-column:span 2;padding:12px 4px}.tq-m:nth-child(4):nth-last-child(2),.tq-m:nth-child(5):last-child{grid-column:span 3}.tq-m i{width:42px;height:42px;font-size:19px}.tq-m small{display:none}.tq-ws{grid-template-columns:repeat(3,1fr);gap:8px}}'
+'/* TOPICUI2_V1836 Quinn：「一直往下滑，太麻煩了」「重新設計」——上面一條細的主題列，練習卡片橫的，詞卡兩排，電腦上一頁看完 */'
+'.tq-top{display:flex;align-items:center;gap:14px;background:linear-gradient(110deg,#FFF4DD,#FFE9D6 60%,#FDE3E8);border-radius:18px;padding:10px 16px;min-height:76px}.tq-top .tq-back{margin:0!important;flex:none;background:rgba(255,255,255,.8);border:0;border-radius:999px;padding:7px 14px;font-size:14px;color:var(--p);cursor:pointer;font-family:inherit}'+'.tq-tt{display:flex;align-items:center;gap:12px;flex-wrap:wrap;min-width:0}.tq-tt h3{margin:0;font-size:24px;letter-spacing:1px}.tq-top .tq-chips{margin:0}.tq-top .tq-col{margin-left:auto;position:static;width:auto;height:auto;display:flex;gap:2px;flex:none}.tq-top .tq-col img{position:static;width:60px;height:60px}.tq-top .tq-col i{position:static;font-size:44px}'+'.tq-lab{margin:16px 0 8px}.tq-lab b{font-size:16px}.tq-modes{gap:10px}.tq-m{flex-direction:row;justify-content:flex-start;gap:10px;padding:10px 12px;text-align:left;border-radius:16px}.tq-m i{flex:none;width:40px;height:40px;border-radius:12px;font-size:19px}.tq-m span{display:flex;flex-direction:column;min-width:0}.tq-m b{font-size:15px}.tq-m small{font-size:12px}'+'.tq-ws{gap:10px}.tq-w{padding:8px 4px;border-radius:16px}.tq-w img{width:64px;height:64px;aspect-ratio:auto}.tq-w>b{font-size:19px;margin-top:2px}.tq-w>span{font-size:13px}.tq-w.noimg{min-height:112px}.tq-w.noimg>b{font-size:26px}'+'@media(max-width:760px){.tq-top{padding:8px 10px;gap:8px;min-height:0}.tq-top .tq-back{padding:6px 10px;font-size:13px}.tq-tt{gap:6px}.tq-tt h3{font-size:20px}.tq-top .tq-chips span:nth-child(2){display:none}.tq-top .tq-col img:not(.c0){display:none}.tq-top .tq-col img{width:48px;height:48px}'+'.tq-m{padding:9px 8px;gap:8px}.tq-m i{width:34px;height:34px;font-size:16px}.tq-m b{font-size:14px}.tq-ws{grid-template-columns:repeat(4,1fr)!important;gap:6px}.tq-w img{width:52px;height:52px}.tq-w>b{font-size:17px}.tq-w>span{font-size:12px}}'
+'/* TPLIST_V1837 Quinn：「這裡還要滾動？」——主題總覽一排 6 個、卡片縮小，兩排看完 */'
+'.hm-tp{grid-template-columns:repeat(6,1fr)!important;gap:10px!important}.hm-tp button{padding:12px 6px 10px!important}.hm-tp .tp-im{width:58px!important;height:58px!important}.hm-tp i{font-size:40px!important;height:58px!important;line-height:58px!important}.hm-tp b{font-size:15px!important;margin-top:4px!important}.hm-tp small{font-size:12px!important}'
+'@media(max-width:760px){.hm-tp{grid-template-columns:repeat(3,1fr)!important;gap:8px!important}.hm-tp button{padding:10px 4px 8px!important}.hm-tp .tp-im{width:48px!important;height:48px!important}.hm-tp i{font-size:34px!important;height:48px!important;line-height:48px!important}.hm-tp b{font-size:14px!important}.hm-tp small{font-size:11.5px!important}}'
+'/* COMAP_V1839 Quinn：「沒必要要這樣分」——不分下一課，只分做完（綠）和正在看（藍）；COMAP_V1838 「爲什麼這裡會有兩個不同顏色的框子？」——只留一種：正在看的課填滿藍色；下一課只在右上角加一個小圓點 */'
+'.co-map button{position:relative!important}.hm-pn .co-map button.nx{border:1px solid var(--line)!important;color:#4A5B75!important;font-weight:400!important;box-shadow:none!important}'+'.hm-pn .co-map button.sel{box-shadow:none!important;outline:0!important;background:var(--p)!important;border-color:var(--p)!important;color:#fff!important;font-weight:700!important}.hm-pn .co-map button.dn.sel{background:#1F6E43!important;border-color:#1F6E43!important}'
+'/* V1840 自己練習・課程・讀音・結果頁・貼紙 */'
+'.sf-src{display:flex;flex-direction:column;gap:8px;background:#F7FAFE;border-radius:18px;padding:12px 14px}.sf-row{display:flex;gap:10px;align-items:flex-start}.sf-lab{flex:none;width:34px;font-size:13px;font-weight:700;color:#4A5B75;padding-top:8px}.sf-row .src-row{margin:0!important;gap:6px}'
+'.sf-row .src-row button{padding:6px 13px!important;font-size:13.5px!important;display:inline-flex;align-items:center;gap:5px}.sf-row .src-tp button img{width:22px;height:22px;object-fit:contain;mix-blend-mode:multiply}.sf-row .src-tp button i{font-style:normal;font-size:15px}.sf-row .src-tp button.on img{mix-blend-mode:normal;background:#fff;border-radius:6px}'
+'.sf-tw{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;max-height:118px;overflow:auto}.sf-tw span{background:#FFF6E6;border-radius:12px;padding:5px 10px;display:flex;flex-direction:column;align-items:center;cursor:pointer}.sf-tw b{font-size:17px;font-weight:400}.sf-tw i{font-style:normal;font-size:12px;color:var(--p)}'
+'.tq-modes .gm.tq-m{display:flex;border:0;background:var(--c1);text-align:left}.tq-modes .gm.tq-m i{margin:0;line-height:normal;background:#fff;color:var(--c2);display:grid;place-items:center}.tq-modes .gm.tq-m small{margin-top:0;color:#5F6F86}.tq-modes .gm.tq-m:hover{border:0;box-shadow:0 8px 18px rgba(30,60,110,.10)}'
+'.tq-lab .sf-again{margin-left:auto;border:0;background:var(--p);color:#fff;border-radius:999px;padding:7px 14px;font-family:inherit;font-size:13.5px;cursor:pointer}'
+'.sf-wrong{display:grid;grid-template-columns:repeat(8,1fr);gap:8px}.sf-wd{background:var(--wb,#F4F7FB);border-radius:14px;padding:8px 4px;display:flex;flex-direction:column;align-items:center;cursor:pointer;min-width:0}.sf-wd b{font-size:19px;font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.sf-wd small{font-size:11.5px;color:#B23B2E}'
+'.co-card{background:#fff!important;border:0!important;padding:4px 0 0!important}.co-ws span{background:var(--wb)!important;box-shadow:none!important;border-radius:16px!important;padding:12px 4px!important;cursor:pointer}.co-ws b{font-size:22px!important}'
+'.co-ws span:nth-child(5n+1){--wb:#FFF1E0}.co-ws span:nth-child(5n+2){--wb:#FDEBEF}.co-ws span:nth-child(5n+3){--wb:#E6F2FF}.co-ws span:nth-child(5n+4){--wb:#EAF6EE}.co-ws span:nth-child(5n){--wb:#F3EEFB}.co-ws span:nth-child(n+6):nth-child(5n+1){--wb:#FFF6DC}.co-ws span:nth-child(n+6):nth-child(5n+3){--wb:#EEF2F7}'
+'.co-hint{font-size:12.5px;color:var(--mut);margin-left:auto}'
+'[data-say]{position:relative;cursor:pointer;-webkit-tap-highlight-color:transparent}[data-say]:after{content:"🔈";position:absolute;top:5px;right:7px;font-size:11px;opacity:.38}[data-say]:hover:after{opacity:.8}.sf-tw [data-say]:after{display:none}[data-say].saying{animation:sayp .5s ease}@keyframes sayp{0%{transform:scale(1)}40%{transform:scale(1.07)}100%{transform:scale(1)}}'
+'.rs{text-align:center}.rs-stars{display:flex;justify-content:center;gap:6px;margin:4px 0 2px}.rs-stars span{font-size:46px;color:#E3E8F0;line-height:1;animation:stp .5s both}.rs-stars span.on{color:#F2B33D;text-shadow:0 3px 10px rgba(242,179,61,.35)}@keyframes stp{0%{transform:scale(.2);opacity:0}70%{transform:scale(1.15);opacity:1}100%{transform:scale(1)}}'
+'.rs-score{margin-top:4px}.rs-score b{font-size:44px;color:var(--p)}.rs-score span{font-size:20px;color:var(--mut);margin-left:4px}.rs-msg{margin:2px 0 12px;font-size:16px;color:#4A5B75}'
+'.rs-stk{display:flex;align-items:center;gap:12px;text-align:left;background:linear-gradient(120deg,#FFF4DD,#FDE3E8);border-radius:16px;padding:10px 14px;margin:0 0 12px;animation:stp .6s .5s both}.rs-si{flex:none;width:58px;height:58px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 0 0 3px #F2B33D}.rs-si img{width:46px;height:46px;object-fit:contain}.rs-si i{font-style:normal;font-size:30px}.rs-stk b{display:block;font-size:16px}.rs-stk small{color:#7A5A3A;font-size:12.5px}'
+'.rs-lab{display:flex;align-items:baseline;gap:8px;font-weight:700;font-size:15px;margin:6px 0 8px;text-align:left}.rs-lab small{font-weight:400;color:var(--mut);font-size:12.5px}.rs-wr{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin-bottom:14px}.rs-wr>div{background:var(--wb);border-radius:14px;padding:10px 4px;display:flex;flex-direction:column;align-items:center}.rs-wr img{width:52px;height:52px;object-fit:contain;mix-blend-mode:multiply}.rs-wr b{font-size:20px;font-weight:400}.rs-wr span{font-size:13px;color:var(--p)}'
+'.rs-btns{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.rs-btns .btn{flex:1 1 140px;margin:0!important}'
+'.hm-tp button{position:relative}.hm-tp .stk{position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:50%;background:#F2B33D;color:#fff;font-size:13px;display:grid;place-items:center;box-shadow:0 2px 6px rgba(178,120,20,.3)}.hm-ph .stk-n{margin-left:auto;font-size:13px;color:#8A5A00;background:#FFF3CF;border-radius:999px;padding:4px 12px}'
+'@media(max-width:760px){.sf-src{padding:10px}.sf-row{flex-direction:column;gap:4px}.sf-lab{padding:0;width:auto}.sf-row .src-row{flex-wrap:nowrap;overflow-x:auto;width:100%;padding-bottom:2px;-webkit-overflow-scrolling:touch}.sf-row .src-row button{flex:none}.sf-wrong{grid-template-columns:repeat(4,1fr)}.tq-lab .sf-again{padding:6px 11px;font-size:12.5px}.rs-stars span{font-size:40px}.sf-modes .tq-m{grid-column:span 2!important;flex-direction:column;align-items:center;text-align:center;gap:4px;padding:10px 4px}.sf-modes .tq-m small{display:none!important}.sf-modes .tq-m span{align-items:center}.tq-lab small{display:none}.co-ws{grid-template-columns:repeat(4,1fr)!important;gap:6px!important}.co-ws span{padding:9px 2px!important}.co-ws b{font-size:18px!important}.co-ws i{font-size:11.5px!important}.co-hint{display:none}.rs-btns .btn:first-child{flex-basis:100%}.co-ws [data-say]:after,.sf-wd[data-say]:after{top:2px;right:4px;font-size:9px}}'
+'.rs-btns .btn{flex:1 1 0;min-width:0;white-space:nowrap;padding-left:8px;padding-right:8px}'
+'.opts.tn-row{display:grid!important;grid-template-columns:repeat(5,1fr)!important;gap:10px!important}.opts.tn-row button.tn-o{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:12px 2px 10px!important;border:2px solid #E6ECF4!important;border-radius:18px!important;background:#fff!important;color:var(--ink)!important;min-width:0;transition:.12s}'
+'.tn1{--tc:#3B7FC4;--tb:#EAF2FB}.tn2{--tc:#2E9466;--tb:#E8F6EE}.tn3{--tc:#D9811A;--tb:#FFF2E0}.tn4{--tc:#D14848;--tb:#FDECEC}.tn5{--tc:#7C879A;--tb:#F0F2F6}'
+'.tn-o svg{width:40px;height:24px;fill:none;stroke:var(--tc);stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}.tn-o svg circle{fill:var(--tc);stroke:none}.tn-o b{font-size:clamp(16px,4.6vw,24px);font-weight:400;line-height:1.25;white-space:nowrap;max-width:100%;overflow:hidden;color:var(--ink)}.tn-o small{font-size:12.5px;color:var(--mut)}'
+'.opts.tn-row button.tn-o:hover{border-color:var(--tc)!important;background:var(--tb)!important}.opts.tn-row button.tn-o.sel{border-color:var(--tc)!important;background:var(--tc)!important;box-shadow:0 6px 16px rgba(30,60,110,.15)}.tn-o.sel svg{stroke:#fff}.tn-o.sel svg circle{fill:#fff}.tn-o.sel b,.tn-o.sel small{color:#fff!important}'
+'@media(max-width:520px){.opts.tn-row{gap:6px!important}.opts.tn-row button.tn-o{padding:10px 1px 8px!important;border-radius:14px!important}.tn-o svg{width:32px;height:20px}.tn-o small{font-size:11.5px}.tn-zy .tn-o b{font-size:clamp(12px,3.5vw,20px);letter-spacing:-1px}}'
+'.pv-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#FFF3CF;border:1px solid #F2D68A;color:#7A5200;border-radius:14px;padding:8px 14px;margin:0 0 14px;font-size:14px}.pv-bar .pv-t{font-weight:700}.pv-bar small{color:#9A7A33}.pv-seg{margin-left:auto;display:inline-flex;background:#fff;border-radius:999px;padding:3px}.pv-seg button{border:0;background:none;border-radius:999px;padding:5px 14px;font-family:inherit;font-size:13.5px;color:#7A5200;cursor:pointer}.pv-seg button.on{background:#7A5200;color:#fff}'
+'header.bar .hd-out{border:0;background:none;cursor:pointer;font-family:inherit;margin-left:2px}header.bar .hd-out:hover{background:#FDECEC;color:#B23B2E}@media(max-width:600px){header.bar .hd-out span{display:none}header.bar .home2{font-size:0!important;padding:0 7px!important;gap:0!important}header.bar .home2 svg{width:19px;height:19px}}'
+'/* VIFIT_V1843 Quinn：「這裡換越南文太醜了」——練習卡片改成圖示在上、字在下，英文、越南文比較長也排得下 */.tq-modes .tq-m{flex-direction:column!important;align-items:center!important;justify-content:flex-start;text-align:center!important;gap:5px!important;padding:12px 6px 10px!important}.tq-m span{align-items:center;min-width:0;width:100%}.tq-m b,.tq-m small{white-space:normal!important;line-height:1.25;word-break:normal}.tq-m b{font-size:15px}.tq-m small{font-size:12px}@media(max-width:760px){.tq-m b{font-size:13.5px}.tq-m small{display:none!important}}'
+'/* FLTW_V1843 Quinn：「配對成功的答案出現在中間很奇怪」——改成固定在牌上面的一條，不會蓋住牌 */.fl-tw{position:static!important;transform:none!important;opacity:1!important;box-shadow:none!important;display:flex;align-items:center;justify-content:center;gap:10px;height:46px;margin:0 0 10px;padding:0 14px!important;border-radius:14px!important;background:#F4F7FB!important;transition:background .25s}.fl-tw b{font-size:22px!important;display:inline!important}.fl-tw span{font-size:15px!important}.fl-tw small{color:var(--mut);font-size:13.5px}.fl-tw.show{background:#E7F5EE!important}.fl-tw.show:before{content:"✓";color:#2E8B57;font-weight:700;font-size:18px}'
+'/* HMME_V1846 Quinn：「這裡不是叫你要放上面一點嗎？」——問候那一行往上移、縮小一點 */.hm-me{margin:-18px 0 14px!important;gap:12px!important}.hm-me .av{width:44px!important;height:44px!important;font-size:19px!important}.hm-me h2{font-size:21px!important}.hm-me small{font-size:12.5px!important}@media(max-width:600px){.hm-me{margin:-20px 0 12px!important}.hm-me h2{font-size:19px!important}}'
+'/* MODES2_V1847 Quinn：「這裡重新設計，我覺得廢話太多了」——練習卡片拿掉說明小字，只留圖示和名稱，排成一行 */.tq-modes .tq-m{flex-direction:row!important;justify-content:center!important;align-items:center!important;gap:10px!important;padding:12px 10px!important;min-height:0!important;text-align:left!important}.tq-modes .tq-m small{display:none!important}.tq-modes .tq-m span{width:auto!important;align-items:flex-start!important}.tq-modes .tq-m i{width:38px!important;height:38px!important;font-size:18px!important;flex:none}.tq-modes .tq-m b{font-size:15.5px!important;white-space:nowrap!important}@media(max-width:760px){.tq-modes .tq-m{flex-direction:column!important;gap:5px!important;padding:10px 4px!important;text-align:center!important}.tq-modes .tq-m span{align-items:center!important}.tq-modes .tq-m i{width:34px!important;height:34px!important;font-size:16px!important}.tq-modes .tq-m b{font-size:13.5px!important;white-space:normal!important}}'
+'/* FGQ_V1847 翻牌背面的問號大小一致 */.fg button:not(.up):not(.dn){background:linear-gradient(135deg,#EAF1FB,#F4F0FB)!important;border-color:#DCE4EF!important}.fg .fg-q{font-style:normal;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif!important;font-size:24px!important;color:#9DB0CC;font-weight:700}.lsn-st{margin-top:4px}'
+'@media(max-width:600px){.hm-pk.pk3{grid-template-columns:repeat(3,1fr)!important;gap:6px!important}.hm-pk.pk3 button{grid-template-columns:1fr!important;justify-items:center;text-align:center;row-gap:4px;padding:10px 4px!important}.hm-pk.pk3 b{align-self:center;font-size:14px!important}.hm-pk.pk3 small{display:none}.hm-pk.pk3 i{grid-row:auto!important}.hm-pk.pk3 em{top:4px;right:4px}}'
+'/* ASK4_V1849 開通申請（四個步驟） */.a4-m{display:grid;place-items:center;padding:16px}.a4{background:#fff;border-radius:24px;width:100%;max-width:620px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.2);display:flex;flex-direction:column;height:min(820px,calc(100dvh - 32px));text-align:left}'
+'.a4-hd{padding:18px 22px 12px;background:linear-gradient(120deg,#FFF4DD,#FDE9E6);position:relative}.a4-x{position:absolute;right:12px;top:10px;border:0;background:rgba(255,255,255,.85);width:32px;height:32px;border-radius:50%;font-size:18px;cursor:pointer;color:var(--ink)}.a4-hd h2{margin:0;font-size:20px;padding-right:30px}.a4-hd p{margin:4px 0 0;font-size:13.5px;color:#7A5A3A;line-height:1.6}'
+'.a4-stp{display:flex;gap:6px;margin-top:12px}.a4-stp div{flex:1;font-size:12px;color:#9A8466;text-align:center;white-space:nowrap}.a4-stp div:before{content:"";display:block;height:5px;border-radius:9px;background:rgba(255,255,255,.85);margin-bottom:5px}.a4-stp .on{color:#7A4A00;font-weight:700}.a4-stp .on:before{background:#E0A33A}.a4-stp .dn:before{background:#F0CF8E}'
+'.a4-bd{flex:1;overflow:auto;padding:16px 22px;-webkit-overflow-scrolling:touch}.a4-bd section{display:none}.a4-bd section.show{display:block}.a4-q{margin-bottom:16px}.a4-q>b{display:block;font-size:15px;margin-bottom:8px}.a4-q>b small{font-weight:400;color:var(--mut);font-size:12.5px;margin-left:6px}.a4-q>b em{font-style:normal;color:#C0392B;margin-left:2px}'
+'.a4-ch{display:flex;flex-wrap:wrap;gap:7px}.a4-ch button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 14px;font-family:inherit;font-size:14px;cursor:pointer;color:var(--ink)}.a4-ch button.on{background:var(--p);border-color:var(--p);color:#fff}'
+'.a4-sk{display:grid;grid-template-columns:44px repeat(5,1fr);gap:6px;align-items:center}.a4-sk span{font-size:14px;font-weight:700}.a4-sk .h{font-size:11.5px;color:var(--mut);text-align:center;font-weight:400}.a4-sk button{border:1px solid var(--line);background:#fff;border-radius:10px;padding:7px 2px;font-family:inherit;font-size:13px;cursor:pointer;color:var(--ink)}.a4-sk button.on{background:var(--p);border-color:var(--p);color:#fff}'
+'.a4 textarea,.a4 input,.a4 select{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:14px;padding:10px 14px;font-family:inherit;font-size:14.5px;color:var(--ink);background:#fff}.a4 textarea{min-height:76px;resize:vertical}.a4-row2{display:grid;grid-template-columns:120px 1fr;gap:8px}'
+'.a4-info{background:#F7FAFE;border-radius:16px;padding:12px 14px;font-size:14px;line-height:1.7;margin-bottom:16px}.a4-info b{color:var(--p)}.a4-pr{display:flex;flex-direction:column;gap:6px;margin-top:6px}.a4-pr div{display:grid;grid-template-columns:70px 1fr 70px;gap:8px;align-items:center;font-size:13px}.a4-pr i{height:8px;border-radius:9px;background:#E6ECF4;overflow:hidden}.a4-pr u{display:block;height:100%;background:#2E8B57}.a4-pr em{font-style:normal;color:var(--mut)}'
+'.a4-msg{color:#B23B2E;font-size:13.5px;text-align:center;min-height:0;padding:0 22px}.a4-msg:not(:empty){padding:8px 22px 0}'
+'.a4-ft,.nav2{display:flex;align-items:center;gap:12px;padding:12px 22px;border-top:1px solid #EEF2F7;background:#fff}.a4-ft button{height:46px;border:0;border-radius:999px;font-family:inherit;font-size:15px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;outline:none;-webkit-tap-highlight-color:transparent;transition:.15s}.a4-ft button:focus-visible{box-shadow:0 0 0 3px rgba(30,76,134,.25)}'
+'.a4-pv{padding:0 18px 0 14px;background:#F1F4F9;color:#4A5B75}.a4-pv:hover{background:#E6ECF4;color:var(--p)}.a4-cnt{flex:1;text-align:center;font-size:13px;color:var(--mut)}.a4-nx{min-width:170px;padding:0 22px 0 26px;background:var(--p);color:#fff;box-shadow:0 6px 16px rgba(30,76,134,.22)}.a4-nx:hover{background:#173E6E}.a4-nx.go{background:#2E8B57;box-shadow:0 6px 16px rgba(46,139,87,.25)}.a4-nx:disabled{opacity:.6}.a4-ft svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}'
+'@media(max-width:520px){.a4-m{padding:8px}.a4{height:calc(100dvh - 16px);border-radius:20px}.a4-bd{padding:14px 16px}.a4-hd{padding:16px 16px 10px}.a4-ft{padding:10px 16px}.a4-cnt{display:none}.a4-nx{flex:1;min-width:0}.a4-sk{grid-template-columns:34px repeat(5,1fr);gap:4px}.a4-sk button{font-size:12px;padding:7px 0}.a4-row2{grid-template-columns:1fr}.a4-stp div{font-size:10.5px}}'
+'/* NAVBTN_V1849 做題的「上一題／下一題」換成新的按鈕樣式 */.nav .pv,.nav .nx{height:46px;border-radius:999px!important;font-weight:700;display:inline-flex;align-items:center;justify-content:center;gap:6px;outline:none}.nav .pv{background:#fff!important;border:2px solid #1E4C86!important;color:#1E4C86!important;padding:0 18px!important;flex:1}.nav .nx{flex:1}.nav .pv:disabled{opacity:.35}/*NAVBTN_V1942 Quinn：「這個按鈕顏色不同，看起來很怪」——上一題、下一題一樣大，上一題白底藍框*/.nav .pv:disabled{visibility:hidden}.nav .nx{background:var(--p)!important;border:0!important;color:#fff!important;box-shadow:0 6px 16px rgba(30,76,134,.22);padding:0 24px!important}.nav .nx#sb{background:#2E8B57!important;box-shadow:0 6px 16px rgba(46,139,87,.25)}'
+'.hd-me{margin-left:auto;display:flex;align-items:center;gap:9px;padding:4px 14px 4px 4px;border-radius:999px;background:#F4F7FB;margin-right:14px;min-width:0}.hd-av{flex:none;width:34px;height:34px;border-radius:50%;background:var(--p);color:#fff;display:grid;place-items:center;font-size:16px;font-weight:700}.hd-nm{display:flex;flex-direction:column;line-height:1.2;min-width:0}.hd-nm b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:160px}.hd-nm small{font-size:11.5px;color:var(--mut);white-space:nowrap}header.bar .hd-me~.lg-sw{margin-left:0!important}@media(max-width:600px){.hd-me{padding:0;background:none;margin-right:4px}.hd-nm{display:none}.hd-av{width:30px;height:30px;font-size:14px}header.bar:has(.hd-me) .bn{display:none!important}}'
+'.hd-me{border:0;cursor:pointer;font-family:inherit;color:var(--ink);text-align:left;transition:.15s}.hd-me:hover{background:#E6EDF6}.hd-me:after{content:"›";color:var(--mut);font-size:16px;margin-left:2px}@media(max-width:600px){.hd-me:after{display:none}}'
+'.pf-top{display:flex;align-items:center;gap:12px}.pf-av{flex:none;width:52px;height:52px;border-radius:50%;background:var(--p);color:#fff;display:grid;place-items:center;font-size:22px;font-weight:700}.pf .a4-hd p{margin:2px 0 0}.pf-st{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}.pf-st div{background:rgba(255,255,255,.75);border-radius:14px;padding:8px 4px;text-align:center}.pf-st b{display:block;font-size:18px;color:var(--p)}.pf-st small{font-size:11.5px;color:#7A5A3A}.pf{height:auto!important;max-height:calc(100dvh - 32px)}'
+'/* PFSAVE_V1883 Quinn：「手機版根本沒辦法存」——資料框太高時，右邊內容自己捲動，「儲存」固定在下面一定看得到 */.pf2{grid-template-rows:minmax(0,1fr)}.pf2-l{overflow:auto}.pf2-r{min-height:0;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.pf2-ft{position:sticky;bottom:-22px;background:#fff;margin:6px -28px -22px!important;padding:12px 28px;border-top:1px solid #EEF2F7;z-index:3}@media(max-width:640px){.pf2{grid-template-rows:auto minmax(0,1fr)!important}.pf2-ft{bottom:-18px!important;margin:6px -18px -18px!important;padding:10px 18px calc(10px + env(safe-area-inset-bottom))}}@media(max-height:500px){.pf2-st{display:none!important}.pf2-l{padding:16px!important;justify-content:center}.pf2-av{flex:none}}/* PROF_V1852 */.pf2{position:relative;display:grid;grid-template-columns:250px 1fr;width:100%;max-width:760px;background:#fff;border-radius:24px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.2);text-align:left;max-height:calc(100dvh - 32px)}'
+'.pf2-x{position:absolute;right:14px;top:14px;z-index:2;border:0;background:#F1F4F9;width:34px;height:34px;border-radius:50%;font-size:18px;cursor:pointer;color:#4A5B75}.pf2-x:hover{background:#E6ECF4}'
+'.pf2-l{background:linear-gradient(165deg,#1E4C86,#3D6FB0);color:#fff;padding:30px 22px 22px;display:flex;flex-direction:column;align-items:center;text-align:center}.pf2-av{width:78px;height:78px;border-radius:50%;background:#fff;color:#1E4C86;display:grid;place-items:center;font-size:34px;font-weight:700;box-shadow:0 0 0 5px rgba(255,255,255,.25)}'
+'.pf2-nm{margin-top:14px;font-size:20px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-height:1.2em}.pf2-em{margin-top:4px;font-size:12px;color:#C9D8EE;word-break:break-all}'
+'.pf2-st{width:100%;margin-top:22px;display:flex;flex-direction:column;gap:6px}.pf2-st div{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.12);border-radius:12px;padding:9px 12px}.pf2-st i{font-style:normal;font-size:15px}.pf2-st span{flex:1;text-align:left;font-size:13px;color:#DCE7F6}.pf2-st b{font-size:16px}'
+'.pf2-r{padding:26px 28px 22px;display:flex;flex-direction:column;gap:14px;overflow:auto}.pf2-r h2{margin:0 0 2px;font-size:21px}'
+'.pf2-f{display:flex;flex-direction:column;gap:6px;min-width:0}.pf2-f>span{font-size:13px;font-weight:700;color:#4A5B75}.pf2-f>span em{font-style:normal;font-weight:400;color:var(--mut);margin-left:4px}'
+'.pf2 input,.pf2 select{width:100%;box-sizing:border-box;height:44px;border:1px solid var(--line);border-radius:12px;padding:0 12px;font-family:inherit;font-size:15px;color:var(--ink);background:#fff;outline:none;transition:.15s}.pf2 input:focus,.pf2 select:focus{border-color:var(--p);box-shadow:0 0 0 3px rgba(30,76,134,.12)}'
+'.pf2-2{display:grid;grid-template-columns:1fr 1fr;gap:12px}.pf2-ct{display:grid;grid-template-columns:120px 1fr;gap:8px}'
+'.pf2-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#F1F4F9;border-radius:12px;padding:4px}.pf2-seg button{height:38px;border:0;background:none;border-radius:9px;font-family:inherit;font-size:15px;color:#4A5B75;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}.pf2-seg button i{font-style:normal;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;font-weight:700;color:var(--p)}.pf2-seg button.on{background:#fff;color:var(--ink);box-shadow:0 1px 4px rgba(20,40,80,.12)}'
+'.pf2-msg{color:#B23B2E;font-size:13px;min-height:0}.pf2-msg:empty{display:none}.pf2-ft{display:flex;justify-content:flex-end;gap:10px;margin-top:6px}.pf2-ft button{height:44px;border:0;border-radius:999px;font-family:inherit;font-size:15px;font-weight:700;cursor:pointer;padding:0 22px}.pf2-no{background:#F1F4F9;color:#4A5B75}.pf2-ok{background:var(--p);color:#fff;min-width:120px;box-shadow:0 6px 16px rgba(30,76,134,.22)}.pf2-ok:disabled{opacity:.6}'
+'@media(max-width:640px){.pf2{grid-template-columns:1fr;max-height:calc(100dvh - 16px)}.pf2-l{flex-direction:row;flex-wrap:wrap;align-items:center;text-align:left;padding:18px 18px 14px;gap:0 12px}.pf2-av{width:54px;height:54px;font-size:24px;box-shadow:0 0 0 3px rgba(255,255,255,.25)}.pf2-l>b,.pf2-l>small{margin:0}.pf2-nm{font-size:18px;margin:0!important;flex:1;min-width:0}.pf2-em{width:calc(100% - 66px);margin:-18px 0 0 66px!important}.pf2-st{display:grid;grid-template-columns:repeat(4,1fr);margin-top:14px;gap:6px}.pf2-st div{flex-direction:column;gap:2px;padding:7px 2px}.pf2-st i{display:none}.pf2-st span{text-align:center;font-size:11px}.pf2-r{padding:18px}.pf2-x{background:rgba(255,255,255,.2);color:#fff}.pf2-ft button{flex:1}}'
+'.qpic{text-align:center;margin:4px 0 -2px}.qpic img{width:120px;height:120px;object-fit:contain;mix-blend-mode:multiply}@media(max-width:520px){.qpic img{width:96px;height:96px}}.sf-pics{display:flex;gap:8px;overflow-x:auto;margin-top:10px;padding-bottom:4px;-webkit-overflow-scrolling:touch}.sf-pics span{flex:none;width:78px;background:#FFF6E6;border-radius:14px;padding:6px 4px;display:flex;flex-direction:column;align-items:center;cursor:pointer}.sf-pics img{width:52px;height:52px;object-fit:contain;mix-blend-mode:multiply}.sf-pics b{font-size:15px;font-weight:400;white-space:nowrap}.sf-pics [data-say]:after{display:none}'
+'/* PYREF2_V1857 */.pr-cards{display:grid;grid-template-columns:repeat(6,1fr);gap:10px;background:#F4F7FB;border-radius:18px;padding:12px}.pr-cards>div{background:#fff;border-radius:14px;padding:12px 4px 10px;display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:0 1px 4px rgba(30,60,110,.06);cursor:pointer}.pr-cards b{font-size:26px;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;color:var(--p);line-height:1.1}.pr-cards em{font-style:normal;font-size:20px;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;color:var(--ink)}.pr-cards small{font-size:13px;color:var(--mut)}.pr-cards .pr-alone{font-style:normal;font-size:11.5px;color:var(--p);background:#E9F0FC;border-radius:999px;padding:1px 8px;margin-top:3px;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif}@media(max-width:760px){.pr-cards{grid-template-columns:repeat(3,1fr);gap:8px;padding:8px}.pr-cards b{font-size:23px}}'
+'/* ZYKAI2_V1857 Quinn：「注音符號換成標楷體字」——拼音表上面那塊、卡片、聲調選項、選注音的選項都用標楷體（只換注音符號，拼音和漢字不變） */.pr-hero span,.pr-cards em,.tn-o b,.zhk span,.opts button:not(.pk-o),.py,.tq-w>span,.co-ws i,.sf-tw i,.rs-wr span,.res .c{font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif!important}'
+'/* LISTEN_V1858 */.ls-play{display:flex;flex-direction:column;align-items:center;gap:4px;margin:12px 0 14px}.ls-btn{width:84px;height:84px;border-radius:50%;border:0;background:linear-gradient(135deg,#2B8C96,#1F7A84);color:#fff;cursor:pointer;display:grid;place-items:center;box-shadow:0 8px 20px rgba(31,122,132,.3);transition:.15s}.ls-btn:active{transform:scale(.94)}.ls-btn svg{width:40px;height:40px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.ls-btn svg path:first-child{fill:#fff}.ls-play small{color:var(--mut);font-size:13px}.ls-o button b{font-size:28px;font-weight:400}.ls-pic button{padding:8px!important}.ls-pic img{width:96px;height:96px;object-fit:contain;mix-blend-mode:multiply}@media(max-width:520px){.ls-pic img{width:76px;height:76px}.ls-btn{width:72px;height:72px}}'
+'@media(max-width:760px){.tq-modes .tq-m:nth-child(4):last-child{grid-column:span 6!important}.tq-modes .tq-m:nth-child(4):nth-last-child(3),.tq-modes .tq-m:nth-child(5):nth-last-child(2),.tq-modes .tq-m:nth-child(6):last-child{grid-column:span 2!important}.sf-modes .tq-m:nth-child(4):last-child{grid-column:span 6!important}}'
+'/* MODEFIT_V1860 Quinn：「文字快要跑出去了」——練習卡片的圖示和字縮小一點，留邊 */@media(min-width:761px){.tq-modes{gap:8px!important}.tq-modes .tq-m{gap:8px!important;padding:10px 8px!important;min-width:0}.tq-modes .tq-m i{width:32px!important;height:32px!important;font-size:15px!important;border-radius:10px!important}.tq-modes .tq-m b{font-size:14.5px!important}.tq-modes .tq-m span{min-width:0;overflow:hidden}}'
+'/* SFSEL_V1862 */.sf-sel{display:grid;grid-template-columns:1fr 1fr;gap:12px;background:#F7FAFE;border-radius:16px;padding:12px 14px}.sf-sel label{display:flex;align-items:center;gap:10px;min-width:0}.sf-sel span{flex:none;font-size:13.5px;font-weight:700;color:#4A5B75}.sf-sel select{flex:1;min-width:0;height:44px;border:1px solid var(--line);border-radius:12px;padding:0 12px;font-family:inherit;font-size:15px;color:var(--ink);background:#fff;cursor:pointer}.sf-sel select:focus{outline:none;border-color:var(--p);box-shadow:0 0 0 3px rgba(30,76,134,.12)}.sf-wrong{grid-template-columns:repeat(auto-fill,minmax(84px,1fr))!important;grid-auto-rows:auto}@media(max-width:600px){.sf-sel{grid-template-columns:1fr;gap:8px;padding:10px}.sf-wrong{grid-template-columns:repeat(4,1fr)!important}}'
+'.sf-one{grid-template-columns:1fr!important;max-width:520px}'
+'/* CLS2PROF_V1864 */.pf2-cls{display:flex;flex-direction:column;gap:8px}.pc{display:flex;align-items:center;gap:10px;border:1px solid #E6ECF4;border-radius:14px;padding:8px 10px}.pc-ic{flex:none;width:36px;height:36px;border-radius:11px;color:#fff;display:grid;place-items:center;font-size:14px;font-weight:700}.pc-t{flex:1;min-width:0;display:flex;flex-direction:column}.pc-t b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pc-t small{font-size:12.5px;color:var(--mut)}.pc-go{flex:none;text-decoration:none;font-size:13.5px;font-weight:700;color:var(--p);background:#E9F0FC;border-radius:999px;padding:7px 12px}.pc-go.hot{background:#E0533C;color:#fff}.pc-join{display:flex;gap:8px}.pc-join input{flex:1}.pc-join button{flex:none;height:44px;border:0;border-radius:12px;background:var(--p);color:#fff;font-family:inherit;font-size:14.5px;font-weight:700;padding:0 18px;cursor:pointer}.pf2-f>span em{color:var(--p)!important}.hd-av{position:relative}.hd-dot{position:absolute;top:-5px;right:-7px;min-width:17px;height:17px;border-radius:999px;background:#E0533C;color:#fff;font-style:normal;font-size:10.5px;font-weight:700;display:grid;place-items:center;padding:0 4px;border:2px solid #fff}.pf2{max-height:calc(100dvh - 32px)}'
+'.pf2-acc{display:flex;flex-direction:column;gap:6px;width:100%;margin-top:12px}.pf2-acc button{border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.1);color:#fff;border-radius:999px;padding:7px 10px;font-family:inherit;font-size:13px;cursor:pointer}.pf2-acc button:hover{background:rgba(255,255,255,.2)}.pf2-acc button:disabled{opacity:.8;cursor:default}@media(max-width:640px){.pf2-acc{flex-direction:row;margin-top:10px}.pf2-acc button{flex:1;padding:6px 6px;font-size:12px}}'
+'.qimg{text-align:center;margin:6px 0 10px}.qimg img{width:190px;height:190px;object-fit:contain;border-radius:18px;background:#fff}'
+'.tp-im{width:64px;height:64px;object-fit:contain;display:block;margin:0 auto}.tp-ws.im span{min-width:96px}.tp-ws img{width:72px;height:72px;object-fit:contain;margin-bottom:2px}'
+'.tp-pic{display:flex!important;align-items:center;gap:12px;width:100%;margin-top:10px;text-align:left!important;padding:12px 16px!important}.tp-pic i{margin:0!important}.tp-pic small{margin-left:auto}'
+'.src-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}.src-row button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 15px;font-size:14.5px;cursor:pointer;font-family:inherit;color:var(--ink)}.src-row button.on{background:var(--p);border-color:var(--p);color:#fff;font-weight:700}.src-row .tw{border-color:#E8C77A;background:#FFF8E6}.src-row .tw.on{background:#C98A1B;border-color:#C98A1B;color:#fff}'
+'.pr-hero{display:flex;align-items:center;justify-content:space-between;background:linear-gradient(135deg,#1E4C86,#3D6FB0);color:#fff;border-radius:18px;padding:16px 20px;margin-bottom:14px}.pr-hero h3{margin:0;font-size:21px}.pr-hero small{color:#CFDCEE;font-size:13px}.pr-hero span{font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;font-size:20px;text-align:right;line-height:1.3;opacity:.85;letter-spacing:2px}'
+'.pr-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:16px}.pr-tabs button{border:1px solid var(--line);background:#fff;border-radius:14px;padding:9px 6px;font-family:inherit;font-size:14.5px;cursor:pointer;color:var(--ink);display:flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap}.pr-tabs i{font-style:normal;width:24px;height:24px;border-radius:8px;background:var(--ps);color:var(--p);display:grid;place-items:center;font-size:14px}.pr-tabs button.on{background:var(--p);border-color:var(--p);color:#fff;font-weight:700}.pr-tabs button.on i{background:rgba(255,255,255,.2);color:#fff}'
+'.pr-g{background:var(--bg);border-radius:16px;padding:10px 12px 12px;margin-bottom:10px}.pr-gh{font-size:13px;font-weight:700;color:var(--c);margin-bottom:8px}.pr-gi{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.pr-gi div{background:#fff;border-radius:12px;padding:10px 6px;text-align:center;box-shadow:0 1px 4px rgba(30,60,110,.06)}.pr-gi b{display:block;font-size:24px;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;color:var(--c)}.pr-gi em{display:block;font-style:normal;font-size:18px}.pr-gi small{color:var(--mut);font-size:12.5px}'
+'.pr-cv{width:64px;height:60px;margin:2px auto}.pr-tone>div{border-top:4px solid var(--c)!important}.pr-tone b{color:var(--c)!important}.pr-tone .ex{font-size:15px}'
+'.pr-say{margin-top:14px;background:#F4F7FB;border-radius:14px;padding:12px 16px;display:flex;align-items:center;gap:16px;flex-wrap:wrap;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif}.pr-say span{font-family:inherit;color:var(--mut);font-size:14px}.pr-say b{font-size:26px}'
+'.pr-ex{display:flex;gap:8px;flex-wrap:wrap}.pr-ex span{border-radius:8px;padding:3px 10px;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;font-size:15px}.pr-ex .ok{background:#EAF6EF;color:#2E7D4F}.pr-ex .no2{background:#FDECEC;color:#B23B2E;text-decoration:line-through;text-decoration-thickness:1px}'
+'@media(max-width:760px){.pr-tabs{grid-template-columns:repeat(4,1fr);gap:6px}.pr-tabs button{font-size:13px;padding:8px 2px;gap:3px}.pr-tabs i{display:none}.pr-hero span{font-size:16px}}'
+'.pr-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:8px}.pr-grid div{border:1px solid var(--line);border-radius:12px;padding:10px 6px;text-align:center}.pr-grid b{display:block;font-size:22px;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;color:var(--p)}.pr-grid em{display:block;font-style:normal;font-size:18px}.pr-grid small{color:var(--mut);font-size:12.5px}'
+'.pr-tb{border:1px solid var(--line);border-radius:12px;overflow:hidden}.pr-tb>div{display:grid;grid-template-columns:1.2fr 1fr 1fr 1.3fr;padding:8px 12px;border-top:1px solid #EEF2F8;align-items:center}.pr-tb>div:first-child{border-top:0}.pr-hd{background:#F4F7FB;font-size:12.5px;color:var(--mut)}.pr-tb b{font-size:18px;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;color:var(--p);font-weight:700}.pr-tb em{font-style:normal;font-size:17px}.pr-tb .zhk span{font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;font-size:16px}.pr-tb small{font-size:14px}'
+'.pr-tone{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}.pr-tone>div{border:1px solid var(--line);border-radius:14px;padding:14px 8px;text-align:center;display:flex;flex-direction:column;gap:4px}.pr-tone .tn{font-weight:700}.pr-tone b{font-size:34px;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;color:var(--p)}.pr-tone em{font-style:normal;font-size:14px}.pr-tone small{color:var(--mut)}'
+'.pr-rule{display:flex;flex-direction:column;gap:10px}.pr-rule>div{display:flex;gap:12px;border:1px solid var(--line);border-radius:14px;padding:12px 14px}.pr-rule .no{flex:none;width:26px;height:26px;border-radius:50%;background:var(--ps);color:var(--p);display:grid;place-items:center;font-size:13px;font-weight:700}.pr-rule b{font-size:15.5px}.pr-rule p{margin:4px 0 6px;font-size:14px;color:#4A5B75;line-height:1.7}.pr-rule code{background:#F4F7FB;border-radius:8px;padding:3px 8px;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;font-size:15px;color:var(--p)}'
+'@media(max-width:760px){.pr-grid{grid-template-columns:repeat(4,1fr)}.pr-tone{grid-template-columns:repeat(3,1fr)}.pr-tb>div{grid-template-columns:1.1fr .9fr .9fr 1.3fr;padding:8px}}'
+'.hm-td{display:grid;grid-template-columns:1.35fr .7fr 1.1fr 1.15fr;gap:10px;margin:-4px 0 20px}.hm-td>div{background:#fff;border-radius:18px;box-shadow:0 2px 10px rgba(30,60,110,.06);padding:12px 14px;min-width:0;height:84px;box-sizing:border-box;display:flex;align-items:center;gap:12px}'
+'.td-ring{--p:0;width:58px;height:58px;border-radius:50%;flex:none;background:conic-gradient(#2E8B57 calc(var(--p)*1%),#E4EDF9 0);display:grid;place-items:center;position:relative}.td-ring:before{content:"";position:absolute;inset:6px;background:#fff;border-radius:50%}.td-ring b,.td-ring span{position:relative;line-height:1}.td-ring b{font-size:18px;color:var(--p);margin-top:6px}.td-ring span{font-size:10px;color:var(--mut);margin-top:-14px}'
+'.td-t{min-width:0}.td-t b{display:block;font-size:15.5px}.td-t small{display:block;color:var(--mut);font-size:12.5px;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
+'.td-fire{flex-direction:column;justify-content:center;gap:2px!important}.td-f{font-size:22px;display:flex;align-items:center;gap:4px}.td-f b{font-size:24px;color:#D9531E}.td-fire small{color:var(--mut);font-size:12px}'
+'.td-week{flex-direction:column;justify-content:center;gap:4px!important}.tw-bars{display:flex;gap:6px;align-items:flex-end;height:46px}.tw-d{display:flex;flex-direction:column;align-items:center;gap:3px;justify-content:flex-end;height:100%}.tw-d i{display:block;width:12px;border-radius:5px;background:#E4EDF9}.tw-d i.some{background:#9DB6D8}.tw-d i.full{background:#2E8B57}.tw-d span{font-size:10.5px;color:var(--mut)}.tw-d.td span{color:var(--p);font-weight:700}.td-week small{color:var(--mut);font-size:12px}'
+'.td-word{background:linear-gradient(135deg,#FFF8E6,#FFFDF7)!important}.td-word img{width:58px;height:58px;object-fit:contain;flex:none}.td-word div{min-width:0}.td-lab{display:block;font-size:11px;color:#8A5A00}.td-word b{display:block;font-size:22px;font-weight:400;line-height:1.2}.td-word span{font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;color:var(--p);font-size:14px}'
+'@media(max-width:760px){.hm-td{grid-template-columns:1fr 1fr;gap:8px}.hm-td>div{height:76px;padding:10px 12px}.td-goal{grid-column:1/-1}.td-week{display:none!important}}'
+'.fl-lvs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.fl-lvs button{border:2px solid var(--line);background:#fff;border-radius:14px;padding:12px 6px;cursor:pointer;font-family:inherit;color:var(--ink)}.fl-lvs button b{display:block;font-size:16px}.fl-lvs button small{color:var(--mut);font-size:12.5px}.fl-lvs button.on{border-color:var(--p);background:#F0F5FC}.fl-lvs button:disabled{opacity:.4;cursor:not-allowed}.fl-go{display:block;width:100%;margin-top:16px}'
+'.fl-card{max-width:640px!important}.fl-pg{display:flex;gap:4px;margin:0 0 12px}.fl-pg i{flex:1;height:8px;border-radius:9px;background:#E4EDF9;transition:.3s}.fl-pg i.on{background:#F2B33D}'
+'.fl-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.fl-grid .fc{position:relative;aspect-ratio:3/4;cursor:pointer}'
+'.fl-grid .fc .b,.fl-grid .fc .f{position:absolute;inset:0;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center}'
+'.fl-grid .fc .b{background:#fff url(kids/card_back.webp) center/cover no-repeat;box-shadow:0 5px 12px rgba(30,60,110,.18);transition:transform .15s}.fl-grid .fc:hover .b{transform:translateY(-2px)}'
+'.fl-grid .fc .f{display:none;background:#fff;border:2px solid var(--line);padding:6px;box-shadow:0 4px 12px rgba(30,60,110,.08)}.fl-grid .fc.up .b,.fl-grid .fc.done .b{display:none}.fl-grid .fc.up .f,.fl-grid .fc.done .f{display:flex;animation:flA .28s ease-out}'
+'@keyframes flA{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}.fl-grid .f img{width:86%;height:86%;object-fit:contain}.fl-grid .hz{font-size:clamp(20px,5vw,32px);line-height:1.15}.fl-grid .py{font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;color:var(--p);font-size:clamp(12px,2.6vw,16px);margin-top:3px}'
+'.fl-grid .fc.done .f{border-color:#7CC79A;background:#F3FBF6}.fl-grid .fc.bad .f{border-color:#E88;animation:flS .4s}@keyframes flS{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}'
+'.fl-tw{position:fixed;left:50%;top:42%;transform:translate(-50%,-50%) scale(.6);opacity:0;pointer-events:none;background:#fff;border-radius:20px;padding:14px 22px;box-shadow:0 14px 40px rgba(30,60,110,.22);text-align:center;transition:.25s;z-index:20}.fl-tw.show{opacity:1;transform:translate(-50%,-50%) scale(1)}.fl-tw b{font-size:34px;display:block;font-weight:400}.fl-tw span{font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;color:var(--p);font-size:18px}'
+'.fl-res{text-align:center}.fl-stars{font-size:44px;letter-spacing:6px}.fl-stars span{opacity:.25}.fl-res h2{margin:6px 0 2px}.fl-ws{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:14px 0}.fl-ws span{border:1px solid var(--line);border-radius:12px;padding:6px 10px;display:flex;flex-direction:column;align-items:center;min-width:76px}.fl-ws img{width:48px;height:48px;object-fit:contain}.fl-ws b{font-size:18px;font-weight:400}.fl-ws i{font-style:normal;color:var(--p);font-size:13px;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif}'
+'@media(max-width:600px){.fl-grid{gap:7px}}'
+'.co-lv{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}.co-lv .lv{margin:0}.co-req{color:var(--mut);font-size:13.5px;margin:-6px 0 12px}'
+'.co-top{display:grid;grid-template-columns:auto 1fr;gap:16px;align-items:center;margin-bottom:14px}.co-prog{display:flex;align-items:center;gap:12px}.co-prog b{display:block;font-size:16px}.co-prog small{color:var(--mut);font-size:12.5px}'
+'.co-ring{--p:0;width:62px;height:62px;border-radius:50%;flex:none;background:conic-gradient(#2E8B57 calc(var(--p)*1%),#E4EDF9 0);display:grid;place-items:center;position:relative}.co-ring:before{content:"";position:absolute;inset:6px;background:#fff;border-radius:50%}.co-ring b,.co-ring span{position:relative;line-height:1}.co-ring b{font-size:19px!important;color:var(--p);margin-top:6px}.co-ring span{font-size:10px;color:var(--mut);margin-top:-14px}'
+'.co-map{display:flex;flex-wrap:wrap;gap:6px}.co-map button{width:38px;height:38px;border-radius:11px;border:1px solid var(--line);background:#fff;font-family:inherit;font-size:14px;color:#4A5B75;cursor:pointer;padding:0}.co-map button.dn{background:#2E8B57;border-color:#2E8B57;color:#fff}.co-map button.nx{border:2px solid var(--p);color:var(--p);font-weight:700}.co-map button.sel{box-shadow:0 0 0 3px #F2B33D}'
+'.co-card{background:linear-gradient(135deg,#EEF4FC,#F9FBFE);border:1px solid #D6E3F4;border-radius:18px;padding:16px 18px}.co-ch{display:flex;align-items:center;gap:10px;margin-bottom:12px}.co-no{font-size:16px}.co-no b{font-size:22px;color:var(--p)}.co-tag{font-size:12px;background:var(--p);color:#fff;border-radius:999px;padding:2px 10px}.co-tag.ok{background:#E7F5EC;color:#2E7D4F}'
+'.co-ws{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.co-ws span{background:#fff;border-radius:12px;padding:8px 4px;display:flex;flex-direction:column;align-items:center;box-shadow:0 1px 4px rgba(30,60,110,.06);min-width:0}.co-ws b{font-size:20px;font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.co-ws i{font-style:normal;color:var(--p);font-size:13px;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}'
+'.co-go{display:block;width:100%;margin-top:14px}'
/* FIXPANEL_V1824 Quinn：「下面的白框請固定，切換時一直動」——白框固定高度，內容多就在框裡捲 */
+'.hm-pn{height:clamp(520px,calc(100dvh - 300px),720px);overflow-y:auto;-webkit-overflow-scrolling:touch}'
+'@media(max-width:760px){.co-top{grid-template-columns:1fr}.co-ws{grid-template-columns:repeat(2,1fr)}.co-map button{width:34px;height:34px;font-size:13px}.hm-pn{height:clamp(480px,calc(100dvh - 250px),760px)}}'
+'.cc-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}.cc{border-radius:18px;overflow:hidden;background:#fff;box-shadow:0 4px 16px rgba(30,60,110,.08);border:1px solid #E6ECF4;display:flex;flex-direction:column}'
+'.cc-h{color:#fff;padding:16px 18px;display:flex;align-items:center;gap:12px;position:relative}.cc-ic{width:42px;height:42px;border-radius:12px;background:rgba(255,255,255,.2);display:grid;place-items:center;font-size:19px;font-weight:700;flex:none}.cc-h b{display:block;font-size:18px}.cc-h small{opacity:.85;font-size:12.5px;letter-spacing:.5px}'
+'.cc-h em{position:absolute;top:12px;right:14px;font-style:normal;background:#F2B33D;color:#fff;font-weight:700;min-width:26px;height:26px;border-radius:13px;display:grid;place-items:center;font-size:14px;padding:0 6px;box-shadow:0 2px 6px rgba(0,0,0,.15)}'
+'.cc-b{padding:14px 18px 16px;display:flex;flex-direction:column;gap:8px;flex:1}.cc-s{display:flex;justify-content:space-between;font-size:14.5px}.cc-n{color:var(--mut);font-size:13px}.cc-bar{height:8px;border-radius:9px;background:#E4EDF9;overflow:hidden}.cc-bar i{display:block;height:100%;background:#2E8B57;border-radius:9px}.cc-due{margin:0;font-size:12.5px;color:#B36B00}'
+'.cc-go{display:block;text-align:center;margin-top:auto}'
+'.cc-join{border:2px dashed #C9D7EA;border-radius:18px;padding:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;background:#FAFCFF}.cc-ji{width:44px;height:44px;border-radius:50%;background:var(--ps);color:var(--p);display:grid;place-items:center;font-size:24px;margin-bottom:4px}.cc-join b{font-size:16px}.cc-join small{color:var(--mut);font-size:12.5px;margin-bottom:8px}.cc-join .join{width:100%;max-width:300px}.cc-join input{text-align:center;letter-spacing:3px}'
+'@media(max-width:760px){.cc-grid{grid-template-columns:1fr}}'
+'.tp-back{border:0;background:none;color:var(--p);font-family:inherit;font-size:14px;cursor:pointer;padding:0;margin-bottom:10px}.tp-ws{display:flex;flex-wrap:wrap;gap:8px}.tp-ws span{border:1px solid var(--line);border-radius:12px;padding:8px 12px;display:flex;flex-direction:column;align-items:center;min-width:72px}.tp-ws b{font-size:20px;font-weight:400}.tp-ws i{font-style:normal;color:var(--p);font-size:13.5px;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif}'
+'.cls-empty{display:flex;gap:26px;align-items:center;padding:8px 4px}.ce-ic{width:120px;height:120px;border-radius:50%;background:var(--ps);display:grid;place-items:center;font-size:60px;flex:none}.ce-t{flex:1;min-width:0}.ce-t h3{margin:0 0 4px;font-size:20px}.ce-t p{margin:0 0 14px;color:#4A5B75;font-size:14.5px;line-height:1.7}'
+'.ce-join{max-width:440px}.ce-join input{font-size:18px;letter-spacing:3px;text-align:center}.ce-st{display:flex;gap:18px;margin:14px 0 0;padding:0;list-style:none;counter-reset:s;flex-wrap:wrap}.ce-st li{counter-increment:s;font-size:13px;color:var(--mut);display:flex;align-items:center;gap:6px}.ce-st li:before{content:counter(s);width:20px;height:20px;border-radius:50%;background:var(--ps);color:var(--p);display:grid;place-items:center;font-size:12px;font-weight:700}'
+'.hm-ft{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;margin:6px 0 4px;font-size:13.5px;color:var(--mut)}.hm-ft button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 14px;font-family:inherit;font-size:13.5px;color:#1E4C86;cursor:pointer}.hm-ft button:hover{background:#F3F6FB}'
+'.ft-em{background:#F4F7FB;border-radius:12px;padding:12px;font-size:16px;margin:8px 0 4px;word-break:break-all;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif}'
+'.hm-sub{color:var(--mut);font-size:13.5px;margin:0 0 8px}'
+'.hm-cl{display:flex;flex-direction:column;gap:10px;max-width:560px}.hm-cl .row{margin:0}'
+'.hm-cl .join{display:flex;gap:8px;margin-top:6px}.hm-cl .join input{flex:1}'
+'@media(max-width:760px){.hm-me .av{width:46px;height:46px;font-size:20px}.hm-me h2{font-size:20px}.hm-me>div:nth-child(2){flex:1;min-width:0}.hm-me .grow{display:none}.hm-me .out{order:2}.hm-st{order:3;width:100%}.hm-st div{flex:1;min-width:0}'
+'.hm-pk{grid-template-columns:1fr 1fr!important;gap:8px}.hm-pk button{padding:10px 11px;grid-template-columns:34px 1fr;column-gap:9px}.hm-pk i{width:34px;height:34px;font-size:17px}.hm-pk b{font-size:15px}.hm-pk small{font-size:11.5px}.hm-tp{grid-template-columns:repeat(3,1fr);gap:8px}.cls-empty{flex-direction:column;text-align:center;gap:14px}.ce-ic{width:90px;height:90px;font-size:44px}.ce-join{margin:0 auto}.ce-st{justify-content:center;gap:10px}.hm-pn{padding:18px 16px}.hm-nx{flex-wrap:wrap}.hm-nx .hm-go{width:100%}.hm-pn .lsn{grid-template-columns:repeat(5,1fr)}.cl-grid{grid-template-columns:1fr 1fr;gap:8px}.cl-w{font-size:16px}}';document.head.appendChild(st)})();
/* TOPICPY_V1814 Quinn：「主題生詞那邊，是否也可以變成拼音練習？」——詞都從華語八千詞挑，拼音照八千詞；圖片遊戲等圖片做好再開 */
var TOPICS=[['👨‍👩‍👧','家庭','爸爸 媽媽 哥哥 姊姊 弟弟 妹妹 爺爺 奶奶 寶寶 家人 叔叔 阿姨 兒子 女兒'],['🍜','食物','飯 麵 麵包 餃子 包子 蛋 蛋糕 漢堡 湯 冰淇淋 炒飯 牛肉麵 三明治 餅乾 粥'],['🍎','水果','蘋果 香蕉 西瓜 葡萄 橘子 芒果 梨 桃子 櫻桃 草莓 鳳梨 檸檬 奇異果'],
 ['🧋','飲料','水 茶 咖啡 牛奶 果汁 可樂 奶茶 汽水 豆漿'],['🐼','動物','狗 貓 魚 鳥 牛 馬 豬 羊 雞 兔子 老虎 熊貓 大象 長頸鹿 鴨子 青蛙 烏龜'],['🐲','12生肖','老鼠 牛 老虎 兔子 龍 蛇 馬 羊 猴子 雞 狗 豬'],/* TOPICS6_V1849 Quinn：「6個主題，我都要」——詞都從華語八千詞挑 */['🌦️','天氣和季節','晴天 下雨 下雪 颱風 太陽 雲 風 傘 春天 夏天 秋天 冬天'],['🔢','數字','零 一 二 三 四 五 六 七 八 九 十 百'],['⏰','時間','早上 中午 下午 晚上 昨天 今天 明天 現在 年 星期 小時 分鐘'],['🏫','地方','學校 醫院 餐廳 圖書館 銀行 郵局 公園 商店 飯店 車站 飛機場 超級市場 家 動物園 便利商店 夜市 電影院'],['🏃','動作','吃 看 聽 說 寫 喝 跑 睡覺 洗澡 唱歌 游泳 跳 走路 坐 哭 笑 買 拍球'],['😊','心情','高興 累 舒服 緊張 難過 生氣 擔心 無聊 害怕 驚訝'],['🎨','顏色','紅色 藍色 黃色 綠色 白色 黑色 灰色 橘色 紫色 粉紅色 咖啡色'],
 ['👂','身體','頭 眼睛 耳朵 鼻 嘴巴 臉 頭髮 手 腳 肚子 牙齒 脖子 肩膀 手指 腿'],['👕','衣服','衣服 褲子 裙子 鞋子 襪子 帽子 外套 毛衣 襯衫 眼鏡 圍巾 手套 短褲 雨衣'],['🎒','學校和文具','書 筆 鉛筆 尺 書包 本子 書桌 椅子 黑板 剪刀 電腦'],['🚌','交通','汽車 公共汽車 火車 捷運 飛機 船 腳踏車 摩托車 計程車']];
/* TPADD_V1930 Quinn：「家人、食物、顏色的補充生詞。請你幫我補上去」——不在華語八千詞的詞，拼音照教育部辭典 */
var TXPY={'阿姨':'āyí','女兒':"nǚ'ér",'炒飯':'chǎofàn','牛肉麵':'niúròumiàn','橘色':'júsè','紫色':'zǐsè','粉紅色':'fěnhóngsè','咖啡色':'kāfēisè','草莓':'cǎoméi','鳳梨':'fènglí','檸檬':'níngméng','奇異果':'qíyìguǒ','大象':'dàxiàng','長頸鹿':'chángjǐnglù','鴨子':'yāzi','家':'jiā','動物園':'dòngwùyuán','便利商店':'biànlìshāngdiàn','夜市':'yèshì','電影院':'diànyǐngyuàn','走路':'zǒulù','坐':'zuò','哭':'kū','笑':'xiào','買':'mǎi','拍球':'pāiqiú','脖子':'bózi','肩膀':'jiānbǎng','手指':'shǒuzhǐ','腿':'tuǐ','圍巾':'wéijīn','手套':'shǒutào','短褲':'duǎnkù','雨衣':'yǔyī'};/* TOPICADD_V1955 地方、動作補充 */
var TOPIC_CACHE={};
/* TOPICIMG_V1817 Quinn 給的主題圖片：topics/<前綴>_<順序>.webp，順序照 TOPICS 裡的詞 */
var TIMG={'家庭':'family','食物':'food','水果':'fruit','飲料':'drinks','動物':'animals','顏色':'colors','交通':'transport','學校和文具':'school','衣服':'clothes','身體':'body','數字':'numbers','天氣和季節':'weather','時間':'time','動作':'actions','地方':'places','心情':'feelings',
  '12生肖':['zodiac_01','animals_05','animals_11','animals_10','zodiac_05','zodiac_06','animals_06','animals_08','zodiac_09','animals_09','animals_01','animals_07']};/* ZODIAC_V1845 Quinn 給了老鼠、龍、蛇、猴子的圖，12 張都有了 */
var TLIST='__t';/* TWORDS_V1817 老師給這位學生的詞表（pstudents.words） */
function topicTitle(t){return t===TLIST?'老師給你的詞':'主題・'+t}
function teacherItems(){var raw=String((S.prof&&S.prof.words)||'');return raw.split(/\n/).map(function(l){l=l.trim().replace(/[=＝].*$/,'').trim();if(!l)return null;var it=makeItem(l);return it&&it.ok?it:null}).filter(Boolean)}
/* TWTONE_V1882 Quinn：「zao3 shang4」「wan3 shang4」——主題生詞照臺灣（教育部）念法：八千詞標輕聲、但教育部是本調的詞，改用本調（輕聲的念法還是算對） */
var TFULL={'早上':1,'晚上':1,'衣服':1,'舒服':1};
function tFull(it){return Object.assign({},it,{syls:it.syls.map(function(x){return x.alt!=null&&x.tone===5?{base:x.base,tone:x.alt,alt:5}:x})})}
function textMerge(name,base){var have={};base.forEach(function(x){have[x.h]=1});return base.concat(textItems(name).filter(function(x){return !have[x.h]}))}
/* TEXT_V1912 Quinn：「我還要繼續做主題生詞，或是擴充已有主題的生詞」——美娟老師在老師後台新增的主題和生詞（ttopicw），學生這邊自動加進主題 */
var TEXT={},TEXT_SIG='';
function textApply(docs){var sig=JSON.stringify(docs.map(function(d){return d.id+(d.at||'')}));if(sig===TEXT_SIG)return false;TEXT_SIG=sig;TEXT={};
  docs.filter(function(d){return d.kind==='topic'&&d.name}).sort(function(a,b){return (a.order||0)-(b.order||0)}).forEach(function(d){if(!TOPICS.some(function(x){return x[1]===d.name}))TOPICS.push([d.emoji||'📘',d.name,'']);});
  docs.filter(function(d){return d.kind==='word'&&d.topic&&d.h&&d.p}).sort(function(a,b){return (a.order||0)-(b.order||0)}).forEach(function(d){(TEXT[d.topic]=TEXT[d.topic]||[]).push(d);if(d.m){TEN_T[d.topic]=TEN_T[d.topic]||{};if(!TEN_T[d.topic][d.h])TEN_T[d.topic][d.h]=d.m}});
  for(var k in TOPIC_CACHE)delete TOPIC_CACHE[k];return true}
function textItems(name){return (TEXT[name]||[]).map(function(d){var it=makeItem(d.h+' '+d.p);if(!it)return null;it=Object.assign({},it);if(d.img)it.img=d.img;it.ext=1;return it}).filter(Boolean)}
setTimeout(function(){try{var c=JSON.parse(localStorage.getItem('qna_text')||'null');if(c&&c.length&&textApply(c)&&S.prof&&!S.run)home()}catch(e){}
  (function(){try{db.collection('ttopicw').get().then(function(sn){var docs=sn.docs.map(function(d){return Object.assign({id:d.id},d.data())});try{localStorage.setItem('qna_text',JSON.stringify(docs))}catch(e){}if(textApply(docs)&&S.prof&&!S.run)home()}).catch(function(){})}catch(e){}})()},0);
/* MIX_V1909 Quinn：「也沒有辦法做一個綜合練習，就什麼都有，不分主題了」 */var MIX='綜合（全部主題）';
function topicItems(name){if(name===TLIST)return teacherItems();if(name===MIX){if(TOPIC_CACHE[MIX])return TOPIC_CACHE[MIX];var seen={},all=[];TOPICS.forEach(function(t){topicItems(t[1]).forEach(function(it){if(!seen[it.h]){seen[it.h]=1;all.push(it)}})});return TOPIC_CACHE[MIX]=all}if(TOPIC_CACHE[name])return TOPIC_CACHE[name];var t=TOPICS.filter(function(x){return x[1]===name})[0];if(!t)return [];var map={};
  for(var j=0;j<LVS.length;j++)levelItems(j).forEach(function(it){if(!(it.h in map))map[it.h]=it});
  var pf=TIMG[name];return TOPIC_CACHE[name]=textMerge(name,t[2].split(' ').map(function(h,i){var it=map[h]||(TXPY[h]&&makeItem(h+' '+TXPY[h]));if(!it)return null;if(TFULL[h])it=tFull(it);if(Array.isArray(pf))return pf[i]?Object.assign({},it,{img:'topics/'+pf[i]+'.webp'}):it;return pf?Object.assign({},it,{img:'topics/'+pf+'_'+String(i+1).padStart(2,'0')+'.webp'}):it}).filter(Boolean))}
/* SHOW_V1815 老師可以設定學生首頁出現哪幾塊（pstudents.show），沒設定就全部 */
/* KIDHOME_V1925 Quinn 選「小朋友版首頁、老師指定本週主題、點名字進來」——國小班（tclasses.kidmode，臺北美國學校預設打開）：首頁只留主題圖卡，老師指定本週主題就直接打開那個主題 */
(function(){var st=document.createElement('style');st.textContent='.tq-wk{flex:none;background:#fff;border-radius:999px;padding:7px 14px;font-size:14px;font-weight:700;color:#C0601F}';document.head.appendChild(st)})();
function kidCls(){var cs=(S.prof&&S.prof.classes||[]).slice();if(S.guest){var g=gGet('qna_gcls');if(g&&cs.indexOf(g)<0)cs.push(g)}for(var i=0;i<cs.length;i++){var x=S.cls&&S.cls[cs[i]];if(x&&!x.gone&&(x.kidmode===true||(cs[i]==='TELRUG'&&x.kidmode!==false)))return x}return null}
/* KIDUI_V1938 Quinn：「國小班……字體大一點，按鈕跟成人的不一樣……他們通常會使用 IPAD」「可以。我想要這樣」——國小生模式的班級：大圖卡、大按鈕；主題頁只留「今天的遊戲」和詞卡；頂端只留回主題和名字 */
var KID_M={choose:['🔤','選拼音'],tone:['🎵','聲調'],type:['⌨️','打拼音'],listen:['🎧','聽一聽'],pic:['🖼️','看圖選詞'],flip:['🃏','圖片翻牌']};
/* ENEX_V1941 Quinn：「類似這種問題說明，最好是有英文解釋附上」——題目說明和聲調名稱下面加英文（介面是英文時不重複） */
(function(){var st=document.createElement('style');st.textContent='.en-ex{display:block;font-size:13.5px;color:#6B7A90;font-style:normal;font-family:"Times New Roman",Tinos,serif;margin-top:2px;line-height:1.3}.tn-o .en-ex{font-size:11.5px;margin-top:1px}body.lg-en .en-ex{display:none}';document.head.appendChild(st)})();
/* KIDTASK_V1944 Quinn：「國小班有作業的時候，首頁只顯示『今天的任務』，一步一步做，等作業做完或沒有作業時才出現主題」——可以 */
var KTASK_IC={kfish:'🎣',kbub:'🫧',kfeed:'🐰',kfrog:'🐸',kflip:'🃏',wmole:'🐹',mole:'🔨',flip:'🃏',quiz:'⚡',pic:'🖼️',bingo:'🎯',fw:'🎲',kq:'❓',kblk:'🧱',ktrain:'🚂',listen:'🎧',fill:'✏️',order:'🔀'};
function kidCode(){var x=kidCls();if(!x||!S.cls)return '';for(var c in S.cls)if(S.cls[c]===x)return c;return ''}
function hmKidTask(){var x=kidCls(),c=kidCode();if(!x||!c)return '';var TD=(x.todo||[]).slice().reverse();if(!TD.length)return '';var tn=Math.max(x.tn||0,TD.length),dn=tn-TD.length,t=TD[0];
  var path='<div class="ks-path">'+Array.from({length:tn}).map(function(_,k){return (k?'<span class="ks-ln'+(k<=dn?' on':'')+'"></span>':'')+'<span class="ks-dot'+(k<dn?' done':k===dn?' now':'')+'">'+(k<dn?'✓':k+1)+'</span>'}).join('')+'</div>';
  var ttl=String(t.title||'作業');
  return '<div class="kd-h"><h3>📝 今天的任務</h3></div>'+path+'<div class="ks-card"><b class="ks-n">第 '+(dn+1)+' 步</b><i>'+(KTASK_IC[t.game]||(t.kind==='hanzi'?'✍️':'📝'))+'</i><h3>'+esc(ttl)+'</h3>'
   +(S.preview&&hwUrl(c,t).indexOf('cgame.html')!==0?'<button type="button" class="ks-go" data-pvtask>開始 ▶</button>':'<a class="ks-go" href="'+hwUrl(c,t)+(S.preview?'&pv=1':'')+'" style="text-decoration:none">開始 ▶</a>')+'</div>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pvtask]');if(b)toast('這種作業預覽時不能開始。請用手機掃 QR Code 試玩。')});
function hmKid(zy){var KT=hmKidTask();if(KT)return KT;var KP=kidPlan(),TL=KP&&KP.tps.length?TOPICS.filter(function(x){return KP.tps.indexOf(x[1])>=0}):TOPICS,WT=weekTopic();
  if(WT&&!S.topic&&!S.wtSeen){S.topic=WT;S.wtSeen=1}try{if(!S.topic){var kr=sessionStorage.getItem('qna_kret');if(kr){S.topic=kr;sessionStorage.removeItem('qna_kret')}}}catch(e){}
  var t=S.topic&&TOPICS.filter(function(x){return x[1]===S.topic})[0];
  if(!t)return '<div class="kd-h"><h3>'+(TL!==TOPICS?'📌 今天的主題':'選一個主題')+'</h3><button type="button" class="kd-stk" data-stkbook>★ '+(TOPICS.filter(function(x){return stickers()[x[1]]}).length+kidStk().length)+'</button></div><div class="kd-tp">'
    +TL.map(function(x,k){var a=topicItems(x[1]),f=topicPic(x[1])&&a[0];return '<button type="button" data-tp="'+x[1]+'" style="--tb:'+TQ_BG[k%TQ_BG.length]+'">'+(stickers()[x[1]]?'<span class="stk">★</span>':'')+(f?'<img src="'+f.img+'" alt="">':'<i>'+x[0]+'</i>')+'<b>'+x[1]+'</b></button>'}).join('')+'</div>';
  var its=topicItems(t[1]);preVoices(its);var pic=topicPic(t[1]);
  var M=['choose','tone','type','listen'].concat(pic?['pic','flip']:[]).filter(gameOk);
  var G=KG.filter(function(x){return gameOk(x[0])&&(x[0]!=='kflip'||pic)&&(x[0]!=='kfeed'||(pic&&['食物','水果','飲料'].indexOf(t[1])>=0))});
  /* KIDDEF_V1940 Quinn：「切換時，畫面很奇怪」——老師沒勾遊戲時，國小班只走 4 個步驟，不會一長串 */
  if(!KP||!KP.gs){var DEF=pic?['pic','kflip','kfish','kbub']:['choose','kfish','kbub','mole'];M=M.filter(function(m){return DEF.indexOf(m)>=0});G=G.filter(function(x){return DEF.indexOf(x[0])>=0})}
  /* KIDSTEP_V1939 Quinn：「希望是讓他們一步一步地來，不要太多選擇給他們去選」——主題頁變成一步一步：先聽詞，再照順序玩老師勾的遊戲，畫面上只有一個大按鈕 */
  var ST=[{ic:'👂',lb:'聽一聽'}].concat(M.map(function(m){return {ic:KID_M[m][0],lb:m==='choose'&&zy?'選注音':m==='type'&&zy?'打注音':KID_M[m][1],at:m==='flip'?'id="tp-flip"':'data-tmode="'+m+'"'}}),G.map(function(x){return {ic:x[1],lb:x[2],at:'data-kg="'+x[0]+'"'}}));
  var cur=kStep(t[1]);if(cur>ST.length)cur=ST.length;
  var path='<div class="ks-path">'+ST.map(function(x,k){return (k?'<span class="ks-ln'+(k<=cur?' on':'')+'"></span>':'')+'<span class="ks-dot'+(k<cur?' done':k===cur?' now':'')+'">'+(k<cur?'✓':x.ic)+'</span>'}).join('')+'</div>';
  var top='<div class="kd-top">'+(WT&&TL.length===1?'':'<button type="button" class="kd-back" id="tp-back">← 回主題</button>')+'<h2>'+t[1]+'</h2></div>'+path;
  if(cur>=ST.length){setTimeout(function(){kidWin(t[1])},350);return top+'<div class="ks-card ks-end"><i>🎉</i><b>全部完成了！</b><button type="button" class="ks-go" data-kreset="'+esc(t[1])+'">再玩一次 ↻</button></div>';}
  var x=ST[cur];
  if(cur===0)return top+'<div class="ks-card"><b class="ks-n">第 1 步</b><h3>👂 聽一聽</h3><p class="ks-tip">點圖片，聽聽看怎麼說</p></div>'
   +'<div class="kd-ws">'+its.map(function(it,k){return '<div class="tq-w'+(it.img?'':' noimg')+'" data-say="'+esc(it.h)+'" style="--wb:'+TQ_BG[k%TQ_BG.length]+'">'+(it.img?'<img src="'+it.img+'" alt="" loading="lazy">':'')+pyzy(it)+'</div>'}).join('')+'</div>'
   +'<div class="ks-next"><button type="button" class="ks-go" data-kset="1" data-ktp="'+esc(t[1])+'">'+(ST.length>1?'下一步 →':'完成 ✓')+'</button></div>';
  return top+'<div class="ks-card"><b class="ks-n">第 '+(cur+1)+' 步</b><i>'+x.ic+'</i><h3>'+x.lb+'</h3><button type="button" class="ks-go" '+x.at+' data-kset="'+(cur+1)+'" data-ktp="'+esc(t[1])+'">開始 ▶</button></div>'}
/* KIDWIN_V1945 Quinn：「出現一張『今天的貼紙』全螢幕動畫，讓他們有完成感」——一個主題的步驟全部做完，跳出全螢幕貼紙（同一個主題一天一次），也收進貼紙本 */
async function kidWin(tp){var day=new Date().toISOString().slice(0,10),key='qna_kwin_'+tp+'_'+day;try{if(localStorage.getItem(key))return;localStorage.setItem(key,'1')}catch(e){}
  if(document.getElementById('kwin'))return;var it=topicItems(tp).filter(function(x){return x.img});var im=it.length?it[Math.floor(Math.random()*it.length)].img:'';var T=TOPICS.filter(function(x){return x[1]===tp})[0];
  var cf='';for(var i=0;i<36;i++){cf+='<i style="left:'+(Math.random()*100)+'%;animation-delay:'+(Math.random()*1.6).toFixed(2)+'s;animation-duration:'+(2.4+Math.random()*1.8).toFixed(2)+'s;background:'+['#F2B33D','#E8833A','#4FA872','#3D6FB0','#E06D9C','#8370CF'][i%6]+';transform:rotate('+(Math.random()*360|0)+'deg)"></i>'}
  var w=document.createElement('div');w.id='kwin';w.innerHTML='<div class="kw-cf">'+cf+'</div><div class="kw-b"><div class="kw-t">🎉 太棒了！</div><div class="kw-st">'+(im?'<img src="'+im+'" alt="">':'<span>'+(T?T[0]:'⭐')+'</span>')+'<em>★</em></div><div class="kw-s">你拿到「<b>'+esc(tp)+'</b>」的貼紙</div><div class="kw-en">You got a sticker!</div><button type="button" class="ks-go" id="kw-ok">好！</button></div>';
  document.body.appendChild(w);try{speak('太棒了')}catch(e){}
  $('kw-ok').onclick=function(){w.classList.add('out');setTimeout(function(){w.remove();try{badgeCheck()}catch(e){}},300)};
  if(!stickers()[tp]){try{var FP2=firebase.firestore.FieldPath;await pref().update(new FP2('stickers',tp),new Date().toISOString())}catch(e){}S.prof.stickers=Object.assign({},S.prof.stickers||{});S.prof.stickers[tp]=new Date().toISOString();try{if(S.guest)gPersist(S.prof)}catch(e){}}}
(function(){var st=document.createElement('style');st.textContent='#kwin{position:fixed;inset:0;z-index:9999;background:radial-gradient(circle at 50% 40%,rgba(255,244,221,.97),rgba(253,227,232,.97));display:flex;align-items:center;justify-content:center;animation:kwFade .3s ease-out}#kwin.out{opacity:0;transition:opacity .3s}'
 +'.kw-cf{position:absolute;inset:0;overflow:hidden;pointer-events:none}.kw-cf i{position:absolute;top:-20px;width:14px;height:22px;border-radius:3px;animation:kwFall linear infinite}'
 +'.kw-b{position:relative;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;padding:20px}.kw-t{font-size:clamp(40px,7vw,64px);font-weight:700;color:#C0601F;animation:kwPop .6s cubic-bezier(.2,1.6,.4,1) both}'
 +'.kw-st{position:relative;width:min(56vw,300px);height:min(56vw,300px);border-radius:50%;background:#fff;border:10px solid #F2B33D;box-shadow:0 14px 40px rgba(192,96,31,.3),0 0 0 8px #fff;display:grid;place-items:center;animation:kwSpin 1s cubic-bezier(.2,1.4,.4,1) .15s both}.kw-st img{width:72%;height:72%;object-fit:contain}.kw-st span{font-size:min(30vw,150px)}.kw-st em{position:absolute;top:-8px;right:-8px;width:72px;height:72px;border-radius:50%;background:#F2B33D;color:#fff;font-style:normal;font-size:44px;display:grid;place-items:center;box-shadow:0 4px 0 #C98A1A;animation:kwPop .5s cubic-bezier(.2,1.8,.4,1) .9s both}'
 +'.kw-s{font-size:clamp(24px,4vw,34px);color:#3A2A1A}.kw-s b{color:#C0601F}.kw-en{font-size:20px;color:#8A6A4A;font-family:"Times New Roman",Tinos,serif;margin-top:-8px}#kwin .ks-go{animation:kwPop .5s ease-out 1.2s both}'
 +'@keyframes kwFade{from{opacity:0}}@keyframes kwPop{from{transform:scale(0);opacity:0}}@keyframes kwSpin{from{transform:scale(0) rotate(-200deg);opacity:0}}@keyframes kwFall{to{top:110%;transform:rotate(720deg)}}';document.head.appendChild(st)})();
function kStep(tp){try{return +(localStorage.getItem('qna_kstep_'+tp)||0)||0}catch(e){return 0}}
function kStepSet(tp,n){try{localStorage.setItem('qna_kstep_'+tp,String(n))}catch(e){}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-kset],[data-kreset]');if(!b)return;
  if(b.hasAttribute('data-kreset')){kStepSet(b.getAttribute('data-kreset'),0);home();return}
  kStepSet(b.getAttribute('data-ktp'),+b.getAttribute('data-kset'));setTimeout(function(){try{window.scrollTo(0,0)}catch(e){}},30);if(!b.hasAttribute('data-tmode')&&!b.hasAttribute('data-kg')&&b.id!=='tp-flip'){home();try{window.scrollTo(0,0)}catch(e){}}},true);
(function(){var st=document.createElement('style');st.textContent='.ks-path{display:flex;align-items:center;justify-content:center;margin:4px 0 18px;flex-wrap:nowrap;padding:8px 4px}.ks-dot{width:54px;height:54px;border-radius:50%;background:#EEF2F8;display:grid;place-items:center;font-size:26px;flex:none;opacity:.55}.ks-dot.done{background:#2E8B57;color:#fff;opacity:1;font-weight:700}.ks-dot.now{background:#FFE7B8;opacity:1;box-shadow:0 0 0 5px #F2B33D;transform:scale(1.12)}.ks-ln{width:28px;height:6px;border-radius:3px;background:#E4EAF3}.ks-ln.on{background:#2E8B57}'
 +'.ks-card{background:linear-gradient(135deg,#FFF4DD,#FDE3E8);border-radius:30px;padding:26px 20px 30px;display:flex;flex-direction:column;align-items:center;gap:10px;margin-bottom:18px;text-align:center}.ks-card i{font-style:normal;font-size:110px;line-height:1.1}.ks-card h3{margin:0;font-size:40px}.ks-n{background:#fff;color:#C0601F;border-radius:999px;padding:6px 18px;font-size:22px}.ks-tip{margin:0;font-size:22px;color:#6B5A4A}'
 +'.ks-go{border:0;background:#E8833A;color:#fff;border-radius:999px;padding:18px 54px;font:inherit;font-size:32px;font-weight:700;cursor:pointer;box-shadow:0 6px 0 #C0601F;margin-top:8px;-webkit-tap-highlight-color:transparent}.ks-go:active{transform:translateY(4px);box-shadow:0 2px 0 #C0601F}.ks-next{display:flex;justify-content:center;margin:22px 0 6px}.ks-end b{font-size:40px}'
 +'body.kid .card.narrow{max-width:860px}body.kid .en-ex{font-size:20px!important}body.kid .qt small,body.kid .dots{display:none!important}body.kid .qt b{font-size:28px}body.kid .qn{font-size:20px}body.kid .qx{width:56px;height:56px;font-size:24px}body.kid .prog{height:12px}'
 +'body.kid p.sub{font-size:28px!important;margin:6px 0!important}body.kid .hz{font-size:96px!important}body.kid .qimg img,body.kid .qpic img{width:220px!important;height:220px!important}'
 +'body.kid .opts button{min-height:84px;font-size:32px;border-radius:20px;border-width:2px}body.kid .pk-o b{font-size:36px!important}body.kid .pk-o small{font-size:22px!important}body.kid .tn-o b{font-size:34px!important}body.kid .tn-o small{font-size:18px}body.kid .tn-o svg{width:56px;height:32px}'
 +'body.kid .nav button{min-height:68px;font-size:26px!important;border-radius:999px!important}body.kid .msg{font-size:26px}body.kid .tin,body.kid input.t{font-size:30px;min-height:64px}'
 +'@media(max-width:600px){body.kid .hz{font-size:72px!important}body.kid .opts button{font-size:26px;min-height:70px}}'
 +'@media(max-width:600px){.ks-dot{width:42px;height:42px;font-size:20px}.ks-ln{width:14px}.ks-card i{font-size:80px}.ks-card h3{font-size:30px}.ks-go{font-size:26px;padding:14px 40px}}';document.head.appendChild(st)})();
(function(){var st=document.createElement('style');st.textContent=
 'body.kid .lg-sw,body.kid .home2:not(#out),body.kid .hm-ft,body.kid .ver,body.kid .hm-pk{display:none!important}body.kid #out span{display:none}'
+'body.kid .hm-pn{height:auto!important;overflow:visible!important;padding:22px!important;border-radius:28px}'
+'.kd-h{display:flex;align-items:center;gap:12px;margin:6px 4px 14px}.kd-h h3{margin:0;font-size:30px;line-height:1.3}.kd-stk{margin-left:auto;border:0;background:#FFF3C4;color:#B7791F;border-radius:999px;padding:10px 20px;font:inherit;font-size:22px;font-weight:700;cursor:pointer}'
+'.kd-tp{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.kd-tp button{position:relative;border:0;border-radius:28px;background:var(--tb,#FFF4DD);padding:18px 10px 16px;display:flex;flex-direction:column;align-items:center;gap:8px;cursor:pointer;font-family:inherit;color:var(--ink);min-height:200px;box-shadow:0 4px 0 rgba(0,0,0,.06);-webkit-tap-highlight-color:transparent}.kd-tp button:active{transform:scale(.97)}'
+'.kd-tp img{width:130px;height:130px;object-fit:contain;mix-blend-mode:multiply}.kd-tp i{font-style:normal;font-size:84px;line-height:130px}.kd-tp b{font-size:30px}.kd-tp .stk{position:absolute;top:10px;right:14px;color:#F2B33D;font-size:28px}'
+'.kd-top{display:flex;align-items:center;gap:16px;margin-bottom:12px}.kd-top h2{margin:0;font-size:40px}.kd-back{border:0;background:#1E4C86;color:#fff;border-radius:999px;padding:14px 26px;font:inherit;font-size:24px;font-weight:700;cursor:pointer;min-height:60px}'
+'.kd-gs{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:26px}.kd-g{border:0;border-radius:26px;background:var(--kc);min-height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;cursor:pointer;font-family:inherit;color:var(--ink);box-shadow:0 4px 0 rgba(0,0,0,.07);-webkit-tap-highlight-color:transparent}.kd-g:active{transform:scale(.96)}.kd-g i{font-style:normal;font-size:56px;line-height:1}.kd-g b{font-size:24px;white-space:nowrap}'
+'.kd-ws{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.kd-ws .tq-w{border-radius:22px;padding:14px 8px;min-height:190px}.kd-ws .tq-w img{width:110px;height:110px}.kd-ws .tq-w b,.kd-ws .zs-tp{font-size:30px!important}.kd-ws .pz-py{font-size:20px!important}'
+'@media(max-width:900px){.kd-gs{grid-template-columns:repeat(3,1fr)}.kd-ws{grid-template-columns:repeat(3,1fr)}}'
+'@media(max-width:600px){.kd-tp,.kd-gs,.kd-ws{grid-template-columns:repeat(2,1fr);gap:12px}.kd-h h3{font-size:24px}.kd-tp b,.kd-g b{font-size:22px}.kd-g{min-height:120px}.kd-g i{font-size:44px}.kd-top h2{font-size:30px}.kd-back{font-size:20px;padding:10px 18px;min-height:50px}}'
+'@media(min-width:1100px){.kd-tp{grid-template-columns:repeat(4,1fr)}}'+'body.kid .hw-box{padding:20px 22px;border-radius:26px}body.kid .hw-h b{font-size:26px}body.kid .hw-r{padding:14px 6px}body.kid .hw-r i{width:56px;height:56px;font-size:26px;border-radius:16px}body.kid .hw-r b{font-size:24px}body.kid .hw-r em{font-size:20px;padding:12px 24px}';document.head.appendChild(st)})();
/* TODAYPLAN_V1935 Quinn：「老師可以選擇今天要教他們哪些主題……然後提供對應的遊戲」——tclasses.today_topics（今天的主題，可以選幾個）、today_games（要出現的練習和遊戲，空的＝全部） */
(function(){var st=document.createElement('style');st.textContent='@media(max-width:560px){.tq-top{flex-wrap:wrap}.tq-top .tq-back,.tq-top .tq-wk{flex-basis:100%;align-self:flex-start;width:max-content;max-width:100%}.tq-top .tq-tt{flex:1;min-width:0}}';document.head.appendChild(st)})();
function kidPlan(){var x=kidCls();if(!x)return null;var tps=Array.isArray(x.today_topics)?x.today_topics.slice():(x.week_topic?[x.week_topic]:[]);tps=tps.filter(function(w){return TOPICS.some(function(t){return t[1]===w})});return {tps:tps,gs:Array.isArray(x.today_games)&&x.today_games.length?x.today_games:null}}
function weekTopic(){var p=kidPlan();return p&&p.tps.length===1?p.tps[0]:''}
function gameOk(g){var p=kidPlan();return !p||!p.gs||p.gs.indexOf(g)>=0}
function hmShow(){var a=hmShow2();if(kidCls())return ['topic'];return a}
function hmShow0(){var a=['course','topic','self','class','pyref'],sh=S.prof&&S.prof.show;if(Array.isArray(sh)&&sh.length)return a.filter(function(k){return sh.indexOf(k)>=0});
  /* LSHOW_V1827 加入的班級裡，老師有設定「學生首頁顯示」的，照老師的設定（幾個班就合起來），老師的班級一定顯示 */
  var u=null;(S.prof.classes||[]).forEach(function(c){var x=S.cls&&S.cls[c];if(x&&!x.gone&&Array.isArray(x.learn_show)){u=u||{class:1};x.learn_show.forEach(function(k){u[k]=1})}});
  return u?a.filter(function(k){return u[k]}):['topic','self','class']}/* NOCOURSE_V1848 Quinn：「免費課程我感覺沒必要開給學生」——預設不顯示免費課程；老師在「學生首頁顯示」或學生設定裡打開才看得到 *//* PYREF_V1817 拼音表只給老師打開的學生 */
/* PYRONE_V1858 老師在班級名單幫某位學生打開／關掉拼音表（pstudents.pyref：true 打開、false 關掉、沒設就照班級） */
function hmShow2(){var a=hmShow0().filter(function(k){return k!=='class'})/* CLS2PROF_V1864 Quinn：「老師的班級建議放在學生資料那邊」 */,v=S.prof&&S.prof.pyref;if(v===true&&a.indexOf('pyref')<0)a=a.concat(['pyref']);if(v===false)a=a.filter(function(k){return k!=='pyref'});return a}
function hmTab(){var ok=hmShow(),t=S.tab;if(!t){try{t=localStorage.getItem('qna_learn_tab')||''}catch(e){}}if(ok.indexOf(t)<0)t=((S.prof.classes||[]).length&&ok.indexOf('class')>=0)?'class':ok.indexOf('course')>=0?'course':ok[0];return t}
/* COURSEUI_V1812 Quinn：「這裡太醜了」——課程改成卡片（看得到這課有哪些詞、做過幾分），鎖住的等級收成一行 */
/* COURSEUI_V1824 Quinn：「這裡的設計很醜」——等級改成分頁、下一課卡片列出 10 個詞、課程改成小方塊（做完綠色、下一課藍色），點方塊下面會顯示那一課的詞 */
function hmCourse(){var mo=maxOpen(),j=S.clv||0,n=lsnCount(j),nx=lsnNext(j),dn=0,r=S.prof.req;for(var k=0;k<n;k++)if(lsnDone(j,k))dn++;
  var sel=S.csel!=null&&S.cselLv===j?S.csel:nx;var ws=lsnWords(j,sel);preVoices(ws);var sd=lsnDone(j,sel);
  var h='<div class="hm-ph"><h3>免費課程</h3><small>華語八千詞・每課 10 個詞・看詞 → 翻牌 → 快問快答 → 打地鼠</small></div>'
   +'<div class="co-lv">'+LVS.map(function(x,i){return i<=mo?'<button type="button" class="lv clv'+(i===j?' on':'')+'" data-j="'+i+'">'+x+'</button>':''}).join('')+(mo<LVS.length-1&&!(r&&r.status==='pending')?'<button type="button" class="cl-lk" id="cl-ask">🔒 '+LVS[mo+1]+(mo+2<LVS.length?'以上':'')+'要老師開通 · 申請</button>':'')+'</div>'
   +(r&&r.status==='pending'?'<p class="co-req">🔒 已申請「'+esc(r.lv_name||'')+'」，等老師開通</p>':'');
  if(!n)return h+'<p class="sub">這個等級讀不到詞</p>';
  h+='<div class="co-top"><div class="co-prog"><div class="co-ring" style="--p:'+Math.round(dn/n*100)+'"><b>'+dn+'</b><span>/ '+n+'</span></div><div><b>'+LVS[j]+'</b><small>做完 '+dn+' 課，還有 '+(n-dn)+' 課</small></div></div>'
   +'<div class="co-map">'+Array.apply(null,Array(n)).map(function(_,k){var d=lsnDone(j,k);return '<button type="button" data-ck="'+k+'" class="'+(d?'dn':'')+(k===nx?' nx':'')+(k===sel?' sel':'')+'" title="第 '+(k+1)+' 課">'+(d?'✓':k+1)+'</button>'}).join('')+'</div></div>'
   +'<div class="co-card"><div class="co-ch"><span class="co-no">第 <b>'+(sel+1)+'</b> 課</span>'+(sd?'<span class="co-tag ok">✓ 做過了・答對 '+(sd.ok!=null?sd.ok:'')+'/'+(sd.n||10)+'</span>':sel===nx?'<span class="co-tag">下一課</span>':'')+'<span class="co-hint">🔈 按詞卡可以聽</span></div>'
   +'<div class="co-ws zhk">'+ws.map(function(w){return '<span data-say="'+esc(w.h)+'"><b>'+esc(w.h)+'</b><i>'+esc(sylAnswer(w))+'</i></span>'}).join('')+'</div>'
   +'<button type="button" class="hm-go co-go" id="cgo">'+(sd?'再學一次 →':'開始這一課 →')+'</button></div>';
  return h}
/* SFPICK_V1910 Quinn：「現在這樣太醜了」——主題下拉選單換成一個按鈕，按了跳出圖卡選主題 */
(function(){var st=document.createElement('style');st.textContent='.sf-xback{margin-left:auto;border:1px solid var(--line);background:#fff;border-radius:999px;padding:6px 14px;font:inherit;font-size:13.5px;color:var(--p);cursor:pointer}.sf-cards{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:12px}.sf-c{border:0;border-radius:20px;background:var(--c1);padding:20px 12px 16px;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;font-family:inherit;color:var(--ink);transition:transform .15s,box-shadow .15s;min-width:0}.sf-c:hover{transform:translateY(-3px);box-shadow:0 10px 22px rgba(30,60,110,.12)}.sf-c i{font-style:normal;width:60px;height:60px;border-radius:18px;background:#fff;color:var(--c2);display:grid;place-items:center;font-size:28px;font-weight:700;box-shadow:0 3px 8px rgba(0,0,0,.06);margin-bottom:4px}.sf-c b{font-size:18px}.sf-c small{font-size:13px;color:#5F6F86}.sf-c em{font-style:normal;margin-top:6px;font-size:13px;font-weight:700;color:var(--c2);background:#fff;border-radius:999px;padding:4px 14px}@media(max-width:560px){.sf-cards{gap:8px}.sf-c{padding:14px 4px 12px;border-radius:16px}.sf-c i{width:46px;height:46px;font-size:22px;border-radius:14px}.sf-c b{font-size:15px}.sf-c small{display:none}.sf-c em{font-size:12px;padding:3px 10px}}';document.head.appendChild(st)})();
function sfOpts(tw){var o=[];if(tw.length)o.push(['t','📝','老師給你的詞',tw.length]);o.push(['tp:'+MIX,'🔀','綜合',topicItems(MIX).length]);TOPICS.forEach(function(x){o.push(['tp:'+x[1],x[0],x[1],topicItems(x[1]).length])});return o}
function sfPick(tw,T,TP){var cur=T?'t':'tp:'+TP,c=sfOpts(tw).filter(function(o){return o[0]===cur})[0]||sfOpts(tw)[0];
  return '<button type="button" class="sf-pick" data-sfpick><span class="sf-pi">'+c[1]+'</span><span class="sf-pt"><small>主題</small><b>'+esc(c[2])+'</b></span><em>'+c[3]+' 個詞</em><span class="sf-pc">換主題 ▾</span></button>'}
function sfOpen(){var tw=teacherItems(),cur=S.src;var m=document.createElement('div');m.className='sfm';
  m.innerHTML='<div class="sfm-box"><div class="sfm-hd"><b>選一個主題</b><button type="button" class="sfm-x" aria-label="close">✕</button></div><div class="sfm-g">'+sfOpts(tw).map(function(o){return '<button type="button" data-sfv="'+esc(o[0])+'" class="'+(o[0]===cur?'on':'')+'"><i>'+o[1]+'</i><b>'+esc(o[2])+'</b><small>'+o[3]+' 個詞</small></button>'}).join('')+'</div></div>';
  document.body.appendChild(m);var close=function(){m.remove()};m.onclick=function(e){if(e.target===m)close()};m.querySelector('.sfm-x').onclick=close;
  m.querySelectorAll('[data-sfv]').forEach(function(b){b.onclick=function(){S.src=b.dataset.sfv;close();home()}})}
(function(){var st=document.createElement('style');st.textContent='.sf-pick{width:100%;display:flex;align-items:center;gap:12px;background:#F7FAFE;border:1px solid var(--line);border-radius:16px;padding:10px 14px;cursor:pointer;font-family:inherit;text-align:left;color:var(--ink)}.sf-pick:hover{border-color:var(--p)}.sf-pi{width:44px;height:44px;border-radius:12px;background:#fff;display:grid;place-items:center;font-size:24px;flex:none}.sf-pt{display:flex;flex-direction:column;min-width:0}.sf-pt small{font-size:12px;color:var(--mut)}.sf-pt b{font-size:18px}.sf-pick em{font-style:normal;font-size:13px;color:var(--mut);margin-left:4px}.sf-pc{margin-left:auto;font-size:14px;color:var(--p);font-weight:700;white-space:nowrap}'
 +'.sfm{position:fixed;inset:0;background:rgba(22,32,46,.45);display:grid;place-items:center;z-index:200;padding:16px}.sfm-box{background:#fff;border-radius:22px;width:min(720px,100%);max-height:calc(100dvh - 32px);overflow:auto;padding:18px 18px 20px;box-shadow:0 20px 60px rgba(0,0,0,.25)}.sfm-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}.sfm-hd b{font-size:18px}.sfm-x{border:0;background:#EEF2F8;border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:15px}'
 +'.sfm-g{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.sfm-g button{border:1px solid var(--line);background:#fff;border-radius:16px;padding:12px 6px;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;font-family:inherit;color:var(--ink)}.sfm-g button:hover{border-color:var(--p)}.sfm-g button.on{background:var(--p);color:#fff;border-color:var(--p)}.sfm-g button.on small{color:#DCE6F5}.sfm-g i{font-style:normal;font-size:28px}.sfm-g b{font-size:15px}.sfm-g small{font-size:12px;color:var(--mut)}@media(max-width:560px){.sfm-g{grid-template-columns:repeat(3,1fr);gap:8px}.sfm-g i{font-size:24px}.sfm-g b{font-size:14px}}';document.head.appendChild(st)})();
function hmSelf(zy,mo,r,wl){var tw=teacherItems();if(S.src==null)S.src=tw.length?'t':'';if(S.src==='t'&&!tw.length)S.src='';if(!(S.src==='t'||(S.src&&S.src.indexOf('tp:')===0)))S.src='tp:'+TOPICS[0][1];var T=S.src==='t',TP=S.src&&S.src.indexOf('tp:')===0?S.src.slice(3):'';/* SELFTOPIC_V1832 Quinn：「主題生詞可以放到自己練習這邊一起嗎」 */
  /* SELFUI_V1840 Quinn：自己練習換成跟主題頁一樣的圖卡風，一頁看完 */
  var M=[['choose',zy?'ㄅ':'ā',zy?'選注音':'選拼音','看字選讀音'],['tone','ˇ','聲調練習','選出聲調'],['type','⌨',zy?'打注音':'打拼音','自己打出來'],['listen','🎧','聽力練習','聽聲音選詞']];/*SFEXAM_V1922 Quinn：「我覺得考試可以放外面這邊欸」——班級有打開拼音表，自己練習就多一張「模擬考」，直接在這裡考*/if(hmShow().indexOf('pyref')>=0)M.push(['exam','📝','模擬考','30 題・15 分鐘']);if(S.sfx)return '<div class="hm-ph"><h3>📝 拼音模擬考</h3><small>規則 20 題＋拼音注音 10 題</small><button type="button" class="sf-xback" data-sfxback>← 回自己練習</button></div>'+prqHtml('exam');/*NOLISTEN_V1911*/if((S.prof.classes||[]).concat(S.guest?[gGet('qna_gcls')||'']:[]).some(function(c){var x=S.cls&&S.cls[c];return (x&&!x.gone&&Array.isArray(x.learn_show)&&x.learn_show.indexOf('nolisten')>=0)||(String(c).toUpperCase()==='CUZ2WL'&&!(x&&Array.isArray(x.learn_show)&&x.learn_show.indexOf('listen_on')>=0))}))M=M.filter(function(m){return m[0]!=='listen'});
  return '<div class="hm-ph"><h3>自己練習</h3><small>'+(TP?'選一個主題，每次 10 題':'老師幫你挑的詞・每次 10 題')+'</small></div>'
   /* SFSEL_V1862 Quinn：「要一直滾動下去，我不喜歡」——等級和主題改成兩個下拉選單，放同一排 */
   /* SFTOPIC_V1863 Quinn：「等級不要出現給學生，只保留主題生詞」——自己練習只選主題（有老師的詞表也放在這裡） */
   +sfPick(tw,T,TP)
   /* NOSFPICS_V1861 Quinn：「這裡不需要出現圖片，練習時出現就好」 */+(T?'<div class="sf-tw">'+tw.slice(0,30).map(function(it){return '<span data-say="'+esc(it.h)+'"><b>'+esc(it.h)+'</b><i class="zhk">'+esc(sylAnswer(it))+'</i></span>'}).join('')+(tw.length>30?'<span><b>…</b><i>還有 '+(tw.length-30)+' 個</i></span>':'')+'</div>':'')
   +(r&&r.status==='pending'?'<div class="reqst">已送出「'+esc(r.lv_name||'')+'」的開通申請，美娟老師看過後會幫你打開。</div>':'')
   /* SFCARD_V1915 Quinn：「重新設計這邊」——練習方式改成一樣寬的大卡片，有幾種就分幾欄，不留空位 */
   +'<div class="tq-lab"><b>選一種練習</b><small>每次 10 題</small></div><div class="sf-cards" style="--n:'+M.length+'">'
   +M.map(function(m){var c=TQ_M[m[0]];return '<button type="button" class="gm sf-c" data-mode="'+m[0]+'" style="--c1:'+c[0]+';--c2:'+c[1]+'"><i>'+m[1]+'</i><b>'+m[2]+'</b><small>'+m[3]+'</small><em>開始 →</em></button>'}).join('')+'</div>'
   /* NOHZ_V1813 Quinn：「練習拼音只要選拼音、聲調練習、打拼音」——漢字闖關先拿掉 */
   +(wl.length?'<div class="tq-lab"><b>錯題本</b><small>答對 2 次就會自動移出・按一下可以聽</small><button type="button" class="sf-again" id="wr">'+(zy?'打注音':'打拼音')+'再練錯的詞 →</button></div><div class="sf-wrong">'
     +wl.slice(0,8).map(function(w,k){return '<div class="sf-wd" data-say="'+esc(w.h)+'" style="--wb:'+TQ_BG[k%TQ_BG.length]+'"><b>'+esc(w.h)+'</b><small>錯 '+w.n+' 次</small></div>'}).join('')+(wl.length>8?'<div class="sf-wd"><b>…</b><small>還有 '+(wl.length-8)+' 個</small></div>':'')+'</div>':'')}
/* TOPICUI_V1835 Quinn 選了方案 A・圖卡風：上面主題橫幅（三張圖），練習卡片各一個顏色，下面彩色詞卡 */
var TQ_BG=['#FFF1E0','#FDEBEF','#E6F2FF','#EAF6EE','#F3EEFB','#FFF6DC','#EEF2F7','#FBEFE6'];
var TQ_M={exam:['#FFF1DE','#B36B00'],listen:['#E3F5F6','#1F7A84'],choose:['#E9F0FC','#1E4C86'],tone:['#F1ECFB','#6A4BB0'],type:['#E7F5EE','#2E8B57'],pic:['#FFF1DE','#B36B00'],flip:['#FDEBEF','#B23B5E']};
function topicPic(name){var a=topicItems(name);return a.length>0&&a.every(function(it){return !!it.img})}
/* KIDS_V1877 Quinn：「之前不是已經做好了那些國小生的遊戲嗎？……在老師那邊設定可以開放……生詞全部都使用我現在的這些主題生詞」
   老師在班級「學生首頁要放哪些練習」勾「🧒 國小遊戲」，學生的主題頁就多一排國小遊戲，用這個主題的詞（和圖）玩；遊戲在 cgame.html?self=1，不存成績。 */
/* PYZY_V1895 Quinn：「我想要拼音跟注音一起出現」——主題詞卡、結果頁的詞：注音直排在字旁邊，拼音在下面 */
function pyzy(it){var py=(it.syls||[]).map(function(x){return markSyl(x.base,x.tone)}).join('');return (window.ZY?zySide(it,'zs-tp'):'<b>'+esc(it.h)+'</b>')+'<span class="zhk pz-py">'+esc(py||it.p||'')+'</span>'}
(function(){var st=document.createElement('style');st.textContent='.pz-py{display:block;font-size:14px;color:var(--p);font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;margin-top:2px;text-align:center}.tq-w .zs,.rs-wr .zs{margin-top:2px}';document.head.appendChild(st)})();
function kidsOn(){return true;/* KIDSALL_V1894 Quinn：「那些國小遊戲我想新增這邊」——每個主題頁都直接有國小遊戲，不用老師打開 */var p=S.prof||{};if(Array.isArray(p.show)&&p.show.indexOf('kids')>=0)return true;var cs=(PV&&PV.pc)?[PV.pc]:(p.classes||[]);
  return cs.some(function(c){var x=S.cls&&S.cls[c];return x&&!x.gone&&Array.isArray(x.learn_show)&&x.learn_show.indexOf('kids')>=0})}
var KG=[['kfish','🎣','釣魚'],['kbub','🫧','戳泡泡'],['kfeed','🐰','餵小動物'],['kfrog','🐸','青蛙過河'],['kflip','🃏','圖和字配對'],['wmole','🐹','詞語打地鼠'],['mole','🔨','聲調打地鼠']];/*MOLE_V1899 Quinn：「打地鼠呢？」*/
function kidsRow(tp,pic){/*FEEDONLY_V1897*/var g=KG.filter(function(x){return gameOk(x[0])&&(x[0]!=='kflip'||pic)&&(x[0]!=='kfeed'||(pic&&['食物','水果','飲料'].indexOf(tp)>=0))});
  var KC={kfish:['#E3F2FD','#1565C0'],kbub:['#E0F7FA','#00838F'],kfeed:['#FFF3E0','#E65100'],kfrog:['#E8F5E9','#2E7D32'],kflip:['#FCE4EC','#AD1457'],wmole:['#EFEBE9','#6D4C41'],mole:['#FFF8E1','#F57F17']};
  if(!g.length)return '';return '<div class="tq-lab"><b>🧒 國小遊戲</b><small>用這個主題的詞玩</small></div><div class="tq-modes kg-modes" style="grid-template-columns:repeat(3,1fr)">'+g.map(function(x){var c=KC[x[0]];return '<button type="button" class="tq-m" style="--c1:'+c[0]+';--c2:'+c[1]+'" data-kg="'+x[0]+'"><i>'+x[1]+'</i><span><b>'+x[2]+'</b></span></button>'}).join('')+'</div>'}
function kidsGo(g,tp){var its=topicItems(tp),voices={},imgs={};
  var items=its.map(function(it){if(VCACHE[it.h])voices[it.h]=VCACHE[it.h];if(it.img)imgs[it.h]=it.img;var m=(TEN_T[tp]&&TEN_T[tp][it.h])||TEN[it.h]||'';return it.h+' '+it.syls.map(function(x){return markSyl(x.base,x.tone)}).join('')+(m?' ＝ '+m:'')});
  var K={ret:'learn.html'+(S.preview?location.search:''),ruby:(function(){var x=kidCls();if(x)return x.ruby;var m=rbMode();return m||''})(),nosave:!gCan(),g:g,topic:tp,title:(KG.filter(function(x){return x[0]===g})[0]||['','',''])[2]+'・'+tp,items:items,imgs:imgs,voices:voices,scr:isZY()?'zy':'py',at:Date.now()};
  try{localStorage.setItem('qna_kself',JSON.stringify(K));sessionStorage.setItem('qna_kret',tp)}catch(e){return toast('這台裝置不能開遊戲')}
  location.href='cgame.html?self=1&g='+encodeURIComponent(g)}
(function(){var st=document.createElement('style');st.textContent='.kg-row{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:6px}.kg-b{border:0;border-radius:16px;background:#FFF4DD;padding:10px 6px;display:flex;align-items:center;justify-content:center;gap:8px;font-family:inherit;cursor:pointer;color:var(--ink);transition:.15s}.kg-b:nth-child(2){background:#E6F2FF}.kg-b:nth-child(3){background:#FDEBEF}.kg-b:nth-child(4){background:#EAF6EE}.kg-b:nth-child(5){background:#F3EEFB}.kg-b:hover{transform:translateY(-2px);box-shadow:0 8px 18px rgba(30,60,110,.10)}.kg-b i{font-style:normal;font-size:22px}.kg-b b{font-size:15px}@media(max-width:760px){.kg-row{grid-template-columns:repeat(3,1fr)}.kg-b{flex-direction:column;gap:2px;padding:8px 4px}.kg-b b{font-size:13.5px}}';document.head.appendChild(st)})();
function hmTopic(zy){if(kidCls())return hmKid(zy);var WT=weekTopic();if(WT&&!S.topic&&!S.wtSeen){S.topic=WT;S.wtSeen=1}try{if(!S.topic){var kr=sessionStorage.getItem('qna_kret');if(kr){S.topic=kr;sessionStorage.removeItem('qna_kret')}}}catch(e){}var t=S.topic&&TOPICS.filter(function(x){return x[1]===S.topic})[0];var KP=kidPlan(),TL=KP&&KP.tps.length?TOPICS.filter(function(x){return KP.tps.indexOf(x[1])>=0}):TOPICS;
  if(!t)return '<div class="hm-ph"><h3>'+(TL!==TOPICS?'📌 今天的主題':'主題生詞')+'</h3><small>選一個主題來練習・全部答對拿貼紙</small><button type="button" class="stk-n" data-stkbook>★ 我的貼紙 '+(TOPICS.filter(function(x){return stickers()[x[1]]}).length+kidStk().length)+' 張 →</button></div><div class="hm-tp">'
    +TL.map(function(x,k){var a=topicItems(x[1]),f=topicPic(x[1])&&a[0];return '<button type="button" data-tp="'+x[1]+'" style="--tb:'+TQ_BG[k%TQ_BG.length]+'">'+(stickers()[x[1]]?'<span class="stk" title="拿到貼紙了">★</span>':'')+(f?'<img class="tp-im" src="'+f.img+'" alt="">':'<i>'+x[0]+'</i>')+'<b>'+x[1]+'</b><small>'+a.length+' 個詞'+'</small>'+tmBar(x[1],a.length)+'</button>'}).join('')+'</div>';
  var its=topicItems(t[1]);preVoices(its);var pic=topicPic(t[1]),ims=its.filter(function(it){return it.img});
  var M=[['choose',zy?'ㄅ':'ā',zy?'選注音':'選拼音','看字選讀音'],['tone','ˇ','聲調練習','選出聲調'],['type','⌨',zy?'打注音':'打拼音','自己打出來']];
  M.push(['listen','🎧','聽力練習','聽聲音選詞']);if(pic)M.push(['pic','🖼','看圖選詞','看圖選詞語'],['flip','🃏','圖片翻牌','圖和詞配對']);M=M.filter(function(m){return gameOk(m[0])});
  var col=ims.length?[0,Math.floor(ims.length/2),ims.length-1].filter(function(v,i,a){return a.indexOf(v)===i}).map(function(n,i){return '<img src="'+ims[n].img+'" alt="" class="c'+i+'">'}).join(''):'<i>'+t[0]+'</i>';
  return '<div class="tq-top">'+(WT&&S.topic===WT?'<span class="tq-wk">📌 今天的主題</span>':'<button type="button" class="tp-back tq-back" id="tp-back">'+(TL!==TOPICS?'← 今天的主題':'← 全部主題')+'</button>')+'<div class="tq-tt"><h3>'+t[1]+'</h3><div class="tq-chips"><span>'+its.length+' 個詞</span>'+'</div></div><div class="tq-col">'+col+'</div></div>'
   +(M.length?'<div class="tq-lab"><b>選一種練習</b><small>每次 10 題</small></div><div class="tq-modes" style="grid-template-columns:repeat('+M.length+',1fr)">'+M.map(function(m){var c=TQ_M[m[0]];return '<button type="button" class="tq-m" style="--c1:'+c[0]+';--c2:'+c[1]+'" '+(m[0]==='flip'?'id="tp-flip"':'data-tmode="'+m[0]+'"')+'><i>'+m[1]+'</i><span><b>'+m[2]+'</b><small>'+m[3]+'</small></span></button>'}).join('')+'</div>':'')
   +(kidsOn()?kidsRow(t[1],pic):'')+'<div class="tq-lab"><b>這個主題的詞</b><small>'+its.length+' 個詞</small></div><div class="tq-ws" style="grid-template-columns:repeat('+Math.min(8,Math.max(4,Math.ceil(its.length/2)))+',1fr)">'+its.map(function(it,k){return '<div class="tq-w'+(it.img?'':' noimg')+'" data-say="'+esc(it.h)+'" style="--wb:'+TQ_BG[k%TQ_BG.length]+'">'+(it.img?'<img src="'+it.img+'" alt="" loading="lazy">':'')+pyzy(it)+tqMean(t[1],it.h)+'</div>'}).join('')+'</div>'}
/* CLSUI_V1827 Quinn：「這裡設計很醜欸」——班級做成卡片：上面班名和代碼，下面作業進度；加入新班級也是一張卡 */
var CLS_C=[['#1E4C86','#3D6FB0'],['#2E7D4F','#4FA872'],['#B36B00','#D99A2B'],['#5B46A8','#8370CF'],['#1F7A84','#3EA5AF']];
function hmClass(cs){
  var join='<div class="cc-join"><div class="cc-ji">＋</div><b>加入新班級</b><small>輸入老師給的代碼</small><div class="join"><input class="t cc" id="jc" maxlength="8" placeholder="班級代碼" autocomplete="off"><button id="jb" type="button">加入</button></div></div>';
  if(!cs.length)return '<div class="cls-empty"><div class="ce-ic">👩‍🏫</div><div class="ce-t"><h3>還沒有加入班級</h3><p>跟老師拿「班級代碼」，輸入以後就看得到老師出的作業。</p>'
    +'<div class="join ce-join"><input class="t cc" id="jc" maxlength="8" placeholder="班級代碼" autocomplete="off"><button id="jb" type="button">加入班級</button></div>'
    +'<ol class="ce-st"><li>跟老師拿代碼</li><li>輸入代碼，按加入</li><li>按「進入班級」寫作業</li></ol></div></div>';
  return '<div class="hm-ph"><h3>老師的班級</h3><small>已加入 '+cs.length+' 個班</small></div><div class="cc-grid">'
   +cs.map(function(c,i){var x=S.cls[c]||{},col=CLS_C[i%CLS_C.length],tn=x.tn||0,dn=x.dn||0,left=Math.max(0,tn-dn);
     var st=x.gone?'這個班級已經關閉':tn===0?'老師還沒出作業':left?'還有 '+left+' 份作業沒做':'作業都做完了 🎉';
     return '<div class="cc"><div class="cc-h" style="background:linear-gradient(135deg,'+col[0]+','+col[1]+')"><span class="cc-ic">班</span><div><b>'+esc(x.name||c)+'</b><small>'+(x.owner_name?esc(x.owner_name)+'・':'')+'代碼 '+esc(c)+'</small></div>'+(left?'<em>'+left+'</em>':'')+'</div>'
      +'<div class="cc-b"><div class="cc-s"><span>'+st+'</span>'+(tn?'<span class="cc-n">'+dn+' / '+tn+'</span>':'')+'</div><div class="cc-bar"><i style="width:'+(tn?Math.round(dn/tn*100):0)+'%"></i></div>'
      +(x.due&&left?'<p class="cc-due">📅 最近的截止日：'+esc(x.due)+'</p>':'')
      +(x.gone?'':'<a class="hm-go cc-go" href="room.html?c='+encodeURIComponent(c)+'">進入班級 →</a>')+'</div></div>'}).join('')+join+'</div>'}
/* PYREF_V1817 Quinn：「拼音規則表、拼音和注音對照表、拼音書寫要注意哪些規則」（給程度比較高的學生；老師在後台打開才看得到）
   依《漢語拼音方案》與教育部注音符號；本站拼音照華語八千詞和教育部《重編國語辭典》。 */
var PR_INIT=[['b','ㄅ','爸','bà'],['p','ㄆ','怕','pà'],['m','ㄇ','媽','mā'],['f','ㄈ','飯','fàn'],['d','ㄉ','大','dà'],['t','ㄊ','他','tā'],['n','ㄋ','你','nǐ'],['l','ㄌ','老','lǎo'],
 ['g','ㄍ','哥','gē'],['k','ㄎ','看','kàn'],['h','ㄏ','好','hǎo'],['j','ㄐ','家','jiā'],['q','ㄑ','去','qù'],['x','ㄒ','學','xué'],
 ['zh','ㄓ','中','zhōng'],['ch','ㄔ','吃','chī'],['sh','ㄕ','是','shì'],['r','ㄖ','人','rén'],['z','ㄗ','在','zài'],['c','ㄘ','菜','cài'],['s','ㄙ','三','sān']];
var PR_FIN=[['單韻母',[['a','ㄚ','a','他','tā'],['o','ㄛ','o','波','bō'],['e','ㄜ','e','喝','hē'],['ê','ㄝ','ê','欸','ê'],['i','ㄧ','yi','你','nǐ'],['u','ㄨ','wu','不','bù'],['ü','ㄩ','yu','女','nǚ'],['er','ㄦ','er','二','èr']]],
 ['複韻母・鼻韻母',[['ai','ㄞ','ai','愛','ài'],['ei','ㄟ','ei','給','gěi'],['ao','ㄠ','ao','好','hǎo'],['ou','ㄡ','ou','狗','gǒu'],['an','ㄢ','an','看','kàn'],['en','ㄣ','en','人','rén'],['ang','ㄤ','ang','忙','máng'],['eng','ㄥ','eng','冷','lěng'],['ong','ㄨㄥ','—','中','zhōng']]],
 ['i 開頭',[['ia','ㄧㄚ','ya','家','jiā'],['ie','ㄧㄝ','ye','謝','xiè'],['iao','ㄧㄠ','yao','小','xiǎo'],['iu（iou）','ㄧㄡ','you','六','liù'],['ian','ㄧㄢ','yan','天','tiān'],['in','ㄧㄣ','yin','今','jīn'],['iang','ㄧㄤ','yang','想','xiǎng'],['ing','ㄧㄥ','ying','明','míng'],['iong','ㄩㄥ','yong','用','yòng']]],
 ['u 開頭',[['ua','ㄨㄚ','wa','花','huā'],['uo','ㄨㄛ','wo','多','duō'],['uai','ㄨㄞ','wai','快','kuài'],['ui（uei）','ㄨㄟ','wei','對','duì'],['uan','ㄨㄢ','wan','短','duǎn'],['un（uen）','ㄨㄣ','wen','春','chūn'],['uang','ㄨㄤ','wang','黃','huáng'],['ueng','ㄨㄥ','weng','翁','wēng']]],
 ['ü 開頭',[['üe','ㄩㄝ','yue','學','xué'],['üan','ㄩㄢ','yuan','遠','yuǎn'],['ün','ㄩㄣ','yun','雲','yún']]]];
var PR_RULE=[
 ['聲調標在哪個字母上','照 a → o、e → i、u 的順序標；i 和 u 在一起時，標在後面那個。','hǎo・duō・xiè・liù・duì','lìu・haŏ'],
 ['i 上面標調要去點','寫成 ī í ǐ ì，i 上面不再加點。','nǐ・jīn'],
 ['y 和 w','i、u、ü 開頭又沒有聲母時，改寫 y、w：i→yi、in→yin、ing→ying、ia→ya；u→wu、uo→wo；ü→yu、üe→yue。','yī・wǒ・yuè','ī・uǒ・üè'],
 ['ü 的兩點','j、q、x、y 後面的 ü 省略兩點寫成 u；n、l 後面要保留兩點。電腦上 ü 打 v。','jù・qù・xué ／ nǚ・lǜ','qǜ・nu（女）'],
 ['iou、uei、uen 的省寫','前面有聲母時寫成 iu、ui、un；沒有聲母時寫 you、wei、wen。','liù・duì・chūn ／ yǒu・wèi・wèn','lioù・iǒu'],
 ['zhi chi shi ri zi ci si','這七個音節的 i 不是「衣」的音，注音只寫聲母：ㄓ ㄔ ㄕ ㄖ ㄗ ㄘ ㄙ。','zhī = ㄓ・sì = ㄙˋ'],
 ['隔音符號 \'','a、o、e 開頭的音節接在別的音節後面，中間加 \'，避免看錯。','Xī\'ān（西安）≠ xiān（先）','Xīān'],
 ['輕聲','拼音的輕聲不標調號；注音的輕聲點「˙」寫在前面。','māma ＝ ㄇㄚ ˙ㄇㄚ','māmā'],
 ['注音的一聲','注音一聲不標符號；拼音一聲標「ˉ」。','mā ＝ ㄇㄚ'],
 ['三聲變調','兩個三聲連在一起，前一個讀成二聲，但寫的時候照原調標。','nǐ hǎo（讀 ní hǎo）'],
 ['「一」「不」變調','「一」在四聲前讀二聲，在一、二、三聲前讀四聲；「不」在四聲前讀二聲。本站照華語八千詞標變調後的聲調。','yíyàng・yìqǐ・búyào'],
 ['兒化','在音節後面加 r。','huār（花兒）'],
 ['詞要連寫','以「詞」為單位連在一起寫，詞和詞之間空一格。','wǒ xǐhuan hē chá','wǒ xǐ huan hē chá'],
 ['大寫','句子第一個字母、人名地名的第一個字母大寫；姓和名分開寫。','Wáng Xiǎomíng zhù zài Táiběi.','wáng xiǎomíng zhù zài táiběi.']];
function hmPyref(){var k=S.pr||'init';var tabs=[['init','聲母'],['fin','韻母'],['tone','聲調'],['rule','書寫規則'],['quiz','規則練習'],['zyq','拼音↔注音'],['exam','模擬考']];
  var IC={init:'ㄅ',fin:'ㄚ',tone:'ˇ',rule:'✎',quiz:'✓',zyq:'⇄',exam:'📝'};
  var QZ=(k==='quiz'||k==='zyq'||k==='exam');var h=QZ?'<div class="pr-tabs">'+tabs.map(function(t){return '<button type="button" data-pr="'+t[0]+'" class="'+(k===t[0]?'on':'')+'"><i>'+IC[t[0]]+'</i>'+t[1]+'</button>'}).join('')+'</div>':'<div class="pr-hero"><div><h3>拼音表</h3><small>拼音、注音對照和書寫規則</small></div><span class="zhk">b p m f<br>ㄅㄆㄇㄈ</span></div><div class="pr-tabs">'+tabs.map(function(t){return '<button type="button" data-pr="'+t[0]+'" class="'+(k===t[0]?'on':'')+'"><i>'+IC[t[0]]+'</i>'+t[1]+'</button>'}).join('')+'</div>';
  /* PYREF2_V1857 Quinn：「不用這樣分，但是可以按照順序做；韻母不是這樣顯示」——聲母、韻母都用一樣的卡片，照順序排，不分組 */
  if(k==='init')h+='<p class="hm-sub">一共 21 個聲母・按一下可以聽例字</p><div class="pr-cards zhk">'+PR_INIT.map(function(x){return '<div data-say="'+esc(x[2])+'"><b>'+x[0]+'</b><em>'+x[1]+'</em><small>'+x[2]+' '+x[3]+'</small></div>'}).join('')+'</div>';
  if(k==='fin'){var F=[];PR_FIN.forEach(function(g){g[1].forEach(function(x){F.push(x)})});
    h+='<p class="hm-sub">一共 '+F.length+' 個韻母・前面沒有聲母時，有些要改寫（卡片下面藍色的字）</p><div class="pr-cards zhk">'+F.map(function(x){var alone=x[2]&&x[2]!=='—'&&x[2]!==x[0].replace(/（.*）/,'');return '<div data-say="'+esc(x[3])+'"><b>'+x[0].replace(/（.*）/,'')+'</b><em>'+x[1]+'</em><small>'+x[3]+' '+x[4]+'</small>'+(alone?'<i class="pr-alone">單獨寫 '+x[2]+'</i>':'')+'</div>'}).join('')+'</div>'}
  if(k==='tone'){var TC=['#E0533C','#E8A317','#2E8B57','#2F6FD6','#8A97AB'],TP=['M8 8 L56 8','M8 32 L56 8','M8 24 L26 44 L56 14','M8 8 L56 52',''];
    h+='<p class="hm-sub">線是聲音的高低：上面高、下面低</p><div class="pr-tone">'+[['一聲','ā','ˉ（注音不標）','媽 mā','高、平'],['二聲','á','ˊ','麻 má','往上'],['三聲','ǎ','ˇ','馬 mǎ','先低再上'],['四聲','à','ˋ','罵 mà','往下'],['輕聲','a','˙（寫在前）','嗎 ma','短、輕']].map(function(x,i){
      return '<div style="--c:'+TC[i]+'"><span class="tn">'+x[0]+'</span><svg viewBox="0 0 64 60" class="pr-cv"><path d="M4 8H60M4 30H60M4 52H60" stroke="#EEF2F8" stroke-width="1.5"/>'+(TP[i]?'<path d="'+TP[i]+'" fill="none" stroke="'+TC[i]+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>':'<circle cx="32" cy="40" r="6" fill="'+TC[i]+'"/>')+'</svg><b class="zhk">'+x[1]+'</b><em>'+x[2]+'</em><span class="zhk ex">'+x[3]+'</span><small>'+x[4]+'</small></div>'}).join('')+'</div>'
     +'<div class="pr-say zhk"><span>唸唸看：</span><b style="color:#E0533C">mā</b><b style="color:#E8A317">má</b><b style="color:#2E8B57">mǎ</b><b style="color:#2F6FD6">mà</b><b style="color:#8A97AB">ma</b></div>'}
  if(k==='rule')h+='<p class="hm-sub">綠色是對的寫法，紅色是常見的錯</p><div class="pr-rule">'+PR_RULE.map(function(x,i){return '<div><span class="no">'+(i+1)+'</span><div><b>'+x[0]+'</b><p>'+x[1]+'</p><div class="pr-ex zhk"><span class="ok">✓ '+esc(x[2])+'</span>'+(x[3]?'<span class="no2">✗ '+esc(x[3])+'</span>':'')+'</div></div></div>'}).join('')+'</div>';
  if(QZ)h+=prqHtml(k);
  return h+'<p class="hm-sub" style="margin-top:16px;font-size:12.5px">依《漢語拼音方案》和教育部注音符號；本站拼音照華語八千詞和教育部《重編國語辭典》。</p>'}
/* PRQ_V1908 Quinn：「這個班是想要給我的朋友練習漢語拼音，他主要想要練習拼音怎麼書寫，然後看拼音以及注音的規則，還有一些練習。因為他明年要考教育部認證考試」
   拼音表裡多兩個練習：「規則練習」（標調位置、ü 省略、y／w、iu ui un、隔音號、變調、輕聲兒化、大寫連寫）和「拼音↔注音」（容易混的音節）。每回 10 題，答完附規則說明。 */
var PRQ_BANK=[
 ['標調','「六」的拼音怎麼寫？',['liù','lìu'],0,'iu、ui 的聲調標在後面那個字母上。'],
 ['標調','「貴」的拼音怎麼寫？',['guì','gùi'],0,'iu、ui 的聲調標在後面那個字母上。'],
 ['標調','「球」的拼音怎麼寫？',['qiú','qíu'],0,'iu、ui 的聲調標在後面那個字母上。'],
 ['標調','「水」的拼音怎麼寫？',['shuǐ','shǔi'],0,'iu、ui 的聲調標在後面那個字母上。'],
 ['標調','「好」的拼音怎麼寫？',['hǎo','haǒ'],0,'有 a 就標在 a 上。'],
 ['標調','「狗」的拼音怎麼寫？',['gǒu','goǔ'],0,'沒有 a，有 o 或 e 就標在 o、e 上。'],
 ['標調','「學」的拼音怎麼寫？',['xué','xúe'],0,'üe（寫成 ue）的聲調標在 e 上。'],
 ['標調','「家」的拼音怎麼寫？',['jiā','jīa'],0,'有 a 就標在 a 上。'],
 ['ü','「去」的拼音怎麼寫？',['qù','qǜ'],0,'j、q、x 和 y 後面的 ü 省略兩點，寫成 u。'],
 ['ü','「魚」的拼音怎麼寫？',['yú','yǘ'],0,'j、q、x 和 y 後面的 ü 省略兩點，寫成 u。'],
 ['ü','「女」的拼音怎麼寫？',['nǚ','nǔ'],0,'n、l 後面的 ü 要留兩點，不然會變成 nu、lu。'],
 ['ü','「綠」的拼音怎麼寫？',['lǜ','lù'],0,'n、l 後面的 ü 要留兩點，不然會變成 nu、lu。'],
 ['ü','「雪」的拼音怎麼寫？',['xuě','xüě'],0,'j、q、x 和 y 後面的 ü 省略兩點，寫成 u。'],
 ['y／w','「衣」的拼音怎麼寫？',['yī','ī'],0,'i 自己成一個音節時寫成 yi。'],
 ['y／w','「五」的拼音怎麼寫？',['wǔ','ǔ'],0,'u 自己成一個音節時寫成 wu。'],
 ['y／w','「我」的拼音怎麼寫？',['wǒ','uǒ'],0,'u 開頭的韻母前面沒有聲母時，u 改成 w。'],
 ['y／w','「也」的拼音怎麼寫？',['yě','iě'],0,'i 開頭的韻母前面沒有聲母時，i 改成 y。'],
 ['y／w','「月」的拼音怎麼寫？',['yuè','üè'],0,'ü 開頭的韻母前面沒有聲母時，加 y、去兩點：yue。'],
 ['y／w','「音」的拼音怎麼寫？',['yīn','īn'],0,'in、ing 自己成音節時前面加 y：yin、ying。'],
 ['y／w','「問」的拼音怎麼寫？',['wèn','uèn'],0,'uen 前面沒有聲母時寫成 wen。'],
 ['省寫','「論」的拼音怎麼寫？',['lùn','luèn'],0,'uen 前面有聲母時省寫成 un。'],
 ['省寫','「有」的拼音怎麼寫？',['yǒu','yǐu'],0,'iou 前面沒有聲母時寫成 you；有聲母才省寫成 iu。'],
 ['省寫','「為」的拼音怎麼寫？',['wèi','wuì'],0,'uei 前面沒有聲母時寫成 wei；有聲母才省寫成 ui。'],
 ['隔音號','「西安」的拼音怎麼寫？',['Xī\'ān','Xīān'],0,'a、o、e 開頭的音節接在別的音節後面，中間要加隔音號 \'，不然會讀成 xiān。'],
 ['隔音號','「可愛」的拼音怎麼寫？',['kě\'ài','kěài'],0,'a、o、e 開頭的音節接在別的音節後面，中間要加隔音號 \'。'],
 ['隔音號','「平安」的拼音怎麼寫？',['píng\'ān','píngān'],0,'加隔音號，才不會讀成 pín gān。'],
 ['隔音號','「天安門」的拼音怎麼寫？',['Tiān\'ānmén','Tiānānmén'],0,'a、o、e 開頭的音節前面要加隔音號 \'。'],
 ['變調','「不要」的「不」讀幾聲？',['二聲 bú','四聲 bù'],0,'「不」在四聲前面讀二聲。'],
 ['變調','「一個」的「一」讀幾聲？',['二聲 yí','四聲 yì'],0,'「一」在四聲前面讀二聲。'],
 ['變調','「一起」的「一」讀幾聲？',['四聲 yì','二聲 yí'],0,'「一」在一、二、三聲前面讀四聲。'],
 ['變調','「你好」的拼音怎麼寫？',['nǐ hǎo','ní hǎo'],0,'兩個三聲連在一起，第一個讀成二聲，但是拼音照原調寫。'],
 ['輕聲','拼音的輕聲怎麼標？',['不標調號','在前面加 ˙'],0,'拼音的輕聲不標調號；注音的輕聲才在前面加 ˙。'],
 ['輕聲','注音的輕聲怎麼標？',['在前面加 ˙','不標'],0,'注音的輕聲在前面加 ˙；一聲才不標。'],
 ['兒化','「花兒」的拼音怎麼寫？',['huār','huāer'],0,'兒化在音節後面直接加 r。'],
 ['大寫','人名「王小明」怎麼寫？',['Wáng Xiǎomíng','Wángxiǎomíng','wáng xiǎomíng'],0,'姓和名分開寫，第一個字母都大寫。'],
 ['大寫','地名「臺北」怎麼寫？',['Táiběi','Tái Běi','táiběi'],0,'地名連寫，第一個字母大寫。'],
 ['連寫','「我喜歡喝茶。」怎麼寫？',['Wǒ xǐhuān hē chá.','wǒ xǐ huān hē chá.'],0,'以詞為單位連寫，詞和詞之間空一格；句子第一個字母大寫。'],
 ['空韻','「是」的拼音怎麼寫？',['shì','shìh'],0,'zhi、chi、shi、ri、zi、ci、si 的 i 不念 i，但拼音就寫 i；注音只寫聲母 ㄕˋ。']
];
var PRQ_TRICK=['zhī','chī','shí','rì','zì','cí','sì','yú','jù','qù','xū','yuán','yún','yuè','xué','ér','wén','wēng','zhōng','yǒu','liù','guì','lùn','xióng','yòng','nǚ','lǜ','yīn','yīng','wǒ','yě','duō','gěi','xiè','huā','kuài','jiǔ','qún','juǎn','cóng','sēn','shēng','zhuāng','chuán','rè','zǒu','cài','suì','niú','lüè'];
var PRQ_SW=[['zh','z'],['ch','c'],['sh','s'],['z','zh'],['c','ch'],['s','sh'],['j','zh'],['q','ch'],['x','sh'],['n','l'],['l','n'],['f','h'],['h','f'],['ong','eng'],['eng','ong'],['eng','en'],['en','eng'],['ang','an'],['an','ang'],['ing','in'],['in','ing'],['iu','ui'],['ui','iu'],['uo','ou'],['ou','uo'],['ü','u'],['u','ü'],['ie','ei'],['ei','ie'],['un','ong'],['ian','iang'],['uan','uang'],['üe','ue'],['er','e'],['r','l']];
function prqSyl(p){var s=parsePinyin(p);return s.length===1&&!s[0].junk?{base:s[0].base,tone:s[0].tone,b:s[0].base,t:s[0].tone}:null}
var PRQ_OK=null;function prqValid(){if(PRQ_OK)return PRQ_OK;PRQ_OK={};try{(window.PY8000||[]).forEach(function(b){b.split('\n').forEach(function(l){var p=l.split(' ')[1];if(!p)return;parsePinyin(p.split('|')[0]).forEach(function(x){if(!x.junk)PRQ_OK[x.base]=1})})})}catch(e){}return PRQ_OK}
function prqZyOpts(sy){var ok=prqValid(),seen={},out=[];var add=function(b,t){var k=b+t;if(seen[k]||!ok[b])return;seen[k]=1;out.push({b:b,t:t})};add(sy.base,sy.tone);
  shuffle(PRQ_SW).forEach(function(w){if(out.length>=4)return;var i=sy.base.indexOf(w[0]);if(i<0)return;add(sy.base.slice(0,i)+w[1]+sy.base.slice(i+w[0].length),sy.tone)});
  shuffle([1,2,3,4]).forEach(function(t){if(out.length<4)add(sy.base,t)});/*PRQZY_V1909 Quinn：「注音的輕聲你都亂標」——不拿輕聲當錯的選項*/return out}
function prqRuleQs(n){return shuffle(PRQ_BANK).slice(0,n).map(function(x){var o=x[2].map(function(v,i){return {v:v,ok:i===x[3]}});o=shuffle(o);return {tag:x[0],q:x[1],o:o.map(function(y){return y.v}),a:o.findIndex(function(y){return y.ok}),why:x[4],py:1}})}
function prqZyQs(n){return shuffle(PRQ_TRICK).slice(0,n).map(function(p,i){var sy=prqSyl(p);if(!sy||!window.ZY)return null;var os=shuffle(prqZyOpts(sy));var a=os.findIndex(function(y){return y.b===sy.base&&y.t===sy.tone});
    var zy=function(y){return ZY.syl(y.b,y.t)},py=function(y){return markSyl(y.b,y.t)};
    return i%2?{tag:'注音→拼音',q:'這個注音的拼音是哪一個？',show:zy(sy),showZ:1,o:os.map(py),a:a,why:zy(sy)+' ＝ '+py(sy),whyH:zyV(zy(sy))+' ＝ '+esc(py(sy)),py:1}:{tag:'拼音→注音',q:'這個拼音的注音是哪一個？',show:py(sy),o:os.map(zy),oZ:1,a:a,why:py(sy)+' ＝ '+zy(sy),whyH:esc(py(sy))+' ＝ '+zyV(zy(sy))}}).filter(Boolean)}
/* EXAM_V1912 Quinn 選「3 沛珊的模擬考」——規則 20 題＋拼音注音 10 題，限時 15 分鐘，作答時不給答案，交卷後才看分數和錯題說明 */
var PRQ_EXAM_N=[20,10],PRQ_EXAM_MIN=15,prqTick=0;
function prqNew(k){var qs=k==='quiz'?prqRuleQs(10):k==='zyq'?prqZyQs(10):shuffle(prqRuleQs(PRQ_EXAM_N[0]).concat(prqZyQs(PRQ_EXAM_N[1])));
  S.prq={k:k,qs:qs,i:0,ok:0,pick:-1,ans:[],t0:Date.now(),exam:k==='exam',started:k!=='exam'};}
function prqLeft(R){return Math.max(0,PRQ_EXAM_MIN*60-Math.floor((Date.now()-R.t0)/1000))}
function prqMMSS(x){return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')}
function prqExamEnd(R){R.i=R.qs.length;R.used=Math.min(PRQ_EXAM_MIN*60,Math.floor((Date.now()-R.t0)/1000));clearInterval(prqTick)}
function prqExamHtml(R){
  if(!R.started)return '<div class="prq-end"><b style="font-size:26px">📝 拼音模擬考</b><p>規則 '+PRQ_EXAM_N[0]+' 題＋拼音注音 '+PRQ_EXAM_N[1]+' 題，一共 '+R.qs.length+' 題・限時 '+PRQ_EXAM_MIN+' 分鐘<br>作答時不會告訴你對錯，交卷後才看分數和每題說明。</p><button type="button" class="btn pri" data-prq="start">開始考試</button></div>';
  if(R.i>=R.qs.length){var wr=R.qs.map(function(q,i){return [q,R.ans[i]]}).filter(function(x){return x[1]!==x[0].a}),pct=Math.round(R.ok/R.qs.length*100);
    return '<div class="prq-end prq-rep"><b>'+R.ok+' / '+R.qs.length+'</b><p>'+pct+' 分・用了 '+prqMMSS(R.used||0)+'</p>'
     +(wr.length?'<div class="prq-wl"><p class="hm-sub">錯的題目（'+wr.length+'）</p>'+wr.map(function(x){var q=x[0],an=x[1];return '<div><span class="prq-tag">'+esc(q.tag)+'</span><b>'+esc(q.q)+'</b>'+(q.show?' <span class="zhk">'+(q.showZ?zyV(q.show):esc(q.show))+'</span>':'')+'<p class="zhk">你選：'+(an==null?'沒作答':(q.oZ?zyV(q.o[an]):esc(q.o[an])))+'・正確：<b>'+(q.oZ?zyV(q.o[q.a]):esc(q.o[q.a]))+'</b></p><small class="zhk">'+(q.whyH||esc(q.why))+'</small></div>'}).join('')+'</div>':'<p>全部答對！</p>')
     +'<button type="button" class="btn pri" data-prq="again">再考一次</button></div>'}
  var q=R.qs[R.i],left=prqLeft(R);
  return '<div class="prq"><div class="prq-top"><span class="prq-tag">模擬考</span><span>第 '+(R.i+1)+' / '+R.qs.length+' 題・剩 <b id="prq-tm">'+prqMMSS(left)+'</b></span></div><p class="prq-q">'+esc(q.q)+'</p>'+(q.show?'<div class="prq-show zhk">'+(q.showZ?zyV(q.show):esc(q.show))+'</div>':'')
   +'<div class="prq-o">'+q.o.map(function(v,i){return '<button type="button" data-prq="'+i+'" class="zhk">'+(q.oZ?zyV(v):esc(v))+'</button>'}).join('')+'</div>'
   +'<div class="prq-ex"><button type="button" class="btn sm" data-prq="skip">跳過</button><button type="button" class="btn sm" data-prq="submit">交卷</button></div></div>'}
function prqHtml(k){if(!S.prq||S.prq.k!==k)prqNew(k);var R=S.prq;if(R.exam)return prqExamHtml(R);
  if(R.i>=R.qs.length)return '<div class="prq-end"><b>'+R.ok+' / '+R.qs.length+'</b><p>'+(R.ok===R.qs.length?'全部答對！':R.ok>=7?'很不錯，再練一回會更熟。':'看看「書寫規則」再試一次。')+'</p><button type="button" class="btn" data-prq="again">再練 10 題</button></div>';
  var q=R.qs[R.i],done=R.pick>=0;
  return '<div class="prq"><div class="prq-top"><span class="prq-tag">'+esc(q.tag)+'</span><span>第 '+(R.i+1)+' / '+R.qs.length+' 題・答對 '+R.ok+'</span></div><p class="prq-q">'+esc(q.q)+'</p>'+(q.show?'<div class="prq-show zhk">'+(q.showZ?zyV(q.show):esc(q.show))+'</div>':'')
   +'<div class="prq-o">'+q.o.map(function(v,i){return '<button type="button" data-prq="'+i+'" class="zhk'+(done?(i===q.a?' ok':i===R.pick?' no':''):'')+'"'+(done?' disabled':'')+'>'+(q.oZ?zyV(v):esc(v))+'</button>'}).join('')+'</div>'
   +(done?'<div class="prq-why '+(R.pick===q.a?'ok':'no')+'"><div><b>'+(R.pick===q.a?'答對了！':'答錯了')+'</b><span class="zhk">'+(q.whyH||esc(q.why))+'</span></div><button type="button" class="btn prq-nx" data-prq="next">'+(R.i+1<R.qs.length?'下一題 →':'看結果')+'</button></div>':'')+'</div>'}
/* PRQFIX_V1910 Quinn：「我不喜歡一直捲動，有沒有辦法讓它固定，不要動來動去」——換題時畫面不跳回最上面；選項兩個一排，一頁看得完 */
function prqRe(){var sc=[],e=document.querySelector('.prq,.prq-end');while(e&&e!==document.body){if(e.scrollHeight>e.clientHeight+2)sc.push([e.className,e.scrollTop]);e=e.parentElement}var wy=window.scrollY;
  Promise.resolve(home()).then(function(){var x=document.querySelector('.prq,.prq-end');while(x&&x!==document.body){var m=sc.filter(function(k){return k[0]===x.className})[0];if(m)x.scrollTop=m[1];x=x.parentElement}window.scrollTo(0,wy);var q=document.querySelector('.prq,.prq-end');if(q){var r=q.getBoundingClientRect();if(r.bottom>innerHeight||r.top<0)q.scrollIntoView({block:'nearest'})}})}
function prqBind(){document.querySelectorAll('[data-prq]').forEach(function(b){b.onclick=function(){var v=b.dataset.prq,R=S.prq;if(!R)return;
  if(v==='again'){S.prq=null;clearInterval(prqTick);prqRe();return}if(v==='next'){R.i++;R.pick=-1;prqRe();return}
  if(R.exam){if(v==='start'){R.started=true;R.t0=Date.now();clearInterval(prqTick);prqTick=setInterval(function(){var X=S.prq;if(!X||!X.exam||X.i>=X.qs.length){clearInterval(prqTick);return}var l=prqLeft(X),e=document.getElementById('prq-tm');if(e)e.textContent=prqMMSS(l);if(l<=0){prqExamEnd(X);prqRe()}},1000);prqRe();return}
    if(v==='submit'){prqExamEnd(R);prqRe();return}if(v==='skip'){R.i++;if(R.i>=R.qs.length)prqExamEnd(R);prqRe();return}
    R.ans[R.i]=+v;if(+v===R.qs[R.i].a)R.ok++;R.i++;if(R.i>=R.qs.length)prqExamEnd(R);prqRe();return}
  if(R.pick>=0)return;R.pick=+v;if(R.pick===R.qs[R.i].a)R.ok++;prqRe()}})}
(function(){var st=document.createElement('style');st.textContent='.prq{border:1px solid var(--line);border-radius:18px;padding:14px 16px;background:#fff}.prq-top{display:flex;justify-content:space-between;align-items:center;font-size:13px;color:var(--mut)}.prq-tag{background:var(--ps);color:var(--p);border-radius:999px;padding:3px 10px;font-weight:700}.prq-q{font-size:19px;margin:14px 0 10px;font-weight:700}.prq-show{font-size:40px;text-align:center;margin:6px 0 14px;color:var(--p)}.prq-o{display:grid;gap:10px;grid-template-columns:1fr 1fr}.prq-q{margin:10px 0 6px!important}.prq-show{margin:2px 0 10px!important}.prq-why{margin-top:10px}.prq-o button{min-height:46px;border:1px solid var(--line);background:#fff;border-radius:14px;font-size:21px;cursor:pointer;color:var(--ink);font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","LXGW WenKai TC","Kaiti TC",serif}.prq-o button .zv,.prq-show .zv{gap:0}.prq-o button .zv .zs-z i{font-size:22px}.prq-o button .zv .zs-z .zs-t{font-size:18px}.prq-o button .zv .zs-z .zs-n{font-size:22px}.prq-show .zv .zs-z i{font-size:38px}.prq-show .zv .zs-z .zs-t{font-size:30px}.prq-show .zv .zs-z .zs-n{font-size:38px}.prq-o button.ok{background:#E8F6EE;border-color:#2E8B57;color:#1E6B42;font-weight:700}.prq-o button.no{background:#FDECEA;border-color:#D9534F;color:#A33}.prq-why{margin-top:12px;border-radius:12px;padding:10px 14px;display:flex;align-items:center;gap:12px;font-size:15px;line-height:1.6}.prq-why>div{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}.prq-why.ok{background:#E8F6EE;color:#1E6B42}.prq-why.no{background:#FFF4E5;color:#7A4A00}.prq-nx{flex:none;margin:0;width:auto;padding:0 18px;height:44px}.prq-ex{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}.prq-rep{text-align:left}.prq-rep>b,.prq-rep>p{display:block;text-align:center}.prq-rep>.btn{display:block;margin:14px auto 0}.prq-wl{display:flex;flex-direction:column;gap:8px;margin-top:8px}.prq-wl>div{text-align:left;border:1px solid var(--line);border-radius:12px;padding:10px 12px;font-size:14.5px;line-height:1.6}.prq-wl .prq-tag{margin-right:6px;font-size:12px}.prq-wl p{margin:4px 0 2px}.prq-wl small{color:var(--mut)}.prq-end .prq-wl b,.prq-rep .prq-wl b{font-size:15px;color:var(--ink)}.prq-end .prq-wl p b{color:#1E6B42}.prq-ex .btn{flex:none;width:auto;padding:0 16px;height:38px;font-size:14px}.prq-end{text-align:center;border:1px solid var(--line);border-radius:18px;padding:26px;background:#fff}.prq-end b{font-size:40px;color:var(--p)}.prq-end p{margin:6px 0 14px;color:var(--mut)}';document.head.appendChild(st)})();
/* TODAY_V1818 Quinn：「設計排版好看，增加學習者學習中文的興趣」——今天的目標、連續天數、這週每天練了沒、今日一詞 */
var GOAL=20;try{var _g=+localStorage.getItem('qna_goal');if(_g>0)GOAL=_g}catch(e){}/* GOALSET_V2290 Quinn 選 1：每天的目標可以自己改 */
function hmToday(st){if(S.prof&&+S.prof.goal>0)GOAL=+S.prof.goal;else if(+clsDef('goal_def')>0)GOAL=+clsDef('goal_def');try{rkPush()}catch(e){}var days=(S.prof&&S.prof.days)||{},td=+days[dayStr(0)]||0,pct=Math.min(100,Math.round(td/GOAL*100));
  var msg=td===0?'今天還沒練習，來做幾題吧！':td<GOAL?'再 '+(GOAL-td)+' 題就達成今天的目標':'今天的目標達成了！🎉';
  var wk=['日','一','二','三','四','五','六'],bars='';for(var i=6;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);var n=+days[dayStr(i)]||0;bars+='<div class="tw-d'+(i===0?' td':'')+'"><i style="height:'+Math.max(4,Math.min(36,Math.round(n/GOAL*36)))+'px" class="'+(n?(n>=GOAL?'full':'some'):'')+'"></i><span>'+wk[d.getDay()]+'</span></div>'}
  var pool=[];Object.keys(TIMG).forEach(function(t){topicItems(t).forEach(function(it){if(it.img)pool.push(it)})});
  var dd=new Date(),seed=dd.getFullYear()*372+dd.getMonth()*31+dd.getDate(),w=pool.length?pool[seed%pool.length]:null;
  return '<div class="hm-td"><div class="td-goal"><div class="td-ring" style="--p:'+pct+'"><b>'+td+'</b><span>/ '+GOAL+'</span></div><div class="td-t"><b>今天的目標 <button type="button" class="td-gset" data-gset title="改每天的目標">✎ 改</button></b><small>'+msg+'</small></div></div>'
   +'<div class="td-fire"><div class="td-f">🔥<b>'+st.streak+'</b></div><small>連續天數</small></div>'
   +'<div class="td-week"><div class="tw-bars">'+bars+'</div><small>這週 '+st.week+' 題</small><button type="button" class="pg-go" data-prog>📈 我的進步</button></div>'
   +(w?'<div class="td-word zhk"><img src="'+w.img+'" alt=""><div><small class="td-lab">今日一詞</small><b>'+esc(w.h)+'</b><span>'+esc(sylAnswer(w))+'</span></div></div>':'')+'</div>'}
/* FLIP_V1822 Quinn：主題圖片翻牌（試用版通過）——圖片和「漢字＋拼音」配對；牌背用 Quinn 給的 kids/card_back.webp；做完存紀錄 */
var FLV=[['簡單','4 對',4],['普通','6 對',6],['挑戰','8 對',8]];
function flipStart(topic){S.run=null;var its=topicItems(topic).filter(function(x){return x.img});var lv=S.flv==null?1:S.flv;
  $('stage').innerHTML='<div class="card narrow fl-st"><div class="qtop"><button type="button" class="qx" id="fl-x">✕</button><div class="qt"><b>圖片翻牌</b><small>'+esc(topicTitle(topic))+'</small></div><span class="qn">🃏</span></div>'
   +'<p class="sub" style="text-align:center;margin:6px 0 14px">翻兩張牌，圖片和詞配成一對</p><div class="fl-lvs">'+FLV.map(function(l,i){return '<button type="button" data-fl="'+i+'" class="'+(i===lv?'on':'')+'"'+(its.length<l[2]?' disabled':'')+'><b>'+l[0]+'</b><small>'+l[1]+'</small></button>'}).join('')+'</div>'
   +'<button type="button" class="hm-go fl-go" id="fl-go">開始 →</button></div>';
  $('fl-x').onclick=home;document.querySelectorAll('[data-fl]').forEach(function(b){b.onclick=function(){S.flv=+b.dataset.fl;flipStart(topic)}});
  $('fl-go').onclick=function(){flipPlay(topic,its,FLV[S.flv==null?1:S.flv])}}
function flipPlay(topic,its,L){var n=Math.min(L[2],its.length),ws=shuffle(its).slice(0,n);
  var cards=shuffle([].concat.apply([],ws.map(function(w,k){return [{k:k,img:w.img},{k:k,h:w.h,p:sylAnswer(w),it:w}]})));
  var open=[],lock=false,moves=0,got=0,t0=Date.now(),miss={};
  $('stage').innerHTML='<div class="card narrow fl-card"><div class="qtop"><button type="button" class="qx" id="fl-x">✕</button><div class="qt"><b>圖片翻牌</b><small>'+esc(topicTitle(topic))+'・'+L[0]+'</small></div><span class="qn" id="fl-mv">0</span></div>'
   +'<div class="fl-pg">'+ws.map(function(){return '<i></i>'}).join('')+'</div><div class="fl-tw zhk" id="fl-tw"><small>翻兩張牌，把圖和詞配成一對</small></div><div class="fl-grid zhk">'+cards.map(function(c,i){return '<div class="fc" data-i="'+i+'"><div class="b"></div><div class="f">'+(c.img?'<img src="'+c.img+'" alt="">':(rdOn()&&isZY()&&c.it?zySide(c.it,'zs-fl'):'<div class="hz">'+esc(c.h)+'</div>'+(rdOn()?'<div class="py">'+esc(c.p)+'</div>':'')))+'</div></div>'}).join('')+'</div></div>';
  $('fl-x').onclick=function(){if(got&&got<n)return qLeave();home()};
  var els=[].slice.call(document.querySelectorAll('.fc'));
  els.forEach(function(el){el.onclick=function(){if(lock)return;var i=+el.dataset.i;if(el.classList.contains('up')||el.classList.contains('done'))return;el.classList.add('up');open.push(i);
    if(open.length===2){moves++;$('fl-mv').textContent=moves;var a=open[0],b=open[1];open=[];
      if(cards[a].k===cards[b].k){lock=true;setTimeout(function(){els[a].classList.add('done');els[b].classList.add('done');got++;document.querySelectorAll('.fl-pg i')[got-1].classList.add('on');
          var w=ws[cards[a].k],tw=$('fl-tw');tw.innerHTML='<b>'+esc(w.h)+'</b><span>'+esc(sylAnswer(w))+'</span>';tw.classList.add('show');clearTimeout(flipPlay.t);flipPlay.t=setTimeout(function(){tw.classList.remove('show')},850);lock=false;
          if(got===n)setTimeout(function(){flipEnd(topic,its,L,ws,moves,Math.round((Date.now()-t0)/1000),miss)},900)},380)}
      else{miss[cards[a].k]=1;miss[cards[b].k]=1;lock=true;setTimeout(function(){els[a].classList.add('bad');els[b].classList.add('bad')},420);setTimeout(function(){[a,b].forEach(function(j){els[j].classList.remove('up','bad')});lock=false},1050)}}}});}
async function flipEnd(topic,its,L,ws,moves,sec,miss){var n=ws.length,st=moves<=n+2?3:moves<=n*2?2:1;
  $('stage').innerHTML='<div class="card narrow fl-res"><div class="fl-stars">'+'⭐'.repeat(st)+'<span>'+'⭐'.repeat(3-st)+'</span></div><h2>'+(st===3?'太厲害了！':st===2?'做得很好！':'完成了！')+'</h2><p class="sub">翻了 '+moves+' 次・'+sec+' 秒</p>'
   +'<div class="fl-ws zhk">'+ws.map(function(w){return '<span><img src="'+w.img+'" alt=""><b>'+esc(w.h)+'</b><i>'+esc(sylAnswer(w))+'</i></span>'}).join('')+'</div>'
   +'<p class="save" id="fl-save"></p><div class="nav"><button type="button" class="pv" id="fl-hm" style="border:1px solid var(--line)!important;border-radius:12px">回主題</button><button type="button" class="nx" id="fl-ag">再玩一次</button></div></div>';
  $('fl-hm').onclick=function(){home()};$('fl-ag').onclick=function(){flipPlay(topic,its,L)};
  try{var FP=firebase.firestore.FieldPath,inc=FV.increment,ref=pref();var ok=n-Object.keys(miss).length;
    await ref.update('total',inc(n),'ok',inc(ok),'last_at',new Date().toISOString(),new FP('days',today()),inc(n));
    S.prof.total=(S.prof.total||0)+n;S.prof.ok=(S.prof.ok||0)+ok;S.prof.days=S.prof.days||{};S.prof.days[today()]=(+S.prof.days[today()]||0)+n;
    await ref.collection('sessions').add({at:new Date().toISOString(),mode:'flip',lv:null,lv_name:topicTitle(topic),n:n,ok:ok,dur:sec,moves:moves,items:ws.map(function(w){return {h:w.h,p:w.p,ok:!miss[ws.indexOf(w)],a:''}})});
    $('fl-save').textContent='已儲存'}catch(e){$('fl-save').textContent=''}}
/* RDOFF_V1831 Quinn：看圖選詞、圖片翻牌預設只出現國字；需要的學生（例如國小生）可以按「顯示拼音／注音」，網站會記住 */
function rdOn(){return true}/* Quinn：「遊戲的時候，看學生選拼音還是注音就出現對應的」——遊戲一律照學生的設定顯示讀音 */
function rdBtn(){return '';var z=isZY();return '<div class="rd-row"><button type="button" class="rd-b" onclick="try{localStorage.setItem(\'qna_show_rd\',\''+(rdOn()?'0':'1')+'\')}catch(e){};rdRe()">'+(rdOn()?'🙈 隱藏'+(z?'注音':'拼音'):'👀 顯示'+(z?'注音':'拼音'))+'</button></div>'}
function rdRe(){if(S.run&&S.run.mode==='pic')quiz()}
/* ZYSIDE_V1830 Quinn：「注音的話，能不能放在旁邊？」——注音學生：注音直排在每個字的右邊（跟課本一樣），聲調在注音右邊，輕聲點在上面 */
/* SAY_V1840 Quinn：按詞卡就念出來——有老師的錄音就放老師的，沒有就用裝置內建的中文聲音 */
/* VOICEPICK_V1875 Quinn：「這邊都是AI在閱讀，我希望聲音不要那麼AI」——不再挑第一個中文聲音，改挑裝置上最自然的臺灣口音：
   Edge 的 HsiaoChen/HsiaoYu/YunJhe Online (Natural)、Chrome 的 Google 國語（臺灣）、蘋果的美佳（增強版／高品質）；老師錄過的詞還是先播老師的錄音 */
function vScore(x){var n=(x.name||'')+' '+(x.voiceURI||''),l=String(x.lang||'').replace('_','-'),sc=0;
  if(/^zh-TW|cmn-Hant-TW/i.test(l))sc+=100;else if(/^zh-(HK|Hant)/i.test(l)||/^yue/i.test(l))return 5;else if(/^(zh|cmn)/i.test(l))return 10;else return -999;/* 大陸口音只在沒有臺灣口音時才用 */
  /* V1876 Quinn 在自己電腦試聽：「B（微軟 Yating）比較好一點」——Google 國語念單字（貓、鳥）和輕聲（弟弟）很怪，排到後面 */
  if(/Natural|Neural/i.test(n))sc+=100;if(/Yating/i.test(n))sc+=80;if(/Premium|Enhanced|高品質|增強|優化/i.test(n))sc+=70;if(/Mei-?Jia|美佳/i.test(n))sc+=60;
  if(/Hanhan|Zhiwei/i.test(n))sc+=40;if(/Google/i.test(n))sc+=20;if(/compact|eSpeak/i.test(n))sc-=30;return sc}
var VBEST=null;function bestVoice(vs){if(VBEST&&vs.indexOf(VBEST)>=0)return VBEST;var b=null,bs=-1;(vs||[]).forEach(function(x){var sc=vScore(x);if(sc>bs){bs=sc;b=x}});if(b&&bs>-999)VBEST=b;return VBEST}
try{if(window.speechSynthesis){speechSynthesis.addEventListener?speechSynthesis.addEventListener('voiceschanged',function(){VBEST=null;bestVoice(speechSynthesis.getVoices())}):0}}catch(e){}
/* SAYFIX_V1876 Quinn：「姐姐的聲音很怪，因爲後面的姐是輕聲」——「姊」字電腦常念錯（念成 zǐ 或兩個都念第三聲），念的時候換成電腦念得對的寫法；畫面上的字不變 */
var SAYFIX={'姊姊':'姐姐','姊':'姐'};
function speak(h){h=String(h||'');if(!h)return;if(VCACHE[h]){vplay(h);return}
  try{var ss=window.speechSynthesis;if(!ss)throw 0;var u=new SpeechSynthesisUtterance(SAYFIX[h]||h);u.lang='zh-TW';u.rate=.8;var vs=ss.getVoices()||[];
    var v=bestVoice(vs);if(v)u.voice=v;ss.cancel();ss.speak(u)}
  catch(e){toast('這台裝置不能播放讀音')}}
document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('[data-say]');if(!t)return;speak(t.getAttribute('data-say'));t.classList.remove('saying');void t.offsetWidth;t.classList.add('saying')});
try{if(window.speechSynthesis)speechSynthesis.getVoices()}catch(e){}
var VLOADED={};function preVoices(its){var k=its.map(function(x){return x.h}).join('|');if(VLOADED[k])return;VLOADED[k]=1;try{lsnVoices(its)}catch(e){}}
/* STICKER_V1840 Quinn：貼紙簿——主題全部答對就拿到這個主題的貼紙 */
function stickers(){return (S.prof&&S.prof.stickers)||{}}
/* STKBOOK_V1884 Quinn：「不是有做好 logo，那可以展現出來嗎？小朋友的話應該很喜歡這些」「貼紙簿 要」
   貼紙簿：主題貼紙（主題全部答對）＋國小遊戲貼紙（七種遊戲過關，用 kids/ 的貼紙圖；七種都有拿到獎盃）。還沒拿到的是灰色。 */
var KSTK2=[['kfish','sticker_fish','釣魚'],['kbub','sticker_bubble','戳泡泡'],['kfeed','sticker_feed','餵小動物'],['kflip','sticker_flip','圖片翻牌'],['kfrog','sticker_frog','青蛙過河'],['kblk','sticker_blocks','拼字積木'],['ktrain','sticker_train','詞語接龍火車']];
function kidStk(){var g={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('qna_kid_stk_')===0){var a=JSON.parse(localStorage.getItem(k)||'[]');(a||[]).forEach(function(x){if(x&&x.g)g[x.g]=1})}}}catch(e){}return Object.keys(g)}
/* BADGE_V1946 Quinn 選「5」：貼紙本升級——集滿 5、10、15、20、30 張貼紙換徽章，放在名字旁邊；拿到新徽章跳出慶祝畫面 */
var BADGES=[[5,'🌱','小小學習家','Little Learner'],[10,'⭐','華語小達人','Chinese Star'],[15,'🏅','學習之星','Super Learner'],[20,'🏆','華語小冠軍','Chinese Champion'],[30,'👑','華語大王','Chinese King']];
function stkCount(){var st=stickers(),kg=kidStk(),all=KSTK2.every(function(x){return kg.indexOf(x[0])>=0});return TOPICS.filter(function(x){return st[x[1]]}).length+kg.length+(all?1:0)}
function badgeNow(){var n=stkCount(),b=null;BADGES.forEach(function(x){if(n>=x[0])b=x});return b}
function badgeNext(){var n=stkCount();for(var i=0;i<BADGES.length;i++)if(n<BADGES[i][0])return BADGES[i];return null}
function badgeCheck(){if(!S.prof||document.getElementById('kwin'))return;var b=badgeNow();if(!b)return;var key='qna_badge_seen_'+((S.user&&S.user.uid)||'g');var seen=0;try{seen=+(localStorage.getItem(key)||0)}catch(e){}if(b[0]<=seen)return;try{localStorage.setItem(key,String(b[0]))}catch(e){}
  var cf='';for(var i=0;i<36;i++){cf+='<i style="left:'+(Math.random()*100)+'%;animation-delay:'+(Math.random()*1.6).toFixed(2)+'s;animation-duration:'+(2.4+Math.random()*1.8).toFixed(2)+'s;background:'+['#F2B33D','#E8833A','#4FA872','#3D6FB0','#E06D9C','#8370CF'][i%6]+'"></i>'}
  var w=document.createElement('div');w.id='kwin';w.innerHTML='<div class="kw-cf">'+cf+'</div><div class="kw-b"><div class="kw-t">🎊 新徽章！</div><div class="kw-st kw-bd"><span>'+b[1]+'</span></div><div class="kw-s">你是「<b>'+b[2]+'</b>」了！</div><div class="kw-en">'+b[3]+' · '+b[0]+' stickers</div><button type="button" class="ks-go" id="kw-ok">好！</button></div>';
  document.body.appendChild(w);try{speak(b[2])}catch(e){}$('kw-ok').onclick=function(){w.classList.add('out');setTimeout(function(){w.remove();try{home()}catch(e){}},300)}}
(function(){var st=document.createElement('style');st.textContent='.kw-bd{border-color:#8370CF!important;background:radial-gradient(circle,#fff 55%,#F3EEFB)!important}.hd-bd{margin-right:3px}.sb-bdg{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin:4px 0 6px}.sb-bdg div{display:flex;flex-direction:column;align-items:center;gap:2px;width:84px;opacity:.35;filter:grayscale(1)}.sb-bdg div.on{opacity:1;filter:none}.sb-bdg i{font-style:normal;font-size:34px;width:60px;height:60px;border-radius:50%;background:#FFF4DD;display:grid;place-items:center;border:3px solid #F2B33D}.sb-bdg b{font-size:13px}.sb-bdg small{font-size:11.5px;color:var(--mut)}.sb-nx{text-align:center;color:#8A6A4A;font-size:14px;margin:0 0 8px}';document.head.appendChild(st)})();
function stkBook(){var st=stickers(),kg=kidStk(),nT=TOPICS.filter(function(x){return st[x[1]]}).length,all=KSTK2.every(function(x){return kg.indexOf(x[0])>=0});
  var m=document.createElement('div');m.className='mdl sb-m';
  m.innerHTML='<div class="sb"><button class="sb-x" type="button" aria-label="關閉">×</button><div class="sb-hd"><h2>⭐ 我的貼紙簿</h2><p>一共拿到 <b>'+(nT+kg.length+(all?1:0))+'</b> 張</p></div><div class="sb-bd">'+regNote('沒有註冊，貼紙不會留下來。')+(function(){var n=stkCount(),nx=badgeNext();return '<div class="sb-lab"><b>🏅 我的徽章</b><small>集貼紙換徽章</small></div><div class="sb-bdg">'+BADGES.map(function(x){return '<div class="'+(n>=x[0]?'on':'')+'"><i>'+x[1]+'</i><b>'+x[2]+'</b><small>'+x[0]+' 張</small></div>'}).join('')+'</div>'+(nx?'<p class="sb-nx">再 '+(nx[0]-n)+' 張貼紙，就能拿到 '+nx[1]+' '+nx[2]+'</p>':'<p class="sb-nx">全部徽章都拿到了！</p>')})()
    +'<div class="sb-lab"><b>主題貼紙</b><small>'+(kidCls()?'走完一個主題就拿到':'主題的練習全部答對就拿到')+'・'+nT+' / '+TOPICS.length+'</small></div><div class="sb-g">'+TOPICS.map(function(x){var on=!!st[x[1]];return '<div class="sb-s'+(on?' on':'')+'" style="--sb:'+TQ_BG[TOPICS.indexOf(x)%TQ_BG.length]+'"><span class="sb-c">'+stkImg(x[1])+'</span><b>'+esc(x[1])+'</b>'+(on?'':'<small>還沒拿到</small>')+'</div>'}).join('')+'</div>'
    +'<div class="sb-lab"><b>遊戲貼紙</b><small>國小遊戲過關就拿到・'+kg.length+' / 7</small></div><div class="sb-g">'+KSTK2.map(function(x){var on=kg.indexOf(x[0])>=0;return '<div class="sb-s k'+(on?' on':'')+'"><span class="sb-c"><img src="kids/'+x[1]+'.webp" alt=""></span><b>'+x[2]+'</b>'+(on?'':'<small>還沒拿到</small>')+'</div>'}).join('')
    +'<div class="sb-s k tr'+(all?' on':'')+'"><span class="sb-c"><img src="kids/trophy.webp" alt=""></span><b>獎盃</b><small>'+(all?'七種都拿到了！':'七種遊戲貼紙都拿到')+'</small></div></div></div></div>';
  document.body.appendChild(m);var close=function(){m.remove()};m.querySelector('.sb-x').onclick=close;m.onclick=function(e){if(e.target===m)close()}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-stkbook]');if(b){e.preventDefault();var pf=document.querySelector('.pf2');if(pf){var mm=pf.closest('.mdl');if(mm)mm.remove()}stkBook()}});
(function(){var st=document.createElement('style');st.textContent='.stk-n{border:0;cursor:pointer;font-family:inherit}.stk-n:hover{background:#FFE9A8!important}'
 +'.sb-m{align-items:center;justify-content:center;padding:16px}.sb{position:relative;background:#fff;border-radius:24px;width:min(760px,calc(100vw - 32px));max-height:calc(100dvh - 32px);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.2);text-align:left}'
 +'.sb-x{position:absolute;right:12px;top:12px;border:0;background:rgba(255,255,255,.8);width:34px;height:34px;border-radius:50%;font-size:18px;cursor:pointer;color:#4A5B75;z-index:2}.sb-hd{padding:20px 24px 14px;background:linear-gradient(120deg,#FFF4DD,#FDE3E8)}.sb-hd h2{margin:0;font-size:22px}.sb-hd p{margin:4px 0 0;color:#7A5A3A}.sb-hd b{font-size:20px;color:#C7781B}'
 +'.sb-bd{overflow:auto;padding:6px 24px 20px;-webkit-overflow-scrolling:touch}.sb-lab{display:flex;align-items:baseline;gap:8px;margin:14px 0 10px}.sb-lab b{font-size:16px}.sb-lab small{color:var(--mut);font-size:12.5px}'
 +'.sb-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:12px}.sb-s{display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px}.sb-c{width:88px;height:88px;border-radius:50%;background:var(--sb,#F4F7FB);display:grid;place-items:center;box-shadow:0 0 0 4px #fff,0 0 0 6px #E6ECF4;overflow:hidden}.sb-c img{width:76%;height:76%;object-fit:contain}.sb-c i{font-style:normal;font-size:40px}'
 +'.sb-s.k .sb-c{background:none;box-shadow:none}.sb-s.k .sb-c img{width:100%;height:100%}.sb-s b{font-size:14px;font-weight:700}.sb-s small{font-size:11.5px;color:var(--mut)}'
 +'.sb-s:not(.on) .sb-c{filter:grayscale(1);opacity:.35}.sb-s.on .sb-c{box-shadow:0 0 0 4px #fff,0 0 0 7px #F2B33D,0 6px 16px rgba(242,179,61,.35)}.sb-s.k.on .sb-c{box-shadow:0 6px 16px rgba(242,179,61,.35);border-radius:50%}.sb-s.on{animation:sbp .5s both}@keyframes sbp{0%{transform:scale(.7);opacity:0}100%{transform:scale(1);opacity:1}}'
 +'@media(max-width:520px){.sb-g{grid-template-columns:repeat(3,1fr);gap:10px}.sb-c{width:76px;height:76px}.sb-bd{padding:4px 16px 16px}.sb-hd{padding:16px 18px 12px}}';document.head.appendChild(st)})();
function stkImg(topic){var t=TOPICS.filter(function(x){return x[1]===topic})[0];var f=topicPic(topic)&&topicItems(topic)[0];return f?'<img src="'+f.img+'" alt="">':'<i>'+(t?t[0]:'⭐')+'</i>'}
function zySide(it,cls){if(!window.ZY||!it||!it.syls)return esc(it?it.h:'');var cs=Array.from(it.h);
  return '<span class="zs '+(cls||'')+'">'+cs.map(function(c,i){var sy=it.syls[i];if(!sy)return '<span class="zs-c"><b>'+esc(c)+'</b></span>';var z=ZY.syl(sy.base,sy.tone),neu=z.charAt(0)==='˙';if(neu)z=z.slice(1);
    var t='';if(/[ˊˇˋ]$/.test(z)){t=z.slice(-1);z=z.slice(0,-1);}
    return '<span class="zs-c"><b>'+esc(c)+'</b><span class="zs-z">'+(neu?'<i class="zs-n">˙</i>':'')+Array.from(z).map(function(x){return '<i>'+x+'</i>'}).join('')+(t?'<i class="zs-t" style="grid-row:'+(Array.from(z).length+(neu?1:0))+'">'+t+'</i>':'')+'</span></span>'}).join('')+'</span>'}
/* CONTACT_V1814 Quinn：「沒有聯繫我的地方？」 */
function hmFoot(){return '<div class="hm-ft"><span>有問題嗎？</span><button type="button" id="ft-mail">✉️ 寫信給老師</button><button type="button" id="ft-bug">⚠️ 回報問題</button></div>'}
function ftBind(){var em=String(window.TEACHER_EMAIL||'').trim();
  if($('ft-mail'))$('ft-mail').onclick=function(){var m=document.createElement('div');m.className='mdl';m.innerHTML='<div class="mbox"><button class="mx" type="button">×</button><div style="font-size:34px">✉️</div><h2>寫信給美娟老師</h2><p class="sub">把下面的 Email 複製起來，用你的信箱寄信。</p><div class="ft-em">'+esc(em)+'</div><button class="btn" id="ft-cp" type="button">複製 Email</button></div>';
    document.body.appendChild(m);var c=function(){m.remove()};m.querySelector('.mx').onclick=c;m.onclick=function(e){if(e.target===m)c()};
    $('ft-cp').onclick=function(){var b=this;(navigator.clipboard?navigator.clipboard.writeText(em):Promise.reject()).then(function(){b.textContent='已複製 ✓'},function(){b.textContent='請長按上面的 Email 複製'})}};
  if($('ft-bug'))$('ft-bug').onclick=function(){var m=document.createElement('div');m.className='mdl';m.innerHTML='<div class="mbox" style="text-align:left"><button class="mx" type="button">×</button><h2 style="text-align:center">回報問題</h2><p class="sub" style="text-align:center">哪裡不能用、看不懂，都可以寫，老師會看到。</p><div class="f"><textarea class="t" id="ft-msg" maxlength="2000" placeholder="請寫下遇到的問題" style="min-height:110px"></textarea><button class="btn" id="ft-go" type="button">送出</button><div class="msg" id="ft-m"></div></div></div>';
    document.body.appendChild(m);var c=function(){m.remove()};m.querySelector('.mx').onclick=c;m.onclick=function(e){if(e.target===m)c()};
    $('ft-go').onclick=async function(){var t=$('ft-msg').value.trim();if(!t){$('ft-m').textContent='請寫一下問題';return}this.disabled=true;
      try{await db.collection('feedback').add({kind:'bug',msg:t.slice(0,2000),name:String((S.prof&&S.prof.name)||'').slice(0,60),email:String((S.user&&S.user.email)||'').slice(0,100),page:(location.pathname+location.search).slice(0,200),at:new Date().toISOString(),ua:String(navigator.userAgent||'').slice(0,200)});c();toast('已送出，謝謝你！')}
      catch(e){this.disabled=false;$('ft-m').textContent='送不出去，請改用「寫信給老師」'}}}}
async function home(){clearInterval(vt);S.run=null;var p=S.prof;await loadClasses();try{document.body.classList.toggle('kid',!!kidCls())}catch(e){}var st=stats(),wl=wrongList(),cs=p.classes||[],zy=isZY(),r=p.req,mo=maxOpen();
  var tab=S.tab=hmTab();var nd=Object.keys(p.lessons||{}).length;
  var h=''/* HDME_V1850 Quinn：「姓名那些我是希望放在這邊的」——名字移到最上面那一條 */
   +(kidCls()?'':hmToday(st))+hmMailTip()+(kidCls()?'':hmHw())/*KIDNOHW_V1942 Quinn：「老師出的作業請先藏起來。不用顯示」*/
   +(hmShow().length>1?'<p class="hm-q">選一個開始</p><div class="hm-pk pk'+hmShow().length+'" style="grid-template-columns:repeat('+hmShow().length+',1fr)">':'<div class="hm-pk" hidden>')
   +'<button type="button" data-tab="course"'+(tab==='course'?' class="on"':'')+'><i>📘</i><b>免費課程</b><small>照等級一課一課學，每課 10 個詞</small></button>'
   +'<button type="button" data-tab="topic"'+(tab==='topic'?' class="on"':'')+'><em>新</em><i>🍎</i><b>主題生詞</b><small>家庭、食物、動物…</small></button>'
   +'<button type="button" data-tab="self"'+(tab==='self'?' class="on"':'')+'><i>'+(zy?'ㄅ':'ā')+'</i><b>自己練習</b><small>'+(zy?'注音':'拼音')+'、聲調、打字'+(wl.length?'、錯題本':'')+'</small></button>'
   +'<button type="button" data-tab="class"'+(tab==='class'?' class="on"':'')+'><i>👩‍🏫</i><b>老師的班級</b><small>'+(cs.length?'已加入 '+cs.length+' 個班':'輸入代碼，做老師出的作業')+'</small></button>'
   +'<button type="button" data-tab="pyref"'+(tab==='pyref'?' class="on"':'')+'><i>📖</i><b>拼音表</b><small>拼音、注音、書寫規則</small></button>'+'</div>'
   +'<section class="hm-pn">'
   +(tab==='course'?hmCourse():tab==='topic'?hmTopic(zy)
     :tab==='self'?hmSelf(zy,mo,r,wl):tab==='pyref'?hmPyref():hmClass(cs))
   +'</section>'+hmFoot();
  $('stage').innerHTML=h;ftBind();setTimeout(function(){try{badgeCheck()}catch(e){}},700);try{localStorage.setItem('qna_from_learn','1')}catch(e){}
  hdOut();$('out').onclick=function(){if(S.guest)return gOut();auth.signOut()};pvBind();
  var okT=hmShow();document.querySelectorAll('.hm-pk button').forEach(function(b){if(okT.indexOf(b.dataset.tab)<0)b.remove()});
  document.querySelectorAll('.hm-pk button').forEach(function(b){b.onclick=function(){S.tab=b.dataset.tab;S.sfx=0;try{localStorage.setItem('qna_learn_tab',S.tab)}catch(e){}home()}});
  if(tab==='course')courseBind();
  document.querySelectorAll('[data-pr]').forEach(function(b){b.onclick=function(){S.pr=b.dataset.pr;S.prq=null;home()}});prqBind();
  document.querySelectorAll('[data-tp]').forEach(function(b){b.onclick=function(){S.topic=b.dataset.tp;home()}});
  if($('tp-back'))$('tp-back').onclick=function(){S.topic='';home()};
  document.querySelectorAll('[data-tmode]').forEach(function(b){b.onclick=function(){startRun(b.dataset.tmode,null,null,S.topic)}});
  if($('tp-flip'))$('tp-flip').onclick=function(){flipStart(S.topic)};document.querySelectorAll('[data-kg]').forEach(function(b){b.onclick=function(){kidsGo(b.dataset.kg,S.topic)}});
  if($('jb'))$('jb').onclick=joinClass;if($('jc'))$('jc').onkeydown=function(e){if(e.key==='Enter')joinClass()};
  if($('wr'))$('wr').onclick=function(){startRun('type',null,wrongList().slice(0,10))};/*WRTYPE_V1921 Quinn：「錯的話，要不要直接給他再打拼音而不是選擇？」*/
  document.querySelectorAll('.lv:not(.clv)').forEach(function(b){b.onclick=function(){var j=+b.dataset.j;if(!lvOpen(j))return askOpen(j);S.lv=j;S.src='';home()}});
  document.querySelectorAll('[data-src]').forEach(function(b){b.onclick=function(){S.src='t';home()}});
  ['sf-lv','sf-tp'].forEach(function(id){var e=$(id);if(e)e.onchange=function(){var v=this.value;if(!v)return;if(v==='t'){S.src='t'}else if(v.indexOf('lv:')===0){var j=+v.slice(3);if(!lvOpen(j)){home();return askOpen(j)}S.lv=j;S.src=''}else S.src=v;home()}});
  document.querySelectorAll('[data-stp]').forEach(function(b){b.onclick=function(){S.src='tp:'+b.dataset.stp;home()}});document.querySelectorAll('[data-sfpick]').forEach(function(b){b.onclick=sfOpen});
  document.querySelectorAll('[data-mailtip]').forEach(function(b){b.onclick=function(){profOpen();setTimeout(function(){var e=document.getElementById('pf-em');if(e)e.click()},50)}});
  document.querySelectorAll('[data-sfxback]').forEach(function(b){b.onclick=function(){S.sfx=0;S.prq=null;clearInterval(prqTick);home()}});
  document.querySelectorAll('button.gm[data-mode]').forEach(function(b){b.onclick=function(){if(b.dataset.mode==='exam'){S.sfx=1;S.prq=null;home();return}if(S.src==='t')startRun(b.dataset.mode,null,null,TLIST);else if(S.src&&S.src.indexOf('tp:')===0)startRun(b.dataset.mode,null,null,S.src.slice(3));else startRun(b.dataset.mode,S.lv)}});}
async function joinClass(){var c=$('jc').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(!c)return toast('請輸入代碼');
  var d=null;try{d=await db.collection('tclasses').doc(c).get()}catch(e){}if(!d||!d.exists)return toast('找不到這個班級，請再確認代碼');
  var cs=(S.prof.classes||[]).slice();if(cs.indexOf(c)<0)cs.push(c);
  try{await pref().update({classes:cs});S.prof.classes=cs;delete S.cls[c];try{localStorage.setItem('qna_guest_name',S.prof.name)}catch(e){}toast('已加入「'+(d.data().name||c)+'」');home()}catch(e){toast('加入失敗，請稍後再試')}}

/* ====== FREECOURSE_V1796 免費課程 ======
   Quinn：練習帳號首頁的「免費課程」。華語八千詞照順序每 10 個詞一課；
   每課四步：看詞 → 翻牌 → 快問快答 → 打地鼠。等級開放照 free_to / lv_to。
   進度存在 pstudents.lessons["等級_課"] = {at, ok, n, best, times}。老師錄過的詞（tvoice）會播老師的聲音。 */
(function(){var st=document.createElement('style');st.textContent=
 '.lsn{display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:6px;max-height:232px;overflow:auto;padding:2px}'
+'.lsn button{height:44px;border:1px solid var(--line);background:#fff;border-radius:10px;font-size:14px;color:#4A5B75;cursor:pointer;font-family:inherit}'
+'.lsn button.dn{background:#EAF6EF;border-color:#BFE3CC;color:var(--ok);font-weight:700}.lsn button.nx{border:2px solid var(--p);color:var(--p);font-weight:700}'
+'.cbar{display:flex;align-items:center;gap:10px;margin:0 0 12px;flex-wrap:wrap}.cbar .go{margin-left:auto}'
+'.steps{display:flex;gap:4px;margin:0 0 14px}.steps span{flex:1;text-align:center;font-size:12.5px;padding:6px 2px;border-radius:8px;background:#EEF3FA;color:#7A8BA3}.steps span.on{background:var(--p);color:#fff;font-weight:700}.steps span.ok{background:#EAF6EF;color:var(--ok)}'
+'.wl{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 4px;text-align:left}.wl div{border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:flex;align-items:center;gap:10px}'
+'.wl b{font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;font-size:26px;font-weight:400}.wl .py{font-size:16px}.wl .sv{margin-left:auto;border:0;background:var(--ps);color:var(--p);border-radius:8px;padding:6px 9px;cursor:pointer}'
+'.fg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:6px}.fg button{height:76px;border:1px solid var(--line);border-radius:12px;background:#EEF3FA;font-size:20px;cursor:pointer;color:var(--ink);font-family:inherit;padding:2px}'
+'.fg button.up{background:#fff;border-color:var(--p)}.fg button.pp{font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;font-size:15px}.fg button.dn{background:#EAF6EF;border-color:#BFE3CC;color:var(--ok)}'
+'.ml{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:16px}.ml button{height:96px;border:0;border-radius:50% 50% 16px 16px;background:#8A5A3C;color:#fff;font-size:26px;cursor:pointer;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;box-shadow:inset 0 -10px 0 rgba(0,0,0,.18)}'
+'.ml button.r{background:var(--ok)}.ml button.w{background:var(--bad)}.fbk{margin-top:14px;padding:10px 12px;border-radius:12px;font-size:14.5px}.fbk.y{background:#EAF6EF;color:var(--ok)}.fbk.n{background:#FDECEC;color:var(--bad)}'
+'@media(max-width:560px){.wl{grid-template-columns:1fr}.fg button{height:64px;font-size:17px}.fg button.pp{font-size:12.5px}}';document.head.appendChild(st)})();
function lsnCount(j){return Math.ceil(levelItems(j).length/10)}
function lsnWords(j,k){return levelItems(j).slice(k*10,k*10+10)}
function lsnDone(j,k){var L=(S.prof&&S.prof.lessons)||{};return L[j+'_'+k]}
function lsnNext(j){var n=lsnCount(j);for(var k=0;k<n;k++)if(!lsnDone(j,k))return k;return 0}
function courseHTML(){var mo=maxOpen(),j=S.clv||0,n=lsnCount(j),nx=lsnNext(j),dn=0;for(var k=0;k<n;k++)if(lsnDone(j,k))dn++;
  return '<div class="sec" id="course"><h3>免費課程 <small>華語八千詞・每課 10 個詞・看詞 → 翻牌 → 快問快答 → 打地鼠</small></h3>'
   +'<div class="lvrow"><span>等級</span><div class="lvs">'+LVS.map(function(x,i){var o=i<=mo;return '<button type="button" class="lv clv'+(i===j?' on':'')+(o?'':' lock')+'" data-j="'+i+'">'+(o?'':'🔒 ')+x+'</button>'}).join('')+'</div></div>'
   +(n?'<div class="cbar"><span class="sub" style="margin:0">'+LVS[j]+'：一共 '+n+' 課，做完 '+dn+' 課</span><button type="button" class="go" id="cgo">'+(dn?'繼續：第 '+(nx+1)+' 課':'開始第 1 課')+'</button></div>'
     +'<div class="lsn">'+Array.apply(null,Array(n)).map(function(_,k){return '<button type="button" data-k="'+k+'" class="'+(lsnDone(j,k)?'dn':k===nx?'nx':'')+'">'+(lsnDone(j,k)?'✓':'')+(k+1)+'</button>'}).join('')+'</div>':'<p class="sub">這個等級讀不到詞</p>')+'</div>'}
function courseBind(){document.querySelectorAll('.clv').forEach(function(b){b.onclick=function(){var j=+b.dataset.j;if(!lvOpen(j))return askOpen(j);S.clv=j;home()}});
  if($('cgo'))$('cgo').onclick=function(){var j=S.clv||0;lesson(j,S.csel!=null&&S.cselLv===j?S.csel:lsnNext(j))};
  document.querySelectorAll('[data-ck]').forEach(function(b){b.onclick=function(){S.csel=+b.dataset.ck;S.cselLv=S.clv||0;home()}});
  document.querySelectorAll('.lsn button,.cl-c').forEach(function(b){b.onclick=function(){lesson(S.clv||0,+b.dataset.k)}});
  document.querySelectorAll('.cl-pg button').forEach(function(b){b.onclick=function(){S.cpg=+b.dataset.pg;S.cpgLv=S.clv||0;home()}});
  if($('cl-ask'))$('cl-ask').onclick=function(){askOpen(maxOpen()+1)}}
var LV=null;/* 這一課的狀態 */
var VCACHE={};
async function lsnVoices(ws){await Promise.all(ws.map(async function(w){if(w.h in VCACHE)return;VCACHE[w.h]='';
  try{var sn=await db.collection('tvoice').where('text','==',w.h).get();var best=null;sn.docs.forEach(function(d){var v=d.data();if(v&&v.url&&(!best||String(v.at||'')>String(best.at||'')))best=v});if(best)VCACHE[w.h]=best.url}catch(e){}}))}
function vbtn(h){return VCACHE[h]?'<button type="button" class="sv" data-v="'+esc(h)+'">🔈</button>':''}
function vplay(h){if(!VCACHE[h])return;var a=new Audio(VCACHE[h]);a.onerror=function(){toast('這台裝置播不了老師的這段錄音')};a.play().catch(function(){})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-v]');if(b)vplay(b.dataset.v)});
async function lesson(j,k){if(!lvOpen(j))return askOpen(j);var ws=lsnWords(j,k);if(!ws.length)return toast('這一課讀不到詞');
  $('stage').innerHTML='<div class="card narrow"><p class="sub">讀取中…</p></div>';await lsnVoices(ws);
  LV={j:j,k:k,ws:ws,step:0,ok:0,n:0,miss:{},t0:Date.now()};lsnLook()}
function lsnHead(){var nm=['看詞','翻牌','快問快答','打地鼠'];/* LSNHEAD_V1847 Quinn：「這裡的回首頁，又不一樣的位置」——課程上面改成跟其他練習一樣：左上 ✕、中間標題、右邊第幾步 */
  return '<div class="qtop"><button type="button" class="qx" id="lq" aria-label="離開" title="離開">✕</button><div class="qt"><b>第 '+(LV.k+1)+' 課・'+nm[LV.step]+'</b><small>免費課程・'+LVS[LV.j]+'</small></div><span class="qn">'+(LV.step+1)+' / 4</span></div>'
  +'<div class="steps">'+nm.map(function(x,i){return '<span class="'+(i===LV.step?'on':i<LV.step?'ok':'')+'">'+(i+1)+' '+x+'</span>'}).join('')+'</div>'}
function lsnBind(){$('lq').onclick=function(){if(LV.step>0&&!confirm('現在離開，這一課要從頭開始。確定嗎？'))return;LV=null;home()}}
function lsnLook(){LV.step=0;var zy=isZY();
  $('stage').innerHTML='<div class="card" style="max-width:640px;margin:0 auto">'+lsnHead()+'<p class="sub" style="margin:0 0 6px">先看一看這 10 個詞'+(Object.keys(VCACHE).some(function(h){return VCACHE[h]&&LV.ws.some(function(w){return w.h===h})})?'，有 🔈 的可以聽老師念':'')+'。看熟了再按「下一步」。</p>'
   +'<div class="wl">'+LV.ws.map(function(w){return '<div><b>'+esc(w.h)+'</b><span class="py">'+esc(sylAnswer(w))+'</span>'+vbtn(w.h)+'</div>'}).join('')+'</div>'
   +'<button class="btn" id="ln" type="button">下一步：翻牌 →</button></div>';lsnBind();$('ln').onclick=lsnFlip}
function lsnFlip(){LV.step=1;var ws=shuffle(LV.ws).slice(0,6);var cards=shuffle([].concat.apply([],ws.map(function(w){return [{k:w.h,t:w.h,p:0},{k:w.h,t:sylAnswer(w),p:1}]})));
  var open=[],dn={},lock=false,tries=0,wrong={};
  function draw(msg){$('stage').innerHTML='<div class="card" style="max-width:640px;margin:0 auto">'+lsnHead()+'<p class="sub" style="margin:0 0 6px">把漢字和它的'+(isZY()?'注音':'拼音')+'配成一對。翻了 '+tries+' 次，配好 '+Object.keys(dn).length+' / '+ws.length+' 對。</p>'
    +'<div class="fg">'+cards.map(function(c,i){var up=open.indexOf(i)>=0||dn[c.k];return '<button type="button" data-i="'+i+'" class="'+(up?'up ':'')+(c.p?'pp ':'')+(dn[c.k]?'dn':'')+'">'+(up?esc(c.t):'<i class="fg-q">?</i>')+'</button>'}).join('')+'</div>'
    +(msg||'')+(Object.keys(dn).length===ws.length?'<button class="btn" id="ln" type="button">下一步：快問快答 →</button>':'')+'</div>';lsnBind();
    document.querySelectorAll('.fg button').forEach(function(b){b.onclick=function(){tap(+b.dataset.i)}});if($('ln'))$('ln').onclick=lsnQuiz}
  function tap(i){if(lock||open.indexOf(i)>=0||dn[cards[i].k])return;open.push(i);if(open.length<2)return draw();tries++;var a=cards[open[0]],b=cards[open[1]];
    if(a.k===b.k&&a.p!==b.p){dn[a.k]=1;open=[];vplay(a.k);draw('<div class="fbk y">配對了！'+esc(a.k)+'　'+esc(sylAnswer(LV.ws.filter(function(w){return w.h===a.k})[0]))+'</div>')}
    else{lock=true;draw('<div class="fbk n">不是一對，再找找看。</div>');setTimeout(function(){open=[];lock=false;draw()},1200)}}
  draw()}
function lsnQuiz(){LV.step=2;var ws=shuffle(LV.ws),i=0,res=null,ok=0;
  var Q=ws.map(function(w,x){var others=shuffle(LV.ws.filter(function(y){return y!==w&&sylAnswer(y)!==sylAnswer(w)})).slice(0,3);
    var kind=VCACHE[w.h]&&x%3===2?'listen':x%2?'pyw':'wpy';
    if(kind==='wpy'){var o=distractors(w);return {w:w,ask:'這個詞怎麼念？',show:'<div class="hz">'+esc(w.h)+'</div>',opts:o,ans:o.indexOf(sylAnswer(w)),py:1}}
    var o2=shuffle([w].concat(others));return {w:w,ask:kind==='listen'?'聽老師念，選出你聽到的詞':'這是哪一個詞？',show:kind==='listen'?'<button type="button" class="sv" data-v="'+esc(w.h)+'" style="font-size:30px;padding:10px 24px;margin:8px 0">🔈</button>':'<div class="py" style="font-size:30px;margin:10px 0">'+esc(sylAnswer(w))+'</div>',opts:o2.map(function(y){return y.h}),ans:o2.indexOf(w),auto:kind==='listen'}});
  function draw(){var q=Q[i];$('stage').innerHTML='<div class="card narrow">'+lsnHead()+'<div class="qhead"><span>第 '+(i+1)+' / '+Q.length+' 題</span><span>答對 '+ok+'</span></div><p class="sub" style="margin:0">'+esc(q.ask)+'</p>'+q.show
    +'<div class="opts">'+q.opts.map(function(o,k){return '<button type="button" data-o="'+k+'" class="'+(res?(k===q.ans?'ok':k===res?'sel':''):'')+'"'+(q.py?' style="font-family:\'Times New Roman\',Tinos,\'BiauKai\',\'DFKai-SB\',\'標楷體\',\'LXGW WenKai TC\',\'Kaiti TC\',serif;font-size:18px"':' style="font-size:22px"')+(res!=null?' disabled':'')+'>'+esc(o)+'</button>'}).join('')+'</div>'
    +(res!=null?'<div class="fbk '+(res===q.ans?'y':'n')+'">'+(res===q.ans?'答對了！':'答錯了。')+' '+esc(q.w.h)+'　'+esc(sylAnswer(q.w))+' '+vbtn(q.w.h)+'</div><button class="btn" id="qn" type="button">'+(i+1<Q.length?'下一題 →':'下一步：打地鼠 →')+'</button>':'')+'</div>';lsnBind();
    document.querySelectorAll('.opts button').forEach(function(b){b.onclick=function(){if(res!=null)return;res=+b.dataset.o;LV.n++;if(res===q.ans){ok++;LV.ok++}else LV.miss[q.w.h]=q.w;draw()}});
    if($('qn'))$('qn').onclick=function(){i++;res=null;if(i<Q.length){draw();if(Q[i].auto)vplay(Q[i].w.h)}else lsnMole()}}
  draw();if(Q[0].auto)vplay(Q[0].w.h)}
function lsnMole(){LV.step=3;var ws=shuffle(LV.ws).slice(0,8),i=0,res=null,ok=0,opts=[];
  function q(){var w=ws[i];opts=shuffle([w].concat(shuffle(LV.ws.filter(function(y){return y!==w&&sylAnswer(y)!==sylAnswer(w)})).slice(0,2)));res=null;draw();vplay(w.h)}
  function draw(){var w=ws[i];$('stage').innerHTML='<div class="card narrow">'+lsnHead()+'<div class="qhead"><span>第 '+(i+1)+' / '+ws.length+' 隻</span><span>打中 '+ok+'</span></div><p class="sub" style="margin:0">打拿著這個詞的地鼠</p>'
    +'<div class="py" style="font-size:30px;margin:10px 0 0">'+esc(sylAnswer(w))+'</div>'+vbtn(w.h)
    +'<div class="ml">'+opts.map(function(o,k){return '<button type="button" data-m="'+k+'" class="'+(res!=null?(o===w?'r':k===res?'w':''):'')+'"'+(res!=null?' disabled':'')+'>'+esc(o.h)+'</button>'}).join('')+'</div>'
    +(res!=null?'<div class="fbk '+(opts[res]===w?'y':'n')+'">'+(opts[res]===w?'打中了！':'不是這一隻。')+' '+esc(w.h)+'　'+esc(sylAnswer(w))+'</div><button class="btn" id="mn" type="button">'+(i+1<ws.length?'下一隻 →':'看這一課的成績')+'</button>':'')+'</div>';lsnBind();
    document.querySelectorAll('.ml button').forEach(function(b){b.onclick=function(){if(res!=null)return;res=+b.dataset.m;LV.n++;if(opts[res]===w){ok++;LV.ok++}else LV.miss[w.h]=w;draw()}});
    if($('mn'))$('mn').onclick=function(){i++;if(i<ws.length)q();else lsnEnd()}}
  q()}
async function lsnEnd(){var L=LV,key=L.j+'_'+L.k,old=lsnDone(L.j,L.k)||{},miss=Object.keys(L.miss).map(function(h){return L.miss[h]});
  var rec={at:new Date().toISOString(),ok:L.ok,n:L.n,best:Math.max(old.best||0,L.n?Math.round(L.ok/L.n*100):0),times:(old.times||0)+1};
  try{var ref=pref(),FP=firebase.firestore.FieldPath,inc=FV.increment;var args=[new FP('lessons',key),rec,'total',inc(L.n),'ok',inc(L.ok),'last_at',rec.at,new FP('days',today()),inc(L.n)];
    miss.forEach(function(w){args.push(new FP('wrong',w.h,'n'),inc(1),new FP('wrong',w.h,'p'),w.p,new FP('wrong',w.h,'r'),0)});
    await ref.update.apply(ref,args);
    await ref.collection('sessions').add({at:rec.at,mode:'lesson',lv:L.j,lv_name:LVS[L.j]+' 第 '+(L.k+1)+' 課',n:L.n,ok:L.ok,dur:Math.round((Date.now()-L.t0)/1000),items:miss.map(function(w){return {h:w.h,p:w.p,a:'',ok:false}})});
    var d=await ref.get();if(d.exists)S.prof=d.data();}catch(e){toast('紀錄沒存成功（網路不穩？），成績還是看得到',3500)}
  var more=L.k+1<lsnCount(L.j);LV=null;
  $('stage').innerHTML='<div class="card narrow"><span class="chip">第 '+(L.k+1)+' 課做完了！</span><div class="big">'+L.ok+' / '+L.n+'</div><p class="sub" style="margin:0">'+(miss.length?'這幾個詞再看一下，已經收進錯題本：':'全部答對，好厲害！')+'</p>'
   +(miss.length?'<div class="res">'+miss.map(function(w){return '<div><b>'+esc(w.h)+'</b><span class="c">'+esc(sylAnswer(w))+'</span></div>'}).join('')+'</div>':'')
   +(more?'<button class="btn" id="lnx" type="button">下一課：第 '+(L.k+2)+' 課 →</button>':'')+'<button class="btn ghost" id="lag" type="button">這一課再做一次</button><button class="btn ghost" id="hm" type="button">回首頁</button></div>';
  if($('lnx'))$('lnx').onclick=function(){lesson(L.j,L.k+1)};$('lag').onclick=function(){lesson(L.j,L.k)};$('hm').onclick=home}

/* ====== 做題 ====== */
function pickItems(j,n){var all=levelItems(j).filter(function(x){return x.syls.length<=4});return shuffle(all).slice(0,n)}
function distractors(it){var out={},key=sylAnswer(it);out[key]=1;var ak=altAnswer(it);if(ak)out[ak]=1;var tries=0,res=[];
  while(res.length<3&&tries<60){tries++;var s=it.syls.map(function(x){return {base:x.base,tone:x.tone}});
    var k=Math.floor(Math.random()*s.length),t=s[k].tone;var nt=[1,2,3,4,5].filter(function(v){return v!==t});s[k].tone=nt[Math.floor(Math.random()*nt.length)];
    if(tries>20&&s.length>1){var k2=(k+1)%s.length;s[k2].tone=[1,2,3,4][Math.floor(Math.random()*4)]}
    var str=showSyls(s);if(!out[str]){out[str]=1;res.push(str)}}
  return shuffle(res.concat([key]))}
function startRun(mode,lv,fromWrong,topic){var items;
  if(topic){items=shuffle(topicItems(topic)).slice(0,window.__qn||window.__qnd||10);if(!items.length)return toast('這個主題讀不到詞')}
  else if(fromWrong){items=fromWrong.map(function(w){var it=makeItem(w.h+' '+w.p);return it&&it.ok?it:null}).filter(Boolean);if(!items.length)return toast('錯題本是空的')}
  else{items=pickItems(lv,window.__qn||window.__qnd||10);if(!items.length)return toast('這個等級的題目讀不到')}
  var qs=items.map(function(it){var q={it:it};if(mode==='choose')q.opts=distractors(it);if(mode==='pic'||mode==='listen')q.opts=shuffle([it.h].concat(shuffle(items.filter(function(x){return x.h!==it.h})).slice(0,3).map(function(x){return x.h})));if(mode==='tone'){q.k=Math.floor(Math.random()*it.syls.length)}return q});
  S.run={mode:mode,lv:(fromWrong||topic)?null:lv,wrongMode:!!fromWrong&&!topic,topic:topic||'',qs:qs,i:0,ans:[],t0:Date.now()};quiz()}
var TONE_LABEL_PY=['一聲 ˉ','二聲 ˊ','三聲 ˇ','四聲 ˋ','輕聲'],TONE_LABEL_ZY=['ˉ 一聲','ˊ 二聲','ˇ 三聲','ˋ 四聲','˙ 輕聲'];
/* QUIZUI_V1816 Quinn：「回首頁的按鈕也太醜了」「重新設計」——上面一條：左邊 ✕ 離開、中間題型、右邊題號；離開用自己的小視窗問 */
(function(){var st=document.createElement('style');st.textContent=
 '.qtop{display:flex;align-items:center;gap:12px;margin-bottom:14px}.qx{width:38px;height:38px;border-radius:50%;border:1px solid var(--line);background:#fff;color:#5B6B82;font-size:15px;cursor:pointer;flex:none;font-family:inherit}.qx:hover{background:#F3F6FB;color:var(--ink)}'
+'.qt{flex:1;text-align:center;min-width:0}.qt b{display:block;font-size:16.5px}.qt small{color:var(--mut);font-size:12.5px}'
+'.qn{flex:none;min-width:38px;text-align:center;font-size:13px;color:var(--p);background:var(--ps);border-radius:999px;padding:5px 10px;font-weight:700}'
+'.card .prog{height:8px;border-radius:9px}.opts button{transition:.12s}.opts button:hover{border-color:#B9CBE4;background:#FAFCFF}'
+'.nav .pv{border:0!important;background:none!important;color:#5B6B82!important}.nav .pv:disabled{opacity:0!important}'
+'.ql{max-width:360px}.ql .row2{display:flex;gap:10px;margin-top:18px}.ql .row2 button{flex:1;height:46px;border-radius:12px;font-family:inherit;font-size:15.5px;cursor:pointer}.ql .k{border:0;background:var(--p);color:#fff;font-weight:700}.ql .o{border:1px solid var(--line);background:#fff;color:#B23B2E}';document.head.appendChild(st)})();
function qLeave(){var m=document.createElement('div');m.className='mdl';m.innerHTML='<div class="mbox ql"><div style="font-size:34px">🚪</div><h2>要離開嗎？</h2><p class="sub">現在離開，這次的作答不會存起來。</p><div class="row2"><button type="button" class="o" id="ql-o">離開</button><button type="button" class="k" id="ql-k">繼續作答</button></div></div>';
  document.body.appendChild(m);var c=function(){m.remove()};m.onclick=function(e){if(e.target===m)c()};$('ql-k').onclick=c;$('ql-o').onclick=function(){c();home()}}
/* TONEUI_V1841 Quinn：「這些選項我感覺很醜」——聲調選項：上面畫音高的線，中間是這個音節加上聲調，下面寫幾聲；每個聲調一個顏色 */
var TN_SVG=['<svg viewBox="0 0 40 24"><path d="M6 6H34"/></svg>','<svg viewBox="0 0 40 24"><path d="M6 19L34 5"/></svg>','<svg viewBox="0 0 40 24"><path d="M6 9C12 21 20 22 26 17S32 8 34 5"/></svg>','<svg viewBox="0 0 40 24"><path d="M6 5L34 19"/></svg>','<svg viewBox="0 0 40 24"><circle cx="20" cy="14" r="3.5"/></svg>'];
/* QPIC_V1856 Quinn：「如果它是主題詞的，可以附上我上傳的照片一起嗎？」——主題詞有圖的，選拼音、聲調、打拼音的題目上面也放圖 */
function QIMG(it){return it&&it.img?'<div class="qpic"><img src="'+esc(it.img)+'" alt=""></div>':''}
/* ZYVERT_V1874 Quinn：「輕聲不是放在那裡吧？」——注音選項改成直排（跟課本一樣）：符號由上往下，聲調在右邊，輕聲點在最上面 */
function zyV(str){return '<span class="zv">'+String(str||'').trim().split(/\s+/).map(function(z){var neu=z.charAt(0)==='˙';if(neu)z=z.slice(1);var t='';if(/[ˊˇˋ]$/.test(z)){t=z.slice(-1);z=z.slice(0,-1)}var a=Array.from(z);
  return '<span class="zs-z">'+(neu?'<i class="zs-n">˙</i>':'')+a.map(function(x){return '<i>'+esc(x)+'</i>'}).join('')+(t?'<i class="zs-t" style="grid-row:'+(a.length+(neu?1:0))+'">'+t+'</i>':'')+'</span>'}).join('')+'</span>'}
(function(){var st=document.createElement('style');st.textContent='.zv{display:inline-flex;align-items:center;gap:12px;vertical-align:middle}.zv .zs-z{margin:0;color:inherit}.zv .zs-z i{font-size:21px;line-height:1.08}.zv .zs-z .zs-t{font-size:17px;margin-left:2px}.zv .zs-z .zs-n{font-size:21px;line-height:.3;margin-bottom:-1px}.tn-o .zv{gap:4px}.tn-o .zv .zs-z i{font-size:17px}.tn-o .zv .zs-z .zs-t{font-size:14px}';document.head.appendChild(st)})();
/* NOFLASH_V1874 題目的圖片一開始就先載好、解碼好，換題時不會空白一下 */
var QPRE=[];function qPreload(r){if(!r||r.__pre)return;r.__pre=1;QPRE=[];(r.qs||[]).forEach(function(q){[q.it&&q.it.img].concat((q.opts||[]).map(function(o){var x=(r.topic?topicItems(r.topic):[]).filter(function(y){return y.h===o})[0];return x&&x.img})).forEach(function(u){if(!u||QPRE.some(function(x){return x.__u===u}))return;var im=new Image();im.__u=u;im.decoding='async';im.src=u;try{im.decode().catch(function(){})}catch(e){}QPRE.push(im)})})}
function quiz(){qPreload(S.run);var r=S.run,q=r.qs[r.i],it=q.it,n=r.qs.length,last=r.i===n-1,done=r.ans.filter(function(x){return x!=null}).length,zy=isZY();
  var title=r.topic?topicTitle(r.topic):r.wrongMode?'錯題本':LVS[r.lv],mname={choose:zy?'選注音':'選拼音',tone:'聲調練習',type:zy?'打注音':'打拼音',pic:'看圖選詞',listen:'聽力練習'}[r.mode];
  var h='<div class="card narrow"'+(r.mode==='type'&&zy?' style="max-width:620px"':'')+'><div class="qtop"><button type="button" class="qx" id="back" aria-label="離開" title="離開">✕</button><div class="qt"><b>'+mname+'</b><small>'+esc(title)+'</small></div><span class="qn">'+(r.i+1)+' / '+n+'</span></div><div class="prog"><i style="width:'+(done/n*100)+'%"></i></div>'
   +(r.mode==='type'?'':'<div class="dots">'+r.qs.map(function(x,j){return '<button type="button" class="'+(j===r.i?'cur ':'')+(r.ans[j]!=null?'done':'')+'" data-j="'+j+'">'+(j+1)+'</button>'}).join('')+'</div>');
  if(r.mode==='choose'){h+='<p class="sub" style="margin:0">選出正確的'+(zy?'注音':'拼音')+'<span class="en-ex">Choose the correct '+(zy?'zhuyin':'pinyin')+'</span></p>'+QIMG(it)+'<div class="hz">'+esc(it.h)+'</div><div class="opts">'+q.opts.map(function(o,j){return '<button type="button" data-o="'+j+'" class="'+(r.ans[r.i]===o?'sel':'')+'">'+(zy?zyV(o):esc(o))+'</button>'}).join('')+'</div>'}
  if(r.mode==='pic'){h+='<p class="sub" style="margin:0">這是什麼？選出正確的詞<span class="en-ex">What is this? Choose the right word</span></p><div class="qimg"><img src="'+esc(it.img||'')+'" alt=""></div><div class="opts">'+q.opts.map(function(o,j){var oi=(r.topic?topicItems(r.topic):[]).filter(function(x){return x.h===o})[0];/* PICPY_V1829 Quinn：國小學生漢字不熟，選項下面加拼音或注音 */
    var R=rdOn();return '<button type="button" data-o="'+j+'" class="pk-o'+(r.ans[r.i]===o?' sel':'')+'">'+(oi&&R&&isZY()?zySide(oi,'zhk'):'<b>'+esc(o)+'</b>'+(oi&&R?'<small class="zhk">'+esc(sylAnswer(oi))+'</small>':''))+'</button>'}).join('')+'</div>'+rdBtn()+'<div style="display:none">'+'</div>'}
  /* LISTEN_V1858 Quinn 選了「聽力練習」——念一個詞，學生選出聽到的是哪一個；主題有圖就選圖 */
  if(r.mode==='listen'){var LI=r.qs.map(function(x){return x.it}),fi=function(h){return LI.filter(function(x){return x.h===h})[0]||(r.topic?topicItems(r.topic):[]).filter(function(x){return x.h===h})[0]};var lp=q.opts.every(function(o){var x=fi(o);return x&&x.img});
    h+='<p class="sub" style="margin:0">聽一聽，選出你聽到的詞<span class="en-ex">Listen and choose the word you hear</span></p><div class="ls-play"><button type="button" class="ls-btn" id="ls-pl" aria-label="再聽一次"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg></button><small>再聽一次</small></div>'
     +'<div class="opts ls-o'+(lp?' ls-pic':'')+'">'+q.opts.map(function(o,j){var x=fi(o);return '<button type="button" data-o="'+j+'" class="pk-o'+(r.ans[r.i]===o?' sel':'')+'">'+(lp?'<img src="'+esc(x.img)+'" alt="">':'<b>'+esc(o)+'</b>')+'</button>'}).join('')+'</div>'}
  if(r.mode==='tone'){var chars=Array.from(it.h);
    h+='<p class="sub" style="margin:0">畫線的字是第幾聲？<span class="en-ex">Which tone is the underlined character?</span></p>'+QIMG(it)+'<div class="hz">'+chars.map(function(c,j){return j===q.k?'<span class="k">'+esc(c)+'</span>':esc(c)}).join('')+'</div>'
     +'<div class="py">'+it.syls.map(function(s,j){var t=j===q.k?(zy?ZY.body(s.base):s.base.replace(/^([nl])u$/,'$1u')):(zy?ZY.syl(s.base,s.tone):markSyl(s.base,s.tone));return j===q.k?'<span class="k">'+esc(t)+'</span>':esc(t)}).join(zy?' ':' ')+'</div>'
     +'<div class="opts t5 tn-row'+(zy?' tn-zy':'')+'">'+[1,2,3,4,5].map(function(t){var sy=it.syls[q.k];return '<button type="button" data-t="'+t+'" class="tn-o tn'+t+(r.ans[r.i]===t?' sel':'')+'">'+TN_SVG[t-1]+'<b class="zhk">'+(zy?zyV(ZY.syl(sy.base,t)):esc(markSyl(sy.base,t)))+'</b><small>'+['一聲','二聲','三聲','四聲','輕聲'][t-1]+'<em class="en-ex">'+['1st tone','2nd tone','3rd tone','4th tone','neutral'][t-1]+'</em></small></button>'}).join('')+'</div>'}
  if(r.mode==='type'){var a=r.ans[r.i];
    h+='<p class="sub" style="margin:0">'+(zy?'用下面的注音鍵盤打出讀音':'打出拼音（可以用數字標聲調，例如 ni3hao3）')+'<span class="en-ex">'+(zy?'Type the zhuyin with the keyboard below':'Type the pinyin (you can use numbers for tones, e.g. ni3hao3)')+'</span></p>'+QIMG(it)+'<div class="hz">'+esc(it.h)+'</div>'
     +(zy?'<div id="zyb"><div class="zyout"></div>'+ZY.kbHTML()+'</div>':'<input class="t tin" id="tin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="打拼音">')
     +'<div id="tres" class="msg" style="text-align:center"></div>'}
  h+='<div class="nav">'+(r.mode==='type'?'<button type="button" class="pv" id="quit">結束</button><button type="button" class="nx" id="chk">確定</button>'
     :'<button type="button" class="pv" id="pv" '+(r.i?'':'disabled')+'>← 上一題</button>'+(last?'<button type="button" class="nx" id="sb">交卷</button>':'<button type="button" class="nx" id="nx"'+(r.ans[r.i]==null?' style="opacity:.45"':'')+'>下一題 →</button>'))+'</div>'
   +'</div>';
  $('stage').innerHTML=h;$('back').onclick=function(){if(!r.ans.some(function(x){return x!=null}))return home();qLeave()};
  if(r.mode==='listen'){$('ls-pl').onclick=function(){speak(it.h)};if(r.ans[r.i]==null&&r.said!==r.i){r.said=r.i;setTimeout(function(){speak(it.h)},250)}}
  /* NOAUTO_V1816 Quinn：「選完以後應該讓學生可以考慮一下，他可以自己按下一步」——選了只標起來，不自動跳 */
  if(r.mode==='choose'||r.mode==='pic'||r.mode==='listen')document.querySelectorAll('.opts button').forEach(function(b){b.onclick=function(){r.ans[r.i]=q.opts[+b.dataset.o];quiz()}});
  if(r.mode==='tone')document.querySelectorAll('.opts button').forEach(function(b){b.onclick=function(){r.ans[r.i]=+b.dataset.t;quiz()}});
  document.querySelectorAll('.dots button').forEach(function(b){b.onclick=function(){r.i=+b.dataset.j;quiz()}});
  if($('pv'))$('pv').onclick=function(){if(r.i){r.i--;quiz()}};
  if($('nx'))$('nx').onclick=function(){if(r.ans[r.i]==null)return toast('先選一個答案');r.i++;quiz()};
  if($('sb'))$('sb').onclick=function(){var miss=r.qs.filter(function(x,j){return r.ans[j]==null}).length;if(miss)return toast('還有 '+miss+' 題沒做，可以點上面的數字回去');finish()};
  if(r.mode==='type'){var zk=null,checked=false;
    if(zy)zk=ZY.attach($('zyb'),{onEnter:function(){$('chk').click()}});else{$('tin').focus();$('tin').onkeydown=function(e){if(e.key==='Enter')$('chk').click()};/* TPREV_V2293 Quinn 選 6：打數字聲調時，下面馬上顯示變成什麼 */(function(){var pv=document.createElement('div');pv.className='tin-pv';$('tin').insertAdjacentElement('afterend',pv);$('tin').oninput=function(){var v=$('tin').value.trim();if(!/[1-5]/.test(v)){pv.textContent='';return}try{var A=parsePinyin(v);pv.innerHTML='你打的是：<b>'+esc(A.map(function(a){return markSyl(a.base,a.tone)}).join(''))+'</b>'}catch(x){pv.textContent=''}}})()}
    $('quit').onclick=function(){if(r.ans.filter(function(x){return x!=null}).length)finish();else home()};
    $('chk').onclick=function(){if(checked){r.i++;if(r.i>=n)return finish();return quiz()}
      var good,shown;
      if(zy){var res=ZY.check(zk.keys(),it.syls);if(!res)return toast('請先打注音');good=res.ok;r.ans[r.i]={v:zk.text(),ok:good};zk.lock(true)}
      else{var v=$('tin').value.trim();if(!v)return toast('請先打拼音');var A=parsePinyin(v);
        good=A.length===it.syls.length&&A.every(function(a,j){var s=it.syls[j];return (a.base===s.base&&(a.tone===s.tone||a.tone===s.alt))||(s.altb&&a.base===s.altb&&a.tone===s.altt)});r.ans[r.i]={v:v,ok:good};$('tin').disabled=true}
      checked=true;$('tres').className='msg'+(good?' ok':'');$('tres').innerHTML=(good?'✓ 答對了':'✗ 正確答案：'+esc(sylAnswer(it)))+altNote(it);
      $('chk').textContent=last?'看成績':'下一題 →';$('quit').textContent='結束'}}}
function altNote(it){if(!it.syls.some(function(x){return x.altb}))return '';var zy=function(ss){return window.ZY?ss.map(function(x){return ZY.syl(x.base,x.tone)}).join(' '):''};var B=it.syls.map(function(x){return x.altb?{base:x.altb,tone:x.altt}:x});return '<br><small>兩種讀法都對：'+esc(sylAnswer(it))+'（'+zy(it.syls)+'）／'+esc(showSyls(B))+'（'+zy(B)+'）</small>'}
function altAnswer(it){if(!it.syls.some(function(s){return s.alt!=null||s.altb}))return null;return showSyls(it.syls.map(function(s){return s.altb?{base:s.altb,tone:s.altt}:{base:s.base,tone:s.alt!=null?s.alt:s.tone}}))}
function isRight(q,a,mode){if(a==null)return false;if(mode==='pic'||mode==='listen')return a===q.it.h;if(mode==='choose')return a===sylAnswer(q.it)||a===altAnswer(q.it);if(mode==='tone'){var s=q.it.syls[q.k];return a===s.tone||a===s.alt}return !!a.ok}
async function finish(){var r=S.run,mode=r.mode,dur=Math.round((Date.now()-r.t0)/1000),zy=isZY();
  var qs=r.qs.filter(function(q,j){return r.ans[j]!=null}),ok=0,wrong=[],right=[];
  r.qs.forEach(function(q,j){if(r.ans[j]==null)return;var g=isRight(q,r.ans[j],mode);if(g){ok++;right.push(q)}else wrong.push(q)});
  var n=qs.length;try{if(r.topic&&n)tSave(r.topic,n,ok)}catch(e){}
  /* 存紀錄 */
  try{var ref=pref(),inc=FV.increment,args=[];var FP=firebase.firestore.FieldPath;
    args.push('total',inc(n),'ok',inc(ok),'last_at',new Date().toISOString(),new FP('days',today()),inc(n));
    wrong.forEach(function(q){args.push(new FP('wrong',q.it.h,'n'),inc(1),new FP('wrong',q.it.h,'p'),q.it.p,new FP('wrong',q.it.h,'r'),0)});
    var W=S.prof.wrong||{};right.forEach(function(q){var w=W[q.it.h];if(!w)return;if((w.r||0)+1>=2)args.push(new FP('wrong',q.it.h),FV.delete());else args.push(new FP('wrong',q.it.h,'r'),inc(1))});
    await ref.update.apply(ref,args);
    await ref.collection('sessions').add({at:new Date().toISOString(),mode:mode,lv:r.lv,lv_name:r.topic?topicTitle(r.topic):r.lv==null?'錯題本':LVS[r.lv],n:n,ok:ok,dur:dur,
      items:r.qs.map(function(q,j){var a=r.ans[j];return a==null?null:{h:q.it.h,p:q.it.p,a:mode==='type'?a.v:mode==='tone'?('第'+q.k+'字 '+a+'聲'):a,ok:isRight(q,a,mode)}}).filter(Boolean)});
    var d=await ref.get();if(d.exists)S.prof=d.data();}
  catch(e){toast('紀錄沒存成功（網路不穩？），成績還是看得到',3500)}
  S.run=null;
  /* RESULT_V1840 Quinn：做完的結果頁——星星、答錯的詞再看一次、再練錯的 */
  var pct=n?ok/n:0,st=ok===0?0:pct>=0.9?3:pct>=0.6?2:1,stk=r.topic&&r.topic!==TLIST&&r.topic!==MIX&&n>=5&&ok===n,newStk=false;
  if(stk){var had=stickers()[r.topic];if(!had){newStk=true;try{var FP2=firebase.firestore.FieldPath;await pref().update(new FP2('stickers',r.topic),new Date().toISOString());S.prof.stickers=Object.assign({},S.prof.stickers||{});S.prof.stickers[r.topic]=new Date().toISOString()}catch(e){newStk=false}}}
  var MSG=['別擔心，再試一次就會更好','加油！錯的詞再練一次','很不錯！再練一下就更好了','太棒了！'+(ok===n?'全部答對':'幾乎全對')];
  $('stage').innerHTML='<div class="card narrow rs"><div class="rs-stars">'+[0,1,2].map(function(i){return '<span class="'+(i<st?'on':'')+'" style="animation-delay:'+(i*.18)+'s">★</span>'}).join('')+'</div>'
   +'<div class="rs-score"><b>'+ok+'</b><span>/ '+n+'</span></div><p class="rs-msg">'+MSG[st]+'</p>'+regNote()
   +(newStk?'<div class="rs-stk"><div class="rs-si">'+stkImg(r.topic)+'</div><div><b>拿到「'+esc(r.topic)+'」貼紙！</b><small>到「主題生詞」看你收集的貼紙</small></div></div>':'')
   +(wrong.length?'<div class="rs-lab">這些詞再看一次<small>按一下可以聽・已經收進錯題本</small></div><div class="rs-wr">'+wrong.map(function(q,k){return '<div data-say="'+esc(q.it.h)+'" style="--wb:'+TQ_BG[k%TQ_BG.length]+'">'+(q.it.img?'<img src="'+q.it.img+'" alt="">':'')+pyzy(q.it)+tqMean(r.topic,q.it.h)+(function(){/* RSANS_V2293 Quinn 選 7：結果頁顯示學生自己的答案 */var a=r.ans[r.qs.indexOf(q)];if(a==null)return '';var s=mode==='type'?(a&&a.v):mode==='tone'?('第'+(q.k+1)+'個字選了 '+a+' 聲'):a;return s?'<small class="rs-ya">你答：'+esc(String(s))+'</small>':''})()+'</div>'}).join('')+'</div>':'')
   +'<div class="rs-btns">'+(wrong.length?'<button class="btn" id="rs-wr" type="button">再練錯的 '+wrong.length+' 個</button>':'')+'<button class="btn'+(wrong.length?' ghost':'')+'" id="again" type="button">再練一次</button><button class="btn ghost" id="hm" type="button">回首頁</button></div></div>';
  if(wrong.length)preVoices(wrong.map(function(q){return q.it}));
  if($('rs-wr'))$('rs-wr').onclick=function(){var m2=(mode==='pic'||mode==='listen')&&wrong.length<4?'choose':mode;startRun(m2,null,wrong.map(function(q){return {h:q.it.h,p:q.it.p}}))};
  $('again').onclick=function(){if(r.topic)startRun(mode,null,null,r.topic);else if(r.wrongMode)startRun('choose',null,wrongList().slice(0,10));else startRun(mode,r.lv)};$('hm').onclick=home}


/* MEAN_V1874 Quinn：「能不能新增意思在下面。目前可以先預設全部的意思是英文」——主題詞卡、結果頁的詞下面加英文意思 */
var TEN={"大象":"elephant","長頸鹿":"giraffe","鴨子":"duck","青蛙":"frog","烏龜":"turtle","家":"home","動物園":"zoo","便利商店":"convenience store","夜市":"night market","電影院":"movie theater","走路":"to walk","坐":"to sit","哭":"to cry","笑":"to laugh","買":"to buy","拍球":"to bounce a ball","脖子":"neck","肩膀":"shoulder","手指":"finger","腿":"leg","圍巾":"scarf","手套":"gloves","短褲":"shorts","雨衣":"raincoat","草莓":"strawberry","鳳梨":"pineapple","檸檬":"lemon","奇異果":"kiwi","咖啡色":"brown","粉紅色":"pink","紫色":"purple","橘色":"orange","粥":"congee; rice porridge","餅乾":"cookie","三明治":"sandwich","牛肉麵":"beef noodle soup","炒飯":"fried rice","女兒":"daughter","兒子":"son","阿姨":"aunt","叔叔":"uncle","爸爸":"dad","媽媽":"mom","哥哥":"older brother","姊姊":"older sister","弟弟":"younger brother","妹妹":"younger sister","爺爺":"grandpa","奶奶":"grandma","寶寶":"baby","家人":"family","飯":"rice; meal","麵":"noodles","麵包":"bread","餃子":"dumplings","包子":"steamed bun","蛋":"egg","蛋糕":"cake","漢堡":"hamburger","湯":"soup","冰淇淋":"ice cream","蘋果":"apple","香蕉":"banana","西瓜":"watermelon","葡萄":"grapes","橘子":"tangerine","芒果":"mango","梨":"pear","桃子":"peach","櫻桃":"cherry","水":"water","茶":"tea","咖啡":"coffee","牛奶":"milk","果汁":"juice","可樂":"cola","奶茶":"milk tea","汽水":"soda","豆漿":"soy milk","狗":"dog","貓":"cat","魚":"fish","鳥":"bird","牛":"cow","馬":"horse","豬":"pig","羊":"sheep","雞":"chicken","兔子":"rabbit","老虎":"tiger","熊貓":"panda","老鼠":"rat; mouse","龍":"dragon","蛇":"snake","猴子":"monkey","晴天":"sunny day","下雨":"to rain","下雪":"to snow","颱風":"typhoon","太陽":"sun","雲":"cloud","風":"wind","傘":"umbrella","春天":"spring","夏天":"summer","秋天":"autumn","冬天":"winter","零":"zero","一":"one","二":"two","三":"three","四":"four","五":"five","六":"six","七":"seven","八":"eight","九":"nine","十":"ten","百":"hundred","早上":"morning","中午":"noon","下午":"afternoon","晚上":"evening; night","昨天":"yesterday","今天":"today","明天":"tomorrow","現在":"now","年":"year","星期":"week","小時":"hour","分鐘":"minute","學校":"school","醫院":"hospital","餐廳":"restaurant","圖書館":"library","銀行":"bank","郵局":"post office","公園":"park","商店":"store","飯店":"hotel","車站":"station","飛機場":"airport","超級市場":"supermarket","吃":"to eat","看":"to look; to watch","聽":"to listen","說":"to speak","寫":"to write","喝":"to drink","跑":"to run","睡覺":"to sleep","洗澡":"to take a bath","唱歌":"to sing","游泳":"to swim","跳":"to jump","高興":"happy","累":"tired","舒服":"comfortable","緊張":"nervous","難過":"sad","生氣":"angry","擔心":"worried","無聊":"bored","害怕":"scared","驚訝":"surprised","紅色":"red","藍色":"blue","黃色":"yellow","綠色":"green","白色":"white","黑色":"black","灰色":"gray","頭":"head","眼睛":"eye","耳朵":"ear","鼻":"nose","嘴巴":"mouth","臉":"face","頭髮":"hair","手":"hand","腳":"foot","肚子":"belly","牙齒":"tooth","衣服":"clothes","褲子":"pants","裙子":"skirt","鞋子":"shoes","襪子":"socks","帽子":"hat","外套":"jacket","毛衣":"sweater","襯衫":"shirt","眼鏡":"glasses","書":"book","筆":"pen","鉛筆":"pencil","尺":"ruler","書包":"school bag","本子":"notebook","書桌":"desk","椅子":"chair","黑板":"blackboard","剪刀":"scissors","電腦":"computer","汽車":"car","公共汽車":"bus","火車":"train","捷運":"MRT; metro","飛機":"airplane","船":"boat","腳踏車":"bicycle","摩托車":"motorcycle","計程車":"taxi"};
var TEN_T={'12生肖':{'牛':'ox','羊':'goat','老鼠':'rat','雞':'rooster'}};
function tqMean(tp,h){var m=(TEN_T[tp]&&TEN_T[tp][h])||TEN[h];return m?'<em class="tq-en" lang="en">'+esc(m)+'</em>':''}
/* LGFIT_V1874 Quinn：「這裡，換英文就很奇怪了」——英文、越南文時練習按鈕改成圖示在上、字在下，字才放得下 */
try{document.body.classList.add('lg-'+(localStorage.getItem('qna_ui_lang')||'zh'))}catch(e){document.body.classList.add('lg-zh')}
(function(){var st=document.createElement('style');st.textContent=
 '.tq-en{display:block;font-style:normal;font-size:12px;line-height:1.25;color:#7A8BA3;margin-top:2px;text-align:center;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 4px}.rs-wr .tq-en{font-size:11.5px}'
 +'body.lg-en .tq-modes .tq-m,body.lg-vi .tq-modes .tq-m{flex-direction:column!important;gap:6px!important;padding:10px 6px!important;text-align:center!important}body.lg-en .tq-m b,body.lg-vi .tq-m b{font-size:14px!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;line-height:1.4!important;text-align:center}body.lg-en .tq-m span,body.lg-vi .tq-m span{align-items:center;overflow:visible!important}'
 /* Quinn：「這裡漢字也請不要用現在這個字體，很醜」——注音學生的選項、詞卡：漢字用跟網站一樣的字，只有注音用標楷體 */
 +'.zs-c>b{font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif!important}';
 document.head.appendChild(st)})();
/* RUBY_V1873 Quinn：「老師可以選擇這個班級是否會顯示注音或是拼音給學生在字旁邊。因爲有些學生讀題目的時候會有點困難」
   班級設定 tclasses.ruby：''＝不標、'py'＝拼音、'zy'＝注音。學生在任何一個班打開了，題目說明、按鈕、標題的中文字就標讀音（只在介面語言是中文時）。
   要學的詞（題目的漢字、選項、詞卡）不另外標，免得洩漏答案。 */
function rbMode(){var L='zh';try{L=localStorage.getItem('qna_ui_lang')||'zh'}catch(e){}if(L!=='zh'||!S.prof)return '';
  var cs=(PV&&PV.pc)?[PV.pc]:(S.prof.classes||[]);for(var i=0;i<cs.length;i++){var c=S.cls&&S.cls[cs[i]];if(!c)continue;/*RBDEF_V1906 Quinn：「預設是兩個一起出現」*/if(c.ruby===undefined||c.ruby===null)return 'pz';if(c.ruby==='py'||c.ruby==='zy'||c.ruby==='pz')return c.ruby}return ''}
var RB_SEL='.kw-t,.kw-s,.ks-card h3,.ks-n,.ks-tip,.ks-end b,.kd-h h3,.kd-tp b,.kd-g b,.kd-top h2,.hm-q,.hm-pk b,.hm-pk small,.hm-ph h3,.hm-ph>small,.hm-tp b,.tq-back,.tq-tt h3,.tq-lab b,.tq-lab small,.tq-m b,.tq-m small,.qt b,.qt small,p.sub,.nav button,.ls-play small,.tn-o small,.rs-msg,.rs-lab,.rs-btns .btn,.sf-again,.fl-tw small';
/* RBTD_V1934 Quinn：「太亂了吧?」——上面「今天的目標」小卡不標讀音（字太小、擠在一起） */
var RB_NO='.hz,.tq-w,.pk-o b,.sf-wd,rb-w,svg,input,textarea,select,.zs,.zhk,.py';
var rbLoading=0;
function rbSyl(p){var m=/^([a-zü]+)([1-5])$/.exec(p||'');return m?{base:m[1],tone:+m[2]}:null}
function rbRun(r){var D=window.RBD,out=[],i=0;while(i<r.length){var hit=null;for(var L=Math.min(16,r.length-i);L>1;L--){var k=r.substr(i,L);if(D.p[k]){hit=k;break}}
    if(hit){D.p[hit].split(' ').forEach(function(p,j){out.push([hit.charAt(j),p])});i+=hit.length}else{out.push([r.charAt(i),D.c[r.charAt(i)]||'']);i++}}return out}
function rbChar(c,p,md){var s=rbSyl(p);if(!s)return esc(c);
  if(md==='py')return '<ruby class="rb">'+esc(c)+'<rt>'+esc(markSyl(s.base,s.tone))+'</rt></ruby>';
  if(md==='pz')return '<rb-p class="rbpz"><rb-y><rb-s>'+esc(markSyl(s.base,s.tone))+'</rb-s></rb-y>'+rbChar(c,p,'zy')+'</rb-p>';
  if(!window.ZY)return esc(c);var z=ZY.syl(s.base,s.tone),neu=z.charAt(0)==='˙';if(neu)z=z.slice(1);var t='';if(/[ˊˇˋ]$/.test(z)){t=z.slice(-1);z=z.slice(0,-1)}var zs=Array.from(z);
  return '<rb-c class="rbz">'+esc(c)+'<rb-z class="rbz-z">'+(neu?'<rb-i class="n">˙</rb-i>':'')+zs.map(function(x){return '<rb-i>'+x+'</rb-i>'}).join('')+(t?'<rb-i class="t" style="grid-row:'+(zs.length+(neu?1:0))+'">'+t+'</rb-i>':'')+'</rb-z></rb-c>'}
function rbNode(n,md){var t=n.nodeValue;if(!/[㐀-鿿]/.test(t))return;var h=t.split(/([㐀-鿿]+)/).map(function(x,i){return i%2?rbRun(x).map(function(a){return rbChar(a[0],a[1],md)}).join(''):(md==='pz'&&x.trim()?'<rb-p class="rbpz"><rb-y><rb-s>&nbsp;</rb-s></rb-y><rb-c class="rbz">'+esc(x)+'</rb-c></rb-p>':esc(x))}).join('');
  var sp=document.createElement('rb-w');sp.innerHTML=h;n.parentNode.replaceChild(sp,n)}
function rbApply(){var md=rbMode();document.body.classList.toggle('rb-on',!!md);document.body.classList.toggle('rb-zy',md==='zy');if(!md)return;
  if(!window.RBD){if(!rbLoading){rbLoading=1;var sc=document.createElement('script');sc.src='ruby-dict.js?v=1930';sc.onload=function(){rbSched()};document.head.appendChild(sc)}return}
  document.querySelectorAll(RB_SEL).forEach(function(el){if(el.closest('rb-w'))return;var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),ns=[],n;
    while((n=w.nextNode())){var p=n.parentElement;if(!p||p.closest('rb-w')||p.closest(RB_NO))continue;ns.push(n)}ns.forEach(function(x){rbNode(x,md)})})}
var rbT=0;function rbSched(){if(rbT)return;rbT=requestAnimationFrame(function(){rbT=0;try{rbApply()}catch(e){}})}
try{new MutationObserver(rbSched).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){}
(function(){var st=document.createElement('style');st.textContent='rb-p.rbpz{display:inline-flex;flex-direction:column;align-items:flex-start;vertical-align:top;margin:0 .12em;line-height:1.15}rb-p.rbpz>rb-y{display:flex;justify-content:center;width:1em;margin-bottom:.1em;white-space:nowrap;overflow:visible}rb-p.rbpz rb-s{display:block;font-size:max(9px,.42em);line-height:1.2;opacity:.7;font-weight:400;letter-spacing:0;font-family:"Times New Roman",Tinos,serif}rb-p.rbpz .rbz{margin-right:0;height:1.6em;align-items:center}rb-p.rbpz .rbz-z{line-height:.98;margin-left:.08em}'+
 'ruby.rb{ruby-position:over;ruby-align:center;margin:0 .12em}ruby.rb rt{font-size:max(9px,.5em);color:inherit;opacity:.7;font-weight:400;font-style:normal;letter-spacing:0;line-height:1.1;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif}'
 +'.rbz{display:inline-flex;align-items:center;vertical-align:middle;margin-right:1px}.rbz-z{display:inline-grid;grid-template-columns:auto auto;align-items:center;margin-left:1px;font-size:max(9px,.46em);line-height:1.02;color:inherit;opacity:.75;font-weight:400;font-family:"Times New Roman",Tinos,"BiauKai","DFKai-SB","標楷體","TW-Kai","LXGW WenKai TC","Kaiti TC",serif}.rbz-z rb-i{display:block;font-style:normal;grid-column:1;text-align:center}.rbz-z rb-i.t{grid-column:2;align-self:end;margin-left:1px}.rbz-z rb-i.n{line-height:.6}'
 /* 標了讀音，字會變高：原本「一行、超出就省略」的地方放開 */
 +'body.rb-on .hm-pk b,body.rb-on .hm-pk small,body.rb-on .qt b,body.rb-on .qt small,body.rb-on .gm b,body.rb-on .gm small,body.rb-on .hm-tp b{overflow:visible!important;text-overflow:clip!important;line-height:1.9}body.rb-on .hm-pk b,body.rb-on .hm-pk small,body.rb-on .hm-tp b,body.rb-on .rs-btns .btn{white-space:normal!important}body.rb-on .hm-pk>button{min-width:0}body.rb-on .tq-m b,body.rb-on .tq-m small,body.rb-on .nav button{white-space:nowrap!important;word-break:keep-all}body.rb-on .tq-modes .tq-m.tq-m:nth-child(n):nth-child(n){grid-column:auto!important}body.rb-on .tq-m>span{min-width:max-content}body.rb-on .tq-modes{grid-template-columns:repeat(3,1fr)!important}@media(max-width:760px){body.rb-on .tq-modes{grid-template-columns:repeat(2,1fr)!important}}'
 +'body.rb-on p.sub,body.rb-on .hm-q,body.rb-on .tq-lab,body.rb-on .hm-ph small,body.rb-on .rs-msg,body.rb-on .td-t small{line-height:2}body.rb-zy p.sub,body.rb-zy .hm-q{line-height:1.6}';
 document.head.appendChild(st)})();
/* TMAST_V2290 Quinn 選 3：每個主題的熟練度（答對率＋星星），記在這台裝置 */
function tKey(){return 'qna_tstat_'+((S.user&&S.user.uid)||'x')}
function tStat(){var o={};try{o=JSON.parse(localStorage.getItem(tKey())||'{}')||{}}catch(e){}var c=(S.prof&&S.prof.tstat)||{};Object.keys(c).forEach(function(k){if(c[k]&&(!o[k]||(+c[k].n||0)>(+o[k].n||0)))o[k]=c[k]});return o}
function tSave(tp,n,ok){var o=tStat(),x=o[tp]||{n:0,ok:0};x.n+=n;x.ok+=ok;x.at=new Date().toISOString();var h=(x.h||[]).concat([Math.round(ok/n*100)]).slice(-5);x.h=h;o[tp]=x;try{localStorage.setItem(tKey(),JSON.stringify(o))}catch(e){}/* TSYNC_V2292 Quinn：「請幫我做紀錄下來」——主題熟練度、每天目標也存到帳號（代碼學生回報給老師） */try{S.prof.tstat=S.prof.tstat||{};S.prof.tstat[tp]=x;if(!S.preview)pref().update(new firebase.firestore.FieldPath('tstat',tp),x).catch(function(){})}catch(e){}}
function tmBar(tp,cnt){var x=tStat()[tp];if(!x||!x.n)return '<span class="tm-b tm-0">還沒練</span>';var h=x.h&&x.h.length?x.h:[Math.round(x.ok/x.n*100)];var acc=Math.round(h.reduce(function(a,b){return a+b},0)/h.length);var st=(x.n>=Math.max(10,cnt)&&acc>=90)?3:acc>=70?2:1;return '<span class="tm-b" title="最近幾次平均答對 '+acc+'%・共練 '+x.n+' 題"><em>'+'★★★'.slice(0,st)+'<u>'+'★★★'.slice(st)+'</u></em><span class="tm-t"><span class="tm-f" style="width:'+acc+'%"></span></span>'+acc+'%</span>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-gset]');if(!b)return;e.preventDefault();e.stopPropagation();var w=document.createElement('div');w.className='gs-dlg';w.innerHTML='<div class="gs-b"><h3>每天想練幾題？</h3><div class="gs-o">'+[10,20,30,50,100].map(function(v){return '<button type="button" data-gv="'+v+'"'+(v===GOAL?' class="on"':'')+'>'+v+' 題</button>'}).join('')+'</div><button type="button" class="gs-x">取消</button></div>';document.body.appendChild(w);w.onclick=function(ev){var v=ev.target.closest('[data-gv]');if(v){GOAL=+v.getAttribute('data-gv');try{localStorage.setItem('qna_goal',String(GOAL))}catch(x){}try{S.prof.goal=GOAL;if(!S.preview)pref().update({goal:GOAL}).catch(function(){})}catch(x){}w.remove();home();return}if(ev.target===w||ev.target.closest('.gs-x'))w.remove()}},true);
(function(){var st=document.createElement('style');st.textContent='.td-gset{border:1px solid #DCE5F0;background:#fff;color:#1E4C86;border-radius:999px;padding:1px 9px;font:inherit;font-size:12px;margin-left:6px;cursor:pointer;vertical-align:middle}.gs-dlg{position:fixed;inset:0;background:rgba(15,25,45,.35);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px}.gs-b{background:#fff;border-radius:18px;padding:22px;max-width:360px;width:100%;text-align:center}.gs-b h3{margin:0 0 14px}.gs-o{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.gs-o button{border:1.5px solid #DCE5F0;background:#fff;border-radius:999px;padding:8px 16px;font:inherit;font-size:15px;cursor:pointer}.gs-o button.on{background:#1E4C86;border-color:#1E4C86;color:#fff}.gs-x{margin-top:14px;border:0;background:none;color:#6B7A90;font:inherit;cursor:pointer}.tm-b{display:flex;align-items:center;gap:5px;justify-content:center;font-size:12px;color:#1E4C86;margin-top:4px;font-style:normal}.tm-b em{font-style:normal;color:#E0A800;letter-spacing:-1px}.tm-b em u{text-decoration:none;color:#D5DCE6}.tm-b .tm-t{display:inline-block!important;width:40px!important;height:5px!important;border-radius:9px;background:#E3EAF3!important;overflow:hidden;margin:0!important;padding:0!important;box-shadow:none!important}.tm-b .tm-f{display:block!important;height:100%!important;background:#1E4C86!important;margin:0!important}.tm-b em{font-size:12px!important;width:auto!important;height:auto!important;background:none!important}/* TMFIX_V2291 */.tm-0{color:#9AA7B8}.qn-note{width:100%;font-size:13px;color:#1E4C86;background:#EEF3FA;border-radius:10px;padding:6px 10px}';document.head.appendChild(st)})();
window.__L={S:S,topicItems:topicItems,TLIST:TLIST};
(function(){var st=document.createElement('style');st.textContent='.tin-pv{text-align:center;margin:6px 0 0;font-size:15px;color:#5B6B80;min-height:22px}.tin-pv b{color:#1E4C86;font-size:20px;margin-left:4px}.rs-ya{display:block;margin-top:4px;font-size:12px;color:#9A3B3B}';document.head.appendChild(st)})();
/* PLUS_V2294 Quinn 選 2–7：老師設定全班目標／題數、我的進步、60 秒挑戰、本週排行、加到手機桌面 */
function clsIds(){var cs=(S.prof&&S.prof.classes||[]).slice();if(S.guest){var g=gGet('qna_gcls');if(g&&cs.indexOf(g)<0)cs.push(g)}return cs}
function clsDef(k){var cs=clsIds();for(var i=0;i<cs.length;i++){var x=S.cls&&S.cls[cs[i]];if(x&&!x.gone&&x[k])return x[k]}return null}
setInterval(function(){try{window.__qnd=+clsDef('qn_def')||0}catch(e){}},800);
function wkId(){var d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function wkCount(){var days=(S.prof&&S.prof.days)||{},n=0,k=(new Date().getDay()+6)%7;for(var i=0;i<=k;i++)n+=+days[dayStr(i)]||0;return Math.round(n)}
function myRk(){return S.guest?('g_'+gDev()):('u_'+(S.user&&S.user.uid))}
var _rkT=0;function rkPush(){if(S.preview||!S.prof||!S.user||Date.now()-_rkT<15000)return;_rkT=Date.now();clsIds().forEach(function(c){var x=S.cls&&S.cls[c];if(!x||!x.rank_on)return;try{db.collection('trank').doc(c).collection('w').doc(myRk()).set({name:String(S.prof.name||'同學').slice(0,40),wk:wkId(),n:wkCount(),at:new Date().toISOString()}).catch(function(){})}catch(e){}})}
function rkName(nm,mode){nm=String(nm||'同學');return mode==='first'?nm.slice(0,1)+'○'.repeat(Math.max(1,Math.min(3,nm.length-1))):nm}
function rkShow(){var td=document.querySelector('.hm-td');if(!td||document.getElementById('rk-box'))return;var c=clsIds().filter(function(c){var x=S.cls&&S.cls[c];return x&&!x.gone&&x.rank_on})[0];if(!c)return;var x=S.cls[c],box=document.createElement('div');box.id='rk-box';box.className='rk-box';box.innerHTML='<div class="rk-h"><b>🏆 本週排行</b><small>'+esc(x.name||c)+'・這週練最多題的前 5 名，每週一重新開始</small></div><div class="rk-l">讀取中…</div>';td.insertAdjacentElement('afterend',box);var me=myRk(),myN=String(S.prof&&S.prof.name||'').replace(/\s+/g,'').toLowerCase();
 db.collection('trank').doc(c).collection('w').where('wk','==',wkId()).get().then(function(q){var m={};q.docs.forEach(function(d){var v=d.data(),k=String(v.name||'').replace(/\s+/g,'').toLowerCase()||d.id;if(!m[k]||(+v.n||0)>m[k].n)m[k]={name:v.name,n:+v.n||0}});if(!S.preview&&myN){var wc=wkCount();if(!m[myN]||wc>m[myN].n)m[myN]={name:S.prof.name,n:wc}}var a=Object.keys(m).map(function(k){return {k:k,name:m[k].name,n:m[k].n}}).filter(function(o){return o.n>0}).sort(function(p,q){return q.n-p.n}).slice(0,5);var L=box.querySelector('.rk-l');if(!a.length){L.innerHTML='<p class="rk-e">這週還沒有人練習，第一名就是你！</p>';return}var MD=['🥇','🥈','🥉','4','5'];L.innerHTML=a.map(function(o,i){return '<div class="rk-r'+(o.k===myN?' me':'')+'"><i>'+MD[i]+'</i><span>'+esc(rkName(o.name,x.rank_name))+(o.k===myN?' <em>（你）</em>':'')+'</span><b>'+o.n+' 題</b></div>'}).join('')}).catch(function(){var L=box.querySelector('.rk-l');if(L)L.textContent='排行榜暫時讀不到'})}
function wkStats(){var days=(S.prof&&S.prof.days)||{},k0=(new Date().getDay()+6)%7,W=[];for(var w=0;w<4;w++){var n=0,act=0,mon=k0+7*w;for(var i=0;i<7;i++){var ago=mon-i;if(ago<0)continue;var v=+days[dayStr(ago)]||0;n+=v;if(v)act++}W.push({n:n,act:act,mon:mon})}return W}
async function progOpen(){var p=S.prof||{},W=wkStats(),LB=['這週','上週','2 週前','3 週前'],mx=Math.max.apply(null,W.map(function(w){return w.n}).concat([1]));var acc=[null,null,null,null];
 try{var since=new Date();since.setHours(0,0,0,0);since.setDate(since.getDate()-W[3].mon);var ref=pref();if(ref&&ref.collection&&!S.guest&&!S.preview){var q=await ref.collection('sessions').where('at','>=',since.toISOString()).get();var A=[[0,0],[0,0],[0,0],[0,0]];q.docs.forEach(function(d){var v=d.data(),t=new Date(v.at),ago=Math.floor((new Date(today()+'T00:00:00')-new Date(t.getFullYear(),t.getMonth(),t.getDate()))/864e5),k0=(new Date().getDay()+6)%7,w=ago<=k0?0:Math.floor((ago-k0-1)/7)+1;if(w>=0&&w<4&&+v.n){A[w][0]+=+v.n;A[w][1]+=+v.ok||0}});acc=A.map(function(a){return a[0]?Math.round(a[1]/a[0]*100):null})}}catch(e){}
 var ts=tStat(),tk=Object.keys(ts).filter(function(k){return ts[k]&&ts[k].n}).map(function(k){var x=ts[k],h=x.h&&x.h.length?x.h:[Math.round(x.ok/x.n*100)];return [k,Math.round(h.reduce(function(a,b){return a+b},0)/h.length),x.n]}).sort(function(a,b){return b[1]-a[1]});
 var tot=+p.total||0,ok=+p.ok||0,w=document.createElement('div');w.className='gs-dlg';w.innerHTML='<div class="gs-b pg-b"><h3>📈 我的進步</h3><div class="pg-sum"><div><b>'+tot+'</b><small>總共練了幾題</small></div><div><b>'+(tot?Math.round(ok/tot*100)+'%':'—')+'</b><small>答對率</small></div><div><b>'+Object.keys(p.days||{}).length+'</b><small>練習天數</small></div><div><b>'+(+p.blitz_best||0)+'</b><small>60 秒最佳</small></div></div>'
  +'<div class="pg-lab">最近 4 週</div><div class="pg-wk">'+W.map(function(x,i){return '<div class="pg-r"><span>'+LB[i]+'</span><i><s style="width:'+Math.round(x.n/mx*100)+'%"></s></i><b>'+x.n+' 題</b><small>'+x.act+' 天'+(acc[i]!=null?'・答對 '+acc[i]+'%':'')+'</small></div>'}).reverse().join('')+'</div>'
  +(W[0].n>W[1].n&&W[1].n?'<p class="pg-up">這週比上週多練了 '+(W[0].n-W[1].n)+' 題，很棒！</p>':'')
  +(tk.length?'<div class="pg-lab">主題熟練度</div><div class="pg-tp">'+tk.map(function(t){return '<span>'+esc(t[0])+'<b>'+t[1]+'%</b></span>'}).join('')+'</div>':'')
  +'<button type="button" class="gs-x">關閉</button></div>';document.body.appendChild(w);w.onclick=function(ev){if(ev.target===w||ev.target.closest('.gs-x'))w.remove()}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-prog]');if(!b)return;e.preventDefault();e.stopPropagation();progOpen()},true);
function curSrc(){if(document.querySelector('[data-tmode]')&&S.topic)return S.topic;if(S.src==='t')return TLIST;if(S.src&&String(S.src).indexOf('tp:')===0)return String(S.src).slice(3);return MIX}
function bzBtn(){var g=document.querySelector('.sf-cards,.tq-modes');if(!g||document.getElementById('bz-go'))return;var b=document.createElement('button');b.type='button';b.id='bz-go';b.className='bz-go';b.innerHTML='<i>⏱</i><span><b>60 秒挑戰</b><small>一分鐘能答對幾題？'+(+(S.prof&&S.prof.blitz_best)?'你的最佳：'+(+S.prof.blitz_best)+' 題':'來試試看')+'</small></span><em>開始 →</em>';b.onclick=bzStart;g.insertAdjacentElement('afterend',b)}
function bzStart(){var nm=curSrc(),its=topicItems(nm).filter(function(it){return it&&it.syls&&it.syls.length});if(its.length<4){nm=MIX;its=topicItems(MIX).filter(function(it){return it&&it.syls&&it.syls.length})}if(its.length<4)return toast('題目不夠');var pool=shuffle(its.slice()),pi=0,n=0,ok=0,wr=[],T=60,t0=Date.now(),cur=null,lock=false,tm=null;var w=document.createElement('div');w.className='bz-w';document.body.appendChild(w);
 function nx(){if(pi>=pool.length){pool=shuffle(its.slice());pi=0}cur=pool[pi++];var op=distractors(cur),ans=sylAnswer(cur);w.innerHTML='<div class="bz-b"><div class="bz-top"><button type="button" class="bz-x" aria-label="離開">✕</button><div class="bz-t"><i style="width:'+Math.max(0,100-(Date.now()-t0)/T/10)+'%"></i></div><b class="bz-s">'+ok+'</b></div><p class="bz-q">選出正確的讀音</p><div class="hz bz-h">'+esc(cur.h)+'</div><div class="bz-o">'+op.map(function(o,i){return '<button type="button" data-o="'+esc(o)+'"><small>'+(i+1)+'</small>'+esc(o)+'</button>'}).join('')+'</div></div>';lock=false;w.querySelector('.bz-x').onclick=function(){end(true)};w.querySelectorAll('[data-o]').forEach(function(b){b.onclick=function(){pick(b,ans)}})}
 function pick(b,ans){if(lock)return;lock=true;n++;var g=b.getAttribute('data-o')===ans||b.getAttribute('data-o')===altAnswer(cur);if(g){ok++;b.classList.add('ok')}else{b.classList.add('no');wr.push(cur);w.querySelectorAll('[data-o]').forEach(function(x){if(x.getAttribute('data-o')===ans)x.classList.add('ok')})}var s=w.querySelector('.bz-s');if(s)s.textContent=ok;setTimeout(function(){if(w.parentNode&&tm)nx()},g?250:700)}
 function key(e){if(!w.parentNode)return document.removeEventListener('keydown',key);var k=+e.key;if(k>=1&&k<=4){var bs=w.querySelectorAll('[data-o]');if(bs[k-1])bs[k-1].click()}}document.addEventListener('keydown',key);
 tm=setInterval(function(){var left=T-(Date.now()-t0)/1000,bar=w.querySelector('.bz-t i');if(bar)bar.style.width=Math.max(0,left/T*100)+'%';if(left<=0)end(false)},200);
 async function end(quit){clearInterval(tm);tm=null;document.removeEventListener('keydown',key);if(quit&&!n){w.remove();return}var best=+(S.prof&&S.prof.blitz_best)||0,nb=ok>best;
  if(n&&!S.preview){try{var ref=pref(),inc=FV.increment,FP=firebase.firestore.FieldPath,a=['total',inc(n),'ok',inc(ok),'last_at',new Date().toISOString(),new FP('days',today()),inc(n)];wr.forEach(function(it){a.push(new FP('wrong',it.h,'n'),inc(1),new FP('wrong',it.h,'p'),it.p,new FP('wrong',it.h,'r'),0)});if(nb)a.push('blitz_best',ok);await ref.update.apply(ref,a);if(!S.guest){S.prof.total=(+S.prof.total||0)+n;S.prof.ok=(+S.prof.ok||0)+ok;S.prof.days=S.prof.days||{};S.prof.days[today()]=(+S.prof.days[today()]||0)+n;if(nb)S.prof.blitz_best=ok}}catch(e){}}
  if(S.preview&&nb)S.prof.blitz_best=ok;_rkT=0;
  w.innerHTML='<div class="bz-b bz-end"><div class="bz-big">'+ok+'</div><p>60 秒答對 '+ok+' 題（共答 '+n+' 題）</p>'+(nb&&best?'<p class="bz-nb">🎉 新紀錄！比上次多 '+(ok-best)+' 題</p>':nb?'<p class="bz-nb">🎉 這是你的第一個紀錄</p>':'<p class="bz-ob">你的最佳：'+best+' 題</p>')+(wr.length?'<div class="bz-wr">'+wr.slice(0,12).map(function(it){return '<span>'+esc(it.h)+' <b>'+esc(sylAnswer(it))+'</b></span>'}).join('')+'</div>':'')+'<div class="bz-btns"><button type="button" class="btn" data-bza>再挑戰一次</button><button type="button" class="btn ghost" data-bzc>回首頁</button></div></div>';
  w.querySelector('[data-bza]').onclick=function(){w.remove();bzStart()};w.querySelector('[data-bzc]').onclick=function(){w.remove();home()}}
 nx()}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__bip=e});
function a2hs(){if(document.getElementById('a2hs')||!document.querySelector('.hm-td'))return;try{if(localStorage.getItem('qna_a2hs_off'))return}catch(e){}var sa=window.matchMedia&&(matchMedia('(display-mode: standalone)').matches)||navigator.standalone;if(sa)return;if(!(window.matchMedia&&matchMedia('(pointer:coarse)').matches))return;var b=document.createElement('div');b.id='a2hs';b.className='a2hs';b.innerHTML='<span>📲 把練習加到手機桌面，下次一點就開</span><button type="button" data-a2>怎麼加</button><button type="button" class="a2x" data-a2x aria-label="關閉">×</button>';var td=document.querySelector('.hm-td');td.parentNode.insertBefore(b,td)}
document.addEventListener('click',function(e){var x=e.target.closest&&e.target.closest('[data-a2x]');if(x){try{localStorage.setItem('qna_a2hs_off','1')}catch(_){}var b=document.getElementById('a2hs');if(b)b.remove();return}var a=e.target.closest&&e.target.closest('[data-a2]');if(!a)return;e.preventDefault();if(window.__bip){window.__bip.prompt();window.__bip.userChoice.then(function(r){if(r&&r.outcome==='accepted'){try{localStorage.setItem('qna_a2hs_off','1')}catch(_){}var b=document.getElementById('a2hs');if(b)b.remove()}window.__bip=null}).catch(function(){});return}var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);var w=document.createElement('div');w.className='gs-dlg';w.innerHTML='<div class="gs-b" style="text-align:left"><h3 style="text-align:center">📲 加到手機桌面</h3>'+(ios?'<ol class="a2-ol"><li>用 <b>Safari</b> 打開這一頁</li><li>按下面中間的「分享」按鈕 <b>⬆︎</b></li><li>往下找「<b>加入主畫面</b>」</li><li>按右上角「<b>加入</b>」</li></ol>':'<ol class="a2-ol"><li>用 <b>Chrome</b> 打開這一頁</li><li>按右上角的 <b>⋮</b></li><li>選「<b>加到主畫面</b>」或「<b>安裝應用程式</b>」</li><li>按「<b>新增</b>」</li></ol>')+'<p class="a2-p">之後在手機桌面點「拼音練習」就能直接打開。</p><button type="button" class="gs-x" style="display:block;margin:10px auto 0">知道了</button></div>';document.body.appendChild(w);w.onclick=function(ev){if(ev.target===w||ev.target.closest('.gs-x'))w.remove()}},true);
setInterval(function(){try{rkShow();bzBtn();a2hs()}catch(e){}},600);
(function(){var st=document.createElement('style');st.textContent='.pg-go{display:block;margin:6px auto 0;border:1px solid #DCE5F0;background:#fff;color:#1E4C86;border-radius:999px;padding:3px 10px;font:inherit;font-size:12.5px;cursor:pointer}'
 +'.pg-b{max-width:460px!important;text-align:left}.pg-b h3{text-align:center}.pg-sum{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px}.pg-sum div{background:#F4F7FB;border-radius:12px;padding:10px 4px;text-align:center}.pg-sum b{display:block;font-size:20px;color:#1E4C86}.pg-sum small{font-size:11.5px;color:#6B7A90}.pg-lab{font-weight:700;margin:10px 0 6px;font-size:14px}.pg-r{display:grid;grid-template-columns:56px 1fr 56px;gap:8px;align-items:center;font-size:13.5px;margin:5px 0}.pg-r i{height:10px;background:#E8EEF6;border-radius:9px;overflow:hidden;display:block}.pg-r i s{display:block;height:100%;background:#1E4C86;border-radius:9px}.pg-r b{text-align:right;color:#1E4C86}.pg-r small{grid-column:2/4;color:#7A8BA3;font-size:12px;margin-top:-4px}.pg-up{background:#EEF3FA;color:#1E4C86;border-radius:10px;padding:8px 10px;font-size:13.5px}.pg-tp{display:flex;flex-wrap:wrap;gap:6px}.pg-tp span{border:1px solid #DCE5F2;border-radius:10px;padding:4px 10px;font-size:13px}.pg-tp b{margin-left:6px;color:#1E4C86}'
 +'.bz-go{display:flex;align-items:center;gap:12px;width:100%;margin:12px 0 0;border:1.5px dashed #B9CBE3;background:#F5F8FD;border-radius:18px;padding:12px 16px;font:inherit;cursor:pointer;text-align:left}.bz-go i{font-style:normal;font-size:26px}.bz-go span{flex:1;display:flex;flex-direction:column}.bz-go b{font-size:16px;color:#16202E}.bz-go small{font-size:13px;color:#6B7A90}.bz-go em{font-style:normal;background:#1E4C86;color:#fff;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:700}'
 +'.bz-w{position:fixed;inset:0;background:rgba(244,247,251,.98);z-index:9998;display:flex;align-items:center;justify-content:center;padding:16px}.bz-b{background:#fff;border-radius:22px;box-shadow:0 12px 40px rgba(20,40,80,.12);padding:20px;width:100%;max-width:480px;text-align:center}.bz-top{display:flex;align-items:center;gap:10px}.bz-x{border:0;background:#F1F4F9;border-radius:50%;width:34px;height:34px;cursor:pointer;font:inherit}.bz-t{flex:1;height:10px;background:#E8EEF6;border-radius:9px;overflow:hidden}.bz-t i{display:block;height:100%;background:#1E4C86;transition:width .2s linear}.bz-s{font-size:22px;color:#1E4C86;min-width:34px}.bz-q{color:#6B7A90;margin:14px 0 0;font-size:14px}.bz-h{margin:8px 0 14px}.bz-o{display:grid;grid-template-columns:1fr 1fr;gap:10px}.bz-o button{border:1.5px solid #DCE5F0;background:#fff;border-radius:14px;padding:14px 8px;font:inherit;font-size:20px;cursor:pointer;position:relative}.bz-o button small{position:absolute;left:8px;top:6px;font-size:11px;color:#9AA7B8}.bz-o button.ok{background:#1E4C86;border-color:#1E4C86;color:#fff}.bz-o button.no{background:#FBEAEA;border-color:#E3B4B4}'
 +'.bz-big{font-size:64px;font-weight:700;color:#1E4C86;line-height:1.1}.bz-nb{color:#1E4C86;font-weight:700}.bz-ob{color:#6B7A90}.bz-wr{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:10px 0}.bz-wr span{border:1px solid #F0D4D4;border-radius:10px;padding:4px 10px;font-size:14px}.bz-wr b{color:#1E4C86;margin-left:4px;font-weight:400}.bz-btns{display:flex;gap:10px;justify-content:center;margin-top:14px}'
 +'.rk-box{background:#fff;border:1px solid #E6ECF4;border-radius:18px;padding:14px 16px;margin:12px 0}.rk-h{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:6px}.rk-h small{color:#7A8BA3;font-size:12.5px}.rk-r{display:flex;align-items:center;gap:10px;padding:7px 8px;border-radius:10px}.rk-r i{font-style:normal;width:26px;text-align:center;font-weight:700;color:#7A8BA3}.rk-r span{flex:1}.rk-r b{color:#1E4C86}.rk-r.me{background:#EEF3FA}.rk-r em{font-style:normal;color:#7A8BA3;font-size:12px}.rk-e{margin:4px 0;color:#7A8BA3;font-size:14px}'
 +'.a2hs{display:flex;align-items:center;gap:8px;background:#EEF3FA;border-radius:14px;padding:10px 12px;margin:0 0 12px;font-size:14px;color:#1E4C86}.a2hs span{flex:1}.a2hs button{border:0;background:#1E4C86;color:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;cursor:pointer}.a2hs .a2x{background:none;color:#7A8BA3;font-size:18px;padding:0 4px}.a2-ol{padding-left:22px;line-height:2}.a2-p{color:#6B7A90;font-size:13.5px}@media(max-width:520px){.pg-sum{grid-template-columns:repeat(2,1fr)}}';document.head.appendChild(st)})();
/* ====== 版本 ====== */
$('vnum').textContent=VER;
async function chkVer(manual){try{var t=await (await fetch('learn.js?check='+Date.now(),{cache:'no-store'})).text();var m=/var VER='([^']+)'/.exec(t);
  if(m&&m[1]!==VER){$('upd').hidden=false;$('vnum').textContent=VER+'（有新版本）'}else if(manual)toast('已經是最新版本 ✓')}catch(e){if(manual)toast('現在檢查不到，請稍後再試')}}
$('vchk').onclick=function(){chkVer(true)};setInterval(function(){chkVer(false)},10*60*1000);
})();

/* QCOUNT_V2283 Quinn：「我要設計學習者可以選擇要做多少題」——選拼音、聲調、打拼音、聽力這些練習上面多一排：預設／10／20／30／50／全部，選了會記住 */
(function(){/* QNONE_V2289 Quinn：「預設是幾題」「可是」——拿掉看不懂的「預設」，一律預設 10 題；標題旁的「每次 N 題」跟著選的變 */var OPTS=[[10,'10 題'],[20,'20 題'],[30,'30 題'],[50,'50 題'],[9999,'全部']];
  try{var v=+localStorage.getItem('qna_py_qn');if(v)window.__qn=v;}catch(_){}
  function ins(){var b=document.querySelector('button.gm[data-mode],[data-tmode]');if(!b||document.getElementById('qn-pick'))return;var box=b.parentElement;if(!box||!box.parentElement)return;
    var row=document.createElement('div');row.id='qn-pick';row.className='qn-pick';row.innerHTML='<span>一次練幾題</span>'+OPTS.map(function(o){return '<button type="button" data-qn="'+o[0]+'"'+((window.__qn||window.__qnd||10)===o[0]?' class="on"':'')+'>'+o[1]+'</button>'}).join('');
    box.parentElement.insertBefore(row,box);}
  function lab(){var q=window.__qn||window.__qnd||10,t=q>=9999?'全部的詞':q+' 題';document.querySelectorAll('#qn-pick [data-qn]').forEach(function(x){var on=+x.getAttribute('data-qn')===q;if(x.classList.contains('on')!==on)x.classList.toggle('on',on)});/* TNOTE_V2290 Quinn 選 2：主題詞不夠時先說 */try{var L=window.__L,nm=null;if(L){if(document.querySelector('[data-tmode]'))nm=L.S.topic;else if(L.S.src==='t')nm=L.TLIST;else if(L.S.src&&String(L.S.src).indexOf('tp:')===0)nm=String(L.S.src).slice(3)}var pk=document.getElementById('qn-pick');if(pk){var msg='';if(nm){var c=L.topicItems(nm).length;if(c&&q>c)msg=(q>=9999?'「全部」：':'')+'這個主題有 '+c+' 個詞，這次會出 '+c+' 題';}var nt=pk.querySelector('.qn-note');if(!nt&&msg){nt=document.createElement('small');nt.className='qn-note';pk.appendChild(nt)}if(nt){if(nt.textContent!==msg)nt.textContent=msg;nt.hidden=!msg}}}catch(e){}document.querySelectorAll('.tq-lab small,.hm-ph small').forEach(function(s){var x=s.textContent,y=x.replace(/每次 (\d+ 題|全部的詞)/,'每次 '+t);if(y!==x)s.textContent=y})}setInterval(function(){ins();lab()},400);
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-qn]');if(!b)return;window.__qn=+b.getAttribute('data-qn')||0;try{localStorage.setItem('qna_py_qn',String(window.__qn))}catch(_){}
    document.querySelectorAll('#qn-pick [data-qn]').forEach(function(x){x.classList.toggle('on',x===b)});});
  var c=document.createElement('style');c.textContent='.qn-pick{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0 12px}.qn-pick span{font-size:14px;color:#5B6B80;margin-right:4px}.qn-pick button{border:1.5px solid #DCE5F0;background:#fff;color:#33415C;border-radius:999px;padding:6px 14px;font:inherit;font-size:14px;cursor:pointer;min-height:36px}.qn-pick button.on{background:#1E4C86;border-color:#1E4C86;color:#fff;font-weight:700}';document.head.appendChild(c);
})();
