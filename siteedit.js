/* SITEED_V2260 Quinn：「官網編輯可以幫我做成一個分頁嗎？」（選：左邊清單＋右邊編輯）
   本來要「設定 → 官網內容 → 某一塊」點三層、在彈出視窗裡改。
   現在是後台的一個分頁：左邊列出官網每一塊，點一下右邊就出現欄位，按儲存就好。
   欄位、儲存都用原本的 SITE_SPEC / H.saveSite，資料完全一樣。 */
(function(){
  if (typeof S === 'undefined' || typeof H === 'undefined' || typeof SITE_SPEC === 'undefined') return;
  const CATS = [
    {id:'home',    ic:'🏠', t:'首頁',            d:'品牌名稱・大標題・三個數字・三個特色', a:'#top'},
    {id:'teacher', ic:'🧑‍🏫', t:'老師介紹',        d:'照片・頭銜・自我介紹・教學資歷',      a:'#about'},
    {id:'price',   ic:'💰', t:'學費與招生班級',  d:'學費方案・招生中的班級・服務項目',    a:'#pricing'},
    {id:'faq',     ic:'❓', t:'常見問題',        d:'一行一題：問題 ｜ 答案',              a:'#faq'},
    {id:'cases',   ic:'🏆', t:'成功案例',        d:'代辦錄取・面試通過',                  a:'#qna-cases'},
    {id:'reviewtxt',ic:'⭐', t:'評價文字',        d:'學生送出的要先核准',                  a:'#reviews'},
    {id:'contact', ic:'📨', t:'聯絡方式',        d:'電話・Email・社群連結',               a:'#signup'},
    {id:'fab',     ic:'📱', t:'右下角聯絡按鈕',  d:'Facebook・LINE・Zalo…',               a:''},
    {id:'notify',  ic:'📧', t:'報名通知信',      d:'有人報名時寄信給你',                  a:''}
  ];
  const LG = {zh:'中文', vi:'Tiếng Việt', en:'English'};
  const e = s => (typeof esc === 'function') ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const val = (k, lg) => { try { return siteFieldVal(k, lg); } catch(_) { return ''; } };

  function fieldHtml(f0){
    const f = Object.assign({}, f0, {t: String(f0.t || '').replace('想標紅的字用 <b>字</b> 包起來', '想變藍色強調的字，用 &lt;b&gt;字&lt;/b&gt; 包起來')});
    if (f.toggle){ const on = String(val(f.k)) === 'on';
      return `<div class="se-f"><label class="se-ck"><input type="checkbox" id="site-${f.k}" ${on?'checked':''}> ${f.t}</label></div>`; }
    if (f.img){ const cur = val(f.k);
      return `<div class="se-f"><label class="se-l">${f.t}</label><div class="se-img"><img id="site-${f.k}-prev" src="${cur?e(cur):''}" alt=""${cur?'':' style="display:none"'}><input type="file" accept="image/*" onchange="siteImgPick(this,'${f.k}')"><button type="button" class="btn btn-sm" onclick="siteImgClear('${f.k}')">清除（用預設圖）</button></div><input type="hidden" id="site-${f.k}" value="${e(cur)}"></div>`; }
    if (f.ta) return `<div class="se-f"><label class="se-l" for="site-${f.k}">${f.t}</label><textarea id="site-${f.k}" rows="4">${e(val(f.k))}</textarea></div>`;
    if (!f.ml) return `<div class="se-f"><label class="se-l" for="site-${f.k}">${f.t}</label><input id="site-${f.k}" value="${e(val(f.k))}"></div>`;
    return `<div class="se-f"><label class="se-l">${f.t}</label>` + ['zh','vi','en'].map(lg => {
      const id = `site-${f.k}-${lg}`;
      const el = f.area ? `<textarea id="${id}" rows="${/body|cv/.test(f.k)?6:3}">${e(val(f.k, lg))}</textarea>` : `<input id="${id}" value="${e(val(f.k, lg))}">`;
      return `<div class="se-lr${f.area?' ta':''}"><span>${LG[lg]}</span>${el}</div>`;
    }).join('') + `</div>`;
  }

  function render(){
    const p = document.getElementById('panel-site'); if (!p) return;
    const cur = CATS.find(c => c.id === S.seCat) || CATS[0]; S.seCat = cur.id;
    const spec = SITE_SPEC.filter(g => (g.cat || 'home') === cur.id);
    const list = CATS.map((c, i) => `${i === 7 ? '<div class="se-sep">其他</div>' : ''}<button type="button" class="se-it${c.id===cur.id?' on':''}" data-se="${c.id}"><span class="se-ic">${c.ic}</span><span class="se-tx"><b>${c.t}</b><small>${c.d}</small></span></button>`).join('');
    const body = spec.map(g => `<div class="se-g"><div class="se-gh">${g.group}</div>${g.hint?`<div class="se-hint">${g.hint}</div>`:''}${g.fields.map(fieldHtml).join('')}</div>`).join('')
      || '<div class="se-hint">這一塊沒有可以改的欄位。</div>';
    const link = 'index.html' + (cur.a || '');
    p.innerHTML = `<div class="se">
      <div class="se-head"><div><h2>🌐 官網編輯</h2><div class="se-sub">點左邊要改的那一塊，右邊改好按「💾 儲存」。中文／越南文／英文分開填；留空的格子，官網會用預設的字。</div></div>
        <a class="btn" href="index.html" target="_blank" rel="noopener">看官網 ↗</a></div>
      <div class="se-grid">
        <nav class="se-nav" aria-label="官網區塊">${list}</nav>
        <div class="se-main card">
          <div class="se-mh"><h3>${cur.ic} ${cur.t}</h3>${cur.a?`<a href="${link}" target="_blank" rel="noopener" class="se-peek">在官網看這一塊 ↗</a>`:''}</div>
          <div class="se-dirty hide" id="se-dirty">還沒儲存。<button type="button" class="btn btn-sm btn-accent" data-se-save>💾 先儲存</button><button type="button" class="btn btn-sm" data-se-drop>不存，換過去</button></div>
          <div class="se-body" id="se-body">${body}</div>
          <div class="se-foot">${cur.id==='notify'?'<button class="btn btn-ghost" data-act="testNotify">寄測試通知</button>':''}<span style="flex:1"></span><button type="button" class="btn btn-accent" data-se-save>💾 儲存</button></div>
        </div>
      </div></div>`;
    S.seDirty = false; S.seNext = null;
  }
  window.renderSiteEd = render;

  async function save(btn){
    const b = btn || document.querySelector('.se-foot [data-se-save]');
    const keep = S.seNext;
    await H.saveSite(null, b);           /* 原本的儲存：存完會 toast、重畫 */
    if (b && b.isConnected && !b.disabled && document.getElementById('se-body')) return; /* 存失敗：按鈕還在、字也還在，不重畫，免得打的字不見 */
    S.seDirty = false;
    if (keep){ S.seCat = keep; S.seNext = null; }
    if (S.tab === 'site') render();
  }

  document.addEventListener('click', ev => {
    const t = ev.target; if (!t || !t.closest) return;
    const it = t.closest('#panel-site [data-se]');
    if (it){ const id = it.getAttribute('data-se'); if (id === S.seCat) return;
      if (S.seDirty){ S.seNext = id; const d = document.getElementById('se-dirty'); if (d){ d.classList.remove('hide'); d.scrollIntoView({block:'nearest'}); } return; }
      S.seCat = id; render(); try { document.querySelector('#panel-site .se-main').scrollIntoView({block:'start', behavior:'smooth'}); } catch(_){}
      return; }
    if (t.closest('#panel-site [data-se-save]')){ ev.preventDefault(); save(t.closest('[data-se-save]')); return; }
    if (t.closest('#panel-site [data-se-drop]')){ S.seDirty = false; S.seCat = S.seNext || S.seCat; S.seNext = null; render(); return; }
  });
  document.addEventListener('input', ev => { if (ev.target && ev.target.closest && ev.target.closest('#se-body')) S.seDirty = true; });
  document.addEventListener('change', ev => { if (ev.target && ev.target.closest && ev.target.closest('#se-body')) S.seDirty = true; });

  /* 原本「設定 → 官網內容」那顆，直接帶到這個分頁 */
  const _menu = H.siteMenu;
  H.siteMenu = function(){ try { closeModal(); } catch(_){} H.tab('site'); try { window.scrollTo(0, 0); } catch(_){} };
  H.siteEdOpen = function(cat){ if (cat) S.seCat = cat; H.siteMenu(); };

  /* 搜尋／全部功能清單找得到「官網編輯」 */
  function addEntry(){
    if (document.querySelector('[data-k="siteed"]')) return;
    const ref = document.querySelector('[data-k="fbk"]');
    const b = document.createElement('button');
    b.type = 'button'; b.className = (ref && ref.className) || 'tab'; b.setAttribute('data-k', 'siteed');
    b.setAttribute('data-act', 'tab'); b.setAttribute('data-id', 'site'); b.title = '官網編輯'; b.textContent = '🌐 官網編輯';
    if (ref && ref.parentNode) ref.parentNode.insertBefore(b, ref.nextSibling);
    else { b.style.cssText = 'position:absolute;left:-9999px;top:0;width:1px;height:1px;overflow:hidden'; b.tabIndex = -1; document.body.appendChild(b); } /* SITEED2_V2261 不能用 display:none，搜尋清單會把它當成看不到而不列 */
  }
  addEntry(); setTimeout(addEntry, 1500);

  const css = document.createElement('style');
  css.textContent = '.se{max-width:1240px;margin:0 auto}'
    + '.se-head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;margin:4px 0 18px;flex-wrap:wrap}.se-head h2{margin:0;font-size:24px;color:#16365F}.se-sub{color:var(--muted,#5B6B80);font-size:14.5px;margin-top:6px;max-width:46em;line-height:1.6}'
    + '.se-grid{display:grid;grid-template-columns:280px minmax(0,1fr);gap:18px;align-items:start}'
    + '.se-nav{position:sticky;top:76px;display:grid;gap:6px;background:#fff;border:1px solid var(--line,#DCE5F0);border-radius:16px;padding:8px}'
    + '.se-it{all:unset;box-sizing:border-box;display:flex;gap:11px;align-items:center;padding:10px 12px;border-radius:11px;cursor:pointer;min-height:52px}.se-it:hover{background:#F2F6FB}.se-it:focus-visible{outline:2px solid #1E4C86}'
    + '.se-it.on{background:#1E4C86;color:#fff}.se-it.on small{color:#C9D8EC}.se-ic{font-size:20px;flex:none;width:26px;text-align:center}.se-tx{min-width:0}.se-tx b{display:block;font-size:15px}.se-tx small{display:block;font-size:12px;color:var(--muted,#5B6B80);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.se-sep{font-size:12px;color:#8A97AA;padding:8px 12px 2px;border-top:1px solid #EEF2F7;margin-top:4px}'
    + '.se-main{padding:0!important;overflow:hidden}.se-mh{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:16px 22px;border-bottom:1px solid #EEF2F7;flex-wrap:wrap}.se-mh h3{margin:0;font-size:19px}.se-peek{font-size:14px}'
    + '.se-dirty{display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:#FFF6E0;color:#7A5200;padding:10px 22px;font-size:14px}.se-dirty.hide{display:none}'
    + '.se-body{padding:8px 22px 4px}.se-g{padding:14px 0;border-bottom:1px solid #EEF2F7}.se-g:last-child{border-bottom:0}.se-gh{font-weight:800;font-size:15.5px;color:#16365F;margin-bottom:6px}.se-hint{color:var(--muted,#5B6B80);font-size:13.5px;line-height:1.7;margin-bottom:8px}'
    + '.se-f{margin:10px 0 14px}.se-l{display:block;font-weight:700;font-size:13.5px;margin-bottom:6px;color:#33415C}'
    + '.se-f input:not([type=checkbox]):not([type=file]),.se-f textarea{width:100%;box-sizing:border-box;font:inherit;font-size:15px;border:1.5px solid #CFDAE8;border-radius:10px;padding:9px 12px;background:#FBFCFE}.se-f input:focus,.se-f textarea:focus{outline:0;border-color:#1E4C86;box-shadow:0 0 0 3px rgba(30,76,134,.14);background:#fff}'
    + '.se-lr{display:grid;grid-template-columns:86px minmax(0,1fr);gap:10px;align-items:center;margin-bottom:6px}.se-lr.ta{align-items:start}.se-lr.ta span{padding-top:10px}.se-lr span{font-size:12.5px;color:var(--muted,#5B6B80)}'
    + '.se-img{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.se-img img{width:78px;height:78px;object-fit:cover;border-radius:10px;border:1px solid #DCE5F0}.se-ck{display:flex;gap:10px;align-items:center;font-weight:600;cursor:pointer}.se-ck input{width:20px;height:20px}'
    + '.se-foot{position:sticky;bottom:0;display:flex;gap:10px;align-items:center;padding:12px 22px;background:#fff;border-top:1px solid #EEF2F7}'
    + '@media(max-width:860px){.se-grid{grid-template-columns:minmax(0,1fr)}.se-nav{position:static;display:flex;overflow-x:auto;gap:6px}.se-it{flex:none;min-height:44px;padding:8px 12px}.se-tx small{display:none}.se-sep{display:none}.se-lr{grid-template-columns:minmax(0,1fr);gap:2px}.se-lr.ta span{padding-top:0}.se-body,.se-mh,.se-foot{padding-left:14px;padding-right:14px}.se-foot{bottom:64px}}';
  document.head.appendChild(css);
})();
