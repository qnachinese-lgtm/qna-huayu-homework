/* RUBYPZ_V1898 標題旁邊標讀音（班級作業清單用）。班級設定 ruby：'py' 拼音、'zy' 注音、'pz' 拼音＋注音、'' 不標；沒設定過＝拼音＋注音
   Quinn：「這些標題可以讓學生點擊進去，請幫我製作拼音、注音一起」「然後預設是這樣。以後可以由老師自由調整」 */
(function(){
var TONES={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù','ü':'ǖǘǚǜ'},VOW='aeiouü';
function mIdx(b){if(b.indexOf('a')>=0)return b.indexOf('a');if(b.indexOf('e')>=0)return b.indexOf('e');if(b.indexOf('ou')>=0)return b.indexOf('o');for(var i=b.length-1;i>=0;i--)if(VOW.indexOf(b[i])>=0)return i;return -1}
function mark(b,t){if(t===5)return b;var i=mIdx(b);if(i<0)return b;return b.slice(0,i)+TONES[b[i]][t-1]+b.slice(i+1)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function syl(p){var m=/^([a-zü]+)([1-5])$/.exec(p||'');return m?{b:m[1],t:+m[2]}:null}
function run(r){var D=window.RBD,out=[],i=0;while(i<r.length){var hit=null;for(var L=Math.min(16,r.length-i);L>1;L--){var k=r.substr(i,L);if(D.p[k]){hit=k;break}}
  if(hit){D.p[hit].split(' ').forEach(function(p,j){out.push([hit.charAt(j),p])});i+=hit.length}else{out.push([r.charAt(i),D.c[r.charAt(i)]||'']);i++}}return out}
function zyc(c,s){if(!window.ZY)return esc(c);var z=ZY.syl(s.b,s.t),neu=z.charAt(0)==='˙';if(neu)z=z.slice(1);var t='';if(/[ˊˇˋ]$/.test(z)){t=z.slice(-1);z=z.slice(0,-1)}var a=Array.from(z);
  return '<rb-c class="rbz">'+esc(c)+'<rb-z class="rbz-z">'+(neu?'<rb-i class="rbn">˙</rb-i>':'')+a.map(function(x){return '<rb-i>'+x+'</rb-i>'}).join('')+(t?'<rb-i class="rbt" style="grid-row:'+(a.length+(neu?1:0))+'">'+t+'</rb-i>':'')+'</rb-z></rb-c>'}
function ch(c,p,md){var s=syl(p);if(!s)return esc(c);
  if(md==='py')return '<ruby class="rb">'+esc(c)+'<rt>'+esc(mark(s.b,s.t))+'</rt></ruby>';
  if(md==='zy')return zyc(c,s);
  return '<rb-p class="rbpz"><rb-y><rb-s>'+esc(mark(s.b,s.t))+'</rb-s></rb-y>'+zyc(c,s)+'</rb-p>'}
function node(n,md){var t=n.nodeValue;if(!/[㐀-鿿]/.test(t))return;var h=t.split(/([㐀-鿿]+)/).map(function(x,i){return i%2?run(x).map(function(a){return ch(a[0],a[1],md)}).join(''):(md==='pz'&&x.trim()?'<rb-p class="rbpz"><rb-y><rb-s>&nbsp;</rb-s></rb-y><rb-c class="rbz">'+esc(x)+'</rb-c></rb-p>':esc(x))}).join('');
  var sp=document.createElement('rb-w');sp.innerHTML=h;n.parentNode.replaceChild(sp,n)}
var need=[];function load(src,ok){if(document.querySelector('script[data-rb="'+src+'"]')){need.push(ok);return}var s=document.createElement('script');s.src=src;s.setAttribute('data-rb',src);s.onload=function(){ok();need.splice(0).forEach(function(f){f()})};document.head.appendChild(s)}
function mode(v){return v===undefined||v===null?'pz':(v==='py'||v==='zy'||v==='pz'?v:'')}
function fit(root,fs0){if(!fs0)return;root.querySelectorAll(fs0).forEach(function(el){el.style.whiteSpace='nowrap';el.style.fontSize='';var f=parseFloat(getComputedStyle(el).fontSize)||16;var k=0;while(el.scrollWidth>el.clientWidth+1&&f>11&&k<40){f-=.5;k++;el.style.fontSize=f+'px'}})}
function apply(root,sel,v,fs0){var md=mode(v);if(!md||!root)return;
  if(!window.RBD){load('ruby-dict.js?v=1898',function(){apply(root,sel,v,fs0)});return}
  if(md!=='py'&&!window.ZY){load('zhuyin.js?v=1901',function(){apply(root,sel,v,fs0)});return}
  root.querySelectorAll(sel).forEach(function(el){if(el.closest('rb-w'))return;var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),ns=[],n;while((n=w.nextNode())){if(n.parentElement&&n.parentElement.closest('rb-w'))continue;ns.push(n)}ns.forEach(function(x){node(x,md)})});
  root.classList.add('rb-on');/*FIT1_V1903 Quinn：「每個格子都是2行、好醜」——標題排成一行，太長就把字縮小*/if(fs0){fit(root,fs0);if(!root.__fitR){root.__fitR=1;var tm=0;window.addEventListener('resize',function(){clearTimeout(tm);tm=setTimeout(function(){fit(root,fs0)},150)})}}}
var st=document.createElement('style');st.textContent='ruby.rb{ruby-position:over;ruby-align:center;margin:0 .1em}ruby.rb rt{font-size:max(9px,.48em);opacity:.7;font-weight:400;line-height:1.1;letter-spacing:0;font-family:"Times New Roman",Tinos,serif}'
 +'.rbz{display:inline-flex;align-items:center;vertical-align:middle;margin-right:1px}.rbz-z{display:inline-grid;grid-template-columns:auto auto;align-items:center;margin-left:1px;font-size:max(9px,.5em);line-height:1.02;opacity:.75;font-weight:400;font-family:"BiauKai","DFKai-SB","標楷體","LXGW WenKai TC","Kaiti TC",serif}.rbz-z rb-i{display:block;grid-column:1;text-align:center}.rbz-z rb-i.rbt{grid-column:2;align-self:end;margin-left:1px}.rbz-z rb-i.rbn{line-height:.5}'
 +'.rb-on b,.rb-on small{line-height:2}rb-p.rbpz{display:inline-flex;flex-direction:column;align-items:flex-start;vertical-align:top;margin:0 .12em;line-height:1.15}rb-p.rbpz>rb-y{display:flex;justify-content:center;width:1em;margin-bottom:.1em;white-space:nowrap;overflow:visible}rb-p.rbpz rb-s{display:block;font-size:max(9px,.42em);line-height:1.2;opacity:.7;font-weight:400;letter-spacing:0;font-family:"Times New Roman",Tinos,serif}rb-p.rbpz .rbz{margin-right:0;height:1.6em;align-items:center}rb-p.rbpz .rbz-z{line-height:.98;margin-left:.08em}';
document.head.appendChild(st);
window.QRB={apply:apply,mode:mode,char:ch,run:run};
})();
