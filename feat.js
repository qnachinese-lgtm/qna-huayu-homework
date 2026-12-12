/* ══════ FEAT_V1 每班開放的功能（feat.js）══════
   Quinn：「針對某一班學生可以開放幾個功能，把他們帳號都建立好，也設定他們只能用哪些功能」
   · 由 db.js 最後面的 FEAT_LOADER 自動載入（teacher.html、student.html）；books.html 直接用 window.qnaFeat。
   · 四個開關：繪本館、古文館、遊戲（漢字遊戲）、課程（線上課、作業、補充教材）。
   · 設定存在 site 文件的 cls_feat：{ "000":{books:true,...}, "__solo__":{...} }（__solo__＝沒有團班的一對一學生）。
   · 個別學生的例外存在 students 文件的 feat：{books:true/false}，沒寫的就跟班級。
   · 沒開放的功能：學生畫面上直接看不到。
   · 不碰漢字遊戲的程式：只用 CSS 把入口藏起來。 */
(function () {
  var KEYS = [
    { k: 'books', t: '繪本館', i: '📖', d: '歷史館、神話館', def: true },
    { k: 'wenyan', t: '古文館', i: '📜', d: '文言文漫畫', def: false },
    { k: 'games', t: '遊戲', i: '🎮', d: '漢字遊戲', def: true },
    { k: 'course', t: '課程', i: '📚', d: '上課、作業、補充教材', def: true }
  ];
  var SOLO = '__solo__';
  function groupsOf(s) { return Array.isArray(s && s.groups) ? s.groups.filter(Boolean) : []; }
  /* 算出這個學生最後能用哪些功能：先看班級（有好幾班時，任何一班開就算開），再看個人例外 */
  function featOf(site, stu) {
    /* 自學會員不屬於任何班，不套班級設定（一律用預設） */
    if (stu && stu.member) { var d = {}; KEYS.forEach(function (f) { d[f.k] = f.def; }); return d; }
    var cf = (site && site.cls_feat) || {}, gs = groupsOf(stu), out = {};
    if (!gs.length) gs = [SOLO];
    KEYS.forEach(function (f) {
      var any = false, set = false;
      gs.forEach(function (g) { var c = cf[g]; if (c && typeof c[f.k] === 'boolean') { set = true; if (c[f.k]) any = true; } });
      out[f.k] = set ? any : f.def;
      var p = stu && stu.feat; if (p && typeof p[f.k] === 'boolean') out[f.k] = p[f.k];
    });
    return out;
  }
  window.qnaFeat = featOf;
  window.QNA_FEAT_KEYS = KEYS;

  var path = location.pathname;
  /* ───────── 老師後台：在「⚙️ 功能設定」裡多一塊「每班開放的功能」 ───────── */
  if (/\/teacher(\.html)?$/.test(path)) {
    var css = document.createElement('style');
    css.textContent = '.ft-wrap{margin-top:6px}'
      + '.ft-t{width:100%;border-collapse:collapse;font-size:14px}.ft-t th,.ft-t td{padding:9px 6px;border-bottom:1px solid var(--line,#EEF0F3);text-align:center}'
      + '.ft-t th:first-child,.ft-t td:first-child{text-align:left}.ft-t th small{display:block;font-weight:400;color:#8a96aa;font-size:11px}'
      + '.ft-t input{width:20px;height:20px;accent-color:#1E4C86;cursor:pointer}'
      + '.ft-t .ft-cls{font-weight:700}.ft-t .ft-more{border:0;background:#EEF3FA;color:#1E4C86;border-radius:999px;padding:3px 10px;font-size:12px;cursor:pointer;margin-left:6px}'
      + '.ft-t tr.ft-stu td{background:#FAFBFD;font-size:13px}.ft-t tr.ft-stu td:first-child{padding-left:22px}'
      + '.ft-t select{font-size:12px;border:1px solid #DDE5F0;border-radius:8px;padding:3px 4px;background:#fff}.ft-t select.x{border-color:#1E4C86;color:#1E4C86;font-weight:700}'
      + '.ft-note{font-size:12.5px;color:#7a879c;margin:8px 0 0;line-height:1.7}'
      + '.ft-pill{border:0;border-radius:999px;min-width:54px;padding:6px 12px;font:700 13px inherit;cursor:pointer;transition:.15s}.ft-pill.on{background:#1E4C86;color:#fff}.ft-pill.off{background:#E6EAF0;color:#8a96aa}'
      + '.ft-t th .ic{display:block;font-size:20px;line-height:1.2}.ft-t select option{color:#222}';
    document.head.appendChild(css);
    var open = {};
    var siteObj = function () { try { return (typeof S !== 'undefined' && S.site) ? S.site : null; } catch (e) { return null; } };
    var stuList = function () { try { return (typeof S !== 'undefined' && S.students) ? S.students.filter(function (s) { return s && !s.deleted_at; }) : []; } catch (e) { return []; } };
    var tst = function (m) { try { if (typeof toast === 'function') toast(m); } catch (e) {} };
    function classes() {
      var set = {}, solo = false;
      stuList().forEach(function (s) { var g = groupsOf(s); if (!g.length) solo = true; g.forEach(function (x) { set[x] = 1; }); });
      var out = Object.keys(set).sort().map(function (g) { return { id: g, name: g + ' 團班' }; });
      if (solo) out.push({ id: SOLO, name: '一對一學生（沒有團班）' });
      return out;
    }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function draw(box) {
      var site = siteObj() || {}, cf = site.cls_feat || {}, cl = classes();
      var head = '<tr><th>班級</th>' + KEYS.map(function (f) { return '<th><span class="ic">' + f.i + '</span>' + f.t + '<small>' + f.d + '</small></th>'; }).join('') + '</tr>';
      var rows = cl.map(function (c) {
        var v = cf[c.id] || {}, studs = stuList().filter(function (s) { var g = groupsOf(s); return c.id === SOLO ? !g.length : g.indexOf(c.id) >= 0; });
        var r = '<tr><td><span class="ft-cls">' + esc(c.name) + '</span><button type="button" class="ft-more" data-ftmore="' + esc(c.id) + '">' + (open[c.id] ? '收起' : '學生 ' + studs.length + ' 人') + '</button></td>'
          + KEYS.map(function (f) { var on = typeof v[f.k] === 'boolean' ? v[f.k] : f.def; return '<td><button type="button" class="ft-pill ' + (on ? 'on' : 'off') + '" data-ftc="' + esc(c.id) + '" data-ftk="' + f.k + '" data-on="' + (on ? 1 : 0) + '">' + (on ? '開' : '關') + '</button></td>'; }).join('') + '</tr>';
        if (open[c.id]) r += studs.map(function (s) {
          var p = s.feat || {};
          return '<tr class="ft-stu"><td>' + esc(s.name || s.email || '學生') + '</td>' + KEYS.map(function (f) {
            var cur = typeof p[f.k] === 'boolean' ? (p[f.k] ? 'on' : 'off') : '';
            var cv = typeof v[f.k] === 'boolean' ? v[f.k] : f.def;
            return '<td><select data-fts="' + esc(s.id) + '" data-ftk="' + f.k + '"' + (cur ? ' class="x"' : '') + '><option value=""' + (cur === '' ? ' selected' : '') + '>跟班級（' + (cv ? '開' : '關') + '）</option><option value="on"' + (cur === 'on' ? ' selected' : '') + '>只有他開</option><option value="off"' + (cur === 'off' ? ' selected' : '') + '>只有他關</option></select></td>';
          }).join('') + '</tr>';
        }).join('');
        return r;
      }).join('');
      box.innerHTML = '<div style="font-weight:800;font-size:15px;padding:4px 0">👥 你的學生：每班開放的功能</div>'
        + '<div class="hint" style="margin:2px 0 10px">點「開／關」就能切換。<b>開</b>＝這班學生看得到；<b>關</b>＝學生畫面上直接不見。某個學生要跟全班不一樣，按「學生 N 人」。</div>'
        + (cl.length ? '<div style="overflow-x:auto"><table class="ft-t">' + head + rows + '</table></div>' : '<div class="hint">目前還沒有學生。</div>')
        + '<p class="ft-note">新開的班：古文館先關，其他先開。學生同時在兩個班，任何一班開就算開。</p>';
    }
    async function saveCls(cid, k, val, cb) {
      var site = siteObj(); if (!site || !site.id) { tst('資料還沒載入完，請稍候再試'); if (cb) cb.checked = !val; return; }
      var cf = JSON.parse(JSON.stringify(site.cls_feat || {})); cf[cid] = cf[cid] || {}; cf[cid][k] = val;
      try { if (typeof ensureAuthFresh === 'function') await ensureAuthFresh(); await DB.update('site', site.id, { cls_feat: cf }); site.cls_feat = cf; tst(val ? '已開放 ✅' : '已關閉'); }
      catch (e) { if (cb) cb.checked = !val; tst('儲存失敗：' + ((e && e.message) || e)); }
    }
    async function saveStu(sid, k, v, sel) {
      var s = stuList().find(function (x) { return x.id === sid; }); if (!s) return;
      var p = Object.assign({}, s.feat || {}); if (v === '') delete p[k]; else p[k] = (v === 'on');
      try { if (typeof ensureAuthFresh === 'function') await ensureAuthFresh(); await DB.update('students', sid, { feat: p }); s.feat = p; sel.classList.toggle('x', v !== ''); tst('已儲存 ✅'); }
      catch (e) { tst('儲存失敗：' + ((e && e.message) || e)); }
    }
    function mount() {
      var root = document.getElementById('modal-root'); if (!root) return;
      var mb = root.querySelector('.modal .modal-body'); var h = root.querySelector('.modal-head h3');
      if (!mb || !h || (h.textContent.indexOf('功能設定') < 0 && h.textContent.indexOf('學生看得到什麼') < 0) || mb.querySelector('.ft-wrap')) return;
      var box = document.createElement('div'); box.className = 'ft-wrap'; var slot = mb.querySelector('#ft-slot'); if (slot) slot.appendChild(box); else mb.appendChild(box); draw(box);
      var modal = root.querySelector('.modal'); if (modal && !slot) modal.style.maxWidth = '760px';
      box.addEventListener('change', function (e) {
        var t = e.target;
        if (t.dataset.fts) saveStu(t.dataset.fts, t.dataset.ftk, t.value, t);
      });
      box.addEventListener('click', async function (e) {
        var pl = e.target.closest('.ft-pill');
        if (pl) { var val = pl.dataset.on !== '1'; pl.disabled = true; await saveCls(pl.dataset.ftc, pl.dataset.ftk, val, null); draw(box); return; }
        var b = e.target.closest('[data-ftmore]'); if (!b) return; var id = b.dataset.ftmore; open[id] = !open[id]; draw(box); });
    }
    var mo = new MutationObserver(mount);
    function start() { var r = document.getElementById('modal-root'); if (r) mo.observe(r, { childList: true, subtree: true }); else setTimeout(start, 500); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }

  /* ───────── 學生端：沒開放的功能直接藏起來 ───────── */
  if (/\/student(\.html)?$/.test(path)) {
    var st = document.createElement('style');
    st.textContent = 'body.nf-books .book-card,body.nf-books [data-books-btn]{display:none!important}'
      + 'body.nf-games [data-act="openHanzi"],body.nf-games .hz-card{display:none!important}'
      + 'body.nf-course #snav [data-id="content"],body.nf-course #snav [data-id="work"],body.nf-course #snav [data-id="grades"]{display:none!important}'
      + 'body.nf-course .supp-card,body.nf-course [data-supp-menu]{display:none!important}'
      + 'body.nf-course #screen.nf-onhome .cgrid,body.nf-course #screen.nf-onhome .todo,body.nf-course #screen.nf-onhome .pg-h{display:none!important}'
      + '.nf-home{display:grid;gap:12px;margin:6px 0 16px}.nf-home a{display:flex;align-items:center;gap:12px;padding:16px 18px;border-radius:16px;background:#fff;border:1px solid #e3e8ef;text-decoration:none;color:#1E4C86;font-weight:700;font-size:17px;box-shadow:0 4px 14px rgba(30,60,110,.06)}'
      + '.nf-home a small{display:block;font-weight:400;font-size:13px;color:#6C7C95}.nf-home a span.i{font-size:26px}';
    document.head.appendChild(st);
    var F = null;
    function apply() {
      try {
        if (typeof S === 'undefined' || !S.me) return;
        F = featOf(S.site || {}, S.me);
        var b = document.body;
        b.classList.toggle('nf-books', !F.books); b.classList.toggle('nf-games', !F.games); b.classList.toggle('nf-course', !F.course);
        var scr0 = document.getElementById('screen'); if (scr0) scr0.classList.toggle('nf-onhome', S.section === 'home');
        /* 課程關掉時，首頁改成「你可以用的東西」：繪本館、遊戲 */
        if (!F.course && S.section === 'home') {
          var scr = document.getElementById('screen');
          if (scr && !scr.querySelector('.nf-home')) {
            var L = S.lang || 'zh', T = function (o) { return o[L] || o.zh; };
            var it = [];
            if (F.books) it.push('<a href="books.html"><span class="i">📖</span><span>' + T({ zh: '繪本館', cn: '绘本馆', en: 'Picture books', vi: 'Truyện tranh' }) + '<small>' + T({ zh: '點進去看故事', cn: '点进去看故事', en: 'Read stories', vi: 'Đọc truyện' }) + '</small></span></a>');
            if (F.games) it.push('<a role="button" style="cursor:pointer" data-act="openHanzi" data-id=""><span class="i">🀄</span><span>' + T({ zh: '漢字遊戲', cn: '汉字游戏', en: 'Hanzi game', vi: 'Chữ Hán' }) + '<small>' + T({ zh: '邊玩邊學漢字', cn: '边玩边学汉字', en: 'Learn characters by playing', vi: 'Vừa chơi vừa học' }) + '</small></span></a>');
            if (it.length) scr.insertAdjacentHTML('afterbegin', '<div class="nf-home">' + it.join('') + '</div>');
          }
        }
      } catch (e) {}
    }
    window.qnaFeatApply = apply;
    var mo2 = new MutationObserver(function () { clearTimeout(apply.__t); apply.__t = setTimeout(apply, 60); });
    function start2() { var r = document.getElementById('screen'); if (r) { mo2.observe(r, { childList: true }); var n = document.getElementById('snav'); if (n) mo2.observe(n, { childList: true }); apply(); } else setTimeout(start2, 500); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start2); else start2();
  }
})();
