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
    const link = '/' + (S.seLg || 'zh') + (cur.a || '');
    p.innerHTML = `<div class="se lg1 lg-${S.seLg || 'zh'}">
      <div class="se-head"><div><h2>🌐 官網編輯</h2><div class="se-sub">點左邊要改的那一塊，右邊改好按「💾 儲存」。右上角先選語言，下面就只顯示那一種語言的內容；留空的格子，官網會用預設的字。</div></div>
        <div class="se-tools"><label class="se-lgsel"><span>語言</span><select id="se-lang" aria-label="選語言">${['zh','vi','en'].map(l => `<option value="${l}"${l === (S.seLg || 'zh') ? ' selected' : ''}>${({zh:'中文', vi:'Tiếng Việt', en:'English'})[l]}</option>`).join('')}</select></label><a class="btn btn-accent" href="/zh-tw?edit=1" title="打開官網，直接在網頁上點字修改">✏️ 在官網上直接改</a><a class="btn" href="index.html" target="_blank" rel="noopener">看官網 ↗</a></div></div>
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
    try { window.seEnhance && window.seEnhance(); } catch(_){}
    try { window.seTeacher && window.seTeacher(); } catch(_){}
    try { window.seFields && window.seFields(); } catch(_){}
    try { window.seRich && window.seRich(); } catch(_){}
    try { window.seTpl && window.seTpl(); } catch(_){}
  }
  window.renderSiteEd = render;

  async function save(btn){
    const b = btn || document.querySelector('.se-foot [data-se-save]');
    const keep = S.seNext;
    if (window.seTeacherSave && !(await window.seTeacherSave())) return;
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
      S.seCat = id; render(); try { const mm = document.querySelector('#panel-site .se-main'); const tb = document.querySelector('.topbar'); const off = ((tb && tb.getBoundingClientRect().height) || 64) + 16; const y = mm.getBoundingClientRect().top + window.scrollY - off; if (mm.getBoundingClientRect().top < off || mm.getBoundingClientRect().top > window.innerHeight * 0.5) window.scrollTo(0, Math.max(0, y)); setTimeout(() => { try { const t2 = mm.getBoundingClientRect().top; if (t2 < off - 4) window.scrollBy(0, t2 - off); } catch(_){} }, 60); } catch(_){} /* SCROLLTOP_V2272 Quinn：「按到那邊的框子，不是應該要出現在最上面嗎？」——換一塊時，右邊從標題開始看得到，不會被上面那條藍色擋住 */
      return; }
    if (t.closest('#panel-site [data-se-save]')){ ev.preventDefault(); save(t.closest('[data-se-save]')); return; }
    if (t.closest('#panel-site [data-se-drop]')){ S.seDirty = false; S.seTeachers = null; S.seTDirty = false; S.seT = 0; S.seCat = S.seNext || S.seCat; S.seNext = null; render(); return; }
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

/* SELIST_V2262 Quinn：常見問題那種「一行一筆」的大框框太亂——要有編輯、刪除，平常只列標題，點了才出現全文。
   底下還是原本那個文字框（藏起來），每改一下就寫回去，所以儲存方式、資料格式都跟以前一樣。 */
(function(){
  const LISTS = {
    faq_body:      {c:['問題','答案'], long:[1], add:'＋ 新增一題', lb:'常見問題（點一題就能改）'},
    services_body: {c:['圖示＋標題','說明'], long:[1], add:'＋ 新增一項服務', lb:'服務項目（點一項就能改）'},
    classes_body:  {c:['班名','程度／目標','時段','目前／開班人數（例 3/6）','狀態（選填）'], long:[], add:'＋ 新增一班', lb:'招生中的班級（點一班就能改）'},
    cases_ag_body: {c:['代稱（例：阮同學）','錄取學校','科系／學位','年份','一句話（可不填）'], long:[4], add:'＋ 新增一位', lb:'錄取案例（點一位就能改）'},
    cases_itv_body:{c:['代稱（例：阮同學）','學校／單位','結果','年份','一句話（可不填）'], long:[4], add:'＋ 新增一位', lb:'面試案例（點一位就能改）'},
    reviews_body:  {c:['評價內容','姓名'], long:[0], sep:'——', add:'＋ 新增一則', lb:'評價（點一則就能改）'},
    price_body:    {c:['內容'], long:[0], add:'＋ 新增一項', lb:'學費方案（點一項就能改）'}
  };
  const LGN = {zh:'中文', vi:'Tiếng Việt', en:'English', '':''};
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function build(k, spec){
    const tas = ['zh','vi','en'].map(lg => document.getElementById('site-' + k + '-' + lg)).filter(Boolean);
    const one = document.getElementById('site-' + k);
    const src = tas.length ? tas.map(t => ({t, lg: t.id.split('-').pop()})) : ((one && one.tagName === 'TEXTAREA') ? [{t: one, lg: ''}] : []);
    if (!src.length) return;
    const f = src[0].t.closest('.se-f'); if (!f || f.getAttribute('data-sl')) return; f.setAttribute('data-sl', '1');
    src.forEach(x => { const r = x.t.closest('.se-lr') || x.t; r.style.display = 'none'; });
    const lab = f.querySelector('.se-l'); if (lab) lab.textContent = spec.lb;
    const n = spec.c.length, sepIn = spec.sep ? /\s*——\s*/ : /\s*[｜|]\s*/, sepOut = spec.sep ? ' —— ' : ' ｜ ';
    const parse = t => String(t.value || '').split('\n').map(s => s.trim()).filter(Boolean).map(s => {
      let p = s.split(sepIn); if (p.length > n) p = p.slice(0, n - 1).concat([p.slice(n - 1).join(sepOut.trim() + ' ')]);
      while (p.length < n) p.push(''); return p; });
    const st = {lg: (src.find(x => x.lg === (S.seLg || 'zh')) || src[0]).lg, open: -1, del: -1, rows: {}};
    document.addEventListener('se-lang', () => { if (!box.isConnected) return; const l = S.seLg || 'zh'; if (src.some(x => x.lg === l)){ st.lg = l; st.open = -1; st.del = -1; draw(); } });
    src.forEach(x => { st.rows[x.lg] = parse(x.t); });
    const ta = () => src.find(x => x.lg === st.lg).t;
    const write = () => { const t = ta();
      t.value = st.rows[st.lg].map(r => { const a = r.map(v => String(v || '').replace(/\s*\n\s*/g, ' ').trim()); while (a.length > 1 && !a[a.length - 1]) a.pop(); return a.join(sepOut); })
        .filter(s => s.replace(/[｜|—\s]/g, '')).join('\n');
      t.dispatchEvent(new Event('input', {bubbles: true})); };
    const box = document.createElement('div'); box.className = 'sl'; f.appendChild(box);
    function draw(focus){
      const rows = st.rows[st.lg];
      const tabs = src.length > 1 ? `<div class="sl-tabs" role="tablist">${src.map(x => `<button type="button" role="tab" class="sl-tab${x.lg===st.lg?' on':''}" data-lg="${x.lg}" aria-selected="${x.lg===st.lg}">${LGN[x.lg]}<span>${st.rows[x.lg].length}</span></button>`).join('')}</div>` : '';
      const items = rows.map((r, i) => {
        const on = i === st.open;
        const head = `<div class="sl-r"><button type="button" class="sl-h" data-i="${i}" aria-expanded="${on}"><span class="sl-n">${i + 1}</span><span class="sl-t">${E(r[0]) || '<i>（還沒填）</i>'}</span><span class="sl-c">${on ? '▾' : '▸'}</span></button><button type="button" class="sl-ib" data-edit="${i}" title="${on ? '收起' : '編輯'}" aria-label="${on ? '收起' : '編輯'}">${on ? '▴' : '✏️'}</button><button type="button" class="sl-ib del${st.del===i?' sure':''}" data-del="${i}" title="刪除" aria-label="刪除">${st.del===i?'確定？':'🗑'}</button></div>`;/* SLROW_V2263 Quinn：「刪除是刪除每一句，編輯也是」「下拉方式」——每一句旁邊直接有編輯、刪除；點問題往下拉出答案 */
        if (!on) return `<div class="sl-it">${head}</div>`;
        const fields = spec.c.map((c, j) => `<label class="sl-fl"><span>${c}</span>${spec.long.indexOf(j) >= 0 ? `<textarea data-j="${j}" rows="3">${E(r[j])}</textarea>` : `<input data-j="${j}" value="${E(r[j])}">`}</label>`).join('');
        return `<div class="sl-it on">${head}<div class="sl-b" data-i="${i}">${fields}<div class="sl-acts"><span style="flex:1"></span><button type="button" class="btn btn-sm btn-accent" data-ok>完成</button></div></div></div>`;
      }).join('');
      box.innerHTML = tabs + `<div class="sl-list">${items || '<div class="sl-empty">還沒有任何一筆。</div>'}</div><button type="button" class="btn sl-add" data-add>${spec.add}</button><div class="sl-note">改完記得按最下面的「💾 儲存」。</div>`;
      if (focus){ const el = box.querySelector('.sl-it.on input,.sl-it.on textarea'); if (el) el.focus(); }
    }
    box.addEventListener('click', ev => {
      const t = ev.target.closest('button'); if (!t || !box.contains(t)) return;
      if (t.hasAttribute('data-lg')){ st.lg = t.getAttribute('data-lg'); st.open = -1; st.del = -1; draw(); return; }
      if (t.classList.contains('sl-h')){ const i = +t.getAttribute('data-i'); st.open = st.open === i ? -1 : i; st.del = -1; draw(); return; }
      if (t.hasAttribute('data-edit')){ const i = +t.getAttribute('data-edit'); st.open = st.open === i ? -1 : i; st.del = -1; draw(st.open === i); return; }
      if (t.hasAttribute('data-ok')){ st.open = -1; st.del = -1; draw(); return; }
      if (t.hasAttribute('data-add')){ st.rows[st.lg].push(new Array(n).fill('')); st.open = st.rows[st.lg].length - 1; st.del = -1; draw(true); return; }
      if (t.hasAttribute('data-del')){ const i = +t.getAttribute('data-del');
        if (st.del !== i){ st.del = i; draw(); return; }
        st.rows[st.lg].splice(i, 1); st.open = -1; st.del = -1; write(); draw(); return; }
    });
    box.addEventListener('input', ev => {
      const el = ev.target, b = el.closest('.sl-b'); if (!b || !el.hasAttribute('data-j')) return;
      const i = +b.getAttribute('data-i'), j = +el.getAttribute('data-j');
      st.rows[st.lg][i][j] = el.value; write();
      if (j === 0){ const h = box.querySelector('.sl-h[data-i="' + i + '"] .sl-t'); if (h) h.textContent = el.value || '（還沒填）'; }
    });
    draw();
  }

  window.seEnhance = function(){ Object.keys(LISTS).forEach(k => { try { build(k, LISTS[k]); } catch(_){} }); };

  const c = document.createElement('style');
  c.textContent = '.sl-tabs{display:flex;gap:6px;margin:2px 0 10px;flex-wrap:wrap}.sl-tab{all:unset;cursor:pointer;padding:7px 14px;border-radius:999px;background:#EEF2F8;color:#33415C;font-size:14px;display:flex;gap:6px;align-items:center;min-height:32px}.sl-tab span{font-size:12px;background:#fff;border-radius:999px;padding:0 7px;color:#5B6B80}.sl-tab.on{background:#1E4C86;color:#fff}.sl-tab.on span{color:#1E4C86}'
    + '.sl-list{border:1px solid #DCE5F0;border-radius:12px;overflow:hidden;background:#fff}.sl-it+.sl-it{border-top:1px solid #EEF2F7}'
    + '.sl-h{all:unset;box-sizing:border-box;width:100%;display:flex;gap:12px;align-items:center;padding:12px 14px;cursor:pointer;min-height:48px}.sl-h:hover{background:#F6F9FD}.sl-h:focus-visible{outline:2px solid #1E4C86;outline-offset:-2px}'
    + '.sl-n{flex:none;width:24px;height:24px;border-radius:50%;background:#EEF2F8;color:#1E4C86;font-size:12.5px;font-weight:700;display:grid;place-items:center}.sl-t{flex:1;min-width:0;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sl-t i{color:#9AA6BC;font-style:normal}.sl-c{color:#8A97AA}'
    + '.sl-it.on{background:#F8FAFD}.sl-it.on .sl-h{font-weight:700}.sl-it.on .sl-t{white-space:normal}.sl-b{padding:2px 14px 14px 50px}.sl-fl{display:block;margin-bottom:10px}.sl-fl span{display:block;font-size:12.5px;color:#5B6B80;margin-bottom:4px}'
    + '.sl-acts{display:flex;gap:8px;align-items:center}.sl-del{color:#A33227}.sl-del.sure{background:#A33227;color:#fff;border-color:#A33227}'
    + '.sl-add{margin-top:10px}.sl-empty{padding:16px;color:#8A97AA;font-size:14px}.sl-note{font-size:12.5px;color:#8A97AA;margin-top:8px}'
    + '.sl-r{display:flex;align-items:center;gap:4px;padding-right:10px}.sl-r .sl-h{flex:1;width:auto}.sl-ib{all:unset;cursor:pointer;flex:none;padding:7px 11px;border-radius:8px;font-size:13.5px;color:#1E4C86;white-space:nowrap}.sl-ib:hover{background:#EEF3FA}.sl-ib:focus-visible{outline:2px solid #1E4C86}.sl-ib.del{color:#A33227}.sl-ib.del:hover{background:#FBECEA}.sl-ib.del.sure{background:#A33227;color:#fff}'
    + '@media(max-width:860px){.sl-b{padding-left:14px}.sl-ib{padding:7px 7px}}';
  document.head.appendChild(c);
})();
/* SETEACH_V2262 Quinn：「如果我現在要新增師資呢？然後照片要上傳，要怎麼去做」
   「老師介紹」上面多一排老師名單：第一位是原本的主要老師（欄位照舊），
   ＋ 新增一位老師 → 名字、頭銜、介紹、資歷各三種語言、照片直接上傳（自動縮小）。
   其他老師存在 site.teachers_json（一段文字），官網會排在主要老師下面。 */
(function(){
  const LG = ['zh','vi','en'], LGN = {zh:'中文', vi:'Tiếng Việt', en:'English'};
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const F = [{k:'name', t:'名字'}, {k:'role', t:'頭銜（例：華語老師）'}, {k:'intro', t:'介紹（可多行）', area:1, rows:3}, {k:'cv', t:'資歷（每段用「# 標題」開頭，項目每行用「-」開頭）', area:1, rows:6}];
  const tname = t => (t && t.name && (t.name.zh || t.name.vi || t.name.en)) || '';
  function load(){ try { const a = JSON.parse((S.site && S.site.teachers_json) || '[]'); return Array.isArray(a) ? a : []; } catch(_) { return []; } }
  function shrink(file, cb){
    const rd = new FileReader();
    rd.onload = () => { const im = new Image();
      im.onload = () => { const m = 560, s = Math.min(1, m / Math.max(im.width, im.height)); const c = document.createElement('canvas');
        c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.82)); };
      im.onerror = () => { try { toast('這個檔案讀不出來，換一張 JPG 或 PNG 試試'); } catch(_){} };
      im.src = rd.result; };
    rd.readAsDataURL(file);
  }
  const dirty = () => { S.seTDirty = true; S.seDirty = true; };

  window.seTeacher = function(){
    if (S.seCat !== 'teacher') return;
    const body = document.getElementById('se-body'); if (!body || body.querySelector('.tc-bar')) return;
    if (!S.seTeachers){ S.seTeachers = load(); S.seTDirty = false; }
    if (S.seT == null || S.seT > S.seTeachers.length) S.seT = 0;
    const groups = [].slice.call(body.querySelectorAll('.se-g'));

    /* 主要老師的照片：多一顆「上傳照片」 */
    const ph = document.getElementById('site-about_photo');
    if (ph && !ph.getAttribute('data-up')){ ph.setAttribute('data-up', '1');
      const w = document.createElement('div'); w.className = 'tc-up';
      w.innerHTML = '<img class="tc-pv" alt=""><label class="btn btn-sm tc-fb">📷 上傳照片<input type="file" accept="image/*"></label><button type="button" class="btn btn-sm" data-clr>清除照片</button><span class="tc-tip">選一張照片，會自動縮小；也可以照舊貼圖片網址。</span>';
      ph.parentNode.insertBefore(w, ph);
      const pv = w.querySelector('img');
      const sync = () => { const v = ph.value || ''; pv.src = v; pv.style.display = v ? '' : 'none'; ph.style.display = /^data:/.test(v) ? 'none' : ''; };
      sync();
      w.querySelector('input').addEventListener('change', ev => { const f = ev.target.files && ev.target.files[0]; if (f) shrink(f, u => { ph.value = u; sync(); S.seDirty = true; drawBar(); ph.dispatchEvent(new Event('input', {bubbles: true})); }); });
      w.querySelector('[data-clr]').addEventListener('click', () => { ph.value = ''; sync(); S.seDirty = true; drawBar(); ph.dispatchEvent(new Event('input', {bubbles: true})); });
      ph.addEventListener('input', sync);
    }

    const bar = document.createElement('div'); bar.className = 'tc-bar';
    const fm = document.createElement('div'); fm.className = 'tc-form';
    body.insertBefore(fm, body.firstChild); body.insertBefore(bar, body.firstChild);

    function drawBar(){
      const mn = (document.getElementById('site-about_t-zh') || {}).value || '主要老師', mp = (ph && ph.value) || '';
      const all = [{n: mn, p: mp}].concat(S.seTeachers.map(t => ({n: tname(t) || '新老師', p: t.photo || ''})));
      bar.innerHTML = '<div class="tc-h">老師名單 <small>點一位就能改；＋ 可以新增</small></div><div class="tc-list">' + all.map((t, i) =>
        `<button type="button" class="tc-c${i === S.seT ? ' on' : ''}" data-tc="${i}"><span class="tc-av">${t.p ? `<img src="${E(t.p)}" alt="">` : E((t.n || '師').charAt(0))}</span><span class="tc-tx"><b>${E(t.n)}</b><small>${i ? '第 ' + (i + 1) + ' 位' : '主要老師'}</small></span></button>`).join('')
        + '<button type="button" class="tc-c tc-add" data-tc-add><span class="tc-av">＋</span><span class="tc-tx"><b>新增一位老師</b><small>名字、照片、介紹</small></span></button></div>';
    }
    function drawForm(){
      if (S.seT === 0){ groups.forEach(g => g.style.display = ''); fm.innerHTML = ''; fm.style.display = 'none'; return; }
      groups.forEach(g => g.style.display = 'none'); fm.style.display = '';
      const t = S.seTeachers[S.seT - 1];
      fm.innerHTML = `<div class="se-g"><div class="se-gh">第 ${S.seT + 1} 位老師</div>`
        + `<div class="se-f"><label class="se-l">照片</label><div class="tc-up"><img class="tc-pv" alt="" src="${E(t.photo || '')}"${t.photo ? '' : ' style="display:none"'}><label class="btn btn-sm tc-fb">📷 ${t.photo ? '換一張照片' : '上傳照片'}<input type="file" accept="image/*" data-tc-file></label>${t.photo ? '<button type="button" class="btn btn-sm" data-tc-pclr>清除照片</button>' : ''}<span class="tc-tip">選一張照片，會自動縮小成適合網站的大小。</span></div></div>`
        + F.map(f => `<div class="se-f"><label class="se-l">${f.t}</label>` + LG.map(lg => `<div class="se-lr${f.area ? ' ta' : ''}"><span>${LGN[lg]}</span>${f.area ? `<textarea data-k="${f.k}" data-lg="${lg}" rows="${f.rows}">${E((t[f.k] || {})[lg])}</textarea>` : `<input data-k="${f.k}" data-lg="${lg}" value="${E((t[f.k] || {})[lg])}">`}</div>`).join('') + '</div>').join('')
        + `<div class="sl-acts"><button type="button" class="btn btn-sm sl-del${S.seTDel ? ' sure' : ''}" data-tc-del>${S.seTDel ? '確定刪除這位老師？' : '🗑 刪除這位老師'}</button><span style="flex:1"></span><span class="tc-tip">改完按最下面的「💾 儲存」</span></div></div>`;
    }
    bar.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-tc-add')){ S.seTeachers.push({name:{}, role:{}, intro:{}, cv:{}, photo:''}); S.seT = S.seTeachers.length; S.seTDel = false; dirty(); drawBar(); drawForm(); const i = fm.querySelector('input[data-k="name"]'); if (i) i.focus(); return; }
      if (b.hasAttribute('data-tc')){ S.seT = +b.getAttribute('data-tc'); S.seTDel = false; drawBar(); drawForm(); }
    });
    fm.addEventListener('input', ev => { const el = ev.target; const k = el.getAttribute('data-k'), lg = el.getAttribute('data-lg'); if (!k) return;
      const t = S.seTeachers[S.seT - 1]; t[k] = Object.assign({}, t[k] || {}); t[k][lg] = el.value; dirty();
      if (k === 'name'){ const c = bar.querySelector('.tc-c.on .tc-tx b'); if (c) c.textContent = tname(t) || '新老師'; } });
    fm.addEventListener('change', ev => { const el = ev.target; if (!el.hasAttribute('data-tc-file')) return; const f = el.files && el.files[0]; if (!f) return;
      shrink(f, u => { S.seTeachers[S.seT - 1].photo = u; dirty(); drawBar(); drawForm(); }); });
    fm.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-tc-pclr')){ S.seTeachers[S.seT - 1].photo = ''; dirty(); drawBar(); drawForm(); return; }
      if (b.hasAttribute('data-tc-del')){ if (!S.seTDel){ S.seTDel = true; drawForm(); return; }
        S.seTeachers.splice(S.seT - 1, 1); S.seT = 0; S.seTDel = false; dirty(); drawBar(); drawForm(); } });
    drawBar(); drawForm();
  };

  /* 儲存：先存其他老師，再用原本的方式存其餘欄位 */
  window.seTeacherSave = async function(){
    if (!S.seTeachers || !S.seTDirty) return true;
    const arr = S.seTeachers.filter(t => t && (tname(t) || t.photo));
    const txt = JSON.stringify(arr);
    if (txt.length > 800000){ try { toast('照片太多太大了，存不進去。請刪掉一兩位或換小一點的照片'); } catch(_){} return false; }
    if (!S.site || !S.site.id){ try { toast('請先在別的區塊存一次，再新增老師'); } catch(_){} return false; }
    try { await DB.update('site', S.site.id, {teachers_json: txt}); S.site = Object.assign({}, S.site, {teachers_json: txt}); S.seTeachers = null; S.seTDirty = false; return true; }
    catch(err){ try { toast('老師資料存不進去：' + ((err && err.message) || err)); } catch(_){} return false; }
  };

  const c = document.createElement('style');
  c.textContent = '.tc-bar{padding:14px 0 6px;border-bottom:1px solid #EEF2F7}.tc-h{font-weight:800;font-size:15.5px;color:#16365F;margin-bottom:10px}.tc-h small{font-weight:400;color:#8A97AA;font-size:12.5px;margin-left:6px}'
    + '.tc-list{display:flex;gap:10px;flex-wrap:wrap}.tc-c{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:10px;align-items:center;padding:8px 14px 8px 8px;border:1.5px solid #DCE5F0;border-radius:14px;background:#fff;min-height:56px;max-width:100%}.tc-c:hover{border-color:#9DB6D6}.tc-c.on{border-color:#1E4C86;box-shadow:0 0 0 3px rgba(30,76,134,.14)}.tc-c:focus-visible{outline:2px solid #1E4C86}'
    + '.tc-av{flex:none;width:40px;height:40px;border-radius:10px;background:#1E4C86;color:#fff;display:grid;place-items:center;font-weight:700;overflow:hidden}.tc-av img{width:100%;height:100%;object-fit:cover}.tc-add{border-style:dashed}.tc-add .tc-av{background:#EEF2F8;color:#1E4C86;font-size:20px}'
    + '.tc-tx{min-width:0}.tc-tx b{display:block;font-size:14.5px}.tc-tx small{display:block;font-size:12px;color:#8A97AA}'
    + '.tc-up{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px}.tc-pv{width:88px;height:88px;border-radius:14px;object-fit:cover;border:1px solid #DCE5F0}.tc-fb{position:relative;overflow:hidden;cursor:pointer}.tc-fb input{position:absolute;inset:0;opacity:0;cursor:pointer}.tc-tip{font-size:12.5px;color:#8A97AA}';
  document.head.appendChild(c);
})();

/* SELANG_V2264 Quinn：「每一個語言換的時候選擇語言再跑出，類似網址後面 /vi、/en、/zh-tw」——右上角下拉選語言，下面只顯示那一種語言 */
(function(){
  document.addEventListener('change', ev => { const s = ev.target; if (!s || s.id !== 'se-lang') return;
    S.seLg = s.value; const se = document.querySelector('#panel-site .se'); if (se){ se.classList.remove('lg-zh', 'lg-vi', 'lg-en'); se.classList.add('lg-' + S.seLg); }
    const pk = document.querySelector('#panel-site .se-peek'); if (pk) pk.setAttribute('href', pk.getAttribute('href').replace(/^\/(zh|vi|en)/, '/' + S.seLg));
    document.dispatchEvent(new Event('se-lang')); });
  const c = document.createElement('style');
  c.textContent = '.se-tools{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.se-lgsel{display:flex;gap:8px;align-items:center;font-size:14px;color:#33415C;white-space:nowrap}.se-lgsel span{white-space:nowrap}.se-lgsel select{font:inherit;font-size:15px;padding:8px 34px 8px 12px;border:1.5px solid #1E4C86;border-radius:10px;background:#fff;color:#16365F;font-weight:700;min-height:42px;cursor:pointer}'
    + '.se.lg1 .sl-tabs{display:none}.se.lg1 .se-lr{grid-template-columns:minmax(0,1fr)}.se.lg1 .se-lr>span{display:none}'
    + '.se.lg-zh .se-lr:has([id$="-vi"],[id$="-en"],[data-lg="vi"],[data-lg="en"]){display:none}'
    + '.se.lg-vi .se-lr:has([id$="-zh"],[id$="-en"],[data-lg="zh"],[data-lg="en"]){display:none}'
    + '.se.lg-en .se-lr:has([id$="-zh"],[id$="-vi"],[data-lg="zh"],[data-lg="vi"]){display:none}';
  document.head.appendChild(c);
})();

/* FIELDSAVE_V2271 Quinn：「儲存希望是儲存每一行的」「保留 icon 就好，不需要文字」——每一個欄位右邊一顆 💾，改了就亮起來，按了只存這一項 */
(function(){
  const kOf = f => { const el = f.querySelector('input[id^="site-"],textarea[id^="site-"]'); if (!el) return null; const m = el.id.match(/^site-([a-z0-9_]+?)(?:-(zh|vi|en))?$/i); return m ? m[1] : null; };
  const specOf = k => { for (const g of SITE_SPEC) for (const f of g.fields) if (f.k === k) return f; return null; };
  const valOf = (k, sp) => {
    if (sp && sp.toggle){ const el = document.getElementById('site-' + k); return el && el.checked ? 'on' : ''; }
    if (sp && sp.ml){ const o = {}; ['zh','vi','en'].forEach(lg => { const el = document.getElementById('site-' + k + '-' + lg); o[lg] = el ? el.value.trim() : ''; }); return o; }
    const el = document.getElementById('site-' + k); return el ? el.value.trim() : ''; };
  window.seFields = function(){
    const body = document.getElementById('se-body'); if (!body) return;
    body.querySelectorAll('.se-f').forEach(f => {
      if (f.getAttribute('data-fs')) return; const k = kOf(f); if (!k) return; f.setAttribute('data-fs', k);
      const lab = f.querySelector('.se-l'); if (!lab) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'se-fs'; b.setAttribute('data-fs-k', k); b.title = '只儲存這一項'; b.setAttribute('aria-label', '只儲存這一項'); b.textContent = '💾'; b.disabled = true;
      lab.appendChild(b);
    });
  };
  const mark = el => { const f = el && el.closest && el.closest('#se-body .se-f[data-fs]'); if (!f) return; f.setAttribute('data-dirty', '1'); const b = f.querySelector('.se-fs'); if (b){ b.disabled = false; b.classList.add('on'); b.textContent = '💾'; } };
  document.addEventListener('input', ev => mark(ev.target), true);
  document.addEventListener('change', ev => mark(ev.target), true);
  document.addEventListener('click', async ev => {
    const b = ev.target && ev.target.closest && ev.target.closest('#se-body .se-fs'); if (!b) return;
    ev.preventDefault(); ev.stopPropagation(); if (b.disabled) return;
    const k = b.getAttribute('data-fs-k'), f = b.closest('.se-f'), v = valOf(k, specOf(k));
    if (!S.site || !S.site.id){ try { toast('請按最下面的「💾 儲存」'); } catch(_){} return; }
    b.disabled = true; b.textContent = '…';
    try { await DB.update('site', S.site.id, {[k]: v}); S.site = Object.assign({}, S.site, {[k]: v});
      f.removeAttribute('data-dirty'); b.classList.remove('on'); b.textContent = '✓'; setTimeout(() => { if (!f.getAttribute('data-dirty')) b.textContent = '💾'; }, 1500);
      if (!document.querySelector('#se-body .se-f[data-dirty]') && !S.seTDirty) S.seDirty = false;
      try { toast('已儲存這一項'); } catch(_){} }
    catch(e){ b.disabled = false; b.textContent = '💾'; try { toast('存不進去：' + ((e && e.message) || e)); } catch(_){} }
  }, true);
  const c = document.createElement('style');
  c.textContent = '.se-l{display:flex!important;align-items:center;gap:10px}.se-fs{all:unset;margin-left:auto;cursor:pointer;width:34px;height:34px;border-radius:9px;display:grid;place-items:center;font-size:17px;opacity:.28;flex:none}.se-fs.on{opacity:1;background:#E8EFF8;box-shadow:inset 0 0 0 1.5px #1E4C86}.se-fs.on:hover{background:#D9E5F4}.se-fs:focus-visible{outline:2px solid #1E4C86}.se-fs[disabled]{cursor:default}';
  document.head.appendChild(c);
})();
/* NAVFIT_V2271 Quinn：「左邊框子，藍色的地方跑出來了」 */(function(){const c=document.createElement('style');c.textContent='.se-nav{overflow:hidden}.se-it{width:100%;min-width:0}.se-tx{flex:1;min-width:0}.sl-ib{font-size:16px!important;padding:6px 9px!important}';document.head.appendChild(c);})();

/* RICHED_V2274 Quinn：「點進去，然後可以放大，然後調整大小、標題、顏色之類的」——首頁主標題旁邊一顆「✎ 放大編輯」，
   打開是一個大框，看起來就像官網上的標題；選字以後可以：藍色強調、換顏色、放大縮小、換行、清除。按「完成」寫回欄位。 */
(function(){
  const RICH = ['hero_title','hero_sub','feat1_d','feat2_d','feat3_d','about_d'];/* RICH2_V2276 Quinn：「類似跟 word 一樣，顏色、字的大小、標題」——副標、三個特色、老師介紹也能放大編輯；多了粗體、斜體、底線、標題 */
  const COLORS = [['#1E4C86','深藍'],['#C23B3B','紅'],['#16202E','黑'],['#7A8BA3','灰']];
  const SZ = {'1':'.7em','2':'.8em','3':'1em','4':'1.1em','5':'1.25em','6':'1.45em','7':'1.7em'};
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const okColor = v => /^#[0-9a-f]{3,8}$/i.test(v) || /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/i.test(v);
  const okSize = v => /^(0?\.\d+|1(\.\d+)?|2(\.0+)?)em$/.test(v);
  function clean(node){
    let out = '';
    node.childNodes.forEach(n => {
      if (n.nodeType === 3){ out += E(n.nodeValue); return; }
      if (n.nodeType !== 1) return;
      const t = n.tagName, inner = clean(n);
      if (t === 'BR'){ out += '<br>'; return; }
      if (t === 'DIV' || t === 'P'){ out += (out && !/<br>$/.test(out) ? '<br>' : '') + inner; return; }
      if (t === 'B' || t === 'STRONG'){ out += inner ? '<b>' + inner + '</b>' : ''; return; }
      if (t === 'I' || t === 'EM'){ out += inner ? '<i>' + inner + '</i>' : ''; return; }
      if (t === 'U'){ out += inner ? '<u>' + inner + '</u>' : ''; return; }
      let col = '', fs = '';
      if (t === 'FONT'){ const c = n.getAttribute('color') || ''; if (okColor(c)) col = c; const s = n.getAttribute('size'); if (SZ[s]) fs = SZ[s]; }
      if (n.style){ if (n.style.color && okColor(n.style.color)) col = n.style.color; if (n.style.fontSize && okSize(n.style.fontSize)) fs = n.style.fontSize; if (n.style.fontWeight === 'bold' || +n.style.fontWeight >= 600){ out += inner ? '<b>' + inner + '</b>' : ''; return; } }
      const st = (col ? 'color:' + col + ';' : '') + (fs && fs !== '1em' ? 'font-size:' + fs + ';' : '');
      out += st && inner ? '<span style="' + st + '">' + inner + '</span>' : inner;
    });
    return out;
  }
  function open(k){
    const lg = S.seLg || 'zh', inp = document.getElementById('site-' + k + '-' + lg); if (!inp) return;
    const ov = document.createElement('div'); ov.className = 'rx-ov';
    ov.innerHTML = '<div class="rx-box" role="dialog" aria-label="放大編輯"><div class="rx-hd"><b>✎ 放大編輯・' + ({zh:'中文',vi:'Tiếng Việt',en:'English'})[lg] + '</b><button type="button" class="rx-x" data-rx="x" aria-label="關閉">×</button></div>'
      + '<div class="rx-tb"><span class="rx-tip">先選字，再按：</span>' + (k === 'hero_title' ? '<button type="button" data-rx="b" title="藍色強調（官網上的藍字）"><b style="color:#1E4C86">強調</b></button>' : '<button type="button" data-rx="b" title="粗體"><b>B</b></button>') + '<button type="button" data-rx="i" title="斜體"><i>I</i></button><button type="button" data-rx="u" title="底線"><u>U</u></button><button type="button" data-rx="h" title="標題（大一點的粗字）"><b>標題</b></button>'
      + COLORS.map(c => '<button type="button" data-rx="c" data-v="' + c[0] + '" title="' + c[1] + '"><i style="background:' + c[0] + '"></i></button>').join('')
      + '<button type="button" data-rx="s" data-v="6" title="放大">A＋</button><button type="button" data-rx="s" data-v="2" title="縮小">A－</button>'
      + '<button type="button" data-rx="br" title="在游標的地方換行">↵ 換行</button><button type="button" data-rx="clr" title="選起來的字恢復普通樣子">清除樣式</button></div>'
      + '<div class="rx-ed" contenteditable="true" spellcheck="false"></div>'
      + '<div class="rx-ft"><span class="rx-tip">上面看到的，大致就是官網上的樣子。</span><span style="flex:1"></span><button type="button" class="btn" data-rx="x">取消</button><button type="button" class="btn btn-accent" data-rx="ok">完成</button></div></div>';
    document.body.appendChild(ov);
    const ed = ov.querySelector('.rx-ed'); if (k !== 'hero_title') ed.classList.add('rx-sm'); ed.innerHTML = /</.test(inp.value || '') ? inp.value : E(inp.value || '').replace(/\n/g, '<br>'); ed.focus();
    try { document.execCommand('styleWithCSS', false, false); } catch(_){}
    ov.addEventListener('mousedown', ev => { if (ev.target.closest('.rx-tb button')) ev.preventDefault(); });
    ov.addEventListener('click', ev => {
      const b = ev.target.closest('[data-rx]'); if (!b){ if (ev.target === ov) ov.remove(); return; }
      const a = b.getAttribute('data-rx'), v = b.getAttribute('data-v');
      if (a === 'x'){ ov.remove(); return; }
      if (a === 'ok'){ inp.value = clean(ed).replace(/(<br>)+$/, ''); inp.dispatchEvent(new Event('input', {bubbles: true})); ov.remove(); try { toast('改好了，記得按 💾 儲存'); } catch(_){} return; }
      ed.focus();
      if (a === 'b') document.execCommand('bold');
      else if (a === 'i') document.execCommand('italic');
      else if (a === 'u') document.execCommand('underline');
      else if (a === 'h'){ document.execCommand('bold'); document.execCommand('fontSize', false, '5'); }
      else if (a === 'c') document.execCommand('foreColor', false, v);
      else if (a === 's') document.execCommand('fontSize', false, v);
      else if (a === 'br') document.execCommand('insertLineBreak');
      else if (a === 'clr') document.execCommand('removeFormat');
    });
  }
  window.seRich = function(){
    RICH.forEach(k => { const f = document.querySelector('#se-body .se-f[data-fs="' + k + '"]') || (document.getElementById('site-' + k + '-zh') || {closest: () => null}).closest('.se-f');
      if (!f || f.querySelector('.rx-open')) return; const lab = f.querySelector('.se-l'); if (!lab) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-sm rx-open'; b.textContent = '✎ 放大編輯'; b.title = '打開大框，可以改顏色、大小、換行';
      b.addEventListener('click', () => open(k)); const fs = lab.querySelector('.se-fs'); lab.insertBefore(b, fs || null); });
  };
  const c = document.createElement('style');
  c.textContent = '.rx-open{margin-left:auto}.rx-open+.se-fs{margin-left:0}'
    + '.rx-ov{position:fixed;inset:0;z-index:99999;background:rgba(14,28,48,.45);display:grid;place-items:center;padding:16px}'
    + '.rx-box{background:#fff;border-radius:18px;width:min(980px,100%);max-height:92vh;display:flex;flex-direction:column;box-shadow:0 30px 80px rgba(0,0,0,.3);overflow:hidden}'
    + '.rx-hd{display:flex;justify-content:space-between;align-items:center;padding:14px 20px;border-bottom:1px solid #EEF2F7;font-size:16px}.rx-x{all:unset;cursor:pointer;font-size:22px;width:36px;height:36px;display:grid;place-items:center;border-radius:8px}.rx-x:hover{background:#F2F6FB}'
    + '.rx-tb{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:10px 20px;background:#F6F9FD;border-bottom:1px solid #EEF2F7}.rx-tb button{all:unset;cursor:pointer;min-width:38px;height:38px;padding:0 10px;box-sizing:border-box;border-radius:9px;background:#fff;border:1px solid #DCE5F0;display:grid;place-items:center;font-size:14.5px;color:#16202E}.rx-tb button:hover{border-color:#1E4C86}.rx-tb i{display:block;width:18px;height:18px;border-radius:50%}'
    + '.rx-tip{font-size:13px;color:#7A8BA3}'
    + '.rx-ed{min-height:220px;overflow:auto;padding:34px 40px;outline:0;font:900 clamp(30px,4.4vw,54px)/1.22 "Noto Serif TC","Songti TC",serif;color:#16202E;letter-spacing:1px;background:linear-gradient(180deg,#F5F8FC,#fff)}.rx-ed b{color:#1E4C86}'
    + '.rx-ed.rx-sm{font:400 19px/1.8 "Noto Sans TC","PingFang TC",sans-serif;letter-spacing:0;color:#33415C;min-height:260px}.rx-ed.rx-sm b{color:inherit}'
    + '.rx-ft{display:flex;gap:10px;align-items:center;padding:12px 20px;border-top:1px solid #EEF2F7}';
  document.head.appendChild(c);
})();

/* ADMINHOST_V2274 qnachinese-admin.vercel.app：官網編輯專用網址——登入老師帳號以後直接進「官網編輯」 */
(function(){
  if (!/^qnachinese-admin\./i.test(location.hostname)) return;
  document.documentElement.classList.add('se-admin');
  /* ADMINTOP_V2276 Quinn：「爲什麼左邊有這個東西？」——新網址的版面記錄是空的，預設成左邊選單；這裡固定用上面選單，跟原本後台一樣 */
  try { localStorage.setItem('qna_layout', 'top'); } catch(_){}
  try { document.body.classList.add('layout-top'); } catch(_){}
  try { document.title = '官網編輯・美娟華語工作室'; } catch(_){}
  let done = false;
  setInterval(() => { try { const app = document.getElementById('app');
    if (!done && app && !app.classList.contains('hide') && typeof S !== 'undefined'){ done = true; if (S.tab !== 'site') H.tab('site'); } } catch(_){} }, 400);
  const c = document.createElement('style');
  c.textContent = '.se-admin #sk-tab{display:none!important}';
  document.head.appendChild(c);
})();

/* SETPL_V2277 Quinn：「做到網頁那邊類似出現一個 templates 之類的？」——每一塊右上角「📋 範本」，
   打開看到這一塊可以用的範本，勾了按「套用」就填進欄位（○○ 的地方換成自己的），再按 💾 儲存。
   預設只勾空白的欄位，不會不小心蓋掉已經寫好的。評價不給範本——官網只放真的學生評價。 */
(function(){
  const T = {
    home: [
      {k:'hero_title', t:'主標題', v:'學好<b>華語</b>，一路陪你到<b>錄取</b>'},
      {k:'hero_sub', t:'副標說明', v:'華語一對一與小班教學，再加上讀書計劃・自傳撰寫、面試練習與代辦申請學校——從打好中文基礎到成功錄取，一位老師全程陪你走。'},
      {k:'hero_cta', t:'主要按鈕文字', v:'免費諮詢 / 試上'}
    ],
    teacher: [
      {k:'about_kicker', t:'區塊小標', v:'你的老師'},
      {k:'about_role', t:'頭銜', v:'QNA CHINESE 創辦人'},
      {k:'about_cv', t:'教師資歷', v:'# 學歷背景\n- ○○大學 ○○學系\n# 專業能力\n- ○○○○\n# 教學經歷\n- ○○○○\n# 我的教學特色\n- ○○○○'}
    ],
    price: [
      {k:'price_title', t:'學費方案・小標', v:'課程方案'},
      {k:'price_body', t:'學費方案', v:'一對一課程：每堂 ○○ 分鐘，○○○ 元\n小班課程（4–6 人）：每堂 ○○○ 元\n12 堂套票：每堂 ○○○ 元\n免費諮詢：先聊聊你的程度和目標，再決定怎麼上'},
      {k:'classes_h2', t:'招生班級・區塊標題', v:'招生中的班級'},
      {k:'classes_body', t:'招生中的班級', v:'初級會話班 ｜ 零基礎～初級 ｜ 週○ 晚上 ○:○○ ｜ 0/6 ｜\nTOCFL 檢定衝刺班 ｜ 中級 ｜ 週○ ○:○○ ｜ 0/4 ｜'},
      {k:'services_title', t:'服務項目・小標', v:'我提供的服務'},
      {k:'services_body', t:'服務項目', v:'💬 華語教學 ｜ 一對一、小班，從零基礎到檢定\n📝 讀書計劃・自傳撰寫 ｜ 陪你寫出有說服力的申請文件\n🎤 面試練習 ｜ 模擬口試，練到敢開口\n🎓 代辦申請學校 ｜ 從選校到送件一路處理'}
    ],
    faq: [
      {k:'faq_h2', t:'標題', v:'常見問題'},
      {k:'faq_body', t:'常見問題', v:'一堂課多久？ ｜ 一堂 ○○ 分鐘。\n可以改上課時間嗎？ ｜ 上課前 ○○ 小時告訴我，就可以改時間。\n需要買教材嗎？ ｜ ○○○○。\n怎麼付學費？ ｜ ○○○○。'}
    ],
    cases: [
      {k:'cases_kicker', t:'區塊小標', v:'成果'},
      {k:'cases_h2', t:'區塊標題', v:'學生的成功案例'},
      {k:'cases_ag_body', t:'代辦・錄取案例', v:'○同學 ｜ ○○大學 ｜ ○○學系 碩士 ｜ 2026 ｜ ○○○○'},
      {k:'cases_itv_body', t:'面試・通過案例', v:'○同學 ｜ ○○大學 ｜ 通過面試 ｜ 2026 ｜ ○○○○'}
    ],
    contact: [
      {k:'contact_note', t:'聯絡說明文字', v:'有任何問題，歡迎用 Zalo 或 Facebook 私訊我，我會盡快回覆。'}
    ],
    reviewtxt: []
  };
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const elOf = k => document.getElementById('site-' + k + '-' + (S.seLg || 'zh')) || document.getElementById('site-' + k);
  function open(){
    const list = (T[S.seCat] || []).filter(x => elOf(x.k));
    const ov = document.createElement('div'); ov.className = 'tp-ov';
    const body = list.length ? list.map((x, i) => { const el = elOf(x.k), has = !!String(el.value || '').trim();
        return '<label class="tp-it"><input type="checkbox" data-i="' + i + '"' + (has ? '' : ' checked') + '><span><b>' + E(x.t) + (has ? ' <em>會取代現在的內容</em>' : '') + '</b><pre>' + E(x.v) + '</pre></span></label>'; }).join('')
      : (S.seCat === 'reviewtxt' ? '<p class="tp-no">評價沒有範本：官網只放真的學生評價。學生在學習平台送出、你核准後，會自動加進來。</p>' : '<p class="tp-no">這一塊沒有範本。</p>');
    ov.innerHTML = '<div class="tp-box" role="dialog" aria-label="範本"><div class="tp-hd"><b>📋 範本</b><button type="button" class="tp-x" data-tp="x" aria-label="關閉">×</button></div>'
      + '<div class="tp-tip">勾要用的，按「套用」就會填進欄位。<b>○○</b> 的地方換成你自己的，最後按 💾 儲存。' + ((S.seLg || 'zh') !== 'zh' ? '（範本是中文，會填進目前選的語言，記得改成那個語言）' : '') + '</div>'
      + '<div class="tp-bd">' + body + '</div>'
      + '<div class="tp-ft"><span style="flex:1"></span><button type="button" class="btn" data-tp="x">取消</button>' + (list.length ? '<button type="button" class="btn btn-accent" data-tp="ok">套用</button>' : '') + '</div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', ev => {
      if (ev.target === ov){ ov.remove(); return; }
      const b = ev.target.closest('[data-tp]'); if (!b) return;
      if (b.getAttribute('data-tp') === 'x'){ ov.remove(); return; }
      let n = 0, lists = false;
      ov.querySelectorAll('input[data-i]:checked').forEach(c => { const x = list[+c.getAttribute('data-i')], el = elOf(x.k); if (!el) return;
        el.value = x.v; el.dispatchEvent(new Event('input', {bubbles: true})); n++;
        const f = el.closest('.se-f'); if (f && f.getAttribute('data-sl')){ lists = true; f.removeAttribute('data-sl'); f.querySelectorAll('.sl').forEach(s => s.remove()); } });
      if (lists && window.seEnhance) window.seEnhance();
      S.seDirty = true; ov.remove();
      try { toast(n ? '已填入 ' + n + ' 個欄位，○○ 的地方換掉再按 💾 儲存' : '沒有勾任何一項'); } catch(_){}
    });
  }
  window.seTpl = function(){
    const mh = document.querySelector('#panel-site .se-mh'); if (!mh || mh.querySelector('.tp-open')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-sm tp-open'; b.textContent = '📋 範本'; b.title = '看這一塊可以用的範本，一鍵填進欄位';
    b.addEventListener('click', open);
    const pk = mh.querySelector('.se-peek'); mh.insertBefore(b, pk || null);
  };
  const c = document.createElement('style');
  c.textContent = '.se-mh .tp-open{margin-left:auto;margin-right:10px}'
    + '.tp-ov{position:fixed;inset:0;z-index:99999;background:rgba(14,28,48,.45);display:grid;place-items:center;padding:16px}'
    + '.tp-box{background:#fff;border-radius:18px;width:min(760px,100%);max-height:90vh;display:flex;flex-direction:column;box-shadow:0 30px 80px rgba(0,0,0,.3);overflow:hidden}'
    + '.tp-hd{display:flex;justify-content:space-between;align-items:center;padding:14px 20px;border-bottom:1px solid #EEF2F7;font-size:16px}.tp-x{all:unset;cursor:pointer;font-size:22px;width:36px;height:36px;display:grid;place-items:center;border-radius:8px}.tp-x:hover{background:#F2F6FB}'
    + '.tp-tip{padding:10px 20px;background:#F6F9FD;color:#33415C;font-size:14px;border-bottom:1px solid #EEF2F7}'
    + '.tp-bd{overflow:auto;padding:12px 20px}.tp-it{display:flex;gap:12px;align-items:flex-start;padding:12px;border:1px solid #DCE5F0;border-radius:12px;margin-bottom:10px;cursor:pointer}.tp-it:hover{border-color:#9DB6D6}.tp-it input{width:18px;height:18px;margin-top:3px;flex:none}.tp-it span{min-width:0;flex:1}.tp-it b{font-size:15px}.tp-it em{font-style:normal;font-size:12px;color:#A33227;margin-left:6px;font-weight:400}'
    + '.tp-it pre{margin:6px 0 0;white-space:pre-wrap;font:14px/1.7 "Noto Sans TC","PingFang TC",sans-serif;color:#5B6B80;background:#FAFBFD;border-radius:8px;padding:8px 10px}'
    + '.tp-no{color:#5B6B80;font-size:15px;line-height:1.7}.tp-ft{display:flex;gap:10px;align-items:center;padding:12px 20px;border-top:1px solid #EEF2F7}';
  document.head.appendChild(c);
})();

/* LIVEGO_V2278 從官網「✏️ 改這一塊」回來時，直接打開那一塊 */(function(){try{const m=location.search.match(/[?&]se=([a-z]+)/);if(m&&typeof S!=='undefined')S.seCat=m[1];}catch(_){}})();
