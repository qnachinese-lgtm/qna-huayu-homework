/* NEXTGO_V2049 Quinn：「補充教材這裡登入後，沒看到啥」
   別的頁面（例如 supp.html）叫人「先登入」時，會帶 ?next=supp.html 過來；
   在這裡登入成功後，自動回到原本那一頁（同一個分頁，登入狀態才帶得過去）。只接受本站的 xxx.html。 */
(function(){
  var nx='';
  try{nx=new URLSearchParams(location.search).get('next')||'';}catch(e){}
  try{if(nx)sessionStorage.setItem('qna-next',nx);else nx=sessionStorage.getItem('qna-next')||'';}catch(e){}
  if(!nx||!/^[a-z0-9_-]+\.html([?#][^\s<>"']*)?$/i.test(nx))return;
  var n=0;
  (function tick(){
    n++;var u=null;
    try{u=window.firebase&&firebase.auth&&firebase.auth().currentUser;}catch(e){}
    if(u){setTimeout(function(){try{sessionStorage.removeItem('qna-next');}catch(e){}location.replace(nx);},1200);return;}
    if(n<1200)setTimeout(tick,500);
  })();
})();
